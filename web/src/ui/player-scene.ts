/* Parte de MainScene que desenha o rodapé (player e área de informação) e o painel da playlist. */
import type { AssetId } from './assets'
import { bodyFont, displayFont, secondaryFont } from './fonts'
import { footerDisplayText, footerMarqueeOffset, NOTE_SPACE, SLIDE_MS, staticFooter, type FooterLine, type FooterView } from './footer-rotation'
import { javaRoundRectPath } from './java-shapes'
import { Layout, type Rect } from './layout'
import {
  addMusicRect, audioBarRect, audioMinusRect, audioPlusRect, audioToggleRect, audioVolumeLabelRect, closeRect,
  CONTROL_ROW, playlistDownRect, playlistUpRect, SFX_ROW,
} from './scene-hit'
import { PANEL_ROWS, playerOf, type PlayerModel, type ScreenModel } from './screen-model'
import type { SceneView } from './scene-view'
import { SliceSpecs } from './slice-spec'
import type { Surface } from './surface'
import { centerBaseline, centered, draw, fitEllipsis, left, width } from './text-painter'
import { action, type ButtonId, type UiAction } from './widget/ui-action'

const INK = '#6b1040', INK_MUTED = '#9a5f80', PLACEHOLDER = '#8e5a78', BORDER = '#8e2a5c', NOVA_TEXT = '#8a3a10'
const alpha = (rgb: string, a: number) => `rgba(${rgb},${Math.round(255 * a) / 255})`
const SOFT = '231,163,189'

export interface PlayerKit {
  readonly ctx: CanvasRenderingContext2D
  readonly s: Surface
  readonly view: SceneView
  image(id: AssetId): Promise<HTMLImageElement>
  focused(target: UiAction): boolean
  focusRing(r: Rect, arc: number): void
  emptySlot(r: Rect, text: string): Promise<void>
}

const scaled = (r: Rect, k: number): Rect => ({ x: r.x + r.width * (1 - k) / 2, y: r.y + r.height * (1 - k) / 2, width: r.width * k, height: r.height * k })
/** MainScene.quantize: escalas em passos de 0,04. */
const quantized = (r: Rect, k: number): Rect => k === 1 ? r : scaled(r, Math.round(k / .04) * .04)

async function fitted(kit: PlayerKit, id: AssetId, box: Rect): Promise<Rect> {
  const image = await kit.image(id)
  const k = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
  const w = image.naturalWidth * k, h = image.naturalHeight * k
  return { x: box.x + (box.width - w) / 2, y: box.y + (box.height - h) / 2, width: w, height: h }
}

/** Cápsulas de ProceduralArt: degradê, borda e filete branco interno. */
function capsule(ctx: CanvasRenderingContext2D, r: Rect, top: string, bottom: string, border: string,
  lineWidth: number, inset: number, innerWidth: number, innerAlpha: number): void {
  ctx.save()
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  const gradient = ctx.createLinearGradient(0, r.y, 0, r.y + r.height)
  gradient.addColorStop(0, top); gradient.addColorStop(1, bottom)
  ctx.beginPath(); javaRoundRectPath(ctx, r, r.height); ctx.fillStyle = gradient; ctx.fill()
  ctx.strokeStyle = border; ctx.lineWidth = lineWidth; ctx.stroke()
  ctx.beginPath()
  javaRoundRectPath(ctx, { x: r.x + inset, y: r.y + inset, width: r.width - 2 * inset, height: r.height - 2 * inset }, r.height - 2 * inset)
  ctx.strokeStyle = alpha('255,255,255', innerAlpha / 255); ctx.lineWidth = innerWidth; ctx.stroke()
  ctx.restore()
}
const thinPill = (ctx: CanvasRenderingContext2D, r: Rect, top: string, bottom: string, border: string) =>
  capsule(ctx, r, top, bottom, border, 1.7, 3.5, 1, 135)

const line = (ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
}
const circle = (ctx: CanvasRenderingContext2D, r: Rect, fill: string, stroke: string) => {
  ctx.beginPath(); ctx.ellipse(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2, 0, 0, Math.PI * 2)
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 1.7; ctx.stroke()
}
const roundRect = (ctx: CanvasRenderingContext2D, r: Rect, arc: number, fill: string) => {
  ctx.beginPath(); javaRoundRectPath(ctx, r, arc); ctx.fillStyle = fill; ctx.fill()
}

