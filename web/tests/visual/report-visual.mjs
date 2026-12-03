import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { decodePng } from './png.mjs'

/*
 * Gera measurement-report.md a partir de measurements.json e dos registros de experimento.
 * Rodada 3 da Etapa 4: lápis do campo, retângulo dos ícones de navegação, contorno/preenchimento dos
 * rótulos (cobertura geométrica do texto) e compostos Java | Web | diff. “Antes” = commit c5a6adb (pre-pencil-nav/).
 */
const dir = path.join(process.cwd(), 'tests/visual/reports/etapa4')
const m = JSON.parse(await readFile(path.join(dir, 'measurements.json'), 'utf8'))
const n = (v, d = 2) => v === null || v === undefined ? '—' : Number(v).toFixed(d)
const pct = (v) => `${n(v)}%`
const box = (b) => b.left === null ? '—' : `${b.left}/${b.right}/${b.top}/${b.bottom}`
const err = (e) => ['left', 'right', 'top', 'bottom'].map(f => e[f] ?? '—').join('/')
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map((_, i) => i < 2 ? '---' : '---:').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n')
const sizes = ['1397x742', '1920x1080']
const edges = ['left', 'right', 'top', 'bottom']
const inkRows = m.inkBoxes.filter(r => !r.missing)
const within = (rows, which, fields) => rows.filter(r => fields.every(f => r[which][f] !== null && r[which][f] <= 1)).length
const meanOf = (rows, k) => rows.reduce((s, x) => s + x[k], 0) / (rows.length || 1)

// Itens 1–3: elementos tratados nesta rodada, erro médio/canal da região (média entre os estados em que aparece).
const ported = [
  ['1', 'Lápis do campo de texto', 'input-pencil', 'ProceduralArt.pencil: rotação 40°, escala h/30, corpo #F06FA0, reflexo #FFB6D0, madeira #FBD9A8, ponta e traço #8E2A5C (1,7), topo #FF9CBB'],
  ['2', 'Ícone LIST (coração)', 'nav-list-icon', 'MainScene.navButton: fitInside(icon, iconGuide); grupo centrado pela largura visual do texto'],
  ['2', 'Ícone ALERTS (estrela)', 'nav-alerts-icon', 'idem'],
  ['2', 'Ícone RECORD (livro)', 'nav-record-icon', 'idem'],
  ['3', 'Rótulo LIST', 'nav-list-label', 'TextPainter.draw: forma única, traço 5 (CAP/JOIN_ROUND) #B02A60 opaco, depois preenchimento branco'],
  ['3', 'Rótulo ALERTS', 'nav-alerts-label', 'idem, contorno #6B2C91'],
  ['3', 'Rótulo RECORD', 'nav-record-label', 'idem, contorno #8A3A10'],
]
const portedRows = ported.flatMap(([item, label, name, source, state]) => sizes.map(v => {
  const rows = m.regions.filter(r => r.name === name && r.viewport === v && (!state || r.state === state) && r.pixels > 0)
  return [item, label, v, rows.length, n(meanOf(rows, 'beforeMeanChannelError')), n(meanOf(rows, 'meanChannelError')), source]
}))
const inkOf = (region, state) => sizes.map(v => {
  const rows = inkRows.filter(r => r.region === region && r.viewport === v && (!state || r.state === state))
  if (!rows.length) return null
  const maxOf = (which) => Math.max(...rows.flatMap(x => edges.map(f => x[which][f] ?? 0)))
  return [region + (state ? ` (${state})` : ''), v, rows.length, box(rows[0].java), box(rows[0].before), box(rows[0].web), maxOf('errorBefore'), maxOf('errorAfter')]
})
const portedInkTable = table(['Texto', 'Tamanho', 'Ocorrências', 'Java L/R/T/B', 'Web antes', 'Web depois', 'Máx. erro de borda antes', 'depois'],
  [...inkOf('nav-list'), ...inkOf('nav-observers'), ...inkOf('nav-history')].filter(Boolean))
const crops = m.crops.filter(c => c.startsWith('diag-')), worst = m.crops.filter(c => c.startsWith('worst-'))
const cropGroup = (prefixes) => crops.filter(c => prefixes.some(p => c.startsWith(`diag-${p}-`))).map(c => `- [${c}](${c})`).join('\n')

