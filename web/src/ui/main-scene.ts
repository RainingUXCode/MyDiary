import type { AssetId } from './assets'
import { displayFont, loadFonts, bodyFont, secondaryFont } from './fonts'
import { Layout, LOGICAL_HEIGHT, LOGICAL_WIDTH } from './layout'
import { javaRoundRectPath } from './java-shapes'
import type { Rect } from './layout'
import type { ScreenModel } from './screen-model'
import { SpriteCache } from './sprite-cache'
import { centerBaseline, centered, draw, ellipsize, fit, fitEllipsis, prepareTextContext, visualBounds, visualCenterBaseline, width } from './text-painter'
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
const scaled = (r: Rect, k: number): Rect => ({ x: r.x + (r.width * (1 - k)) / 2, y: r.y + (r.height * (1 - k)) / 2, width: r.width * k, height: r.height * k })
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
const sparkle = (ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string): void => {
  const k = radius * 0.22
  ctx.beginPath(); ctx.moveTo(cx, cy - radius)
  ctx.quadraticCurveTo(cx + k, cy - k, cx + radius, cy); ctx.quadraticCurveTo(cx + k, cy + k, cx, cy + radius)
  ctx.quadraticCurveTo(cx - k, cy + k, cx - radius, cy); ctx.quadraticCurveTo(cx - k, cy - k, cx, cy - radius)
  ctx.fillStyle = color; ctx.fill()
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
/** MainScene.taskPageButton em repouso (hover, pressionado e foco pertencem à etapa de interação). */
const taskPageButton = (ctx: CanvasRenderingContext2D, r: Rect, left: boolean, enabled: boolean): void => {
  const diameter = 23, cx = r.x + r.width / 2, cy = r.y + r.height / 2, radius = diameter / 2
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  const gradient = ctx.createLinearGradient(0, cy - radius, 0, cy + radius)
  gradient.addColorStop(0, enabled ? '#fff2b4' : '#fff7e7'); gradient.addColorStop(1, enabled ? '#ffc354' : '#f9e6bf')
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
  c.fillStyle = 'rgba(120,50,90,0.2353)'; c.beginPath(); c.roundRect(pad, pad + 2, width, height, 7); c.fill()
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

export class MainScene {
  private readonly sprites: SpriteCache
  constructor(sprites: SpriteCache) { this.sprites = sprites }

  async paint(canvas: HTMLCanvasElement, model: ScreenModel, dpr = window.devicePixelRatio || 1): Promise<void> {
    await loadFonts(); await this.sprites.loadAll()
    const cssW = canvas.clientWidth, cssH = canvas.clientHeight
    canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr)
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = DESK; ctx.fillRect(0, 0, canvas.width, canvas.height)
    const scale = Math.min(cssW / LOGICAL_WIDTH, cssH / LOGICAL_HEIGHT)
    const w = Math.round(LOGICAL_WIDTH * scale), h = Math.round(LOGICAL_HEIGHT * scale)
    const offX = Math.trunc((cssW - w) / 2), offY = Math.trunc((cssH - h) / 2)
    const surface = new Surface(ctx, scale, offX, offY, dpr, this.sprites)
    await surface.sprite('frame', { x: 0, y: 0, width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT })
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offX, dpr * offY)
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; prepareTextContext(ctx)
    await this.logo(ctx, surface)
    await this.navigation(ctx, surface)
    await this.inputAndAdd(ctx, surface, model)
    await this.mainPanel(ctx, surface, model)
    await this.summary(ctx, surface, model)
    await this.footer(ctx, surface, model)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
  }

  private async image(id: AssetId): Promise<HTMLImageElement> { return this.sprites.image(id) }
  private async logo(ctx: CanvasRenderingContext2D, surface: Surface): Promise<void> {
    await surface.sprite('logo', Layout.logo)
    const r = Layout.logo
    centered(ctx, 'Observer', displayFont(42), { x: r.x + r.width * .11, y: r.y + r.height * .29, width: r.width * .78, height: r.height * .25 }, '#fff', '#b02a60', 6)
    centered(ctx, 'Notes', displayFont(31), { x: r.x + r.width * .23, y: r.y + r.height * .48, width: r.width * .56, height: r.height * .25 }, '#fff', '#b02a60', 6)
  }

  private async navigation(ctx: CanvasRenderingContext2D, s: Surface): Promise<void> {
    const nav = [
      [Layout.navList, 'buttonList', 'tinyHeart', 'LIST', '#b02a60', .235, 27.9],
      [Layout.navAlerts, 'buttonAlerts', 'tinyStar', 'ALERTS', '#6b2c91', .192, 26],
      [Layout.navRecord, 'buttonRecord', 'tinyBook', 'RECORD', '#8a3a10', .28, 24],
    ] as const
    for (const [r, base, icon, label, outline, share, size] of nav) {
      // MainScene.navButton: grupo ícone + palavra centralizado pela área opaca do PNG e pelos
      // limites visuais (GlyphVector.getVisualBounds) da palavra, não pelo avanço.
      await s.sprite(base, r, SliceSpecs.pill)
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
    await s.sprite('frame', { x: Layout.textField.x, y: Layout.textField.y, width: 0, height: 0 })
    await s.sprite('field', Layout.textField, SliceSpecs.field)
    const field = Layout.textField, h = field.height
    // A superfície do campo é estática; foco, edição, cursor e texto digitado pertencem à etapa de interação.
    pencil(ctx, { x: field.x + h * .36, y: field.y + h / 2 - h * .36, width: h * .72, height: h * .72 })
    // MainScene.textField: x = r.x + 1,25h; largura até r.maxX − 0,7h; baseline pelo centro visual do texto.
    const hint = model.feedback.placeholder || 'Escreva uma nova tarefa...', hintX = field.x + h * 1.25
    const hintFont = fit(ctx, hint, secondaryFont(25), field.x + field.width - h * .7 - hintX).font
    draw(ctx, hint, hintFont, hintX, visualCenterBaseline(ctx, hint, hintFont, field.y + h / 2), model.feedback.fieldHighlight ? '#b02a4a' : PLACEHOLDER)
    const add = await this.image('buttonAdd'), visual = fitInside(add, Layout.add)
    await s.sprite('buttonAdd', visual)
    centered(ctx, '+ ADD', displayFont(32), moved(scaled(visual, .86), 0, 3), '#fff', '#a0205a', 5)
  }

  private async mainPanel(ctx: CanvasRenderingContext2D, s: Surface, m: ScreenModel): Promise<void> {
    this.panel(ctx, Layout.mainPanel, false)
    await this.ribbon(ctx, s, 'titlePink', m.mode === 'OBSERVERS' ? Layout.mainRibbonWide : Layout.mainRibbon,
      m.mode === 'TASKS' ? 'Tarefas' : m.mode === 'OBSERVERS' ? 'Observadores' : 'Histórico', '#b8205f')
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
    taskPageButton(ctx, Layout.taskPagePrevious, true, m.taskPages.current > 0)
    taskPageButton(ctx, Layout.taskPageNext, false, m.taskPages.current + 1 < m.taskPages.count)
    for (let i = 0; i < 6; i++) {
      const r = Layout.row(i), task = m.tasks[i]
      if (!task) {
        ctx.save(); ctx.globalAlpha = .55; await s.sprite('pending', r, SliceSpecs.row); ctx.restore()
        const insetX = 8, insetY = 7
        // MainScene.emptySlot: arco = altura interna, traço 1,5, padrão 6/5, #EA5F93 com alfa 179.
        dashedRoundRect(ctx, { x: r.x + insetX, y: r.y + insetY, width: r.width - 2 * insetX, height: r.height - 2 * insetY }, r.height - 2 * insetY, [6, 5], `rgba(234,95,147,${179 / 255})`, 1.5)
        const check = { x:r.x+r.height*.67-r.height*.55/2, y:r.y+r.height*.225, width:r.height*.55, height:r.height*.55 }
        const heart = await this.image('heartOutlineSmall'); ctx.save(); ctx.globalAlpha=.82; await s.sprite('heartOutlineSmall',fitInside(heart,scaled(check,.8))); ctx.restore()
        const x=r.x+r.height*1.25, shown=fit(ctx,'espaço livre',secondaryFont(24),r.x+r.width-r.height*.6-x)
        draw(ctx, shown.text, shown.font, x, centeredBaseline(ctx,shown.font,r.y+r.height/2), PLACEHOLDER); continue
      }
      const row = taskRect(r, task.done)
      await s.sprite(task.done ? 'done' : 'pending', row, SliceSpecs.row)
      const h = r.height, check = task.done ? 'checkMark' : 'check'
      const checkImg = await this.image(check); const checkSize=h*.55,checkCenterX=r.x+h*.67
      const checkRect = fitInside(checkImg, { x:checkCenterX-checkSize/2,y:r.y+r.height/2-checkSize/2,width:checkSize,height:checkSize })
      await s.sprite(check, checkRect)
      const closeSize=h*.5, close={x:r.x+r.width-h*.45-closeSize,y:r.y+r.height/2-closeSize/2,width:closeSize,height:closeSize}
      const x = r.x + h * 1.25, max = r.width - h * 2.35
      const fitted = fitEllipsis(ctx, task.title, bodyFont(26), max, .94)
      ctx.save(); ctx.beginPath(); ctx.rect(x, r.y + 3, max, r.height - 6); ctx.clip()
      draw(ctx, fitted.text, fitted.font, x, centeredBaseline(ctx,fitted.font,r.y+r.height/2), task.done ? '#c27a9c' : INK)
      if (task.done) { ctx.strokeStyle = '#c27a9c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.lineCap = 'round'; ctx.moveTo(x, r.y + r.height / 2 + 1); ctx.lineTo(x + width(ctx, fitted.text, fitted.font), r.y + r.height / 2 + 1); ctx.stroke() }
      ctx.restore(); await s.sprite('close', close)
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
      const tw=h*.95, centerX=r.x+r.width-h*1.05
      await s.sprite(card.enabled ? 'toggleOn' : 'toggleOff', { x:centerX-tw/2,y:r.y+h/2-tw*62/240,width:tw,height:tw*62/120 })
    }
  }

  private async history(ctx: CanvasRenderingContext2D, s: Surface, m: ScreenModel): Promise<void> {
    await s.sprite('buttonClear', Layout.clear, SliceSpecs.pill)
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
    const mw = m.achievementTier === 'MAX' ? at.width * 1.2 : at.width * 1.6
    await s.sprite(assetForTier[m.achievementTier], { x: at.x + at.width / 2 - mw / 2, y: at.y + at.height / 2 - mw * tier.naturalHeight / tier.naturalWidth / 2, width: mw, height: mw * tier.naturalHeight / tier.naturalWidth })
    this.label(ctx, Layout.achievementLabel, m.achievementLabel, v.achievementsOn ? m.achievementState : 'desligadas')
  }

  private async notes(ctx: CanvasRenderingContext2D, m: ScreenModel): Promise<void> {
    const items = m.littleNotes.items, area = Layout.notesArea
    if (!items.length) {
      const empty = { x: area.x + (area.width - 48) / 2, y: area.y + 8, width: area.width - 23, height: 48 }
      rounded(ctx, empty, 8, '#fff9f8', '#e471a4', 1.8); centered(ctx, 'Deixe um bilhete', secondaryFont(18), empty, MUTED)
    }
    const fills = ['#ffc7dc', '#fff0a8', '#dccbff'], borders = ['#e96196', '#d8a52b', '#9273dc'], angles = [2.2, -1.1, .8]
    items.forEach((item, i) => {
      const card = { x: area.x + 11.5, y: area.y + 6 + i * 38, width: area.width - 23, height: 34 }
      ctx.save(); ctx.translate(card.x + card.width / 2, card.y + card.height / 2); ctx.rotate(angles[i % 3]! * Math.PI / 180); ctx.translate(-card.x - card.width / 2, -card.y - card.height / 2)
      const shadow=noteShadow(card.width,card.height); ctx.drawImage(shadow,Math.round(card.x)-6,Math.round(card.y)-6)
      rounded(ctx, card, 7, fills[i % 3]!, borders[i % 3], 1.5)
      ctx.fillStyle = 'rgba(255,255,255,.66)'; ctx.fillRect(card.x + card.width / 2 - 13, card.y - 4.5, 26, 9)
      ctx.save();ctx.beginPath();ctx.rect(card.x+card.width/2-13,card.y-4.5,26,9);ctx.clip()
      ctx.strokeStyle=borders[i%3]!;ctx.globalAlpha=110/255;ctx.lineWidth=1;ctx.lineCap='round';ctx.lineJoin='round'
      for(let x=card.x+card.width/2-13-9;x<card.x+card.width/2+13;x+=6){ctx.beginPath();ctx.moveTo(x,card.y-4.5);ctx.lineTo(x+9,card.y+4.5);ctx.stroke()}ctx.restore()
      // MainScene.littleNotes: texto em textX = x+9, largura w−18, centrado na largura e pelo centro visual (centerY+1).
      const noteFont = bodyFont(17), textX = card.x + 9, max = card.width - 18
      const shown = ellipsize(ctx, item.text, noteFont, max), drawX = textX + (max - width(ctx, shown, noteFont)) / 2
      ctx.save(); ctx.beginPath(); ctx.rect(textX, card.y + 3, max, card.height - 6); ctx.clip()
      draw(ctx, shown, noteFont, drawX, visualCenterBaseline(ctx, shown, noteFont, card.y + card.height / 2 + 1), INK); ctx.restore(); ctx.restore()
    })
    // LittleNotesModel.canAdd(): menos de três bilhetes e nenhum sendo criado.
    if (items.length < 3 && m.littleNotes.editingId !== '__new_note__') noteAddButton(ctx, Layout.noteAddRect(items.length))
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

  private label(ctx: CanvasRenderingContext2D, r: Rect, title: string, subtitle: string): void {
    // MainScene.label: cada metade é reduzida a 94% antes do TextPainter.centered.
    centered(ctx, title, bodyFont(25), scaled({ ...r, height: r.height / 2 }, .94), INK)
    centered(ctx, subtitle, secondaryFont(20), scaled({ ...r, y: r.y + r.height / 2, height: r.height / 2 }, .94), MUTED)
  }

  private async footer(ctx: CanvasRenderingContext2D, s: Surface, model: ScreenModel): Promise<void> {
    const r = Layout.playerPill, pillGradient=ctx.createLinearGradient(0,r.y,0,r.y+r.height);pillGradient.addColorStop(0,'#f6ebff');pillGradient.addColorStop(1,'#e2d0f8')
    rounded(ctx, r, r.height, pillGradient, '#7a3e9e', 2)
    ctx.save();rounded(ctx,{x:r.x+4,y:r.y+4,width:r.width-8,height:r.height-8},r.height-8,'rgba(0,0,0,0)','rgba(255,255,255,.57)',1.3);ctx.restore()
    for (const [id,rect] of [['playerPrevious',Layout.playerPrevious],['playerPause',Layout.playerPause],['playerNext',Layout.playerNext]] as const) {
      const img=await this.image(id);await s.sprite(id,fitInside(img,rect))
    }
    const fr=Layout.footerMessage, footerGradient=ctx.createLinearGradient(0,fr.y,0,fr.y+fr.height);footerGradient.addColorStop(0,'#fffdfb');footerGradient.addColorStop(1,'#ffecea')
    rounded(ctx,fr,fr.height,footerGradient,'#8e2a5c',2.4)
    const msg = (model.feedback.notice || model.footerMessage || 'Escreva uma nova tarefa...').replaceAll('✓','✔')
    const fitted = fit(ctx, msg, bodyFont(23), Layout.footerMessage.width - 60)
    ctx.save();ctx.beginPath();ctx.rect(fr.x+fr.height*.55,fr.y+3,fr.width-fr.height*1.1,fr.height-6);ctx.clip()
    draw(ctx, fitted.text, fitted.font, fr.x + fr.height * .55, fr.y + fr.height * .62, model.feedback.warning ? '#b02a4a' : INK);ctx.restore()
    if (model.newAchievement) {
      await s.sprite('buttonNew',Layout.newBadge)
      centered(ctx,'NOVA!',displayFont(25),scaled(Layout.newBadge,.9),'#8a3a10')
    }
    await s.sprite('heartDetail',Layout.footerHeart)
  }
}

