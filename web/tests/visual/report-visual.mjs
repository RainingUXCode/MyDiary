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
// Desempenho do texto 16× (measure-performance.mjs) e amostra Path2D (experimento registrado).
const perf = JSON.parse(await readFile(path.join(dir, 'performance.json'), 'utf8'))
const p2d = JSON.parse(await readFile(path.join(dir, 'experiment-path2d.json'), 'utf8'))
const mb = (v) => v === null || v === undefined ? '—' : n(v / 1048576, 1)
const scen = (s) => `DPR ${s.dpr}, CPU ${s.cpu}×`
const perfTable = table(['Cenário', 'Primeira pintura (ms)', 'Desde a navegação (ms)', 'Fria, tamanho novo: mediana (ms)', 'máx.', 'Repintura com cache (ms)'],
  perf.scenarios.map(s => [scen(s), n(s.first.paintMs, 0), n(s.first.sinceNavigationMs, 0), n(s.cold.medianMs, 0), n(s.cold.maxMs, 0), n(s.repaint.medianMs, 0)]))
const memoryTable = table(['Cenário', 'Camadas em cache: 1 tamanho (MB)', 'após 6 tamanhos', 'cache cheio (512)', 'Canvas temporários por pintura fria (máx., MB)', 'Maior canvas (px)', 'Processo renderer: início (MB)', 'após 20 tamanhos a mais'],
  perf.scenarios.map(s => { const big = s.cold.paints.reduce((a, b) => b.largest > a.largest ? b : a)
    return [scen(s), mb(s.memory.cacheFirst.bytes), mb(s.memory.cacheAfterCold.bytes), mb(s.memory.filled?.cache.bytes), mb(Math.max(...s.cold.paints.map(c => c.allocated))), `${big.maxWidth}×${big.maxHeight}`, mb(s.memory.processesFirst?.renderer), mb(s.memory.filled?.processes?.renderer)] }))
const dragTable = table(['Cenário', 'Pedidos (a cada 50 ms)', 'Pinturas', 'Quadros compostos na tela', 'Intervalo entre quadros: mediana (ms)', 'máx.', 'Tarefa longa máx. (ms)', 'Pinturas com quadro intermediário'],
  perf.scenarios.map(s => { const c = s.continuous; return [scen(s), c.requests, c.paints, c.screencastFrames, n(c.frameGapMsMedian, 0), n(c.frameGapMsMax, 0), n(c.longTaskMaxMs, 0), c.paintsWithFrameDuring] }))
const variantTable = table(['Cenário', 'Fria mediana/máx. (ms): 16×', 'sem 16× (fillText)', 'Path2D', 'Repintura (ms): 16× / fillText / Path2D', 'Temporários máx. (MB): 16× / fillText / Path2D'],
  perf.scenarios.map((s, i) => { const d = p2d.performance.direto[i], q = p2d.performance.path2d[i]
    return [scen(s), `${n(s.cold.medianMs, 0)}/${n(s.cold.maxMs, 0)}`, `${n(d.coldMedianMs, 0)}/${n(d.coldMaxMs, 0)}`, `${n(q.coldMedianMs, 0)}/${n(q.coldMaxMs, 0)}`, `${n(s.repaint.medianMs, 0)} / ${n(d.repaintMs, 0)} / ${n(q.repaintMs, 0)}`, `${mb(Math.max(...s.cold.paints.map(c => c.allocated)))} / ${mb(d.transientMaxBytes)} / ${mb(q.transientMaxBytes)}`] }))
const fid = p2d.fidelity
const performanceSection = `## Desempenho do texto com supersampling 16×

Chromium ${perf.environment.chromium} headless, ${perf.environment.cpu} (${perf.environment.threads} threads), servidor Vite de desenvolvimento, estado ${perf.environment.state}.
CPU 4× via CDP. Pintura = da redimensão do canvas até o fim do desenho (com leitura de 1 px). Dados: [performance.json](performance.json).

${perfTable}

${memoryTable}

### Redimensionamento contínuo (60 tamanhos, um a cada 50 ms)

${dragTable}

O que se vê: a tela **não pisca nem aparece pela metade** (nenhum quadro do navegador entrou no meio de uma pintura), mas fica
**parada** enquanto cada pintura bloqueia a thread principal e salta para o tamanho novo quando ela termina: cerca de 3 saltos
por segundo em DPR 1, 1 em DPR 2, um a cada ~2,4 s com CPU 4×, e um a cada 6–9 s em DPR 2 com CPU 4×. Nesse intervalo a
página não responderia a toque ou clique. Medido em headless; como o compositor de uma janela real mostra o quadro antigo
durante o arrasto não foi verificado.

## Proposta (não implementada): contornos vetoriais da Cloud Soft com Path2D

A pintura fria passa de 500 ms em DPR 2 e com CPU 4×, e cada uma aloca centenas de MB em canvas temporários.

${variantTable}

Fidelidade da amostra (média das ${fid.textRegions} regiões com texto): 16× **${n(fid.textMean16x, 3)}**, Path2D **${n(fid.textMeanPath2d, 3)}**;
${fid.worse} regiões pioram mais de 0,5 nível e ${fid.better} melhoram. Para referência, antes da cobertura 16× (commit c5a6adb) a média era 6,2.

${table(['Tamanho', 'Rótulo', 'Erro 16×', 'Erro Path2D'], fid.navLabels.map(r => [r.viewport, r.name, n(r.x16), n(r.path2d)]))}

Recortes 3× para avaliação visual (**Java | 16× | Path2D**):

${p2d.crops.map(c => `- [${c}](${c})`).join('\n')}

Como seria:

1. Gerador em tempo de build em \`web/scripts/\`: lê o OTF sem alterá-lo (SHA-256 ${p2d.font.sha256.slice(0, 16)}…, conferido por \`checksum:assets\`)
   e grava contornos e limites por glifo num arquivo versionado. A amostra usou a sonda Java (\`GlyphVector.getOutline\`, JDK só
   na geração, sem dependência nova). Alternativa sem JDK: leitor CFF próprio ou uma dependência de desenvolvimento.
2. \`draw\`: um Path2D por glifo em cache; um traço e um preenchimento da forma combinada, como o Java. Caractere fora da fonte
   continua no \`fillText\`.
3. Tamanho: ${p2d.outlines.glyphs} caracteres = ${n(p2d.outlines.bytes / 1024, 0)} KB (${n(p2d.outlines.gzipBytes / 1024, 0)} KB gzip); só Latin-1 = ${n(p2d.outlines.latin1GzipBytes / 1024, 0)} KB gzip.
4. Antes de adotar: conferir se a licença da Cloud Soft permite distribuir os contornos extraídos (não verifiquei).

Limites: o Path2D ainda passa de 500 ms em DPR 2 com CPU 4× (e fica na faixa de 540–580 ms em DPR 1 com CPU 4×); esse tempo inclui
desenhar os sprites, que não foi medido em separado. A memória do processo após muitos tamanhos é parecida nas três variantes, portanto vem principalmente fora do
texto (as camadas de texto em cache são a parcela da tabela acima). ${''}Método: ${p2d.method}`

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

${performanceSection}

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
