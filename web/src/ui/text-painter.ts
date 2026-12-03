import { bodyFont, displayFont } from './fonts'

export interface FittedText { readonly text: string; readonly font: string; readonly scale: number; readonly truncated: boolean }
export interface TextBounds { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
export type CanvasPaint = string | CanvasGradient | CanvasPattern
type KerningContext = CanvasRenderingContext2D & { fontKerning?: string }

const FONT_SIZE = /^(\d+\s+)?(\d+(?:\.\d+)?(?:e[+-]?\d+)?)px/
/** Java FontDesignMetrics.getAscent/getDescent: (int)(0.95f + métrica em ponto flutuante). */
const JAVA_METRIC_ROUNDING_UP = 0.95

export function prepareTextContext(ctx: CanvasRenderingContext2D): void {
  ;(ctx as KerningContext).fontKerning = 'none'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
}

export function fontSize(font: string): number {
  const match = FONT_SIZE.exec(font)
  return match?.[2] ? Number(match[2]) : 16
}

export function withFontSize(font: string, size: number): string {
  return font.replace(FONT_SIZE, (_all, weight: string | undefined) => `${weight ?? ''}${size}px`)
}

/**
 * Escala do dispositivo S embutida no FontRenderContext do Java (g.scale(S,S) de Surface.logical()).
 * Na web é o módulo do eixo x da transformação atual (escala lógica × DPR, com ou sem rotação).
 */
export function deviceScale(ctx: CanvasRenderingContext2D): number {
  const transform = typeof ctx.getTransform === 'function' ? ctx.getTransform() : undefined
  const scale = transform ? Math.hypot(transform.a, transform.b) : 1
  return Number.isFinite(scale) && scale > 0 ? scale : 1
}

/**
 * Avanço de cada glifo como no Java2D com métricas fracionárias desligadas: mede com a fonte em
 * tamanho × S, arredonda em pixels do dispositivo e volta ao espaço lógico (round(avanço·S)/S).
 * Kerning e ligaturas ficam desligados porque cada code point é medido sozinho.
 */
export function advances(ctx: CanvasRenderingContext2D, text: string, font: string): number[] {
  prepareTextContext(ctx)
  const s = deviceScale(ctx)
  ctx.font = withFontSize(font, fontSize(font) * s)
  const result = [...text].map(glyph => Math.round(ctx.measureText(glyph).width) / s)
  ctx.font = font
  return result
}

export function width(ctx: CanvasRenderingContext2D, text: string, font: string): number {
  return advances(ctx, text, font).reduce((total, advance) => total + advance, 0)
}

/** TextPainter.fit: reduz a fonte proporcionalmente usando a largura arredondada. */
export function fit(ctx: CanvasRenderingContext2D, text: string, font: string, maxWidth: number): FittedText {
  const original = width(ctx, text, font)
  const scale = original > maxWidth && original > 0 ? maxWidth / original : 1
  return { text, font: scale === 1 ? font : withFontSize(font, fontSize(font) * scale), scale, truncated: false }
}

export function ellipsize(ctx: CanvasRenderingContext2D, text: string, font: string, maxWidth: number): string {
  if (width(ctx, text, font) <= maxWidth) return text
  const suffix = '…'
  const glyphs = [...text]
  let low = 0, high = glyphs.length
  while (low < high) {
    const mid = Math.ceil((low + high) / 2)
    const prefix = glyphs.slice(0, mid).join('').replace(/\s+$/u, '')
    if (width(ctx, prefix + suffix, font) <= maxWidth) low = mid
    else high = mid - 1
  }
  const prefix = glyphs.slice(0, low).join('').replace(/\s+$/u, '')
  return low === 0 ? suffix : prefix + suffix
}

export function fitEllipsis(ctx: CanvasRenderingContext2D, text: string, font: string, maxWidth: number, minScale: number): FittedText {
  const originalSize = fontSize(font)
  const fitted = fit(ctx, text, font, maxWidth)
  const fittedFont = fitted.scale < minScale ? withFontSize(font, originalSize * minScale) : fitted.font
  const shown = ellipsize(ctx, text, fittedFont, maxWidth)
  return { text: shown, font: fittedFont, scale: fontSize(fittedFont) / originalSize, truncated: shown !== text }
}

/** rgba(r,g,b,a) com a < 1 → cor opaca e alfa separados; qualquer outra cor fica como está. */
export function splitAlpha(color: string): { readonly opaque: string; readonly alpha: number } {
  const match = /^rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)$/.exec(color)
  const alpha = match ? Number(match[4]) : 1
  return match && alpha < 1 ? { opaque: `rgb(${match[1]},${match[2]},${match[3]})`, alpha } : { opaque: color, alpha: 1 }
}

function layerCanvas(width: number, height: number): HTMLCanvasElement | OffscreenCanvas {
  return typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(width, height)
    : Object.assign(document.createElement('canvas'), { width, height })
}

/**
 * Duas passadas globais, como TextPainter.draw: todos os contornos e depois todos os preenchimentos.
 * O Java traça o contorno de uma única forma com todos os glifos; com contorno semitransparente os
 * traços vizinhos sobrepostos não podem somar alfa. Por isso o contorno vai opaco para uma camada,
 * composta uma única vez com o alfa da cor.
 */
