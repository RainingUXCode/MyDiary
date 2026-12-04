import { CONFLICT_NOTICE, RevisionConflictError } from '../persistence/errors'
import { PlayerEngine, type AudioBackend, type PlayerSnapshot, type StoredPlayer } from './player-engine'
import { isSupported, trackKey } from './playlist'

export interface PlaylistStore { save(data: StoredPlayer): Promise<void> }
/** Cópias das músicas adicionadas pela pessoa. */
export interface TrackFiles {
  put(path: string, file: Blob): Promise<void>
  delete(path: string): Promise<void>
}
export interface AddedFile { readonly name: string; readonly blob: Blob }
export interface AddResult {
  readonly added: number
  readonly duplicates: number
  readonly unsupported: number
  /** Bytes das faixas que entraram. */
  readonly bytes: number
  /** Motivo da primeira cópia recusada pelo navegador. */
  readonly failure?: string
}

const LOCAL = 'local:'
export const isLocalPath = (path: string): boolean => path.startsWith(LOCAL)

/** O navegador não dá o caminho do arquivo: a identidade é o conteúdo mais o nome. */
export async function localPath(file: AddedFile): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await file.blob.arrayBuffer()))
  const hash = [...digest.slice(0, 16)].map(byte => byte.toString(16).padStart(2, '0')).join('')
  return `${LOCAL}${hash}/${file.name.replaceAll('/', '_')}`
}

const SAVE_WARNING = 'Não foi possível salvar a playlist.'

/** Fachada usada pela interface (MusicPlayer do Java): motor e gravação. Nada toca sozinho ao abrir. */
export class MusicPlayer {
  private readonly engine: PlayerEngine
  private readonly store: PlaylistStore
  private readonly files: TrackFiles
  private readonly listeners = new Set<() => void>()
  private readonly pendingDeletes = new Set<string>()
  private lastQueued: string | undefined
  private writes: Promise<void> = Promise.resolve()
  private saveWarning = ''
  private ready = false

  constructor(backend: AudioBackend, store: PlaylistStore, files: TrackFiles, data: StoredPlayer) {
    this.store = store
    this.files = files
    this.engine = new PlayerEngine(backend, () => this.engineChanged())
    this.engine.restore(data)
    this.lastQueued = JSON.stringify(this.engine.persisted())
    this.ready = true
  }

  onChange(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  /** Copia os arquivos para o navegador e acrescenta à playlist. Adicionar nunca toca. */
  async addFiles(selected: readonly AddedFile[]): Promise<AddResult> {
    const supported = selected.filter(file => isSupported(file.name))
    const known = new Set(this.engine.persisted().tracks.map(track => trackKey(track.path)))
    const paths: string[] = []
    let duplicates = 0, bytes = 0, failure: string | undefined
    for (const file of supported) {
      try {
        const path = await localPath(file)
        if (known.has(trackKey(path))) { duplicates++; continue }
        this.pendingDeletes.delete(path)
        await this.files.put(path, file.blob)
        known.add(trackKey(path))
        paths.push(path)
        bytes += file.blob.size
      } catch (error) {
        failure ??= `Não foi possível guardar "${file.name}": ${error instanceof Error ? error.message : 'erro desconhecido'}`
      }
    }
    const added = this.engine.add(paths)
    return { added, duplicates, unsupported: selected.length - supported.length, bytes, failure }
  }

  toggle(): void { this.engine.toggle() }
  play(): void { this.engine.play() }
  pause(): void { this.engine.pause() }
  stop(): void { this.engine.stop() }
  next(): void { this.engine.next() }
  previous(): void { this.engine.previous() }
  playIndex(index: number): void { this.engine.playIndex(index) }
  move(index: number, delta: number): void { this.engine.move(index, delta) }
  setVolume(volume: number): void { this.engine.setVolume(volume) }
  adjustVolume(delta: number): void { this.engine.setVolume(Math.round((this.engine.snapshot().volume + delta) * 100) / 100) }
  toggleRepeat(): void { this.engine.setRepeat(!this.engine.snapshot().repeat) }

  /** A cópia de uma música adicionada só é apagada depois que a playlist sem ela foi gravada. */
  remove(index: number): void {
    const path = this.engine.persisted().tracks[index]?.path
    if (path && isLocalPath(path)) this.pendingDeletes.add(path)
    this.engine.remove(index)
  }

  snapshot(): PlayerSnapshot {
    const snapshot = this.engine.snapshot()
    return !snapshot.message && this.saveWarning ? Object.freeze({ ...snapshot, message: this.saveWarning }) : snapshot
  }

  saveFailed(): boolean { return this.saveWarning !== '' }
  saveConflicted(): boolean { return this.saveWarning === CONFLICT_NOTICE }
  flush(): Promise<void> { return this.writes }

  /** Fecha o áudio e grava uma última vez. Seguro para chamar mais de uma vez. */
  close(): Promise<void> {
    this.engine.close()
    this.persistIfChanged()
    return this.writes
  }

  private engineChanged(): void {
    if (!this.ready) return
    this.persistIfChanged()
    this.notify()
  }

  private notify(): void { for (const listener of this.listeners) listener() }

  private persistIfChanged(): void {
    const data = this.engine.persisted(), key = JSON.stringify(data)
    if (key === this.lastQueued) return
    this.lastQueued = key
    this.writes = this.writes.then(() => this.write(data, key))
  }

  private async write(data: StoredPlayer, key: string): Promise<void> {
    if (key !== this.lastQueued) return // há uma gravação mais nova na fila
    const before = this.saveWarning
    try {
      await this.store.save(data)
      this.saveWarning = ''
      const kept = new Set(data.tracks.map(track => track.path))
      for (const path of [...this.pendingDeletes]) {
        if (kept.has(path)) continue
        this.pendingDeletes.delete(path)
        await this.files.delete(path).catch(error => console.warn('cópia não apagada', error))
      }
    } catch (error) {
      this.saveWarning = error instanceof RevisionConflictError ? CONFLICT_NOTICE : SAVE_WARNING
      if (this.lastQueued === key) this.lastQueued = undefined // tenta de novo na próxima mudança
    }
    if (this.saveWarning !== before) this.notify()
  }
}
