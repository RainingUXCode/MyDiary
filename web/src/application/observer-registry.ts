import type { DomainEvent } from '../domain/events'
import type { Observer, Subject, Subscription } from '../observer/contracts'
import { AchievementObserver } from '../observer/achievement-observer'
import { CounterObserver } from '../observer/counter-observer'
import { HistoryObserver } from '../observer/history-observer'
import { OBSERVER_KINDS, ObserverPreferences, type ObserverKind } from './observer-preferences'
import type { TaskService } from './task-service'

export class ObserverRegistry {
  private readonly observerMap: Readonly<Record<ObserverKind, Observer<DomainEvent>>>
  private readonly subscriptions = new Map<ObserverKind, Subscription>()
  private readonly counterObserver: CounterObserver
  private readonly achievementObserver: AchievementObserver
  private readonly bus: Subject<DomainEvent>
  private readonly service: TaskService
  private readonly onChange: (preferences: ObserverPreferences) => void
  private current: ObserverPreferences

  constructor(
    bus: Subject<DomainEvent>,
    service: TaskService,
    history: HistoryObserver,
    counter: CounterObserver,
    achievements: AchievementObserver,
    initial: ObserverPreferences,
    onChange: (preferences: ObserverPreferences) => void = () => {},
  ) {
    this.bus = bus
    this.service = service
    this.onChange = onChange
    this.counterObserver = counter
    this.achievementObserver = achievements
    this.observerMap = Object.freeze({
      HISTORY: (event) => history.onEvent(event),
      COUNTER: (event) => counter.onEvent(event),
      ACHIEVEMENTS: (event) => achievements.onEvent(event),
    })
    this.current = initial
    for (const kind of OBSERVER_KINDS) if (initial.isEnabled(kind)) this.activate(kind)
  }

  isEnabled(kind: ObserverKind): boolean { return this.current.isEnabled(kind) }
  preferences(): ObserverPreferences { return this.current }

  setEnabled(kind: ObserverKind, enabled: boolean): void {
    if (this.current.isEnabled(kind) === enabled) return
    if (enabled) this.activate(kind)
    else {
      this.subscriptions.get(kind)?.cancel()
      this.subscriptions.delete(kind)
    }
    this.current = this.current.with(kind, enabled)
    this.onChange(this.current)
  }

  private activate(kind: ObserverKind): void {
    // Resynchroniza as projeções antes da inscrição, para não perder nem duplicar eventos.
    const observer = this.observerMap[kind]
    if (kind === 'COUNTER') this.counterObserver.resync(this.service.tasks())
    if (kind === 'ACHIEVEMENTS') this.achievementObserver.resync(this.service.achievements())
    this.subscriptions.set(kind, this.bus.subscribe(observer))
  }
}
