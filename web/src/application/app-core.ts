import { restoreDomain } from '../domain/domain-restorer'
import type { DomainEvent } from '../domain/events'
import type { DomainState, IdGenerator, Clock } from '../domain/model'
import { domainState } from '../domain/model'
import { AchievementObserver } from '../observer/achievement-observer'
import { CounterObserver } from '../observer/counter-observer'
import { HistoryObserver, type HistoryEntry } from '../observer/history-observer'
import { SynchronousEventBus } from '../observer/synchronous-event-bus'
import { ObserverPreferences, type ObserverKind } from './observer-preferences'
import { ObserverRegistry } from './observer-registry'
import { TaskService } from './task-service'
import { encodeSettings, encodeState, DocumentRepository, decodeSettings, decodeState, decodeNotes, encodeNotes } from '../persistence/documents'
import type { DatabasePort } from '../persistence/database'
import { MemoryDatabase } from '../persistence/database'
import { PersistenceError } from '../persistence/errors'
import { AutoSavePublisher } from '../persistence/write-queue'
import type { AppSnapshot } from '../persistence/types'
import { LittleNotesService } from './little-notes-service'

export interface AppCoreOptions { readonly ids: IdGenerator; readonly clock: Clock; readonly database?: DatabasePort }

export class AppCore {
  readonly service: TaskService
  readonly observers: ObserverRegistry
  readonly history: HistoryObserver
  readonly counter: CounterObserver
  readonly achievements: AchievementObserver
  readonly notes: LittleNotesService
  readonly bus: SynchronousEventBus<DomainEvent>
  readonly startupMessages: readonly string[]
  readonly stateRepository: AppStateRepository
  private readonly settingsRepository: AppSettingsRepository
  private readonly saveQueue: AutoSavePublisher<AppSnapshot>
  private page = 0
  private persisted?: boolean
  private persistence?: Promise<void>

  private constructor(options: AppCoreOptions, loaded: { snapshot: AppSnapshot; prefs: ObserverPreferences; stateRevision: number; settingsRevision: number; notes: LittleNotesService; messages: readonly string[]; recovered: boolean }) {
    this.page = loaded.snapshot.taskPage
    this.history = new HistoryObserver()
    this.history.load(loaded.snapshot.history)
    this.counter = new CounterObserver(loaded.snapshot.domain.tasks)
    const restored = restoreDomain(loaded.snapshot.domain, options.ids)
    this.bus = new SynchronousEventBus<DomainEvent>()
    this.stateRepository = new AppStateRepository(options.database ?? new MemoryDatabase(), loaded.stateRevision, options.clock)
    this.saveQueue = new AutoSavePublisher(this.stateRepository, () => this.snapshot())
    this.notes = loaded.notes
    this.settingsRepository = new AppSettingsRepository(options.database ?? new MemoryDatabase(), loaded.settingsRevision)
    this.service = new TaskService(restored.board, restored.ledger, { publish: (event) => {
      this.bus.publish(event)
      if (event.type !== 'MilestoneUnlocked') this.saveQueue.publish()
    } }, options.clock)
    this.achievements = new AchievementObserver(restored.ledger.progress())
    this.observers = new ObserverRegistry(this.bus, this.service, this.history, this.counter, this.achievements, loaded.prefs,
      (preferences) => { this.settingsRepository.enqueue(preferences) })
    this.startupMessages = Object.freeze([...loaded.messages])
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const onPageHide = () => { void this.flush() }
      const onVisibility = () => { if (document.visibilityState === 'hidden') void this.flush() }
      window.addEventListener('pagehide', onPageHide)
      document.addEventListener('visibilitychange', onVisibility)
    }
    // A regravação da recuperação é do app, não da pessoa: só depois dela uma gravação de estado conta.
    const watchState = () => { this.saveQueue.onError(error => { if (!error) this.userSaved() }) }
    if (loaded.recovered) { this.saveQueue.publish(); void this.saveQueue.flush().then(watchState) } else watchState()
    this.settingsRepository.onError(error => { if (!error) this.userSaved() })
  }

  /** Resposta ao pedido de armazenamento persistente; indefinido antes da primeira gravação ou sem resposta. */
  get storagePersisted(): boolean | undefined { return this.persisted }
  get shouldRemindBackup(): boolean { return this.persisted === false }

  /** Chamado depois de uma gravação da pessoa que deu certo: pede persistência uma vez, sem que nada espere. */
  userSaved(): void { this.persistence ??= requestPersistence().then(answer => { this.persisted = answer }) }

  static async open(options: AppCoreOptions): Promise<AppCore> {
    const database = options.database ?? new MemoryDatabase()
    const repository = new DocumentRepository(database, () => options.clock.instant())
    const loadedState = await repository.load('state', decodeState, emptySnapshot())
    const loadedSettings = await repository.load('settings', decodeSettings, ObserverPreferences.allEnabled())
    const notesRepository = new NotesDocumentRepository(database, options.clock)
    const notes = await LittleNotesService.open(notesRepository, options.ids)
    const app = new AppCore({ ...options, database }, {
      snapshot: loadedState.value, prefs: loadedSettings.value, stateRevision: loadedState.revision,
      settingsRevision: loadedSettings.revision, notes,
      messages: [loadedState.warning, loadedSettings.warning, ...notes.startupMessages()].filter((message): message is string => Boolean(message)),
      recovered: loadedState.recovered ?? false,
    })
    notesRepository.onSaved = () => { app.userSaved() }
    return app
  }

  get taskPage(): number { return this.page }
  setTaskPage(page: number): void {
    if (!Number.isInteger(page) || page < 0) throw new RangeError('página inválida')
    if (page !== this.page) { this.page = page; this.saveQueue.publish() }
  }
  clearHistory(): void { this.history.clear(); this.saveQueue.publish() }
  saveNow(): Promise<void> { return this.saveQueue.flush() }
  async flush(): Promise<void> { await this.saveQueue.flush(); await this.settingsRepository.flush(); await this.notes.flush() }
  lastSaveError(): PersistenceError | undefined { return this.saveQueue.lastError() }
  lastSettingsSaveError(): PersistenceError | undefined { return this.settingsRepository.lastError() }
  /** Avisa o resultado de cada gravação assíncrona do estado e das preferências. */
  onSaveResult(listener: (kind: 'state' | 'settings', error: PersistenceError | undefined) => void): void {
    this.saveQueue.onError(error => listener('state', error))
    this.settingsRepository.onError(error => listener('settings', error))
  }
  setObserverEnabled(kind: ObserverKind, enabled: boolean): void { this.observers.setEnabled(kind, enabled) }
  snapshot(): AppSnapshot {
    const domain: DomainState = this.service ? this.service.domainState() : domainState([], [])
    const history: readonly HistoryEntry[] = this.history ? this.history.entries() : []
    return Object.freeze({ domain, history, taskPage: this.page })
  }
  async close(): Promise<void> { await this.flush() }
}

