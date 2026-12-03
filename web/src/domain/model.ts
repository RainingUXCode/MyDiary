export type TaskId = string
export type RewardType = 'STAR' | 'BRONZE_MEDAL' | 'SILVER_MEDAL' | 'GOLD_MEDAL' | 'MAX_ACHIEVEMENT'

export interface TaskView {
  readonly id: TaskId
  readonly title: string
  readonly completed: boolean
  readonly scored: boolean
}

export interface CompletionResult {
  readonly task: TaskView
  readonly firstCompletion: boolean
}

export interface DomainState {
  readonly tasks: readonly TaskView[]
  readonly scoredTaskIds: readonly TaskId[]
}

export interface IdGenerator {
  next(): TaskId
}

export interface Clock {
  instant(): string
}

export class InvalidStateError extends Error {}
export class BoardFullError extends Error {
  constructor(max: number) {
    super(`O tabuleiro atingiu o limite de ${max} tarefas`)
    this.name = 'BoardFullError'
  }
}

export function taskView(value: TaskView): TaskView {
  return Object.freeze({ ...value })
}

export function domainState(tasks: readonly TaskView[], scoredTaskIds: readonly TaskId[]): DomainState {
  return Object.freeze({
    tasks: Object.freeze(tasks.map(taskView)),
    scoredTaskIds: Object.freeze([...scoredTaskIds]),
  })
}