// Item 5: bordas, piso, ranking, distribuições, totais
const inkSummaryTable = (key) => table(['Limite', 'Antes média', 'Antes p95', 'Antes máx.', 'Depois média', 'Depois p95', 'Depois máx.'],
  Object.entries(m.inkSummary[key]).map(([f, s]) => [f, n(s.before.mean), s.before.p95, s.before.max, n(s.after.mean), s.after.p95, s.after.max]))
const within1 = sizes.map(v => {
  const rows = inkRows.filter(r => r.viewport === v)
  return [v, rows.length, within(rows, 'errorBefore', ['left', 'right']), within(rows, 'errorAfter', ['left', 'right']), within(rows, 'errorBefore', ['top', 'bottom']), within(rows, 'errorAfter', ['top', 'bottom']), within(rows, 'errorBefore', edges), within(rows, 'errorAfter', edges)]
})
const causes = {
  'task-5': 'Não é o texto: a janela de tinta inclui a borda rosa da base de tarefa concluída (TASK_DONE), cuja cor fica a 59–62 níveis de INK_DONE (#C27A9C). Na linha y=696 o sprite redimensionado difere 3–5 níveis do Java e cruza a tolerância de 60; por isso a “largura” medida é 514 px, não a do título (~261 px). A borda do texto em si está dentro de 1 px.',
}
const over1 = (() => {
  const g = new Map()
  for (const r of inkRows.filter(r => edges.some(f => r.errorAfter[f] === null || r.errorAfter[f] > 1))) { const k = `${r.viewport}|${r.state}|${r.region}`; g.set(k, [...(g.get(k) ?? []), r]) }
  if (!g.size) return '_Nenhum: todos os textos estão a no máximo 1 px do Java nas quatro bordas._'
  return table(['Tamanho', 'Estado', 'Texto', 'Erro L/R/T/B', 'Java L/R/T/B', 'Web L/R/T/B', 'Causa'], [...g.entries()].map(([k, rows]) => {
    const [v, state, id] = k.split('|'), r = rows[0]
    return [v, state, `${id} (“${r.text}”)`, err(r.errorAfter), box(r.java), box(r.web), causes[id] ?? '—']
  }))
})()
const floorTable = table(['Estado/tamanho', 'Erro médio/canal', 'Pixels iguais', 'Pixels com Δ = 1', 'Pixels com Δ ≥ 2', 'Erro médio se Δ = 1 fosse 0', 'Parcela do erro vinda de Δ = 1'],
  m.totals.map(t => { const a = t.after, eq = 100 - a.differentPercent
    return [`${t.state} ${t.viewport}`, n(a.meanChannelError, 3), pct(eq), pct(a.oneLevelPercent), pct(a.differentPercent - a.oneLevelPercent), n(a.meanWithoutOneLevel, 3), pct(100 * (a.meanChannelError - a.meanWithoutOneLevel) / a.meanChannelError)] }))
const sc = m.spriteCheck.summary
const spriteTable = table(['Classe (alfa da moldura)', 'Pixels', 'Java ≠ Web', 'Máx. Δ', 'Java = composição pré-multiplicada', 'Web = composição pré-multiplicada', 'Web = composição direta'],
  Object.entries(sc).map(([k, s]) => [k, s.pixels, s.javaVsWebDifferent, s.javaVsWebMax, `${s.javaMatchesPremultipliedComposite}/${s.pixels}`, `${s.webMatchesPremultipliedComposite}/${s.pixels}`, `${s.webMatchesStraightComposite}/${s.pixels}`]))
const ranking = [...m.regions].sort((a, b) => b.meanChannelError - a.meanChannelError).slice(0, 25)
const rankingTable = table(['#', 'Estado/tamanho', 'Região', 'Tipo', 'Erro médio/canal (antes → depois)', 'p95', 'Máx.', 'Pixels >16', 'Pixels >48', 'Diferença estrita'],
  ranking.map((r, i) => [i + 1, `${r.state} ${r.viewport}`, r.name, r.category, `${n(r.beforeMeanChannelError, 3)} → ${n(r.meanChannelError, 3)}`, r.p95ChannelError, r.maxChannelDelta, pct(r.pixelsOver16Percent), pct(r.pixelsOver48Percent), pct(r.differentPercent)]))