/** ProceduralArt.note. */
function note(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string): void {
  const hw = size * .34, hh = size * .24, hx = cx - size * .18, hy = cy + size * .3, sx = hx + hw / 2 - size * .04
  ctx.save(); ctx.lineCap = 'square'; ctx.lineJoin = 'miter'; ctx.fillStyle = color; ctx.strokeStyle = color
  ctx.beginPath(); ctx.ellipse(hx, hy, hw / 2, hh / 2, 0, 0, Math.PI * 2); ctx.fill()
  ctx.lineWidth = Math.max(1.6, size * .09)
  line(ctx, sx, hy, sx, cy - size * .42)
  ctx.beginPath(); ctx.moveTo(sx, cy - size * .42)
  ctx.bezierCurveTo(sx + size * .3, cy - size * .36, sx + size * .36, cy - size * .1, sx + size * .18, cy + size * .02)
  ctx.stroke(); ctx.restore()
}

/** MainScene.musicNote: a nota encorpada antes de "Now Playing". */
function musicNote(ctx: CanvasRenderingContext2D, x: number, cy: number, color: string): void {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = 3
  ctx.beginPath(); ctx.ellipse(x - .5, cy + 6, 4.5, 3, 0, 0, Math.PI * 2); ctx.fill()
  line(ctx, x + 3, cy + 5, x + 3, cy - 9)
  ctx.beginPath(); ctx.moveTo(x + 3, cy - 9)
  ctx.bezierCurveTo(x + 11, cy - 8, x + 12, cy - 3, x + 8, cy - 1)
  ctx.bezierCurveTo(x + 9, cy - 5, x + 6, cy - 6, x + 3, cy - 6)
  ctx.closePath(); ctx.fill(); ctx.restore()
}

const footerTextBox = () => {
  const f = Layout.footerMessage
  return { x: f.x + f.height * .55, y: f.y + 3, width: f.width - f.height * 1.1, height: f.height - 6 }
}

/** Quanto a linha passa da largura da área de informação (0 se cabe). */
export function footerOverflow(ctx: CanvasRenderingContext2D, value: FooterLine): number {
  const space = value.kind === 'PLAYING' ? NOTE_SPACE : 0
  return Math.max(0, space + width(ctx, footerDisplayText(value), bodyFont(23)) - footerTextBox().width)
}

function footerLine(ctx: CanvasRenderingContext2D, value: FooterLine, yOffset: number, since: number, now: number): void {
  const f = Layout.footerMessage
  const color = value.kind === 'WARNING' ? '#b02a4a' : value.kind === 'PLACEHOLDER' ? PLACEHOLDER : INK
  let x = footerTextBox().x - footerMarqueeOffset(Math.max(0, now - since - SLIDE_MS), footerOverflow(ctx, value))
  const cy = f.y + f.height / 2 + yOffset
  if (value.kind === 'PLAYING') { musicNote(ctx, x + 7, cy, color); x += NOTE_SPACE }
  left(ctx, footerDisplayText(value), bodyFont(23), x, cy, color)
}

function message(ctx: CanvasRenderingContext2D, view: FooterView, now: number): void {
  const box = footerTextBox()
  ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.width, box.height); ctx.clip()
  if (view.previous && view.mix < 1) {
    footerLine(ctx, view.previous, -view.mix * box.height, view.previousSince, now)
    footerLine(ctx, view.current, (1 - view.mix) * box.height, view.currentSince, now)
  } else footerLine(ctx, view.current, 0, view.currentSince, now)
  ctx.restore()
}

