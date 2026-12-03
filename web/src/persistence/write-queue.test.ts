import { describe, expect, it } from 'vitest'
import { AutoSavePublisher } from './write-queue'

describe('AutoSavePublisher queue', () => {
  it('serializes writes and lets the latest pending snapshot win', async () => {
    const saved: number[] = []
    let active = 0
    let maximumActive = 0
    let release: (() => void) | undefined
    let first = true
    const queue = new AutoSavePublisher<number>({ save: async (value) => {
      active += 1; maximumActive = Math.max(maximumActive, active)
      if (first) { first = false; await new Promise<void>((resolve) => { release = resolve }) }
      saved.push(value)
      active -= 1
    } }, () => 0)
    queue.enqueue(1); await Promise.resolve(); queue.enqueue(2); queue.enqueue(3)
    release?.(); await queue.flush()
    expect(saved).toEqual([1, 3])
    expect(maximumActive).toBe(1)
  })
})
