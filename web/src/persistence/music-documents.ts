import { DEFAULT_VOLUME, emptyPlayer, type StoredPlayer } from '../music/player-engine'
import { trackOf, type Track } from '../music/playlist'
import { defaultSfxPreferences, type SfxPreferences } from '../sfx/sfx-service'
import type { DatabasePort } from './database'
import { DocumentRepository, type JsonDocument } from './documents'

/* Documentos `music` e `sfx-settings` (JsonPlaylistStore e SfxSettingsStore do Java). */

const FORMAT = 1
const clamp = (value: number) => Math.max(0, Math.min(1, value))

function document(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input) || (input as Record<string, unknown>).formatVersion !== FORMAT) {
    throw new Error('formato desconhecido')
  }
  return input as Record<string, unknown>
}

export interface MusicDocument { readonly data: StoredPlayer; readonly seeded: boolean }

export function encodeMusic({ data, seeded }: MusicDocument): JsonDocument {
  return Object.freeze({
    formatVersion: FORMAT, volume: data.volume, repeat: data.repeat, currentIndex: data.currentIndex,
    tracks: data.tracks.map(track => ({ path: track.path, title: track.title })), defaultsSeeded: seeded,
  })
}

/** Campos incompletos ou fora da faixa viram valores seguros; o título gravado é preservado. */
export function decodeMusic(input: unknown): MusicDocument {
  const raw = document(input)
  const tracks: Track[] = (Array.isArray(raw.tracks) ? raw.tracks : []).flatMap((item: unknown) => {
    const { path, title } = (item ?? {}) as { path?: unknown; title?: unknown }
    if (typeof path !== 'string' || !path.trim()) return []
    return [typeof title === 'string' && title.trim() ? Object.freeze({ path, title }) : trackOf(path)]
  })
  const volume = typeof raw.volume === 'number' && Number.isFinite(raw.volume) ? clamp(raw.volume) : DEFAULT_VOLUME
  const currentIndex = Number.isInteger(raw.currentIndex) ? raw.currentIndex as number : 0
  return Object.freeze({
    data: Object.freeze({ tracks: Object.freeze(tracks), currentIndex, volume, repeat: raw.repeat === true }),
    seeded: raw.defaultsSeeded === true,
  })
}

export function encodeSfx(preferences: SfxPreferences): JsonDocument {
  return Object.freeze({ formatVersion: FORMAT, enabled: preferences.enabled, volume: preferences.volume })
}

export function decodeSfx(input: unknown): SfxPreferences {
  const raw = document(input)
  if (typeof raw.enabled !== 'boolean' || typeof raw.volume !== 'number' || !(raw.volume >= 0 && raw.volume <= 1)) {
    throw new Error('preferências inválidas')
  }
  return Object.freeze({ enabled: raw.enabled, volume: raw.volume })
}

/** Gravação com revisão: se outra aba gravou antes, falha e não sobrescreve. */
export class MusicRepository {
  private readonly database: DatabasePort
  private readonly documents: DocumentRepository
  private revision = 0
  private seeded = false

  constructor(database: DatabasePort, now: () => string) {
    this.database = database
    this.documents = new DocumentRepository(database, now)
  }

  async load(): Promise<MusicDocument & { readonly warning: string }> {
    const loaded = await this.documents.load<MusicDocument>('music', decodeMusic, { data: emptyPlayer(), seeded: false })
    this.revision = loaded.revision
    const invalid = loaded.warning !== undefined
    // Playlist ilegível não traz as músicas padrão de volta (no Java o marcador fica em outro arquivo).
    this.seeded = invalid || loaded.value.seeded
    return {
      data: loaded.value.data, seeded: this.seeded,
      warning: invalid ? 'A playlist salva não pôde ser lida. Começando com a playlist vazia.' : '',
    }
  }

  async save(data: StoredPlayer, seeded = this.seeded): Promise<void> {
    this.revision = await this.database.put('music', encodeMusic({ data, seeded }), this.revision || null)
    this.seeded = seeded
  }
}

export class SfxRepository {
  private readonly database: DatabasePort
  private readonly documents: DocumentRepository
  private revision = 0

  constructor(database: DatabasePort, now: () => string) {
    this.database = database
    this.documents = new DocumentRepository(database, now)
  }

  async load(): Promise<{ readonly preferences: SfxPreferences; readonly warning: string }> {
    const loaded = await this.documents.load('sfx-settings', decodeSfx, defaultSfxPreferences())
    this.revision = loaded.revision
    return { preferences: loaded.value, warning: loaded.warning ?? '' }
  }

  async save(preferences: SfxPreferences): Promise<void> {
    this.revision = await this.database.put('sfx-settings', encodeSfx(preferences), this.revision || null)
  }
}
