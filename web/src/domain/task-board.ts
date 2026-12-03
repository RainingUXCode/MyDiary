import { BoardFullError, InvalidStateError, type CompletionResult, type IdGenerator, type TaskId, type TaskView } from './model'
import { Task } from './task'

export const MAX_TASKS = 600
export const MAX_TITLE_LENGTH = 60

export class TaskBoard {
  static readonly MAX_TASKS = MAX_TASKS
  static readonly MAX_TITLE_LENGTH = MAX_TITLE_LENGTH
  private readonly tasksById = new Map<TaskId, Task>()
  private readonly issuedIds = new Set<TaskId>()
  private readonly idGenerator: IdGenerator

  constructor(idGenerator: IdGenerator) { this.idGenerator = idGenerator }

  static restore(views: readonly TaskView[], retiredIds: readonly TaskId[], idGenerator: IdGenerator): TaskBoard {
    if (views.length > MAX_TASKS) throw new InvalidStateError(`Mais de ${MAX_TASKS} tarefas: ${views.length}`)
    const board = new TaskBoard(idGenerator)
    for (const view of views) {
      if (!view?.id) throw new InvalidStateError('Tarefa sem identificador')
      let title: string
      try { title = normalizeTitle(view.title) } catch (error) {
        throw new InvalidStateError(`Título inválido na tarefa ${view.id}: ${(error as Error).message}`)
      }
      if (view.completed && !view.scored) throw new InvalidStateError(`Tarefa concluída que nunca pontuou: ${view.id}`)
      if (board.tasksById.has(view.id)) throw new InvalidStateError(`Tarefa duplicada: ${view.id}`)
      board.tasksById.set(view.id, Task.restored(view.id, title, view.completed, view.scored))
      board.issuedIds.add(view.id)
    }
    for (const id of retiredIds) board.issuedIds.add(id)
    return board
  }

  add(rawTitle: string): TaskView {
    const title = normalizeTitle(rawTitle)
    if (this.tasksById.size >= MAX_TASKS) throw new BoardFullError(MAX_TASKS)
    const id = this.idGenerator.next()
    if (this.issuedIds.has(id)) throw new Error(`Identificador já emitido: ${id}`)
    this.issuedIds.add(id)
    const task = new Task(id, title)
    this.tasksById.set(id, task)
    return task.view()
  }

  complete(id: TaskId): CompletionResult | undefined {
    return this.tasksById.get(id)?.complete()
  }

  uncomplete(id: TaskId): TaskView | undefined {
    return this.tasksById.get(id)?.uncomplete()
  }

  remove(id: TaskId): TaskView | undefined {
    const task = this.tasksById.get(id)
    if (!task) return undefined
    this.tasksById.delete(id)
    return task.view()
  }

  find(id: TaskId): TaskView | undefined {
    const task = this.tasksById.get(id)
    return task?.view()
  }

  tasks(): readonly TaskView[] { return Object.freeze([...this.tasksById.values()].map((task) => task.view())) }
  size(): number { return this.tasksById.size }
  completedCount(): number { return [...this.tasksById.values()].filter((task) => task.view().completed).length }
}

function normalizeTitle(raw: string): string {
  if (typeof raw !== 'string' || raw.trim().length === 0) throw new TypeError('O título da tarefa não pode ser vazio')
  const title = raw.trim()
  if (title.length > MAX_TITLE_LENGTH) throw new RangeError(`O título excede ${MAX_TITLE_LENGTH} caracteres`)
  return title
}
