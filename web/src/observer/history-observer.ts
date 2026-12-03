import type { DomainEvent } from '../domain/events'
import type { TaskId } from '../domain/model'

export type HistoryKind = 'CREATED' | 'COMPLETED' | 'DELETED'

export interface HistoryEntry {
  readonly at: string
  readonly kind: HistoryKind
  readonly taskId: TaskId
  readonly taskTitle: string
}

function makeEntry(entry: HistoryEntry): HistoryEntry { return Object.freeze({ ...entry }) }

export class HistoryObserver {
  static readonly MAX_ENTRIES = 200
  private readonly values: HistoryEntry[] = []

  onEvent(event: DomainEvent): void {
    if (event.type === 'TaskCreated') this.add('CREATED', event.occurredAt, event.task.id, event.task.title)
    else if (event.type === 'TaskCompleted') this.add('COMPLETED', event.occurredAt, event.task.id, event.task.title)
    else if (event.type === 'TaskDeleted') this.add('DELETED', event.occurredAt, event.task.id, event.task.title)
  }

  load(restored: readonly HistoryEntry[]): void {
    this.values.length = 0
    for (const entry of restored.slice(0, HistoryObserver.MAX_ENTRIES)) this.values.push(makeEntry(entry))
  }

  entries(): readonly HistoryEntry[] { return Object.freeze([...this.values]) }
  clear(): void { this.values.length = 0 }

  private add(kind: HistoryKind, at: string, taskId: TaskId, taskTitle: string): void {
    this.values.unshift(makeEntry({ at, kind, taskId, taskTitle }))
    if (this.values.length > HistoryObserver.MAX_ENTRIES) this.values.length = HistoryObserver.MAX_ENTRIES
  }
}
