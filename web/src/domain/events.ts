import type { TaskId, TaskView } from './model'
import type { Milestone } from './milestone'

export interface TaskCreated { readonly type: 'TaskCreated'; readonly task: TaskView; readonly occurredAt: string }
export interface TaskCompleted {
  readonly type: 'TaskCompleted'
  readonly task: TaskView
  readonly firstCompletion: boolean
  readonly occurredAt: string
}
export interface TaskUncompleted { readonly type: 'TaskUncompleted'; readonly task: TaskView; readonly occurredAt: string }
export interface TaskDeleted { readonly type: 'TaskDeleted'; readonly task: TaskView; readonly occurredAt: string }
export interface MilestoneUnlocked {
  readonly type: 'MilestoneUnlocked'
  readonly milestone: Milestone
  readonly totalScored: number
  readonly cause: TaskId
  readonly occurredAt: string
}

export type DomainEvent = TaskCreated | TaskCompleted | TaskUncompleted | TaskDeleted | MilestoneUnlocked

export function freezeEvent<T extends DomainEvent>(event: T): T {
  return Object.freeze(event)
}
