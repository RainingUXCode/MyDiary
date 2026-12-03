import type { StoredPlayer } from './player-engine'
import { trackKey, type Track } from './playlist'

/** As músicas que acompanham o aplicativo, servidas pelo próprio site. */
export const DEFAULT_MUSIC_DIR = '/assets/music/'
export const DEFAULT_INDEX = 'playlist.txt'

/** `arquivo|título de exibição` por linha. */
export function parseIndex(text: string): readonly Track[] {
  return text.split('\n').flatMap(raw => {
    const line = raw.trim(), bar = line.indexOf('|')
    if (!line || line.startsWith('#') || bar <= 0) return []
    const file = line.slice(0, bar).trim(), title = line.slice(bar + 1).trim()
    if (!file || !title || /[/\\]/.test(file) || !file.toLowerCase().endsWith('.mp3')) return []
    return [Object.freeze({ path: DEFAULT_MUSIC_DIR + file, title })]
  })
}

/** Acrescenta as padrão depois das músicas da pessoa, sem duplicar. */
export function withDefaults(current: StoredPlayer, defaults: readonly Track[]): StoredPlayer {
  const seen = new Set(current.tracks.map(track => trackKey(track.path)))
  const added = defaults.filter(track => {
    if (seen.has(trackKey(track.path))) return false
    seen.add(trackKey(track.path))
    return true
  })
  if (!added.length) return current
  return Object.freeze({ ...current, tracks: Object.freeze([...current.tracks, ...added]), currentIndex: current.tracks.length ? current.currentIndex : 0 })
}

export interface SeedStore { save(data: StoredPlayer, seeded: boolean): Promise<void> }

/**
 * DefaultPlaylist.seedIfNeeded: uma única vez (o marcador vai no próprio documento), sem tocar nada.
 * Se o índice não puder ser lido ou a gravação falhar, tenta de novo na próxima abertura.
 */
export async function seedIfNeeded(loaded: { readonly data: StoredPlayer; readonly seeded: boolean }, store: SeedStore,
  readIndex: () => Promise<string>): Promise<StoredPlayer> {
  if (loaded.seeded) return loaded.data
  try {
    const defaults = parseIndex(await readIndex())
    if (!defaults.length) return loaded.data
    const next = withDefaults(loaded.data, defaults)
    await store.save(next, true)
    return next
  } catch (error) {
    console.warn('Não foi possível preparar a playlist padrão; tentará de novo na próxima abertura', error)
    return loaded.data
  }
}
