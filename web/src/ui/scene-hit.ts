import { bodyFont } from './fonts'
import { Layout, type Rect } from './layout'
import { PANEL_ROWS, playerOf, playlistOpen, type PlayerModel, type ScreenModel } from './screen-model'
import { fitEllipsis } from './text-painter'
import { canAddNote } from './widget/focus-ring'
import { action, NEW_NOTE_ID, type ButtonId, type UiAction } from './widget/ui-action'

/* Geometria de clique de MainScene (hitTest, actionAt e retângulos dos itens). */

export interface Point { readonly x: number; readonly y: number }

/** Rectangle2D.contains. */
export const contains = (r: Rect, p: Point): boolean => p.x >= r.x && p.y >= r.y && p.x < r.x + r.width && p.y < r.y + r.height
export const grow = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, width: r.width + 2 * by, height: r.height + 2 * by })

export function checkRect(row: Rect): Rect {
  const size = row.height * .55
  return { x: row.x + row.height * .67 - size / 2, y: row.y + row.height / 2 - size / 2, width: size, height: size }
}

export function closeRect(row: Rect): Rect {
  const size = row.height * .5
  return { x: row.x + row.width - row.height * .45 - size, y: row.y + row.height / 2 - size / 2, width: size, height: size }
}

export function toggleRect(card: Rect): Rect {
  const width = card.height * .95, centerX = card.x + card.width - card.height * 1.05
  return { x: centerX - width / 2, y: card.y + card.height / 2 - width * 62 / 240, width, height: width * 62 / 120 }
}

export const noteCloseRect = (card: Rect): Rect => ({ x: card.x + card.width - 20, y: card.y + 3, width: 17, height: 17 })

/** Círculo desenhado um pouco menor que a área clicável. */
export function noteCloseVisualRect(card: Rect): Rect {
  const hit = noteCloseRect(card)
  return { x: hit.x + hit.width / 2 - 7.5, y: hit.y + hit.height / 2 - 7.5, width: 15, height: 15 }
}

/** Largura útil do título de uma tarefa (entre a caixinha e o X). */
export const taskTitleMax = (row: Rect): number => row.x + row.width - row.height * 1.1 - (row.x + row.height * 1.25)

export const taskTitleFit = (ctx: CanvasRenderingContext2D, title: string, row: Rect) =>
  fitEllipsis(ctx, title, bodyFont(26), taskTitleMax(row), .94)

/* Painel da playlist: linhas 0 a 3 são faixas, a 4 é a música e a 5 os efeitos. */
export const CONTROL_ROW = 4, SFX_ROW = 5

const shifted = (r: Rect, dx: number): Rect => ({ ...r, x: r.x + dx })
export const playlistDownRect = (slot: number): Rect => { const c = closeRect(Layout.row(slot)); return shifted(c, -c.width * 1.4) }
export const playlistUpRect = (slot: number): Rect => { const c = closeRect(Layout.row(slot)); return shifted(c, -c.width * 2.8) }
export const addMusicRect = (): Rect => Layout.addMusic

/* Mesma grade nas duas linhas de áudio: botão, indicador, menos, barra e mais. */
export function audioToggleRect(rowIndex: number): Rect {
  const r = Layout.row(rowIndex), height = Layout.row(CONTROL_ROW).height * .72
  return { x: r.x + 2, y: r.y + r.height / 2 - height / 2, width: r.width * .27, height }
}
const audioSquare = (rowIndex: number, x: (r: Rect, size: number) => number): Rect => {
  const r = Layout.row(rowIndex), size = Layout.row(CONTROL_ROW).height * .56
  return { x: x(r, size), y: r.y + r.height / 2 - size / 2, width: size, height: size }
}
export const audioMinusRect = (rowIndex: number): Rect => audioSquare(rowIndex, r => r.x + r.width * .52)
export const audioPlusRect = (rowIndex: number): Rect => audioSquare(rowIndex, (r, size) => r.x + r.width - size - 4)
export function audioBarRect(rowIndex: number): Rect {
  const minus = audioMinusRect(rowIndex), x = minus.x + minus.width + 10
  return { x, y: minus.y + minus.height / 2 - 6, width: audioPlusRect(rowIndex).x - 10 - x, height: 12 }
}
export function audioVolumeLabelRect(rowIndex: number): Rect {
  const toggle = audioToggleRect(rowIndex), row = Layout.row(rowIndex), x = toggle.x + toggle.width + 6
  return { x, y: row.y, width: audioMinusRect(rowIndex).x - toggle.x - toggle.width - 10, height: row.height }
}

/** Clique numa barra de volume: passos de 5%. */
function barValue(p: Point, bar: Rect): string {
  const value = Math.round((p.x - bar.x) / bar.width * 20) / 20
  return `set:${Math.max(0, Math.min(1, value)).toFixed(2)}`
}

