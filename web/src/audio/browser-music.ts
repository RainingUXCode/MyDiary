import { isLocalPath, type TrackFiles } from '../music/music-player'
import type { AudioBackend, Playback, PlaybackEvents } from '../music/player-engine'
import type { TrackStorePort } from '../persistence/database'
import { gain } from './volume'

const UNREADABLE = 'arquivo ausente ou formato não suportado'

/**
 * Música num <audio> por faixa. As músicas do site são lidas pela própria URL; as adicionadas pela
 * pessoa saem da cópia guardada no navegador.
 */
export class BrowserMusicBackend implements AudioBackend {
  private readonly store: TrackStorePort
  private readonly available: Set<string>
  private readonly create: () => HTMLAudioElement
  /** Gravações e exclusões passam por aqui para a disponibilidade acompanhar o que está guardado. */
  readonly files: TrackFiles

  private constructor(store: TrackStorePort, paths: readonly string[], create: () => HTMLAudioElement) {
    this.store = store
    this.available = new Set(paths)
    this.create = create
    this.files = {
      put: async (path, file) => { await store.putTrack(path, file); this.available.add(path) },
      delete: async path => { await store.deleteTrack(path); this.available.delete(path) },
    }
  }

  static async open(store: TrackStorePort, create: () => HTMLAudioElement = () => new Audio()): Promise<BrowserMusicBackend> {
    return new BrowserMusicBackend(store, await store.trackPaths(), create)
  }

  isReadable(path: string): boolean { return !isLocalPath(path) || this.available.has(path) }

  open(path: string, volume: number, events: PlaybackEvents): Playback {
    if (!this.isReadable(path)) throw new Error('arquivo não encontrado')
    const audio = this.create()
    audio.preload = 'auto'
    audio.volume = gain(volume)
    let closed = false, wanted = false, loaded = false, url = ''
    const play = () => {
      audio.play().catch((error: unknown) => {
        if (closed || !wanted) return
        const name = error instanceof Error ? error.name : ''
        if (name === 'NotAllowedError') events.blocked()
        else if (name !== 'AbortError') events.failed(UNREADABLE)
      })
    }
    const load = (source: string) => {
      if (closed) return
      audio.src = source
      loaded = true
      if (wanted) play()
    }
    audio.onended = () => { if (!closed) events.finished() }
    audio.onerror = () => { if (!closed && loaded) events.failed(UNREADABLE) }
    return {
      start: () => {
        wanted = true
        // Música do site: play() ainda dentro do gesto. A guardada depende da leitura no IndexedDB.
        if (!isLocalPath(path)) { load(encodeURI(path)); return }
        this.store.getTrack(path).then(file => {
          if (closed) return
          if (!file) { events.failed('arquivo não encontrado'); return }
          url = URL.createObjectURL(file)
          load(url)
        }).catch(() => { if (!closed) events.failed('não foi possível ler a cópia guardada') })
      },
      pause: () => { wanted = false; audio.pause() },
      resume: () => { wanted = true; if (loaded) play() },
      setVolume: value => { audio.volume = gain(value) },
      close: () => {
        if (closed) return
        closed = true
        audio.onended = null
        audio.onerror = null
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
        if (url) URL.revokeObjectURL(url)
      },
    }
  }
}
