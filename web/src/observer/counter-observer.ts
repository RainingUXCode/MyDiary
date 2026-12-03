import type { DomainEvent } from '../domain/events'
import type { TaskId, TaskView } from '../domain/model'

export class CounterObserver {
  private readonly existing = new Set<TaskId>()
  private readonly completed = new Set<TaskId>()

  constructor(initial: readonly TaskView[] = []) { this.resync(initial) }

  resync(tasks: readonly TaskView[]): void {
    this.existing.clear()
    this.completed.clear()
    for (const task of tasks) this.track(task)
  }

  onEvent(event: DomainEvent): void {
    if (event.type === 'TaskCreated') this.existing.add(event.task.id)
    else if (event.type === 'TaskCompleted') {
      this.existing.add(event.task.id)
      this.completed.add(event.task.id)
    } else if (event.type === 'TaskUncompleted') this.completed.delete(event.task.id)
    else if (event.type === 'TaskDeleted') {
      this.existing.delete(event.task.id)
      this.completed.delete(event.task.id)
    }
  }

  completedCount(): number { return this.completed.size }
  taskCount(): number { return this.existing.size }
  label(): string { return `${this.completed.size} de ${this.existing.size}` }

  private track(task: TaskView): void {
    this.existing.add(task.id)
    if (task.completed) this.completed.add(task.id)
  }
}
