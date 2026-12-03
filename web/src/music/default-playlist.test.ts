import { describe, expect, it, vi } from 'vitest'
import { readFile, stat } from 'node:fs/promises'
import { MemoryDatabase } from '../persistence/database'
import { decodeMusic, MusicRepository } from '../persistence/music-documents'
import { parseIndex, seedIfNeeded } from './default-playlist'

const INDEX = '# comentário\nsweet.mp3|Sweet Morning\npink.mp3|Pink Café\n../x.mp3|Ruim\n'
const repository = (database: MemoryDatabase) => new MusicRepository(database, () => '2026-01-01T00:00:00Z')
const seed = async (database: MemoryDatabase, read = async () => INDEX) => {
  const store = repository(database)
  return seedIfNeeded(await store.load(), store, read)
}

describe('playlist padrão (DefaultPlaylistTest)', () => {
  it('na primeira vez entra com os títulos de exibição; depois não mais', async () => {
    const database = new MemoryDatabase()
    const data = await seed(database)
    expect(data.tracks.map(t => t.title)).toEqual(['Sweet Morning', 'Pink Café'])
    expect([data.tracks[0]?.path, data.currentIndex]).toEqual(['/assets/music/sweet.mp3', 0])
    const read = vi.fn(async () => INDEX)
    await seed(database, read)
    expect(read).not.toHaveBeenCalled()
  })
  it('músicas da pessoa ficam primeiro e as padrão removidas não voltam', async () => {
    const database = new MemoryDatabase()
    const store = repository(database)
    await store.load()
    await store.save({ tracks: [{ path: 'local:1/minha.mp3', title: 'minha' }], currentIndex: 0, volume: 0.4, repeat: true }, false)
    const data = await seed(database)
    expect(data.tracks.map(t => t.title)).toEqual(['minha', 'Sweet Morning', 'Pink Café'])
    expect([data.volume, data.repeat]).toEqual([0.4, true])
    const again = repository(database)
    await again.load()
    await again.save({ ...data, tracks: data.tracks.slice(0, 1) })
    expect((await seed(database)).tracks.length).toBe(1)
  })
  it('índice ilegível: tenta de novo na próxima abertura', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => { })
    const database = new MemoryDatabase()
    expect((await seed(database, async () => { throw new Error('rede') })).tracks.length).toBe(0)
    expect((await seed(database)).tracks.length).toBe(2)
    warn.mockRestore()
  })
  it('o pacote lista sete MP3 distintos que existem', async () => {
    const tracks = parseIndex(await readFile('public/assets/music/playlist.txt', 'utf8'))
    expect(new Set(tracks.map(t => t.path)).size).toBe(7)
    for (const track of tracks) expect((await stat(`public${track.path}`)).size).toBeGreaterThan(0)
  })
  it('documento incompleto ou fora da faixa vira valores seguros; título gravado é preservado', () => {
    const { data } = decodeMusic({ formatVersion: 1, volume: 7.5, currentIndex: 40, tracks: [{ path: '/m/a.mp3' }, { title: 'sem caminho' }, null, { path: '' }, { path: '/m/b.mp3', title: 'Título Bonito' }] })
    expect([data.volume, data.repeat, data.tracks.map(t => t.title)]).toEqual([1, false, ['a', 'Título Bonito']])
  })
})
