import type { Clock, IdGenerator, TaskId } from '../domain/model'

export class SystemClock implements Clock {
  instant(): string { return new Date().toISOString() }
}

export class BrowserIdGenerator implements IdGenerator {
  next(): TaskId { return globalThis.crypto.randomUUID() }
}

export class FixedClock implements Clock {
  private current: string
  private readonly stepMs: number
  constructor(current: string, stepMs = 0) { this.current = current; this.stepMs = stepMs }
  instant(): string {
    const value = this.current
    if (this.stepMs !== 0) this.current = new Date(Date.parse(this.current) + this.stepMs).toISOString()
    return value
  }
}

export class SequenceIdGenerator implements IdGenerator {
  private index = 0
  private readonly ids: readonly TaskId[]
  constructor(ids: readonly TaskId[]) { this.ids = ids }
  next(): TaskId {
    const id = this.ids[this.index++]
    if (id === undefined) throw new RangeError('A sequência de IDs acabou')
    return id
  }
}
