import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

/*
 * Gera measurement-report.md a partir de measurements.json e dos registros de experimento.
 * Rodada: portes do Java (estrela, brilho, ribbon, centro visual, risco, rótulo, pílula), teste de
 * baseline fracionária, coalescência das pinturas. “Antes” = commit da Etapa 4 (pre-ribbon-port/).
 */
const dir = path.join(process.cwd(), 'tests/visual/reports/etapa4')
const m = JSON.parse(await readFile(path.join(dir, 'measurements.json'), 'utf8'))
const optional = async (file) => { try { return JSON.parse(await readFile(path.join(dir, file), 'utf8')) } catch { return null } }
const baselineExperiment = await optional('experiment-fractional-baseline.json')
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

// Item 1: elementos portados, erro médio/canal da região (média entre os estados em que aparece).
const ported = [
  ['1a', 'Estrela da barra de progresso', 'progress-star', 'MainScene.summaryPanel: TINY_STAR 40×38 em sx = x + max(0,9h, w·fração) − 0,25h'],
  ['1a', 'Brilho ao lado de “concluídas”', 'summary-sparkle', 'ProceduralArt.sparkleCluster(x + largura(“concluídas”) + 26, centerY + 6): raios 13 e 7, #FFD64D/#FFE48A'],
  ['1b', 'Faixa “Tarefas”', 'main-ribbon-title', 'MainScene.ribbon: caixa 0,16w/0,27h/0,68w/0,55h, tamanho 31, contorno branco α=200', 'tasks-notes-max'],
  ['1b', 'Faixa “Observadores”', 'main-ribbon-title', 'MainScene.ribbon: mais de 10 letras → tamanho 29; faixa larga', 'observers-notes-max'],
  ['1b', 'Faixa “Histórico”', 'main-ribbon-title', 'MainScene.ribbon: título acentuado → y = 0,30h e tamanho 28', 'history-notes-max'],
  ['1b', 'Faixa “Resumo”', 'summary-ribbon-title', 'MainScene.ribbon: mesma caixa; antes a web usava x+32/y+16/w−64 e branco opaco'],
  ['1c', 'Placeholder do campo', 'input-placeholder', 'MainScene.textField: x = 1,25h, largura até maxX − 0,7h, baseline = TextPainter.visualCenterBaseline'],
  ['1c', 'Bilhete 1', 'note-1-text', 'MainScene.littleNotes: textX = x+9, largura w−18, centrado na largura, visualCenterBaseline(centerY+1), recorte próprio'],
  ['1c', 'Bilhete 2', 'note-2-text', 'idem'],
  ['1c', 'Bilhete 3', 'note-3-text', 'idem'],
  ['1d', 'Tarefa concluída 1 (risco)', 'task-1-title', 'TextPainter.strike: linha em centerY + 1, traço 2,2, ponta redonda', 'tasks-notes-max'],
  ['1d', 'Rótulo da página de tarefas', 'task-page-label', 'MainScene.tasks: moved(scaled(badge, 0,88), 0, 3)'],
  ['1d', 'Pílula de horário', 'history-1-pill', 'ProceduralArt.timePill: arco = altura (raio h/2), traço 1,8'],
  ['1d', 'Horário dentro da pílula', 'history-1-time', 'TextPainter.centered na pílula (sem mudança; muda com a pílula)'],
]
const portedRows = ported.flatMap(([item, label, name, source, state]) => sizes.map(v => {
  const rows = m.regions.filter(r => r.name === name && r.viewport === v && (!state || r.state === state) && r.pixels > 0)
  return [item, label, v, rows.length, n(meanOf(rows, 'beforeMeanChannelError')), n(meanOf(rows, 'meanChannelError')), source]
}))
const inkOf = (region, state) => sizes.map(v => {
  const rows = inkRows.filter(r => r.region === region && r.viewport === v && (!state || r.state === state))
  const maxOf = (which) => Math.max(...rows.flatMap(x => edges.map(f => x[which][f] ?? 0)))
  return [region + (state ? ` (${state})` : ''), v, rows.length, box(rows[0].java), box(rows[0].before), box(rows[0].web), maxOf('errorBefore'), maxOf('errorAfter')]
})
const portedInkTable = table(['Texto', 'Tamanho', 'Ocorrências', 'Java L/R/T/B', 'Web antes', 'Web depois', 'Máx. erro de borda antes', 'depois'],
  [...inkOf('main-ribbon', 'tasks-notes-max'), ...inkOf('main-ribbon', 'observers-notes-max'), ...inkOf('main-ribbon', 'history-notes-max'), ...inkOf('summary-ribbon'),
    ...inkOf('input-placeholder'), ...inkOf('note-1'), ...inkOf('note-2'), ...inkOf('note-3'), ...inkOf('task-page')])