const totalsTable = table(['Estado/tamanho', 'Erro médio/canal antes', 'depois', 'p95 antes', 'depois', 'Pixels >16 antes', 'depois', 'Pixels >48 antes', 'depois', 'Diferença estrita antes', 'depois'],
  m.totals.map(t => [`${t.state} ${t.viewport}`, n(t.before.meanChannelError, 3), n(t.after.meanChannelError, 3), t.before.p95ChannelError, t.after.p95ChannelError, pct(t.before.pixelsOver16Percent), pct(t.after.pixelsOver16Percent), pct(t.before.pixelsOver48Percent), pct(t.after.pixelsOver48Percent), pct(t.before.differentPercent), pct(t.after.differentPercent)]))
const distTable = table(['Tamanho', 'Tipo', 'Regiões', 'Mín. antes → depois', 'Mediana', 'p95', 'Máx.'],
  Object.entries(m.distributions).map(([k, d]) => { const [v, c] = k.split(':'); return [v, c, d.after.count, `${n(d.before.min, 3)} → ${n(d.after.min, 3)}`, `${n(d.before.median, 3)} → ${n(d.after.median, 3)}`, `${n(d.before.p95, 3)} → ${n(d.after.p95, 3)}`, `${n(d.before.max, 3)} → ${n(d.after.max, 3)}`] }))
const inkFullTable = table(['Estado/tamanho', 'Texto', 'Java L/R/T/B', 'Web antes L/R/T/B', 'Web depois L/R/T/B', 'Erro antes L/R/T/B', 'Erro depois L/R/T/B', 'Altura Java/antes/depois'],
  inkRows.map(r => [`${r.state} ${r.viewport}`, r.region, box(r.java), box(r.before), box(r.web), err(r.errorBefore), err(r.errorAfter), `${r.java.height ?? '—'}/${r.before.height ?? '—'}/${r.web.height ?? '—'}`]))
const visualTable = table(['Escala S', 'Textos', 'x visual: regra anterior (actualBoundingBox)', 'regra atual (tinta 1000 px, 26.6)', 'Largura visual: anterior', 'atual', 'Centro visual: anterior', 'atual'],
  Object.entries(m.widthSummary).filter(([, s]) => s.visualXInk).map(([k, s]) => [k, s.visualXInk.count,
    `${n(s.visualXBox.mean, 3)} (máx. ${n(s.visualXBox.max, 3)})`, `${n(s.visualXInk.mean, 3)} (máx. ${n(s.visualXInk.max, 3)})`,
    `${n(s.visualWidthBox.mean, 3)} (p95 ${n(s.visualWidthBox.p95, 3)})`, `${n(s.visualWidthInk.mean, 3)} (p95 ${n(s.visualWidthInk.p95, 3)})`,
    `${n(s.visualCenterBox.mean, 3)} (máx. ${n(s.visualCenterBox.max, 3)})`, `${n(s.visualCenterDevice.mean, 3)} (máx. ${n(s.visualCenterDevice.max, 3)})`]))
const env = m.environment, burst = m.burstCheck

// Item 2: retângulo de destino dos ícones (MainScene.navButton + Surface.sprite), Java × web antes × web depois.
// Tamanhos originais dos PNG (tiny-heart 55×46, tiny-star 48×45, tiny-book 74×49) e Layout.NAV_* do Java.
const mock = (x0, y0, x1, y1) => ({ x: 12.8 + .8611 * x0, y: 43.1 + .8661 * y0, width: .8611 * (x1 - x0), height: .8661 * (y1 - y0) })
const navSpecs = [['LIST', mock(137.75, 264.45, 326.25, 338.55), [55, 46], .235, .513, 1, 45 / 46], ['ALERTS', mock(132.7, 361.55, 331.3, 434.45), [48, 45], .192, .513, 47 / 48, 1],
  ['RECORD', mock(126, 456, 338, 533), [74, 49], .28, .523, 1, 48 / 49]]
