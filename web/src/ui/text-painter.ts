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

/** Fator de supersampling da cobertura (potência de 2: reduzido por médias 2×2 exatas). */
export const COVERAGE_SUPERSAMPLE = 16

type CoverageEntry = {
  readonly stroke: HTMLCanvasElement | OffscreenCanvas | null; readonly strokeAlpha: number
  readonly fill: HTMLCanvasElement | OffscreenCanvas; readonly dx: number; readonly dy: number
}
/** Camadas de cobertura já reduzidas; a mais antiga sai quando a tabela enche (memória, não aparência). */
const COVERAGE_CACHE_ENTRIES = 512
const coverageCache = new Map<string, CoverageEntry>()

type Glyphs = readonly { readonly text: string; readonly x: number }[]
type Layer2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

function context2d(canvas: HTMLCanvasElement | OffscreenCanvas): Layer2D | null {
  const g = canvas.getContext('2d') as Layer2D | null
  return g && typeof g.fillText === 'function' && typeof g.drawImage === 'function' && typeof g.transform === 'function' ? g : null
}

/**
 * Cobertura geométrica, como o Marlin do Java ao preencher/traçar a forma do texto. A máscara de
 * texto do Chromium (gama e contraste do DirectWrite) cobre ~13% mais área que o contorno exato.
 * Desenhada a 16× numa camada alinhada à grade de pixels do dispositivo, e reduzida por médias 2×2
 * (bilinear em ½ exato), a borda fica com cobertura linear e a baseline em 1/16 px, não inteira.
 * Devolve false quando não há canvas (testes em Node): draw segue no caminho direto.
 * A camada pronta fica em cache: a repintura só compõe imagens.
 */
function drawCoverage(ctx: CanvasRenderingContext2D, text: string, font: string, glyphs: Glyphs, baseline: number,
  fill: CanvasPaint, outline: string | undefined, outlineWidth: number): boolean {
  if (typeof ctx.getTransform !== 'function' || typeof ctx.drawImage !== 'function' || glyphs.length === 0) return false
  if (typeof OffscreenCanvas === 'undefined' && typeof document === 'undefined') return false
  const bounds = visualBounds(ctx, text, font)
  ctx.font = font
  if (!bounds) return true
  const t = ctx.getTransform(), margin = (outline && outlineWidth > 0 ? outlineWidth / 2 : 0) + 2
  const x0 = glyphs[0].x + bounds.x - margin, x1 = glyphs[0].x + bounds.x + bounds.width + margin
  const y0 = baseline + bounds.y - margin, y1 = baseline + bounds.y + bounds.height + margin
  const corners = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([px, py]) => [t.a * px + t.c * py + t.e, t.b * px + t.d * py + t.f])
  const left = Math.floor(Math.min(...corners.map(c => c[0]))) - 1, top = Math.floor(Math.min(...corners.map(c => c[1]))) - 1
  const width = Math.ceil(Math.max(...corners.map(c => c[0]))) + 1 - left, height = Math.ceil(Math.max(...corners.map(c => c[1]))) + 1 - top
  // A camada depende só do texto, das cores, da parte linear da transformação e da fração subpixel da
  // origem no dispositivo; a parte inteira apenas desloca a composição. Repinturas reaproveitam a camada.
  const ox = t.a * glyphs[0].x + t.c * baseline + t.e, oy = t.b * glyphs[0].x + t.d * baseline + t.f
  const baseX = Math.floor(ox), baseY = Math.floor(oy)
  const key = typeof fill === 'string'
    ? [text, font, fill, outline ?? '', outlineWidth, t.a, t.b, t.c, t.d, (ox - baseX).toFixed(4), (oy - baseY).toFixed(4)].join('|') : null
  let entry = key ? coverageCache.get(key) : undefined
  if (!entry) {
    const k = COVERAGE_SUPERSAMPLE
    const coverage = (paint: (g: Layer2D) => void): HTMLCanvasElement | OffscreenCanvas | null => {
      let canvas = layerCanvas(width * k, height * k)
      const g = context2d(canvas)
      if (!g) return null
      g.setTransform(k, 0, 0, k, -left * k, -top * k); g.transform(t.a, t.b, t.c, t.d, t.e, t.f)
      prepareTextContext(g as CanvasRenderingContext2D); g.font = font
      paint(g)
      for (let size = k; size > 1; size /= 2) {
        const half = layerCanvas(width * size / 2, height * size / 2), h = context2d(half)
        if (!h) return null
        h.imageSmoothingEnabled = true; h.imageSmoothingQuality = 'low'
        h.drawImage(canvas, 0, 0, width * size, height * size, 0, 0, width * size / 2, height * size / 2)
        canvas = half
      }
      return canvas
    }
    let stroke: HTMLCanvasElement | OffscreenCanvas | null = null, strokeAlpha = 1
    if (outline && outlineWidth > 0) {
      const { opaque, alpha } = splitAlpha(outline)
      stroke = coverage(g => { g.strokeStyle = opaque; g.lineWidth = outlineWidth; for (const glyph of glyphs) g.strokeText(glyph.text, glyph.x, baseline) })
      if (!stroke) return false
      strokeAlpha = alpha
    }
    const fillLayer = coverage(g => { g.fillStyle = fill; for (const glyph of glyphs) g.fillText(glyph.text, glyph.x, baseline) })
    if (!fillLayer) return false
    entry = { stroke, strokeAlpha, fill: fillLayer, dx: left - baseX, dy: top - baseY }
    if (key) {
      if (coverageCache.size >= COVERAGE_CACHE_ENTRIES) coverageCache.delete(coverageCache.keys().next().value as string)
      coverageCache.set(key, entry)
    }
  }
  const composite = (layer: HTMLCanvasElement | OffscreenCanvas, alpha: number) => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= alpha; ctx.drawImage(layer, baseX + entry.dx, baseY + entry.dy); ctx.restore()
  }
  if (entry.stroke) composite(entry.stroke, entry.strokeAlpha)
  composite(entry.fill, 1)
  return true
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
  if (drawCoverage(ctx, text, font, glyphs, baseline, fill, outline, outlineWidth)) return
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

