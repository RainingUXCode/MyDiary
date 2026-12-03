/*
 * Custo de cada quadro das animações (Chromium headless, 1397x742): DPR 1 e 2, CPU normal e 4× mais lenta (CDP).
 * Um quadro = MainScene.paint (redesenho parcial) + canvas sobreposto, com getImageData de 1 px para esvaziar a fila.
 * "Frio" é a primeira passagem, com bitmaps ainda não escalados; "aquecido" são as três seguintes.
 * Compara o p95 aquecido com o orçamento de docs/etapa7-plan.md. Só relata: nada reprova.
 * Uso: node tests/visual/measure-effects.mjs
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const root = process.cwd(), PORT = 4191, W = 1397, H = 742
const out = path.join(root, 'tests/visual/reports/etapa7')
const model = JSON.parse(await readFile(path.join(root, 'tests/fixtures/java/screens/tasks-notes-max.json'), 'utf8'))
const player = JSON.parse(await readFile(path.join(root, 'tests/reference-java/etapa6-states.json'), 'utf8')).find(s => s.id === 'footer-playing').player
const LIGHT = { normal: 8, slow: 33 }, HEAVY = { normal: 16, slow: 50 }
const SCENARIOS = [
  { id: 'linha criada', kind: 'created', budget: LIGHT }, { id: 'linha concluída', kind: 'completed', budget: LIGHT },
  { id: 'linha excluída', kind: 'deleted', budget: LIGHT }, { id: 'anel do player', kind: 'music', budget: LIGHT },
  { id: 'rodapé: troca', kind: 'slide', budget: LIGHT }, { id: 'rodapé: letreiro', kind: 'marquee', budget: LIGHT },
  { id: 'estrela', kind: 'star', budget: HEAVY }, { id: 'medalha', kind: 'medal', budget: HEAVY }, { id: 'conquista máxima', kind: 'max', budget: HEAVY },
]

async function measure(page, kind) {
  return page.evaluate(async ([source, player, kind]) => {
    const [{ MainScene }, { SpriteCache }, { CelebrationScene }, { EffectLayer }, { restingView }, { FooterRotation, minimumVisibleMillis, staticFooter }, { footerOverflow }, { loadFonts }] = await Promise.all([
      import('/src/ui/main-scene.ts'), import('/src/ui/sprite-cache.ts'), import('/src/ui/celebration-scene.ts'), import('/src/ui/anim/effect-layer.ts'),
      import('/src/ui/scene-view.ts'), import('/src/ui/footer-rotation.ts'), import('/src/ui/player-scene.ts'), import('/src/ui/fonts.ts'),
    ])
    const model = structuredClone(source)
    model.player = kind === 'marquee' ? { ...player, title: 'Uma canção com um título comprido demais para caber de uma vez no rodapé do caderno' } : player
    document.body.replaceChildren(); document.body.style.margin = '0'
    const canvas = document.createElement('canvas'), overlay = document.createElement('canvas')
    for (const node of [canvas, overlay]) node.style.cssText = 'position:absolute;left:0;top:0;width:1397px;height:742px'
    document.body.append(canvas, overlay)
    await loadFonts()
    const sprites = new SpriteCache(), scene = new MainScene(sprites), celebrations = new CelebrationScene(sprites)
    await sprites.loadAll()
    const measureContext = document.createElement('canvas').getContext('2d')
    const flush = () => { for (const node of [canvas, overlay]) node.getContext('2d').getImageData(0, 0, 1, 1) }
    let clock = 1000
    const pass = async () => {
      const rotation = new FooterRotation(), layer = new EffectLayer(() => clock)
      const rotate = (now, silent) => {
        const m = silent ? { ...model, player: { ...model.player, playing: false } } : model
        const overflow = () => footerOverflow(measureContext, rotation.shownLine())
        rotation.update(now, m, undefined, minimumVisibleMillis(overflow()))
        const view = rotation.update(now, m, undefined, minimumVisibleMillis(overflow()))
        return { view, now, moving: rotation.animating(now) }
      }
      const footerScenario = kind === 'slide' || kind === 'marquee'
      const start = clock += 100_000
      const rest = footerScenario ? rotate(start, true) : { view: staticFooter(model), now: 0, moving: false }
      await scene.paint(canvas, model, { ...restingView(), footer: rest }, undefined, true); await celebrations.paint(overlay, model, undefined); flush()
      let from = start, duration
      if (footerScenario) {
        rotate(start + 20_000, false) // a música entra no rodapé: a troca começa aqui
        from = start + 20_000 + (kind === 'slide' ? 0 : 400)
        duration = kind === 'slide' ? 400 : 5000
      } else {
        if (kind === 'created') layer.taskCreated(model.tasks[2].id)
        else if (kind === 'completed') layer.taskCompleted(model.tasks[2].id)
        else if (kind === 'deleted') layer.taskDeleted(model.tasks[1], 1)
        else if (kind === 'music') layer.musicState(true)
        else if (kind === 'star') layer.star(2)
        else layer.medal(kind === 'max' ? 'MAX' : 'GOLD')
        duration = layer.active()[0].duration
      }
      const times = []
      for (let t = 0; t <= duration + 17; t += 1000 / 60) {
        clock = from + t
        const began = performance.now()
        const footer = footerScenario ? rotate(clock, false) : rest
        const list = layer.active(), effects = list.length ? { list, now: clock } : undefined
        await scene.paint(canvas, model, { ...restingView(), footer, effects })
        await celebrations.paint(overlay, model, effects)
        flush()
        times.push(performance.now() - began)
      }
      clock = from + duration
      return times
    }
    const cold = await pass(), warm = []
    for (let i = 0; i < 3; i++) warm.push(...await pass())
    return { cold, warm }
  }, [model, player, kind])
}

const percentile = (values, p) => { const s = [...values].sort((a, b) => a - b); return Math.round(s[Math.min(s.length - 1, Math.ceil(s.length * p) - 1)] * 10) / 10 }
const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: PORT, strictPort: true } })
const rows = []
let version
try {
  await server.listen()
  const browser = await chromium.launch(); version = browser.version()
  for (const dpr of [1, 2]) for (const cpu of [1, 4]) for (const scenario of SCENARIOS) {
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr })
    const page = await context.newPage()
    await page.goto(`http://127.0.0.1:${PORT}/tests/browser/index.html`)
    const cdp = await context.newCDPSession(page)
    await measure(page, scenario.kind) // compila os módulos no Vite; descartado
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
    const { cold, warm } = await measure(page, scenario.kind)
    const budget = cpu === 1 ? scenario.budget.normal : scenario.budget.slow
    const row = { scenario: scenario.id, dpr, cpu, frames: warm.length, median: percentile(warm, .5), p95: percentile(warm, .95), max: percentile(warm, 1),
      coldP95: percentile(cold, .95), coldMax: percentile(cold, 1), budget, within: percentile(warm, .95) <= budget }
    rows.push(row)
    console.log(`DPR ${dpr} CPU ${cpu}× ${scenario.id}: p95 ${row.p95} ms (orçamento ${budget}) frio máx ${row.coldMax}`)
    await context.close()
  }
  await browser.close()
} finally {
  await server.close()
}
await mkdir(out, { recursive: true })
const machine = `Chromium ${version} headless; ${os.cpus()[0].model.trim()}; ${os.type()} ${os.release()}`
await writeFile(path.join(out, 'performance.json'), JSON.stringify({ machine, rows }, null, 2) + '\n')
const table = rows.map(r => `| ${r.scenario} | ${r.dpr} | ${r.cpu}× | ${r.median} | ${r.p95} | ${r.max} | ${r.coldMax} | ${r.budget} | ${r.within ? 'sim' : '**não**'} |`)
await writeFile(path.join(out, 'performance.md'), `# Etapa 7 — custo por quadro (ms)\n\n${machine}. Gerado por tests/visual/measure-effects.mjs.\n\n| Animação | DPR | CPU | mediana | p95 | máx | máx frio | orçamento (p95) | dentro |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n${table.join('\n')}\n`)
console.log(`${rows.filter(r => !r.within).length} de ${rows.length} fora do orçamento`)
