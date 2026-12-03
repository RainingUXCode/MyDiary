export type Observer<E> = (event: E) => void
export type EventPublisher<E> = { publish(event: E): void }
export type Subscription = { cancel(): void }
export type Subject<E> = { subscribe(observer: Observer<E>): Subscription }
export type ObserverFailureHandler<E> = (observer: Observer<E>, event: E, error: unknown) => void
