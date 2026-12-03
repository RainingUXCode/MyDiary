import { taskView, type CompletionResult, type TaskId, type TaskView } from './model'

/** Entidade interna do agregado; transições do conjunto continuam no TaskBoard. */
export class Task {
  readonly id: TaskId
  readonly title: string
  private completed: boolean
  private scored: boolean

  constructor(id: TaskId, title: string, completed = false, scored = false) {
    this.id = id
    this.title = title
    this.completed = completed
    this.scored = scored
  }

  static restored(id: TaskId, title: string, completed: boolean, scored: boolean): Task {
    return new Task(id, title, completed, scored)
  }

  complete(): CompletionResult | undefined {
    if (this.completed) return undefined
    this.completed = true
    const firstCompletion = !this.scored
    if (firstCompletion) this.scored = true
    return Object.freeze({ task: this.view(), firstCompletion })
  }

  uncomplete(): TaskView | undefined {
    if (!this.completed) return undefined
    this.completed = false
    return this.view()
  }

  view(): TaskView {
    return taskView({ id: this.id, title: this.title, completed: this.completed, scored: this.scored })
  }
}
