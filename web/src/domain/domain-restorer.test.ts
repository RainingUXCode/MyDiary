import { describe, expect, it } from 'vitest'
import { restoreDomain } from './domain-restorer'
import { MAX_TASKS } from './task-board'
import { domainState, InvalidStateError, type DomainState } from './model'
import { TestIds, testTask } from '../test-support'

describe('DomainRestorer', () => {
  it('restores tasks and ordered scored ids exactly', () => {
    const state = domainState([testTask({ completed: true, scored: true })], ['task-existing'])
    const restored = restoreDomain(state, new TestIds())
    expect(restored.board.tasks()).toEqual(state.tasks)
    expect(restored.ledger.scoredTaskIds()).toEqual(['task-existing'])
  })

  it('does not score a task again after restoration', () => {
    const restored = restoreDomain(domainState([testTask({ scored: true })], ['task-existing']), new TestIds())
    expect(restored.board.complete('task-existing')?.firstCompletion).toBe(false)
    expect(restored.ledger.totalScored()).toBe(1)
  })

  it('continues progression after restoration', () => {
    const restored = restoreDomain(domainState([], ['a', 'b', 'c']), new TestIds())
    expect(restored.ledger.register('d')?.name).toBe('BRONZE_MEDAL')
  })

  it('restores a completed ledger', () => {
    const ids = Array.from({ length: 16 }, (_, index) => `id-${index}`)
    const restored = restoreDomain(domainState([], ids), new TestIds())
    expect(restored.ledger.isComplete()).toBe(true)
    expect(restored.ledger.progress().totalScored).toBe(16)
  })

  it('allows a scored task outside the ledger once the ledger is full', () => {
    const ids = Array.from({ length: 16 }, (_, index) => `id-${index}`)
    const state = domainState([testTask({ id: 'legacy', completed: true, scored: true })], ids)
    expect(restoreDomain(state, new TestIds()).board.find('legacy')?.scored).toBe(true)
  })

  it('rejects duplicate task ids', () => {
    const one = testTask({ id: 'duplicate' })
    const bad = { tasks: [one, one], scoredTaskIds: [] } as unknown as DomainState
    expect(() => restoreDomain(bad, new TestIds())).toThrow(InvalidStateError)
  })

  it('rejects duplicate ledger ids', () => {
    expect(() => restoreDomain(domainState([], ['same', 'same']), new TestIds())).toThrow(InvalidStateError)
  })

  it('rejects task and ledger data above their limits', () => {
    const manyTasks = Array.from({ length: MAX_TASKS + 1 }, (_, index) => testTask({ id: `id-${index}` }))
    expect(() => restoreDomain({ tasks: manyTasks, scoredTaskIds: [] }, new TestIds())).toThrow(InvalidStateError)
    expect(() => restoreDomain(domainState([], Array.from({ length: 17 }, (_, index) => `id-${index}`)), new TestIds()))
      .toThrow(InvalidStateError)
  })

  it('rejects a completed task that was never scored', () => {
    const bad = { tasks: [testTask({ completed: true, scored: false })], scoredTaskIds: [] } as unknown as DomainState
    expect(() => restoreDomain(bad, new TestIds())).toThrow(InvalidStateError)
  })

  it('rejects a ledger entry for a task that is marked unscored', () => {
    const state = { tasks: [testTask()], scoredTaskIds: ['task-existing'] } as unknown as DomainState
    expect(() => restoreDomain(state, new TestIds())).toThrow(/ledger diz/)
  })

  it('rejects a lost point before the ledger is complete', () => {
    const state = { tasks: [testTask({ scored: true })], scoredTaskIds: [] } as unknown as DomainState
    expect(() => restoreDomain(state, new TestIds())).toThrow(/ponto perdido/)
  })

  it('rejects invalid saved titles', () => {
    const state = { tasks: [testTask({ title: '   ' })], scoredTaskIds: [] } as unknown as DomainState
    expect(() => restoreDomain(state, new TestIds())).toThrow(InvalidStateError)
  })

  it('never reissues a scored id after restoration', () => {
    const restored = restoreDomain(domainState([], ['retired']), new TestIds(['retired']))
    expect(() => restored.board.add('nova')).toThrow(/já emitido/)
  })

  it('counts restored tasks against the board limit', () => {
    const views = Array.from({ length: MAX_TASKS }, (_, index) => testTask({ id: `task-${index}` }))
    const restored = restoreDomain(domainState(views, []), new TestIds())
    expect(() => restored.board.add('extra')).toThrow()
  })

  it('copies and freezes DomainState records and their arrays', () => {
    const tasks = [testTask()]
    const ids = ['task-existing']
    const state = domainState(tasks, ids)
    tasks.length = 0
    ids.push('later')
    expect(state.tasks).toHaveLength(1)
    expect(state.scoredTaskIds).toEqual(['task-existing'])
    expect(Object.isFrozen(state)).toBe(true)
    expect(Object.isFrozen(state.tasks)).toBe(true)
  })
})
