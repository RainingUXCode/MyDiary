import { SFX_EFFECTS, sfxUrl, type SfxAudio, type SfxEffect } from '../sfx/sfx-service'

export interface SfxPlatform {
  context(): AudioContext
  bytes(url: string): Promise<ArrayBuffer>
}

const browserPlatform: SfxPlatform = {
  context: () => new AudioContext(),
  bytes: async url => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${url}: ${response.status}`)
    return response.arrayBuffer()
  },
}

/**
 * ClasspathSfxAudio em Web Audio: os cinco efeitos são baixados na abertura e decodificados uma vez,
 * um efeito por vez (o mais novo interrompe o anterior), ganho = volume. O contexto só nasce no
 * primeiro efeito, que sempre vem de um clique ou tecla.
 */
export class BrowserSfx implements SfxAudio {
  private readonly platform: SfxPlatform
  private readonly bytes = new Map<SfxEffect, Promise<ArrayBuffer | undefined>>()
  private readonly buffers = new Map<SfxEffect, AudioBuffer>()
  private audio: AudioContext | undefined
  private current: AudioBufferSourceNode | undefined
  private pending: { effect: SfxEffect; volume: number } | undefined

  constructor(platform: SfxPlatform = browserPlatform) {
    this.platform = platform
    for (const effect of SFX_EFFECTS) {
      this.bytes.set(effect, platform.bytes(sfxUrl(effect)).catch(error => { console.warn('efeito sonoro indisponível', error); return undefined }))
    }
  }

  play(effect: SfxEffect, volume: number): void {
    try {
      const context = this.audio ?? this.start()
      if (context.state === 'suspended') void context.resume()
      if (this.buffers.has(effect)) { this.pending = undefined; this.emit(effect, volume) }
      else this.pending = { effect, volume }
    } catch (error) {
      console.warn('efeito sonoro não tocou', error) // som nunca derruba o app
    }
  }

  private start(): AudioContext {
    const context = this.audio = this.platform.context()
    for (const [effect, bytes] of this.bytes) {
      bytes.then(async data => {
        if (!data) return
        this.buffers.set(effect, await context.decodeAudioData(data))
        const pending = this.pending
        if (pending?.effect === effect) { this.pending = undefined; this.emit(effect, pending.volume) }
      }).catch(error => console.warn('efeito sonoro ilegível', error))
    }
    return context
  }

  private emit(effect: SfxEffect, volume: number): void {
    const context = this.audio!
    try { this.current?.stop() } catch { /* já terminou */ }
    const source = context.createBufferSource(), level = context.createGain()
    source.buffer = this.buffers.get(effect)!
    level.gain.value = Math.max(0, Math.min(1, volume))
    source.connect(level)
    level.connect(context.destination)
    source.start()
    this.current = source
  }
}
