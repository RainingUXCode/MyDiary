import { Playlist, trackKey, type Track } from './playlist'

/** Avisos de uma faixa aberta. No navegador o erro e o bloqueio chegam depois de open()/start(). */
export interface PlaybackEvents {
  /** Só quando a faixa termina sozinha. */
  finished(): void
  /** Arquivo ausente ou formato que o navegador não decodifica. */
  failed(reason: string): void
  /** O navegador recusou tocar sem um gesto; a faixa continua válida. */
  blocked(): void
}

export interface Playback {
  start(): void
  pause(): void
  resume(): void
  /** 0 (mudo) a 1 (máximo). */
  setVolume(volume: number): void
  /** Pode ser chamado mais de uma vez. */
  close(): void
}

/** Porta para o áudio de verdade. Em testes, um dublê determinístico. */
export interface AudioBackend {
  open(path: string, volume: number, events: PlaybackEvents): Playback
  isReadable(path: string): boolean
}

export type PlaybackState = 'STOPPED' | 'PLAYING' | 'PAUSED'

export interface StoredPlayer {
  readonly tracks: readonly Track[]
  readonly currentIndex: number
  readonly volume: number
  readonly repeat: boolean
}
export const DEFAULT_VOLUME = 0.7
export const emptyPlayer = (): StoredPlayer => Object.freeze({ tracks: Object.freeze([]), currentIndex: -1, volume: DEFAULT_VOLUME, repeat: false })

export interface TrackInfo { readonly title: string; readonly path: string; readonly available: boolean; readonly current: boolean }

export interface PlayerSnapshot {
  readonly state: PlaybackState
  readonly currentIndex: number
  readonly currentTitle: string
  readonly tracks: readonly TrackInfo[]
  readonly volume: number
  readonly repeat: boolean
  readonly message: string
}

const EMPTY_MESSAGE = 'Playlist vazia: use NOVA! para adicionar músicas'
const BLOCKED_MESSAGE = 'O navegador bloqueou o áudio: clique em tocar'

/** Máquina de estados do player (PlayerEngine do Java): decide o que toca, pausa, avança e para. */
export class PlayerEngine {
  private readonly backend: AudioBackend
  private readonly listener: () => void
  private readonly playlist = new Playlist()
  private readonly failedKeys = new Set<string>()
  private playback: Playback | undefined
  private generation = 0
  private state: PlaybackState = 'STOPPED'
  private volume = DEFAULT_VOLUME
  private repeat = false
  private message = ''
  private closed = false

  constructor(backend: AudioBackend, listener: () => void) { this.backend = backend; this.listener = listener }

  play(): void {
    if (this.closed) return
    if (this.playlist.isEmpty()) { this.message = EMPTY_MESSAGE; this.changed(); return }
    if (this.state === 'PAUSED' && this.playback) {
      this.state = 'PLAYING'
      this.message = ''
      this.playback.resume()
      this.changed()
    } else if (this.state !== 'PLAYING') this.startCurrent()
  }

  pause(): void {
    if (this.state === 'PLAYING' && this.playback) {
      this.playback.pause()
      this.state = 'PAUSED'
      this.changed()
    }
  }

  toggle(): void { if (this.state === 'PLAYING') this.pause(); else this.play() }

  stop(): void {
    this.closePlayback()
    if (this.state !== 'STOPPED') { this.state = 'STOPPED'; this.changed() }
  }

  next(): void { this.skip(true) }
  previous(): void { this.skip(false) }

  private skip(forward: boolean): void {
    if (this.closed) return
    if (this.playlist.isEmpty()) { this.message = EMPTY_MESSAGE; this.changed(); return }
    this.playlist.advance(forward)
    this.startCurrent()
  }

  /** Toca a faixa escolhida. Uma faixa que falhou antes ganha nova chance. */
  playIndex(index: number): void {
    if (this.closed || !this.playlist.select(index)) return
    this.failedKeys.delete(trackKey(this.playlist.currentTrack()!.path))
    this.startCurrent()
  }

  setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value))
    this.playback?.setVolume(this.volume)
    this.changed()
  }

  setRepeat(value: boolean): void { this.repeat = value; this.changed() }

  /** Devolve quantas faixas realmente entraram (repetidas são ignoradas). */
  add(paths: readonly string[]): number {
    const added = this.playlist.add(paths)
    if (added > 0) this.changed()
    return added
  }

  remove(index: number): void {
    const wasPlaying = this.state !== 'STOPPED'
    if (index < 0 || index >= this.playlist.size()) return
    if (this.playlist.remove(index)) {
      this.closePlayback()
      this.state = 'STOPPED'
      if (wasPlaying && !this.playlist.isEmpty()) { this.startCurrent(); return }
    }
    this.changed()
  }

  move(index: number, delta: number): void { if (this.playlist.move(index, delta)) this.changed() }

  /** Restaura a playlist salva sem tocar nada. */
  restore(data: StoredPlayer): void {
    this.closePlayback()
    this.state = 'STOPPED'
    this.playlist.restore(data.tracks, data.currentIndex)
    this.volume = data.volume
    this.repeat = data.repeat
    this.failedKeys.clear()
    this.message = ''
    this.changed()
  }

  persisted(): StoredPlayer {
    return Object.freeze({ tracks: this.playlist.tracks(), currentIndex: this.playlist.currentIndex(), volume: this.volume, repeat: this.repeat })
  }

  snapshot(): PlayerSnapshot {
    const current = this.playlist.currentIndex()
    const tracks = this.playlist.tracks().map((track, i) => Object.freeze({
      title: track.title, path: track.path, current: i === current,
      available: !this.failedKeys.has(trackKey(track.path)) && this.backend.isReadable(track.path),
    }))
    return Object.freeze({
      state: this.state, currentIndex: current, currentTitle: this.playlist.currentTrack()?.title ?? '',
      tracks: Object.freeze(tracks), volume: this.volume, repeat: this.repeat, message: this.message,
    })
  }

  close(): void {
    this.closed = true
    this.closePlayback()
    this.state = 'STOPPED'
  }

  /**
   * Começa a tocar a faixa atual; se não abrir, marca como indisponível e tenta as seguintes (no máximo
   * uma volta, contada em `attempt` também quando a falha chega depois).
   */
  private startCurrent(attempt = 0, reason = ''): void {
    this.closePlayback()
    const attempts = this.playlist.size()
    let lastReason = reason
    for (let i = attempt; i < attempts; i++) {
      const track = this.playlist.currentTrack()!
      const generation = ++this.generation
      const live = () => !this.closed && generation === this.generation
      let opened: Playback | undefined
      try {
        opened = this.backend.open(track.path, this.volume, {
          finished: () => { if (live()) this.finished() },
          failed: why => { if (live()) this.failedLater(track, i, why) },
          blocked: () => { if (live()) this.blocked() },
        })
        this.playback = opened
        this.state = 'PLAYING'
        this.message = ''
        this.failedKeys.delete(trackKey(track.path))
        opened.start()
        if (generation === this.generation) this.changed()
        return
      } catch (error) {
        opened?.close()
        this.playback = undefined
        lastReason = this.fail(track, error instanceof Error ? error.message : '')
        if (attempts > 1) this.playlist.advance(true)
      }
    }
    this.generation++
    this.state = 'STOPPED'
    if (attempts > 1) this.message = `Nenhuma música pôde ser tocada (${lastReason})`
    this.changed()
  }

  private fail(track: Track, why: string): string {
    const reason = why || 'erro desconhecido'
    this.failedKeys.add(trackKey(track.path))
    this.message = `Não foi possível tocar "${track.title}": ${reason}`
    return reason
  }

  private failedLater(track: Track, attempt: number, why: string): void {
    const playing = this.state === 'PLAYING'
    this.closePlayback()
    const reason = this.fail(track, why)
    if (!playing) { this.state = 'STOPPED'; this.changed(); return }
    if (this.playlist.size() > 1) this.playlist.advance(true)
    this.startCurrent(attempt + 1, reason)
  }

  private blocked(): void {
    this.state = 'PAUSED'
    this.message = BLOCKED_MESSAGE
    this.changed()
  }

  private finished(): void {
    this.closePlayback()
    if (this.playlist.hasNext() || (this.repeat && !this.playlist.isEmpty())) {
      this.playlist.advance(true)
      this.startCurrent()
    } else {
      this.playlist.select(0)
      this.state = 'STOPPED'
      this.message = ''
      this.changed()
    }
  }

  private closePlayback(): void {
    this.generation++
    const playback = this.playback
    this.playback = undefined
    try { playback?.close() } catch { /* liberar recursos nunca deve derrubar o app */ }
  }

  private changed(): void {
    try { this.listener() } catch (error) { console.warn('ouvinte do player', error) }
  }
}
