import { beforeEach, describe, expect, it } from 'vitest'
import { MemoryDatabase } from '../persistence/database'
import { MusicRepository } from '../persistence/music-documents'
import { FakeBackend } from './fake-backend'
import { MusicPlayer, type AddedFile } from './music-player'

let database: MemoryDatabase, backend: FakeBackend
beforeEach(() => { database = new MemoryDatabase(); backend = new FakeBackend() })

const files = { put: (path: string, file: Blob) => database.putTrack(path, file), delete: (path: string) => database.deleteTrack(path) }
const open = async () => {
  const repository = new MusicRepository(database, () => '2026-01-01T00:00:00Z')
  const loaded = await repository.load()
  return { player: new MusicPlayer(backend, repository, files, loaded.data), warning: loaded.warning }
}
const song = (name: string, content = name): AddedFile => ({ name, blob: new Blob([content]) })
const titles = (player: MusicPlayer) => player.snapshot().tracks.map(t => t.title)

describe('MusicPlayer (MusicPlayerTest)', () => {
  it('filtra por formato, conta repetidas, copia o arquivo e nunca toca', async () => {
    const { player } = await open()
    const result = await player.addFiles([song('a.mp3'), song('b.wav'), song('capa.jpg'), song('a.mp3')])
    expect(result).toMatchObject({ added: 2, unsupported: 1, duplicates: 1, bytes: 10 })
    expect([player.snapshot().tracks.length, backend.opened.length, (await database.trackPaths()).length]).toEqual([2, 0, 2])
    expect((await player.addFiles([song('a.mp3')])).duplicates).toBe(1)
  })
  it('playlist, volume, repetir e posição voltam sem tocar', async () => {
    const { player } = await open()
    await player.addFiles([song('a.mp3'), song('b.wav'), song('c.wav')])
    player.playIndex(1); player.setVolume(0.35); player.toggleRepeat(); player.move(2, -1)
    await player.close()
    const opened = backend.opened.length
    const s = (await open()).player.snapshot()
    expect(s.tracks.map(t => t.title)).toEqual(['a', 'c', 'b'])
    expect([s.currentTitle, s.volume, s.repeat, s.state, backend.opened.length]).toEqual(['b', 0.35, true, 'STOPPED', opened])
  })
  it('remover é gravado e apaga só a cópia daquela música', async () => {
    const { player } = await open()
    await player.addFiles([song('a.wav'), song('b.wav')])
    player.remove(0)
    await player.close()
    expect(titles((await open()).player)).toEqual(['b'])
    expect((await database.trackPaths()).map(p => p.slice(p.lastIndexOf('/') + 1))).toEqual(['b.wav'])
  })
  it('cópia recusada pelo navegador não entra e informa o motivo', async () => {
    const repository = new MusicRepository(database, () => 'agora')
    const player = new MusicPlayer(backend, repository, { put: async () => { throw new Error('armazenamento do navegador cheio') }, delete: async () => { } }, (await repository.load()).data)
    const result = await player.addFiles([song('a.mp3')])
    expect(result).toMatchObject({ added: 0, bytes: 0, failure: 'Não foi possível guardar "a.mp3": armazenamento do navegador cheio' })
  })
  it('playlist gravada ilegível começa vazia com aviso e volta a funcionar', async () => {
    await database.put('music', { formatVersion: 99 }, null)
    const { player, warning } = await open()
    expect([warning !== '', player.snapshot().tracks.length]).toEqual([true, 0])
    await player.addFiles([song('a.wav')]); await player.flush()
    expect(titles((await open()).player)).toEqual(['a'])
  })
  it('falha ao salvar é informada, mas a música continua', async () => {
    const player = new MusicPlayer(backend, { save: async () => { throw new Error('disco cheio') } }, files, { tracks: [], currentIndex: -1, volume: 0.7, repeat: false })
    await player.addFiles([song('a.wav')]); await player.flush()
    expect(player.snapshot().message).toContain('salvar')
    expect(player.saveConflicted()).toBe(false)
    player.play()
    expect(player.snapshot().state).toBe('PLAYING')
  })
  it('conflito entre abas avisa, não sobrescreve nem apaga a cópia da outra', async () => {
    const first = (await open()).player
    await first.addFiles([song('a.wav')]); await first.flush()
    const second = (await open()).player
    first.setVolume(0.2); await first.flush()
    second.remove(0); await second.flush()
    expect(second.saveFailed()).toBe(true)
    expect(second.saveConflicted()).toBe(true)
    expect(second.snapshot().message).toBe('Dados alterados em outra aba. Recarregue a página.')
    expect(titles((await open()).player)).toEqual(['a'])
    expect((await database.trackPaths()).length).toBe(1)
  })
  it('passos de volume em duas casas e posição salva no avanço automático', async () => {
    const { player } = await open()
    player.adjustVolume(-0.1); player.adjustVolume(-0.1)
    expect(player.snapshot().volume).toBe(0.5)
    await player.addFiles([song('a.wav'), song('b.wav')])
    player.play(); backend.last().finish(); await player.flush()
    const again = (await open()).player.snapshot()
    expect([again.currentTitle, again.volume]).toEqual(['b', 0.5])
    await player.close(); await player.close()
    expect(backend.openNow()).toBe(0)
  })
})
