import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

/* Gera measurement-report.md a partir de measurements.json (e dos registros de isolamento/experimento). */
const dir = path.join(process.cwd(), 'tests/visual/reports/etapa4')
const m = JSON.parse(await readFile(path.join(dir, 'measurements.json'), 'utf8'))
const optional = async (file) => { try { return JSON.parse(await readFile(path.join(dir, file), 'utf8')) } catch { return null } }
const isolation = await optional('isolation-glyph-advance.json')
const experiment = await optional('experiment-ribbon.json')
const n = (v, d = 2) => v === null || v === undefined ? '—' : Number(v).toFixed(d)
const pct = (v) => `${n(v)}%`
const box = (b) => b.left === null ? '—' : `${b.left}/${b.right}/${b.top}/${b.bottom}`
const err = (e) => ['left', 'right', 'top', 'bottom'].map(f => e[f] ?? '—').join('/')
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map((_, i) => i < 2 ? '---' : '---:').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n')
const inkRows = m.inkBoxes.filter(r => !r.missing)
const within = (rows, which, fields) => rows.filter(r => fields.every(f => r[which][f] !== null && r[which][f] <= 1)).length

const inkSummaryTable = (key) => table(['Limite', 'Antes média', 'Antes p95', 'Antes máx.', 'Depois média', 'Depois p95', 'Depois máx.'],
  Object.entries(m.inkSummary[key]).map(([f, s]) => [f, n(s.before.mean), s.before.p95, s.before.max, n(s.after.mean), s.after.p95, s.after.max]))
const within1 = ['1397x742', '1920x1080'].map(v => {
  const rows = inkRows.filter(r => r.viewport === v)
  return [v, rows.length, within(rows, 'errorBefore', ['left', 'right']), within(rows, 'errorAfter', ['left', 'right']), within(rows, 'errorBefore', ['top', 'bottom']), within(rows, 'errorAfter', ['top', 'bottom']), within(rows, 'errorBefore', ['left', 'right', 'top', 'bottom']), within(rows, 'errorAfter', ['left', 'right', 'top', 'bottom'])]
})

const widthTable = table(['Escala S', 'Textos', 'Regra nova: erro médio', 'p95', 'máx.', 'Exatos', 'Regra anterior (S=1): erro médio', 'p95', 'máx.'],
  Object.entries(m.widthSummary).map(([k, s]) => [k, s.count, n(s.deviceRule.mean, 3), n(s.deviceRule.p95, 3), n(s.deviceRule.max, 3), `${s.exactDeviceRule}/${s.count}`, n(s.logicalRule.mean, 3), n(s.logicalRule.p95, 3), n(s.logicalRule.max, 3)]))
const isolationTable = isolation ? table(['Tamanho', 'Limite', 'Avanço em S=1: média', 'p95', 'máx.', '≤1 px', 'Avanço em S: média', 'p95', 'máx.', '≤1 px'],
  Object.entries(isolation.summary).flatMap(([v, fields]) => Object.entries(fields).map(([f, s]) => [v, f, n(s.logicalAdvance.mean), s.logicalAdvance.p95, s.logicalAdvance.max, `${s.logicalAdvance.within1}/${s.logicalAdvance.n}`, n(s.deviceAdvance.mean), s.deviceAdvance.p95, s.deviceAdvance.max, `${s.deviceAdvance.within1}/${s.deviceAdvance.n}`]))) : '_isolamento não executado_'

