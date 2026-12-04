import { describe, expect, it } from 'vitest'
import { AppCore } from '../../application/app-core'
import { FixedClock, SequenceIdGenerator } from '../../application/ports'
import { FakeBackend } from '../../music/fake-backend'
import { MusicPlayer } from '../../music/music-player'
import { MemoryDatabase } from '../../persistence/database'
import { normalizePersistenceError } from '../../persistence/errors'
import { MusicRepository, SfxRepository } from '../../persistence/music-documents'
import { SfxService } from '../../sfx/sfx-service'
import { TextInput } from '../widget/text-input'
import { action, type UiAction } from '../widget/ui-action'
import { AppController } from './app-controller'
import { PlayerUi } from './player-ui'

const CONFLICT = 'Dados alterados em outra aba. Recarregue a página.'
const now = () => '2026-11-13T21:40:00.000Z'

/** Uma aba com núcleo, efeitos e player sobre o mesmo banco; os avisos expiram quando o teste manda. */
async function tab(database: MemoryDatabase) {
  const ids = new SequenceIdGenerator(Array.from({ length: 20 }, (_v, i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`))
  const app = await AppCore.open({ database, ids, clock: new FixedClock(now(), 1000) })
  const settings = new SfxRepository(database, now), playlist = new MusicRepository(database, now)
  const preferences = (await settings.load()).preferences, loaded = await playlist.load()
  const music = new MusicPlayer(new FakeBackend(), playlist, { put: async () => { }, delete: async () => { } }, loaded.data)
  const timers: (() => void)[] = []
  const controller = new AppController(app, new TextInput(), new TextInput(), () => { }, {
    scheduler: run => timers.push(run), time: () => '18:40', sfx: new SfxService({ play: () => { } }, settings, preferences),
  })
  const ui = new PlayerUi(music, async () => [], (text, warning) => controller.notifyUser(text, warning))
  controller.attachPlayer(ui)
  music.onChange(() => ui.onMusicChanged())
  const act = async (todo: UiAction) => {
    controller.handle(todo)
    for (let i = 0; i < 5; i++) { await app.flush(); await music.flush(); await new Promise(resolve => setTimeout(resolve, 0)) }
  }
  const notice = () => controller.model().feedback.notice
  const expire = () => { for (const run of timers.splice(0)) run() }
  return { act, notice, expire }
}

const writes: [string, string, UiAction, string, string][] = [
  ['preferências dos observadores', 'settings', action('TOGGLE_OBSERVER', 'COUNTER'),
    'Falha ao salvar as preferências: a mudança ainda não está no disco', 'Falha ao salvar as preferências: a mudança ainda não está no disco'],
  ['efeitos sonoros', 'sfx-settings', action('SFX_VOLUME', '+'),
    'Não foi possível salvar as preferências de efeitos sonoros', 'Falha ao salvar os efeitos sonoros: a mudança ainda não está no disco'],
  ['playlist', 'music', action('PLAYER_VOLUME', '-'), 'Não foi possível salvar a playlist.', ''],
]

describe.each(writes)('falha ao salvar %s', (_name, key, write, first, after) => {
  it('conflito entre abas pede para recarregar, continua depois do aviso e não sobrescreve', async () => {
    const database = new MemoryDatabase()
    const a = await tab(database), b = await tab(database)
    await a.act(write)
    const kept = await database.get(key)
    await b.act(write)
    expect(b.notice()).toBe(CONFLICT)
    b.expire()
    expect(b.notice()).toBe(CONFLICT)
    expect(await database.get(key)).toEqual(kept)
    expect(a.notice()).toBe('')
  })

  it.each([
    ['cota cheia', new DOMException('cheio', 'QuotaExceededError')],
    ['banco indisponível', new Error('fechado')],
  ])('%s mantém o texto atual', async (_failure, error) => {
    const database = new MemoryDatabase()
    const a = await tab(database)
    database.put = () => Promise.reject(normalizePersistenceError(error))
    await a.act(write)
    expect(a.notice()).toBe(first)
    a.expire()
    expect(a.notice()).toBe(after)
  })
})