const iconRows = []
for (const S of [1, Math.min(1920 / 1397, 1080 / 742)]) for (const [label, r, [iw, ih], ws, hs, vw, vh] of navSpecs) {
  const probeRow = m.textWidths.find(x => x.text === label && Math.abs(x.scale - S) < 1e-5 && !x.rotation)
  const offX = S === 1 ? 0 : Math.round((1920 - 1397 * S) / 2), offY = S === 1 ? 0 : Math.round((1080 - 742 * S) / 2)
  const k = Math.min(r.width * ws / iw, r.height * hs / ih), fw = iw * k, fh = ih * k, cx = r.x + r.width / 2, cy = r.y + r.height / 2
  const dest = (vx, vwid) => { const gx = cx - (fw * vw + 10 + vwid + 5) / 2, y = cy - fh * vh / 2, x0 = offX + Math.round(gx * S), y0 = offY + Math.round(y * S)
    return { gx, rect: `${x0},${y0} ${offX + Math.round((gx + fw) * S) - x0}×${offY + Math.round((y + fh) * S) - y0}` } }
  const j = dest(probeRow.javaVisualX, probeRow.javaVisualWidth), before = dest(probeRow.boxVisualX, probeRow.boxVisualWidth), after = dest(probeRow.webVisualX, probeRow.webVisualWidth)
  const v = S === 1 ? '1397x742' : '1920x1080'
  const reg = m.regions.find(x => x.state === 'tasks-notes-max' && x.viewport === v && x.name === `nav-${label.toLowerCase()}-icon`)
  iconRows.push([v, label, `${n(probeRow.javaVisualWidth, 4)} / ${n(probeRow.boxVisualWidth, 4)} / ${n(probeRow.webVisualWidth, 4)}`,
    `${n(j.gx, 3)} / ${n(before.gx, 3)} / ${n(after.gx, 3)}`, j.rect, before.rect, after.rect, `${n(reg.beforeMeanChannelError)} → ${n(reg.meanChannelError)}`])
}
const iconTable = table(['Tamanho', 'Botão', 'Largura visual do texto Java / web antes / depois', 'groupX lógico Java / antes / depois', 'Destino Java (x,y w×h px)', 'Web antes', 'Web depois', 'Erro do ícone antes → depois'], iconRows)

// Item 3: cobertura do branco e pixels de contorno puro nos rótulos (tasks-notes-max).
const labelOutline = { 'nav-list-label': [0xb0, 0x2a, 0x60], 'nav-alerts-label': [0x6b, 0x2c, 0x91], 'nav-record-label': [0x8a, 0x3a, 0x10] }
const labelRows = []
for (const v of sizes) {
  const key = `tasks-notes-max-${v}`
  const imgs = { java: decodePng(await readFile(path.join(process.cwd(), `tests/references/java/stage4/${key}.png`))), before: decodePng(await readFile(path.join(dir, 'pre-pencil-nav', `${key}-web.png`))), after: decodePng(await readFile(path.join(dir, `${key}-web.png`))) }
  for (const [name, oc] of Object.entries(labelOutline)) {
    const r = m.regions.find(q => q.state === 'tasks-notes-max' && q.viewport === v && q.name === name)
    const stat = img => { let outline = 0, white = 0
      for (let y = r.rect.y; y < r.rect.y + r.rect.height; y++) for (let x = r.rect.x; x < r.rect.x + r.rect.width; x++) { const p = (y * img.width + x) * 4, c = [img.data[p], img.data[p + 1], img.data[p + 2]]
        if (Math.hypot(c[0] - oc[0], c[1] - oc[1], c[2] - oc[2]) < 16) outline++
        const tt = (c[1] - oc[1]) / (255 - oc[1]); if (tt > 0 && tt <= 1 && Math.abs((c[0] - oc[0]) / (255 - oc[0]) - tt) < .12) white += tt }
      return { outline, white } }
    const s = Object.fromEntries(Object.entries(imgs).map(([k, img]) => [k, stat(img)]))
    labelRows.push([v, name, `${n(s.java.white, 1)} / ${n(s.before.white, 1)} / ${n(s.after.white, 1)}`, `${s.java.outline} / ${s.before.outline} / ${s.after.outline}`, `${n(r.beforeMeanChannelError)} → ${n(r.meanChannelError)}`])
  }
}
const labelTable = table(['Tamanho', 'Rótulo', 'Cobertura branca Java / antes / depois (px)', 'Pixels de contorno puro Java / antes / depois', 'Erro médio/canal antes → depois'], labelRows)
const textMean = (k) => meanOf(m.regions.filter(r => r.category === 'com texto'), k), plainMean = (k) => meanOf(m.regions.filter(r => r.category === 'sem texto'), k)
const worse = m.regions.filter(r => r.meanChannelError > r.beforeMeanChannelError + 0.3)
const composites = m.totals.map(t => `${t.state}-${t.viewport}`).map(k => `- [${k}](composites/${k}-java-web-diff.png)`).join('\n')

