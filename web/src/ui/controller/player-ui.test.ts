import { beforeEach, describe, expect, it } from 'vitest'
import { FakeBackend } from '../../music/fake-backend'
import { localPath, MusicPlayer, type AddedFile } from '../../music/music-player'
import { emptyPlayer } from '../../music/player-engine'
import { action, type ActionType } from '../widget/ui-action'
import { megabytes, PlayerUi } from './player-ui'

const song = (name: string): AddedFile => ({ name, blob: new Blob([name]) })
let backend: FakeBackend, music: MusicPlayer, ui: PlayerUi, notices: string[], picked: readonly AddedFile[], pickerFails: boolean

beforeEach(() => {
  backend = new FakeBackend(); notices = []; picked = []; pickerFails = false
  music = new MusicPlayer(backend, { save: async () => { } }, { put: async () => { }, delete: async () => { } }, emptyPlayer())
  ui = new PlayerUi(music, async () => { if (pickerFails) throw new Error('sem seletor'); return picked }, (text, warning) => notices.push((warning ? '!' : '') + text))
})
const act = (type: ActionType, key = '') => ui.handle(action(type, key))
const load = async (...names: string[]) => { picked = names.map(song); await act('PLAYER_ADD') }
const path = (name: string) => localPath(song(name))
const titles = () => ui.model().rows.map(row => row.title).join(',')

describe('PlayerUi (PlayerUiTest)', () => {
  it('começa disponível, vazio e fechado', () => {
    expect(ui.model()).toMatchObject({ available: true, playing: false, panelOpen: false, rows: [] })
  })
  it('adicionar abre o painel, informa o espaço e nunca toca', async () => {
    await load('a.mp3', 'b.wav')
    expect([ui.model().rows.length, ui.model().panelOpen, backend.opened.length]).toEqual([2, true, 0])
    expect(notices).toEqual(['2 músicas adicionadas · 0,0 MB guardados neste navegador'])
    expect(megabytes(4404019)).toBe('4,2 MB')
  })
  it('formato, repetidas, cancelamento e seletor com defeito são explicados', async () => {
    await load('a.mp3'); notices.length = 0
    await load('capa.jpg'); expect(notices.at(-1)).toBe('!Formato não suportado: use MP3 ou WAV')
    await load('a.mp3'); expect(notices.at(-1)).toContain('já estão')
    await load(); expect(notices.length).toBe(2)
    pickerFails = true; await load('z.mp3')
    expect(notices.at(-1)).toContain('seletor')
    pickerFails = false; await load('b.mp3', 'x.txt')
    expect(notices.at(-1)).toContain('1 música adicionada (1 de formato não suportado ignorada) ·')
  })
  it('os botões comandam o áudio', async () => {
    await load('a.wav', 'b.wav')
    act('PLAYER_TOGGLE'); expect(ui.model().playing).toBe(true)
    act('PLAYER_TOGGLE'); expect(ui.model().paused).toBe(true)
    act('PLAYER_NEXT'); expect([ui.model().title, ui.model().playing]).toEqual(['b', true])
    act('PLAYER_PREVIOUS'); expect(ui.model().title).toBe('a')
  })
  it('as linhas agem pelo caminho, não pela posição', async () => {
    await load('a.wav', 'b.wav', 'c.wav')
    act('PLAYER_PLAY', await path('c.wav'))
    expect(act('PLAYER_UP', await path('c.wav'))).toBe(true)
    expect([titles(), ui.model().title]).toEqual(['a,c,b', 'c'])
    act('PLAYER_DOWN', await path('a.wav')); expect(titles()).toBe('c,a,b')
    act('PLAYER_REMOVE', await path('a.wav'))
    const before = backend.opened.length
    expect([act('PLAYER_REMOVE', 'sumiu'), act('PLAYER_PLAY', 'nada'), act('PLAYER_UP', await path('c.wav'))]).toEqual([false, false, false])
    expect([ui.model().rows.length, backend.opened.length]).toEqual([2, before])
  })
  it('abre, fecha e limita a rolagem, também ao remover', async () => {
    await load(...'abcdefgh'.split('').map(c => `${c}.wav`))
    // O PlayerUiTest do Java ainda espera 3 (cinco linhas); o PlayerModel de 64b34c1 tem quatro.
    for (const [key, offset] of [['2', 2], ['99', 4], ['-99', 0], ['end', 4], ['home', 0], ['lixo', 0]] as const) {
      act('PLAYER_SCROLL', key); expect(ui.model().panelOffset).toBe(offset)
    }
    act('PLAYER_PANEL'); expect(ui.model().panelOpen).toBe(false)
    act('PLAYER_PANEL'); ui.closePanel(); expect(ui.model().panelOpen).toBe(false)
    act('PLAYER_SCROLL', 'end')
    for (const c of 'hgfe') act('PLAYER_REMOVE', await path(`${c}.wav`))
    expect(ui.model().panelOffset).toBe(0)
  })
  it('passos, valores e repetir chegam ao player', async () => {
    await load('a.wav'); act('PLAYER_TOGGLE')
    act('PLAYER_VOLUME', '-'); expect([ui.model().volume, backend.last().volume]).toEqual([0.6, 0.6])
    act('PLAYER_VOLUME', '+'); act('PLAYER_VOLUME', '+'); expect(ui.model().volume).toBe(0.8)
    act('PLAYER_VOLUME', 'set:0.35')
    expect([act('PLAYER_VOLUME', 'set:abc'), act('PLAYER_VOLUME', '?'), ui.model().volume]).toEqual([false, false, 0.35])
    act('PLAYER_REPEAT'); expect(ui.model().repeat).toBe(true)
  })
  it('faixa que falha vira aviso e fica indisponível; playlist vazia explica', async () => {
    expect([act('PLAYER_TOGGLE'), act('PLAYER_NEXT')]).toEqual([false, false])
    await load('a.wav', 'b.wav'); backend.failing.add('a.wav'); backend.failing.add('b.wav'); notices.length = 0
    act('PLAYER_TOGGLE')
    expect(notices.some(n => n.startsWith('!') && n.includes('Nenhuma música'))).toBe(true)
    expect(ui.model().rows.some(row => row.available)).toBe(false)
    expect(ui.handle(action('NAV_LIST'))).toBe(false)
  })
})