export class AppStateRepository {
  private revision: number
  private readonly database: DatabasePort
  private readonly clock: Clock
  constructor(database: DatabasePort, revision: number, clock: Clock) { this.database = database; this.revision = revision; this.clock = clock }
  async save(snapshot: AppSnapshot): Promise<void> {
    this.revision = await this.database.put('state', encodeState(snapshot, this.clock.instant()), this.revision || null)
  }
  currentRevision(): number { return this.revision }
}

class AppSettingsRepository {
  private revision: number
  private readonly database: DatabasePort
  private queuedValue = ObserverPreferences.allEnabled()
  private readonly queue: AutoSavePublisher<ObserverPreferences>
  constructor(database: DatabasePort, revision: number) {
    this.database = database; this.revision = revision
    this.queue = new AutoSavePublisher({ save: async (value) => {
      this.revision = await this.database.put('settings', encodeSettings(value), this.revision || null)
    } }, () => this.queuedValue)
  }
  enqueue(value: ObserverPreferences): void { this.queuedValue = value; this.queue.enqueue(value) }
  lastError(): PersistenceError | undefined { return this.queue.lastError() }
  onError(listener: (error: PersistenceError | undefined) => void): void { this.queue.onError(listener) }
  flush(): Promise<void> { return this.queue.flush() }
}

class NotesDocumentRepository {
  onSaved: () => void = () => {}
  private revision = 0
  private readonly documents: DocumentRepository
  private readonly database: DatabasePort
  constructor(database: DatabasePort, clock: Clock) { this.database = database; this.documents = new DocumentRepository(database, () => clock.instant()) }
  async load() {
    const loaded = await this.documents.load('notes', decodeNotes, Object.freeze([]))
    this.revision = loaded.revision
    return { notes: loaded.value, revision: loaded.revision, warning: loaded.warning }
  }
  async save(notes: readonly { readonly id: string; readonly text: string }[]): Promise<number> {
    this.revision = await this.database.put('notes', encodeNotes(notes), this.revision || null)
    this.onSaved()
    return this.revision
  }
}

/** Espera máxima pela resposta de persist(): no Firefox ela só vem quando a pessoa responde ao pedido de permissão. */
const PERSIST_WAIT_MILLIS = 500

/** Pede armazenamento persistente: sem resposta a tempo, fica indefinido. */
async function requestPersistence(): Promise<boolean | undefined> {
  if (typeof navigator === 'undefined') return undefined
  try {
    return await Promise.race([navigator.storage?.persist?.(), new Promise<undefined>(resolve => { setTimeout(resolve, PERSIST_WAIT_MILLIS) })])
  } catch { return false }
}

function emptySnapshot(): AppSnapshot { return Object.freeze({ domain: domainState([], []), history: Object.freeze([]), taskPage: 0 }) }

