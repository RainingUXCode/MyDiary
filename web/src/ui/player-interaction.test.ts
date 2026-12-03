import { describe, expect, it } from 'vitest'
import screen from '../../tests/fixtures/java/screens/tasks-notes-max.json'
import { Layout, type Rect } from './layout'
import { NotebookInteraction } from './notebook-interaction'
import { actionAt, audioBarRect, audioMinusRect, audioToggleRect, closeRect, CONTROL_ROW, hitTest, playlistDownRect, playlistUpRect, SFX_ROW, taskIdAt, type Point } from './scene-hit'
import { NO_PLAYER, type PlayerModel, type ScreenModel } from './screen-model'
import { focusOrder } from './widget/focus-ring'
import { TextInput } from './widget/text-input'
import { action, type UiAction } from './widget/ui-action'

/* Casos do player em MainSceneHitTest, FocusRingTest e NotebookCanvas do Java. */

const rows = (n: number) => Array.from({ length: n }, (_, i) => ({ path: `/m/${i}.mp3`, title: `Música ${i}`, available: true, current: false }))
const player = (extra: Partial<PlayerModel> = {}): PlayerModel => ({ ...NO_PLAYER, available: true, panelOpen: true, rows: rows(6), sfxEnabled: true, ...extra })
const sample = (extra: Partial<PlayerModel> = {}, model: Partial<ScreenModel> = {}): ScreenModel => ({ ...(screen as ScreenModel), mode: 'TASKS', player: player(extra), ...model })
const center = (r: Rect): Point => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 })
const at = (r: Rect, m = sample()) => actionAt(center(r), m)

function harness(model: ScreenModel) {
  const actions: UiAction[] = []
  const notebook = new NotebookInteraction({ model: () => model, dispatch: a => actions.push(a), input: new TextInput(), noteInput: new TextInput(), clock: () => 0 })
  const press = (key: string) => notebook.keyDown({ key, shift: false, command: false })
  return { notebook, actions, press }
}

describe('cliques no player', () => {
  it('rodapé: anterior, tocar, próximo e playlist; sem player não há botões', () => {
    const closed = sample({ panelOpen: false })
    expect([Layout.playerPrevious, Layout.playerPause, Layout.playerNext, Layout.newBadge].map(r => hitTest(center(r), closed)))
      .toEqual(['PLAYER_PREVIOUS', 'PLAYER_TOGGLE', 'PLAYER_NEXT', 'PLAYER_PANEL'])
    expect(hitTest(center(Layout.playerPause), { ...closed, player: NO_PLAYER })).toBeUndefined()
    expect(hitTest(center(Layout.addMusic), closed)).toBeUndefined()
    expect(hitTest(center(Layout.addMusic), sample())).toBe('PLAYER_ADD')
  })
  it('linhas: tocar, subir, descer e remover pela chave, respeitando a rolagem', () => {
    const m = sample({ panelOffset: 2 })
    expect(at({ ...Layout.row(0), width: 60 }, m)).toEqual(action('PLAYER_PLAY', '/m/2.mp3'))
    expect([at(playlistUpRect(1), m), at(playlistDownRect(1), m), at(closeRect(Layout.row(1)), m)])
      .toEqual(['PLAYER_UP', 'PLAYER_DOWN', 'PLAYER_REMOVE'].map(t => action(t as UiAction['type'], '/m/3.mp3')))
  })
  it('a playlist cobre o painel central: nada das tarefas responde', () => {
    const empty = sample({ rows: [] })
    expect(at(Layout.row(0), empty)).toBeUndefined()
    expect(taskIdAt(center(Layout.row(0)), empty)).toBeUndefined()
  })
  it('CLEAR e as setas de página, escondidos pela playlist, não respondem (diverge do Java de propósito)', () => {
    const history = sample({}, { mode: 'HISTORY' }), pages = sample({}, { taskPages: { current: 1, count: 3, totalTasks: 18 } })
    const edge = { x: Layout.addMusic.x - 3, y: Layout.addMusic.y + Layout.addMusic.height / 2 } // dentro do CLEAR, fora do "+ Música"
    expect([hitTest(edge, history), actionAt(edge, history), hitTest(center(Layout.clear), history)]).toEqual([undefined, undefined, 'PLAYER_ADD'])
    for (const r of [Layout.taskPagePrevious, Layout.taskPageNext]) expect([hitTest(center(r), pages), at(r, pages)]).toEqual([undefined, undefined])
    expect(hitTest(edge, sample({ panelOpen: false }, { mode: 'HISTORY' }))).toBe('CLEAR')
    expect(hitTest(center(Layout.taskPageNext), sample({ panelOpen: false }, { taskPages: { current: 1, count: 3, totalTasks: 18 } }))).toBe('TASK_PAGE_NEXT')
  })
  it('volumes: passos, barra em saltos de 5% e efeitos desligados sem controles', () => {
    expect([at(audioToggleRect(CONTROL_ROW)), at(audioToggleRect(SFX_ROW)), at(audioMinusRect(CONTROL_ROW))])
      .toEqual([action('PLAYER_REPEAT'), action('SFX_TOGGLE'), action('PLAYER_VOLUME', '-')])
    const bar = audioBarRect(CONTROL_ROW)
    expect(actionAt({ x: bar.x + bar.width * .52, y: bar.y + 6 }, sample())).toEqual(action('PLAYER_VOLUME', 'set:0.50'))
    expect(actionAt({ x: bar.x - 7, y: bar.y + 6 }, sample())?.key).not.toBe('set:-0.05')
    const off = sample({ sfxEnabled: false })
    expect([at(audioMinusRect(SFX_ROW), off), at(audioBarRect(SFX_ROW), off), at(audioToggleRect(SFX_ROW), off)])
      .toEqual([undefined, undefined, action('SFX_TOGGLE')])
  })
})