function playlistActionAt(p: Point, player: PlayerModel): UiAction | undefined {
  for (const [slot, row] of player.rows.slice(player.panelOffset, player.panelOffset + PANEL_ROWS).entries()) {
    if (contains(grow(closeRect(Layout.row(slot)), 4), p)) return action('PLAYER_REMOVE', row.path)
    if (contains(grow(playlistDownRect(slot), 4), p)) return action('PLAYER_DOWN', row.path)
    if (contains(grow(playlistUpRect(slot), 4), p)) return action('PLAYER_UP', row.path)
    if (contains(Layout.row(slot), p)) return action('PLAYER_PLAY', row.path)
  }
  if (contains(audioToggleRect(CONTROL_ROW), p)) return action('PLAYER_REPEAT')
  if (contains(grow(audioMinusRect(CONTROL_ROW), 4), p)) return action('PLAYER_VOLUME', '-')
  if (contains(grow(audioPlusRect(CONTROL_ROW), 4), p)) return action('PLAYER_VOLUME', '+')
  if (contains(grow(audioBarRect(CONTROL_ROW), 8), p)) return action('PLAYER_VOLUME', barValue(p, audioBarRect(CONTROL_ROW)))
  if (contains(audioToggleRect(SFX_ROW), p)) return action('SFX_TOGGLE')
  if (!player.sfxEnabled) return undefined
  if (contains(grow(audioMinusRect(SFX_ROW), 4), p)) return action('SFX_VOLUME', '-')
  if (contains(grow(audioPlusRect(SFX_ROW), 4), p)) return action('SFX_VOLUME', '+')
  if (contains(grow(audioBarRect(SFX_ROW), 8), p)) return action('SFX_VOLUME', barValue(p, audioBarRect(SFX_ROW)))
  return undefined
}

export function hitTest(p: Point, m: ScreenModel): ButtonId | undefined {
  const player = playerOf(m)
  if (player.available) {
    if (contains(Layout.playerPrevious, p)) return 'PLAYER_PREVIOUS'
    if (contains(Layout.playerPause, p)) return 'PLAYER_TOGGLE'
    if (contains(Layout.playerNext, p)) return 'PLAYER_NEXT'
    if (contains(Layout.newBadge, p)) return 'PLAYER_PANEL'
    if (player.panelOpen && contains(Layout.addMusic, p)) return 'PLAYER_ADD'
  }
  if (contains(Layout.navList, p)) return 'NAV_LIST'
  if (contains(Layout.navAlerts, p)) return 'NAV_ALERTS'
  if (contains(Layout.navRecord, p)) return 'NAV_RECORD'
  if (contains(Layout.add, p)) return 'ADD'
  // Diferente do Java: CLEAR e as setas de página, escondidos pela playlist, não respondem.
  if (playlistOpen(m)) return undefined
  if (m.mode === 'HISTORY' && contains(Layout.clear, p)) return 'CLEAR'
  if (m.mode === 'TASKS') {
    if (m.taskPages.current > 0 && contains(Layout.taskPagePrevious, p)) return 'TASK_PAGE_PREVIOUS'
    if (m.taskPages.current + 1 < m.taskPages.count && contains(Layout.taskPageNext, p)) return 'TASK_PAGE_NEXT'
  }
  return undefined
}

/** Ação do mural sob o ponto, independente do painel central. */
export function noteActionAt(p: Point, m: ScreenModel): UiAction | undefined {
  const { items, editingId } = m.littleNotes
  for (let i = items.length + (editingId === NEW_NOTE_ID ? 1 : 0) - 1; i >= 0; i--) {
    const id = items[i]?.id ?? NEW_NOTE_ID, card = Layout.noteRect(i)
    if (contains(noteCloseRect(card), p)) return action('NOTE_DELETE', id)
    if (contains(card, p)) return action('NOTE_EDIT', id)
  }
  if (canAddNote(m) && contains(Layout.noteAddRect(items.length), p)) return action('NOTE_ADD')
  return undefined
}

export function actionAt(p: Point, m: ScreenModel): UiAction | undefined {
  const button = hitTest(p, m)
  if (button) return action(button)
  // A playlist cobre o painel central.
  if (playlistOpen(m) && contains(Layout.mainPanel, p)) return playlistActionAt(p, playerOf(m))
  const note = noteActionAt(p, m)
  if (note) return note
  if (m.mode === 'TASKS') {
    for (const [i, task] of m.tasks.slice(0, 6).entries()) {
      if (contains(grow(checkRect(Layout.row(i)), 8), p)) return action('TOGGLE_TASK', task.id)
      if (contains(grow(closeRect(Layout.row(i)), 6), p)) return action('DELETE_TASK', task.id)
    }
  } else if (m.mode === 'OBSERVERS') {
    for (const [i, card] of m.observers.slice(0, 3).entries()) {
      if (contains(grow(toggleRect(Layout.card(i)), 10), p)) return action('TOGGLE_OBSERVER', card.key)
    }
  }
  return undefined
}

export const overTextField = (p: Point): boolean => contains(Layout.textField, p)

/** A linha inteira conta (letreiro). */
export function taskIdAt(p: Point, m: ScreenModel): string | undefined {
  if (m.mode !== 'TASKS' || playlistOpen(m)) return undefined
  return m.tasks.slice(0, 6).find((_task, i) => contains(Layout.row(i), p))?.id
}

/** Texto completo, se o que está sob o ponto aparece cortado (tooltip): primeiro o bilhete, depois a tarefa. */
export function truncatedTextAt(ctx: CanvasRenderingContext2D, p: Point, m: ScreenModel): string | undefined {
  for (const [i, note] of m.littleNotes.items.entries()) {
    const card = Layout.noteRect(i)
    if (contains(card, p) && fitEllipsis(ctx, note.text, bodyFont(18), card.width - 39, 1).truncated) return note.text
  }
  if (m.mode !== 'TASKS' || playlistOpen(m)) return undefined
  for (const [i, task] of m.tasks.slice(0, 6).entries()) {
    const row = Layout.row(i)
    if (contains(row, p)) return taskTitleFit(ctx, task.title, row).truncated ? task.title : undefined
  }
  return undefined
}