const colorTable = table(['Faixa', 'Estado/tamanho', 'Java preench./contorno (px)', 'Web antes', 'Web depois', 'Centróide y do preench. Java / antes / depois'],
  m.colorProfiles.filter(c => c.name !== 'history-clear-label' && (c.name === 'summary-ribbon-title' ? c.state === 'tasks-notes-max' : ['tasks-notes-max', 'observers-notes-max', 'history-notes-max'].includes(c.state)))
    .map(c => [c.name, `${c.state} ${c.viewport}`, `${c.java.fill.pixels}/${c.java.outline.pixels}`, `${c.before.fill.pixels}/${c.before.outline.pixels}`, `${c.web.fill.pixels}/${c.web.outline.pixels}`, `${n(c.java.fill.centroidY, 1)} / ${n(c.before.fill.centroidY, 1)} / ${n(c.web.fill.centroidY, 1)}`]))
const crops = m.crops.filter(c => c.startsWith('diag-')), worst = m.crops.filter(c => c.startsWith('worst-'))
const cropGroup = (prefixes) => crops.filter(c => prefixes.some(p => c.startsWith(`diag-${p}-`))).map(c => `- [${c}](${c})`).join('\n')

// Item 2: baseline fracionária
const be = baselineExperiment
const baselineInkTable = be ? table(['Tamanho', 'Borda', 'Atual: média', 'p95', 'máx.', 'Com inclinação: média', 'p95', 'máx.'],
  Object.entries(be.sizes).flatMap(([v, s]) => Object.entries(s.ink).map(([f, x]) => [v, f, n(x.base.mean, 3), x.base.p95, x.base.max, n(x.experimento.mean, 3), x.experimento.p95, x.experimento.max]))) : '_experimento não registrado_'
const baselineRegionTable = be ? table(['Tamanho', 'Erro médio das regiões de texto: atual', 'com inclinação', 'Regiões melhores (>0,5)', 'Regiões piores (>0,5)'],
  Object.entries(be.sizes).map(([v, s]) => [v, n(s.textRegionsMean.base, 3), n(s.textRegionsMean.experimento, 3), s.better, s.worse.length])) : ''
const worseGroups = be ? (() => {
  const g = new Map()
  for (const [v, s] of Object.entries(be.sizes)) for (const w of s.worse) { const k = `${w.name} ${v}`; g.set(k, [...(g.get(k) ?? []), w]) }
  return table(['Região', 'Ocorrências', 'Atual → com inclinação'], [...g.entries()].map(([k, list]) => [k, list.length, `${n(list[0].base)} → ${n(list[0].experimento)}`]))
})() : ''
const probeTable = be ? table(['Transformação', 'Amplitude do erro de posição vertical (px)'], Object.entries(be.canvasProbe.amplitudePx).map(([k, v]) => [k, n(v, 3)])) : ''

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
const visualTable = table(['Escala S', 'Textos', 'Centro visual medido em S: erro médio', 'p95', 'máx.', 'Medido em S=1: erro médio', 'p95', 'máx.'],
  Object.entries(m.widthSummary).filter(([, s]) => s.visualCenterDevice).map(([k, s]) => [k, s.visualCenterDevice.count, n(s.visualCenterDevice.mean, 3), n(s.visualCenterDevice.p95, 3), n(s.visualCenterDevice.max, 3), n(s.visualCenterLogical.mean, 3), n(s.visualCenterLogical.p95, 3), n(s.visualCenterLogical.max, 3)]))
const env = m.environment, burst = m.burstCheck

