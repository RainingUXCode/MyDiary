/* Efeitos curtos (SfxEffect, SfxPreferences e SfxService do Java). */

export const SFX_EFFECTS = ['CLICK', 'PAGE', 'CREATE', 'COMPLETE', 'MEDAL'] as const
export type SfxEffect = typeof SFX_EFFECTS[number]

export const sfxUrl = (effect: SfxEffect): string => `/assets/sfx/${effect.toLowerCase()}.mp3`

export interface SfxPreferences { readonly enabled: boolean; readonly volume: number }
export const DEFAULT_SFX_VOLUME = 0.3
export const defaultSfxPreferences = (): SfxPreferences => Object.freeze({ enabled: true, volume: DEFAULT_SFX_VOLUME })

export interface SfxAudio { play(effect: SfxEffect, volume: number): void }
export interface SfxSettingsStore { save(preferences: SfxPreferences): Promise<void> }

/** API usada pelo controlador. */
export interface SoundEffects {
  play(effect: SfxEffect): void
  preferences(): SfxPreferences
  setEnabled(enabled: boolean): Promise<void>
  setVolume(volume: number): Promise<void>
}

export const silentEffects: SoundEffects = {
  play() { }, preferences: defaultSfxPreferences, setEnabled: () => Promise.resolve(), setVolume: () => Promise.resolve(),
}

/** Mantém as preferências, salva cada alteração e aplica o bloqueio global dos efeitos. */
export class SfxService implements SoundEffects {
  private readonly audio: SfxAudio
  private readonly store: SfxSettingsStore
  private current: SfxPreferences
  private writes: Promise<void> = Promise.resolve()

  constructor(audio: SfxAudio, store: SfxSettingsStore, initial: SfxPreferences) {
    this.audio = audio
    this.store = store
    this.current = initial
  }

  play(effect: SfxEffect): void {
    const { enabled, volume } = this.current
    if (enabled && volume > 0) this.audio.play(effect, volume)
  }

  preferences(): SfxPreferences { return this.current }
  setEnabled(enabled: boolean): Promise<void> { return this.update({ ...this.current, enabled }) }
  setVolume(volume: number): Promise<void> { return this.update({ ...this.current, volume: Math.max(0, Math.min(1, volume)) }) }
  flush(): Promise<void> { return this.writes.catch(() => undefined) }

  /** A mudança vale na hora; se a gravação falhar, volta ao que estava e a promessa rejeita. */
  private update(next: SfxPreferences): Promise<void> {
    const previous = this.current
    if (next.enabled === previous.enabled && next.volume === previous.volume) return Promise.resolve()
    const value = this.current = Object.freeze(next)
    const result = this.writes.catch(() => undefined).then(() => this.store.save(value)).catch((error: unknown) => {
      if (this.current === value) this.current = previous
      throw error
    })
    this.writes = result
    return result
  }
}
