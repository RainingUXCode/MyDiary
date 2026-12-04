import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

/*
 * Gera measurement-report.md a partir de measurements.json e dos registros de experimento.
 * Rodada 5 da Etapa 4: texto com Path2D (contornos gerados em build), botão “+” dos bilhetes e cantos dos
 * painéis. “Antes” = commit df78f5e (pre-path2d/).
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

// Elementos tratados nesta rodada: erro médio/canal da região (média entre os estados em que aparece).
const ported = [
  ['2', 'Botão “+” dos bilhetes', 'note-add', 'MainScene.littleNotes/noteAddRect: elipse 28, #F16A9D, borda #A92462 1,6, cruz branca ±6, traço 3'],
  ['2', 'Painel central (cantos)', 'main-panel', 'ProceduralArt.panel: RoundRectangle2D de arco 30 (raio 15), traço 2,6'],
  ['2', 'Painel Resumo (cantos)', 'summary-panel', 'idem'],
]
const portedRows = ported.flatMap(([item, label, name, source]) => sizes.map(v => {
  const rows = m.regions.filter(r => r.name === name && r.viewport === v && r.pixels > 0)
  return [item, label, v, rows.length, n(meanOf(rows, 'beforeMeanChannelError')), n(meanOf(rows, 'meanChannelError')), source]
}))
const worst = m.crops.filter(c => c.startsWith('worst-')), diags = m.crops.filter(c => c.startsWith('diag-'))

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
// Texto com Path2D: fidelidade (variantes registradas) e desempenho antes (16×) e depois, na mesma sessão.
const json = async (f) => JSON.parse(await readFile(path.join(dir, f), 'utf8'))
const before = await json('performance-16x-same-session.json'), after = await json('performance-path2d.json')
const earlier = await json('performance.json'), fidelity = await json('experiment-path2d-fidelity.json')
const mb = (v) => v === null || v === undefined ? '—' : n(v / 1048576, 0)
const scen = (s) => `DPR ${s.dpr}, CPU ${s.cpu}×`
const pairs = (row) => before.scenarios.map((b, i) => [scen(b), ...row(b, after.scenarios[i], earlier.scenarios[i])])
const timeTable = table(['Cenário', 'Fria, tamanho novo, mediana/máx. (ms): antes', 'depois', 'Primeira pintura (ms): antes', 'depois', 'Repintura (ms): antes', 'depois', 'Fria antes, medição anterior (mediana/máx.)'],
  pairs((b, a, e) => [`${n(b.cold.medianMs, 0)}/${n(b.cold.maxMs, 0)}`, `${n(a.cold.medianMs, 0)}/${n(a.cold.maxMs, 0)}`, n(b.first.paintMs, 0), n(a.first.paintMs, 0), n(b.repaint.medianMs, 0), n(a.repaint.medianMs, 0), `${n(e.cold.medianMs, 0)}/${n(e.cold.maxMs, 0)}`]))
const transient = (s) => Math.max(...s.cold.paints.map(c => c.allocated))
const memoryTable = table(['Cenário', 'Canvas temporários por pintura fria, máx. (MB): antes', 'depois', 'Camadas de texto em cache após 6 tamanhos (MB): antes', 'depois', 'Renderer no início (MB): antes', 'depois', 'Renderer após 20 tamanhos a mais (MB): antes', 'depois'],
  pairs((b, a) => [mb(transient(b)), mb(transient(a)), n(b.memory.cacheAfterCold.bytes / 1048576, 1), n(a.memory.cacheAfterCold.bytes / 1048576, 1), mb(b.memory.processesFirst?.renderer), mb(a.memory.processesFirst?.renderer), mb(b.memory.filled?.processes?.renderer), mb(a.memory.filled?.processes?.renderer)]))
const dragTable = table(['Cenário', 'Pinturas em 60 pedidos: antes', 'depois', 'Intervalo entre quadros, mediana/máx. (ms): antes', 'depois', 'Tarefa longa máx. (ms): antes', 'depois', 'Quadros no meio de uma pintura: antes', 'depois'],
  pairs((b, a) => { const x = b.continuous, y = a.continuous; return [x.paints, y.paints, `${n(x.frameGapMsMedian, 0)}/${n(x.frameGapMsMax, 0)}`, `${n(y.frameGapMsMedian, 0)}/${n(y.frameGapMsMax, 0)}`, n(x.longTaskMaxMs, 0), n(y.longTaskMaxMs, 0), x.paintsWithFrameDuring, y.paintsWithFrameDuring] }))
const variantTable = table(['Variante', '1397×742', '1920×1080'], [['16× (antes)', n(fidelity.supersampled16x['1397x742'], 3), n(fidelity.supersampled16x['1920x1080'], 3)], ...fidelity.variants.map(v => [v.label, n(v['1397x742'], 3), n(v['1920x1080'], 3)])])
const navTable = table(['Tamanho', 'Rótulo (tasks-notes-max)', 'Erro 16×', 'Erro Path2D'],
  m.regions.filter(r => r.state === 'tasks-notes-max' && /^nav-.*label/.test(r.name)).map(r => [r.viewport, r.name, n(r.beforeMeanChannelError), n(r.meanChannelError)]))
const textRows = m.regions.filter(r => r.category === 'com texto')
const textSection = `## Item 1 — texto com Path2D

Contornos lidos do OTF em tempo de build (\`scripts/glyph-outlines.ts\`, plugin do Vite; nada gravado, nenhuma dependência nova).
Os 502 caracteres do cmap coincidem comando a comando com \`GlyphVector.getOutline\` do Java (hashes em
\`tests/fixtures/java/glyph-outlines.json\`); os outros 17 que o Java diz exibir são caracteres de controle sem tinta.

### Fidelidade

Média das ${textRows.length} regiões com texto (doze quadros): 16× **${n(meanOf(textRows, 'beforeMeanChannelError'), 3)}**, Path2D **${n(meanOf(textRows, 'meanChannelError'), 3)}**;
${textRows.filter(r => r.meanChannelError > r.beforeMeanChannelError + .5).length} regiões pioram mais de 0,5 nível e ${textRows.filter(r => r.meanChannelError < r.beforeMeanChannelError - .5).length} melhoram.

${navTable}

Causa procurada (variantes em tasks-notes-max, [registro](experiment-path2d-fidelity.json)):

${variantTable}

- **Ordem** (um traço, depois um preenchimento da forma única), **regra de preenchimento** (não zero), **contornos** (idênticos ao
  Java, inclusive o fechamento) já são os do Java; **espessura** ±3% e **posição** ±1/16 px só pioram.
- Rasterizar o mesmo Path2D numa camada 2× ou mais, reduzida, devolve o erro ao nível do 16×. A diferença está, portanto, no
  antialiasing de caminhos do Chromium a 1× (o mesmo com o canvas em software), não numa das causas simples. **Não corrigido:
  refinamento futuro** (candidato: camada 2× só do texto; custo não medido).

## Desempenho: antes (16×) e depois (Path2D)

Chromium ${after.environment.chromium} headless, ${after.environment.cpu} (${after.environment.threads} threads), servidor Vite de desenvolvimento, estado ${after.environment.state}.
CPU 4× via CDP. “Antes” é o df78f5e medido de novo na mesma sessão ([antes](performance-16x-same-session.json), [depois](performance-path2d.json));
os tempos variam bastante entre execuções (a última coluna mostra a medição anterior do mesmo código antigo).

${timeTable}

A repintura no mesmo tamanho não tem mais camadas prontas: o texto é traçado de novo a cada pintura.

${memoryTable}

### Redimensionamento contínuo (60 tamanhos, um a cada 50 ms)

${dragTable}

O que se vê, antes e depois: nenhum quadro em branco ou pela metade; a tela fica parada durante cada pintura e salta para o
tamanho novo. Depois da troca os saltos são mais frequentes, mas com CPU 4× continuam perceptíveis (cerca de um por segundo).
Medido em headless; o comportamento do compositor numa janela real não foi verificado.
`

const env = m.environment, burst = m.burstCheck

const res = m.residual
const outsideTable = table(['Estado/tamanho', 'Área fora das regiões', 'Erro médio/canal antes → depois', 'Parcela do erro do quadro', 'Pixels >16', 'Pixels >48', 'Máx.', 'Agrupamentos'],
  res.frames.map(r => [`${r.state} ${r.viewport}`, pct(r.outside.framePercent), `${n(r.outsideBefore.meanChannelError, 3)} → ${n(r.outside.meanChannelError, 3)}`, pct(r.outside.shareOfFrameError), r.outside.pixelsOver16, r.outside.pixelsOver48, r.outside.maxChannelDelta, r.outsideClusters.length]))
const clusterList = (field) => res.frames.map(r => `<details><summary>${r.state} ${r.viewport}: ${r[field].length} agrupamentos</summary>\n\n` + table(['x,y', 'w×h', 'Pixels >${res.high}', 'Δ médio', 'Δ máx.', 'Base'], r[field].map(c => [`${c.rect.x},${c.rect.y}`, `${c.rect.width}×${c.rect.height}`, c.pixels, n(c.meanDelta, 1), c.maxDelta, c.region ?? '—'])) + '\n\n</details>').join('\n')
const residualCropList = res.crops.map(c => `- [${c.file}](${c.file}) — ${c.state} ${c.viewport}${c.region ? ' · ' + c.region : ''}, ${c.pixels} px`).join('\n')
const textMean = (k) => meanOf(m.regions.filter(r => r.category === 'com texto'), k), plainMean = (k) => meanOf(m.regions.filter(r => r.category === 'sem texto'), k)
const worse = m.regions.filter(r => r.category !== 'com texto' && r.meanChannelError > r.beforeMeanChannelError + 0.3)
const composites = m.totals.map(t => `${t.state}-${t.viewport}`).map(k => `- [${k}](composites/${k}-java-web-diff.png)`).join('\n')

const md = `# Medição visual da Etapa 4 — rodada 5: texto com Path2D, botão “+” e cantos dos painéis

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é o commit df78f5e
([pre-path2d/](pre-path2d/measurements.json)). “Depois” é a árvore atual: o que mudou desde os números aceitos em
2f24de8, e por quê, está em [regeneracao.md](regeneracao.md).

- SO: ${env.os}; Chromium ${env.chromium}; DPR 1; 1397×742 e 1920×1080.

${textSection}
## Item 2 — botão “+” e cantos dos painéis

${table(['Item', 'Elemento', 'Tamanho', 'Estados', 'Antes', 'Depois', 'Origem no Java'], portedRows)}

Regiões com texto: média ${n(textMean('beforeMeanChannelError'), 3)} → ${n(textMean('meanChannelError'), 3)}; sem texto: ${n(plainMean('beforeMeanChannelError'), 3)} → ${n(plainMean('meanChannelError'), 3)}.

## Resíduo fora das regiões catalogadas

${outsideTable}

Agrupamentos: pixels com |Δ| > ${res.high} (a faixa “>48” já relatada), ligados a até ${res.join} px. Recortes 3× (Java | Web | diff) dos maiores:

${residualCropList}

### Divergências registradas na rodada 5 (as três foram corrigidas na Etapa 5)

- “espaço livre” (já existia antes desta rodada; erro ~4,4–4,7 na região, máx. 149): do “p” em diante o texto fica 1 px fora. O Java dá avanço 11 ao “s” em 21,6 pt (linear 10,4976); a web arredonda para 10. Causa provável, não verificada na sonda completa: o Java quantiza o avanço em 26.6 (10,5) antes de arredondar ao pixel.
- Cartões dos bilhetes: o Java usa arco 7 (raio 3,5); a web passa 7 como raio.
- Bilhete vazio “Deixe um bilhete”: no Java, centrado na área, arco 8 (raio 4) e borda tracejada 4/4; na web, x deslocado, raio 8 e borda contínua. Não aparece nos doze quadros.

Fora das regiões:

${clusterList('outsideClusters')}

Dentro das regiões de fundo (painéis, pílulas, área dos bilhetes), onde um elemento sem região própria se esconde:

${clusterList('baseClusters')}

Regiões sem texto que pioraram mais de 0,3 nível: ${worse.length ? worse.map(r => `${r.state} ${r.viewport} ${r.name}`).join(', ') : 'nenhuma'}.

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

## Coalescência

A contagem é de preenchimentos do quadro inteiro no canvas visível. Desde o redesenho parcial (Etapa 5), pedidos sem
mudança de tamanho nem de estado não repintam nada.

${burst.requests} eventos de resize em ${burst.frames} quadros → ${burst.paints} pinturas; quadro final ${burst.differentBytes === 0 ? 'idêntico byte a byte' : `diferente em ${burst.differentBytes} bytes`} à captura limpa.

## Recortes por elemento (Java | Web | diff, 3×)

${diags.map(c => `- [${c}](${c})`).join('\n')}

## Dez recortes piores (Java | Web | diff, 3×)

${worst.map(c => `- [${c}](${c})`).join('\n')}

<details><summary>Tabela completa das 312 caixas</summary>

${inkFullTable}

</details>

## Refinamento futuro (não feito nesta rodada)

- Fidelidade do texto com Path2D: antialiasing de caminhos do Chromium (ver item 1).
- Experimento da baseline fracionária por inclinação ([registro](experiment-fractional-baseline.json)).
- Guarda de regressão por região.
- Medição adicional.

Dados completos: [measurements.json](measurements.json).
`
await writeFile(path.join(dir, 'measurement-report.md'), md)
console.log('relatório gerado')