const cases = [
  ['RECORD', 'nav-history', 'nav-record'], ['Little Notes (título)', 'notes-title', 'little-notes-title'], ['3 bilhetinhos', 'notes-count', 'little-notes-count'],
  ['Estado das conquistas', 'achievement-state', 'achievement-state'], ['+ ADD', 'add-button', 'add-label'], ['CLEAR', 'history-clear', 'clear-label'],
  ['Título das conquistas', 'achievement-title', 'achievement-title'],
]
const regionOf = { 'nav-history': 'nav-record-label', 'notes-title': 'little-notes-title', 'notes-count': 'little-notes-count', 'achievement-state': 'achievement-state', 'add-button': 'add-label', 'history-clear': 'history-clear-label', 'achievement-title': 'achievement-title' }
const caseRows = cases.flatMap(([label, id]) => ['1397x742', '1920x1080'].map(v => {
  const rows = inkRows.filter(r => r.region === id && r.viewport === v), r = rows[0]
  const reg = m.regions.filter(x => x.name === regionOf[id] && x.viewport === v)
  const maxOf = (which, fields) => Math.max(...rows.flatMap(x => fields.map(f => x[which][f] ?? 0)))
  const mean = (k) => reg.reduce((s, x) => s + x[k], 0) / (reg.length || 1)
  return [label, v, rows.length, box(r.java), box(r.before), box(r.web), maxOf('errorBefore', ['left', 'right']), maxOf('errorAfter', ['left', 'right']), maxOf('errorBefore', ['top', 'bottom']), maxOf('errorAfter', ['top', 'bottom']), n(mean('beforeMeanChannelError')), n(mean('meanChannelError'))]
}))
const heartRows = ['1397x742', '1920x1080'].map(v => { const r = m.regions.filter(x => x.name === 'little-notes-heart' && x.viewport === v); return [v, n(r.reduce((s, x) => s + x.beforeMeanChannelError, 0) / r.length), n(r.reduce((s, x) => s + x.meanChannelError, 0) / r.length)] })

const colorTable = table(['Região', 'Tamanho', 'Java preench./contorno (px)', 'Web antes', 'Web depois', 'Centróide y do preench. Java / antes / depois'],
  m.colorProfiles.filter(c => c.state === 'history-notes-max').map(c => [c.name, c.viewport, `${c.java.fill.pixels}/${c.java.outline.pixels}`, `${c.before.fill.pixels}/${c.before.outline.pixels}`, `${c.web.fill.pixels}/${c.web.outline.pixels}`, `${n(c.java.fill.centroidY, 1)} / ${n(c.before.fill.centroidY, 1)} / ${n(c.web.fill.centroidY, 1)}`]))
const shiftFor = (state, v, name) => m.bestShift.find(s => s.state === state && s.viewport === v && s.name === name)
const resumoTable = table(['Região', 'Tamanho', 'Erro antes', 'Erro depois', 'Melhor deslocamento (dx,dy)', 'Erro no melhor deslocamento', 'Com ribbon() do Java (experimento)'],
  ['summary-ribbon-title', 'history-clear-label', 'main-ribbon-title'].flatMap(name => ['1397x742', '1920x1080'].map(v => {
    const r = m.regions.find(x => x.state === 'history-notes-max' && x.viewport === v && x.name === name), s = shiftFor('history-notes-max', v, name)
    const e = experiment?.results.find(x => x.viewport === v && x.region === name)
    return [name, v, n(r.beforeMeanChannelError), n(r.meanChannelError), `${s.dx},${s.dy}`, n(s.mean), e ? `${n(e.withoutRibbonPort.mean)} → ${n(e.withRibbonPort.mean)}` : '—']
  })))

const ranking = [...m.regions].sort((a, b) => b.meanChannelError - a.meanChannelError).slice(0, 25)
const rankingTable = table(['#', 'Estado/tamanho', 'Região', 'Tipo', 'Erro médio/canal (antes → depois)', 'p95', 'Máx.', 'Pixels >16', 'Pixels >48', 'Diferença estrita'],
  ranking.map((r, i) => [i + 1, `${r.state} ${r.viewport}`, r.name, r.category, `${n(r.beforeMeanChannelError, 3)} → ${n(r.meanChannelError, 3)}`, r.p95ChannelError, r.maxChannelDelta, pct(r.pixelsOver16Percent), pct(r.pixelsOver48Percent), pct(r.differentPercent)]))
const totalsTable = table(['Estado/tamanho', 'Erro médio/canal antes', 'depois', 'p95 antes', 'depois', 'Pixels >16 antes', 'depois', 'Pixels >48 antes', 'depois', 'Diferença estrita antes', 'depois'],
  m.totals.map(t => [`${t.state} ${t.viewport}`, n(t.before.meanChannelError, 3), n(t.after.meanChannelError, 3), t.before.p95ChannelError, t.after.p95ChannelError, pct(t.before.pixelsOver16Percent), pct(t.after.pixelsOver16Percent), pct(t.before.pixelsOver48Percent), pct(t.after.pixelsOver48Percent), pct(t.before.differentPercent), pct(t.after.differentPercent)]))
