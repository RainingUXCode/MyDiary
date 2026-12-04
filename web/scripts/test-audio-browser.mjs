// Roteiro da Etapa 6 no Chromium: toca, pausa, pula, mexe nos volumes, acrescenta um WAV gerado aqui,
// remove, recarrega e confere o IndexedDB. Também abre um banco da versão 1 e um conflito entre abas.
// O som em si não é ouvido: observam-se os elementos <audio> e as fontes do Web Audio.
import { createHash } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createServer } from 'vite'
import * as playwright from 'playwright'

// BROWSER=firefox ou webkit roda o mesmo roteiro nos outros motores.
const engineName = process.env.BROWSER ?? 'chromium', engine = playwright[engineName]
const root = process.cwd()
const profileRoot = await mkdtemp(path.join(tmpdir(), 'mydiary-audio-'))
const port = 4187
const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), server: { host: '127.0.0.1', port, strictPort: true } })
const size = { width: 1397, height: 742 } // escala 1: coordenadas lógicas = coordenadas da página
const contexts = []
// O WebKit do Playwright no Windows só toca música vinda de uma URL http: nem blob: nem data:.
const playsBlob = !(engineName === 'webkit' && process.platform === 'win32')
const errors = []

const check = (condition, message) => { if (!condition) throw new Error(message) }
const equal = (actual, expected, message) => check(JSON.stringify(actual) === JSON.stringify(expected), `${message}: ${JSON.stringify(actual)} ≠ ${JSON.stringify(expected)}`)

/** Um WAV mono de 16 bits com um tom baixo. */
function wav(seconds) {
  const rate = 8000, samples = rate * seconds, data = Buffer.alloc(44 + samples * 2)
  data.write('RIFF', 0); data.writeUInt32LE(36 + samples * 2, 4); data.write('WAVEfmt ', 8)
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22)
  data.writeUInt32LE(rate, 24); data.writeUInt32LE(rate * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34)
  data.write('data', 36); data.writeUInt32LE(samples * 2, 40)
  for (let i = 0; i < samples; i++) data.writeInt16LE(Math.round(Math.sin(i / rate * 2 * Math.PI * 440) * 2000), 44 + i * 2)
  return data
}