describe('teclado e roda no player', () => {
  it('Tab: a playlist aberta substitui os itens do painel e o player vem por último', () => {
    const open = focusOrder(sample()).map(a => a.type)
    expect(open.slice(5, 10)).toEqual(['PLAYER_ADD', 'PLAYER_PLAY', 'PLAYER_UP', 'PLAYER_DOWN', 'PLAYER_REMOVE'])
    expect(open.filter(t => t === 'PLAYER_PLAY')).toHaveLength(4)
    expect(open).not.toContain('TOGGLE_TASK')
    expect(open.slice(-4)).toEqual(['PLAYER_PREVIOUS', 'PLAYER_TOGGLE', 'PLAYER_NEXT', 'PLAYER_PANEL'])
    expect(focusOrder(sample({ sfxEnabled: false })).map(a => a.type)).not.toContain('SFX_VOLUME')
    expect(focusOrder(sample({ panelOpen: false })).map(a => a.type)).toContain('TOGGLE_TASK')
  })
  it('remover só com Espaço', () => {
    const h = harness(sample())
    h.notebook.focus.set(action('PLAYER_REMOVE', '/m/0.mp3'))
    h.press('Enter'); expect(h.actions).toEqual([])
    h.press(' '); expect(h.actions).toEqual([action('PLAYER_REMOVE', '/m/0.mp3')])
  })
  it('setas rolam a playlist; Esc tira o foco e depois fecha', () => {
    const h = harness(sample())
    h.press('ArrowDown'); h.press('PageUp'); h.press('End')
    h.notebook.focus.set(action('PLAYER_ADD'))
    h.press('Escape'); h.press('Escape')
    expect(h.actions).toEqual([action('PLAYER_SCROLL', '1'), action('PLAYER_SCROLL', '-6'), action('PLAYER_SCROLL', 'end'), action('PLAYER_PANEL')])
  })
  it('roda: volume sobre o player, uma linha por evento na playlist', () => {
    const h = harness(sample())
    h.notebook.wheel(center(Layout.playerPill), -3); h.notebook.wheel(center(Layout.playerPill), 1); h.notebook.wheel(center(Layout.mainPanel), 4)
    expect(h.notebook.wheel(center(Layout.summaryPanel), 1)).toBe(false)
    expect(h.actions).toEqual([action('PLAYER_VOLUME', '+'), action('PLAYER_VOLUME', '-'), action('PLAYER_SCROLL', '1')])
  })
})
