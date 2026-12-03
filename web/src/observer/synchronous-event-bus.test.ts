import { describe, expect, it } from 'vitest'
import { SynchronousEventBus } from './synchronous-event-bus'

describe('SynchronousEventBus', () => {
  it('delivers synchronously in subscription order', () => {
    const bus = new SynchronousEventBus<number>()
    const received: string[] = []
    bus.subscribe((event) => received.push(`a${event}`))
    bus.subscribe((event) => received.push(`b${event}`))
    bus.publish(1)
    expect(received).toEqual(['a1', 'b1'])
  })

  it('supports unsubscribe', () => {
    const bus = new SynchronousEventBus<number>()
    const received: number[] = []
    const subscription = bus.subscribe((event) => received.push(event))
    subscription.cancel()
    bus.publish(1)
    expect(received).toEqual([])
  })

  it('ignores duplicate subscriptions of the same observer', () => {
    const bus = new SynchronousEventBus<number>()
    let count = 0
    const observer = () => { count += 1 }
    bus.subscribe(observer)
    bus.subscribe(observer)
    bus.publish(1)
    expect(bus.observerCount()).toBe(1)
    expect(count).toBe(1)
  })

  it('isolates an observer failure and reports it', () => {
    const failures: unknown[] = []
    const bus = new SynchronousEventBus<number>((_observer, _event, error) => failures.push(error))
    let laterObserverCalled = false
    bus.subscribe(() => { throw new Error('broken') })
    bus.subscribe(() => { laterObserverCalled = true })
    expect(() => bus.publish(1)).not.toThrow()
    expect(failures).toHaveLength(1)
    expect(laterObserverCalled).toBe(true)
  })

  it('contains a failure from the failure handler itself', () => {
    const bus = new SynchronousEventBus<number>(() => { throw new Error('failure handler') })
    bus.subscribe(() => { throw new Error('observer') })
    expect(() => bus.publish(1)).not.toThrow()
  })

  it('publishes safely with no observers', () => {
    const bus = new SynchronousEventBus<number>()
    expect(bus.observerCount()).toBe(0)
    expect(() => bus.publish(1)).not.toThrow()
  })
})