/** Tamanho de referência em que os limites de cada glifo são medidos antes de escalar. */
const BOUNDS_REFERENCE_SIZE = 1000
const glyphExtents = new Map<string, { readonly left: number; readonly right: number; readonly ascent: number; readonly descent: number }>()

/**
 * Tinta real do glifo desenhado no tamanho de referência, com a borda estimada em subpixel pela
 * cobertura da coluna/linha extrema. actualBoundingBox* do Chromium no Windows é a caixa dos pontos
 * de controle do contorno (mais larga nas curvas, ~0,33 px a 27,9 px no "L" da Cloud Soft Bold);
 * o Java mede o contorno justo. Sem canvas (testes em Node), devolve null.
 */
function inkExtents(reference: string, glyph: string, box: TextMetrics) {
  const pad = 4, originX = pad + Math.ceil(box.actualBoundingBoxLeft), originY = pad + Math.ceil(box.actualBoundingBoxAscent)
  const width = originX + Math.ceil(box.actualBoundingBoxRight) + pad, height = originY + Math.ceil(box.actualBoundingBoxDescent) + pad
  if (width <= 2 * pad || height <= 2 * pad) return null
  let canvas: HTMLCanvasElement | OffscreenCanvas
  try { canvas = layerCanvas(width, height) } catch { return null }
  const g = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
  if (!g || typeof g.getImageData !== 'function') return null
  g.font = reference; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'
  g.fillText(glyph, originX, originY)
  const alpha = g.getImageData(0, 0, width, height).data
  const columns = new Uint8Array(width), rows = new Uint8Array(height)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const a = alpha[(y * width + x) * 4 + 3]
    if (a > columns[x]) columns[x] = a
    if (a > rows[y]) rows[y] = a
  }
  const first = (v: Uint8Array) => v.findIndex(a => a > 0), last = (v: Uint8Array) => v.length - 1 - [...v].reverse().findIndex(a => a > 0)
  const x0 = first(columns), y0 = first(rows)
  if (x0 < 0 || y0 < 0) return null
  const x1 = last(columns), y1 = last(rows)
  // Borda dentro do pixel extremo: a fração coberta indica quanto do pixel está dentro do contorno.
  const left = x0 + 1 - columns[x0] / 255, right = x1 + columns[x1] / 255
  const top = y0 + 1 - rows[y0] / 255, bottom = y1 + rows[y1] / 255
  return { left: originX - left, right: right - originX, ascent: originY - top, descent: bottom - originY }
}

/**
 * Limites do contorno de um glifo por unidade de tamanho, medidos em 1000 px (erro ~0,001 do tamanho,
 * próximo da precisão 26.6 que o Java usa em GlyphVector.getVisualBounds) e escalados.
 */
function extentsOf(ctx: CanvasRenderingContext2D, font: string, glyph: string) {
  const reference = withFontSize(font, BOUNDS_REFERENCE_SIZE), key = `${reference}|${glyph}`
  const cached = glyphExtents.get(key)
  if (cached) return cached
  ctx.font = reference
  const m = ctx.measureText(glyph)
  const ink = inkExtents(reference, glyph, m) ?? { left: m.actualBoundingBoxLeft, right: m.actualBoundingBoxRight,
    ascent: m.actualBoundingBoxAscent, descent: m.actualBoundingBoxDescent }
  const extents = { left: ink.left / BOUNDS_REFERENCE_SIZE, right: ink.right / BOUNDS_REFERENCE_SIZE,
    ascent: ink.ascent / BOUNDS_REFERENCE_SIZE, descent: ink.descent / BOUNDS_REFERENCE_SIZE }
  glyphExtents.set(key, extents)
  return extents
}

/**
 * GlyphVector.getVisualBounds em coordenadas lógicas: glifos nas posições arredondadas em pixels do
 * dispositivo (advances) e limites do contorno exato, escalados do tamanho de referência.
 */
export function visualBounds(ctx: CanvasRenderingContext2D, text: string, font: string): TextBounds | null {
  const steps = advances(ctx, text, font)
  const scale = deviceScale(ctx)
  // freetypeScaler.c do JDK: o tamanho em dispositivo vai para 26.6 truncado (FloatToF26Dot6) e o
  // contorno fica em 26.6, isto é, bordas em múltiplos de 1/64 px de dispositivo.
  const size = Math.floor(fontSize(font) * scale * 64) / (64 * scale)
  const q = (v: number) => Math.round(v * scale * 64) / (64 * scale)
  let x = 0, index = 0, left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
  for (const glyph of text) {
    const e = extentsOf(ctx, font, glyph)
    const l = x - q(e.left * size), r = x + q(e.right * size)
    if (r > l) { left = Math.min(left, l); right = Math.max(right, r) }
    if (e.ascent + e.descent > 0) { top = Math.min(top, -q(e.ascent * size)); bottom = Math.max(bottom, q(e.descent * size)) }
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
