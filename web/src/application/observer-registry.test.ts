import { describe, expect, it } from 'vitest'
import { ObserverRegistry } from './observer-registry'
import { ObserverPreferences } from './observer-preferences'
import { AchievementObserver } from '../observer/achievement-observer'
import { CounterObserver } from '../observer/counter-observer'
import { HistoryObserver } from '../observer/history-observer'
import { makeService } from '../test-support'

function preferences(history: boolean, counter: boolean, achievements: boolean) {
  return ObserverPreferences.from({ HISTORY: history, COUNTER: counter, ACHIEVEMENTS: achievements })
}

function registryFixture(initial = ObserverPreferences.allEnabled(), onChange: (next: ObserverPreferences) => void = () => {}) {
  const fixture = makeService()
  const history = new HistoryObserver()
  const counter = new CounterObserver()
  const achievements = new AchievementObserver()
  const registry = new ObserverRegistry(fixture.bus, fixture.service, history, counter, achievements, initial, onChange)
  return { ...fixture, history, counter, achievements, registry }
}

describe('ObserverRegistry', () => {
  it('respects the initial preferences', () => {
    const value = registryFixture(preferences(false, true, false))
    value.service.createTask('Uma')
    expect(value.registry.isEnabled('HISTORY')).toBe(false)
    expect(value.registry.isEnabled('COUNTER')).toBe(true)
    expect(value.registry.isEnabled('ACHIEVEMENTS')).toBe(false)
    expect(value.history.entries()).toHaveLength(0)
    expect(value.counter.label()).toBe('0 de 1')
  })

  it('freezes projections while disabled and resynchronizes when enabled', () => {
    const value = registryFixture()
    value.service.createTask('Uma')
    value.registry.setEnabled('COUNTER', false)
    value.service.createTask('Duas')
    expect(value.counter.taskCount()).toBe(1)
    value.registry.setEnabled('COUNTER', true)
    expect(value.counter.taskCount()).toBe(2)
  })

  it('does not change domain achievements while toggling observers', () => {
    const value = registryFixture()
    const task = value.service.createTask('Uma')
    value.service.complete(task.id)
    value.registry.setEnabled('ACHIEVEMENTS', false)
    value.registry.setEnabled('HISTORY', false)
    expect(value.service.achievements().totalScored).toBe(1)
  })

  it('keeps scoring while the achievement observer is disabled', () => {
    const value = registryFixture(preferences(true, true, false))
    const task = value.service.createTask('Uma')
    value.service.complete(task.id)
    expect(value.service.achievements().totalScored).toBe(1)
    expect(value.achievements.progress().totalScored).toBe(0)
    value.registry.setEnabled('ACHIEVEMENTS', true)
    expect(value.achievements.progress().totalScored).toBe(1)
  })

  it('publishes no domain events when a preference changes', () => {
    const value = registryFixture()
    const observed: string[] = []
    value.bus.subscribe((event) => observed.push(event.type))
    value.registry.setEnabled('HISTORY', false)
    value.registry.setEnabled('HISTORY', true)
    expect(observed).toEqual([])
  })

  it('reports changes only when the preference actually changes', () => {
    const changes: ObserverPreferences[] = []
    const value = registryFixture(ObserverPreferences.allEnabled(), (next) => changes.push(next))
    value.registry.setEnabled('HISTORY', true)
    value.registry.setEnabled('HISTORY', false)
    value.registry.setEnabled('HISTORY', false)
    expect(changes).toHaveLength(1)
    expect(changes[0]?.isEnabled('HISTORY')).toBe(false)
  })

  it('stops history while disabled and records again after reactivation', () => {
    const value = registryFixture()
    value.service.createTask('Antes')
    value.registry.setEnabled('HISTORY', false)
    value.service.createTask('Durante')
    value.registry.setEnabled('HISTORY', true)
    value.service.createTask('Depois')
    expect(value.history.entries().map((entry) => entry.taskTitle)).toEqual(['Depois', 'Antes'])
  })

  it('returns immutable preferences when changing one observer', () => {
    const original = ObserverPreferences.allEnabled()
    const changed = original.with('COUNTER', false)
    expect(original.isEnabled('COUNTER')).toBe(true)
    expect(changed.isEnabled('COUNTER')).toBe(false)
    expect(Object.isFrozen(original)).toBe(true)
    expect(Object.isFrozen(original.toRecord())).toBe(true)
  })
})
