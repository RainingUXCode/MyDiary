import { describe, expect, it } from 'vitest'
import type { DomainEvent } from '../domain/events'
import { AchievementProgress } from '../domain/achievement-progress'
import { AchievementObserver } from './achievement-observer'
import { CounterObserver } from './counter-observer'
import { HistoryObserver } from './history-observer'
import { SynchronousEventBus } from './synchronous-event-bus'
import { MILESTONES } from '../domain/milestone'
import { makeService, testTask } from '../test-support'

const task = testTask({ id: 'one', title: 'Uma' })
const created: DomainEvent = Object.freeze({ type: 'TaskCreated', task, occurredAt: 't1' })
const completed: DomainEvent = Object.freeze({
  type: 'TaskCompleted', task: Object.freeze({ ...task, completed: true, scored: true }), firstCompletion: true, occurredAt: 't2',
})
const firstMilestone = MILESTONES[0]!
const milestoneEvent: DomainEvent = Object.freeze({ type: 'MilestoneUnlocked', milestone: firstMilestone, totalScored: 1, cause: 'one', occurredAt: 't' })
const uncompleted: DomainEvent = Object.freeze({ type: 'TaskUncompleted', task, occurredAt: 't3' })
const deleted: DomainEvent = Object.freeze({ type: 'TaskDeleted', task, occurredAt: 't4' })

describe('Observers', () => {
  it('records task creation, completion and deletion in reverse order', () => {
    const observer = new HistoryObserver()
    observer.onEvent(created)
    observer.onEvent(completed)
    observer.onEvent(deleted)
    expect(observer.entries().map((entry) => entry.kind)).toEqual(['DELETED', 'COMPLETED', 'CREATED'])
  })

  it('ignores unrelated event types in the history projection', () => {
    const observer = new HistoryObserver()
    observer.onEvent(uncompleted)
    observer.onEvent(milestoneEvent)
    expect(observer.entries()).toEqual([])
  })

  it('bounds, restores and clears history', () => {
    const observer = new HistoryObserver()
    for (let index = 0; index < HistoryObserver.MAX_ENTRIES + 5; index += 1) {
      observer.onEvent(Object.freeze({ ...created, occurredAt: `t${index}`, task: Object.freeze({ ...task, id: `id-${index}` }) }))
    }
    expect(observer.entries()).toHaveLength(HistoryObserver.MAX_ENTRIES)
    const snapshot = observer.entries()
    const latest = snapshot[0]?.taskId
    observer.clear()
    expect(observer.entries()).toEqual([])
    observer.load(snapshot)
    expect(observer.entries()).toHaveLength(HistoryObserver.MAX_ENTRIES)
    expect(observer.entries()[0]?.taskId).toBe(latest)
  })

  it('labels the current task counts', () => {
    const observer = new CounterObserver()
    observer.onEvent(created)
    observer.onEvent(completed)
    expect(observer.label()).toBe('1 de 1')
  })

  it('reduces the counter when a task is reopened or deleted', () => {
    const observer = new CounterObserver()
    observer.onEvent(created)
    observer.onEvent(completed)
    observer.onEvent(uncompleted)
    expect(observer.label()).toBe('0 de 1')
    observer.onEvent(completed)
    observer.onEvent(deleted)
    expect(observer.label()).toBe('0 de 0')
  })

  it('ignores milestone events in the current task counter', () => {
    const observer = new CounterObserver()
    observer.onEvent(milestoneEvent)
    expect(observer.label()).toBe('0 de 0')
  })

  it('tracks achievement milestones cumulatively', () => {
    const observer = new AchievementObserver()
    observer.onEvent(milestoneEvent)
    expect(observer.progress().totalScored).toBe(1)
    expect(observer.lastUnlocked()?.number).toBe(1)
  })

  it('keeps achievement progress through task churn', () => {
    const observer = new AchievementObserver(new AchievementProgress(3))
    observer.onEvent(created)
    observer.onEvent(uncompleted)
    observer.onEvent(deleted)
    expect(observer.progress().totalScored).toBe(3)
  })

  it('keeps projections independent from each other', () => {
    const history = new HistoryObserver()
    const counter = new CounterObserver()
    const achievements = new AchievementObserver()
    history.onEvent(created)
    counter.onEvent(created)
    achievements.onEvent(milestoneEvent)
    expect(history.entries()).toHaveLength(1)
    expect(counter.label()).toBe('0 de 1')
    expect(achievements.progress().totalScored).toBe(1)
  })

  it('stops an observer after its subscription is cancelled', () => {
    const bus = new SynchronousEventBus<DomainEvent>()
    const observer = new HistoryObserver()
    const subscription = bus.subscribe((event) => observer.onEvent(event))
    bus.publish(created)
    subscription.cancel()
    bus.publish(completed)
    expect(observer.entries()).toHaveLength(1)
  })

  it('resynchronizes the counter from a task snapshot', () => {
    const observer = new CounterObserver([testTask({ id: 'a', completed: true }), testTask({ id: 'b' })])
    expect(observer.label()).toBe('1 de 2')
    observer.resync([testTask({ id: 'c', completed: true })])
    expect(observer.label()).toBe('1 de 1')
  })

  it('matches the combined service scenario projections', () => {
    const { bus, service } = makeService()
    const history = new HistoryObserver()
    const counter = new CounterObserver()
    const achievements = new AchievementObserver()
    bus.subscribe((event) => history.onEvent(event))
    bus.subscribe((event) => counter.onEvent(event))
    bus.subscribe((event) => achievements.onEvent(event))
    const value = service.createTask('Demo')
    service.complete(value.id)
    service.uncomplete(value.id)
    service.delete(value.id)
    expect(history.entries().map((entry) => entry.kind)).toEqual(['DELETED', 'COMPLETED', 'CREATED'])
    expect(counter.label()).toBe('0 de 0')
    expect(achievements.progress().totalScored).toBe(1)
  })
})
