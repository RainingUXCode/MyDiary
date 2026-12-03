import type { AppSnapshot } from './types'
import { ObserverPreferences } from '../application/observer-preferences'
import type { HistoryEntry } from '../observer/history-observer'
import type { TaskView } from '../domain/model'
import type { DatabasePort, StoredRecord } from './database'
import { restoreDomain } from '../domain/domain-restorer'

export interface JsonDocument { readonly [key: string]: unknown }
export interface LoadedDocument<T> { readonly value: T; readonly revision: number; readonly fresh: boolean; readonly recovered?: boolean; readonly warning?: string }
export interface Migration { readonly from: number; readonly to: number; apply(document: JsonDocument): JsonDocument }

const formatVersion = 1
const migrations: Readonly<Record<'state' | 'settings' | 'notes', readonly Migration[]>> = { state: [], settings: [], notes: [] }

function object(value: unknown, context: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${context}: JSON deveria ser um objeto`)
  return value as Record<string, unknown>
}
function string(value: unknown, context: string): string {
  if (typeof value !== 'string') throw new Error(`${context}: texto inválido`)
  return value
}
function boolean(value: unknown, context: string): boolean {
  if (typeof value !== 'boolean') throw new Error(`${context}: booleano inválido`)
  return value
}
function migrate(kind: 'state' | 'settings' | 'notes', input: unknown): JsonDocument {
  let current = { ...object(input, kind) }
  let version = current.formatVersion
  if (!Number.isInteger(version) || (version as number) < 1) throw new Error(`${kind}: versão inválida`)
  if ((version as number) > formatVersion) throw new Error(`${kind}: versão futura não suportada`)
  while ((version as number) < formatVersion) {
    const migration = migrations[kind].find((candidate) => candidate.from === version)
    if (!migration) throw new Error(`${kind}: migração ausente para versão ${String(version)}`)
    current = migration.apply(current)
    version = migration.to
    current.formatVersion = version
  }
  return current
}

export function encodeState(snapshot: AppSnapshot, savedAt: string): JsonDocument {
  return Object.freeze({
    formatVersion,
    savedAt,
    tasks: snapshot.domain.tasks.map((task) => ({ id: task.id, title: task.title, completed: task.completed, scored: task.scored })),
    achievements: { scoredTaskIds: [...snapshot.domain.scoredTaskIds] },
    history: snapshot.history.map((entry) => ({ at: entry.at, kind: entry.kind, taskId: entry.taskId, title: entry.taskTitle })),
    taskPage: snapshot.taskPage,
  })
}

export function decodeState(input: unknown): AppSnapshot {
  const document = migrate('state', input)
  if (!Array.isArray(document.tasks) || !Array.isArray(document.history)) throw new Error('state: tarefas ou histórico inválido')
  const tasks: TaskView[] = document.tasks.map((raw, index) => {
    const task = object(raw, `state.tasks[${index}]`)
    const id = string(task.id, 'task.id')
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error(`state.tasks[${index}].id: UUID inválido`)
    return Object.freeze({ id, title: string(task.title, 'task.title'), completed: boolean(task.completed, 'task.completed'), scored: boolean(task.scored, 'task.scored') })
  })
  const achievements = object(document.achievements, 'state.achievements')
  if (!Array.isArray(achievements.scoredTaskIds)) throw new Error('state: scoredTaskIds inválido')
  const scoredTaskIds = achievements.scoredTaskIds.map((id) => string(id, 'scoredTaskIds'))
  const history: HistoryEntry[] = document.history.map((raw, index) => {
    const entry = object(raw, `history[${index}]`)
    const kind = string(entry.kind, 'history.kind')
    if (!['CREATED', 'COMPLETED', 'DELETED'].includes(kind)) throw new Error('state: tipo de histórico inválido')
    return Object.freeze({ at: string(entry.at, 'history.at'), kind: kind as HistoryEntry['kind'], taskId: string(entry.taskId, 'history.taskId'), taskTitle: string(entry.title, 'history.title') })
  })
  const taskPage = document.taskPage === undefined ? 0 : document.taskPage
  if (!Number.isInteger(taskPage) || (taskPage as number) < 0) throw new Error('state: taskPage inválido')
  const state = Object.freeze({ tasks: Object.freeze(tasks), scoredTaskIds: Object.freeze(scoredTaskIds) })
  restoreDomain(state, { next: () => '00000000-0000-4000-8000-000000000000' })
  return Object.freeze({ domain: state, history: Object.freeze(history), taskPage: taskPage as number })
}

export function encodeSettings(preferences: ObserverPreferences): JsonDocument {
  return Object.freeze({ formatVersion, observers: Object.freeze({ HISTORY: preferences.isEnabled('HISTORY'), COUNTER: preferences.isEnabled('COUNTER'), ACHIEVEMENTS: preferences.isEnabled('ACHIEVEMENTS') }) })
}

export function decodeSettings(input: unknown): ObserverPreferences {
  const document = migrate('settings', input)
  const raw = object(document.observers, 'settings.observers')
  let result = ObserverPreferences.allEnabled()
  for (const kind of ['HISTORY', 'COUNTER', 'ACHIEVEMENTS'] as const) {
    if (raw[kind] !== undefined) result = result.with(kind, boolean(raw[kind], `settings.${kind}`))
  }
  return result
}

export interface Note { readonly id: string; readonly text: string }
export function encodeNotes(notes: readonly Note[]): JsonDocument {
  return Object.freeze({ formatVersion, notes: Object.freeze(notes.map((note) => Object.freeze({ id: note.id, text: note.text }))) })
}
export function decodeNotes(input: unknown): readonly Note[] {
  const document = migrate('notes', input)
  if (!Array.isArray(document.notes) || document.notes.length > 3) throw new Error('notes: deve conter até três bilhetes')
  const ids = new Set<string>()
  return Object.freeze(document.notes.map((raw, index) => {
    const note = object(raw, `notes[${index}]`)
    const id = string(note.id, 'notes.id')
    const text = string(note.text, 'notes.text')
    if (!id.trim() || !text.trim() || text.length > 60 || ids.has(id)) throw new Error(`notes[${index}]: bilhete inválido`)
    ids.add(id)
    return Object.freeze({ id, text })
  }))
}

export class DocumentRepository {
  private readonly database: DatabasePort
  private readonly now: () => string
  constructor(database: DatabasePort, now: () => string) { this.database = database; this.now = now }
  async load<T>(key: 'state' | 'settings' | 'notes' | 'music' | 'sfx-settings', decode: (value: unknown) => T, fresh: T): Promise<LoadedDocument<T>> {
    let record: StoredRecord<unknown> | undefined
    record = await this.database.get(key)
    if (!record) return { value: fresh, revision: 0, fresh: true }
    try { return { value: decode(record.document), revision: record.revision, fresh: false } }
    catch (error) {
      await this.preserveCorrupt(key, record)
      if (key === 'state') {
        const backup = await this.database.get<unknown>('state:backup')
        if (backup) {
          try { return { value: decode(backup.document), revision: record.revision, fresh: false, recovered: true, warning: 'state recuperado de state:backup' } }
          catch { await this.preserveCorrupt('state:backup', backup) }
        }
      }
      const reason = error instanceof Error ? error.message : 'conteúdo inválido'
      return { value: fresh, revision: record.revision, fresh: true, warning: `${key} inválido preservado (${reason}); usando os valores iniciais` }
    }
  }
  save(key: string, document: unknown, expectedRevision: number | null): Promise<number> { return this.database.put(key, document, expectedRevision) }
  rawRecords(): Promise<readonly StoredRecord<unknown>[]> { return this.database.getAll() }
  private async preserveCorrupt(key: string, record: StoredRecord<unknown>): Promise<void> {
    await this.database.transaction(async (tx) => {
      const stamp = this.now().replaceAll(':', '').replaceAll('.', '')
      const existing = [...await tx.keys(`state:corrupt:${stamp}`)]
      let suffix = ''
      let index = 2
      while (existing.includes(`state:corrupt:${stamp}${suffix}`)) suffix = `-${index++}`
      tx.put(`state:corrupt:${stamp}${suffix}`, { revision: record.revision, document: { key, document: record.document } })
      tx.put(key, { revision: record.revision, document: record.document, valid: false })
      const corrupt = [...await tx.keys('state:corrupt:')].sort()
      for (const obsolete of corrupt.slice(0, Math.max(0, corrupt.length - 3))) tx.delete(obsolete)
    })
  }
}

export function documentToJson(value: unknown): string { return JSON.stringify(value, null, 2) }
