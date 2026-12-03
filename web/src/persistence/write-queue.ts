import type { PersistenceError } from './errors'
import { normalizePersistenceError } from './errors'

export interface AsyncStateRepository<T> {
  save(value: T): Promise<void>
}

export class AutoSavePublisher<T> {
  private tail: Promise<void> = Promise.resolve()
  private pending?: T
  private draining = false
  private error?: PersistenceError
  private readonly listeners = new Set<(error: PersistenceError | undefined) => void>()

  private readonly repository: AsyncStateRepository<T>
  private readonly snapshot: () => T
  constructor(repository: AsyncStateRepository<T>, snapshot: () => T) { this.repository = repository; this.snapshot = snapshot }

  publish(): void {
    this.enqueue(this.snapshot())
  }

  enqueue(value: T): void {
    this.pending = value
    void this.drain()
  }

  flush(): Promise<void> {
    if (!this.pending && !this.draining) return this.tail
    return this.drain()
  }

  lastError(): PersistenceError | undefined { return this.error }
  onError(listener: (error: PersistenceError | undefined) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private drain(): Promise<void> {
    if (this.draining) return this.tail
    this.draining = true
    this.tail = this.tail.then(async () => {
      while (this.pending !== undefined) {
        const value = this.pending
        this.pending = undefined
        try { await this.repository.save(value); this.error = undefined }
        catch (error) { this.error = normalizePersistenceError(error) }
        for (const listener of this.listeners) listener(this.error)
      }
    }).finally(() => { this.draining = false; if (this.pending !== undefined) void this.drain() })
    return this.tail
  }

  installLifecycleFlush(target?: Window, doc?: Document): () => void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return () => {}
    const eventTarget = target ?? window
    const visibilityDocument = doc ?? document
    const onPageHide = () => { void this.flush() }
    const onVisibility = () => { if (visibilityDocument.visibilityState === 'hidden') void this.flush() }
    eventTarget.addEventListener('pagehide', onPageHide)
    visibilityDocument.addEventListener('visibilitychange', onVisibility)
    return () => { eventTarget.removeEventListener('pagehide', onPageHide); visibilityDocument.removeEventListener('visibilitychange', onVisibility) }
  }
}
