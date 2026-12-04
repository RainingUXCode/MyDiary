import { easeOutBack, easeOutCubic, progressAt, type EffectKind } from './anim/effect-layer'
import type { AssetId } from './assets'
import { displayFont, loadFonts, bodyFont, secondaryFont } from './fonts'
import { Layout, LOGICAL_HEIGHT, LOGICAL_WIDTH } from './layout'
import { javaRoundRectPath } from './java-shapes'
import type { Rect } from './layout'
import type { ScreenModel, TaskRowModel } from './screen-model'
import { SpriteCache } from './sprite-cache'
import { centerBaseline, centered, draw, ellipsize, fit, prepareTextContext, visualBounds, visualCenterBaseline, width } from './text-painter'
import type { Tint } from './sprite-cache'
import { checkRect, closeRect, grow, noteCloseVisualRect, taskTitleFit, taskTitleMax, toggleRect } from './scene-hit'
import { drawFooter, drawPlaylist, type PlayerKit } from './player-scene'
import { playerOf, playlistOpen } from './screen-model'
import { marqueeOffset, marqueeStarted, restingView, type EffectFrame, type SceneView } from './scene-view'
import { canAddNote } from './widget/focus-ring'
import { action, NEW_NOTE_ID, sameAction, type ButtonId, type UiAction } from './widget/ui-action'
import { SliceSpecs } from './slice-spec'
import { Surface } from './surface'

const DESK = '#fde9f0', INK = '#6b1040', MUTED = '#9a5f80', PLACEHOLDER = '#8e5a78'
const assetForTier: Record<ScreenModel['achievementTier'], AssetId> = {
  NONE: 'achNone', STARS: 'achStars', BRONZE: 'achBronze', SILVER: 'achSilver', GOLD: 'achGold', MAX: 'achMax',
}
const taskRect = (r: Rect, done: boolean): Rect => done
  ? { x: r.x - 2, y: r.y + 1, width: r.width + 1, height: r.height - 2 } : r