export function draw(ctx: CanvasRenderingContext2D, text: string, font: string, x: number, baseline: number,
  fill: CanvasPaint, outline?: string, outlineWidth = 0): void {
  const steps = advances(ctx, text, font)
  prepareTextContext(ctx); ctx.font = font
  const glyphs: { readonly text: string; readonly x: number }[] = []
  let advance = x, index = 0
  for (const glyph of text) {
    glyphs.push({ text: glyph, x: advance })
    advance += steps[index++] ?? 0
  }
  if (outline && outlineWidth > 0) {
    const { opaque, alpha } = splitAlpha(outline)
    if (alpha < 1) {
      const layer = layerCanvas(ctx.canvas.width, ctx.canvas.height)
      const l = layer.getContext('2d') as CanvasRenderingContext2D
      l.setTransform(ctx.getTransform()); prepareTextContext(l); l.font = font
      l.strokeStyle = opaque; l.lineWidth = outlineWidth
      for (const glyph of glyphs) l.strokeText(glyph.text, glyph.x, baseline)
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= alpha; ctx.drawImage(layer, 0, 0); ctx.restore()
    } else {
      ctx.strokeStyle = outline; ctx.lineWidth = outlineWidth
      for (const glyph of glyphs) ctx.strokeText(glyph.text, glyph.x, baseline)
    }
  }
  ctx.fillStyle = fill
  for (const glyph of glyphs) ctx.fillText(glyph.text, glyph.x, baseline)
}

/**
 * Métricas verticais da Cloud Soft Bold (head.unitsPerEm e hhea do OTF copiado, sem alterações).
 * Conferidas contra a sonda Java em 1604 combinações tamanho/escala (fixtures/java/text-metrics.json).
 */
const CLOUD_SOFT_VERTICAL = { unitsPerEm: 1000, ascender: 920, descender: 410 } as const
const f32 = Math.fround

/**
 * FontMetrics.getAscent/getDescent do Java com FreeType: tamanho do dispositivo (tamanho×S) em 26.6,
 * y_scale = FT_DivFix(tamanho26.6, unitsPerEm), métrica = unidades·y_scale/2^16/64, volta a /S e
 * (int)(0,95f + métrica).
 */
export function javaFontMetrics(ctx: CanvasRenderingContext2D, font: string): { ascent: number; descent: number } {
  const s = deviceScale(ctx)
  const size26 = Math.trunc(f32(f32(fontSize(font)) * s) * 64)
  const yScale = Math.floor((size26 * 65536 + CLOUD_SOFT_VERTICAL.unitsPerEm / 2) / CLOUD_SOFT_VERTICAL.unitsPerEm)
  const metric = (units: number) => Math.trunc(f32(f32(JAVA_METRIC_ROUNDING_UP) + f32(units * yScale / 65536 / 64 / s)))
  return { ascent: metric(CLOUD_SOFT_VERTICAL.ascender), descent: metric(CLOUD_SOFT_VERTICAL.descender) }
}

/** TextPainter.centerBaseline. */
export function centerBaseline(ctx: CanvasRenderingContext2D, font: string, centerY: number): number {
  const m = javaFontMetrics(ctx, font)
  return centerY + (m.ascent - m.descent) / 2
}

/**
 * GlyphVector.getVisualBounds em coordenadas lógicas, com os glifos nas posições arredondadas.
 * Como no FontRenderContext escalado do Java, os limites são medidos com a fonte em tamanho×S e
 * divididos por S (contra a sonda Java em S=1,374: erro do centro vertical médio 0,21 px, máx. 0,59).
 */
export function visualBounds(ctx: CanvasRenderingContext2D, text: string, font: string): TextBounds | null {
  const steps = advances(ctx, text, font)
  const s = deviceScale(ctx)
  ctx.font = withFontSize(font, fontSize(font) * s)
  let x = 0, index = 0, left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
  for (const glyph of text) {
    const m = ctx.measureText(glyph)
    const l = x - m.actualBoundingBoxLeft / s, r = x + m.actualBoundingBoxRight / s
    if (r > l) { left = Math.min(left, l); right = Math.max(right, r) }
    if (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > 0) {
      top = Math.min(top, -m.actualBoundingBoxAscent / s); bottom = Math.max(bottom, m.actualBoundingBoxDescent / s)
    }
    x += steps[index++] ?? 0
  }
  ctx.font = font
  return Number.isFinite(left) && Number.isFinite(top) ? { x: left, y: top, width: right - left, height: bottom - top } : null
}

/** TextPainter.visualCenterBaseline. */
export function visualCenterBaseline(ctx: CanvasRenderingContext2D, text: string, font: string, centerY: number): number {
  const visual = text ? visualBounds(ctx, text, font) : null
  return visual ? centerY - (visual.y + visual.height / 2) : centerBaseline(ctx, font, centerY)
}

/** TextPainter.centered: ajuste a 94% da caixa, centro horizontal e baseline pelas FontMetrics. */
export function centered(ctx: CanvasRenderingContext2D, text: string, font: string,
  box: { x: number; y: number; width: number; height: number }, fill: CanvasPaint, outline?: string, outlineWidth = 0): void {
  if (!text) return
  const fitted = fit(ctx, text, font, box.width * 0.94)
  const w = width(ctx, text, fitted.font)
  draw(ctx, text, fitted.font, box.x + box.width / 2 - w / 2, centerBaseline(ctx, fitted.font, box.y + box.height / 2),
    fill, outline, outlineWidth)
}

/** TextPainter.left: alinhado à esquerda com o centro vertical em centerY. */
export function left(ctx: CanvasRenderingContext2D, text: string, font: string, x: number, centerY: number, fill: CanvasPaint): void {
  if (!text) return
  draw(ctx, text, font, x, centerBaseline(ctx, font, centerY), fill)
}

export function right(ctx: CanvasRenderingContext2D, text: string, font: string, rightX: number, baseline: number,
  fill: CanvasPaint, outline?: string, outlineWidth = 0): void {
  draw(ctx, text, font, rightX - width(ctx, text, font), baseline, fill, outline, outlineWidth)
}

export function body(size: number) { return bodyFont(size) }
export function display(size: number) { return displayFont(size) }
