import type { EventPublisher, Observer, ObserverFailureHandler, Subject, Subscription } from './contracts'

export class SynchronousEventBus<E> implements Subject<E>, EventPublisher<E> {
  private readonly observers: Observer<E>[] = []
  private readonly failureHandler: ObserverFailureHandler<E>

  constructor(failureHandler: ObserverFailureHandler<E> = () => {}) { this.failureHandler = failureHandler }

  subscribe(observer: Observer<E>): Subscription {
    if (!this.observers.includes(observer)) this.observers.push(observer)
    return { cancel: () => {
      const index = this.observers.indexOf(observer)
      if (index >= 0) this.observers.splice(index, 1)
    } }
  }

  publish(event: E): void {
    for (const observer of [...this.observers]) {
      try { observer(event) } catch (error) {
        try { this.failureHandler(observer, event, error) } catch { /* falha do tratador não interrompe a entrega */ }
      }
    }
  }

  observerCount(): number { return this.observers.length }
}
