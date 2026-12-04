import { mkdir, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createServer } from 'vite'
import * as playwright from 'playwright'
import { decodePng, encodePng, pngChunks } from './png.mjs'
import { buildRegions, inkColorFor, Layout, textRegionFor } from './regions.mjs'
import { BASE_REGIONS, bandStats, clusters, HIGH, JOIN, outsideStats } from './residual.mjs'

/*
 * Medição visual da Etapa 4 (somente informativa: nada reprova, nenhum limite definido aqui).
 * O navegador só pinta, captura e mede measureText; toda comparação de pixels é feita em Node
 * sobre os bytes PNG decodificados sem gerenciamento de cor.
 */
const root = process.cwd()
// BROWSER=firefox ou webkit mede os outros motores (use VISUAL_OUT: o relatório do repositório é o do Chromium).
const engineName = process.env.BROWSER ?? 'chromium'
if (engineName !== 'chromium' && !process.env.VISUAL_OUT) throw new Error('defina VISUAL_OUT para medir fora do Chromium')
const ids = ['tasks-notes-max', 'observers-notes-max', 'history-notes-max', 'tasks-six', 'observers-one-off', 'notes-partial']
const sizes = [{ width: 1397, height: 742 }, { width: 1920, height: 1080 }]
const baseReportDir = path.join(root, 'tests/visual/reports/etapa4')
// VISUAL_OUT permite medir um experimento sem sobrescrever o relatório.
const reportDir = process.env.VISUAL_OUT ? path.resolve(process.env.VISUAL_OUT) : baseReportDir
// "Antes" desta rodada: capturas do commit df78f5e, guardadas em pre-path2d/.
const beforeDir = path.resolve(baseReportDir, process.env.VISUAL_BEFORE ?? 'pre-path2d')
// VISUAL_REFS e VISUAL_SIDECARS: comparar com outra renderização Java (por exemplo, a dos textos trocados na web).
const referenceDir = path.resolve(root, process.env.VISUAL_REFS ?? 'tests/references/java/stage4')
const sidecarDir = path.resolve(root, process.env.VISUAL_SIDECARS ?? 'tests/fixtures/java/screens')
const assetsDir = path.join(root, 'public/assets')
const probe = JSON.parse(await readFile(path.join(root, 'tests/fixtures/java/text-metrics.json'), 'utf8'))
const assetPaths = Object.fromEntries([...(await readFile(path.join(root, 'src/ui/assets.ts'), 'utf8')).matchAll(/(\w+): '([^']+\.png)'/g)].map(m => [m[1], m[2]]))
const dims = Object.fromEntries(await Promise.all(Object.entries(assetPaths).map(async ([id, p]) => { const b = await readFile(path.join(assetsDir, p)); return [id, [b.readUInt32BE(16), b.readUInt32BE(20)]] })))
const javaText = (text, size) => {
  const hit = probe.strings.find(s => s.scale === 1 && s.rotation === 0 && s.text === text && Math.abs(s.size - size) < 1e-3)
  if (hit) return { width: hit.stringBoundsWidth, visual: hit.visual }
  throw new Error(`Texto ausente da sonda Java: ${text} @ ${size}`)
}
await mkdir(reportDir, { recursive: true })

const delta = (a, b, p) => Math.max(Math.abs(a[p] - b[p]), Math.abs(a[p + 1] - b[p + 1]), Math.abs(a[p + 2] - b[p + 2]))
const quantile = (sorted, q) => sorted.length ? sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * q) - 1))] : 0
const stats = (values) => { const s = [...values].sort((a, b) => a - b); return { count: s.length, mean: s.reduce((a, b) => a + b, 0) / (s.length || 1), median: quantile(s, 0.5), p95: quantile(s, 0.95), max: s.at(-1) ?? 0, min: s[0] ?? 0 } }

function geometry(w, h) {
  const scale = Math.min(w / 1397, h / 742), fw = Math.round(1397 * scale), fh = Math.round(742 * scale)
  return { scale, ox: Math.trunc((w - fw) / 2), oy: Math.trunc((h - fh) / 2) }
}
function deviceRect(r, g, w, h) {
  const x0 = Math.max(0, Math.floor(g.ox + r.x * g.scale)), y0 = Math.max(0, Math.floor(g.oy + r.y * g.scale))
  const x1 = Math.min(w, Math.ceil(g.ox + (r.x + r.width) * g.scale)), y1 = Math.min(h, Math.ceil(g.oy + (r.y + r.height) * g.scale))
  return { x: x0, y: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0) }
}

/** Atribui cada pixel à primeira região (em ordem de prioridade) que o contém. */
function ownership(regions, w, h) {
  const owner = new Int16Array(w * h).fill(-1)
  regions.forEach((region, index) => {
    const r = region.rect
    for (let y = r.y; y < r.y + r.height; y++) for (let x = r.x; x < r.x + r.width; x++) if (owner[y * w + x] < 0) owner[y * w + x] = index
  })
  return owner
}