const distTable = table(['Tamanho', 'Tipo', 'Regiões', 'Mín. antes → depois', 'Mediana', 'p95', 'Máx.'],
  Object.entries(m.distributions).map(([k, d]) => { const [v, c] = k.split(':'); return [v, c, d.after.count, `${n(d.before.min, 3)} → ${n(d.after.min, 3)}`, `${n(d.before.median, 3)} → ${n(d.after.median, 3)}`, `${n(d.before.p95, 3)} → ${n(d.after.p95, 3)}`, `${n(d.before.max, 3)} → ${n(d.after.max, 3)}`] }))
const navTable = table(['Estado/tamanho', 'Região', 'Pixels', 'Erro médio/canal', 'p95'],
  m.regions.filter(r => r.state === 'tasks-notes-max' && r.name.startsWith('nav-record')).map(r => [`${r.state} ${r.viewport}`, r.name, r.pixels, n(r.meanChannelError, 3), r.p95ChannelError]))
const inkFullTable = table(['Estado/tamanho', 'Texto', 'Java L/R/T/B', 'Web antes L/R/T/B', 'Web depois L/R/T/B', 'Erro antes L/R/T/B', 'Erro depois L/R/T/B', 'Altura Java/antes/depois'],
  inkRows.map(r => [`${r.state} ${r.viewport}`, r.region, box(r.java), box(r.before), box(r.web), err(r.errorBefore), err(r.errorAfter), `${r.java.height ?? '—'}/${r.before.height ?? '—'}/${r.web.height ?? '—'}`]))
const vertical = (() => {
  const g = new Map()
  for (const r of inkRows.filter(r => ['left', 'right', 'top', 'bottom'].some(f => (r.errorAfter[f] ?? 0) > 1))) { const k = `${r.viewport}|${r.region}`; g.set(k, [...(g.get(k) ?? []), r]) }
  return table(['Tamanho', 'Texto', 'Ocorrências', 'Java topo/base', 'Web topo/base', 'Causa no código'], [...g.entries()].map(([k, rows]) => {
    const [v, id] = k.split('|'), r = rows[0]
    const cause = id === 'input-placeholder' || id.startsWith('note-') ? 'Java usa TextPainter.visualCenterBaseline (centro da caixa visual); a web usa centerBaseline'
      : id === 'main-ribbon' ? 'MainScene.ribbon(): “Histórico” usa y=0,30h e tamanho 28 no Java; a web usa 0,27h e 31'
      : id.startsWith('task-') ? 'Risco da tarefa concluída: Java em centerY+1; web em y+0,58h' : '—'
    return [v, id, rows.length, `${r.java.top}/${r.java.bottom}`, `${r.web.top}/${r.web.bottom}`, cause]
  }))
})()
const sc = m.spriteCheck.summary
const spriteTable = table(['Classe (alfa da moldura)', 'Pixels', 'Java ≠ Web', 'Máx. Δ', 'Java = composição pré-multiplicada', 'Web = composição pré-multiplicada', 'Web = composição direta'],
  Object.entries(sc).map(([k, s]) => [k, s.pixels, s.javaVsWebDifferent, s.javaVsWebMax, `${s.javaMatchesPremultipliedComposite}/${s.pixels}`, `${s.webMatchesPremultipliedComposite}/${s.pixels}`, `${s.webMatchesStraightComposite}/${s.pixels}`]))
const decodeTable = table(['Caminho de decodificação', 'Opacos', 'Opacos diferentes do PNG', 'Semitransparentes', 'Semitransp. diferentes', 'Máx. Δ semitransp.'],
  Object.entries(m.decodeCheck.paths).map(([k, s]) => [k, s.opaque, s.opaqueDiff, s.partial, s.partialDiff, s.partialMax]))
const crops = m.crops.filter(c => c.startsWith('diag-')), worst = m.crops.filter(c => c.startsWith('worst-'))
const env = m.environment

