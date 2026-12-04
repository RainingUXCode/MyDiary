/*
 * Larguras de texto e caixas de tinta em cada motor contra o Java, com a tolerância de 1 px.
 * Larguras: width() do app (src/ui/text-painter.ts) para cada cadeia da sonda Java, em pixels do dispositivo.
 * Caixas: as 312 de measurements.json gerado por measure-visual.mjs em cada motor.
 * Uso (de web/): BROWSER=firefox VISUAL_OUT=.tmp/e4-firefox node tests/visual/measure-visual.mjs (idem webkit)
 *                node tests/visual/text-browsers.mjs chromium=tests/visual/reports/etapa4 firefox=.tmp/e4-firefox webkit=.tmp/e4-webkit
 * Só relata: nada reprova.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'
import * as playwright from 'playwright'

const root = process.cwd(), port = 4189, EDGES = ['left', 'right', 'top', 'bottom']
const probe = JSON.parse(await readFile(path.join(root, 'tests/fixtures/java/text-metrics.json'), 'utf8'))
const runs = process.argv.slice(2).map(arg => arg.split('='))
const server = await createServer({ configFile: path.join(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port, strictPort: true } })
const boxes = new Map()
try {
  await server.listen()
  for (const [name, dir] of runs) {
    const browser = await playwright[name].launch(), page = await browser.newPage()
    await page.goto(`http://127.0.0.1:${port}/tests/browser/index.html`)
    const widths = await page.evaluate(async strings => {
      const [{ width, prepareTextContext }, { loadFonts }] = await Promise.all([import('/src/ui/text-painter.ts'), import('/src/ui/fonts.ts')])
      await loadFonts()
      const ctx = document.createElement('canvas').getContext('2d')
      return strings.map(s => {
        const text = s.text.replaceAll('✓', '✔') // como o rodapé do app (e o Java)
        ctx.setTransform(s.scale, 0, 0, s.scale, 0, 0); prepareTextContext(ctx)
        return Math.abs(width(ctx, text, `700 ${s.size}px "Cloud Soft Bold"`) - s.stringBoundsWidth) * s.scale
      })
    }, probe.strings)
    await browser.close()
    const wide = widths.flatMap((d, i) => d > 1 + 1e-6 ? [`   ${probe.strings[i].text} @ ${probe.strings[i].size} × ${probe.strings[i].scale}: ${d.toFixed(3)} px`] : [])
    const rows = JSON.parse(await readFile(path.join(root, dir, 'measurements.json'), 'utf8')).inkBoxes
    boxes.set(name, rows)
    const over = rows.filter(r => !r.missing && EDGES.some(f => r.errorAfter[f] === null || r.errorAfter[f] > 1))
    console.log(`${name}: larguras ${widths.length}, acima de 1 px: ${widths.filter(d => d > 1 + 1e-6).length}, máx ${Math.max(...widths).toFixed(3)} px`)
    for (const line of wide) console.log(line)
    console.log(`${name}: caixas ${rows.length}, ausentes ${rows.filter(r => r.missing).length}, alguma borda acima de 1 px: ${over.length}`)
    for (const r of over) console.log(`   ${r.state} ${r.viewport} ${r.region} erro L/R/T/B ${EDGES.map(f => r.errorAfter[f]).join('/')}`)
  }
  const base = boxes.get('chromium')
  for (const [name, rows] of boxes) {
    if (name === 'chromium' || !base) continue
    const gap = rows.map((r, i) => r.missing ? 0 : Math.max(...EDGES.map(f => Math.abs(r.web[f] - base[i].web[f]))))
    console.log(`${name} × chromium: caixas iguais ${gap.filter(g => g === 0).length}, a 1 px ${gap.filter(g => g === 1).length}, a mais ${gap.filter(g => g > 1).length}`)
  }
} finally {
  await server.close()
}