const md = `# Medição visual da Etapa 4 — portes do Java, baseline e coalescência

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é o estado do commit da Etapa 4
(capturas e relatório preservados em [pre-ribbon-port/](pre-ribbon-port/measurement-report-before.md)); “depois” é o estado
atual. Ambos são medidos agora com o mesmo catálogo de regiões, as mesmas janelas e a mesma decodificação.

- SO: ${env.os}; Chromium ${env.chromium}; sonda Java ${env.javaProbe} (JDK 17, sem alterar fontes Java)
- DPR da comparação: 1; tamanhos 1397×742 (S=1) e 1920×1080 (S=${n(Math.min(1920 / 1397, 1080 / 742), 6)}); DPR 2: backing ${env.dpr2.backingWidth}×${env.dpr2.backingHeight}, CSS ${env.dpr2.cssWidth}×${env.dpr2.cssHeight}
- PNG Java e Web lidos em Node, byte a byte, sem gerenciamento de cor. Erro médio/canal = média, por pixel, do maior |Δ| entre R, G e B.

## Item 1 — portes com a geometria do Java

Erro médio/canal da região (média dos estados em que aparece), antes → depois:

${table(['Item', 'Elemento', 'Tamanho', 'Estados', 'Antes', 'Depois', 'Origem no Java'], portedRows)}

Faixas de título: o Java traça o contorno de **uma única forma** com todos os glifos (\`TextPainter.draw\`). Com o branco α=200,
traçar glifo a glifo somaria alfa onde os traços vizinhos se sobrepõem. A web agora traça o contorno opaco numa camada e a
compõe uma única vez com α=200/255, e depois preenche todos os glifos.

${colorTable}

${(() => { const ex = be?.examples?.find(x => x.name === 'summary-ribbon-title' && x.viewport === '1397x742'); const r = m.regions.find(x => x.state === 'tasks-notes-max' && x.viewport === '1397x742' && x.name === 'summary-ribbon-title'); const sh = m.bestShift.find(x => x.state === 'tasks-notes-max' && x.viewport === '1397x742' && x.name === 'summary-ribbon-title')
  return `“Resumo” em 1397×742 ainda fica em ${n(r.meanChannelError)}: as bordas da tinta batem com o Java e nenhum deslocamento inteiro melhora (melhor dx,dy = ${sh.dx},${sh.dy}).
O que sobra é subpixel: a baseline cai numa fração de pixel, que o Java preenche e o Canvas arredonda. Com a inclinação testada no
item 2, essa região cairia para ${ex ? n(ex.experimento) : '—'}. (Os centróides acima incluem pixels do próprio sprite com cor parecida e servem só como indicação.)` })()}

Caixas de tinta dos textos portados:

${portedInkTable}

\`TextPainter.visualBounds\` (usado pelo centro visual e pelos botões de navegação) passou a medir os limites com a fonte em
tamanho×S, como o FontRenderContext escalado do Java. Validação contra os limites visuais da sonda Java:

${visualTable}

Recortes 3× (ordem **Java | Web | diff**):

- Faixas de título:
${cropGroup(['ribbon']).replaceAll('- [', '  - [')}
- Barra de progresso e brilho:
${cropGroup(['barra-progresso', 'brilho-concluidas']).replaceAll('- [', '  - [')}
- Campo de texto:
${cropGroup(['campo-texto']).replaceAll('- [', '  - [')}
- Bilhetes, risco, rótulo da página e pílula:
${cropGroup(['bilhetes', 'risco-tarefa', 'rotulo-pagina', 'pilula-horario']).replaceAll('- [', '  - [')}

## Item 2 — baseline fracionária por transform sem alinhamento a pixel

${be ? `Sonda no Chromium (${be.canvasProbe.description}):

${probeTable}

${be.canvasProbe.conclusao}

Experimento no app inteiro (temporário e revertido; registro em [experiment-fractional-baseline.json](experiment-fractional-baseline.json)):
${be.method}

${baselineInkTable}

${baselineRegionTable}

Regiões que pioram mais de 0,5 nível:

${worseGroups}