export async function drawFooter(kit: PlayerKit, model: ScreenModel): Promise<void> {
  const { ctx, s, view } = kit, player = playerOf(model), ui = view.interaction
  capsule(ctx, Layout.playerPill, '#f6ebff', '#e2d0f8', '#7a3e9e', 2, 4, 1.3, 145)
  const buttons: readonly (readonly [ButtonId, Rect, AssetId])[] = [
    ['PLAYER_PREVIOUS', Layout.playerPrevious, 'playerPrevious'],
    ['PLAYER_TOGGLE', Layout.playerPause, player.available && !player.playing ? 'playerPlay' : 'playerPause'],
    ['PLAYER_NEXT', Layout.playerNext, 'playerNext'],
  ]
  for (const [id, rect, asset] of buttons) {
    const k = !player.available ? 1 : ui.isPressed(id) ? .88 : ui.isHover(id) ? 1.06 : 1
    await s.sprite(asset, await fitted(kit, asset, quantized(rect, k)))
    if (player.available && kit.focused(action(id))) kit.focusRing(rect, rect.height * .3)
  }
  const f = Layout.footerMessage
  capsule(ctx, f, '#fffdfb', '#ffecea', BORDER, 2.4, 4, 1.6, 150)
  const rotation = view.footer
  message(ctx, rotation?.view ?? staticFooter(model), rotation?.now ?? 0)
  if (player.available) {
    const k = ui.isPressed('PLAYER_PANEL') ? .94 : ui.isHover('PLAYER_PANEL') ? 1.06 : 1
    await s.sprite('buttonPlaylist', await fitted(kit, 'buttonPlaylist', quantized(Layout.newBadge, k)))
    if (kit.focused(action('PLAYER_PANEL'))) kit.focusRing(Layout.newBadge, Layout.newBadge.height * .4)
  } else if (model.newAchievement) {
    await s.sprite('buttonNew', Layout.newBadge)
    centered(ctx, 'NOVA!', displayFont(25), scaled(Layout.newBadge, .9), NOVA_TEXT)
  }
  await s.sprite('heartDetail', Layout.footerHeart)
}

/** Botão redondo de uma faixa: subir, descer ou remover. */
function trackButton(kit: PlayerKit, r: Rect, target: UiAction, glyph: 'up' | 'down' | 'remove'): void {
  const { ctx, view: { interaction: ui } } = kit
  const rr = quantized(r, ui.isPressedItem(target) ? .86 : ui.isHoverItem(target) ? 1.06 : 1)
  ctx.save(); ctx.lineCap = 'square'; ctx.lineJoin = 'miter'
  circle(ctx, rr, '#ffe4ef', BORDER)
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  if (glyph === 'remove') {
    const inset = rr.width * .32
    ctx.strokeStyle = '#ea5f93'; ctx.lineWidth = 2.6
    line(ctx, rr.x + inset, rr.y + inset, rr.x + rr.width - inset, rr.y + rr.height - inset)
    line(ctx, rr.x + rr.width - inset, rr.y + inset, rr.x + inset, rr.y + rr.height - inset)
  } else {
    const w = rr.width * .46, h = rr.height * .3 * (glyph === 'up' ? 1 : -1), cx = rr.x + rr.width / 2, cy = rr.y + rr.height / 2
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.2, rr.height * .11)
    ctx.beginPath(); ctx.moveTo(cx - w / 2, cy + h / 2); ctx.lineTo(cx, cy - h / 2); ctx.lineTo(cx + w / 2, cy + h / 2); ctx.stroke()
  }
  ctx.restore()
  if (kit.focused(target)) kit.focusRing(r, r.height * .5)
}

/** Botão "−" ou "+" dos volumes. */
function stepButton(kit: PlayerKit, r: Rect, target: UiAction, enabled: boolean): void {
  const { ctx, view: { interaction: ui } } = kit
  const rr = quantized(r, enabled && ui.isPressedItem(target) ? .86 : enabled && ui.isHoverItem(target) ? 1.12 : 1)
  ctx.save(); ctx.lineCap = 'square'; ctx.lineJoin = 'miter'
  circle(ctx, rr, enabled ? '#ffe4ef' : '#f6eaf0', enabled ? BORDER : alpha('142,42,92', .38))
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = enabled ? INK : alpha('107,16,64', .38); ctx.lineWidth = 3
  const cx = rr.x + rr.width / 2, cy = rr.y + rr.height / 2, a = rr.width * .22
  line(ctx, cx - a, cy, cx + a, cy)
  if (target.key === '+') line(ctx, cx, cy - a, cx, cy + a)
  ctx.restore()
  if (enabled && kit.focused(target)) kit.focusRing(r, r.height * .5)
}