const fitInside = (image: HTMLImageElement, box: Rect): Rect => {
  const k = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
  const width = image.naturalWidth * k, height = image.naturalHeight * k
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height }
}
export const scaled = (r: Rect, k: number): Rect => ({ x: r.x + (r.width * (1 - k)) / 2, y: r.y + (r.height * (1 - k)) / 2, width: r.width * k, height: r.height * k })
type CanvasPaint = string | CanvasGradient | CanvasPattern
const rounded = (ctx: CanvasRenderingContext2D, r: Rect, radius: number, fill: CanvasPaint, stroke?: string, lineWidth = 1): void => {
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.width, r.height, radius); ctx.fillStyle = fill; ctx.fill()
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke() }
}
// TextPainter.centerBaseline do Java: FontMetrics inteiras (ascent/descent), não a caixa de tinta.
const centeredBaseline = (ctx: CanvasRenderingContext2D, font: string, centerY: number): number => centerBaseline(ctx, font, centerY)
const moved = (r: Rect, dx: number, dy: number): Rect => ({ ...r, x: r.x + dx, y: r.y + dy })
/** ProceduralArt.heart: curva paramétrica com 101 pontos. */
const proceduralHeart = (ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string): void => {
  ctx.beginPath()
  for (let i = 0; i <= 100; i++) {
    const t = i / 100 * Math.PI * 2
    const x = 16 * Math.pow(Math.sin(t), 3)
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    const px = cx + x * radius / 16, py = cy - y * radius / 16
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py)
  }
  ctx.closePath(); ctx.fillStyle = color; ctx.fill()
}
/** ProceduralArt.sparkle: losango de quatro curvas quadráticas. */
export const sparkle = (ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string): void => {
  const k = radius * 0.22
  ctx.beginPath(); ctx.moveTo(cx, cy - radius)
  ctx.quadraticCurveTo(cx + k, cy - k, cx + radius, cy); ctx.quadraticCurveTo(cx + k, cy + k, cx, cy + radius)
  ctx.quadraticCurveTo(cx - k, cy + k, cx - radius, cy); ctx.quadraticCurveTo(cx - k, cy - k, cx, cy - radius)
  ctx.fillStyle = color; ctx.fill()
}
/** Cor com alfa inteiro, como o withAlpha do Java. */
export const withAlpha = (rgb: string, alpha: number): string => `rgba(${rgb},${Math.round(255 * Math.max(0, Math.min(1, alpha))) / 255})`
/** MainScene.quantize: escalas em passos de 0,04. */
export const quantize = (k: number): number => Math.round(k / .04) * .04
/** MainScene.medalBounce: "pulinho" do ícone enquanto uma medalha é comemorada (1 = normal). */
export function medalBounce(effects: EffectFrame | undefined): number {
  let k = 1
  for (const effect of effects?.list ?? []) {
    if (effect.kind !== 'MEDAL') continue
    const p = progressAt(effect, effects!.now)
    k = p < .3 ? .55 + .45 * easeOutBack(p / .3) : Math.max(k, 1)
  }
  return k
}
const ROW_EFFECTS: readonly EffectKind[] = ['TASK_CREATED', 'TASK_COMPLETED', 'TASK_DELETED']
/** MainScene.completionBurst: brilho que atravessa a linha e faíscas saindo do checkbox. */
const completionBurst = (ctx: CanvasRenderingContext2D, row: Rect, p: number): void => {
  ctx.beginPath(); javaRoundRectPath(ctx, row, row.height); ctx.fillStyle = withAlpha('255,255,255', .5 * (1 - p)); ctx.fill()
  const c = checkRect(row), ease = easeOutCubic(p)
  for (let k = 0; k < 8; k++) {
    const angle = k * Math.PI / 4 + .3, distance = c.width * .5 + 8 + 38 * ease
    sparkle(ctx, c.x + c.width / 2 + Math.cos(angle) * distance, c.y + c.height / 2 + Math.sin(angle) * distance,
      Math.max(1.5, 7 * (1 - p)), withAlpha(k % 2 === 0 ? '255,214,77' : '255,143,184', 1 - p))
  }
}
/** Folga das regiões de efeito: antisserrilhado, anel de foco e hover da linha. */
const EFFECT_MARGIN = 8
/** Tudo o que um efeito de linha pinta nesta linha, do começo ao fim dele. */
export function rowEffectArea(kind: EffectKind, row: Rect): Rect {
  const area = grow(row, EFFECT_MARGIN)
  if (kind === 'TASK_CREATED') return { ...area, height: area.height + 14 } // a linha sobe 14 px até o lugar
  if (kind === 'TASK_DELETED') return { ...area, width: area.width + 44 } // o fantasma sai 44 px para a direita
  // Concluída: a linha e as faíscas, que chegam a 46 px além da meia caixa e têm até 7 px de raio.
  const check = checkRect(row), reach = check.width / 2 + 8 + 38 + 7 + 2
  return union(area, grow({ x: check.x + check.width / 2, y: check.y + check.height / 2, width: 0, height: 0 }, reach))
}
/** ProceduralArt.sparkleCluster. */
const sparkleCluster = (ctx: CanvasRenderingContext2D, cx: number, cy: number): void => {
  sparkle(ctx, cx, cy, 13, '#ffd64d'); sparkle(ctx, cx + 12, cy - 12, 7, '#ffe48a')
}
/** ProceduralArt.pencil: corpo, faixa clara, ponta, grafite, borracha e contorno, girado 40°. */
const pencil = (ctx: CanvasRenderingContext2D, box: Rect): void => {
  const k = box.height / 30
  ctx.save()
  ctx.translate(box.x + box.width / 2, box.y + box.height / 2); ctx.rotate(40 * Math.PI / 180); ctx.scale(k, k)
  const poly = (points: readonly (readonly [number, number])[], color: string) => {
    ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = color; ctx.fill()
  }
  ctx.fillStyle = '#f06fa0'; ctx.fillRect(-4.5, -15, 9, 20)
  ctx.fillStyle = '#ffb6d0'; ctx.fillRect(-4.5, -15, 3.2, 20)
  poly([[-4, 5], [4, 5], [0, 14]], '#fbd9a8')
  poly([[-1, 11], [1, 11], [0, 14]], '#8e2a5c')
  ctx.fillStyle = '#ff9cbb'; ctx.fillRect(-4.5, -15, 9, 4)
  ctx.strokeStyle = '#8e2a5c'; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(-4.5, 5); ctx.lineTo(-4.5, -15); ctx.lineTo(4.5, -15); ctx.lineTo(4.5, 5); ctx.lineTo(0, 14); ctx.closePath(); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(-4, 5); ctx.lineTo(4, 5); ctx.stroke()
  ctx.restore()
}
/** ProceduralArt.focusRing: halo branco fino e traço lavanda. */
const focusRing = (ctx: CanvasRenderingContext2D, r: Rect, arc: number): void => {
  const by = 3.5
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); javaRoundRectPath(ctx, grow(r, by), arc + by)
  ctx.strokeStyle = `rgba(255,255,255,${215 / 255})`; ctx.lineWidth = 5; ctx.stroke()
  ctx.strokeStyle = '#8e6bd6'; ctx.lineWidth = 2.2; ctx.stroke()
  ctx.restore()
}
/** MainScene.taskPageButton. */
const taskPageButton = (ctx: CanvasRenderingContext2D, r: Rect, left: boolean, enabled: boolean, hovered: boolean, pressed: boolean): void => {
  const diameter = pressed ? 22 : 23, cx = r.x + r.width / 2, cy = r.y + r.height / 2, radius = diameter / 2
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  const gradient = ctx.createLinearGradient(0, cy - radius, 0, cy + radius)
  gradient.addColorStop(0, enabled ? (hovered ? '#fff9d8' : '#fff2b4') : '#fff7e7')
  gradient.addColorStop(1, enabled ? (pressed ? '#eca234' : '#ffc354') : '#f9e6bf')
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fillStyle = gradient; ctx.fill()
  ctx.strokeStyle = enabled ? '#b96720' : '#ddba97'; ctx.lineWidth = 1.7; ctx.stroke()
  // Arc2D(42°, 101°) do Java é anti-horário na tela; no Canvas os ângulos crescem no sentido horário.
  const inset = 2.5, degrees = Math.PI / 180
  ctx.beginPath(); ctx.arc(cx, cy, radius - inset, -(42 + 101) * degrees, -42 * degrees)
  ctx.strokeStyle = `rgba(255,255,255,${(enabled ? 225 : 170) / 255})`; ctx.lineWidth = 1.5; ctx.stroke()
  const dx = left ? 2.8 : -2.8, dy = 4.5
  ctx.beginPath(); ctx.moveTo(cx + dx, cy - dy); ctx.lineTo(cx - dx, cy); ctx.lineTo(cx + dx, cy + dy)
  ctx.strokeStyle = enabled ? '#8a4a10' : '#cba982'; ctx.lineWidth = 2.7; ctx.stroke()
  ctx.restore()
}
/** Borda tracejada sobre o caminho do RoundRectangle2D do Java: a fase 0 começa no mesmo ponto. */
const dashedRoundRect = (ctx: CanvasRenderingContext2D, r: Rect, arc: number, dash: readonly number[], color: string, lineWidth: number): void => {
  ctx.save(); ctx.setLineDash([...dash]); ctx.lineDashOffset = 0; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); javaRoundRectPath(ctx, r, arc); ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.stroke()
  ctx.restore()
}
/** MainScene.littleNotes: botão “+” (elipse, borda e cruz de pontas redondas). */
const noteAddButton = (ctx: CanvasRenderingContext2D, r: Rect): void => {
  const cx = r.x + r.width / 2, cy = r.y + r.height / 2
  ctx.save()
  ctx.beginPath(); ctx.ellipse(cx, cy, r.width / 2, r.height / 2, 0, 0, Math.PI * 2); ctx.fillStyle = '#f16a9d'; ctx.fill()
  ctx.strokeStyle = '#a92462'; ctx.lineWidth = 1.6; ctx.stroke()
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.lineTo(cx + 6, cy); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy + 6); ctx.stroke()
  ctx.restore()
}
/** Contorno do título das faixas em MainScene.ribbon: branco com alfa 200. */
const RIBBON_OUTLINE = `rgba(255,255,255,${200 / 255})`
const noteShadowCache = new Map<string, HTMLCanvasElement | OffscreenCanvas>()
const noteShadow = (width: number, height: number): HTMLCanvasElement | OffscreenCanvas => {
  const key = `${Math.ceil(width)}x${Math.ceil(height)}`
  const cached = noteShadowCache.get(key); if (cached) return cached
  const pad = 6, w = Math.ceil(width) + pad * 2, h = Math.ceil(height) + pad * 2
  const canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h })
  const c = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D
  // RoundRectangle2D de arco 7 (diâmetro).
  c.fillStyle = 'rgba(120,50,90,0.2353)'; c.beginPath(); c.roundRect(pad, pad + 2, width, height, 3.5); c.fill()
  const image = c.getImageData(0, 0, w, h), source = image.data, weights = [1, 4, 6, 4, 1]
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const p = (y * w + x) * 4
    for (let channel = 0; channel < 4; channel++) {
      let sum = 0
      for (let ky = -2; ky <= 2; ky++) for (let kx = -2; kx <= 2; kx++) sum += source[((y + ky) * w + x + kx) * 4 + channel]! * weights[ky + 2]! * weights[kx + 2]!
      source[p + channel] = Math.round(sum / 256)
    }
  }
  c.putImageData(image, 0, 0); noteShadowCache.set(key, canvas); return canvas
}

const NAV: readonly ButtonId[] = ['NAV_LIST', 'NAV_ALERTS', 'NAV_RECORD']
const MAIN_BUTTONS: readonly ButtonId[] = ['CLEAR', 'TASK_PAGE_PREVIOUS', 'TASK_PAGE_NEXT', 'PLAYER_ADD']
const MAIN_ITEMS: readonly string[] = ['TOGGLE_TASK', 'DELETE_TASK', 'TOGGLE_OBSERVER',
  'PLAYER_PLAY', 'PLAYER_REMOVE', 'PLAYER_UP', 'PLAYER_DOWN', 'PLAYER_REPEAT', 'PLAYER_VOLUME', 'SFX_TOGGLE', 'SFX_VOLUME']