const md = `# Medição visual da Etapa 4 — rodada de avanço em pixels do dispositivo

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é a rodada anterior
([pre-device-advance/](pre-device-advance/measurement-report-before.md), capturas preservadas); “depois” é o estado atual.
Ambos são medidos agora com o mesmo catálogo de regiões, as mesmas janelas e a mesma decodificação.

- SO: ${env.os}; Chromium ${env.chromium}; sonda Java ${env.javaProbe} (JDK 17, sem alterar fontes Java)
- DPR da comparação: 1; tamanhos 1397×742 (S=1) e 1920×1080 (S=${n(Math.min(1920 / 1397, 1080 / 742), 6)}); DPR 2: backing ${env.dpr2.backingWidth}×${env.dpr2.backingHeight}, CSS ${env.dpr2.cssWidth}×${env.dpr2.cssHeight}
- Decodificação: os PNG Java e Web são lidos em Node, byte a byte, sem gerenciamento de cor (nenhum dos PNG comparados tem gAMA/iCCP/sRGB/cHRM: ${JSON.stringify(m.pngChunks['tasks-six-1397x742'])}).
- Erro médio/canal = média, por pixel, do maior |Δ| entre R, G e B; p95 e máximo usam o mesmo Δ.

## Atenção: correção fora da lista — pinturas sobrepostas

Ao investigar o item 5, os pixels semitransparentes da moldura mostraram que a web compunha a moldura **duas ou três vezes**
(a=98, cor 145/8/60 sobre a mesa: Java 212 = 1 composição; web 186 = 1−(1−α)², 170 = 1−(1−α)³). Causa: \`App.tsx\`
disparava \`MainScene.paint\` (assíncrono) várias vezes (StrictMode, ResizeObserver, redesenho inicial) e \`paintVersion\` só
controlava o sinal \`ready\`; pinturas antigas continuavam desenhando no mesmo canvas, em número variável a cada execução.
Correção cirúrgica: uma fila serializa as pinturas e pula as versões superadas. **Todo “antes” deste relatório contém esse
defeito**; por isso o item 1 também tem uma rodada de isolamento (só o avanço muda).

## Item 1 — avanço por glifo arredondado em pixels do dispositivo

\`TextPainter.advances\`: cada glifo é medido com a fonte em tamanho×S, arredondado e dividido por S
(S = módulo do eixo x da transformação atual: escala lógica × DPR, também com rotação). Kerning desligado e um code point por
medida (sem ligaturas); \`draw\` mantém as duas passadas globais (todos os contornos e depois todos os preenchimentos);
\`centered\`, \`right\`, \`fit\`, \`ellipsize\` e \`fitEllipsis\` usam essa largura.

Validação contra a sonda Java (\`TextMetricsProbe\`: posições do GlyphVector com g.scale(S,S) e as dicas de paintScene):

${widthTable}

O único texto fora (máx. ≈3,6–4 px) é o rodapé com “✓”: a medida web usa “✔”, que é o que os dois lados pintam
(o Java troca ✓ por ✔ antes de desenhar), enquanto a sonda mediu a string original. Com rotação (bilhetes) o Java fica a até
0,14 px da regra; os desvios restantes vêm da precisão 26.6 do FreeType e não alcançam 1 px.

Caixas de tinta dos 156 textos em cada tamanho, isolando o item 1 (rodada temporária igual ao estado final, mas com avanço
arredondado em S=1; revertida, registro em [isolation-glyph-advance.json](isolation-glyph-advance.json)):

${isolationTable}

Em 1920×1080 as bordas horizontais passam de máx. 5/7 px (esquerda/direita) para máx. 1 px, com 156/156 dentro de 1 px;
em 1397×742 nada muda (S=1). Testes Vitest cobrem S=1, S=1920/1397, 0,75, 2 e rotação.

## Item 2 — posições, com geometria vinda do Java

| Caso | Causa | Correção |
|---|---|---|
| RECORD (borda direita “12 px”) | (a) A janela antiga de busca alcançava o aro da pílula, que no Java fica dentro da tolerância da cor #8A3A10: os 12 px eram artefato da medição. (b) A web não portava \`navButton\`: usava avanço+5 em vez de \`GlyphVector.getVisualBounds\`, baseline em y+0,62h em vez de centerY−centro visual e não aplicava as proporções opacas dos ícones. | Porta de \`MainScene.navButton\` (três botões, mesmo código). |
| Little Notes + coração | A web desenhava “Little Notes ♥” como texto centralizado. O Java desenha a palavra e um coração procedural (\`ProceduralArt.heart\`, raio 7, espaço 2, cor 255/120/170) como um grupo centralizado em NOTES_LABEL, com baseline por FontMetrics. | Porta de \`littleNotes()\` (título) e de \`ProceduralArt.heart\`. |
| “3 bilhetinhos” (+61 px só em 1920) | O texto estava certo; o estado das conquistas, largo demais (ver abaixo), invadia a janela de busca da contagem. | Resolvido pela correção do rótulo das conquistas e pela posse exclusiva de pixels. |
| Estado e título das conquistas | \`MainScene.label\` reduz cada metade a 94% (\`scaled(top/bottom, 0.94)\`) e \`TextPainter.centered\` ajusta a 94% da caixa; a web usava a metade inteira e 100%, então a fonte não encolhia. | Porta de \`label()\` e de \`TextPainter.centered\` (ajuste a 94%). |
| + ADD (6 px) | O Java usa \`moved(scaled(visual, 0.86), 0, 3)\` e ajuste a 94%; a web não deslocava 3 px. A caixa de tinta do contorno #A0205A não separa texto e botão (o PNG tem a mesma família de cor), por isso o caso é medido pelo erro da região. | Porta da caixa do Java. |
| CLEAR (+11 px em 1920) | A janela antiga alcançava a pílula; além disso, a baseline vinha da caixa de tinta do Canvas e não das FontMetrics Java (centróide do preenchimento 2,4 px abaixo). | \`centerBaseline\` com FontMetrics do Java (abaixo). |

Baseline: \`TextPainter.centerBaseline\` usa \`FontMetrics.getAscent/getDescent\`. A sonda mostrou que esses inteiros vêm do
FreeType no tamanho do dispositivo: tamanho×S em 26.6, \`y_scale = FT_DivFix(…, unitsPerEm)\`, métrica = unidades·y_scale/2¹⁶/64,
dividida por S, e \`(int)(0,95 + métrica)\`. Com unitsPerEm 1000, ascender 920 e descender 410 lidos do OTF, a fórmula reproduz
as 1604 combinações tamanho/escala da sonda sem nenhuma divergência (teste Vitest).

${table(['Caso', 'Tamanho', 'Textos', 'Java L/R/T/B', 'Web antes', 'Web depois', 'Máx. erro horiz. antes', 'depois', 'Máx. erro vert. antes', 'depois', 'Erro médio região antes', 'depois'], caseRows)}

Coração (região própria \`little-notes-heart\`), erro médio/canal antes → depois: ${heartRows.map(r => `${r[0]} ${r[1]} → ${r[2]}`).join('; ')}.

Recortes 3× (ordem: **Java | Web | diff**, separados por faixa branca):

${crops.map(c => `- [${c}](${c})`).join('\n')}

## Item 3 — caixas de tinta com topo, base e altura (312 combinações)

Janela de busca: o retângulo Java do próprio texto (+3 px lógicos), excluindo pixels que pertencem a outros textos; cor do
texto com tolerância de 60 por canal. Antes e depois usam exatamente as mesmas janelas.

Todas as 312:

${inkSummaryTable('all')}

1397×742:

${inkSummaryTable('1397x742')}

1920×1080:

${inkSummaryTable('1920x1080')}

${table(['Tamanho', 'Textos', 'Horizontal ≤1 px antes', 'depois', 'Vertical ≤1 px antes', 'depois', 'As quatro bordas ≤1 px antes', 'depois'], within1)}

Bordas ainda acima de 1 px (todas verticais):

${vertical}

### “Resumo” e CLEAR em 1397×742

${resumoTable}

${colorTable}

- **CLEAR**: era deslocamento vertical. O preenchimento ficava ~2,4 px abaixo (baseline pela caixa de tinta do Canvas);
  com as FontMetrics do Java fica a 0,4–0,6 px, e o erro médio da região cai de 36,8 para 9,6 (1397) e de 30,4 para 8,0 (1920).
- **Resumo**: a cor do preenchimento é a mesma e a posição vertical bate (centróide a 0,5 px). A diferença está no **contorno**
  e no **tamanho**: \`MainScene.ribbon()\` usa contorno branco com α=200 e a caixa 0,16w/0,27h/0,68w/0,55h; a web usa branco
  opaco e a caixa x+32/y+16/w−64, que encolhe a fonte (≈20% menos pixels de preenchimento). Um experimento temporário com
  \`ribbon()\` portado (revertido; [experiment-ribbon.json](experiment-ribbon.json)) levou “Resumo” de 42,8 para 16,3 em
  1397 e “Histórico” de 39,6 para 11,3. A porta não foi aplicada porque o item pedia investigação.
- **Rasterização**: o Canvas do Chromium arredonda a baseline de \`fillText\` para pixel inteiro (y=25,3 sai igual a y=25),
  mas mantém o x fracionário; o Java preenche o contorno na baseline fracionária. Isso explica desvios verticais de até
  1 px que sobram mesmo com a baseline correta.

${'<details><summary>Tabela completa das 312 caixas</summary>\n\n' + inkFullTable + '\n\n</details>'}

## Item 4 — regiões sem sobreposição

O catálogo (\`tests/visual/regions.mjs\`) usa retângulos próprios do Java para botão, ícone e rótulo, e cada pixel pertence
somente à primeira região que o contém (texto → ícones/itens → bases → painéis). Exemplo, RECORD:

${navTable}

Regiões com números idênticos que restam: ${m.duplicates.map(d => d.join(' = ')).join('; ')} — cartões diferentes com o mesmo
sprite e o mesmo desenho, sem pixels em comum.

${distTable}

## Item 5 — sprite sem escala e decodificação

Região \`frame-top-strip\` (1397×90 px no topo, só moldura sobre a mesa, sem escala nem sobreposição), estado tasks-six, 1397×742:

${spriteTable}

- **Não é idêntica byte a byte**: os pixels opacos e transparentes são idênticos; os semitransparentes diferem em no máximo
  1 nível. O Java coincide exatamente com a composição pré-multiplicada (TYPE_INT_ARGB_PRE: round(c·α/255) + mesa·(255−α)/255);
  o Skia usa outra aproximação de ÷255. Antes da correção das pinturas sobrepostas, a mesma região diferia até 57 níveis.
- **Decodificação**: o PNG da moldura não tem chunks de gama/perfil (${JSON.stringify(m.frameChunks)}); o canvas é \`${m.decodeCheck.canvasColorSpace}\`.

${decodeTable}

Os três caminhos dão o mesmo resultado e os pixels opacos coincidem com o PNG cru. As diferenças nos semitransparentes vêm da
leitura por \`getImageData\` (armazenamento pré-multiplicado de 8 bits), não da decodificação: \`colorSpaceConversion: 'none'\`
não muda nada.
- O terço de pixels diferentes que resta em 1397 vem principalmente dos painéis (degradê: ~60% dos pixels diferem, p95 = 1),
  dos sprites redimensionados (bicúbico do Java × filtro do Canvas) e da rasterização do texto.

## Item 6 — ranking, distribuições e totais

### 25 regiões piores por erro médio/canal (depois)

${rankingTable}

### Total por quadro

${totalsTable}

### Dez recortes piores (Java | Web | diff, 3×)

${worst.map(c => `- [${c}](${c})`).join('\n')}

## Divergências encontradas no código e não corrigidas (fora da lista)

- \`MainScene.ribbon()\`: caixa, tamanho por título (29 para mais de 10 letras, 28 para “Histórico”) e contorno α=200 (medido no experimento acima).
- \`TextPainter.visualCenterBaseline\` no placeholder do campo e no texto dos bilhetes (centerY+1); a web usa centerBaseline (2–4 px).
- Risco da tarefa concluída (Java centerY+1; web y+0,58h); rótulo da página de tarefas sem o \`moved(…, 0, 3)\`.
- \`ProceduralArt.timePill\` (raio = altura, traço 1,8; web raio 10, traço 1,5), \`sparkleCluster\` ao lado de “concluídas” e a estrela da barra de progresso não são desenhados na web.
- Rasterização do texto: baseline inteira no Canvas × fracionária no Java.

Dados completos: [measurements.json](measurements.json).
`
await writeFile(path.join(dir, 'measurement-report.md'), md)
console.log('relatório gerado')