function volumeBar(ctx: CanvasRenderingContext2D, bar: Rect, value: number, enabled: boolean): void {
  ctx.save(); ctx.lineCap = 'square'; ctx.lineJoin = 'miter'
  roundRect(ctx, bar, 14, alpha(SOFT, enabled ? .7 : .32))
  roundRect(ctx, { ...bar, width: Math.max(5, bar.width * value) }, 14, enabled ? '#ff8db9' : '#e7b9cd')
  const x = bar.x + bar.width * value, cy = bar.y + bar.height / 2
  circle(ctx, { x: x - 8, y: cy - 8, width: 16, height: 16 }, enabled ? '#fff' : '#f8eff3', enabled ? BORDER : alpha('142,42,92', .42))
  ctx.restore()
}

async function icon(kit: PlayerKit, id: AssetId, r: Rect, opacity: number): Promise<void> {
  kit.ctx.save(); kit.ctx.globalAlpha = opacity
  await kit.s.sprite(id, r)
  kit.ctx.restore()
}

const volumeText = (value: number) => `Vol. ${Math.round(value * 100)}%`

/** Linha do repetir e do volume da música. */
async function musicControls(kit: PlayerKit, player: PlayerModel): Promise<void> {
  const { ctx, view: { interaction: ui } } = kit, on = player.repeat, target = action('PLAYER_REPEAT')
  const box = audioToggleRect(CONTROL_ROW)
  const r = quantized(box, ui.isPressedItem(target) ? .95 : ui.isHoverItem(target) ? 1.04 : 1)
  thinPill(ctx, r, on ? '#ffa8d0' : '#f8e8f0', on ? '#ff5f9d' : '#e8c5d5', on ? '#a6205a' : '#945272')
  const font = displayFont(19), iconHeight = 20.7, iconWidth = iconHeight * 34 / 38, gap = 6.2
  const groupX = r.x + r.width / 2 - (iconWidth + gap + width(ctx, 'Repetir', font)) / 2, cy = r.y + r.height / 2
  await icon(kit, 'iconRepeat', { x: groupX, y: cy - iconHeight / 2, width: iconWidth, height: iconHeight }, on ? 1 : .48)
  draw(ctx, 'Repetir', font, groupX + iconWidth + gap, centerBaseline(ctx, font, cy), on ? '#fff' : '#8e5b75', on ? '#b8205f' : undefined, on ? 3 : 0)
  if (kit.focused(target)) kit.focusRing(box, box.height * .5)
  centered(ctx, volumeText(player.volume), secondaryFont(17), audioVolumeLabelRect(CONTROL_ROW), INK_MUTED)
  stepButton(kit, audioMinusRect(CONTROL_ROW), action('PLAYER_VOLUME', '-'), true)
  stepButton(kit, audioPlusRect(CONTROL_ROW), action('PLAYER_VOLUME', '+'), true)
  volumeBar(ctx, audioBarRect(CONTROL_ROW), player.volume, true)
}

/** Linha dos efeitos sonoros: liga/desliga e volume próprio. */
async function sfxControls(kit: PlayerKit, player: PlayerModel): Promise<void> {
  const { ctx, view: { interaction: ui } } = kit, on = player.sfxEnabled, target = action('SFX_TOGGLE'), row = Layout.row(SFX_ROW)
  ctx.save(); ctx.lineCap = 'square'; ctx.strokeStyle = alpha(SOFT, .65); ctx.lineWidth = 1.2
  line(ctx, row.x + 4, row.y + 1, row.x + row.width - 4, row.y + 1); ctx.restore()
  const box = audioToggleRect(SFX_ROW)
  const r = quantized(box, ui.isPressedItem(target) ? .94 : ui.isHoverItem(target) ? 1.04 : 1)
  thinPill(ctx, r, on ? '#ffa8d0' : '#f8e8f0', on ? '#ff5f9d' : '#e8c5d5', on ? BORDER : '#945272')
  const font = displayFont(21), iconWidth = 24.5, iconHeight = iconWidth * 32 / 45, gap = 7
  const groupX = r.x + r.width / 2 - (iconWidth + gap + width(ctx, 'SFX', font)) / 2, textY = r.y + r.height / 2 + 2
  await icon(kit, 'iconSfx', { x: groupX, y: textY - 1 - iconHeight / 2, width: iconWidth, height: iconHeight }, on ? 1 : .48)
  draw(ctx, 'SFX', font, groupX + iconWidth + gap, centerBaseline(ctx, font, textY), on ? '#fff' : '#9a6b83', on ? '#b8205f' : undefined, on ? 3 : 0)
  if (kit.focused(target)) kit.focusRing(box, box.height * .5)
  centered(ctx, volumeText(player.sfxVolume), secondaryFont(17), audioVolumeLabelRect(SFX_ROW), on ? INK_MUTED : alpha('154,95,128', .48))
  stepButton(kit, audioMinusRect(SFX_ROW), action('SFX_VOLUME', '-'), on)
  stepButton(kit, audioPlusRect(SFX_ROW), action('SFX_VOLUME', '+'), on)
  volumeBar(ctx, audioBarRect(SFX_ROW), player.sfxVolume, on)
}