**Não adotado.** O erro vertical cai (topo médio de 0,17 para 0,02 px em 1920), e o erro total por quadro cai cerca de 0,2–0,3.
Mas há efeito colateral: a inclinação troca a rasterização do glifo mesmo quando a baseline já é inteira. Em 1397 (S=1),
os três rótulos de navegação, o placeholder e “concluídas” pioram até ${n(Math.max(...Object.values(be.sizes).flatMap(s => s.worse.map(w => w.experimento - w.base))), 1).replace(".", ",")} nível.
Fica documentado como **piso**: o Canvas do Chromium arredonda a baseline de \`fillText\` para pixel inteiro em transformações
alinhadas aos eixos, enquanto o Java preenche o contorno na baseline fracionária. Isso deixa até 1 px de desvio vertical.` : '_experimento não registrado_'}

## Item 3 — coalescência das pinturas

\`src/ui/paint-coalescer.ts\`: no máximo uma pintura em andamento; pedidos feitos durante ela substituem uns aos outros e só o
último roda quando ela termina (os intermediários são descartados). \`App.tsx\` usa o coalescedor e só marca \`ready\` quando
não há pedido pendente. Testes Vitest (\`paint-coalescer.test.ts\`): rajada de 20 pedidos durante uma pintura → só a primeira e
a vigésima rodam; cinco rajadas de 7 → nunca há duas pinturas simultâneas e a última sempre é a mais recente; falha não trava a fila.

No app real (Chromium): ${burst.requests} eventos de resize em ${burst.frames} quadros seguidos → ${burst.paints} pinturas (o
\`requestAnimationFrame\` já junta os pedidos do mesmo quadro); o quadro final de ${burst.state} é **${burst.differentBytes === 0 ? 'idêntico byte a byte' : `diferente em ${burst.differentBytes} bytes`}** à captura limpa.

## Item 4 — lint

\`.oxlintrc.json\` ganhou \`ignorePatterns: ["tests/visual/reports/etapa4/pre-device-advance/**"]\`; a pasta continua no lugar.

## Item 5 — relatório

### Caixas de tinta com topo, base e altura (312 combinações)

Janela: o retângulo Java do próprio texto (+3 px lógicos), sem pixels de outros textos; cor do texto com tolerância de 60.

Todas as 312:

${inkSummaryTable('all')}

1397×742:

${inkSummaryTable('1397x742')}

1920×1080:

${inkSummaryTable('1920x1080')}

${table(['Tamanho', 'Textos', 'Horizontal ≤1 px antes', 'depois', 'Vertical ≤1 px antes', 'depois', 'As quatro bordas ≤1 px antes', 'depois'], within1)}

### Textos que ainda passam de 1 px em alguma das quatro bordas

${over1}

### Piso inerente: diferença de exatamente 1 nível

Pixels cujo maior |Δ| por canal é 1, por quadro. A causa medida na moldura (sprite sem escala sobre a mesa) é a composição de
pixels semitransparentes: o Java usa TYPE_INT_ARGB_PRE com round(c·α/255) + mesa·(255−α)/255; o Skia arredonda ÷255 de
outro modo. Os degradês dos painéis e as bordas antialiasadas também dão Δ = 1.

${floorTable}

Moldura (\`frame-top-strip\`, tasks-six 1397×742):

${spriteTable}

### 25 regiões piores por erro médio/canal (depois)

${rankingTable}

### Distribuições (regiões sem sobreposição)

${distTable}

### Total por quadro

${totalsTable}

### Dez recortes piores (Java | Web | diff, 3×)

${worst.map(c => `- [${c}](${c})`).join('\n')}

<details><summary>Tabela completa das 312 caixas</summary>

${inkFullTable}

</details>

## Divergências que restam (fora desta lista)

- \`ProceduralArt.pencil\` no campo de texto: a web desenha um traço simples (\`input-pencil\`, pior região do ranking).
- Ícones e rótulos dos botões de navegação: o erro restante está no redimensionamento dos sprites (bicúbico do Java × filtro do
  Canvas) e na rasterização do texto (ver recortes \`worst-*\`).
- Baseline inteira no Canvas × fracionária no Java (item 2).

Dados completos: [measurements.json](measurements.json).
`
await writeFile(path.join(dir, 'measurement-report.md'), md)
console.log('relatório gerado')
