/*
 * Desempenho da pintura no Chromium (headless): DPR 1 e 2, CPU normal e 4× mais lenta (CDP).
 * Só observa: instrumenta a página por fora (largura do canvas = início da pintura, data-ready = fim,
 * com getImageData de 1 px para esvaziar a fila do canvas). Nada reprova.
 * Uso: node tests/visual/measure-performance.mjs   (PERF_OUT=arquivo.json, PERF_FRAMES=pasta)
 */
import { execFileSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const out = path.resolve(root, process.env.PERF_OUT ?? 'tests/visual/reports/etapa4/performance.json')
const framesDir = process.env.PERF_FRAMES ? path.resolve(root, process.env.PERF_FRAMES) : null
const PORT = Number(process.env.PERF_PORT ?? 4190)
const STATE = 'tasks-notes-max'
const START = { width: 1397, height: 742 }
const COLD = [[1500, 800], [1600, 860], [1280, 680], [1700, 900], [1920, 1080]]
const median = values => { const s = [...values].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null }

function instrument() {
  const perf = window.__perf = { paints: [], current: null, cache: null, raf: 0, longTasks: [] }
  const width = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width')
  const finish = node => {
    const p = perf.current
    if (!p || p.end) return
    node.getContext('2d').getImageData(0, 0, 1, 1)
    p.end = performance.now(); p.ms = p.end - p.start; p.framesDuring = perf.raf - p.rafAtStart
    perf.paints.push(p)
  }
  Object.defineProperty(HTMLCanvasElement.prototype, 'width', { ...width, set(value) {
    // Pintura com outra pendente na fila não marca data-ready: ela termina onde a seguinte começa.
    if (this.isConnected) finish(this)
    if (this.isConnected) perf.current = { start: performance.now(), rafAtStart: perf.raf, allocated: 0, canvases: 0, largest: 0, maxWidth: 0, maxHeight: 0 }
    width.set.call(this, value)
  } })
  const Original = window.OffscreenCanvas
  window.OffscreenCanvas = class extends Original {
    constructor(w, h) {
      super(w, h)
      const p = perf.current
      if (!p || p.end) return
      const bytes = this.width * this.height * 4
      p.allocated += bytes; p.canvases++; p.largest = Math.max(p.largest, bytes)
      p.maxWidth = Math.max(p.maxWidth, this.width); p.maxHeight = Math.max(p.maxHeight, this.height)
    }
  }
  const set = Map.prototype.set
  Map.prototype.set = function (key, value) {
    if (value && typeof value === 'object' && 'strokeAlpha' in value) perf.cache = this
    return set.call(this, key, value)
  }
  new MutationObserver(records => {
    for (const record of records) {
      const node = record.target
      if (node instanceof HTMLCanvasElement && node.dataset.ready === 'true') finish(node)
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-ready'] })
  const tick = () => { perf.raf++; requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
  new PerformanceObserver(list => { for (const e of list.getEntries()) perf.longTasks.push({ start: e.startTime, ms: e.duration }) }).observe({ type: 'longtask' })
}

const cacheStats = page => page.evaluate(() => {
  const cache = window.__perf.cache
  if (!cache) return { entries: 0, bytes: 0 }
  let bytes = 0
  for (const e of cache.values()) for (const c of [e.stroke, e.fill]) if (c) bytes += c.width * c.height * 4
  return { entries: cache.size, bytes }
})

async function processMemory(browser) {
  const session = await browser.newBrowserCDPSession()
  const { processInfo } = await session.send('SystemInfo.getProcessInfo')
  await session.detach()
  if (process.platform !== 'win32') return null
  const ids = processInfo.map(p => p.id).join(',')
  const raw = execFileSync('powershell', ['-NoProfile', '-Command', `Get-Process -Id ${ids} -ErrorAction SilentlyContinue | ForEach-Object { "$($_.Id) $($_.WorkingSet64)" }`]).toString()
  const sizes = new Map(raw.trim().split(/\r?\n/).map(line => line.split(' ').map(Number)))
  const byType = {}
  for (const p of processInfo) byType[p.type] = (byType[p.type] ?? 0) + (sizes.get(p.id) ?? 0)
  return byType
}

const idle = page => page.waitForFunction(() => document.querySelector('canvas')?.dataset.ready === 'true', null, { timeout: 120000, polling: 50 })
async function nextPaint(page, action) {
  const before = await page.evaluate(() => window.__perf.paints.length)
  await action()
  await page.waitForFunction(n => window.__perf.paints.length > n, before, { timeout: 120000, polling: 50 })
  await page.waitForTimeout(150); await idle(page)
  return page.evaluate(n => window.__perf.paints[n], before)
}

async function open(browser, dpr, cpu) {
  const context = await browser.newContext({ viewport: START, deviceScaleFactor: dpr })
  const page = await context.newPage()
  await page.addInitScript(instrument)
  const cdp = await context.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
  await page.goto(`http://127.0.0.1:${PORT}/?state=${STATE}`)
  await page.waitForFunction(() => window.__perf.paints.length > 0 && document.querySelector('canvas').dataset.ready === 'true', null, { timeout: 120000, polling: 50 })
  return { context, page, cdp }
}

const server = await createServer({ root, configFile: path.join(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: PORT, strictPort: true } })
const scenarios = []
let version = null
try {
  await server.listen()
  const warm = await chromium.launch(); version = warm.version()
  { const { context } = await open(warm, 1, 1); await context.close() } // compila os módulos no Vite; descartado
  await warm.close()
  for (const dpr of [1, 2]) for (const cpu of [1, 4]) {
    const browser = await chromium.launch()
    const firsts = []
    for (let i = 0; i < 2; i++) { const { context, page } = await open(browser, dpr, cpu); firsts.push(await page.evaluate(() => window.__perf.paints[0])); await context.close() }
    const { context, page, cdp } = await open(browser, dpr, cpu)
    firsts.push(await page.evaluate(() => window.__perf.paints[0]))
    const memoryFirst = await processMemory(browser), cacheFirst = await cacheStats(page)
    const cold = []
    for (const [width, height] of COLD) cold.push({ size: `${width}x${height}`, ...await nextPaint(page, () => page.setViewportSize({ width, height })) })
    const repaint = []
    for (let i = 0; i < 8; i++) repaint.push(await nextPaint(page, () => page.evaluate(() => window.dispatchEvent(new Event('resize')))))
    const cacheAfterCold = await cacheStats(page)

    // Redimensionamento contínuo: 60 tamanhos, um pedido a cada 50 ms, com gravação do que é composto na tela.
    await page.setViewportSize(START); await page.waitForTimeout(500); await idle(page)
    const frames = []
    cdp.on('Page.screencastFrame', event => { frames.push({ at: event.metadata.timestamp, data: event.data }); void cdp.send('Page.screencastFrameAck', { sessionId: event.sessionId }).catch(() => {}) })
    await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 })
    const mark = await page.evaluate(() => ({ paints: window.__perf.paints.length, tasks: window.__perf.longTasks.length, at: performance.now() }))
    const started = Date.now(), pending = []
    for (let i = 1; i <= 60; i++) {
      pending.push(page.setViewportSize({ width: 1397 + i * 8, height: 742 + i * 5 }))
      await new Promise(resolve => setTimeout(resolve, 50))
    }
    await Promise.all(pending)
    const dragMs = Date.now() - started
    await page.waitForTimeout(300); await idle(page); await page.waitForTimeout(500)
    await cdp.send('Page.stopScreencast')
    const during = await page.evaluate(m => ({ paints: window.__perf.paints.slice(m.paints), tasks: window.__perf.longTasks.slice(m.tasks), at: performance.now() }), mark)
    const gaps = frames.slice(1).map((f, i) => (f.at - frames[i].at) * 1000)
    if (framesDir) {
      await mkdir(framesDir, { recursive: true })
      for (let k = 0; k < 8; k++) { const f = frames[Math.floor(k * (frames.length - 1) / 7)]; if (f) await writeFile(path.join(framesDir, `dpr${dpr}-cpu${cpu}-${k}.png`), Buffer.from(f.data, 'base64')) }
    }
    const continuous = { requests: 60, intervalMs: 50, dragMs, paints: during.paints.length, paintMsMedian: median(during.paints.map(p => p.ms)), paintMsMax: Math.max(0, ...during.paints.map(p => p.ms)),
      paintsWithFrameDuring: during.paints.filter(p => p.framesDuring > 0).length, longTasks: during.tasks.length, longTaskMaxMs: Math.max(0, ...during.tasks.map(t => t.ms)),
      screencastFrames: frames.length, frameGapMsMedian: median(gaps), frameGapMsMax: Math.max(0, ...gaps) }

    // Enche o cache (muitos tamanhos distintos) para ver o teto de memória; só sem lentidão artificial.
    let filled = null
    if (cpu === 1) {
      for (let i = 0; i < 20; i++) await nextPaint(page, () => page.setViewportSize({ width: 1403 + i * 25, height: 748 + i * 15 }))
      filled = { cache: await cacheStats(page), processes: await processMemory(browser) }
    }
    scenarios.push({ dpr, cpu, first: { paintMs: median(firsts.map(p => p.ms)), sinceNavigationMs: median(firsts.map(p => p.end)), runs: firsts },
      cold: { medianMs: median(cold.map(p => p.ms)), maxMs: Math.max(...cold.map(p => p.ms)), paints: cold },
      repaint: { medianMs: median(repaint.map(p => p.ms)), maxMs: Math.max(...repaint.map(p => p.ms)) },
      memory: { cacheFirst, cacheAfterCold, processesFirst: memoryFirst, filled }, continuous })
    console.log(`dpr${dpr} cpu${cpu}: primeira ${scenarios.at(-1).first.paintMs.toFixed(0)} ms, fria ${scenarios.at(-1).cold.medianMs.toFixed(0)}/${scenarios.at(-1).cold.maxMs.toFixed(0)} ms, cache ${scenarios.at(-1).repaint.medianMs.toFixed(0)} ms, camadas ${(cacheAfterCold.bytes / 1048576).toFixed(1)} MB`)
    await context.close(); await browser.close()
  }
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, JSON.stringify({ measurementOnly: true, environment: { os: `${os.type()} ${os.release()}`, cpu: os.cpus()[0].model, threads: os.cpus().length, chromium: version, headless: true, state: STATE, server: 'Vite dev' }, scenarios }, null, 2))
} finally { await server.close() }
