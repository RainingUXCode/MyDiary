import { AchievementLedger } from '../domain/achievement-ledger'
import type { AchievementProgress } from '../domain/achievement-progress'
import type { DomainState, TaskId, TaskView, Clock } from '../domain/model'
import { domainState } from '../domain/model'
import type { DomainEvent } from '../domain/events'
import { freezeEvent } from '../domain/events'
import type { EventPublisher } from '../observer/contracts'
import type { TaskBoard } from '../domain/task-board'

export class TaskService {
  private readonly board: TaskBoard
  private readonly ledger: AchievementLedger
  private readonly events: EventPublisher<DomainEvent>
  private readonly clock: Clock

  constructor(
    board: TaskBoard,
    ledger: AchievementLedger,
    events: EventPublisher<DomainEvent>,
    clock: Clock,
  ) {
    this.board = board
    this.ledger = ledger
    this.events = events
    this.clock = clock
  }

  createTask(title: string): TaskView {
    const task = this.board.add(title)
    this.events.publish(freezeEvent({ type: 'TaskCreated', task, occurredAt: this.clock.instant() }))
    return task
  }

  complete(id: TaskId): boolean {
    const result = this.board.complete(id)
    if (!result) return false
    const now = this.clock.instant()
    const milestone = result.firstCompletion ? this.ledger.register(id) : undefined
    const total = this.ledger.totalScored()
    this.events.publish(freezeEvent({
      type: 'TaskCompleted', task: result.task, firstCompletion: result.firstCompletion, occurredAt: now,
    }))
    if (milestone) this.events.publish(freezeEvent({
      type: 'MilestoneUnlocked', milestone, totalScored: total, cause: id, occurredAt: now,
    }))
    return true
  }

  uncomplete(id: TaskId): boolean {
    const task = this.board.uncomplete(id)
    if (!task) return false
    this.events.publish(freezeEvent({ type: 'TaskUncompleted', task, occurredAt: this.clock.instant() }))
    return true
  }

  toggle(id: TaskId): boolean {
    const task = this.board.find(id)
    if (!task) return false
    return task.completed ? this.uncomplete(id) : this.complete(id)
  }

  delete(id: TaskId): boolean {
    const task = this.board.remove(id)
    if (!task) return false
    this.events.publish(freezeEvent({ type: 'TaskDeleted', task, occurredAt: this.clock.instant() }))
    return true
  }

  domainState(): DomainState { return domainState(this.board.tasks(), this.ledger.scoredTaskIds()) }
  tasks(): readonly TaskView[] { return this.board.tasks() }
  completedCount(): number { return this.board.completedCount() }
  achievements(): AchievementProgress { return this.ledger.progress() }
}