function regionStats(java, web, owner, index, rect, w) {
  let n = 0, strict = 0, over16 = 0, over48 = 0, max = 0
  const hist = new Uint32Array(256)
  for (let y = rect.y; y < rect.y + rect.height; y++) for (let x = rect.x; x < rect.x + rect.width; x++) {
    const i = y * w + x
    if (owner[i] !== index) continue
    const d = delta(java, web, i * 4)
    n++; hist[d]++; if (d) strict++; if (d > 16) over16++; if (d > 48) over48++; if (d > max) max = d
  }
  let sum = 0, cumulative = 0, p95 = 0
  for (let d = 0; d < 256; d++) sum += d * hist[d]
  for (let d = 0; d < 256; d++) { cumulative += hist[d]; if (cumulative >= Math.ceil(n * 0.95)) { p95 = d; break } }
  return { pixels: n, oneLevelPixels: hist[1], oneLevelPercent: n ? 100 * hist[1] / n : 0, meanWithoutOneLevel: n ? (sum - hist[1]) / n : 0, meanChannelError: n ? sum / n : 0, p95ChannelError: p95, maxChannelDelta: max, pixelsOver16Percent: n ? 100 * over16 / n : 0, pixelsOver48Percent: n ? 100 * over48 / n : 0, differentPercent: n ? 100 * strict / n : 0 }
}

function totalStats(java, web, w, h) {
  const owner = new Int16Array(w * h)
  return regionStats(java, web, owner, 0, { x: 0, y: 0, width: w, height: h }, w)
}

/** Caixa de tinta: pixels a até 60 por canal da cor do texto, na janela da região (sem pixels de outros textos). */
function inkBox(data, owner, textOwners, selfIndex, window, rgb, w) {
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
  for (let y = window.y; y < window.y + window.height; y++) for (let x = window.x; x < window.x + window.width; x++) {
    const i = y * w + x, o = owner[i]
    if (o !== selfIndex && textOwners.has(o)) continue
    const p = i * 4
    if (Math.max(Math.abs(data[p] - rgb[0]), Math.abs(data[p + 1] - rgb[1]), Math.abs(data[p + 2] - rgb[2])) <= 60) {
      if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; if (y > bottom) bottom = y
    }
  }
  return Number.isFinite(left) ? { left, right, top, bottom, width: right - left + 1, height: bottom - top + 1 } : { left: null, right: null, top: null, bottom: null, width: null, height: null }
}

/** Menor erro médio ao deslocar a captura web por (dx, dy) em pixels do dispositivo. */
function bestShift(java, web, owner, index, rect, w, h, radius = 4) {
  let best = { dx: 0, dy: 0, mean: Infinity }, base = 0
  for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
    let sum = 0, n = 0
    for (let y = rect.y; y < rect.y + rect.height; y++) for (let x = rect.x; x < rect.x + rect.width; x++) {
      const i = y * w + x
      if (owner[i] !== index) continue
      const sx = Math.min(w - 1, Math.max(0, x + dx)), sy = Math.min(h - 1, Math.max(0, y + dy))
      const p = i * 4, q = (sy * w + sx) * 4
      sum += Math.max(Math.abs(java[p] - web[q]), Math.abs(java[p + 1] - web[q + 1]), Math.abs(java[p + 2] - web[q + 2])); n++
    }
    const mean = n ? sum / n : 0
    if (dx === 0 && dy === 0) base = mean
    if (mean < best.mean - 1e-9) best = { dx, dy, mean }
  }
  return { base, ...best }
}

/** Contagem e centróide dos pixels próximos de cada cor (preenchimento/contorno) dentro da região. */
function colorProfile(data, owner, index, rect, w, colors) {
  return Object.fromEntries(Object.entries(colors).map(([name, rgb]) => {
    let n = 0, sx = 0, sy = 0
    for (let y = rect.y; y < rect.y + rect.height; y++) for (let x = rect.x; x < rect.x + rect.width; x++) {
      const i = y * w + x
      if (owner[i] !== index) continue
      const p = i * 4
      if (Math.max(Math.abs(data[p] - rgb[0]), Math.abs(data[p + 1] - rgb[1]), Math.abs(data[p + 2] - rgb[2])) <= 24) { n++; sx += x; sy += y }
    }
    return [name, { pixels: n, centroidX: n ? sx / n : null, centroidY: n ? sy / n : null }]
  }))
}

function diffImage(java, web, w, h) {
  const out = new Uint8Array(w * h * 4)
  for (let p = 0; p < out.length; p += 4) {
    out[p] = Math.min(255, Math.abs(java[p] - web[p]) * 4); out[p + 1] = Math.min(255, Math.abs(java[p + 1] - web[p + 1]) * 4)
    out[p + 2] = Math.min(255, Math.abs(java[p + 2] - web[p + 2]) * 4); out[p + 3] = 255
  }
  return out
}

