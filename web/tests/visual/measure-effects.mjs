/*
 * Custo de cada quadro das animações (Chromium headless, 1397x742): DPR 1 e 2, CPU normal e 4× mais lenta (CDP).
 * Um quadro = MainScene.paint (redesenho parcial) + canvas sobreposto, com getImageData de 1 px para esvaziar a fila
 * (o tempo é anotado em duas partes: pintura e esvaziamento). Cada execução usa uma página nova: uma passagem "fria"
 * (bitmaps ainda não escalados) e uma "aquecida", a que vale. Os casos são intercalados entre as execuções.
 * De cada execução saem mediana e p95 dos quadros; o caso é a mediana das execuções, com a dispersão do p95.
 * Compara com o orçamento de docs/etapa7-plan.md. Só relata: nada reprova.
 * Uso: node tests/visual/measure-effects.mjs   (RUNS=15, MEASURE_ROOT=outra cópia de web/, MEASURE_OUT=pasta, ONLY=trecho)
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const root = path.resolve(process.env.MEASURE_ROOT ?? process.cwd()), PORT = 4191, W = 1397, H = 742
const out = path.resolve(process.env.MEASURE_OUT ?? 'tests/visual/reports/etapa7')
const RUNS = Number(process.env.RUNS ?? 15)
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
        const painted = performance.now()
        flush()
        const ended = performance.now()
        times.push({ ms: ended - began, paint: painted - began, flush: ended - painted })
      }
      clock = from + duration
      return times
    }
    await celebrations.warm?.(overlay) // o app prepara a primeira comemoração depois de abrir
    const cold = await pass()
    return { cold, warm: await pass() }
  }, [model, player, kind])
}

const percentile = (values, p) => { const s = [...values].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.max(0, Math.ceil(s.length * p) - 1))] }
const round = value => Math.round(value * 10) / 10
const cases = []
for (const dpr of [1, 2]) for (const cpu of [1, 4]) for (const scenario of SCENARIOS) {
  if (!process.env.ONLY || scenario.id.includes(process.env.ONLY)) cases.push({ dpr, cpu, scenario, runs: [] })
}
const summary = c => {
  const of = key => c.runs.map(r => r[key]), p95s = of('p95'), p95 = percentile(p95s, .5)
  const budget = c.cpu === 1 ? c.scenario.budget.normal : c.scenario.budget.slow
  return { scenario: c.scenario.id, dpr: c.dpr, cpu: c.cpu, runs: c.runs.length, median: round(percentile(of('median'), .5)), p95: round(p95),
    p95Min: round(Math.min(...p95s)), p95Max: round(Math.max(...p95s)), p95Q1: round(percentile(p95s, .25)), p95Q3: round(percentile(p95s, .75)),
    spread: Math.round((percentile(p95s, .75) - percentile(p95s, .25)) / 2 / p95 * 100),
    worst: Math.round(Math.max(...p95s.map(v => Math.abs(v - p95))) / p95 * 100),
    paint: round(percentile(of('paint'), .5)), flush: round(percentile(of('flush'), .5)),
    coldMax: round(percentile(of('coldMax'), .5)), coldWorst: round(Math.max(...of('coldMax'))), budget, within: p95 <= budget }
}
const server = await createServer({ root, configFile: path.join(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: PORT, strictPort: true } })
await mkdir(out, { recursive: true })
let version
const save = async () => {
  const rows = cases.filter(c => c.runs.length).map(summary)
  const machine = `Chromium ${version} headless; ${os.cpus()[0].model.trim()}; ${os.type()} ${os.release()}`
  await writeFile(path.join(out, 'performance.json'), JSON.stringify({ machine, rows, runs: cases.map(c => ({ scenario: c.scenario.id, dpr: c.dpr, cpu: c.cpu, runs: c.runs })) }) + '\n')
  const table = rows.map(r => `| ${r.scenario} | ${r.dpr} | ${r.cpu}× | ${r.median} | ${r.p95} | ${r.p95Q1}–${r.p95Q3} | ${r.p95Min}–${r.p95Max} | ±${r.spread}% | ${r.paint} + ${r.flush} | ${r.coldMax} (${r.coldWorst}) | ${r.budget} | ${r.within ? 'sim' : '**não**'} |`)
  await writeFile(path.join(out, 'performance.md'), `# Etapa 7 — custo por quadro (ms)

${machine}. Gerado por tests/visual/measure-effects.mjs: ${RUNS} execuções por caso, página nova em cada uma.
Mediana e p95 são medianas das execuções; "±" é metade da faixa interquartil do p95; "pintura + esvaziamento" são as medianas de cada parte.

| Animação | DPR | CPU | mediana | p95 | p95 quartis | p95 mín–máx | ± | pintura + esvaz. | máx frio (pior) | orçamento | dentro |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
${table.join('\n')}
`)
  return rows
}
try {
  await server.listen()
  const browser = await chromium.launch(); version = browser.version()
  for (let run = 0; run < RUNS; run++) {
    for (const c of cases) {
      const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: c.dpr })
      const page = await context.newPage()
      await page.goto(`http://127.0.0.1:${PORT}/tests/browser/index.html`)
      const cdp = await context.newCDPSession(page)
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: c.cpu })
      const { cold, warm } = await measure(page, c.scenario.kind)
      c.runs.push({ median: percentile(warm.map(f => f.ms), .5), p95: percentile(warm.map(f => f.ms), .95), max: Math.max(...warm.map(f => f.ms)),
        paint: percentile(warm.map(f => f.paint), .5), flush: percentile(warm.map(f => f.flush), .5), coldMax: Math.max(...cold.map(f => f.ms)),
        frames: warm.map(f => [round(f.paint), round(f.flush)]) })
      await context.close()
    }
    await save()
    console.log(`execução ${run + 1}/${RUNS} ${new Date().toISOString()}`)
  }
  await browser.close()
} finally {
  await server.close()
}
const rows = await save()
console.log(`${rows.filter(r => !r.within).length} de ${rows.length} fora do orçamento`)
