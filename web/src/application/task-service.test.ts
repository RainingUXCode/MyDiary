import { describe, expect, it } from 'vitest'
import type { DomainEvent } from '../domain/events'
import { makeService, TestClock, TestIds } from '../test-support'
import { TaskBoard } from '../domain/task-board'
import { AchievementLedger } from '../domain/achievement-ledger'
import { TaskService } from './task-service'
import { SynchronousEventBus } from '../observer/synchronous-event-bus'

describe('TaskService', () => {
  it('publishes task creation with an injected timestamp', () => {
    const { bus, service } = makeService()
    const events: DomainEvent[] = []
    bus.subscribe((event) => events.push(event))
    const task = service.createTask('Uma')
    expect(task.id).toBe('task-1')
    expect(events).toEqual([{ type: 'TaskCreated', task, occurredAt: '2026-01-01T00:00:00.000Z' }])
  })

  it('allows the seventh task because pagination is a view concern', () => {
    const { service } = makeService()
    for (let index = 0; index < 7; index += 1) service.createTask(`Task ${index}`)
    expect(service.tasks()).toHaveLength(7)
  })

  it('publishes completion before its unlocked milestone', () => {
    const { bus, service } = makeService()
    const task = service.createTask('Uma')
    const events: DomainEvent[] = []
    bus.subscribe((event) => events.push(event))
    expect(service.complete(task.id)).toBe(true)
    expect(events.map((event) => event.type)).toEqual(['TaskCompleted', 'MilestoneUnlocked'])
    expect(events[0]).toMatchObject({ firstCompletion: true })
  })

  it('does not score or emit a milestone for a later completion', () => {
    const { bus, service } = makeService()
    const task = service.createTask('Uma')
    service.complete(task.id)
    service.uncomplete(task.id)
    const events: DomainEvent[] = []
    bus.subscribe((event) => events.push(event))
    expect(service.complete(task.id)).toBe(true)
    expect(events.map((event) => event.type)).toEqual(['TaskCompleted'])
    expect(events[0]).toMatchObject({ firstCompletion: false })
    expect(service.achievements().totalScored).toBe(1)
  })

  it('makes rapid repeated completion calls idempotent', () => {
    const { service } = makeService()
    const task = service.createTask('Uma')
    expect([service.complete(task.id), service.complete(task.id), service.complete(task.id)]).toEqual([true, false, false])
    expect(service.achievements().totalScored).toBe(1)
  })

  it('supports rapid toggling without double scoring', () => {
    const { service } = makeService()
    const task = service.createTask('Uma')
    expect([service.toggle(task.id), service.toggle(task.id), service.toggle(task.id)]).toEqual([true, true, true])
    expect(service.completedCount()).toBe(1)
    expect(service.achievements().totalScored).toBe(1)
  })

  it('publishes uncompletion with the new pending snapshot', () => {
    const { bus, service } = makeService()
    const task = service.createTask('Uma')
    service.complete(task.id)
    const events: DomainEvent[] = []
    bus.subscribe((event) => events.push(event))
    expect(service.uncomplete(task.id)).toBe(true)
    expect(events[0]).toMatchObject({ type: 'TaskUncompleted', task: { completed: false, scored: true } })
  })

  it('keeps scored achievements after deleting a task', () => {
    const { service } = makeService()
    const task = service.createTask('Uma')
    service.complete(task.id)
    service.delete(task.id)
    expect(service.tasks()).toEqual([])
    expect(service.achievements().totalScored).toBe(1)
  })

  it('removes deleted tasks from the current domain state', () => {
    const { service } = makeService()
    const task = service.createTask('Uma')
    expect(service.delete(task.id)).toBe(true)
    expect(service.delete(task.id)).toBe(false)
    expect(service.tasks()).toEqual([])
  })

  it('allocates a different id after delete and create', () => {
    const { service } = makeService()
    const one = service.createTask('Uma')
    service.delete(one.id)
    const two = service.createTask('Duas')
    expect(two.id).not.toBe(one.id)
  })

  it('publishes all sixteen milestones in order', () => {
    const { bus, service } = makeService()
    const tasks = Array.from({ length: 16 }, (_, index) => service.createTask(`Task ${index}`))
    const unlocked: string[] = []
    bus.subscribe((event) => { if (event.type === 'MilestoneUnlocked') unlocked.push(event.milestone.name) })
    for (const task of tasks) service.complete(task.id)
    expect(unlocked).toHaveLength(16)
    expect(unlocked.at(-1)).toBe('MAX_ACHIEVEMENT')
  })

  it('publishes no seventeenth milestone after maximum progress', () => {
    const { bus, service } = makeService()
    const tasks = Array.from({ length: 17 }, (_, index) => service.createTask(`Task ${index}`))
    let milestoneCount = 0
    bus.subscribe((event) => { if (event.type === 'MilestoneUnlocked') milestoneCount += 1 })
    for (const task of tasks) service.complete(task.id)
    expect(milestoneCount).toBe(16)
    expect(service.achievements().totalScored).toBe(16)
  })

  it('separates current completed count from historical scored total', () => {
    const { service } = makeService()
    const task = service.createTask('Uma')
    service.complete(task.id)
    service.uncomplete(task.id)
    expect(service.completedCount()).toBe(0)
    expect(service.achievements().totalScored).toBe(1)
  })

  it('keeps valid domain state when an observer throws', () => {
    const { bus, service } = makeService()
    bus.subscribe(() => { throw new Error('observer') })
    const task = service.createTask('Uma')
    expect(service.complete(task.id)).toBe(true)
    expect(service.completedCount()).toBe(1)
  })

  it('continues delivery when the first observer throws', () => {
    const { bus, service } = makeService()
    const delivered: string[] = []
    bus.subscribe(() => { throw new Error('first') })
    bus.subscribe((event) => delivered.push(event.type))
    service.createTask('Uma')
    expect(delivered).toEqual(['TaskCreated'])
  })

  it('keeps the score when an observer fails on milestone delivery', () => {
    const { bus, service } = makeService()
    const task = service.createTask('Uma')
    bus.subscribe((event) => { if (event.type === 'MilestoneUnlocked') throw new Error('milestone observer') })
    expect(service.complete(task.id)).toBe(true)
    expect(service.achievements().totalScored).toBe(1)
  })

  it('keeps ids distinct across repeated create-delete cycles', () => {
    const { service } = makeService()
    const ids = new Set<string>()
    for (let index = 0; index < 50; index += 1) {
      const task = service.createTask(`Task ${index}`)
      expect(ids.has(task.id)).toBe(false)
      ids.add(task.id)
      service.delete(task.id)
    }
    expect(ids.size).toBe(50)
  })

  it('preserves Java reentrant nested delivery order', () => {
    const { bus, service } = makeService()
    const outer = service.createTask('outer')
    const order: string[] = []
    let entered = false
    bus.subscribe((event) => {
      order.push(`first:${event.type}`)
      if (event.type === 'TaskCompleted' && !entered) {
        entered = true
        service.createTask('inner')
      }
    })
    bus.subscribe((event) => order.push(`second:${event.type}`))
    service.complete(outer.id)
    expect(order).toEqual([
      'first:TaskCompleted',
      'first:TaskCreated', 'second:TaskCreated',
      'second:TaskCompleted',
      'first:MilestoneUnlocked', 'second:MilestoneUnlocked',
    ])
  })

  it('freezes event snapshots and domain state records', () => {
    const { bus, service } = makeService()
    let captured: DomainEvent | undefined
    bus.subscribe((event) => { captured = event })
    service.createTask('Uma')
    const state = service.domainState()
    expect(Object.isFrozen(captured)).toBe(true)
    expect(Object.isFrozen(state)).toBe(true)
    expect(Object.isFrozen(state.tasks)).toBe(true)
  })

  it('uses injected clock and id ports without system time or random ids', () => {
    const bus = new SynchronousEventBus<DomainEvent>()
    const board = new TaskBoard(new TestIds(['fixed-id']))
    const service = new TaskService(board, new AchievementLedger(), bus, new TestClock('2030-02-03T04:05:06.000Z'))
    let event: DomainEvent | undefined
    bus.subscribe((value) => { event = value })
    const task = service.createTask('Fixed')
    expect(task.id).toBe('fixed-id')
    expect(event?.occurredAt).toBe('2030-02-03T04:05:06.000Z')
  })
})
