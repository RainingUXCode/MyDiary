import type { DatabasePort, RecordValue } from './database'
import { decodeNotes, decodeSettings, decodeState, documentToJson, type JsonDocument } from './documents'
import { PersistenceError } from './errors'

export interface BackupEnvelope {
  readonly format: 'mydiary-backup'
  readonly formatVersion: 1
  readonly exportedAt: string
  readonly documents: Readonly<{ state: JsonDocument; settings: JsonDocument; notes: JsonDocument }>
  readonly addedMusicNames: readonly string[]
}

export interface BackupClock { instant(): string }

export class BackupService {
  private readonly database: DatabasePort
  private readonly clock: BackupClock
  constructor(database: DatabasePort, clock: BackupClock) { this.database = database; this.clock = clock }

  async export(addedMusicNames: readonly string[] = []): Promise<string> {
    const [state, settings, notes] = await Promise.all([
      this.database.get<JsonDocument>('state'), this.database.get<JsonDocument>('settings'), this.database.get<JsonDocument>('notes'),
    ])
    const envelope: BackupEnvelope = {
      format: 'mydiary-backup', formatVersion: 1, exportedAt: this.clock.instant(),
      documents: {
        state: state?.document ?? { formatVersion: 1, savedAt: this.clock.instant(), tasks: [], achievements: { scoredTaskIds: [] }, history: [], taskPage: 0 },
        settings: settings?.document ?? { formatVersion: 1, observers: { HISTORY: true, COUNTER: true, ACHIEVEMENTS: true } },
        notes: notes?.document ?? { formatVersion: 1, notes: [] },
      },
      addedMusicNames: Object.freeze([...addedMusicNames]),
    }
    return documentToJson(envelope)
  }

  async import(json: string, confirmed: boolean): Promise<void> {
    if (confirmed !== true) throw new PersistenceError('confirmação explícita obrigatória para importar')
    let parsed: unknown
    try { parsed = JSON.parse(json) as unknown }
    catch (error) { throw new PersistenceError('arquivo de backup inválido ou truncado', { cause: error }) }
    const envelope = parsed as Partial<BackupEnvelope> | null
    if (!envelope || envelope.format !== 'mydiary-backup' || envelope.formatVersion !== 1 || !envelope.documents) {
      throw new PersistenceError('arquivo de backup inválido ou de versão futura')
    }
    if (!Number.isFinite(Date.parse(envelope.exportedAt ?? '')) || !Array.isArray(envelope.addedMusicNames) || !envelope.addedMusicNames.every((name) => typeof name === 'string')) {
      throw new PersistenceError('arquivo de backup inválido')
    }
    const { state, settings, notes } = envelope.documents as BackupEnvelope['documents']
    try { decodeState(state); decodeSettings(settings); decodeNotes(notes) }
    catch (error) { throw new PersistenceError('documentos do backup inválidos ou de versão futura', { cause: error }) }

    await this.database.transaction(async (tx) => {
      const previous: Record<string, RecordValue | null> = {}
      for (const key of ['state', 'settings', 'notes']) previous[key] = await tx.get(key) ?? null
      const previousState = previous.state
      if (previousState && previousState.valid !== false) tx.put('state:backup', previousState)
      const previousImport = await tx.get('import:backup')
      tx.put('import:backup', { revision: (previousImport?.revision ?? 0) + 1, document: { documents: previous, savedAt: this.clock.instant() } })
      // O snapshot completo sobrevive até a próxima importação bem-sucedida.
      for (const [key, document] of Object.entries(envelope.documents!)) {
        const current = previous[key]
        tx.put(key, { revision: (current?.revision ?? 0) + 1, document })
      }
    })
  }
}