/** Recorte ampliado 3× (vizinho mais próximo) de Java | Web | diff, separados por 6 px brancos. */
function triptych(images, w, rect, zoom = 3) {
  const cw = rect.width * zoom, ch = rect.height * zoom, gap = 6, ow = cw * images.length + gap * (images.length - 1)
  const out = new Uint8Array(ow * ch * 4).fill(255)
  images.forEach((img, k) => {
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const sp = ((rect.y + Math.floor(y / zoom)) * w + rect.x + Math.floor(x / zoom)) * 4, dp = (y * ow + k * (cw + gap) + x) * 4
      out[dp] = img[sp]; out[dp + 1] = img[sp + 1]; out[dp + 2] = img[sp + 2]; out[dp + 3] = 255
    }
  })
  return encodePng(ow, ch, out)
}

const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), server: { host: '127.0.0.1', port: 4188, strictPort: true } })
let browser
try {
  await server.listen()
  browser = await playwright[engineName].launch({ headless: true })
  const context = await browser.newContext({ viewport: sizes[0], deviceScaleFactor: 1 })
  const page = await context.newPage()
  const version = browser.version()
  // Aquecimento descartado: a primeira pintura da sessão diferia das seguintes nas bordas semitransparentes.
  await page.goto(`http://127.0.0.1:4188/?state=${ids[0]}`)
  await page.waitForFunction(state => document.querySelector('main')?.dataset.visualState === state && document.querySelector('canvas')?.dataset.ready === 'true', ids[0])
  await page.locator('canvas').screenshot({ animations: 'disabled' })
  const regionRows = [], totals = [], inkRows = [], shiftRows = [], colorRows = [], crops = [], captures = new Map()
  const residualRows = [], dashRows = []

  for (const id of ids) {
    const model = JSON.parse(await readFile(path.join(root, `tests/fixtures/java/screens/${id}.json`), 'utf8'))
    const sidecar = JSON.parse(await readFile(path.join(sidecarDir, `${id}.texts.json`), 'utf8'))
    for (const size of sizes) {
      await page.setViewportSize(size)
      await page.goto(`http://127.0.0.1:4188/?state=${id}`)
      await page.waitForFunction(state => document.querySelector('main')?.dataset.visualState === state && document.querySelector('canvas')?.dataset.ready === 'true', id)
      const png = await page.locator('canvas').screenshot({ animations: 'disabled' })
      const key = `${id}-${size.width}x${size.height}`, viewport = `${size.width}x${size.height}`
      await writeFile(path.join(reportDir, `${key}-web.png`), png)
      const javaPng = await readFile(path.join(referenceDir, `${key}.png`))
      const java = decodePng(javaPng), web = decodePng(png), before = decodePng(await readFile(path.join(beforeDir, `${key}-web.png`)))
      const w = java.width, h = java.height
      if (web.width !== w || web.height !== h) throw new Error(`dimensões diferentes em ${key}`)
      captures.set(key, { java: java.data, web: web.data, before: before.data, w, h, chunks: { java: pngChunks(javaPng), web: pngChunks(png) } })
      const g = geometry(w, h)
      const regions = buildRegions(model, dims, javaText).map(([name, category, logical]) => ({ name, category, logical, rect: deviceRect(logical, g, w, h) }))
      const owner = ownership(regions, w, h)
      const textOwners = new Set(regions.flatMap((r, i) => r.category === 'com texto' ? [i] : []))
      regions.forEach((region, index) => {
        const after = regionStats(java.data, web.data, owner, index, region.rect, w)
        const was = regionStats(java.data, before.data, owner, index, region.rect, w)
        regionRows.push({ state: id, viewport, name: region.name, category: region.category, rect: region.rect, ...after, beforeMeanChannelError: was.meanChannelError, beforeP95ChannelError: was.p95ChannelError })
        if (region.category === 'com texto') shiftRows.push({ state: id, viewport, name: region.name, ...bestShift(java.data, web.data, owner, index, region.rect, w, h) })
      })
      totals.push({ state: id, viewport, after: totalStats(java.data, web.data, w, h), before: totalStats(java.data, before.data, w, h) })
      // Resíduo: o que nenhuma região cobre, e os agrupamentos de alto erro que sobram ali ou só nas bases.
      const isBase = regions.map(r => BASE_REGIONS.has(r.name))
      residualRows.push({ state: id, viewport, outside: outsideStats(java.data, web.data, owner, w, h), outsideBefore: outsideStats(java.data, before.data, owner, w, h),
        outsideClusters: clusters(java.data, web.data, w, h, i => owner[i] < 0),
        baseClusters: clusters(java.data, web.data, w, h, i => owner[i] >= 0 && isBase[owner[i]], i => regions[owner[i]].name) })
      if (model.mode === 'TASKS') for (let i = model.tasks.length; i < 6; i++) {
        const r = Layout.row(i), inner = { x: r.x + 8, y: r.y + 7, width: r.width - 16, height: r.height - 14 }
        dashRows.push({ state: id, viewport, element: 'espaço livre', slot: i + 1, ...bandStats(java.data, before.data, web.data, w, h, g, inner, inner.height / 2) })
      }
      const sp = Layout.summaryPanel
      dashRows.push({ state: id, viewport, element: 'painel Resumo', slot: 0, ...bandStats(java.data, before.data, web.data, w, h, g, { x: sp.x + 13, y: sp.y + 13, width: sp.width - 26, height: sp.height - 26 }, 11) })
      for (const metric of sidecar) {
        const regionName = textRegionFor(metric.region), index = regions.findIndex(r => r.name === regionName)
        if (index < 0) { inkRows.push({ state: id, viewport, region: metric.region, text: metric.text, missing: true }); continue }
        const lr = regions[index].logical, window = deviceRect({ x: lr.x - 3, y: lr.y - 3, width: lr.width + 6, height: lr.height + 6 }, g, w, h)
        const rgb = inkColorFor(metric.region, model)
        inkRows.push({ state: id, viewport, region: metric.region, text: metric.text, catalogRegion: regionName,
          java: inkBox(java.data, owner, textOwners, index, window, rgb, w), web: inkBox(web.data, owner, textOwners, index, window, rgb, w), before: inkBox(before.data, owner, textOwners, index, window, rgb, w) })
      }
      for (const [name, colors] of [['summary-ribbon-title', { fill: [0x5a, 0x2d, 0x8e], outline: [255, 255, 255] }], ['main-ribbon-title', { fill: [0xb8, 0x20, 0x5f], outline: [255, 255, 255] }], ['history-clear-label', { fill: [0xf0, 0x44, 0x7d], outline: [255, 255, 255] }]]) {
        const index = regions.findIndex(r => r.name === name)
        if (index >= 0) colorRows.push({ state: id, viewport, name, java: colorProfile(java.data, owner, index, regions[index].rect, w, colors), web: colorProfile(web.data, owner, index, regions[index].rect, w, colors), before: colorProfile(before.data, owner, index, regions[index].rect, w, colors) })
      }
      const diff = diffImage(java.data, web.data, w, h)
      await writeFile(path.join(reportDir, `${key}-diff.png`), encodePng(w, h, diff))
      // Quadro inteiro em tamanho real: Java | Web | diff (|Δ| × 4 por canal), separados por 6 px brancos.
      await mkdir(path.join(reportDir, 'composites'), { recursive: true })
      await writeFile(path.join(reportDir, 'composites', `${key}-java-web-diff.png`), triptych([java.data, web.data, diff], w, { x: 0, y: 0, width: w, height: h }, 1))
      captures.get(key).regions = regions
    }
  }

  // Rajada de pedidos de pintura no app real: cinco eventos de resize por quadro, em 20 quadros seguidos.
  // Conta as pinturas iniciadas (fillRect do quadro inteiro) e compara o quadro final com a captura limpa.
  const burstCheck = await (async () => {
    const key = 'tasks-six-1397x742', cap = captures.get(key)
    await page.setViewportSize(sizes[0])
    await page.goto('http://127.0.0.1:4188/?state=tasks-six')
    await page.waitForFunction(state => document.querySelector('main')?.dataset.visualState === state && document.querySelector('canvas')?.dataset.ready === 'true', 'tasks-six')
    await page.evaluate(() => {
      window.__paints = 0; window.__maxActive = 0
      const original = CanvasRenderingContext2D.prototype.fillRect
      CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) {
        if (x === 0 && y === 0 && w === this.canvas.width && h === this.canvas.height && this.canvas.isConnected) window.__paints++
        return original.call(this, x, y, w, h)
      }
    })
    const requests = await page.evaluate(async () => {
      let n = 0
      for (let frame = 0; frame < 20; frame++) {
        await new Promise(resolve => requestAnimationFrame(resolve))
        for (let k = 0; k < 5; k++) { window.dispatchEvent(new Event('resize')); n++ }
      }
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return n
    })
    await page.waitForFunction(() => document.querySelector('canvas')?.dataset.ready === 'true')
    const final = decodePng(await page.locator('canvas').screenshot({ animations: 'disabled' })).data
    let differentBytes = 0
    for (let i = 0; i < final.length; i++) if (final[i] !== cap.web[i]) differentBytes++
    return { state: key, requests, frames: 20, paints: await page.evaluate(() => window.__paints), differentBytes }
  })()

  // Larguras: regra nova (avanço arredondado em S) e regra anterior (arredondado em S=1) contra a sonda Java.
  const widthRows = await page.evaluate(async (strings) => {
    await document.fonts.ready
    const layer = (w, h) => typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h })
    const c = document.createElement('canvas').getContext('2d'); c.fontKerning = 'none'
    const adv = (glyph, size) => { c.font = `700 ${size}px "Cloud Soft Bold"`; return c.measureText(glyph).width }
    // Mesmo método de text-painter.ts (inkExtents): glifo em 1000 px, borda pela cobertura do pixel extremo.
    const inkCache = new Map()
    const inkOf = (glyph, m) => {
      if (inkCache.has(glyph)) return inkCache.get(glyph)
      const pad = 4, ox = pad + Math.ceil(m.left), oy = pad + Math.ceil(m.ascent)
      const w = ox + Math.ceil(m.right) + pad, h = oy + Math.ceil(m.descent) + pad
      let result = { left: 0, right: 0, ascent: 0, descent: 0 }
      if (w > 2 * pad && h > 2 * pad) {
        const g = layer(w, h).getContext('2d', { willReadFrequently: true })
        g.font = '700 1000px "Cloud Soft Bold"'; g.fillStyle = '#000'; g.fillText(glyph, ox, oy)
        const a = g.getImageData(0, 0, w, h).data, cols = new Uint8Array(w), rows = new Uint8Array(h)
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = a[(y * w + x) * 4 + 3]; if (v > cols[x]) cols[x] = v; if (v > rows[y]) rows[y] = v }
        const first = v => v.findIndex(q => q > 0), last = v => v.length - 1 - [...v].reverse().findIndex(q => q > 0)
        const x0 = first(cols), y0 = first(rows)
        if (x0 >= 0) { const x1 = last(cols), y1 = last(rows)
          result = { left: ox - (x0 + 1 - cols[x0] / 255), right: x1 + cols[x1] / 255 - ox, ascent: oy - (y0 + 1 - rows[y0] / 255), descent: y1 + rows[y1] / 255 - oy } }
      }
      inkCache.set(glyph, result); return result
    }
    return strings.map(s => {
      const glyphs = [...s.text.replaceAll('✓', '✔')]
      const device = glyphs.reduce((sum, glyph) => sum + Math.round(adv(glyph, s.size * s.scale)) / s.scale, 0)
      const logical = glyphs.reduce((sum, glyph) => sum + Math.round(adv(glyph, s.size)), 0)
      const center = (k) => { c.font = `700 ${s.size * k}px "Cloud Soft Bold"`; let top = Infinity, bottom = -Infinity
        for (const glyph of glyphs) { const m = c.measureText(glyph); if (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > 0) { top = Math.min(top, -m.actualBoundingBoxAscent / k); bottom = Math.max(bottom, m.actualBoundingBoxDescent / k) } }
        return Number.isFinite(top) ? (top + bottom) / 2 : null }
      // Limites visuais completos (glifos nas posições do avanço em S), por glifo em 1000 px:
      // 'box' = actualBoundingBox* (regra anterior); 'ink' = tinta rasterizada com borda em subpixel, em 1/64 px de dispositivo (regra atual).
      const bounds = (extents, quantize) => { const q = v => quantize ? Math.round(v * s.scale * 64) / (64 * s.scale) : v; let x = 0, l = Infinity, r = -Infinity, t = Infinity, b = -Infinity
        for (const glyph of glyphs) { const e = extents(glyph), k = (quantize ? Math.floor(s.size * s.scale * 64) / (64 * s.scale) : s.size) / 1000
          if (e.right + e.left > 0) { l = Math.min(l, x - q(e.left * k)); r = Math.max(r, x + q(e.right * k)) }
          if (e.ascent + e.descent > 0) { t = Math.min(t, -q(e.ascent * k)); b = Math.max(b, q(e.descent * k)) }
          x += Math.round(adv(glyph, s.size * s.scale)) / s.scale }
        return Number.isFinite(l) && Number.isFinite(t) ? { x: l, width: r - l, center: (t + b) / 2 } : null }
      const box = glyph => { c.font = '700 1000px "Cloud Soft Bold"'; const m = c.measureText(glyph); return { left: m.actualBoundingBoxLeft, right: m.actualBoundingBoxRight, ascent: m.actualBoundingBoxAscent, descent: m.actualBoundingBoxDescent } }
      const ink = glyph => inkOf(glyph, box(glyph))
      const javaVisualCenter = s.visual && s.visual.height > 0 ? s.visual.y + s.visual.height / 2 : null
      const inkBounds = bounds(ink, true), boxBounds = bounds(box, false)
      return { text: s.text, size: s.size, scale: s.scale, rotation: s.rotation, java: s.stringBoundsWidth, webDeviceRule: device, webLogicalRule: logical,
        javaVisualCenter, webVisualCenterDevice: inkBounds?.center ?? null, webVisualCenterBox: boxBounds?.center ?? null, webVisualCenterLogical: center(1),
        javaVisualX: s.visual?.width > 0 ? s.visual.x : null, javaVisualWidth: s.visual?.width > 0 ? s.visual.width : null,
        webVisualX: inkBounds?.x ?? null, webVisualWidth: inkBounds?.width ?? null, boxVisualX: boxBounds?.x ?? null, boxVisualWidth: boxBounds?.width ?? null }
    })
  }, probe.strings)

  // Item 5: sprite sem escala (moldura em 1397×742) e caminho de decodificação.
  const framePng = await readFile(path.join(assetsDir, assetPaths.frame)), frame = decodePng(framePng)
  const spriteCheck = (() => {
    const cap = captures.get('tasks-six-1397x742'), region = cap.regions.find(r => r.name === 'frame-top-strip'), r = region.rect, w = cap.w
    const desk = [0xfd, 0xe9, 0xf0], classes = { opaque: [], transparent: [], partial: [] }
    for (let y = r.y; y < r.y + r.height; y++) for (let x = r.x; x < r.x + r.width; x++) {
      const p = (y * w + x) * 4, a = frame.data[p + 3], cls = a === 255 ? 'opaque' : a === 0 ? 'transparent' : 'partial'
      classes[cls].push({ p, a, src: [frame.data[p], frame.data[p + 1], frame.data[p + 2]] })
    }
    const composite = (src, a, mode) => src.map((c, k) => mode === 'straight' ? Math.round((c * a + desk[k] * (255 - a)) / 255)
      : Math.round(Math.round(c * a / 255) + desk[k] * (255 - a) / 255))
    const summary = Object.fromEntries(Object.entries(classes).map(([cls, list]) => {
      let javaWeb = 0, javaSrc = 0, webSrc = 0, maxJW = 0, javaStraight = 0, webStraight = 0, javaPre = 0, webPre = 0
      for (const { p, a, src } of list) {
        const d = delta(cap.java, cap.web, p); if (d) javaWeb++; maxJW = Math.max(maxJW, d)
        const straight = composite(src, a, 'straight'), pre = composite(src, a, 'premultiplied')
        const eq = (img, ref) => img[p] === ref[0] && img[p + 1] === ref[1] && img[p + 2] === ref[2]
        if (!eq(cap.java, cls === 'opaque' ? src : straight)) javaSrc++
        if (!eq(cap.web, cls === 'opaque' ? src : straight)) webSrc++
        if (eq(cap.java, straight)) javaStraight++; if (eq(cap.web, straight)) webStraight++
        if (eq(cap.java, pre)) javaPre++; if (eq(cap.web, pre)) webPre++
      }
      return [cls, { pixels: list.length, javaVsWebDifferent: javaWeb, javaVsWebMax: maxJW, javaDiffersFromExpected: javaSrc, webDiffersFromExpected: webSrc, javaMatchesStraightComposite: javaStraight, webMatchesStraightComposite: webStraight, javaMatchesPremultipliedComposite: javaPre, webMatchesPremultipliedComposite: webPre }]
    }))
    return { region: r, summary }
  })()
  const decodeCheck = await page.evaluate(async ({ url, rawBase64 }) => {
    const raw = Uint8Array.from(atob(rawBase64), ch => ch.charCodeAt(0))
    const blob = await (await fetch(url)).blob()
    const read = (source) => { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(source.width, source.height) : Object.assign(document.createElement('canvas'), { width: source.width, height: source.height }), x = c.getContext('2d'); x.drawImage(source, 0, 0); return x.getImageData(0, 0, source.width, source.height).data }
    const img = new Image(); img.src = url; await img.decode()
    const paths = { 'createImageBitmap(none,none)': await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }),
      'createImageBitmap(padrão)': await createImageBitmap(blob), 'HTMLImageElement (usado pelo app)': img }
    const result = {}
    for (const [name, source] of Object.entries(paths)) {
      const d = read(source)
      let opaque = 0, opaqueDiff = 0, partial = 0, partialDiff = 0, partialMax = 0
      for (let p = 0; p < d.length; p += 4) {
        const a = raw[p + 3]; if (a === 0) continue
        const diff = Math.max(Math.abs(d[p] - raw[p]), Math.abs(d[p + 1] - raw[p + 1]), Math.abs(d[p + 2] - raw[p + 2]), Math.abs(d[p + 3] - a))
        if (a === 255) { opaque++; if (diff) opaqueDiff++ } else { partial++; if (diff) partialDiff++; partialMax = Math.max(partialMax, diff) }
      }
      result[name] = { opaque, opaqueDiff, partial, partialDiff, partialMax }
    }
    const canvasColorSpace = document.createElement('canvas').getContext('2d').getContextAttributes?.().colorSpace ?? 'srgb'
    return { paths: result, canvasColorSpace }
  }, { url: `/assets/${assetPaths.frame}`, rawBase64: Buffer.from(frame.data).toString('base64') })

  // DPR 2: backing store
  const dpr2Context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 })
  const dpr2Page = await dpr2Context.newPage()
  await dpr2Page.goto('http://127.0.0.1:4188/')
  await dpr2Page.waitForFunction(() => document.querySelector('canvas')?.dataset.ready === 'true')
  // O app tem dois canvas desde a Etapa 7: o do caderno e o das comemorações, por cima.
  const dpr2 = await dpr2Page.locator('canvas:not(.canvas-overlay)').evaluate(canvas => ({ backingWidth: canvas.width, backingHeight: canvas.height, cssWidth: canvas.clientWidth, cssHeight: canvas.clientHeight }))
  await dpr2Context.close()
  if (dpr2.backingWidth !== 3840 || dpr2.backingHeight !== 2160) throw new Error(`backing store DPR 2 incorreto: ${JSON.stringify(dpr2)}`)

  // Recortes 3× Java | Web | diff
  const cropOf = async (file, state, viewport, names, pad = 6) => {
    const cap = captures.get(`${state}-${viewport}`), rs = cap.regions.filter(r => names.includes(r.name)).map(r => r.rect)
    if (!rs.length) return
    const x0 = Math.max(0, Math.min(...rs.map(r => r.x)) - pad), y0 = Math.max(0, Math.min(...rs.map(r => r.y)) - pad)
    const x1 = Math.min(cap.w, Math.max(...rs.map(r => r.x + r.width)) + pad), y1 = Math.min(cap.h, Math.max(...rs.map(r => r.y + r.height)) + pad)
    await writeFile(path.join(reportDir, file), triptych([cap.java, cap.web, diffImage(cap.java, cap.web, cap.w, cap.h)], cap.w, { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }))
    crops.push(file)
  }
  // Recortes dos maiores agrupamentos não cobertos (um por posição: o mesmo elemento se repete entre estados).
  const residualCrops = []
  for (const [kind, field] of [['fora', 'outsideClusters'], ['base', 'baseClusters']]) {
    const all = residualRows.flatMap(r => r[field].map(c => ({ ...c, state: r.state, viewport: r.viewport }))).sort((a, b) => b.pixels - a.pixels)
    const picked = []
    for (const c of all) {
      if (picked.length === 8) break
      if (picked.some(p => p.viewport === c.viewport && Math.abs(p.rect.x - c.rect.x) < 12 && Math.abs(p.rect.y - c.rect.y) < 12)) continue
      picked.push(c)
    }
    for (const [n, c] of picked.entries()) {
      const cap = captures.get(`${c.state}-${c.viewport}`), pad = 10
      const x0 = Math.max(0, c.rect.x - pad), y0 = Math.max(0, c.rect.y - pad), x1 = Math.min(cap.w, c.rect.x + c.rect.width + pad), y1 = Math.min(cap.h, c.rect.y + c.rect.height + pad)
      const file = `residual-${kind}-${String(n + 1).padStart(2, '0')}-3x.png`
      await writeFile(path.join(reportDir, file), triptych([cap.java, cap.web, diffImage(cap.java, cap.web, cap.w, cap.h)], cap.w, { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }))
      residualCrops.push({ kind, file, ...c })
    }
  }
  const diagnostics = [
    ['ribbon-tarefas', 'tasks-notes-max', ['main-ribbon-sprite', 'main-ribbon-title']], ['ribbon-observadores', 'observers-notes-max', ['main-ribbon-sprite', 'main-ribbon-title']],
    ['ribbon-historico', 'history-notes-max', ['main-ribbon-sprite', 'main-ribbon-title']], ['ribbon-resumo', 'tasks-notes-max', ['summary-ribbon-sprite', 'summary-ribbon-title']],
    ['barra-progresso', 'tasks-notes-max', ['progress', 'progress-star']], ['brilho-concluidas', 'tasks-notes-max', ['summary-label-completed', 'summary-sparkle']],
    ['campo-texto', 'tasks-notes-max', ['input-field-sprite', 'input-placeholder', 'input-pencil']],
    ['bilhetes', 'tasks-notes-max', ['note-1-text', 'note-2-text', 'note-3-text']], ['risco-tarefa', 'tasks-notes-max', ['task-1-title']],
    ['rotulo-pagina', 'tasks-notes-max', ['task-page-label']], ['pilula-horario', 'history-notes-max', ['history-1-pill', 'history-1-time']],
    ['nav-list', 'tasks-notes-max', ['nav-list-button', 'nav-list-icon', 'nav-list-label']], ['nav-alerts', 'tasks-notes-max', ['nav-alerts-button', 'nav-alerts-icon', 'nav-alerts-label']],
    ['nav-record', 'tasks-notes-max', ['nav-record-button', 'nav-record-icon', 'nav-record-label']],
    ['setas-pagina', 'tasks-notes-max', ['task-page-previous', 'task-page-badge', 'task-page-next']], ['espaco-livre', 'tasks-notes-max', ['task-5-empty-heart', 'task-5-empty-label', 'row-5']],
    ['tracejado-resumo', 'tasks-notes-max', ['summary-panel', 'summary-ribbon-sprite']],
  ]
  for (const [label, state, names] of diagnostics) for (const size of sizes) await cropOf(`diag-${label}-${state}-${size.width}x${size.height}-3x.png`, state, `${size.width}x${size.height}`, names)
  const ranking = [...regionRows].sort((a, b) => b.meanChannelError - a.meanChannelError)
  for (let i = 0; i < 10; i++) { const r = ranking[i]; await cropOf(`worst-${String(i + 1).padStart(2, '0')}-${r.state}-${r.viewport}-3x.png`, r.state, r.viewport, [r.name], 2) }

  // Agregados
  const inkFields = ['left', 'right', 'top', 'bottom', 'width', 'height']
  const inkError = (row, which) => Object.fromEntries(inkFields.map(f => [f, row.java[f] === null || row[which][f] === null ? null : Math.abs(row[which][f] - row.java[f])]))
  for (const row of inkRows) if (!row.missing) { row.errorAfter = inkError(row, 'web'); row.errorBefore = inkError(row, 'before') }
  const inkSummary = (filter) => Object.fromEntries(inkFields.map(f => [f, { before: stats(inkRows.filter(r => !r.missing && filter(r)).map(r => r.errorBefore[f]).filter(v => v !== null)), after: stats(inkRows.filter(r => !r.missing && filter(r)).map(r => r.errorAfter[f]).filter(v => v !== null)) }]))
  const distributions = {}
  for (const size of sizes) for (const category of ['sem texto', 'com texto']) {
    const rows = regionRows.filter(r => r.viewport === `${size.width}x${size.height}` && r.category === category && r.pixels > 0)
    distributions[`${size.width}x${size.height}:${category}`] = { after: stats(rows.map(r => r.meanChannelError)), before: stats(rows.map(r => r.beforeMeanChannelError)) }
  }
  const widthSummary = {}
  for (const scale of probe.scales) for (const rotated of [false, true]) {
    const rows = widthRows.filter(r => r.scale === scale && (r.rotation !== 0) === rotated)
    if (!rows.length) continue
    widthSummary[`${scale.toFixed(6)}${rotated ? ' girado' : ''}`] = { count: rows.length, deviceRule: stats(rows.map(r => Math.abs(r.webDeviceRule - r.java))), logicalRule: stats(rows.map(r => Math.abs(r.webLogicalRule - r.java))), exactDeviceRule: rows.filter(r => Math.abs(r.webDeviceRule - r.java) < 1e-3).length,
      visualCenterDevice: stats(rows.filter(r => r.javaVisualCenter !== null).map(r => Math.abs(r.webVisualCenterDevice - r.javaVisualCenter))),
      visualCenterLogical: stats(rows.filter(r => r.javaVisualCenter !== null).map(r => Math.abs(r.webVisualCenterLogical - r.javaVisualCenter))),
      visualCenterBox: stats(rows.filter(r => r.javaVisualCenter !== null).map(r => Math.abs(r.webVisualCenterBox - r.javaVisualCenter))),
      visualXInk: stats(rows.filter(r => r.javaVisualX !== null).map(r => Math.abs(r.webVisualX - r.javaVisualX))),
      visualXBox: stats(rows.filter(r => r.javaVisualX !== null).map(r => Math.abs(r.boxVisualX - r.javaVisualX))),
      visualWidthInk: stats(rows.filter(r => r.javaVisualWidth !== null).map(r => Math.abs(r.webVisualWidth - r.javaVisualWidth))),
      visualWidthBox: stats(rows.filter(r => r.javaVisualWidth !== null).map(r => Math.abs(r.boxVisualWidth - r.javaVisualWidth))) }
  }
  const duplicates = (() => {
    const groups = new Map()
    for (const r of regionRows) { const k = `${r.state}|${r.viewport}|${r.meanChannelError.toFixed(6)}|${r.pixels}`; groups.set(k, [...(groups.get(k) ?? []), r.name]) }
    return [...groups.values()].filter(v => v.length > 1)
  })()
  const environment = { os: `${os.type()} ${os.release()} ${os.arch()}`, chromium: version, javaProbe: probe.javaVersion, deviceScaleFactor: 1, sizes, dpr2 }
  await writeFile(path.join(reportDir, 'measurements.json'), JSON.stringify({ measurementOnly: true, environment, totals, regions: regionRows, ranking: ranking.map(r => `${r.state}|${r.viewport}|${r.name}`), distributions, inkBoxes: inkRows,
    inkSummary: { all: inkSummary(() => true), '1397x742': inkSummary(r => r.viewport === '1397x742'), '1920x1080': inkSummary(r => r.viewport === '1920x1080') },
    textWidths: widthRows, widthSummary, burstCheck, residual: { high: HIGH, join: JOIN, frames: residualRows, crops: residualCrops }, dashBands: dashRows, bestShift: shiftRows, colorProfiles: colorRows, spriteCheck, decodeCheck, frameChunks: pngChunks(framePng), pngChunks: Object.fromEntries([...captures].map(([k, c]) => [k, c.chunks])), duplicates, crops }, null, 2))
  console.log(JSON.stringify({ version, regions: regionRows.length, inkRows: inkRows.length, duplicates: duplicates.length, burstCheck }, null, 0))
  await context.close()
} finally { await browser?.close(); await server.close() }