function addMusicButton(kit: PlayerKit): void {
  const { ctx, view: { interaction: ui } } = kit, box = addMusicRect()
  const r = quantized(box, ui.isPressed('PLAYER_ADD') ? .94 : ui.isHover('PLAYER_ADD') ? 1.05 : 1)
  thinPill(ctx, r, '#ffe98a', '#ffd24f', BORDER)
  centered(ctx, '+ Música', displayFont(22), scaled(r, .86), NOVA_TEXT, '#fff7dd', 4)
  if (kit.focused(action('PLAYER_ADD'))) kit.focusRing(box, box.height * .5)
}

function scrollBar(ctx: CanvasRenderingContext2D, player: PlayerModel): void {
  const total = player.rows.length
  if (total <= PANEL_ROWS) return
  const top = Layout.row(0), bottom = Layout.row(PANEL_ROWS - 1)
  const x = top.x + top.width + 9, y = top.y, height = bottom.y + bottom.height - y
  roundRect(ctx, { x, y, width: 6, height }, 6, alpha(SOFT, .55))
  const thumb = Math.max(26, height * PANEL_ROWS / total)
  roundRect(ctx, { x, y: y + (height - thumb) * (player.panelOffset / (total - PANEL_ROWS)), width: 6, height: thumb }, 6, BORDER)
}

/** Painel da playlist, sobre o painel central. */
export async function drawPlaylist(kit: PlayerKit, player: PlayerModel): Promise<void> {
  const { ctx, s, view: { interaction: ui } } = kit
  for (let slot = 0; slot < PANEL_ROWS; slot++) {
    const r = Layout.row(slot), row = player.rows[player.panelOffset + slot]
    if (!row) { await kit.emptySlot(r, !player.rows.length && slot === 0 ? 'Nenhuma música: use + Música' : 'espaço livre'); continue }
    const play = action('PLAYER_PLAY', row.path), h = r.height
    await s.sprite(row.current ? 'done' : 'pending', r, SliceSpecs.row)
    if (ui.isHoverItem(play)) roundRect(ctx, { x: r.x + 3, y: r.y + 3, width: r.width - 6, height: r.height - 6 }, 18, alpha('255,255,255', 70 / 255))
    const box = { x: r.x + h * .25, y: r.y + h / 2 - h * .3, width: h * .6, height: h * .6 }
    if (row.current && player.playing) await s.sprite('playerPlay', scaled(box, 1.05))
    else note(ctx, box.x + box.width / 2, box.y + box.height / 2, h * .55, row.available ? '#a55bc9' : PLACEHOLDER)
    const x = r.x + h * 1.25, max = playlistUpRect(slot).x - 8 - x
    const title = fitEllipsis(ctx, row.available ? row.title : `${row.title} (indisponível)`, bodyFont(25), max, .86)
    left(ctx, title.text, title.font, x, r.y + h / 2, row.available ? INK : PLACEHOLDER)
    if (kit.focused(play)) kit.focusRing(r, r.height)
    trackButton(kit, playlistUpRect(slot), action('PLAYER_UP', row.path), 'up')
    trackButton(kit, playlistDownRect(slot), action('PLAYER_DOWN', row.path), 'down')
    trackButton(kit, closeRect(r), action('PLAYER_REMOVE', row.path), 'remove')
  }
  addMusicButton(kit)
  await musicControls(kit, player)
  await sfxControls(kit, player)
  scrollBar(ctx, player)
}
