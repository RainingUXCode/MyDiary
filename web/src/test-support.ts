import { AchievementLedger } from './domain/achievement-ledger'
import { TaskBoard } from './domain/task-board'
import type { TaskId, TaskView, Clock, IdGenerator } from './domain/model'
import { TaskService } from './application/task-service'
import { SynchronousEventBus } from './observer/synchronous-event-bus'
import type { DomainEvent } from './domain/events'

export class TestIds implements IdGenerator {
  private index = 0
  private readonly values?: readonly TaskId[]
  constructor(values?: readonly TaskId[]) { this.values = values }
  next(): TaskId {
    if (this.values) {
      const value = this.values[this.index++]
      if (value === undefined) throw new RangeError('IDs de teste esgotados')
      return value
    }
    return `task-${++this.index}`
  }
}

export class TestClock implements Clock {
  private index = 0
  private readonly start: string
  constructor(start = '2026-01-01T00:00:00.000Z') { this.start = start }
  instant(): string {
    const date = new Date(Date.parse(this.start) + this.index * 1000).toISOString()
    this.index += 1
    return date
  }
}

export function testTask(overrides: Partial<TaskView> = {}): TaskView {
  return Object.freeze({ id: 'task-existing', title: 'Tarefa', completed: false, scored: false, ...overrides })
}

export function makeService(options: { ids?: IdGenerator; clock?: Clock } = {}) {
  const bus = new SynchronousEventBus<DomainEvent>()
  const board = new TaskBoard(options.ids ?? new TestIds())
  const ledger = new AchievementLedger()
  const service = new TaskService(board, ledger, bus, options.clock ?? new TestClock())
  return { bus, board, ledger, service }
}
