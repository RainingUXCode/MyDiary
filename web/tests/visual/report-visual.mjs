import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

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

// Elementos tratados na rodada 4: erro médio/canal da região (média entre os estados em que aparece).
const ported = [
  ['1', 'Seta ‹ da página', 'task-page-previous', 'MainScene.taskPageButton: círculo 23, degradê, borda 1,7, arco branco 42°+101°, divisa 2,7'],
  ['1', 'Seta › da página', 'task-page-next', 'idem'],
  ['1', 'Linha “espaço livre” 5', 'row-5', 'MainScene.emptySlot: traço 1,5, padrão 6/5, fase 0, #EA5F93 α=179, caminho do RoundRectangle2D'],
  ['1', 'Painel Resumo', 'summary-panel', 'ProceduralArt.panel: traço 1,8, padrão 7/6, fase 0, #E7A3BD, arco 22'],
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

const dashTable = table(['Tracejado', 'Estado/tamanho', 'Linha', 'Pixels da faixa (±2 px)', 'Erro antes', 'depois'],
  m.dashBands.filter(d => d.state === 'tasks-notes-max').map(d => [d.element, d.viewport, d.slot || '—', d.pixels, n(d.before), n(d.after)]))
const res = m.residual
const outsideTable = table(['Estado/tamanho', 'Área fora das regiões', 'Erro médio/canal antes → depois', 'Parcela do erro do quadro', 'Pixels >16', 'Pixels >48', 'Máx.', 'Agrupamentos'],
  res.frames.map(r => [`${r.state} ${r.viewport}`, pct(r.outside.framePercent), `${n(r.outsideBefore.meanChannelError, 3)} → ${n(r.outside.meanChannelError, 3)}`, pct(r.outside.shareOfFrameError), r.outside.pixelsOver16, r.outside.pixelsOver48, r.outside.maxChannelDelta, r.outsideClusters.length]))
const clusterList = (field) => res.frames.map(r => `<details><summary>${r.state} ${r.viewport}: ${r[field].length} agrupamentos</summary>\n\n` + table(['x,y', 'w×h', 'Pixels >${res.high}', 'Δ médio', 'Δ máx.', 'Base'], r[field].map(c => [`${c.rect.x},${c.rect.y}`, `${c.rect.width}×${c.rect.height}`, c.pixels, n(c.meanDelta, 1), c.maxDelta, c.region ?? '—'])) + '\n\n</details>').join('\n')
const residualCropList = res.crops.map(c => `- [${c.file}](${c.file}) — ${c.state} ${c.viewport}${c.region ? ' · ' + c.region : ''}, ${c.pixels} px`).join('\n')
const textMean = (k) => meanOf(m.regions.filter(r => r.category === 'com texto'), k), plainMean = (k) => meanOf(m.regions.filter(r => r.category === 'sem texto'), k)
const worse = m.regions.filter(r => r.meanChannelError > r.beforeMeanChannelError + 0.3)
const composites = m.totals.map(t => `${t.state}-${t.viewport}`).map(k => `- [${k}](composites/${k}-java-web-diff.png)`).join('\n')

const md = `# Medição visual da Etapa 4 — rodada 4: setas, tracejados e resíduo

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é o commit ecbf8cb
([pre-arrows-dash/](pre-arrows-dash/measurement-report-before.md)).

- SO: ${env.os}; Chromium ${env.chromium}; DPR 1; 1397×742 e 1920×1080.

## Item 1 — setas ‹ › e tracejados

${table(['Item', 'Elemento', 'Tamanho', 'Estados', 'Antes', 'Depois', 'Origem no Java'], portedRows)}

O tracejado segue o caminho de \`RoundRectangle2D\` (começa na borda esquerda e desce), para a fase 0 coincidir.

${dashTable}

Recortes: ${cropGroup(['setas-pagina', 'espaco-livre', 'tracejado-resumo']).replaceAll('\n', ' ')}

Regiões com texto: média ${n(textMean('beforeMeanChannelError'), 3)} → ${n(textMean('meanChannelError'), 3)}; sem texto: ${n(plainMean('beforeMeanChannelError'), 3)} → ${n(plainMean('meanChannelError'), 3)}.
Regiões que pioraram mais de 0,3 nível: ${worse.length ? worse.map(r => `${r.state} ${r.viewport} ${r.name}`).join(', ') : 'nenhuma'}.

## Item 2 — resíduo fora das regiões catalogadas

${outsideTable}

Agrupamentos: pixels com |Δ| > ${res.high} (a faixa “>48” já relatada), ligados a até ${res.join} px. Recortes 3× (Java | Web | diff) dos maiores:

${residualCropList}

### Elementos não catalogados ou divergentes encontrados (não corrigidos: fora do escopo)

- **Botão “+” dos bilhetes ausente na web** (\`MainScene.littleNotes\`, quando \`canAdd()\`: círculo 28, #F16A9D, borda #A92462 1,6, cruz branca 3); aparece em notes-partial.
- **Cantos dos painéis central e Resumo**: o Java usa arco 30 (diâmetro, raio 15); a web passa 30 como raio. É a origem dos agrupamentos nos quatro cantos de cada painel, dentro e fora das regiões.

Fora das regiões:

${clusterList('outsideClusters')}

Dentro das regiões de fundo (painéis, pílulas, área dos bilhetes), onde um elemento sem região própria se esconde:

${clusterList('baseClusters')}

## Desempenho do texto (16×) e proposta Path2D

Não medidos nesta rodada: o limite de uso da sessão foi atingido antes.

## Compostos em tamanho real (Java | Web | diff)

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

## Refinamento futuro (não feito nesta rodada)

- Experimento da baseline fracionária por inclinação ([registro](experiment-fractional-baseline.json)); a cobertura geométrica
  desta rodada já põe a baseline em 1/16 px, o experimento pode ser reavaliado sobre ela.
- Guarda de regressão por região.
- Medição adicional.

Dados completos: [measurements.json](measurements.json).
`
await writeFile(path.join(dir, 'measurement-report.md'), md)
console.log('relatório gerado')
