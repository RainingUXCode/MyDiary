// Roteiro da Etapa 5 no Chromium: usa o app pelo ponteiro e pelo teclado, recarrega e confere o que
// ficou no IndexedDB. Também compara o redesenho parcial com uma repintura completa do mesmo estado.
import { createHash } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createServer } from 'vite'
import * as playwright from 'playwright'

// BROWSER=firefox ou webkit roda o mesmo roteiro nos outros motores.
const engineName = process.env.BROWSER ?? 'chromium', engine = playwright[engineName]
const root = process.cwd()
const profileRoot = await mkdtemp(path.join(tmpdir(), 'mydiary-interaction-'))
const port = 4188
const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), server: { host: '127.0.0.1', port, strictPort: true } })
const size = { width: 1397, height: 742 } // escala 1: coordenadas lógicas = coordenadas da página
let context
const errors = []

const check = (condition, message) => { if (!condition) throw new Error(message) }
const equal = (actual, expected, message) => check(JSON.stringify(actual) === JSON.stringify(expected), `${message}: ${JSON.stringify(actual)} ≠ ${JSON.stringify(expected)}`)

try {
  await server.listen()
  const { Layout } = await server.ssrLoadModule('/src/ui/layout.ts')
  const { checkRect, closeRect, toggleRect, noteCloseRect } = await server.ssrLoadModule('/src/ui/scene-hit.ts')
  const url = `http://127.0.0.1:${port}/`
  context = await engine.launchPersistentContext(path.join(profileRoot, 'profile'), { headless: true, viewport: size, deviceScaleFactor: 1 })

  const watch = page => {
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('dialog', d => { errors.push(`diálogo: ${d.message()}`); void d.accept() })
  }
  // "Em repouso": depois da pausa, o quadro inteiro já foi refeito.
  const ready = async page => {
    await page.waitForTimeout(40)
    await page.waitForSelector('canvas[data-ready="true"][data-settled="true"]')
  }
  const open = async () => { const page = await context.newPage(); watch(page); await page.goto(url); await ready(page); return page }
  let page = await open()

  const center = r => [r.x + r.width / 2, r.y + r.height / 2]
  const click = async (r, target = page) => { await target.mouse.click(...center(r)); await ready(target) }
  const hover = async r => { await page.mouse.move(...center(r)); await ready(page) }
  const press = async key => { await page.keyboard.press(key); await ready(page) }
  const type = async (text, target = page) => { await target.keyboard.type(text); await ready(target) }
  const stored = key => page.evaluate(async name => {
    const db = await new Promise((resolve, reject) => { const r = indexedDB.open('mydiary'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })
    try {
      return await new Promise((resolve, reject) => {
        const r = db.transaction('documents').objectStore('documents').get(name)
        r.onsuccess = () => resolve(r.result?.document); r.onerror = () => reject(r.error)
      })
    } finally { db.close() }
  }, key)
  const tasks = async () => (await stored('state'))?.tasks ?? []
  const titles = async () => (await tasks()).map(t => t.title)
  const notes = async () => (await stored('notes'))?.notes.map(n => n.text) ?? []
  const mode = () => page.getAttribute('main', 'data-render-state')
  const notice = (target = page) => target.textContent('p[aria-live]')

  // Hashes do canvas durante mais de um ciclo do cursor (aceso e apagado). Com um letreiro correndo no
  // rodapé, a área dele (y ≥ 610) fica de fora: ela nunca está em repouso.
  const hashes = async (withoutFooter = false) => {
    const seen = new Set()
    for (let i = 0; i < 9; i++) {
      seen.add(createHash('sha256').update(await page.evaluate(crop => {
        const canvas = document.querySelector('canvas')
        if (!crop) return canvas.toDataURL()
        const copy = Object.assign(document.createElement('canvas'), { width: canvas.width, height: 610 })
        copy.getContext('2d').drawImage(canvas, 0, 0)
        return copy.toDataURL()
      }, withoutFooter)).digest('hex').slice(0, 16))
      await page.waitForTimeout(140)
    }
    return [...seen].sort()
  }
  let compared = 0
  const sameAsFullRepaint = async (name, withoutFooter = false) => {
    const partial = await hashes(withoutFooter)
    await page.setViewportSize({ ...size, width: size.width + 1 }); await ready(page)
    await page.setViewportSize(size); await ready(page)
    equal(partial, await hashes(withoutFooter), `redesenho parcial diferente da repintura completa (${name})`)
    compared++
  }

  // Criar: título vazio avisa; Enter e botão ADD criam.
  await click(Layout.add)
  equal(await notice(), 'Escreva um título para a tarefa', 'aviso de título vazio')
  await click(Layout.textField)
  await type('Ação número 1'); await press('Enter')
  await type('Tarefa 2'); await click(Layout.add)
  await click(Layout.textField)
  for (let i = 3; i <= 7; i++) { await type(`Tarefa ${i}`); await press('Enter') }
  await sameAsFullRepaint('campo em foco')
  equal(await titles(), ['Ação número 1', 'Tarefa 2', 'Tarefa 3', 'Tarefa 4', 'Tarefa 5', 'Tarefa 6', 'Tarefa 7'], 'tarefas criadas')
  equal((await stored('state')).taskPage, 1, 'a sétima tarefa abre a segunda página')
  equal(await page.inputValue('input[data-field="task"]'), '', 'campo limpo depois de criar')

  // Paginar.
  await hover(Layout.taskPagePrevious); await sameAsFullRepaint('hover na seta')
  await click(Layout.taskPagePrevious)
  equal((await stored('state')).taskPage, 0, 'volta para a primeira página')

  // Concluir e excluir, com os estados de ponteiro.
  await hover(checkRect(Layout.row(0))); await sameAsFullRepaint('hover em marcar')
  await page.mouse.down(); await ready(page); await sameAsFullRepaint('marcar pressionado')
  await page.mouse.up(); await ready(page)
  equal((await tasks())[0].completed, true, 'tarefa concluída')
  await page.mouse.move(...center(checkRect(Layout.row(1)))); await page.mouse.down()
  await page.mouse.move(5, 5); await page.mouse.up(); await ready(page)
  equal((await tasks())[1].completed, false, 'soltar fora do alvo não age')
  await click(closeRect(Layout.row(1)))
  equal((await titles()).length, 6, 'tarefa excluída')
  await hover(Layout.add); await sameAsFullRepaint('hover em ADD')

  // Teclado: Tab até a navegação, Enter ativa, Esc limpa o foco.
  await page.mouse.move(5, 5)
  await click(Layout.logo)
  await press('Tab'); await press('Tab'); await sameAsFullRepaint('anel de foco na navegação')
  await press('Enter')
  equal(await mode(), 'OBSERVERS', 'Enter no foco abre os observadores')
  await press('Escape'); await sameAsFullRepaint('sem foco')

  // Observadores.
  await click(toggleRect(Layout.card(1)))
  equal((await stored('settings')).observers.COUNTER, false, 'observador desligado e salvo')
  await sameAsFullRepaint('observador desligado')

  // Histórico: rolagem pela roda e pelo teclado, depois limpar.
  await click(Layout.navRecord)
  equal(await mode(), 'HISTORY', 'painel do histórico')
  await page.mouse.move(...center(Layout.mainPanel)); await page.mouse.wheel(0, 200); await ready(page)
  await sameAsFullRepaint('histórico rolado')
  await press('End'); await sameAsFullRepaint('fim do histórico')
  const historyBefore = (await stored('state')).history.length
  check(historyBefore > 6, 'o histórico deveria ter mais de seis linhas')

  // Bilhetes: criar, editar, excluir.
  await click(Layout.noteAddRect(0))
  await type('Comprar pão'); await sameAsFullRepaint('bilhete novo em edição')
  await press('Enter')
  equal(await notes(), ['Comprar pão'], 'bilhete criado')
  await click(Layout.noteAddRect(1)); await type('Descartar'); await press('Escape')
  equal(await notes(), ['Comprar pão'], 'Esc descarta o bilhete novo')
  await click(Layout.noteAddRect(1)); await type('Segundo'); await press('Enter')
  await page.mouse.click(Layout.noteRect(0).x + 20, Layout.noteRect(0).y + 17); await ready(page)
  await press('End'); await type(' e leite'); await press('Enter')
  equal(await notes(), ['Comprar pão e leite', 'Segundo'], 'bilhete editado')
  await hover(Layout.noteRect(1)); await sameAsFullRepaint('hover no bilhete')
  await click(noteCloseRect(Layout.noteRect(1)))
  equal(await notes(), ['Comprar pão e leite'], 'bilhete excluído')

  await click(Layout.clear)
  equal((await stored('state')).history.length, 0, 'histórico limpo')

  // Texto cortado: tooltip e letreiro.
  await click(Layout.navList)
  await click(Layout.textField)
  const long = 'W'.repeat(60)
  await type(long); await press('Enter')
  if ((await stored('state')).taskPage === 0) await click(Layout.taskPageNext)
  const longRow = Layout.row((await titles()).indexOf(long) % 6)
  await click(Layout.logo)
  await hover(longRow)
  equal(await page.getAttribute('canvas', 'title'), long, 'tooltip do título cortado')
  const moving = await hashes(true); await page.waitForTimeout(700)
  check((await hashes(true)).some(h => !moving.includes(h)), 'o letreiro deveria se mover')
  await page.mouse.move(5, 5); await ready(page); await sameAsFullRepaint('depois do letreiro', true) // o rodapé anuncia o título longo e também corre

  // Recarregar: tudo permanece.
  const before = { state: await stored('state'), notes: await notes(), settings: await stored('settings') }
  await page.reload(); await ready(page)
  await page.waitForTimeout(200)
  equal({ state: await stored('state'), notes: await notes(), settings: await stored('settings') }, before, 'dados depois de recarregar')
  await click(Layout.textField); await type('Depois de recarregar'); await press('Enter')
  equal((await titles()).length, 8, 'criar depois de recarregar')
  equal(await notice(), '', 'sem aviso de falha depois de recarregar')

  // Conflito entre abas no documento notes: a aba atrasada avisa e não sobrescreve.
  const other = await open()
  await click(Layout.noteAddRect(1)); await type('Da primeira aba'); await press('Enter')
  await click(Layout.noteAddRect(1), other); await type('Da segunda aba', other)
  await other.keyboard.press('Enter'); await other.waitForTimeout(400)
  equal(await notice(other), 'Falha ao salvar os bilhetes: a mudança ainda não está no disco', 'conflito de bilhetes no rodapé')
  equal(await notes(), ['Comprar pão e leite', 'Da primeira aba'], 'a aba atrasada não sobrescreve')

  equal(errors, [], 'erros no navegador')
  console.log(`Interação no ${engineName} ${context.browser()?.version() ?? 'n/d'}: ok; ${compared} estados com redesenho parcial idêntico à repintura completa.`)
} finally {
  await context?.close()
  await server.close()
  await rm(profileRoot, { recursive: true, force: true })
}