const md = `# Medição visual da Etapa 4 — rodada 3: lápis, ícones e rótulos de navegação, compostos

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é o estado do commit c5a6adb
(capturas e relatório preservados em [pre-pencil-nav/](pre-pencil-nav/measurement-report-before.md)); “depois” é o estado
atual. Ambos são medidos agora com o mesmo catálogo de regiões, as mesmas janelas e a mesma decodificação.

- SO: ${env.os}; Chromium ${env.chromium}; sonda Java ${env.javaProbe} (JDK 17, sem alterar fontes Java)
- DPR da comparação: 1; tamanhos 1397×742 (S=1) e 1920×1080 (S=${n(Math.min(1920 / 1397, 1080 / 742), 6)}); DPR 2: backing ${env.dpr2.backingWidth}×${env.dpr2.backingHeight}, CSS ${env.dpr2.cssWidth}×${env.dpr2.cssHeight}
- PNG Java e Web lidos em Node, byte a byte, sem gerenciamento de cor. Erro médio/canal = média, por pixel, do maior |Δ| entre R, G e B.

## Resumo dos itens

Erro médio/canal da região (média dos estados em que aparece), antes → depois:

${table(['Item', 'Elemento', 'Tamanho', 'Estados', 'Antes', 'Depois', 'Origem no Java'], portedRows)}

Regiões com texto: média ${n(textMean('beforeMeanChannelError'), 3)} → ${n(textMean('meanChannelError'), 3)}; sem texto: ${n(plainMean('beforeMeanChannelError'), 3)} → ${n(plainMean('meanChannelError'), 3)}.
Regiões que pioraram mais de 0,3 nível: ${worse.length ? worse.map(r => `${r.state} ${r.viewport} ${r.name}`).join(', ') : 'nenhuma'}.

## Item 1 — ProceduralArt.pencil

Porte literal do Java: caixa \`(x + 0,36h, centerY − 0,36h, 0,72h, 0,72h)\` do campo; translação ao centro, rotação de 40°,
escala h/30; corpo \`fillRect(−4,5, −15, 9, 20)\` #F06FA0, reflexo \`(−4,5, −15, 3,2, 20)\` #FFB6D0, madeira (−4,5)(4,5)(0,14)
#FBD9A8, grafite (−1,11)(1,11)(0,14) #8E2A5C, topo \`(−4,5, −15, 9, 4)\` #FF9CBB, e o traço #8E2A5C de 1,7 com ponta e junção
redondas no contorno e na linha da madeira. Recortes: ${cropGroup(['campo-texto']).replaceAll('\n', ' ')}

## Item 2 — ícones de navegação: retângulo de destino

O cálculo do retângulo é o mesmo nos dois lados (\`fitInside\` no guia do ícone; grupo ícone + 10 + largura visual + 5 centrado
no botão; \`Surface.sprite\` arredonda x, y, maxX e maxY em pixels do dispositivo). A diferença estava na **largura visual do texto**
usada para centralizar o grupo:

- \`actualBoundingBox*\` do Chromium no Windows é a caixa dos **pontos de controle** do contorno, mais larga que o contorno nas
  curvas (L e R ~0,33 px mais à esquerda, D/T mais à direita a 27,9 px). O Java usa \`GlyphVector.getVisualBounds\`, que é o
  contorno justo, em 26.6 (múltiplos de 1/64 px de dispositivo), com o tamanho em dispositivo truncado para 26.6
  (\`FloatToF26Dot6\` no \`freetypeScaler.c\` do JDK).
- Com a largura maior, \`groupX\` andava ~0,2 px para a esquerda e o arredondamento de \`Surface.sprite\` caía 1 px antes
  (coração em 1397: 157,503 → 158 no Java, 157,31 → 157 na web). Na rodada anterior a causa foi atribuída ao filtro de
  redimensionamento; a estrela da barra, também redimensionada, tinha erro 3,3, e com o destino certo os ícones caem para 2,9–4,3.

Correção em \`text-painter.ts\`: os limites de cada glifo vêm da **tinta rasterizada em 1000 px**, com a borda estimada em
subpixel pela cobertura do pixel extremo, escalada pelo tamanho em dispositivo truncado em 26.6 e quantizada em 1/64 px de
dispositivo. Validação contra a sonda Java (erro absoluto em px lógicos):

${visualTable}

(As larguras que ainda divergem mais de 2/64 vêm das posições dos glifos — avanço acumulado em textos longos e o ✓ do Java
desenhado como ✔ —, não dos limites; o x visual e o centro visual batem com o Java em todas as escalas.)

${iconTable}

## Item 3 — rótulos de navegação: espessura, cor, alfa e ordem do contorno

Comparado com \`TextPainter.draw\` do Java: traço de 5 px lógicos com \`CAP_ROUND\`/\`JOIN_ROUND\`, cores \`OUTLINE_LIST\`
#B02A60, \`OUTLINE_ALERTS\` #6B2C91 e \`OUTLINE_RECORD\` #8A3A10 opacas, preenchimento branco, contorno de todos os glifos antes de
qualquer preenchimento. **A web já tinha esses parâmetros.** A diferença estava no rasterizador: o Java preenche e traça a forma
do texto com o Marlin (\`g.fill\`/\`g.draw\`, antialias ligado, \`STROKE_PURE\`), que dá cobertura geométrica linear; a web usava
\`fillText\`/\`strokeText\`, cuja máscara de glifo (gama e contraste do DirectWrite) cobre ~13% mais área no preenchimento e ~4,5%
no traço, e cuja baseline é arredondada para pixel inteiro. O Java não usa \`drawString\` em nenhum lugar, então isso vale para
todo texto.

Correção: \`draw\` desenha contorno e preenchimento numa camada ${'16×'} alinhada à grade de pixels do dispositivo, reduz por médias
2×2 exatas e compõe cada camada uma vez (contorno com o alfa da cor, depois preenchimento), como o Java compõe a cobertura.
A baseline passa a valer em 1/16 px. A camada pronta fica em cache (texto, fonte, cores, parte linear da transformação e fração
subpixel da origem), então a repintura só compõe imagens: medido no app, repintura ~17 ms (antes ~22–35 ms); a primeira
pintura de um tamanho novo leva algumas centenas de ms.

${labelTable}

Caixas de tinta dos rótulos:

${portedInkTable}

Recortes 3× (Java | Web | diff): ${cropGroup(['nav-list', 'nav-alerts', 'nav-record']).replaceAll('\n', ' ')}

## Item 4 — compostos em tamanho real (Java | Web | diff)

Cada arquivo tem o quadro Java, o quadro Web e o diff (|Δ| × 4 por canal) lado a lado, em tamanho real, separados por 6 px brancos:

${composites}

## Caixas de tinta (312 combinações)

Janela: o retângulo Java do próprio texto (+3 px lógicos), sem pixels de outros textos; cor do texto com tolerância de 60.

${inkSummaryTable('all')}

${table(['Tamanho', 'Textos', 'Horizontal ≤1 px antes', 'depois', 'Vertical ≤1 px antes', 'depois', 'As quatro bordas ≤1 px antes', 'depois'], within1)}

Textos que ainda passam de 1 px em alguma borda:

${over1}

## Piso: diferença de exatamente 1 nível

${floorTable}

Moldura (\`frame-top-strip\`, tasks-six 1397×742):

${spriteTable}

## 25 regiões piores por erro médio/canal (depois)

${rankingTable}

## Distribuições (regiões sem sobreposição)

${distTable}

## Total por quadro

${totalsTable}

## Coalescência (sem mudança nesta rodada)

${burst.requests} eventos de resize em ${burst.frames} quadros → ${burst.paints} pinturas; quadro final ${burst.differentBytes === 0 ? 'idêntico byte a byte' : `diferente em ${burst.differentBytes} bytes`} à captura limpa.

## Dez recortes piores (Java | Web | diff, 3×)

${worst.map(c => `- [${c}](${c})`).join('\n')}

<details><summary>Tabela completa das 312 caixas</summary>

${inkFullTable}

</details>

## Divergências observadas nos compostos (fora desta rodada)

- Setas ‹ › ao lado da pílula de página “1/1” aparecem no Java e não na web.
- Borda tracejada das linhas “espaço livre” e moldura tracejada do painel Resumo com diferenças visíveis no diff.
- Sprites redimensionados (ícones, moldura) mantêm a diferença do filtro de escala (bicúbico do Java × Canvas).

## Refinamento futuro (não feito nesta rodada)

- Experimento da baseline fracionária por inclinação ([registro](experiment-fractional-baseline.json)); a cobertura geométrica
  desta rodada já põe a baseline em 1/16 px, o experimento pode ser reavaliado sobre ela.
- Guarda de regressão por região.
- Medição adicional.

Dados completos: [measurements.json](measurements.json).
`
await writeFile(path.join(dir, 'measurement-report.md'), md)
console.log('relatório gerado')