/** Registra os <audio> criados e os efeitos disparados, sem mudar o comportamento. */
function observeAudio() {
  const Original = window.Audio
  window.__audios = []
  window.__effects = 0
  window.Audio = function () { const audio = new Original(); window.__audios.push(audio); return audio }
  // O WebKit do Playwright no Windows não tem Web Audio: sem efeitos para contar.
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

/** Conta os pedidos de armazenamento persistente sem mudar a resposta do navegador. */
function countPersist() {
  window.__persist = 0
  // No protótipo: o WebKit pode recriar o objeto navigator.storage e perder uma propriedade posta nele.
  const prototype = window.StorageManager?.prototype, original = prototype?.persist
  if (original) prototype.persist = function () { window.__persist++; return original.call(this) }
}

const CONFLICT = 'Dados alterados em outra aba. Recarregue a página.'

try {
  await server.listen()
  const { Layout } = await server.ssrLoadModule('/src/ui/layout.ts')
  const hit = await server.ssrLoadModule('/src/ui/scene-hit.ts')
  const url = `http://127.0.0.1:${port}/`

  const launch = async name => {
    const context = await engine.launchPersistentContext(path.join(profileRoot, name), { headless: true, viewport: size, deviceScaleFactor: 1 })
    contexts.push(context)
    await context.addInitScript(observeAudio)
    return context
  }
  const watch = page => {
    page.on('pageerror', e => errors.push(e.message))
    // O Firefox reclama da codificação quando o roteiro abre playlist.txt como página (banco da versão 1).
    page.on('console', m => { if (m.type() === 'error' && !m.text().includes('character encoding of the document was not declared')) errors.push(m.text()) })
    page.on('dialog', d => { errors.push(`diálogo: ${d.message()}`); void d.accept() })
  }
  const context = await launch('profile')
  let webAudio = true

  // "Em repouso": depois da pausa, o quadro inteiro já foi refeito.
  const ready = async page => {
    await page.waitForTimeout(40)
    await page.waitForSelector('canvas[data-ready="true"][data-settled="true"]')
  }
  const open = async (target = context) => { const page = await target.newPage(); watch(page); await page.goto(url); await ready(page); return page }
  let page = await open()
  webAudio = await page.evaluate(() => typeof AudioContext !== 'undefined')

  const center = r => [r.x + r.width / 2, r.y + r.height / 2]
  const click = async (r, target = page) => { await target.mouse.click(...center(r)); await ready(target) }
  const press = async key => { await page.keyboard.press(key); await ready(page) }
  const record = (store, key, target = page) => target.evaluate(async ([storeName, name]) => {
    const db = await new Promise((resolve, reject) => { const r = indexedDB.open('mydiary'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })
    try {
      return await new Promise((resolve, reject) => {
        const source = db.transaction(storeName).objectStore(storeName)
        const r = name === null ? source.getAllKeys() : source.get(name)
        r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error)
      })
    } finally { db.close() }
  }, [store, key])
  const music = async target => (await record('documents', 'music', target))?.document
  const sfx = async () => (await record('documents', 'sfx-settings'))?.document
  const copies = () => record('tracks', null)
  const names = async () => (await music()).tracks.map(t => t.title)
  const notice = (target = page) => target.textContent('p[aria-live]')
  /** Faixas tocando agora: nome do arquivo (ou "cópia"), volume do elemento. */
  const playing = () => page.evaluate(() => window.__audios.filter(a => !a.paused)
    .map(a => ({ source: a.src.startsWith('blob:') ? 'cópia' : a.src.split('/').at(-1), volume: Math.round(a.volume * 1000) / 1000 })))
  const effects = () => page.evaluate(() => window.__effects)
  const advancing = () => page.waitForFunction(() => window.__audios.some(a => !a.paused && a.currentTime > .1), undefined, { timeout: 10000 })

  // Sem alternância rodando, o redesenho parcial tem de coincidir com a repintura completa. O rodapé fica
  // de fora (y ≥ 610): com um aviso longo ele nunca está em repouso.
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
    equal(partial, await panelHash(), `redesenho parcial diferente da repintura completa (${name})`)
    compared++
  }

  // Primeira abertura: sete músicas padrão, nada toca nem soa.
  await page.waitForTimeout(300)
  equal((await names()).length, 7, 'playlist padrão')
  equal((await music()).defaultsSeeded, true, 'marcador das músicas padrão')
  equal([await playing(), await effects()], [[], 0], 'nada soa antes de um gesto')

  // Tocar, pausar, retomar e pular.
  await click(Layout.playerPause)
  await advancing()
  equal(await playing(), [{ source: 'sweet-morning.mp3', volume: 0.49 }], 'primeira faixa, ganho = volume²')
  await click(Layout.playerPause)
  equal(await playing(), [], 'pausa')
  await click(Layout.playerPause); await advancing()
  await click(Layout.playerNext); await advancing()
  equal((await playing()).map(a => a.source), ['starry-notes.mp3'], 'próxima faixa')
  check(!webAudio || await effects() > 0, 'os botões deveriam disparar o clique')

  // O rodapé alterna e mostra a música: o canvas muda sozinho.
  const footer = () => page.evaluate(() => document.querySelector('canvas').toDataURL())
  const first = await footer()
  await page.waitForTimeout(6800)
  check(await footer() !== first, 'o rodapé deveria alternar enquanto toca')

  // Painel, volumes independentes, repetir e efeitos desligados.
  await page.mouse.move(5, 5)
  await click(Layout.newBadge)
  await page.mouse.move(5, 5); await ready(page); await sameAsFullRepaint('painel aberto')
  await click(hit.audioMinusRect(hit.CONTROL_ROW))
  equal([(await music()).volume, (await sfx())?.volume ?? 0.3], [0.6, 0.3], 'volume da música não mexe nos efeitos')
  equal((await playing())[0].volume, 0.36, 'volume aplicado ao áudio')
  await click(hit.audioMinusRect(hit.SFX_ROW))
  equal([(await music()).volume, (await sfx()).volume], [0.6, 0.2], 'volume dos efeitos é próprio')
  await page.mouse.move(...center(Layout.playerPill)); await page.mouse.wheel(0, -100); await ready(page)
  equal((await music()).volume, 0.7, 'roda sobre o player')
  await click(hit.audioToggleRect(hit.CONTROL_ROW))
  equal((await music()).repeat, true, 'repetir ligado')
  await click(hit.audioToggleRect(hit.SFX_ROW))
  equal((await sfx()).enabled, false, 'efeitos desligados')
  const silent = await effects()
  await click(Layout.playerNext); await click(Layout.playerPrevious); await page.waitForTimeout(200)
  equal(await effects(), silent, 'desligados, nenhum efeito')
  await page.mouse.move(5, 5); await ready(page); await sameAsFullRepaint('efeitos desligados')
  await click(hit.audioToggleRect(hit.SFX_ROW))

  // Rolagem pela roda e pelo teclado.
  await page.mouse.move(...center(Layout.mainPanel)); await page.mouse.wheel(0, 100); await ready(page)
  await press('End'); await page.mouse.move(5, 5); await ready(page); await sameAsFullRepaint('playlist no fim')
  await click(Layout.playerPause)
  equal(await playing(), [], 'pausado para os próximos passos')

  // Acrescentar um WAV: copiado para o navegador, não toca sozinho; repetido é ignorado.
  const file = { name: 'Meu Tom.wav', mimeType: 'audio/wav', buffer: wav(30) }
  const add = async () => {
    // A interceptação do seletor é ligada sem confirmação: um clique cedo demais abre o seletor nativo,
    // que no modo sem janela é cancelado na hora.
    const pending = page.waitForEvent('filechooser')
    await page.waitForTimeout(250)
    await page.mouse.click(...center(hit.addMusicRect()))
    const chooser = await pending
    await chooser.setFiles(file)
    await page.waitForTimeout(500); await ready(page)
  }
  await add()
  equal(await notice(), '1 música adicionada · 0,5 MB guardados neste navegador', 'aviso de espaço')
  equal([(await names()).length, (await names()).at(-1), (await copies()).length], [8, 'Meu Tom', 1], 'faixa e cópia guardadas')
  equal(await playing(), [], 'acrescentar não toca')
  await add()
  equal(await notice(), 'Essas músicas já estão na playlist', 'repetida')
  equal([(await names()).length, (await copies()).length], [8, 1], 'repetida não duplica')

  // Recarregar: tudo volta, nada toca. A faixa guardada toca a partir da cópia.
  const before = { music: await music(), sfx: await sfx() }
  await page.reload(); await ready(page); await page.waitForTimeout(300)
  equal({ music: await music(), sfx: await sfx() }, before, 'player depois de recarregar')
  equal([await playing(), await effects()], [[], 0], 'nada toca ao recarregar')
  await click(Layout.newBadge); await press('End')
  await click({ ...Layout.row(3), width: 200 }); await advancing()
  if (playsBlob) equal((await playing()).map(a => a.source), ['cópia'], 'toca a cópia guardada')
  await page.mouse.move(5, 5); await ready(page); await sameAsFullRepaint('faixa guardada tocando')

  // Remover: a cópia é apagada junto; música padrão removida não volta.
  await click(hit.closeRect(Layout.row(3)))
  await page.waitForTimeout(300)
  equal([(await names()).length, await copies()], [7, []], 'remover apaga a cópia')
  await press('Home')
  await click(hit.closeRect(Layout.row(0)))
  await page.reload(); await ready(page); await page.waitForTimeout(300)
  equal((await names()).length, 6, 'a música padrão removida não volta')

  // Teclado: Tab chega ao painel; Enter não remove, Espaço remove; Esc fecha a playlist.
  await click(Layout.newBadge); await page.mouse.move(5, 5)
  await click(Layout.logo)
  for (let i = 0; i < 10; i++) await press('Tab') // navegação ×3, campo, ADD, + Música, tocar, subir, descer, remover
  await sameAsFullRepaint('foco no remover')
  await press('Enter'); equal((await names()).length, 6, 'Enter não remove')
  await press(' '); equal((await names()).length, 5, 'Espaço remove')
  await press('Escape'); await press('Escape')
  await sameAsFullRepaint('playlist fechada')
  await click(Layout.row(0))
  equal(await playing(), [], 'fechada, o painel volta a ser o das tarefas')

  // Conflito entre abas, nos efeitos e na playlist: a atrasada pede para recarregar, continua pedindo depois
  // que o aviso passageiro expira e não sobrescreve.
  await click(Layout.newBadge)
  for (const [what, row, read] of [['efeitos', hit.SFX_ROW, sfx], ['playlist', hit.CONTROL_ROW, music]]) {
    const other = await open()
    await click(hit.audioMinusRect(row))
    const saved = await read()
    await click(Layout.newBadge, other)
    await click(hit.audioPlusRect(row), other); await other.waitForTimeout(400)
    equal(await notice(other), CONFLICT, `conflito de ${what} no rodapé`)
    await other.waitForTimeout(4500)
    equal(await notice(other), CONFLICT, `conflito de ${what} continua no rodapé`)
    equal(await read(), saved, `a aba atrasada não sobrescreve (${what})`)
    await other.close()
  }

  // Persistência: semear a playlist na abertura não pede; a primeira mudança de volume pede, uma vez.
  const quiet = await launch('profile-persist')
  await quiet.addInitScript(countPersist)
  const fresh = await open(quiet)
  const persistCalls = () => fresh.evaluate(() => window.__persist)
  await fresh.waitForTimeout(300)
  equal(await persistCalls(), 0, 'nenhum pedido de persistência ao semear a playlist')
  await click(Layout.newBadge, fresh)
  await click(hit.audioMinusRect(hit.CONTROL_ROW), fresh); await fresh.waitForTimeout(300)
  equal(await persistCalls(), 1, 'pedido depois de mudar o volume')
  await click(hit.audioMinusRect(hit.CONTROL_ROW), fresh); await fresh.waitForTimeout(300)
  equal(await persistCalls(), 1, 'um pedido por abertura')
  await fresh.close()

  // Banco da versão 1 (sem as músicas): sobe para a 2 sem perder nada.
  await click(Layout.newBadge) // fecha a playlist
  await click(Layout.textField); await page.keyboard.type('Antes do áudio'); await page.keyboard.press('Enter'); await ready(page)
  const old = [['state', await record('documents', 'state')]]
  const upgraded = await launch('v1')
  const seed = await upgraded.newPage(); watch(seed)
  await seed.goto(`${url}assets/music/playlist.txt`) // mesma origem, sem abrir o app
  await seed.evaluate(records => new Promise((resolve, reject) => {
    const request = indexedDB.open('mydiary', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('documents')
    request.onsuccess = () => {
      const db = request.result, tx = db.transaction('documents', 'readwrite')
      for (const [key, value] of records) tx.objectStore('documents').put(value, key)
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onerror = () => reject(tx.error)
    }
    request.onerror = () => reject(request.error)
  }), old)
  await seed.close()
  const reopened = await open(upgraded)
  await reopened.waitForTimeout(300)
  equal((await record('documents', 'state', reopened)).document.tasks, old[0][1].document.tasks, 'tarefas da versão 1')
  equal(await reopened.evaluate(async () => (await indexedDB.databases()).find(d => d.name === 'mydiary')?.version), 2, 'banco na versão 2')
  equal((await music(reopened)).tracks.length, 7, 'músicas padrão na primeira abertura com áudio')

  equal(errors, [], 'erros no navegador')
  console.log(`Áudio no ${engineName} ${context.browser()?.version() ?? 'n/d'}: ok; ${compared} estados com redesenho parcial idêntico à repintura completa${playsBlob ? '' : '; reprodução da música acrescentada não verificada'}${webAudio ? '' : '; SEM Web Audio: efeitos sonoros não verificados'}.`)
} finally {
  for (const context of contexts) await context.close()
  await server.close()
  await rm(profileRoot, { recursive: true, force: true })
}
