export const OBSERVER_KINDS = ['HISTORY', 'COUNTER', 'ACHIEVEMENTS'] as const
export type ObserverKind = typeof OBSERVER_KINDS[number]

export class ObserverPreferences {
  private readonly values: Readonly<Record<ObserverKind, boolean>>

  private constructor(values: Readonly<Record<ObserverKind, boolean>>) {
    this.values = Object.freeze({ ...values })
    Object.freeze(this)
  }

  static allEnabled(): ObserverPreferences {
    return new ObserverPreferences({ HISTORY: true, COUNTER: true, ACHIEVEMENTS: true })
  }

  static from(values: Readonly<Record<ObserverKind, boolean>>): ObserverPreferences {
    return new ObserverPreferences(values)
  }

  isEnabled(kind: ObserverKind): boolean { return this.values[kind] }
  with(kind: ObserverKind, value: boolean): ObserverPreferences {
    return new ObserverPreferences({ ...this.values, [kind]: value })
  }
  toRecord(): Readonly<Record<ObserverKind, boolean>> { return this.values }
  equals(other: ObserverPreferences): boolean { return OBSERVER_KINDS.every((kind) => this.isEnabled(kind) === other.isEnabled(kind)) }
}
