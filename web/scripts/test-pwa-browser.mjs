// Etapa 7 no Chromium, sobre a build de produção: comemorações, primeiro gesto, uso offline, atualização
// entre dois builds com o IndexedDB intacto e uma versão com download incompleto.
// O som em si não é ouvido: observam-se os elementos <audio>, o AudioContext e as fontes do Web Audio.
import { createHash } from 'node:crypto'
import { readFile, rm } from 'node:fs/promises'
import http from 'node:http'
import path from 'node:path'
import { build, createServer } from 'vite'
import * as playwright from 'playwright'

// BROWSER=firefox ou webkit roda o mesmo roteiro nos outros motores.
const engineName = process.env.BROWSER ?? 'chromium', engine = playwright[engineName]
const root = process.cwd(), work = path.join(root, '.tmp/pwa'), port = 4193
const size = { width: 1397, height: 742 } // escala 1: coordenadas lógicas = coordenadas da página
const errors = []
const check = (condition, message) => { if (!condition) throw new Error(message) }
const equal = (actual, expected, message) => check(JSON.stringify(actual) === JSON.stringify(expected), `${message}: ${JSON.stringify(actual)} ≠ ${JSON.stringify(expected)}`)

function wav(seconds) {
  const rate = 8000, samples = rate * seconds, data = Buffer.alloc(44 + samples * 2)
  data.write('RIFF', 0); data.writeUInt32LE(36 + samples * 2, 4); data.write('WAVEfmt ', 8)
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22)
  data.writeUInt32LE(rate, 24); data.writeUInt32LE(rate * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34)
  data.write('data', 36); data.writeUInt32LE(samples * 2, 40)
  for (let i = 0; i < samples; i++) data.writeInt16LE(Math.round(Math.sin(i / rate * 2 * Math.PI * 440) * 2000), 44 + i * 2)
  return data
}

/** Registra <audio>, AudioContext, play() e efeitos disparados, sem mudar o comportamento. */
function observeAudio() {
  const Original = window.Audio, Context = window.AudioContext // o WebKit do Playwright no Windows não tem Web Audio
  window.__audios = []; window.__effects = 0; window.__contexts = 0; window.__plays = 0
  window.Audio = function () { const audio = new Original(); window.__audios.push(audio); return audio }
  if (Context) window.AudioContext = class extends Context { constructor(...args) { super(...args); window.__contexts++ } }
  const play = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function (...args) { window.__plays++; return play.apply(this, args) }
  if (window.AudioBufferSourceNode) {
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) { window.__effects++; return start.apply(this, args) }
  }
  // Firefox do Playwright: com o seletor interceptado, o nativo é dado como cancelado antes de os arquivos chegarem.
  if (navigator.userAgent.includes('Firefox')) {
    HTMLInputElement.prototype.addEventListener = function (type, ...args) {
      if (!(type === 'cancel' && this.type === 'file')) EventTarget.prototype.addEventListener.call(this, type, ...args)
    }
  }
}

// Três builds: A, B (versão nova) e C (nova, mas com um arquivo que o servidor não entrega).
await rm(work, { recursive: true, force: true })
const dirs = {}
for (const name of ['a', 'b', 'c']) {
  dirs[name] = path.join(work, name)
  await build({
    configFile: path.join(root, 'vite.config.ts'), logLevel: 'error', build: { outDir: dirs[name], emptyOutDir: true, chunkSizeWarningLimit: 2000 },
    plugins: name === 'a' ? [] : [{ name: 'build-mark', transformIndexHtml: () => [{ tag: 'meta', attrs: { name: 'build', content: name }, injectTo: 'head' }] }],
  })
}
const version = async name => JSON.parse(/const BUILD = (\{.*\})/.exec(await readFile(path.join(dirs[name], 'sw.js'), 'utf8'))[1]).version
const versions = { a: await version('a'), b: await version('b'), c: await version('c') }
equal(new Set(Object.values(versions)).size, 3, 'cada build tem a sua versão')

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg',
  '.otf': 'font/otf', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }
let server, serving = 'a', broken
const requests = []
const start = () => new Promise(resolve => {
  server = http.createServer(async (request, response) => {
    const name = decodeURIComponent(new URL(request.url, 'http://x').pathname)
    requests.push(name)
    if (name === broken) { response.writeHead(500); response.end(); return }
    try {
      const file = path.join(dirs[serving], name === '/' ? 'index.html' : name)
      const body = await readFile(file)
      const headers = { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' }
      if (name === '/sw.js' || name === '/manifest.webmanifest') headers['Cache-Control'] = 'no-cache'
      response.writeHead(200, headers); response.end(body)
    } catch { response.writeHead(404); response.end() }
  })
  server.listen(port, '127.0.0.1', resolve)
})
const stop = () => new Promise(resolve => { server.closeAllConnections(); server.close(resolve) })

// A geometria vem do próprio código.
const vite = await createServer({ configFile: path.join(root, 'vite.config.ts'), logLevel: 'silent', server: { middlewareMode: true } })
const { Layout } = await vite.ssrLoadModule('/src/ui/layout.ts')
const hit = await vite.ssrLoadModule('/src/ui/scene-hit.ts')
const { NEW_VERSION_MESSAGE } = await vite.ssrLoadModule('/src/ui/controller/app-controller.ts')
await vite.close()

const url = `http://127.0.0.1:${port}/`
let browser
try {
  const headers = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8')).headers
  equal(headers.map(h => [h.source, h.headers[0].key, h.headers[0].value]),
    [['/sw.js', 'Cache-Control', 'no-cache'], ['/manifest.webmanifest', 'Cache-Control', 'no-cache']], 'cabeçalhos da publicação')
  const manifest = JSON.parse(await readFile(path.join(dirs.a, 'manifest.webmanifest'), 'utf8'))
  for (const icon of manifest.icons) {
    const png = await readFile(path.join(dirs.a, icon.src))
    equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes, `tamanho de ${icon.src}`)
  }

  await start()
  const options = { viewport: size, deviceScaleFactor: 1 }
  let context
  if (engineName === 'webkit') {
    // O WebKit sem perfil não guarda Blob no IndexedDB (como a navegação privada): perfil em disco.
    context = await engine.launchPersistentContext(path.join(work, 'profile'), options)
    browser = { close: () => context.close(), version: () => context.browser()?.version() ?? 'n/d' }
  } else {
    browser = await engine.launch()
    context = await browser.newContext(options)
  }
  await context.addInitScript(observeAudio)
  const ready = async page => {
    await page.waitForTimeout(40)
    await page.waitForSelector('canvas[data-ready="true"][data-settled="true"]', { timeout: 15000 })
  }
  const watch = page => {
    page.on('pageerror', e => errors.push(e.message))
    page.on('dialog', d => { errors.push(`diálogo: ${d.message()}`); void d.accept() })
  }
  const open = async () => { const page = await context.newPage(); watch(page); await page.goto(url); await ready(page); return page }
  let page = await open()
  const webAudio = await page.evaluate(() => typeof AudioContext !== 'undefined')

  const center = r => [r.x + r.width / 2, r.y + r.height / 2]
  const tap = r => page.mouse.click(...center(r))
  const click = async r => { await tap(r); await ready(page) }
  const sound = () => page.evaluate(() => ({ contexts: window.__contexts, plays: window.__plays, effects: window.__effects }))
  const SILENT = { contexts: 0, plays: 0, effects: 0 }
  const silentBeforeGesture = async moment => {
    await page.waitForTimeout(500)
    equal(await sound(), SILENT, `nada soa antes de um gesto (${moment})`)
  }
  const advancing = () => page.waitForFunction(() => window.__audios.some(a => !a.paused && a.currentTime > .1), undefined, { timeout: 15000 })
  const overlayPixels = () => page.evaluate(() => {
    const canvas = document.querySelector('.canvas-overlay')
    if (!canvas.width) return 0
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    let count = 0
    for (let i = 3; i < data.length; i += 4) if (data[i]) count++
    return count
  })
  const build_ = () => page.evaluate(() => document.querySelector('meta[name=build]')?.content ?? 'a')
  const panelHash = () => page.evaluate(() => {
    const canvas = document.querySelector('canvas')
    const copy = Object.assign(document.createElement('canvas'), { width: canvas.width, height: 610 })
    copy.getContext('2d').drawImage(canvas, 0, 0)
    return copy.toDataURL()
  }).then(data => createHash('sha256').update(data).digest('hex').slice(0, 16))
  let compared = 0
  const sameAsFullRepaint = async name => {
    const partial = await panelHash()
    await page.setViewportSize({ ...size, width: size.width + 1 }); await ready(page)
    await page.setViewportSize(size); await ready(page)
    equal(partial, await panelHash(), `depois do efeito, repouso diferente da repintura completa (${name})`)
    compared++
  }

  await silentBeforeGesture('primeira abertura')

  // Comemorações: aparecem, terminam, não repetem e não dependem do som.
  const type = async text => { await click(Layout.textField); await page.keyboard.type(text); await page.keyboard.press('Enter') }
  for (let i = 1; i <= 5; i++) { await type(`Tarefa ${i}`); await ready(page) }
  await page.mouse.move(5, 5); await ready(page)
  equal(await overlayPixels(), 0, 'sem efeito, o canvas de cima está vazio')
  const celebrate = async (row, name) => {
    const before = (await sound()).effects
    await tap(hit.checkRect(Layout.row(row))); await page.mouse.move(5, 5)
    await page.waitForTimeout(450)
    check(await overlayPixels() > 500, `a comemoração deveria aparecer (${name})`)
    equal(await page.getAttribute('canvas', 'data-effects'), 'true', 'quadros ligados')
    await page.waitForSelector('canvas[data-effects="false"][data-settled="true"]', { timeout: 15000 })
    equal(await overlayPixels(), 0, `a comemoração deveria sumir (${name})`)
    check(!webAudio || (await sound()).effects > before, `som (${name})`)
    await sameAsFullRepaint(name)
  }
  await celebrate(0, 'estrela 1')
  for (const row of [1, 2]) await celebrate(row, `estrela ${row + 1}`)
  await celebrate(3, 'medalha de bronze')
  await tap(hit.closeRect(Layout.row(3))); await page.waitForSelector('canvas[data-effects="false"][data-settled="true"]')
  await sameAsFullRepaint('linha excluída')
  await page.reload(); await ready(page)
  await page.waitForTimeout(300)
  equal([await overlayPixels(), await page.getAttribute('canvas', 'data-effects')], [0, 'false'], 'recarregar não repete a comemoração')
  await silentBeforeGesture('depois de recarregar')
  // Observador de Conquistas desligado: sem animação, com desbloqueio.
  await click(Layout.navAlerts); await click(hit.toggleRect(Layout.card(2))); await click(Layout.navList)
  const scored = (await sound()).effects
  await tap(hit.checkRect(Layout.row(3))); await page.waitForTimeout(450)
  equal(await overlayPixels(), 0, 'observador desligado: sem comemoração')
  check(!webAudio || (await sound()).effects > scored, 'observador desligado: o som continua')
  await ready(page)

  // Uso offline: Service Worker no controle e as sete músicas guardadas em segundo plano.
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 30000 })
  const musicCount = () => page.evaluate(async () => (await (await caches.open('mydiary-music')).keys()).length)
  await page.waitForFunction(async () => (await (await caches.open('mydiary-music')).keys()).length === 7, undefined, { timeout: 60000 })

  // Dados da pessoa: bilhete, música acrescentada e volume.
  await click(Layout.noteAddRect(0)); await page.keyboard.type('Bilhete que fica'); await page.keyboard.press('Enter'); await ready(page)
  await click(Layout.newBadge)
  const pending = page.waitForEvent('filechooser')
  await page.waitForTimeout(250); await tap(hit.addMusicRect())
  await (await pending).setFiles({ name: 'Meu Tom.wav', mimeType: 'audio/wav', buffer: wav(30) })
  await page.waitForTimeout(600); await ready(page)
  await click(hit.audioMinusRect(hit.CONTROL_ROW))
  await click(Layout.newBadge)

  /** Tudo o que está no IndexedDB, com o conteúdo das músicas resumido em um hash. */
  const database = () => page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => { const r = indexedDB.open('mydiary'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })
    const result = { version: db.version }
    try {
      for (const name of [...db.objectStoreNames].sort()) {
        const [keys, values] = await Promise.all(['getAllKeys', 'getAll'].map(method => new Promise((resolve, reject) => {
          const r = db.transaction(name).objectStore(name)[method](); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error)
        })))
        result[name] = await Promise.all(keys.map(async (key, i) => [key, values[i] instanceof Blob
          ? [values[i].size, [...new Uint8Array(await crypto.subtle.digest('SHA-256', await values[i].arrayBuffer()))].join(',')] : values[i]]))
      }
    } finally { db.close() }
    return result
  })
  await page.waitForTimeout(600)
  const saved = await database()
  equal([saved.tracks.length, JSON.stringify(saved).includes('Bilhete que fica'), JSON.stringify(saved).includes('Tarefa 5')], [1, true, true], 'dados criados')
  const intact = async moment => equal(await database(), saved, `IndexedDB intacto (${moment})`)

  // Offline: o servidor some, o app abre do cache, nada soa sozinho e a música toca do cache.
  await stop()
  await page.reload(); await ready(page)
  await silentBeforeGesture('offline')
  await intact('offline')
  const range = await page.evaluate(async () => {
    const response = await fetch('/assets/music/sweet-morning.mp3', { headers: { Range: 'bytes=100-199' } })
    return { status: response.status, range: response.headers.get('Content-Range'), bytes: [...new Uint8Array(await response.arrayBuffer())] }
  })
  const song = await readFile(path.join(dirs.a, 'assets/music/sweet-morning.mp3'))
  equal(range, { status: 206, range: `bytes 100-199/${song.length}`, bytes: [...song.subarray(100, 200)] }, 'pedido parcial atendido pelo cache')
  // No WebKit do Playwright no Windows o <audio> não toca offline, mesmo com o pedido parcial respondido acima.
  const playsOffline = !(engineName === 'webkit' && process.platform === 'win32')
  if (playsOffline) { await click(Layout.playerPause); await advancing(); await click(Layout.playerPause) }
  await page.waitForTimeout(600)
  const offlineSaved = await database()

  // Versão nova: baixa ao lado, avisa no rodapé e espera. A página continua na A.
  serving = 'b'; await start(); requests.length = 0
  await page.reload(); await ready(page)
  await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.getRegistration())?.waiting), undefined, { timeout: 60000 })
  await page.waitForFunction(text => document.querySelector('p[aria-live]').textContent === text, NEW_VERSION_MESSAGE, { timeout: 10000 })
  await silentBeforeGesture('versão nova esperando')
  equal(await build_(), 'a', 'a página não é trocada à força')
  const shells = () => page.evaluate(async () => (await caches.keys()).filter(n => n.startsWith('mydiary-shell-')).sort())
  equal(await shells(), [versions.a, versions.b].map(v => `mydiary-shell-${v}`).sort(), 'as duas versões lado a lado')
  equal(await database(), offlineSaved, 'IndexedDB intacto (versão nova esperando)')

  // Todas as abas fecham: a versão nova assume, apaga só o próprio cache antigo e não baixa as músicas de novo.
  await page.close()
  await new Promise(resolve => setTimeout(resolve, 1500))
  page = await open()
  equal(await build_(), 'b', 'depois de fechar tudo, a versão nova')
  await page.waitForFunction(async () => (await caches.keys()).filter(n => n.startsWith('mydiary-shell-')).length === 1, undefined, { timeout: 15000 })
  equal(await shells(), [`mydiary-shell-${versions.b}`], 'o cache antigo foi apagado')
  await silentBeforeGesture('depois de atualizar')
  equal(await database(), offlineSaved, 'IndexedDB intacto (depois de atualizar)')
  equal([await musicCount(), requests.filter(name => name.endsWith('.mp3') && name.startsWith('/assets/music/'))], [7, []], 'músicas iguais não são baixadas de novo')
  await click(Layout.playerPause); await advancing()
  await click(Layout.playerPause)
  await page.waitForTimeout(600)
  const updatedSaved = await database()

  // Download incompleto: a versão C é descartada e a B continua.
  serving = 'c'; broken = '/assets/ui/on.png'
  const outcome = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration()
    const found = new Promise(resolve => registration.addEventListener('updatefound', () => {
      const worker = registration.installing
      worker.addEventListener('statechange', () => { if (worker.state !== 'installing') resolve(worker.state) })
    }, { once: true }))
    await registration.update()
    return found
  })
  equal(outcome, 'redundant', 'instalação incompleta é descartada')
  await page.reload(); await ready(page)
  // Recarregar faz o navegador procurar a versão C outra vez: o cache dela existe enquanto a nova tentativa baixa.
  await page.waitForFunction(async () => (await caches.keys()).filter(n => n.startsWith('mydiary-shell-')).length === 1, undefined, { timeout: 30000 })
  equal([await build_(), await shells()], ['b', [`mydiary-shell-${versions.b}`]], 'a versão atual se mantém')
  equal(await database(), updatedSaved, 'IndexedDB intacto (download incompleto)')

  equal(errors, [], 'erros no navegador')
  console.log(`PWA no ${engineName} ${browser.version()}: ok; comemorações, offline, atualização com IndexedDB intacto e primeiro gesto; ${compared} repousos idênticos à repintura completa${playsOffline ? '' : '; música offline não verificada'}${webAudio ? '' : '; SEM Web Audio: efeitos sonoros não verificados'}.`)
} finally {
  await browser?.close()
  if (server?.listening) await stop()
}