const FOOTER_BUTTONS: readonly ButtonId[] = ['PLAYER_PREVIOUS', 'PLAYER_TOGGLE', 'PLAYER_NEXT', 'PLAYER_PANEL']
/** Áreas que contêm tudo o que cada seção desenha (anéis de foco incluídos). */
const SECTION = {
  nav: { x: 100, y: 255, width: 220, height: 265 },
  top: { x: 295, y: 85, width: 1010, height: 85 },
  main: { x: 295, y: 135, width: 570, height: 495 },
  summary: { x: 845, y: 135, width: 465, height: 495 },
  footer: { x: 95, y: 610, width: 1260, height: 105 },
} as const satisfies Record<string, Rect>
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
const within = (inner: Rect, outer: Rect) => inner.x >= outer.x && inner.y >= outer.y
  && inner.x + inner.width <= outer.x + outer.width && inner.y + inner.height <= outer.y + outer.height

const union = (a: Rect, b: Rect): Rect => {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y)
  return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y }
}
/** Regiões que se cruzam viram uma só: uma rajada de efeitos não pinta a mesma área várias vezes. */
const merged = (rects: readonly Rect[]): Rect[] => rects.reduce<Rect[]>((all, rect) => {
  let next = rect
  for (let i = all.findIndex(other => overlaps(other, next)); i >= 0; i = all.findIndex(other => overlaps(other, next))) next = union(next, all.splice(i, 1)[0]!)
  all.push(next)
  return all
}, [])

/** Uma região da tela e o resumo de tudo que decide a aparência dela. */
interface Watch { readonly key: string; readonly rect: Rect; readonly state: string; readonly rowEffect?: boolean }

function watches(model: ScreenModel, view: SceneView): Watch[] {
  const ui = view.interaction
  const button = (id: ButtonId) => [ui.isHover(id), ui.isPressed(id), view.focus?.type === id]
  const item = (types: readonly string[]) => [ui.hoverItem, ui.pressedItem, view.focus].map(a => a && types.includes(a.type) ? a : null)
  const field = (input: SceneView['input']) => [input.text, input.focused, input.focused && [input.caret, input.selectionStart, input.selectionEnd, view.caretVisible]]
  const result: [string, Rect, unknown][] = [
    ['navList', grow(Layout.navList, 12), button('NAV_LIST')],
    ['navAlerts', grow(Layout.navAlerts, 12), button('NAV_ALERTS')],
    ['navRecord', grow(Layout.navRecord, 12), button('NAV_RECORD')],
    ['field', grow(Layout.textField, 12), [model.feedback.placeholder, model.feedback.fieldHighlight, field(view.input)]],
    ['add', grow(Layout.add, 12), button('ADD')],
    ['main', SECTION.main, [model.mode, model.tasks, model.observers, model.history, model.historyOffset, model.taskPages, model.views.historyOn,
      MAIN_BUTTONS.map(button), item(MAIN_ITEMS), model.player]],
    ['summary', SECTION.summary, [model.views, model.achievementTier, model.achievementLabel, model.achievementState, model.littleNotes,
      item(['NOTE_ADD', 'NOTE_EDIT', 'NOTE_DELETE'])]],
    ['footer', SECTION.footer, [model.feedback.notice, model.feedback.warning, model.footerMessage, model.newAchievement,
      playerOf(model).available, playerOf(model).playing, FOOTER_BUTTONS.map(button), view.footer && [view.footer.view, view.footer.moving ? view.footer.now : 0]]],
  ]
  const editing = model.littleNotes.editingId
  const index = editing === NEW_NOTE_ID ? model.littleNotes.items.length : model.littleNotes.items.findIndex(note => note.id === editing)
  if (editing && index >= 0) result.push(['note', grow(Layout.noteRect(index), 10), field(view.noteInput)])
  for (let i = 0; i < 6; i++) {
    const marquee = model.mode === 'TASKS' && view.marquee && model.tasks[i]?.id === view.marquee.taskId && marqueeStarted(view.marquee.elapsed)
      ? view.marquee.elapsed : null
    result.push([`row${i}`, grow(Layout.row(i), 3), marquee])
  }
  // Efeitos: chaves fixas, estado nulo em repouso (uma região que sumisse não seria refeita).
  const effects = view.effects
  const rows = model.mode === 'TASKS' && !playlistOpen(model) ? effects : undefined
  const rowEffects: Watch[] = []
  for (let i = 0; i < 6; i++) for (const kind of ROW_EFFECTS) {
    const here = rows?.list.some(effect => effect.kind === kind && (kind === 'TASK_DELETED' ? effect.slot === i : effect.key === model.tasks[i]?.id))
    rowEffects.push({ key: `${kind}${i}`, rect: rowEffectArea(kind, Layout.row(i)), state: JSON.stringify(here ? rows!.now : null), rowEffect: true })
  }
  const bounce = quantize(medalBounce(effects))
  result.push(['medalBounce', grow(Layout.achievementTile, 45), bounce === 1 ? null : bounce])
  return [...result.map(([key, rect, state]) => ({ key, rect, state: JSON.stringify(state) })), ...rowEffects]
}

export class MainScene {
  private readonly sprites: SpriteCache
  private view: SceneView = restingView()
  /** Área que está sendo redesenhada; linhas fora dela não precisam ser refeitas. */
  private dirty: Rect | undefined
  private frame: { canvas: HTMLCanvasElement; key: string; base: HTMLCanvasElement; states: Map<string, string> } | undefined
  constructor(sprites: SpriteCache) { this.sprites = sprites }

