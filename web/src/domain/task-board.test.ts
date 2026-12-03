import { describe, expect, it } from 'vitest'
import { TaskBoard } from './task-board'
import { TestIds } from '../test-support'

describe('TaskBoard', () => {
  it('creates a trimmed pending task', () => {
    const board = new TaskBoard(new TestIds())
    expect(board.add('  estudar  ')).toMatchObject({ id: 'task-1', title: 'estudar', completed: false, scored: false })
  })

  it('uses unique generated ids', () => {
    const board = new TaskBoard(new TestIds())
    expect(board.add('A').id).not.toBe(board.add('B').id)
  })

  it('rejects blank and oversized titles', () => {
    const board = new TaskBoard(new TestIds())
    expect(() => board.add('   ')).toThrow(TypeError)
    expect(() => board.add('x'.repeat(61))).toThrow(RangeError)
    expect(() => board.add(null as unknown as string)).toThrow(TypeError)
  })

  it('enforces the maximum number of tasks', () => {
    const board = new TaskBoard(new TestIds())
    for (let index = 0; index < TaskBoard.MAX_TASKS; index += 1) board.add(`Tarefa ${index}`)
    expect(() => board.add('extra')).toThrow()
  })

  it('keeps the limit when every task is completed', () => {
    const board = new TaskBoard(new TestIds())
    for (let index = 0; index < TaskBoard.MAX_TASKS; index += 1) {
      const task = board.add(`Tarefa ${index}`)
      board.complete(task.id)
    }
    expect(() => board.add('extra')).toThrow()
  })

  it('frees a task slot after removal', () => {
    const board = new TaskBoard(new TestIds())
    for (let index = 0; index < TaskBoard.MAX_TASKS; index += 1) board.add(`Tarefa ${index}`)
    const removed = board.tasks()[0]!
    expect(board.remove(removed.id)?.id).toBe(removed.id)
    expect(board.size()).toBe(TaskBoard.MAX_TASKS - 1)
    expect(board.add('nova').title).toBe('nova')
  })

  it('completes and reopens a task', () => {
    const board = new TaskBoard(new TestIds())
    const task = board.add('Tarefa')
    expect(board.complete(task.id)?.task).toMatchObject({ completed: true, scored: true })
    expect(board.uncomplete(task.id)).toMatchObject({ completed: false, scored: true })
  })

  it('makes completion idempotent', () => {
    const board = new TaskBoard(new TestIds())
    const task = board.add('Tarefa')
    expect(board.complete(task.id)?.firstCompletion).toBe(true)
    expect(board.complete(task.id)).toBeUndefined()
  })

  it('scores only the first completion in the lifetime of a task', () => {
    const board = new TaskBoard(new TestIds())
    const task = board.add('Tarefa')
    expect(board.complete(task.id)?.firstCompletion).toBe(true)
    board.uncomplete(task.id)
    expect(board.complete(task.id)?.firstCompletion).toBe(false)
  })

  it('ignores unknown ids for transitions and removal', () => {
    const board = new TaskBoard(new TestIds())
    expect(board.complete('missing')).toBeUndefined()
    expect(board.uncomplete('missing')).toBeUndefined()
    expect(board.remove('missing')).toBeUndefined()
  })

  it('never reuses an id after removing its task', () => {
    const board = new TaskBoard(new TestIds(['same', 'same']))
    const task = board.add('Tarefa')
    board.remove(task.id)
    expect(() => board.add('Nova')).toThrow(/já emitido/)
  })

  it('returns immutable snapshots of task views', () => {
    const board = new TaskBoard(new TestIds())
    const task = board.add('Antes')
    expect(Object.isFrozen(task)).toBe(true)
    board.complete(task.id)
    expect(task.completed).toBe(false)
    expect(board.find(task.id)?.completed).toBe(true)
  })

  it('does not expose a mutable task collection', () => {
    const board = new TaskBoard(new TestIds())
    board.add('Tarefa')
    const values = board.tasks()
    expect(Object.isFrozen(values)).toBe(true)
    expect(values).toHaveLength(1)
  })
})
