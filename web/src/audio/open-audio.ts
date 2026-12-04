import { DEFAULT_INDEX, DEFAULT_MUSIC_DIR, seedIfNeeded } from '../music/default-playlist'
import { MusicPlayer } from '../music/music-player'
import type { DatabasePort, TrackStorePort } from '../persistence/database'
import { MusicRepository, SfxRepository } from '../persistence/music-documents'
import { SfxService } from '../sfx/sfx-service'
import { BrowserMusicBackend } from './browser-music'
import { BrowserSfx } from './browser-sfx'

export interface AppAudio {
  readonly music: MusicPlayer
  readonly sfx: SfxService
  readonly startupMessages: readonly string[]
}

async function readIndex(): Promise<string> {
  const response = await fetch(DEFAULT_MUSIC_DIR + DEFAULT_INDEX)
  if (!response.ok) throw new Error(`${DEFAULT_INDEX}: ${response.status}`)
  return response.text()
}

/** Abre player e efeitos a partir do que está guardado; a playlist volta sem tocar. */
export async function openAudio(database: DatabasePort & TrackStorePort, now: () => string, onUserSave: () => void): Promise<AppAudio> {
  const playlist = new MusicRepository(database, now), settings = new SfxRepository(database, now)
  const loaded = await playlist.load(), preferences = await settings.load()
  const data = await seedIfNeeded(loaded, playlist, readIndex)
  const backend = await BrowserMusicBackend.open(database)
  const music = new MusicPlayer(backend, { save: value => playlist.save(value).then(onUserSave) }, backend.files, data)
  const sfx = new SfxService(new BrowserSfx(), { save: value => settings.save(value).then(onUserSave) }, preferences.preferences)
  return { music, sfx, startupMessages: [preferences.warning, loaded.warning].filter(Boolean) }
}