  /**
   * Desenha o quadro. A moldura e o logotipo ficam numa camada fixa; quando só o conteúdo muda,
   * são refeitas apenas as regiões alteradas. O recorte muda o antisserrilhado das bordas que ele corta;
   * `settle` refaz todas as seções sobre a camada fixa e o quadro volta a ser idêntico, byte a byte, a um inteiro.
   */
  async paint(canvas: HTMLCanvasElement, model: ScreenModel, view: SceneView = restingView(), dpr = window.devicePixelRatio || 1, settle = false): Promise<void> {
    await loadFonts(); await this.sprites.loadAll()
    const cssW = canvas.clientWidth, cssH = canvas.clientHeight
    const key = `${cssW}x${cssH}x${dpr}`
    const scale = Math.min(cssW / LOGICAL_WIDTH, cssH / LOGICAL_HEIGHT)
    const w = Math.round(LOGICAL_WIDTH * scale), h = Math.round(LOGICAL_HEIGHT * scale)
    const offX = Math.trunc((cssW - w) / 2), offY = Math.trunc((cssH - h) / 2)
    const next = watches(model, view)
    this.view = view
    let frame = this.frame
    const full = !frame || frame.canvas !== canvas || frame.key !== key
    if (full) { canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr) }
    const ctx = canvas.getContext('2d')!
    const surface = new Surface(ctx, scale, offX, offY, dpr, this.sprites)
    const logical = () => {
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offX, dpr * offY)
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; prepareTextContext(ctx)
    }
    if (full) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = DESK; ctx.fillRect(0, 0, canvas.width, canvas.height)
      await surface.sprite('frame', { x: 0, y: 0, width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT })
      logical(); await this.logo(ctx, surface)
      const base = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height })
      base.getContext('2d')!.drawImage(canvas, 0, 0)
      this.frame = frame = { canvas, key, base, states: new Map() }
      this.dirty = undefined
      logical(); await this.sections(ctx, surface, model)
    } else if (settle) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(frame!.base, 0, 0)
      this.dirty = undefined
      logical(); await this.sections(ctx, surface, model)
    } else {
      const changed = next.filter(watch => frame!.states.get(watch.key) !== watch.state)
      // Uma região que desapareceu (fim da edição de um bilhete) está contida na do Resumo.
      const effectRects = merged(changed.filter(watch => watch.rowEffect).map(watch => watch.rect))
      const rects = [...changed.filter(watch => !watch.rowEffect).map(watch => watch.rect), ...effectRects]
        .filter((rect, i, all) => !all.some((other, j) => j !== i && within(rect, other) && (!within(other, rect) || j < i)))
      for (const rect of rects) {
        const x0 = Math.max(0, Math.floor(dpr * (offX + rect.x * scale))), y0 = Math.max(0, Math.floor(dpr * (offY + rect.y * scale)))
        const x1 = Math.min(canvas.width, Math.ceil(dpr * (offX + (rect.x + rect.width) * scale)))
        const y1 = Math.min(canvas.height, Math.ceil(dpr * (offY + (rect.y + rect.height) * scale)))
        if (x1 <= x0 || y1 <= y0) continue
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip()
        ctx.drawImage(frame!.base, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0)
        this.dirty = rect
        logical(); await this.sections(ctx, surface, model)
        ctx.restore()
      }
    }
    frame!.states = new Map(next.map(watch => [watch.key, watch.state]))
    ctx.setTransform(1, 0, 0, 1, 0, 0)
  }

  /** Seções que mudam, na ordem de MainScene.paint; fora da área redesenhada são puladas. */
  private async sections(ctx: CanvasRenderingContext2D, surface: Surface, model: ScreenModel): Promise<void> {
    const needed = (rect: Rect) => !this.dirty || overlaps(rect, this.dirty)
    if (needed(SECTION.nav)) await this.navigation(ctx, surface)
    if (needed(SECTION.top)) await this.inputAndAdd(ctx, surface, model)
    if (needed(SECTION.main)) await this.mainPanel(ctx, surface, model)
    if (needed(SECTION.summary)) await this.summary(ctx, surface, model)
    if (needed(SECTION.footer)) await this.footer(ctx, surface, model)
  }

  private tint(id: ButtonId): Tint | undefined {
    return this.view.interaction.isPressed(id) ? 'pressed' : this.view.interaction.isHover(id) ? 'hover' : undefined
  }

  private isFocused(target: UiAction): boolean { return sameAction(this.view.focus, target) }

  /** MainScene.item: item pequeno com hover (um pouco maior), pressionado (menor) e anel de foco. */
  private async item(ctx: CanvasRenderingContext2D, s: Surface, asset: AssetId, r: Rect, target: UiAction, extra = 1): Promise<void> {
    const ui = this.view.interaction
    const factor = extra * (ui.isPressedItem(target) ? .86 : ui.isHoverItem(target) ? 1.06 : 1)
    await s.sprite(asset, factor === 1 ? r : scaled(r, quantize(factor)))
    if (this.isFocused(target)) focusRing(ctx, r, Math.min(r.width, r.height) * .3)
  }

  private async image(id: AssetId): Promise<HTMLImageElement> { return this.sprites.image(id) }
  private async logo(ctx: CanvasRenderingContext2D, surface: Surface): Promise<void> {
    await surface.sprite('logo', Layout.logo)
    const r = Layout.logo
    // Nome do app dentro da costura do coração: duas linhas do mesmo tamanho, folga de 8 px (docs/desvios-java.md).
    centered(ctx, 'My Sweet', displayFont(27.6), { x: r.x + r.width * .0407, y: r.y + r.height * .2745, width: r.width * .9, height: r.height * .25 }, '#fff', '#b02a60', 6)
    centered(ctx, 'Diary', displayFont(27.6), { x: r.x + r.width * .0407, y: r.y + r.height * .4937, width: r.width * .9, height: r.height * .25 }, '#fff', '#b02a60', 6)
  }

  private async navigation(ctx: CanvasRenderingContext2D, s: Surface): Promise<void> {
    let index = 0
    const nav = [
      [Layout.navList, 'buttonList', 'tinyHeart', 'LIST', '#b02a60', .235, 27.9],
      [Layout.navAlerts, 'buttonAlerts', 'tinyStar', 'ALERTS', '#6b2c91', .192, 26],
      [Layout.navRecord, 'buttonRecord', 'tinyBook', 'RECORD', '#8a3a10', .28, 24],
    ] as const
    for (const [r, base, icon, label, outline, share, size] of nav) {
      // MainScene.navButton: grupo ícone + palavra centralizado pela área opaca do PNG e pelos
      // limites visuais (GlyphVector.getVisualBounds) da palavra, não pelo avanço.
      const id = NAV[index++]!
      await s.sprite(base, r, SliceSpecs.pill, this.tint(id))
      if (this.isFocused(action(id))) focusRing(ctx, r, r.height)
      const h = r.height, centerX = r.x + r.width / 2, centerY = r.y + h / 2
      const iconHeightShare = label === 'RECORD' ? .523 : .513
      const iconImg = await this.image(icon)
      const fittedIcon = fitInside(iconImg, { x: r.x, y: centerY - h * iconHeightShare / 2, width: r.width * share, height: h * iconHeightShare })
      const font = displayFont(size)
      const iconVisibleWidth = fittedIcon.width * (label === 'ALERTS' ? 47 / 48 : 1)
      const iconVisibleHeight = fittedIcon.height * (label === 'LIST' ? 45 / 46 : label === 'RECORD' ? 48 / 49 : 1)
      const textVisual = visualBounds(ctx, label, font) ?? { x: 0, y: 0, width: width(ctx, label, font), height: 0 }
      const outlineWidth = 5, gap = 10
      const groupX = centerX - (iconVisibleWidth + gap + textVisual.width + outlineWidth) / 2
      await s.sprite(icon, { x: groupX, y: centerY - iconVisibleHeight / 2, width: fittedIcon.width, height: fittedIcon.height })
      const textX = groupX + iconVisibleWidth + gap - textVisual.x + outlineWidth / 2
      draw(ctx, label, font, textX, centerY - (textVisual.y + textVisual.height / 2), '#fff', outline, outlineWidth)
    }
  }

  private async inputAndAdd(ctx: CanvasRenderingContext2D, s: Surface, model: ScreenModel): Promise<void> {
    const field = Layout.textField, h = field.height, warn = model.feedback.fieldHighlight
    await s.sprite('frame', { x: field.x, y: field.y, width: 0, height: 0 })
    if (warn) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath()
      javaRoundRectPath(ctx, grow(field, 1), field.height)
      ctx.strokeStyle = `rgba(224,58,90,${120 / 255})`; ctx.lineWidth = 7; ctx.stroke(); ctx.restore()
    }
    await s.sprite('field', field, SliceSpecs.field)
    pencil(ctx, { x: field.x + h * .36, y: field.y + h / 2 - h * .36, width: h * .72, height: h * .72 })
    // MainScene.textField: x = r.x + 1,25h; largura até r.maxX − 0,7h; baseline pelo centro visual do texto.
    const input = this.view.input, x = field.x + h * 1.25, max = field.x + field.width - h * .7 - x, cy = field.y + h / 2
    let font = bodyFont(25)
    if (input.isEmpty()) {
      const hint = model.feedback.placeholder || 'Escreva uma nova tarefa...'
      const hintFont = fit(ctx, hint, secondaryFont(25), max).font
      draw(ctx, hint, hintFont, x, visualCenterBaseline(ctx, hint, hintFont, cy), warn ? '#b02a4a' : PLACEHOLDER)
    } else {
      font = fit(ctx, input.text, font, max).font
      this.selection(ctx, input, font, x, cy - h * .22, h * .44)
      draw(ctx, input.text, font, x, visualCenterBaseline(ctx, input.text, font, cy), INK)
    }
    if (input.focused && this.view.caretVisible) {
      const cx = x + width(ctx, input.text.slice(0, input.caret), font)
      ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(cx + 1, cy - h * .22); ctx.lineTo(cx + 1, cy + h * .22); ctx.stroke(); ctx.restore()
    }
    const add = await this.image('buttonAdd'), visual = fitInside(add, Layout.add)
    await s.sprite('buttonAdd', visual, undefined, this.tint('ADD'))
    if (this.isFocused(action('ADD'))) focusRing(ctx, visual, visual.height)
    centered(ctx, '+ ADD', displayFont(32), moved(scaled(visual, .86), 0, 3), '#fff', '#a0205a', 5)
  }

  /** Faixa da seleção do <input>, que o navegador não pinta sobre o canvas (o Java não tem seleção). */
  private selection(ctx: CanvasRenderingContext2D, input: SceneView['input'], font: string, x: number, y: number, height: number): void {
    if (!input.focused || input.selectionStart === input.selectionEnd) return
    const from = width(ctx, input.text.slice(0, input.selectionStart), font), to = width(ctx, input.text.slice(0, input.selectionEnd), font)
    ctx.save(); ctx.fillStyle = 'rgba(142,107,214,0.3)'; ctx.fillRect(x + from, y, to - from, height); ctx.restore()
  }

  private async mainPanel(ctx: CanvasRenderingContext2D, s: Surface, m: ScreenModel): Promise<void> {
    this.panel(ctx, Layout.mainPanel, false)
    const list = playlistOpen(m)
    // Desvio do Java (docs/desvios-java.md): a página ALERTS usa a faixa normal com "Alertas".
    await this.ribbon(ctx, s, 'titlePink', Layout.mainRibbon,
      list ? 'Playlist' : m.mode === 'TASKS' ? 'Tarefas' : m.mode === 'OBSERVERS' ? 'Alertas' : 'Histórico', '#b8205f')
    if (list) { await drawPlaylist(this.kit(ctx, s), playerOf(m)); return }
    if (m.mode === 'TASKS') await this.tasks(ctx, s, m)
    if (m.mode === 'OBSERVERS') await this.observers(ctx, s, m)
    if (m.mode === 'HISTORY') await this.history(ctx, s, m)
  }

  /** MainScene.ribbon: área útil sem as pontas, altura e tamanho por título, contorno branco α=200. */
  private async ribbon(ctx: CanvasRenderingContext2D, s: Surface, asset: AssetId, r: Rect, title: string, color: string): Promise<void> {
    await s.sprite(asset, r)
    const playlistTitle = title === 'Playlist', accentedTitle = title === 'Histórico'
    const box = { x: r.x + r.width * .16, y: r.y + r.height * (playlistTitle ? .24 : accentedTitle ? .30 : .27), width: r.width * .68, height: r.height * .55 }
    const size = title.length > 10 ? 29 : playlistTitle ? 28 : accentedTitle ? 28 : 31
    centered(ctx, title, displayFont(size), box, color, RIBBON_OUTLINE, 5)
  }

  private async tasks(ctx: CanvasRenderingContext2D, s: Surface, m: ScreenModel): Promise<void> {
    await s.sprite('badgeCloud', Layout.mainBadge)
    centered(ctx, `${m.taskPages.current + 1}/${m.taskPages.count}`, displayFont(28), moved(scaled(Layout.mainBadge, .88), 0, 3), '#8a4a10')
    this.pageButton(ctx, 'TASK_PAGE_PREVIOUS', Layout.taskPagePrevious, true, m.taskPages.current > 0)
    this.pageButton(ctx, 'TASK_PAGE_NEXT', Layout.taskPageNext, false, m.taskPages.current + 1 < m.taskPages.count)
    const effects = this.view.effects
    const latest = (id: string, kind: EffectKind) => effects?.list.findLast(effect => effect.kind === kind && effect.key === id)
    for (let i = 0; i < 6; i++) {
      const r = Layout.row(i), task = m.tasks[i]
      const reach = effects && task && latest(task.id, 'TASK_CREATED') ? rowEffectArea('TASK_CREATED', r) : grow(r, EFFECT_MARGIN)
      const skipped = this.dirty !== undefined && !overlaps(reach, this.dirty)
      if (!task) { if (!skipped) await this.emptySlot(ctx, s, r, 'espaço livre'); continue }
      const created = latest(task.id, 'TASK_CREATED'), completed = latest(task.id, 'TASK_COMPLETED')
      const p = completed ? progressAt(completed, effects!.now) : 0
      if (!skipped) {
        const e = created ? easeOutCubic(progressAt(created, effects!.now)) : 1
        const pop = completed ? 1 + .35 * Math.sin(Math.PI * Math.min(1, p * 2.2)) : 1
        ctx.save(); ctx.globalAlpha = e
        await this.taskRow(ctx, s, moved(r, 0, (1 - e) * 14), task, pop, true)
        ctx.restore()
      }
      // As faíscas passam da linha: valem pela área delas, mesmo com a linha fora do recorte.
      if (completed && this.touches(rowEffectArea('TASK_COMPLETED', r))) completionBurst(ctx, r, p)
    }
    for (const effect of effects?.list ?? []) {
      if (effect.kind !== 'TASK_DELETED' || effect.slot >= 6 || !this.touches(rowEffectArea('TASK_DELETED', Layout.row(effect.slot)))) continue
      const p = progressAt(effect, effects!.now)
      ctx.save(); ctx.globalAlpha = .9 * (1 - p)
      await this.taskRow(ctx, s, moved(Layout.row(effect.slot), easeOutCubic(p) * 44, 0), effect.ghost!, 1, false)
      ctx.restore()
    }
  }

  private touches(area: Rect): boolean { return !this.dirty || overlaps(area, this.dirty) }

  /** MainScene.taskRow; a linha fantasma (não interativa) não tem hover, foco nem letreiro. */
  private async taskRow(ctx: CanvasRenderingContext2D, s: Surface, r: Rect, task: TaskRowModel, checkPop: number, interactive: boolean): Promise<void> {
    const row = taskRect(r, task.done)
    await s.sprite(task.done ? 'done' : 'pending', row, SliceSpecs.row)
    const check = task.done ? 'checkMark' : 'check'
    const checkVisual = fitInside(await this.image(check), checkRect(r))
    if (interactive) await this.item(ctx, s, check, checkVisual, action('TOGGLE_TASK', task.id), checkPop)
    else await s.sprite(check, checkVisual)
    const x = r.x + r.height * 1.25, max = taskTitleMax(r)
    const fitted = taskTitleFit(ctx, task.title, r)
    // O letreiro desloca o título inteiro; o recorte não se move.
    const marquee = this.view.marquee
    const moving = interactive && fitted.truncated && marquee?.taskId === task.id && marqueeStarted(marquee.elapsed)
    const text = moving ? task.title : fitted.text
    const textX = moving ? x - marqueeOffset(marquee.elapsed, Math.max(0, width(ctx, text, fitted.font) - max)) : x
    ctx.save(); ctx.beginPath(); ctx.rect(x, r.y + 3, max, r.height - 6); ctx.clip()
    draw(ctx, text, fitted.font, textX, centeredBaseline(ctx,fitted.font,r.y+r.height/2), task.done ? '#c27a9c' : INK)
    if (task.done) { ctx.strokeStyle = '#c27a9c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.lineCap = 'round'; ctx.moveTo(textX, r.y + r.height / 2 + 1); ctx.lineTo(textX + width(ctx, text, fitted.font), r.y + r.height / 2 + 1); ctx.stroke() }
    ctx.restore()
    if (interactive) await this.item(ctx, s, 'close', closeRect(r), action('DELETE_TASK', task.id))
    else await s.sprite('close', closeRect(r))
  }

  /** MainScene.emptySlot: a base da tarefa pendente esmaecida, tracejado e coração. */
  private async emptySlot(ctx: CanvasRenderingContext2D, s: Surface, r: Rect, text: string): Promise<void> {
    ctx.save(); ctx.globalAlpha = .55; await s.sprite('pending', r, SliceSpecs.row); ctx.restore()
    const insetX = 8, insetY = 7
    // Arco = altura interna, traço 1,5, padrão 6/5, #EA5F93 com alfa 179.
    dashedRoundRect(ctx, { x: r.x + insetX, y: r.y + insetY, width: r.width - 2 * insetX, height: r.height - 2 * insetY }, r.height - 2 * insetY, [6, 5], `rgba(234,95,147,${179 / 255})`, 1.5)
    const check = { x: r.x + r.height * .67 - r.height * .55 / 2, y: r.y + r.height * .225, width: r.height * .55, height: r.height * .55 }
    const heart = await this.image('heartOutlineSmall')
    ctx.save(); ctx.globalAlpha = .82; await s.sprite('heartOutlineSmall', fitInside(heart, scaled(check, .8))); ctx.restore()
    const x = r.x + r.height * 1.25, shown = fit(ctx, text, secondaryFont(24), r.x + r.width - r.height * .6 - x)
    draw(ctx, shown.text, shown.font, x, centeredBaseline(ctx, shown.font, r.y + r.height / 2), PLACEHOLDER)
  }

  private kit(ctx: CanvasRenderingContext2D, s: Surface): PlayerKit {
    return {
      ctx, s, view: this.view,
      image: id => this.image(id),
      focused: target => this.isFocused(target),
      focusRing: (r, arc) => focusRing(ctx, r, arc),
      emptySlot: (r, text) => this.emptySlot(ctx, s, r, text),
    }
  }

  private pageButton(ctx: CanvasRenderingContext2D, id: ButtonId, r: Rect, left: boolean, enabled: boolean): void {
    const ui = this.view.interaction, pressed = enabled && ui.isPressed(id)
    taskPageButton(ctx, r, left, enabled, enabled && ui.isHover(id), pressed)
    if (this.isFocused(action(id))) {
      const d = pressed ? 22 : 23
      focusRing(ctx, { x: r.x + r.width / 2 - d / 2, y: r.y + r.height / 2 - d / 2, width: d, height: d }, d)
    }
  }

  private async observers(ctx: CanvasRenderingContext2D, s: Surface, m: ScreenModel): Promise<void> {
    for (let i = 0; i < Math.min(3, m.observers.length); i++) {
      const r = Layout.card(i), card = m.observers[i]!
      await s.sprite('observerCard', r, SliceSpecs.card)
      const iconId: AssetId = card.icon.includes('COUNTER') || card.icon.includes('heartbutterfly') ? 'iconCounter' : card.icon.includes('STAR') || card.icon.includes('ACH') ? 'iconAchievements' : 'iconHistory'
      const icon = await this.image(iconId), h = r.height
      await s.sprite(iconId, fitInside(icon, { x: r.x + h * .28, y: r.y + h * .18, width: h * .64, height: h * .64 }))
      ctx.strokeStyle = '#e887af'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(r.x + h * 1.08, r.y + h * .22); ctx.lineTo(r.x + h * 1.08, r.y + h * .78); ctx.stroke()
      const x = r.x + h * 1.28, max = r.width - (x - r.x) - h * 2
      const titleFit = fit(ctx, card.title, displayFont(22), max)
      draw(ctx, card.title, titleFit.font, x, centeredBaseline(ctx,titleFit.font,r.y+h*.4), INK)
      const descFit = fit(ctx, card.description, bodyFont(18), max)
      draw(ctx, card.description, descFit.font, x, centeredBaseline(ctx,descFit.font,r.y+h*.66), MUTED)
      await this.item(ctx, s, card.enabled ? 'toggleOn' : 'toggleOff', toggleRect(r), action('TOGGLE_OBSERVER', card.key))
    }
  }

  private async history(ctx: CanvasRenderingContext2D, s: Surface, m: ScreenModel): Promise<void> {
    await s.sprite('buttonClear', Layout.clear, SliceSpecs.pill, this.tint('CLEAR'))
    if (this.isFocused(action('CLEAR'))) focusRing(ctx, Layout.clear, Layout.clear.height)
    centered(ctx, 'CLEAR', displayFont(24), scaled(Layout.clear, .86), '#f0447d', '#fff', 4)
    if (!m.history.length || !m.views.historyOn) {
      const r = Layout.row(2); centered(ctx, m.views.historyOn ? 'Nenhum registro ainda' : 'Histórico desligado', secondaryFont(26),
        { x: Layout.mainPanel.x, y: r.y, width: Layout.mainPanel.width, height: r.height }, PLACEHOLDER); return
    }
    for (let i = 0; i < 6 && m.historyOffset + i < m.history.length; i++) {
      const r = Layout.row(i), item = m.history[m.historyOffset + i]!
      await s.sprite('pending', r, SliceSpecs.row)
      const pill = { x: r.x + r.height * .35, y: r.y + r.height * .24, width: r.height * 1.45, height: r.height * .52 }
      rounded(ctx, pill, pill.height / 2, '#fff0d8', '#e29a4a', 1.8)
      centered(ctx, item.time, bodyFont(18), pill, '#8a4a10')
      const x = pill.x + pill.width + r.height * .35, max = r.x + r.width - x - r.height * .4
      const text = fit(ctx, item.text, bodyFont(22), max)
      draw(ctx, text.text, text.font, x, centeredBaseline(ctx,text.font,r.y+r.height/2), INK)
    }
    this.scrollBar(ctx, m)
  }

  /** MainScene.scrollBar: barra fina, só quando há mais entradas do que linhas. */
  private scrollBar(ctx: CanvasRenderingContext2D, m: ScreenModel): void {
    const total = m.history.length
    if (total <= 6) return
    const top = Layout.row(0), bottom = Layout.row(5)
    const x = top.x + top.width + 9, y = top.y, height = bottom.y + bottom.height - y
    ctx.beginPath(); javaRoundRectPath(ctx, { x, y, width: 6, height }, 6); ctx.fillStyle = `rgba(231,163,189,${140 / 255})`; ctx.fill()
    const thumb = Math.max(26, height * 6 / total), at = y + (height - thumb) * (m.historyOffset / (total - 6))
    ctx.beginPath(); javaRoundRectPath(ctx, { x, y: at, width: 6, height: thumb }, 6); ctx.fillStyle = '#8e2a5c'; ctx.fill()
  }

  private panel(ctx: CanvasRenderingContext2D, r: Rect, summary: boolean): void {
    const gradient = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.height)
    gradient.addColorStop(0, '#fffdfb'); gradient.addColorStop(1, '#fff1ee')
    // ProceduralArt.panel: RoundRectangle2D de arco 30 (diâmetro; o canto tem raio 15).
    ctx.beginPath(); javaRoundRectPath(ctx, r, 30); ctx.fillStyle = gradient; ctx.fill()
    ctx.strokeStyle = '#8e2a5c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke()
    if (summary) {
      // ProceduralArt.panel: borda interna a 13 px, arco 30 − 8, traço 1,8, padrão 7/6, BORDER_SOFT.
      dashedRoundRect(ctx, { x: r.x + 13, y: r.y + 13, width: r.width - 26, height: r.height - 26 }, 30 - 8, [7, 6], '#e7a3bd', 1.8)
    }
  }

  private async summary(ctx: CanvasRenderingContext2D, s: Surface, m: ScreenModel): Promise<void> {
    this.panel(ctx, Layout.summaryPanel, true)
    await this.ribbon(ctx, s, 'titlePurple', Layout.summaryRibbon, 'Resumo', '#5a2d8e')
    const heartImg = await this.image('summaryHeart'); await s.sprite('summaryHeart', fitInside(heartImg, Layout.summaryHeart))
    const v = m.views
    centered(ctx, v.counterOn ? `${v.done} de ${v.total}` : '–', displayFont(28), { x: Layout.summaryHeart.x, y: Layout.summaryHeart.y + Layout.summaryHeart.height * .26, width: Layout.summaryHeart.width, height: Layout.summaryHeart.height * .5 }, '#fff', '#d8387a', 6)
    const summaryFont=bodyFont(26)
    draw(ctx, 'tarefas', summaryFont, Layout.summaryText.x, centeredBaseline(ctx,summaryFont,Layout.summaryText.y+Layout.summaryText.height*.28), INK)
    draw(ctx, 'concluídas', summaryFont, Layout.summaryText.x, centeredBaseline(ctx,summaryFont,Layout.summaryText.y+Layout.summaryText.height*.74), INK)
    sparkleCluster(ctx, Layout.summaryText.x + width(ctx, 'concluídas', summaryFont) + 26, Layout.summaryText.y + Layout.summaryText.height / 2 + 6)
    const fraction = !v.counterOn || v.total === 0 ? 0 : v.done / v.total, b = Layout.progressBar
    ctx.save(); ctx.beginPath(); ctx.roundRect(b.x,b.y,b.width,b.height,b.height); ctx.fillStyle='#ffeae6'; ctx.fill()
    if (fraction > 0) {
      const fillWidth=Math.max(b.height*.9,b.width*fraction)
      ctx.save(); ctx.beginPath(); ctx.roundRect(b.x,b.y,b.width,b.height,b.height); ctx.clip(); ctx.fillStyle='#ff8fb8'; ctx.fillRect(b.x,b.y,fillWidth,b.height)
      ctx.beginPath(); ctx.rect(b.x,b.y,fillWidth,b.height); ctx.clip(); ctx.fillStyle='#ffc6da'
      for(let x=b.x-b.height;x<b.x+fillWidth+b.height;x+=22){ctx.beginPath();ctx.moveTo(x,b.y+b.height);ctx.lineTo(x+9,b.y+b.height);ctx.lineTo(x+9+b.height,b.y);ctx.lineTo(x+b.height,b.y);ctx.closePath();ctx.fill()}
      ctx.restore()
    }
    ctx.beginPath();ctx.roundRect(b.x,b.y,b.width,b.height,b.height);ctx.strokeStyle='#8e2a5c';ctx.lineWidth=2.6;ctx.stroke();ctx.restore()
    if (fraction > 0) {
      // Estrela da barra: Asset.TINY_STAR em 40×38, centrada na ponta do preenchimento.
      const sx = b.x + Math.max(b.height * .9, b.width * fraction) - b.height * .25
      await s.sprite('tinyStar', { x: sx - 20, y: b.y + b.height / 2 - 20, width: 40, height: 38 })
    }
    await this.notes(ctx, m)
    const tier = await this.image(assetForTier[m.achievementTier]), at = Layout.achievementTile
    const mw = (m.achievementTier === 'MAX' ? at.width * 1.2 : at.width * 1.6) * quantize(medalBounce(this.view.effects))
    await s.sprite(assetForTier[m.achievementTier], { x: at.x + at.width / 2 - mw / 2, y: at.y + at.height / 2 - mw * tier.naturalHeight / tier.naturalWidth / 2, width: mw, height: mw * tier.naturalHeight / tier.naturalWidth })
    this.label(ctx, Layout.achievementLabel, m.achievementLabel, v.achievementsOn ? m.achievementState : 'desligadas')
  }

  private async notes(ctx: CanvasRenderingContext2D, m: ScreenModel): Promise<void> {
    const items = m.littleNotes.items, adding = m.littleNotes.editingId === NEW_NOTE_ID
    if (!items.length && !adding) {
      // MainScene.littleNotes: RoundRectangle2D de arco 8, borda tracejada 4/4.
      const empty = Layout.emptyNoteRect()
      ctx.beginPath(); javaRoundRectPath(ctx, empty, 8); ctx.fillStyle = '#fff9f8'; ctx.fill()
      dashedRoundRect(ctx, empty, 8, [4, 4], '#e471a4', 1.8); centered(ctx, 'Deixe um bilhete', secondaryFont(18), empty, MUTED)
    }
    items.forEach((item, i) => this.note(ctx, i, item.id, item.text, m.littleNotes.editingId === item.id))
    if (adding) this.note(ctx, items.length, NEW_NOTE_ID, '', true)
    if (canAddNote(m)) {
      const add = Layout.noteAddRect(items.length)
      noteAddButton(ctx, add)
      if (this.isFocused(action('NOTE_ADD'))) focusRing(ctx, add, add.height)
    }
    const label = Layout.notesLabel, achievement = Layout.achievementLabel
    const centerTitle = achievement.y + achievement.height * .25, centerSubtitle = achievement.y + achievement.height * .75
    // littleNotes(): palavra + coração procedural formam um grupo centralizado em NOTES_LABEL.
    const titleFont = bodyFont(25), titleText = 'Little Notes', titleWidth = width(ctx, titleText, titleFont)
    const heartRadius = 7, titleGap = 2, tx = label.x + label.width / 2 - (titleWidth + titleGap + 2 * heartRadius) / 2
    draw(ctx, titleText, titleFont, tx, centerBaseline(ctx, titleFont, centerTitle), INK)
    proceduralHeart(ctx, tx + titleWidth + titleGap + heartRadius, centerTitle, heartRadius, 'rgb(255,120,170)')
    const count = items.length === 0 ? 'nenhum ainda' : `${items.length} ${items.length === 1 ? 'bilhetinho' : 'bilhetinhos'}`
    centered(ctx, count, secondaryFont(20), { ...label, y: centerSubtitle - 11, height: 22 }, MUTED)
  }

  /** MainScene.drawNote. */
  private note(ctx: CanvasRenderingContext2D, index: number, id: string, text: string, editing: boolean): void {
    const fills = ['#ffc7dc', '#fff0a8', '#dccbff'], borders = ['#e96196', '#d8a52b', '#9273dc'], angles = [2.2, -1.1, .8]
    const card = Layout.noteRect(index), fill = fills[index % 3]!, border = borders[index % 3]!
    ctx.save(); ctx.translate(card.x + card.width / 2, card.y + card.height / 2); ctx.rotate(angles[index % 3]! * Math.PI / 180); ctx.translate(-card.x - card.width / 2, -card.y - card.height / 2)
    const shadow = noteShadow(card.width, card.height); ctx.drawImage(shadow, Math.round(card.x) - 6, Math.round(card.y) - 6)
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.beginPath(); javaRoundRectPath(ctx, card, 7); ctx.fillStyle = fill; ctx.fill()
    ctx.strokeStyle = border; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore()
    ctx.fillStyle = 'rgba(255,255,255,.66)'; ctx.fillRect(card.x + card.width / 2 - 13, card.y - 4.5, 26, 9)
    ctx.save(); ctx.beginPath(); ctx.rect(card.x + card.width / 2 - 13, card.y - 4.5, 26, 9); ctx.clip()
    ctx.strokeStyle = border; ctx.globalAlpha = 110 / 255; ctx.lineWidth = 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    for (let x = card.x + card.width / 2 - 13 - 9; x < card.x + card.width / 2 + 13; x += 6) { ctx.beginPath(); ctx.moveTo(x, card.y - 4.5); ctx.lineTo(x + 9, card.y + 4.5); ctx.stroke() }
    ctx.restore()
    const ui = this.view.interaction, input = this.view.noteInput
    const hovered = ui.isHoverItem(action('NOTE_EDIT', id)) || ui.isHoverItem(action('NOTE_DELETE', id))
    const controls = editing || hovered || this.isFocused(action('NOTE_DELETE', id))
    // MainScene.drawNote: texto em textX = x+9, centrado na largura útil e pelo centro visual (centerY+1);
    // em edição, rola o bastante para o cursor ficar visível.
    const font = bodyFont(17), textX = card.x + 9, max = card.width - (controls ? 39 : 18)
    const shown = editing ? input.text : ellipsize(ctx, text, font, max)
    const caret = editing ? width(ctx, input.text.slice(0, input.caret), font) : 0
    const drawX = editing ? textX - Math.max(0, caret - max + 4) : textX + (max - width(ctx, shown, font)) / 2
    const centerY = card.y + card.height / 2
    ctx.save(); ctx.beginPath(); ctx.rect(textX, card.y + 3, max, card.height - 6); ctx.clip()
    if (editing) this.selection(ctx, input, font, drawX, centerY - 9, 18)
    draw(ctx, shown, font, drawX, visualCenterBaseline(ctx, shown, font, centerY + 1), INK)
    if (editing && input.focused && this.view.caretVisible) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.lineCap = 'square'
      ctx.beginPath(); ctx.moveTo(drawX + caret + 1, centerY - 9); ctx.lineTo(drawX + caret + 1, centerY + 9); ctx.stroke()
    }
    ctx.restore()
    const close = noteCloseVisualRect(card)
    if (controls) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(close.x + 7.5, close.y + 7.5, 7.5, 7.5, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255,255,255,${220 / 255})`; ctx.fill()
      ctx.strokeStyle = '#8e2a5c'; ctx.lineWidth = 1.3; ctx.lineCap = 'square'; ctx.lineJoin = 'miter'; ctx.stroke()
      ctx.beginPath(); ctx.moveTo(close.x + 4.5, close.y + 4.5); ctx.lineTo(close.x + 10.5, close.y + 10.5)
      ctx.moveTo(close.x + 10.5, close.y + 4.5); ctx.lineTo(close.x + 4.5, close.y + 10.5); ctx.stroke(); ctx.restore()
    }
    ctx.restore()
    if (this.isFocused(action('NOTE_EDIT', id))) focusRing(ctx, card, 8)
    else if (this.isFocused(action('NOTE_DELETE', id))) focusRing(ctx, close, 8)
  }

  private label(ctx: CanvasRenderingContext2D, r: Rect, title: string, subtitle: string): void {
    // MainScene.label: cada metade é reduzida a 94% antes do TextPainter.centered.
    centered(ctx, title, bodyFont(25), scaled({ ...r, height: r.height / 2 }, .94), INK)
    centered(ctx, subtitle, secondaryFont(20), scaled({ ...r, y: r.y + r.height / 2, height: r.height / 2 }, .94), MUTED)
  }

  private async footer(ctx: CanvasRenderingContext2D, s: Surface, model: ScreenModel): Promise<void> {
    await drawFooter(this.kit(ctx, s), model)
  }
}
