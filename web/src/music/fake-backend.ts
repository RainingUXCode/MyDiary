import type { AudioBackend, Playback, PlaybackEvents } from './player-engine'

/** FakeBackend do Java: não toca nada, registra tudo e deixa o teste "terminar" a faixa. */
export class FakePlayback implements Playback {
  started = false
  paused = false
  closed = false
  readonly path: string
  volume: number
  readonly events: PlaybackEvents
  constructor(path: string, volume: number, events: PlaybackEvents) { this.path = path; this.volume = volume; this.events = events }
  get name(): string { return this.path.slice(this.path.lastIndexOf('/') + 1) }
  start(): void { this.started = true }
  pause(): void { this.paused = true }
  resume(): void { this.paused = false }
  setVolume(volume: number): void { this.volume = volume }
  close(): void { this.closed = true }
  finish(): void { if (!this.closed) { this.closed = true; this.events.finished() } }
}

export class FakeBackend implements AudioBackend {
  readonly opened: FakePlayback[] = []
  /** Nomes de arquivo que falham ao abrir. */
  readonly failing = new Set<string>()
  readonly missing = new Set<string>()
  open(path: string, volume: number, events: PlaybackEvents): Playback {
    if (this.failing.has(path.slice(path.lastIndexOf('/') + 1))) throw new Error('arquivo não encontrado')
    const playback = new FakePlayback(path, volume, events)
    this.opened.push(playback)
    return playback
  }
  isReadable(path: string): boolean { return !this.missing.has(path) }
  last(): FakePlayback { return this.opened[this.opened.length - 1]! }
  openNow(): number { return this.opened.filter(playback => !playback.closed).length }
}
