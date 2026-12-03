# Medição visual da Etapa 4 — rodada de avanço em pixels do dispositivo

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é a rodada anterior
([pre-device-advance/](pre-device-advance/measurement-report-before.md), capturas preservadas); “depois” é o estado atual.
Ambos são medidos agora com o mesmo catálogo de regiões, as mesmas janelas e a mesma decodificação.

- SO: Windows_NT 10.0.22631 x64; Chromium 159.0.8154.6; sonda Java 17.0.21.1 (JDK 17, sem alterar fontes Java)
- DPR da comparação: 1; tamanhos 1397×742 (S=1) e 1920×1080 (S=1.374374); DPR 2: backing 3840×2160, CSS 1920×1080
- Decodificação: os PNG Java e Web são lidos em Node, byte a byte, sem gerenciamento de cor (nenhum dos PNG comparados tem gAMA/iCCP/sRGB/cHRM: {"java":["IHDR","IEND"],"web":["IHDR","IEND"]}).
- Erro médio/canal = média, por pixel, do maior |Δ| entre R, G e B; p95 e máximo usam o mesmo Δ.

## Atenção: correção fora da lista — pinturas sobrepostas

Ao investigar o item 5, os pixels semitransparentes da moldura mostraram que a web compunha a moldura **duas ou três vezes**
(a=98, cor 145/8/60 sobre a mesa: Java 212 = 1 composição; web 186 = 1−(1−α)², 170 = 1−(1−α)³). Causa: `App.tsx`
disparava `MainScene.paint` (assíncrono) várias vezes (StrictMode, ResizeObserver, redesenho inicial) e `paintVersion` só
controlava o sinal `ready`; pinturas antigas continuavam desenhando no mesmo canvas, em número variável a cada execução.
Correção cirúrgica: uma fila serializa as pinturas e pula as versões superadas. **Todo “antes” deste relatório contém esse
defeito**; por isso o item 1 também tem uma rodada de isolamento (só o avanço muda).

## Item 1 — avanço por glifo arredondado em pixels do dispositivo

`TextPainter.advances`: cada glifo é medido com a fonte em tamanho×S, arredondado e dividido por S
(S = módulo do eixo x da transformação atual: escala lógica × DPR, também com rotação). Kerning desligado e um code point por
medida (sem ligaturas); `draw` mantém as duas passadas globais (todos os contornos e depois todos os preenchimentos);
`centered`, `right`, `fit`, `ellipsize` e `fitEllipsis` usam essa largura.

Validação contra a sonda Java (`TextMetricsProbe`: posições do GlyphVector com g.scale(S,S) e as dicas de paintScene):

| Escala S | Textos | Regra nova: erro médio | p95 | máx. | Exatos | Regra anterior (S=1): erro médio | p95 | máx. |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1.000000 | 54 | 0.074 | 0.000 | 4.000 | 53/54 | 0.074 | 0.000 | 4.000 |
| 1.374374 | 54 | 0.067 | 0.000 | 3.638 | 53/54 | 1.881 | 5.521 | 9.090 |
| 1.374374 girado | 162 | 0.088 | 0.054 | 3.661 | 4/162 | 1.876 | 5.475 | 9.113 |
| 0.750000 | 54 | 0.148 | 1.333 | 4.000 | 51/54 | 2.136 | 5.333 | 6.000 |
| 2.000000 | 54 | 0.139 | 0.500 | 3.500 | 47/54 | 1.315 | 4.000 | 6.000 |

O único texto fora (máx. ≈3,6–4 px) é o rodapé com “✓”: a medida web usa “✔”, que é o que os dois lados pintam
(o Java troca ✓ por ✔ antes de desenhar), enquanto a sonda mediu a string original. Com rotação (bilhetes) o Java fica a até
0,14 px da regra; os desvios restantes vêm da precisão 26.6 do FreeType e não alcançam 1 px.

Caixas de tinta dos 156 textos em cada tamanho, isolando o item 1 (rodada temporária igual ao estado final, mas com avanço
arredondado em S=1; revertida, registro em [isolation-glyph-advance.json](isolation-glyph-advance.json)):

| Tamanho | Limite | Avanço em S=1: média | p95 | máx. | ≤1 px | Avanço em S: média | p95 | máx. | ≤1 px |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1397x742 | left | 0.17 | 1 | 1 | 156/156 | 0.17 | 1 | 1 | 156/156 |
| 1397x742 | right | 0.17 | 1 | 1 | 156/156 | 0.17 | 1 | 1 | 156/156 |
| 1397x742 | top | 0.36 | 2 | 2 | 143/156 | 0.36 | 2 | 2 | 143/156 |
| 1397x742 | bottom | 0.33 | 2 | 2 | 144/156 | 0.33 | 2 | 2 | 144/156 |
| 1397x742 | width | 0.18 | 1 | 1 | 156/156 | 0.18 | 1 | 1 | 156/156 |
| 1397x742 | height | 0.14 | 1 | 2 | 155/156 | 0.14 | 1 | 2 | 155/156 |
| 1920x1080 | left | 0.47 | 3 | 5 | 142/156 | 0.06 | 1 | 1 | 156/156 |
| 1920x1080 | right | 1.29 | 5 | 7 | 113/156 | 0.04 | 0 | 1 | 156/156 |
| 1920x1080 | top | 0.51 | 4 | 4 | 137/156 | 0.52 | 4 | 4 | 137/156 |
| 1920x1080 | bottom | 0.62 | 4 | 4 | 139/156 | 0.63 | 4 | 4 | 139/156 |
| 1920x1080 | width | 1.72 | 6 | 10 | 90/156 | 0.11 | 1 | 1 | 156/156 |
| 1920x1080 | height | 0.31 | 1 | 4 | 154/156 | 0.31 | 1 | 3 | 154/156 |

Em 1920×1080 as bordas horizontais passam de máx. 5/7 px (esquerda/direita) para máx. 1 px, com 156/156 dentro de 1 px;
em 1397×742 nada muda (S=1). Testes Vitest cobrem S=1, S=1920/1397, 0,75, 2 e rotação.

## Item 2 — posições, com geometria vinda do Java

| Caso | Causa | Correção |
|---|---|---|
| RECORD (borda direita “12 px”) | (a) A janela antiga de busca alcançava o aro da pílula, que no Java fica dentro da tolerância da cor #8A3A10: os 12 px eram artefato da medição. (b) A web não portava `navButton`: usava avanço+5 em vez de `GlyphVector.getVisualBounds`, baseline em y+0,62h em vez de centerY−centro visual e não aplicava as proporções opacas dos ícones. | Porta de `MainScene.navButton` (três botões, mesmo código). |
| Little Notes + coração | A web desenhava “Little Notes ♥” como texto centralizado. O Java desenha a palavra e um coração procedural (`ProceduralArt.heart`, raio 7, espaço 2, cor 255/120/170) como um grupo centralizado em NOTES_LABEL, com baseline por FontMetrics. | Porta de `littleNotes()` (título) e de `ProceduralArt.heart`. |
| “3 bilhetinhos” (+61 px só em 1920) | O texto estava certo; o estado das conquistas, largo demais (ver abaixo), invadia a janela de busca da contagem. | Resolvido pela correção do rótulo das conquistas e pela posse exclusiva de pixels. |
| Estado e título das conquistas | `MainScene.label` reduz cada metade a 94% (`scaled(top/bottom, 0.94)`) e `TextPainter.centered` ajusta a 94% da caixa; a web usava a metade inteira e 100%, então a fonte não encolhia. | Porta de `label()` e de `TextPainter.centered` (ajuste a 94%). |
| + ADD (6 px) | O Java usa `moved(scaled(visual, 0.86), 0, 3)` e ajuste a 94%; a web não deslocava 3 px. A caixa de tinta do contorno #A0205A não separa texto e botão (o PNG tem a mesma família de cor), por isso o caso é medido pelo erro da região. | Porta da caixa do Java. |
| CLEAR (+11 px em 1920) | A janela antiga alcançava a pílula; além disso, a baseline vinha da caixa de tinta do Canvas e não das FontMetrics Java (centróide do preenchimento 2,4 px abaixo). | `centerBaseline` com FontMetrics do Java (abaixo). |

Baseline: `TextPainter.centerBaseline` usa `FontMetrics.getAscent/getDescent`. A sonda mostrou que esses inteiros vêm do
FreeType no tamanho do dispositivo: tamanho×S em 26.6, `y_scale = FT_DivFix(…, unitsPerEm)`, métrica = unidades·y_scale/2¹⁶/64,
dividida por S, e `(int)(0,95 + métrica)`. Com unitsPerEm 1000, ascender 920 e descender 410 lidos do OTF, a fórmula reproduz
as 1604 combinações tamanho/escala da sonda sem nenhuma divergência (teste Vitest).

| Caso | Tamanho | Textos | Java L/R/T/B | Web antes | Web depois | Máx. erro horiz. antes | depois | Máx. erro vert. antes | depois | Erro médio região antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| RECORD | 1397x742 | 6 | 196/289/460/481 | 194/287/459/481 | 197/289/461/482 | 2 | 1 | 1 | 1 | 95.05 | 22.12 |
| RECORD | 1920x1080 | 6 | 270/397/663/692 | 267/394/662/692 | 270/398/663/693 | 4 | 1 | 1 | 1 | 91.98 | 28.25 |
| Little Notes (título) | 1397x742 | 6 | 918/1040/535/551 | 916/1037/537/553 | 918/1040/535/551 | 3 | 0 | 2 | 0 | 57.67 | 5.97 |
| Little Notes (título) | 1920x1080 | 6 | 1261/1430/765/788 | 1258/1426/768/791 | 1261/1430/765/787 | 4 | 0 | 3 | 1 | 64.65 | 8.95 |
| 3 bilhetinhos | 1397x742 | 6 | 934/1040/566/578 | 934/1087/567/580 | 934/1040/566/578 | 47 | 0 | 2 | 0 | 14.64 | 2.91 |
| 3 bilhetinhos | 1920x1080 | 6 | 1283/1430/808/825 | 1283/1495/810/828 | 1283/1430/807/825 | 65 | 1 | 3 | 1 | 17.25 | 2.16 |
| Estado das conquistas | 1397x742 | 6 | 1094/1243/567/580 | 1086/1250/566/581 | 1094/1243/567/580 | 8 | 0 | 1 | 0 | 16.72 | 6.18 |
| Estado das conquistas | 1920x1080 | 6 | 1505/1706/809/828 | 1493/1718/808/830 | 1505/1706/808/827 | 12 | 0 | 2 | 1 | 18.36 | 4.60 |
| + ADD | 1397x742 | 6 | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0 | 0 | 0 | 0 | 7.99 | 6.20 |
| + ADD | 1920x1080 | 6 | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0 | 0 | 0 | 0 | 10.18 | 5.03 |
| CLEAR | 1397x742 | 1 | 717/823/201/237 | 717/823/201/238 | 717/823/201/237 | 0 | 0 | 1 | 0 | 36.76 | 9.60 |
| CLEAR | 1920x1080 | 1 | 987/1132/306/357 | 986/1132/306/358 | 986/1132/306/357 | 1 | 1 | 1 | 0 | 30.35 | 8.03 |
| Título das conquistas | 1397x742 | 6 | 1098/1239/536/553 | 1095/1243/536/554 | 1098/1239/535/552 | 4 | 0 | 1 | 1 | 24.60 | 7.19 |
| Título das conquistas | 1920x1080 | 6 | 1507/1706/766/790 | 1505/1709/767/792 | 1507/1706/766/790 | 3 | 0 | 2 | 1 | 15.57 | 4.68 |

Coração (região própria `little-notes-heart`), erro médio/canal antes → depois: 1397x742 89.92 → 1.13; 1920x1080 89.81 → 0.88.

Recortes 3× (ordem: **Java | Web | diff**, separados por faixa branca):

- [diag-nav-record-tasks-notes-max-1397x742-3x.png](diag-nav-record-tasks-notes-max-1397x742-3x.png)
- [diag-nav-record-tasks-notes-max-1920x1080-3x.png](diag-nav-record-tasks-notes-max-1920x1080-3x.png)
- [diag-little-notes-title-tasks-notes-max-1397x742-3x.png](diag-little-notes-title-tasks-notes-max-1397x742-3x.png)
- [diag-little-notes-title-tasks-notes-max-1920x1080-3x.png](diag-little-notes-title-tasks-notes-max-1920x1080-3x.png)
- [diag-little-notes-count-tasks-notes-max-1397x742-3x.png](diag-little-notes-count-tasks-notes-max-1397x742-3x.png)
- [diag-little-notes-count-tasks-notes-max-1920x1080-3x.png](diag-little-notes-count-tasks-notes-max-1920x1080-3x.png)
- [diag-achievement-state-tasks-notes-max-1397x742-3x.png](diag-achievement-state-tasks-notes-max-1397x742-3x.png)
- [diag-achievement-state-tasks-notes-max-1920x1080-3x.png](diag-achievement-state-tasks-notes-max-1920x1080-3x.png)
- [diag-achievement-title-tasks-notes-max-1397x742-3x.png](diag-achievement-title-tasks-notes-max-1397x742-3x.png)
- [diag-achievement-title-tasks-notes-max-1920x1080-3x.png](diag-achievement-title-tasks-notes-max-1920x1080-3x.png)
- [diag-add-label-tasks-notes-max-1397x742-3x.png](diag-add-label-tasks-notes-max-1397x742-3x.png)
- [diag-add-label-tasks-notes-max-1920x1080-3x.png](diag-add-label-tasks-notes-max-1920x1080-3x.png)
- [diag-clear-label-history-notes-max-1397x742-3x.png](diag-clear-label-history-notes-max-1397x742-3x.png)
- [diag-clear-label-history-notes-max-1920x1080-3x.png](diag-clear-label-history-notes-max-1920x1080-3x.png)
- [diag-summary-ribbon-title-history-notes-max-1397x742-3x.png](diag-summary-ribbon-title-history-notes-max-1397x742-3x.png)
- [diag-summary-ribbon-title-history-notes-max-1920x1080-3x.png](diag-summary-ribbon-title-history-notes-max-1920x1080-3x.png)

## Item 3 — caixas de tinta com topo, base e altura (312 combinações)

Janela de busca: o retângulo Java do próprio texto (+3 px lógicos), excluindo pixels que pertencem a outros textos; cor do
texto com tolerância de 60 por canal. Antes e depois usam exatamente as mesmas janelas.

Todas as 312:

| Limite | Antes média | Antes p95 | Antes máx. | Depois média | Depois p95 | Depois máx. |
|---|---|---:|---:|---:|---:|---:|
| left | 0.85 | 3 | 12 | 0.12 | 1 | 1 |
| right | 2.65 | 8 | 65 | 0.11 | 1 | 1 |
| top | 0.80 | 3 | 3 | 0.44 | 2 | 4 |
| bottom | 1.04 | 3 | 15 | 0.48 | 2 | 4 |
| width | 2.77 | 15 | 65 | 0.14 | 1 | 1 |
| height | 0.71 | 2 | 15 | 0.22 | 1 | 3 |

1397×742:

| Limite | Antes média | Antes p95 | Antes máx. | Depois média | Depois p95 | Depois máx. |
|---|---|---:|---:|---:|---:|---:|
| left | 0.66 | 3 | 8 | 0.17 | 1 | 1 |
| right | 1.59 | 4 | 47 | 0.17 | 1 | 1 |
| top | 0.70 | 2 | 3 | 0.36 | 2 | 2 |
| bottom | 0.60 | 2 | 2 | 0.33 | 2 | 2 |
| width | 1.54 | 7 | 47 | 0.18 | 1 | 1 |
| height | 0.38 | 1 | 2 | 0.14 | 1 | 2 |

1920×1080:

| Limite | Antes média | Antes p95 | Antes máx. | Depois média | Depois p95 | Depois máx. |
|---|---|---:|---:|---:|---:|---:|
| left | 1.04 | 4 | 12 | 0.06 | 1 | 1 |
| right | 3.71 | 21 | 65 | 0.04 | 0 | 1 |
| top | 0.91 | 3 | 3 | 0.52 | 4 | 4 |
| bottom | 1.47 | 3 | 15 | 0.63 | 4 | 4 |
| width | 4.00 | 21 | 65 | 0.11 | 1 | 1 |
| height | 1.04 | 3 | 15 | 0.31 | 1 | 3 |

| Tamanho | Textos | Horizontal ≤1 px antes | depois | Vertical ≤1 px antes | depois | As quatro bordas ≤1 px antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|
| 1397x742 | 156 | 123 | 156 | 123 | 143 | 111 | 143 |
| 1920x1080 | 156 | 88 | 156 | 105 | 137 | 76 | 137 |

Bordas ainda acima de 1 px (todas verticais):

| Tamanho | Texto | Ocorrências | Java topo/base | Web topo/base | Causa no código |
|---|---|---:|---:|---:|---:|
| 1397x742 | input-placeholder | 6 | 122/137 | 120/135 | Java usa TextPainter.visualCenterBaseline (centro da caixa visual); a web usa centerBaseline |
| 1397x742 | note-1 | 6 | 418/432 | 416/430 | Java usa TextPainter.visualCenterBaseline (centro da caixa visual); a web usa centerBaseline |
| 1920x1080 | input-placeholder | 6 | 197/219 | 193/215 | Java usa TextPainter.visualCenterBaseline (centro da caixa visual); a web usa centerBaseline |
| 1920x1080 | note-1 | 6 | 605/625 | 601/621 | Java usa TextPainter.visualCenterBaseline (centro da caixa visual); a web usa centerBaseline |
| 1920x1080 | note-2 | 5 | 657/677 | 655/675 | Java usa TextPainter.visualCenterBaseline (centro da caixa visual); a web usa centerBaseline |
| 1397x742 | main-ribbon | 1 | 195/226 | 193/226 | MainScene.ribbon(): “Histórico” usa y=0,30h e tamanho 28 no Java; a web usa 0,27h e 31 |
| 1920x1080 | main-ribbon | 1 | 298/342 | 295/342 | MainScene.ribbon(): “Histórico” usa y=0,30h e tamanho 28 no Java; a web usa 0,27h e 31 |
| 1920x1080 | task-5 | 1 | 699/752 | 696/752 | Risco da tarefa concluída: Java em centerY+1; web em y+0,58h |

### “Resumo” e CLEAR em 1397×742

| Região | Tamanho | Erro antes | Erro depois | Melhor deslocamento (dx,dy) | Erro no melhor deslocamento | Com ribbon() do Java (experimento) |
|---|---|---:|---:|---:|---:|---:|
| summary-ribbon-title | 1397x742 | 45.23 | 40.60 | -1,0 | 40.00 | 42.79 → 16.28 |
| summary-ribbon-title | 1920x1080 | 42.69 | 35.05 | 0,0 | 35.05 | 36.43 → 8.41 |
| history-clear-label | 1397x742 | 36.76 | 9.60 | 0,0 | 9.60 | — |
| history-clear-label | 1920x1080 | 30.35 | 8.03 | 0,0 | 8.03 | — |
| main-ribbon-title | 1397x742 | 54.35 | 35.86 | -1,0 | 34.69 | 39.62 → 11.28 |
| main-ribbon-title | 1920x1080 | 53.59 | 32.70 | 0,0 | 32.70 | 36.85 → 9.00 |

| Região | Tamanho | Java preench./contorno (px) | Web antes | Web depois | Centróide y do preench. Java / antes / depois |
|---|---|---:|---:|---:|---:|
| summary-ribbon-title | 1397x742 | 861/1342 | 805/1481 | 652/1394 | 203.2 / 206.6 / 204.2 |
| history-clear-label | 1397x742 | 452/791 | 481/892 | 481/778 | 217.9 / 220.3 / 218.3 |
| summary-ribbon-title | 1920x1080 | 1713/2690 | 1564/3084 | 1380/2829 | 308.1 / 314.4 / 309.9 |
| history-clear-label | 1920x1080 | 891/1517 | 937/1769 | 932/1644 | 330.0 / 332.4 / 330.5 |

- **CLEAR**: era deslocamento vertical. O preenchimento ficava ~2,4 px abaixo (baseline pela caixa de tinta do Canvas);
  com as FontMetrics do Java fica a 0,4–0,6 px, e o erro médio da região cai de 36,8 para 9,6 (1397) e de 30,4 para 8,0 (1920).
- **Resumo**: a cor do preenchimento é a mesma e a posição vertical bate (centróide a 0,5 px). A diferença está no **contorno**
  e no **tamanho**: `MainScene.ribbon()` usa contorno branco com α=200 e a caixa 0,16w/0,27h/0,68w/0,55h; a web usa branco
  opaco e a caixa x+32/y+16/w−64, que encolhe a fonte (≈20% menos pixels de preenchimento). Um experimento temporário com
  `ribbon()` portado (revertido; [experiment-ribbon.json](experiment-ribbon.json)) levou “Resumo” de 42,8 para 16,3 em
  1397 e “Histórico” de 39,6 para 11,3. A porta não foi aplicada porque o item pedia investigação.
- **Rasterização**: o Canvas do Chromium arredonda a baseline de `fillText` para pixel inteiro (y=25,3 sai igual a y=25),
  mas mantém o x fracionário; o Java preenche o contorno na baseline fracionária. Isso explica desvios verticais de até
  1 px que sobram mesmo com a baseline correta.

<details><summary>Tabela completa das 312 caixas</summary>

| Estado/tamanho | Texto | Java L/R/T/B | Web antes L/R/T/B | Web depois L/R/T/B | Erro antes L/R/T/B | Erro depois L/R/T/B | Altura Java/antes/depois |
|---|---|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| tasks-notes-max 1397x742 | nav-list | 206/267/292/316 | 204/265/290/314 | 205/266/292/316 | 2/2/2/2 | 1/1/0/0 | 25/25/25 |
| tasks-notes-max 1397x742 | nav-observers | 186/281/376/399 | 183/278/374/397 | 186/280/376/399 | 3/3/2/2 | 0/1/0/0 | 24/24/24 |
| tasks-notes-max 1397x742 | nav-history | 196/289/460/481 | 194/287/459/481 | 197/289/461/482 | 2/2/1/0 | 1/0/1/1 | 22/23/22 |
| tasks-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/119/135 | 393/661/120/135 | 0/0/3/2 | 0/0/2/2 | 16/17/16 |
| tasks-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| tasks-notes-max 1397x742 | main-ribbon | 378/519/181/226 | 378/519/180/226 | 378/519/181/226 | 0/0/1/0 | 0/0/0/0 | 46/47/46 |
| tasks-notes-max 1397x742 | task-page | 716/794/178/222 | 715/794/178/222 | 716/794/178/222 | 1/0/0/0 | 0/0/0/0 | 45/45/45 |
| tasks-notes-max 1397x742 | task-1 | 401/767/245/291 | 401/767/245/290 | 401/767/245/291 | 0/0/0/1 | 0/0/0/0 | 47/46/47 |
| tasks-notes-max 1397x742 | task-2 | 398/770/303/346 | 398/770/303/346 | 398/770/303/347 | 0/0/0/0 | 0/0/0/1 | 44/44/45 |
| tasks-notes-max 1397x742 | task-3 | 405/619/374/390 | 405/620/374/390 | 406/619/374/390 | 0/1/0/0 | 1/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | task-4 | 404/658/432/453 | 404/658/432/453 | 404/658/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/179/223 | 919/1048/180/223 | 0/0/1/0 | 0/0/0/0 | 44/45/44 |
| tasks-notes-max 1397x742 | counter | 913/1043/272/322 | 913/1044/272/322 | 914/1043/272/322 | 0/1/0/0 | 1/0/0/0 | 51/51/51 |
| tasks-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1154/269/286 | 1077/1153/269/286 | 1/0/1/0 | 1/1/1/0 | 17/18/18 |
| tasks-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| tasks-notes-max 1397x742 | notes-title | 918/1040/535/551 | 916/1037/537/553 | 918/1040/535/551 | 2/3/2/2 | 0/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1087/567/580 | 934/1040/566/578 | 0/47/1/2 | 0/0/0/0 | 13/14/13 |
| tasks-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/432 | 926/1040/416/430 | 0/0/0/0 | 0/0/2/2 | 15/15/15 |
| tasks-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/470 | 923/1044/455/469 | 0/0/1/0 | 0/0/1/1 | 15/16/15 |
| tasks-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/493/507 | 0/0/1/1 | 0/0/1/1 | 15/15/15 |
| tasks-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1095/1243/536/554 | 1098/1239/535/552 | 3/4/0/1 | 0/0/1/1 | 18/19/18 |
| tasks-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1086/1250/566/581 | 1094/1243/567/580 | 8/7/1/1 | 0/0/0/0 | 14/16/14 |
| tasks-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| tasks-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| tasks-notes-max 1920x1080 | nav-list | 283/366/431/464 | 280/365/428/462 | 282/366/431/465 | 3/1/3/2 | 1/0/0/1 | 34/35/35 |
| tasks-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 252/383/544/576 | 255/386/547/579 | 3/3/3/2 | 0/0/0/1 | 32/33/33 |
| tasks-notes-max 1920x1080 | nav-history | 270/397/663/692 | 267/394/662/692 | 270/398/663/693 | 3/3/1/0 | 0/1/0/1 | 30/31/31 |
| tasks-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/909/194/216 | 540/904/193/215 | 0/5/3/3 | 0/0/4/4 | 23/23/23 |
| tasks-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| tasks-notes-max 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-notes-max 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-notes-max 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/370/431 | 552/1054/368/431 | 0/0/2/0 | 0/0/0/0 | 64/62/64 |
| tasks-notes-max 1920x1080 | task-2 | 547/1058/449/507 | 547/1058/449/507 | 547/1058/449/507 | 0/0/0/0 | 0/0/0/0 | 59/59/59 |
| tasks-notes-max 1920x1080 | task-3 | 557/851/545/567 | 557/852/545/567 | 557/851/545/567 | 0/1/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-notes-max 1920x1080 | task-4 | 555/898/624/653 | 555/906/624/653 | 556/898/624/653 | 0/8/0/0 | 1/0/0/0 | 30/30/30 |
| tasks-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/337 | 1263/1440/276/336 | 0/0/0/1 | 0/0/0/0 | 61/62/61 |
| tasks-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1255/1436/403/472 | 1256/1435/403/472 | 1/1/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1605/400/438 | 1481/1584/400/423 | 0/21/0/15 | 0/0/0/0 | 24/39/24 |
| tasks-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1641/439/462 | 1482/1638/439/462 | 0/3/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1258/1426/768/791 | 1261/1430/765/787 | 3/4/3/3 | 0/0/0/1 | 24/24/23 |
| tasks-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1495/810/828 | 1283/1430/807/825 | 0/65/2/3 | 0/0/1/0 | 18/19/19 |
| tasks-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1272/1430/604/624 | 1273/1430/601/621 | 1/0/1/1 | 0/0/4/4 | 21/21/21 |
| tasks-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1268/1435/656/676 | 1269/1434/655/675 | 1/1/1/1 | 0/0/2/2 | 21/21/21 |
| tasks-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1272/1431/708/727 | 1268/1435/708/727 | 4/4/1/1 | 0/0/1/1 | 20/20/20 |
| tasks-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1505/1709/767/792 | 1507/1706/766/790 | 2/3/1/2 | 0/0/0/0 | 25/26/25 |
| tasks-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1493/1718/808/830 | 1505/1706/808/827 | 12/12/1/2 | 0/0/1/1 | 20/23/20 |
| tasks-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| observers-notes-max 1397x742 | nav-list | 206/267/292/316 | 204/265/290/314 | 205/266/292/316 | 2/2/2/2 | 1/1/0/0 | 25/25/25 |
| observers-notes-max 1397x742 | nav-observers | 186/281/376/399 | 183/278/374/397 | 186/280/376/399 | 3/3/2/2 | 0/1/0/0 | 24/24/24 |
| observers-notes-max 1397x742 | nav-history | 196/289/460/481 | 194/287/459/481 | 197/289/461/482 | 2/2/1/0 | 1/0/1/1 | 22/23/22 |
| observers-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/119/135 | 393/661/120/135 | 0/0/3/2 | 0/0/2/2 | 16/17/16 |
| observers-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | main-ribbon | 371/540/181/226 | 371/540/181/226 | 371/540/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-notes-max 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/289/304 | 437/525/290/305 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | observer-description-1 | 437/594/315/326 | 436/595/315/325 | 437/594/315/325 | 1/1/0/1 | 0/0/0/1 | 12/11/11 |
| observers-notes-max 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/397/412 | 437/528/398/413 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-notes-max 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/505/524 | 437/546/506/525 | 0/0/1/1 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1397x742 | observer-description-3 | 437/652/531/542 | 436/653/531/541 | 437/652/531/541 | 1/1/0/1 | 0/0/0/1 | 12/11/11 |
| observers-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/179/223 | 919/1048/180/223 | 0/0/1/0 | 0/0/0/0 | 44/45/44 |
| observers-notes-max 1397x742 | counter | 913/1043/272/322 | 913/1044/272/322 | 914/1043/272/322 | 0/1/0/0 | 1/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1154/269/286 | 1077/1153/269/286 | 1/0/1/0 | 1/1/1/0 | 17/18/18 |
| observers-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| observers-notes-max 1397x742 | notes-title | 918/1040/535/551 | 916/1037/537/553 | 918/1040/535/551 | 2/3/2/2 | 0/0/0/0 | 17/17/17 |
| observers-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1087/567/580 | 934/1040/566/578 | 0/47/1/2 | 0/0/0/0 | 13/14/13 |
| observers-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/432 | 926/1040/416/430 | 0/0/0/0 | 0/0/2/2 | 15/15/15 |
| observers-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/470 | 923/1044/455/469 | 0/0/1/0 | 0/0/1/1 | 15/16/15 |
| observers-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/493/507 | 0/0/1/1 | 0/0/1/1 | 15/15/15 |
| observers-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1095/1243/536/554 | 1098/1239/535/552 | 3/4/0/1 | 0/0/1/1 | 18/19/18 |
| observers-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1086/1250/566/581 | 1094/1243/567/580 | 8/7/1/1 | 0/0/0/0 | 14/16/14 |
| observers-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| observers-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| observers-notes-max 1920x1080 | nav-list | 283/366/431/464 | 280/365/428/462 | 282/366/431/465 | 3/1/3/2 | 1/0/0/1 | 34/35/35 |
| observers-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 252/383/544/576 | 255/386/547/579 | 3/3/3/2 | 0/0/0/1 | 32/33/33 |
| observers-notes-max 1920x1080 | nav-history | 270/397/663/692 | 267/394/662/692 | 270/398/663/693 | 3/3/1/0 | 0/1/0/1 | 30/31/31 |
| observers-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/909/194/216 | 540/904/193/215 | 0/5/3/3 | 0/0/4/4 | 23/23/23 |
| observers-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-notes-max 1920x1080 | main-ribbon | 510/743/279/342 | 510/743/279/342 | 510/743/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-notes-max 1920x1080 | observer-title-1 | 601/721/428/449 | 601/723/427/448 | 601/721/428/449 | 0/2/1/1 | 0/0/0/0 | 22/22/22 |
| observers-notes-max 1920x1080 | observer-description-1 | 600/817/463/478 | 600/818/463/478 | 600/817/463/478 | 0/1/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/597 | 600/726/576/597 | 0/0/0/1 | 0/0/0/1 | 23/22/22 |
| observers-notes-max 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/621 | 600/860/611/622 | 0/0/0/1 | 0/0/0/0 | 12/11/12 |
| observers-notes-max 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/725/751 | 600/751/726/752 | 0/0/1/1 | 0/0/0/0 | 27/27/27 |
| observers-notes-max 1920x1080 | observer-description-3 | 600/892/760/775 | 600/897/760/775 | 600/892/760/775 | 0/5/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/337 | 1263/1440/276/336 | 0/0/0/1 | 0/0/0/0 | 61/62/61 |
| observers-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1255/1436/403/472 | 1256/1435/403/472 | 1/1/0/0 | 0/0/0/0 | 70/70/70 |
| observers-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1605/400/438 | 1481/1584/400/423 | 0/21/0/15 | 0/0/0/0 | 24/39/24 |
| observers-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1641/439/462 | 1482/1638/439/462 | 0/3/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1258/1426/768/791 | 1261/1430/765/787 | 3/4/3/3 | 0/0/0/1 | 24/24/23 |
| observers-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1495/810/828 | 1283/1430/807/825 | 0/65/2/3 | 0/0/1/0 | 18/19/19 |
| observers-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1272/1430/604/624 | 1273/1430/601/621 | 1/0/1/1 | 0/0/4/4 | 21/21/21 |
| observers-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1268/1435/656/676 | 1269/1434/655/675 | 1/1/1/1 | 0/0/2/2 | 21/21/21 |
| observers-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1272/1431/708/727 | 1268/1435/708/727 | 4/4/1/1 | 0/0/1/1 | 20/20/20 |
| observers-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1505/1709/767/792 | 1507/1706/766/790 | 2/3/1/2 | 0/0/0/0 | 25/26/25 |
| observers-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1493/1718/808/830 | 1505/1706/808/827 | 12/12/1/2 | 0/0/1/1 | 20/23/20 |
| observers-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| history-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| history-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| history-notes-max 1397x742 | nav-list | 206/267/292/316 | 203/265/289/314 | 205/266/292/316 | 3/2/3/2 | 1/1/0/0 | 25/26/25 |
| history-notes-max 1397x742 | nav-observers | 186/281/376/399 | 183/278/374/397 | 186/280/376/399 | 3/3/2/2 | 0/1/0/0 | 24/24/24 |
| history-notes-max 1397x742 | nav-history | 196/289/460/481 | 194/287/459/481 | 197/289/461/482 | 2/2/1/0 | 1/0/1/1 | 22/23/22 |
| history-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/119/135 | 393/661/120/135 | 0/0/3/2 | 0/0/2/2 | 16/17/16 |
| history-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| history-notes-max 1397x742 | main-ribbon | 378/519/195/226 | 378/519/195/226 | 378/519/193/226 | 0/0/0/0 | 0/0/2/0 | 32/32/34 |
| history-notes-max 1397x742 | history-clear | 717/823/201/237 | 717/823/201/238 | 717/823/201/237 | 0/0/0/1 | 0/0/0/0 | 37/38/37 |
| history-notes-max 1397x742 | history-time-1 | 375/416/262/272 | 375/416/263/274 | 375/416/261/272 | 0/0/1/2 | 0/0/1/0 | 11/12/12 |
| history-notes-max 1397x742 | history-text-1 | 452/750/259/277 | 452/750/259/277 | 452/750/259/277 | 0/0/0/0 | 0/0/0/0 | 19/19/19 |
| history-notes-max 1397x742 | history-time-2 | 372/413/318/329 | 372/413/319/330 | 372/413/318/329 | 0/0/1/1 | 0/0/0/0 | 12/12/12 |
| history-notes-max 1397x742 | history-text-2 | 446/727/316/329 | 446/727/316/330 | 446/727/315/329 | 0/0/0/1 | 0/0/1/0 | 14/15/15 |
| history-notes-max 1397x742 | history-time-3 | 374/415/378/389 | 374/415/379/390 | 374/415/378/389 | 0/0/1/1 | 0/0/0/0 | 12/12/12 |
| history-notes-max 1397x742 | history-text-3 | 450/736/376/393 | 450/736/376/395 | 450/736/375/393 | 0/0/0/2 | 0/0/1/0 | 18/20/19 |
| history-notes-max 1397x742 | history-time-4 | 373/414/436/446 | 373/414/437/448 | 373/414/435/446 | 0/0/1/2 | 0/0/1/0 | 11/12/12 |
| history-notes-max 1397x742 | history-text-4 | 448/700/433/447 | 448/700/433/447 | 448/699/433/447 | 0/0/0/0 | 0/1/0/0 | 15/15/15 |
| history-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/179/223 | 919/1048/180/223 | 0/0/1/0 | 0/0/0/0 | 44/45/44 |
| history-notes-max 1397x742 | counter | 913/1043/272/322 | 913/1044/272/322 | 914/1043/272/322 | 0/1/0/0 | 1/0/0/0 | 51/51/51 |
| history-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1154/269/286 | 1077/1153/269/286 | 1/0/1/0 | 1/1/1/0 | 17/18/18 |
| history-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| history-notes-max 1397x742 | notes-title | 918/1040/535/551 | 916/1038/537/553 | 918/1040/535/551 | 2/2/2/2 | 0/0/0/0 | 17/17/17 |
| history-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1087/567/580 | 934/1040/566/578 | 0/47/1/2 | 0/0/0/0 | 13/14/13 |
| history-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/432 | 926/1040/416/430 | 0/0/0/0 | 0/0/2/2 | 15/15/15 |
| history-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/470 | 923/1044/455/469 | 0/0/1/0 | 0/0/1/1 | 15/16/15 |
| history-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/493/507 | 0/0/1/1 | 0/0/1/1 | 15/15/15 |
| history-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1095/1243/536/554 | 1098/1239/535/552 | 3/4/0/1 | 0/0/1/1 | 18/19/18 |
| history-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1086/1250/566/581 | 1094/1243/567/580 | 8/7/1/1 | 0/0/0/0 | 14/16/14 |
| history-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| history-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| history-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| history-notes-max 1920x1080 | nav-list | 283/366/431/464 | 280/365/428/462 | 282/366/431/465 | 3/1/3/2 | 1/0/0/1 | 34/35/35 |
| history-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 252/383/544/576 | 255/386/547/579 | 3/3/3/2 | 0/0/0/1 | 32/33/33 |
| history-notes-max 1920x1080 | nav-history | 270/397/663/692 | 267/394/662/692 | 270/398/663/693 | 3/3/1/0 | 0/1/0/1 | 30/31/31 |
| history-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/909/194/216 | 540/904/193/215 | 0/5/3/3 | 0/0/4/4 | 23/23/23 |
| history-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| history-notes-max 1920x1080 | main-ribbon | 519/713/298/342 | 519/713/299/342 | 519/713/295/342 | 0/0/1/0 | 0/0/3/0 | 45/44/48 |
| history-notes-max 1920x1080 | history-clear | 987/1132/306/357 | 986/1132/306/358 | 986/1132/306/357 | 1/0/0/1 | 1/0/0/0 | 52/53/52 |
| history-notes-max 1920x1080 | history-time-1 | 515/572/390/405 | 515/572/392/407 | 515/572/390/405 | 0/0/2/2 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-1 | 621/1028/386/411 | 621/1032/386/412 | 621/1028/385/411 | 0/4/0/1 | 0/0/1/0 | 26/27/27 |
| history-notes-max 1920x1080 | history-time-2 | 511/568/468/482 | 511/568/470/485 | 511/568/467/482 | 0/0/2/3 | 0/0/1/0 | 15/16/16 |
| history-notes-max 1920x1080 | history-text-2 | 613/999/464/483 | 613/1000/464/484 | 613/999/463/483 | 0/1/0/1 | 0/0/1/0 | 20/21/21 |
| history-notes-max 1920x1080 | history-time-3 | 514/571/550/565 | 514/570/552/567 | 514/571/550/565 | 0/1/2/2 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-3 | 618/1012/546/571 | 618/1012/547/572 | 618/1012/546/571 | 0/0/1/1 | 0/0/0/0 | 26/26/26 |
| history-notes-max 1920x1080 | history-time-4 | 512/569/629/644 | 513/569/631/646 | 512/569/629/644 | 1/0/2/2 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-4 | 616/964/625/645 | 616/962/626/645 | 616/964/625/644 | 0/2/1/0 | 0/0/0/1 | 21/20/20 |
| history-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/337 | 1263/1440/276/336 | 0/0/0/1 | 0/0/0/0 | 61/62/61 |
| history-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1255/1436/403/472 | 1256/1435/403/472 | 1/1/0/0 | 0/0/0/0 | 70/70/70 |
| history-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1605/400/438 | 1481/1584/400/423 | 0/21/0/15 | 0/0/0/0 | 24/39/24 |
| history-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1641/439/462 | 1482/1638/439/462 | 0/3/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1258/1426/768/791 | 1261/1430/765/787 | 3/4/3/3 | 0/0/0/1 | 24/24/23 |
| history-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1495/810/828 | 1283/1430/807/825 | 0/65/2/3 | 0/0/1/0 | 18/19/19 |
| history-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1272/1430/604/624 | 1273/1430/601/621 | 1/0/1/1 | 0/0/4/4 | 21/21/21 |
| history-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1268/1435/656/676 | 1269/1434/655/675 | 1/1/1/1 | 0/0/2/2 | 21/21/21 |
| history-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1272/1431/708/727 | 1268/1435/708/727 | 4/4/1/1 | 0/0/1/1 | 20/20/20 |
| history-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1505/1709/767/792 | 1507/1706/766/790 | 2/3/1/2 | 0/0/0/0 | 25/26/25 |
| history-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1493/1718/808/830 | 1505/1706/808/827 | 12/12/1/2 | 0/0/1/1 | 20/23/20 |
| history-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| tasks-six 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-six 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| tasks-six 1397x742 | nav-list | 206/267/292/316 | 204/265/290/314 | 205/266/292/316 | 2/2/2/2 | 1/1/0/0 | 25/25/25 |
| tasks-six 1397x742 | nav-observers | 186/281/376/399 | 183/278/374/397 | 186/280/376/399 | 3/3/2/2 | 0/1/0/0 | 24/24/24 |
| tasks-six 1397x742 | nav-history | 196/289/460/481 | 194/287/460/481 | 197/289/461/482 | 2/2/0/0 | 1/0/1/1 | 22/22/22 |
| tasks-six 1397x742 | input-placeholder | 393/661/122/137 | 393/661/120/135 | 393/661/120/135 | 0/0/2/2 | 0/0/2/2 | 16/16/16 |
| tasks-six 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| tasks-six 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| tasks-six 1397x742 | task-page | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| tasks-six 1397x742 | task-1 | 401/767/245/291 | 401/767/245/291 | 401/767/245/291 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-six 1397x742 | task-2 | 403/698/314/335 | 403/697/313/335 | 403/697/313/335 | 0/1/1/0 | 0/1/1/0 | 22/23/23 |
| tasks-six 1397x742 | task-3 | 400/768/362/407 | 400/768/362/407 | 400/768/362/407 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| tasks-six 1397x742 | task-4 | 404/666/432/453 | 404/666/432/453 | 404/666/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-six 1397x742 | task-5 | 397/771/482/524 | 397/771/482/524 | 397/771/482/524 | 0/0/0/0 | 0/0/0/0 | 43/43/43 |
| tasks-six 1397x742 | task-6 | 403/623/552/573 | 403/623/552/573 | 403/623/552/573 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-six 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| tasks-six 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| tasks-six 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1077/1153/269/286 | 1/1/1/0 | 1/1/1/0 | 17/18/18 |
| tasks-six 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1193/297/314 | 0/1/0/0 | 0/1/0/0 | 18/18/18 |
| tasks-six 1397x742 | notes-title | 918/1040/535/551 | 916/1037/537/553 | 918/1040/535/551 | 2/3/2/2 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | notes-count | 934/1040/566/578 | 934/1040/568/580 | 934/1040/566/578 | 0/0/2/2 | 0/0/0/0 | 13/13/13 |
| tasks-six 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/432 | 926/1040/416/430 | 0/0/0/0 | 0/0/2/2 | 15/15/15 |
| tasks-six 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/470 | 923/1044/455/469 | 0/0/1/0 | 0/0/1/1 | 15/16/15 |
| tasks-six 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/493/507 | 0/0/1/1 | 0/0/1/1 | 15/15/15 |
| tasks-six 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/535/555 | 1111/1226/536/556 | 0/0/1/0 | 0/0/0/1 | 20/21/21 |
| tasks-six 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-six 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| tasks-six 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| tasks-six 1920x1080 | nav-list | 283/366/431/464 | 280/365/428/462 | 282/366/431/465 | 3/1/3/2 | 1/0/0/1 | 34/35/35 |
| tasks-six 1920x1080 | nav-observers | 255/386/547/578 | 252/383/544/576 | 255/386/547/579 | 3/3/3/2 | 0/0/0/1 | 32/33/33 |
| tasks-six 1920x1080 | nav-history | 270/397/663/692 | 267/394/662/692 | 270/398/663/693 | 3/3/1/0 | 0/1/0/1 | 30/31/31 |
| tasks-six 1920x1080 | input-placeholder | 540/904/197/219 | 540/909/194/216 | 540/904/193/215 | 0/5/3/3 | 0/0/4/4 | 23/23/23 |
| tasks-six 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| tasks-six 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-six 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/370/431 | 552/1054/368/431 | 0/0/2/0 | 0/0/0/0 | 64/62/64 |
| tasks-six 1920x1080 | task-2 | 554/953/462/491 | 554/960/461/492 | 554/953/462/492 | 0/7/1/1 | 0/0/0/1 | 30/32/31 |
| tasks-six 1920x1080 | task-3 | 550/1055/528/591 | 550/1055/530/591 | 550/1055/528/591 | 0/0/2/0 | 0/0/0/0 | 64/62/64 |
| tasks-six 1920x1080 | task-4 | 555/912/624/652 | 555/916/624/653 | 556/912/624/653 | 0/4/0/1 | 1/0/0/1 | 29/30/30 |
| tasks-six 1920x1080 | task-5 | 546/1059/699/752 | 546/1059/696/752 | 546/1059/696/752 | 0/0/3/0 | 0/0/3/0 | 54/57/57 |
| tasks-six 1920x1080 | task-6 | 554/854/789/817 | 554/857/789/818 | 554/854/789/818 | 0/3/0/1 | 0/0/0/1 | 29/30/30 |
| tasks-six 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/337 | 1263/1440/276/336 | 0/0/0/1 | 0/0/0/0 | 61/62/61 |
| tasks-six 1920x1080 | counter | 1256/1435/403/472 | 1255/1436/403/472 | 1256/1435/403/472 | 1/1/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-six 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1605/400/438 | 1481/1584/400/423 | 0/21/0/15 | 0/0/0/0 | 24/39/24 |
| tasks-six 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1641/439/462 | 1482/1638/439/462 | 0/3/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | notes-title | 1261/1430/765/788 | 1258/1426/768/791 | 1261/1430/765/787 | 3/4/3/3 | 0/0/0/1 | 24/24/23 |
| tasks-six 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1429/810/828 | 1283/1430/807/825 | 0/1/2/3 | 0/0/1/0 | 18/19/19 |
| tasks-six 1920x1080 | note-1 | 1273/1430/605/625 | 1272/1430/604/624 | 1273/1430/601/621 | 1/0/1/1 | 0/0/4/4 | 21/21/21 |
| tasks-six 1920x1080 | note-2 | 1269/1434/657/677 | 1268/1435/656/676 | 1269/1434/655/675 | 1/1/1/1 | 0/0/2/2 | 21/21/21 |
| tasks-six 1920x1080 | note-3 | 1268/1435/709/728 | 1272/1431/708/727 | 1268/1435/708/727 | 4/4/1/1 | 0/0/1/1 | 20/20/20 |
| tasks-six 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1685/766/793 | 1527/1686/766/793 | 0/1/0/1 | 0/0/0/1 | 29/28/28 |
| tasks-six 1920x1080 | achievement-state | 1526/1686/808/830 | 1527/1685/807/830 | 1526/1686/808/830 | 1/1/1/0 | 0/0/0/0 | 23/24/23 |
| tasks-six 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-one-off 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-one-off 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| observers-one-off 1397x742 | nav-list | 206/267/292/316 | 204/265/290/314 | 205/266/292/316 | 2/2/2/2 | 1/1/0/0 | 25/25/25 |
| observers-one-off 1397x742 | nav-observers | 186/281/376/399 | 183/278/374/397 | 186/280/376/399 | 3/3/2/2 | 0/1/0/0 | 24/24/24 |
| observers-one-off 1397x742 | nav-history | 196/289/460/481 | 194/287/459/481 | 197/289/461/482 | 2/2/1/0 | 1/0/1/1 | 22/23/22 |
| observers-one-off 1397x742 | input-placeholder | 393/661/122/137 | 393/661/119/135 | 393/661/120/135 | 0/0/3/2 | 0/0/2/2 | 16/17/16 |
| observers-one-off 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | main-ribbon | 371/540/181/226 | 371/540/181/226 | 371/540/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-one-off 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/289/304 | 437/525/290/305 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | observer-description-1 | 437/594/315/326 | 436/595/315/325 | 437/594/315/325 | 1/1/0/1 | 0/0/0/1 | 12/11/11 |
| observers-one-off 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/397/412 | 437/528/398/413 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-one-off 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/505/524 | 437/546/506/525 | 0/0/1/1 | 0/0/0/0 | 20/20/20 |
| observers-one-off 1397x742 | observer-description-3 | 437/652/531/542 | 436/653/531/541 | 437/652/531/541 | 1/1/0/1 | 0/0/0/1 | 12/11/11 |
| observers-one-off 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/179/223 | 919/1048/180/223 | 0/0/1/0 | 0/0/0/0 | 44/45/44 |
| observers-one-off 1397x742 | counter | 913/1043/272/322 | 913/1044/272/322 | 914/1043/272/322 | 0/1/0/0 | 1/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1154/269/286 | 1077/1153/269/286 | 1/0/1/0 | 1/1/1/0 | 17/18/18 |
| observers-one-off 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| observers-one-off 1397x742 | notes-title | 918/1040/535/551 | 916/1037/537/553 | 918/1040/535/551 | 2/3/2/2 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | notes-count | 934/1040/566/578 | 934/1040/568/580 | 934/1040/566/578 | 0/0/2/2 | 0/0/0/0 | 13/13/13 |
| observers-one-off 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/432 | 926/1040/416/430 | 0/0/0/0 | 0/0/2/2 | 15/15/15 |
| observers-one-off 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/470 | 923/1044/455/469 | 0/0/1/0 | 0/0/1/1 | 15/16/15 |
| observers-one-off 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/493/507 | 0/0/1/1 | 0/0/1/1 | 15/15/15 |
| observers-one-off 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/535/555 | 1111/1226/536/556 | 0/0/1/0 | 0/0/0/1 | 20/21/21 |
| observers-one-off 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-one-off 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| observers-one-off 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| observers-one-off 1920x1080 | nav-list | 283/366/431/464 | 280/365/428/462 | 282/366/431/465 | 3/1/3/2 | 1/0/0/1 | 34/35/35 |
| observers-one-off 1920x1080 | nav-observers | 255/386/547/578 | 252/383/544/576 | 255/386/547/579 | 3/3/3/2 | 0/0/0/1 | 32/33/33 |
| observers-one-off 1920x1080 | nav-history | 270/397/663/692 | 267/394/662/692 | 270/398/663/693 | 3/3/1/0 | 0/1/0/1 | 30/31/31 |
| observers-one-off 1920x1080 | input-placeholder | 540/904/197/219 | 540/909/194/216 | 540/904/193/215 | 0/5/3/3 | 0/0/4/4 | 23/23/23 |
| observers-one-off 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-one-off 1920x1080 | main-ribbon | 510/743/279/342 | 510/743/279/342 | 510/743/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-one-off 1920x1080 | observer-title-1 | 601/721/428/449 | 601/723/427/448 | 601/721/428/449 | 0/2/1/1 | 0/0/0/0 | 22/22/22 |
| observers-one-off 1920x1080 | observer-description-1 | 600/817/463/478 | 600/818/463/478 | 600/817/463/478 | 0/1/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/597 | 600/726/576/597 | 0/0/0/1 | 0/0/0/1 | 23/22/22 |
| observers-one-off 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/621 | 600/860/611/622 | 0/0/0/1 | 0/0/0/0 | 12/11/12 |
| observers-one-off 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/725/751 | 600/751/726/752 | 0/0/1/1 | 0/0/0/0 | 27/27/27 |
| observers-one-off 1920x1080 | observer-description-3 | 600/892/760/775 | 600/897/760/775 | 600/892/760/775 | 0/5/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/337 | 1263/1440/276/336 | 0/0/0/1 | 0/0/0/0 | 61/62/61 |
| observers-one-off 1920x1080 | counter | 1256/1435/403/472 | 1255/1436/403/472 | 1256/1435/403/472 | 1/1/0/0 | 0/0/0/0 | 70/70/70 |
| observers-one-off 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1605/400/438 | 1481/1584/400/423 | 0/21/0/15 | 0/0/0/0 | 24/39/24 |
| observers-one-off 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1641/439/462 | 1482/1638/439/462 | 0/3/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | notes-title | 1261/1430/765/788 | 1258/1426/768/791 | 1261/1430/765/787 | 3/4/3/3 | 0/0/0/1 | 24/24/23 |
| observers-one-off 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1429/810/828 | 1283/1430/807/825 | 0/1/2/3 | 0/0/1/0 | 18/19/19 |
| observers-one-off 1920x1080 | note-1 | 1273/1430/605/625 | 1272/1430/604/624 | 1273/1430/601/621 | 1/0/1/1 | 0/0/4/4 | 21/21/21 |
| observers-one-off 1920x1080 | note-2 | 1269/1434/657/677 | 1268/1435/656/676 | 1269/1434/655/675 | 1/1/1/1 | 0/0/2/2 | 21/21/21 |
| observers-one-off 1920x1080 | note-3 | 1268/1435/709/728 | 1272/1431/708/727 | 1268/1435/708/727 | 4/4/1/1 | 0/0/1/1 | 20/20/20 |
| observers-one-off 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1685/766/793 | 1527/1686/766/793 | 0/1/0/1 | 0/0/0/1 | 29/28/28 |
| observers-one-off 1920x1080 | achievement-state | 1526/1686/808/830 | 1527/1685/807/830 | 1526/1686/808/830 | 1/1/1/0 | 0/0/0/0 | 23/24/23 |
| observers-one-off 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| notes-partial 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| notes-partial 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| notes-partial 1397x742 | nav-list | 206/267/292/316 | 203/265/289/314 | 205/266/292/316 | 3/2/3/2 | 1/1/0/0 | 25/26/25 |
| notes-partial 1397x742 | nav-observers | 186/281/376/399 | 183/278/374/397 | 186/280/376/399 | 3/3/2/2 | 0/1/0/0 | 24/24/24 |
| notes-partial 1397x742 | nav-history | 196/289/460/481 | 194/287/459/481 | 197/289/461/482 | 2/2/1/0 | 1/0/1/1 | 22/23/22 |
| notes-partial 1397x742 | input-placeholder | 393/661/122/137 | 393/661/119/135 | 393/661/120/135 | 0/0/3/2 | 0/0/2/2 | 16/17/16 |
| notes-partial 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| notes-partial 1397x742 | main-ribbon | 378/519/181/226 | 378/519/180/226 | 378/519/181/226 | 0/0/1/0 | 0/0/0/0 | 46/47/46 |
| notes-partial 1397x742 | task-page | 716/794/178/222 | 715/794/178/222 | 716/794/178/222 | 1/0/0/0 | 0/0/0/0 | 45/45/45 |
| notes-partial 1397x742 | task-1 | 401/767/245/291 | 401/767/245/290 | 401/767/245/291 | 0/0/0/1 | 0/0/0/0 | 47/46/47 |
| notes-partial 1397x742 | task-2 | 398/770/303/346 | 398/770/303/346 | 398/770/303/347 | 0/0/0/0 | 0/0/0/1 | 44/44/45 |
| notes-partial 1397x742 | task-3 | 405/619/374/390 | 405/620/374/390 | 406/619/374/390 | 0/1/0/0 | 1/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | task-4 | 404/658/432/453 | 404/659/432/453 | 404/658/432/453 | 0/1/0/0 | 0/0/0/0 | 22/22/22 |
| notes-partial 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/179/223 | 919/1048/180/223 | 0/0/1/0 | 0/0/0/0 | 44/45/44 |
| notes-partial 1397x742 | counter | 913/1043/272/322 | 913/1044/272/322 | 914/1043/272/322 | 0/1/0/0 | 1/0/0/0 | 51/51/51 |
| notes-partial 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1154/269/286 | 1077/1153/269/286 | 1/0/1/0 | 1/1/1/0 | 17/18/18 |
| notes-partial 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| notes-partial 1397x742 | notes-title | 918/1040/535/551 | 916/1038/537/553 | 918/1040/535/551 | 2/2/2/2 | 0/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | notes-count | 939/1035/566/578 | 939/1035/567/580 | 939/1035/566/578 | 0/0/1/2 | 0/0/0/0 | 13/14/13 |
| notes-partial 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/432 | 926/1040/416/430 | 0/0/0/0 | 0/0/2/2 | 15/15/15 |
| notes-partial 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/535/555 | 1111/1226/536/556 | 0/0/1/0 | 0/0/0/1 | 20/21/21 |
| notes-partial 1397x742 | achievement-state | 1115/1221/566/580 | 1114/1222/567/581 | 1115/1221/566/580 | 1/1/1/1 | 0/0/0/0 | 15/15/15 |
| notes-partial 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| notes-partial 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| notes-partial 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| notes-partial 1920x1080 | nav-list | 283/366/431/464 | 280/365/428/462 | 282/366/431/465 | 3/1/3/2 | 1/0/0/1 | 34/35/35 |
| notes-partial 1920x1080 | nav-observers | 255/386/547/578 | 251/383/544/576 | 255/386/547/579 | 4/3/3/2 | 0/0/0/1 | 32/33/33 |
| notes-partial 1920x1080 | nav-history | 270/397/663/692 | 266/395/662/692 | 270/398/663/693 | 4/2/1/0 | 0/1/0/1 | 30/31/31 |
| notes-partial 1920x1080 | input-placeholder | 540/904/197/219 | 540/909/194/216 | 540/904/193/215 | 0/5/3/3 | 0/0/4/4 | 23/23/23 |
| notes-partial 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| notes-partial 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| notes-partial 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| notes-partial 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/370/431 | 552/1054/368/431 | 0/0/2/0 | 0/0/0/0 | 64/62/64 |
| notes-partial 1920x1080 | task-2 | 547/1058/449/507 | 547/1058/449/507 | 547/1058/449/507 | 0/0/0/0 | 0/0/0/0 | 59/59/59 |
| notes-partial 1920x1080 | task-3 | 557/851/545/567 | 557/852/545/567 | 557/851/545/567 | 0/1/0/0 | 0/0/0/0 | 23/23/23 |
| notes-partial 1920x1080 | task-4 | 555/898/624/653 | 555/906/624/653 | 556/898/624/653 | 0/8/0/0 | 1/0/0/0 | 30/30/30 |
| notes-partial 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/337 | 1263/1440/276/336 | 0/0/0/1 | 0/0/0/0 | 61/62/61 |
| notes-partial 1920x1080 | counter | 1256/1435/403/472 | 1255/1436/403/472 | 1256/1435/403/472 | 1/1/0/0 | 0/0/0/0 | 70/70/70 |
| notes-partial 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1605/400/438 | 1481/1584/400/423 | 0/21/0/15 | 0/0/0/0 | 24/39/24 |
| notes-partial 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1641/439/462 | 1482/1638/439/462 | 0/3/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | notes-title | 1261/1430/765/788 | 1258/1426/768/791 | 1261/1430/765/787 | 3/4/3/3 | 0/0/0/1 | 24/24/23 |
| notes-partial 1920x1080 | notes-count | 1289/1423/808/825 | 1290/1423/810/828 | 1289/1424/807/825 | 1/0/2/3 | 0/1/1/0 | 18/19/19 |
| notes-partial 1920x1080 | note-1 | 1267/1436/605/625 | 1272/1430/604/624 | 1267/1436/601/621 | 5/6/1/1 | 0/0/4/4 | 21/21/21 |
| notes-partial 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/793 | 1527/1686/766/793 | 0/0/0/1 | 0/0/0/1 | 29/28/28 |
| notes-partial 1920x1080 | achievement-state | 1533/1678/808/827 | 1532/1679/809/828 | 1533/1678/808/827 | 1/1/1/1 | 0/0/0/0 | 20/20/20 |
| notes-partial 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |

</details>

## Item 4 — regiões sem sobreposição

O catálogo (`tests/visual/regions.mjs`) usa retângulos próprios do Java para botão, ícone e rótulo, e cada pixel pertence
somente à primeira região que o contém (texto → ícones/itens → bases → painéis). Exemplo, RECORD:

| Estado/tamanho | Região | Pixels | Erro médio/canal | p95 |
|---|---|---:|---:|---:|
| tasks-notes-max 1397x742 | nav-record-label | 2162 | 22.120 | 117 |
| tasks-notes-max 1397x742 | nav-record-icon | 1820 | 30.594 | 141 |
| tasks-notes-max 1397x742 | nav-record-button | 8279 | 4.623 | 21 |
| tasks-notes-max 1920x1080 | nav-record-label | 4160 | 28.250 | 149 |
| tasks-notes-max 1920x1080 | nav-record-icon | 3384 | 42.124 | 187 |
| tasks-notes-max 1920x1080 | nav-record-button | 15640 | 3.660 | 16 |

Regiões com números idênticos que restam: observer-1-divider = observer-2-divider = observer-3-divider; observer-1-toggle = observer-2-toggle = observer-3-toggle; observer-1-toggle = observer-3-toggle; observer-1-divider = observer-2-divider = observer-3-divider; observer-2-toggle = observer-3-toggle — cartões diferentes com o mesmo
sprite e o mesmo desenho, sem pixels em comum.

| Tamanho | Tipo | Regiões | Mín. antes → depois | Mediana | p95 | Máx. |
|---|---|---:|---:|---:|---:|---:|
| 1397x742 | sem texto | 276 | 0.012 → 0.012 | 7.308 → 3.728 | 54.379 → 41.096 | 92.053 → 73.160 |
| 1397x742 | com texto | 166 | 2.781 → 2.000 | 13.743 → 6.200 | 95.008 → 24.568 | 98.294 → 40.596 |
| 1920x1080 | sem texto | 276 | 0.373 → 0.083 | 6.390 → 3.321 | 47.153 → 42.124 | 91.007 → 74.041 |
| 1920x1080 | com texto | 166 | 4.488 → 1.288 | 19.727 → 5.498 | 91.994 → 28.250 | 93.492 → 35.051 |

## Item 5 — sprite sem escala e decodificação

Região `frame-top-strip` (1397×90 px no topo, só moldura sobre a mesa, sem escala nem sobreposição), estado tasks-six, 1397×742:

| Classe (alfa da moldura) | Pixels | Java ≠ Web | Máx. Δ | Java = composição pré-multiplicada | Web = composição pré-multiplicada | Web = composição direta |
|---|---|---:|---:|---:|---:|---:|
| opaque | 79886 | 0 | 0 | 79886/79886 | 79886/79886 | 79886/79886 |
| transparent | 42948 | 0 | 0 | 42948/42948 | 42948/42948 | 42948/42948 |
| partial | 2896 | 1524 | 1 | 2896/2896 | 1372/2896 | 1487/2896 |

- **Não é idêntica byte a byte**: os pixels opacos e transparentes são idênticos; os semitransparentes diferem em no máximo
  1 nível. O Java coincide exatamente com a composição pré-multiplicada (TYPE_INT_ARGB_PRE: round(c·α/255) + mesa·(255−α)/255);
  o Skia usa outra aproximação de ÷255. Antes da correção das pinturas sobrepostas, a mesma região diferia até 57 níveis.
- **Decodificação**: o PNG da moldura não tem chunks de gama/perfil (["IHDR","IEND"]); o canvas é `srgb`.

| Caminho de decodificação | Opacos | Opacos diferentes do PNG | Semitransparentes | Semitransp. diferentes | Máx. Δ semitransp. |
|---|---|---:|---:|---:|---:|
| createImageBitmap(none,none) | 953958 | 0 | 8098 | 7805 | 18 |
| createImageBitmap(padrão) | 953958 | 0 | 8098 | 7805 | 18 |
| HTMLImageElement (usado pelo app) | 953958 | 0 | 8098 | 7805 | 18 |

Os três caminhos dão o mesmo resultado e os pixels opacos coincidem com o PNG cru. As diferenças nos semitransparentes vêm da
leitura por `getImageData` (armazenamento pré-multiplicado de 8 bits), não da decodificação: `colorSpaceConversion: 'none'`
não muda nada.
- O terço de pixels diferentes que resta em 1397 vem principalmente dos painéis (degradê: ~60% dos pixels diferem, p95 = 1),
  dos sprites redimensionados (bicúbico do Java × filtro do Canvas) e da rasterização do texto.

## Item 6 — ranking, distribuições e totais

### 25 regiões piores por erro médio/canal (depois)

| # | Estado/tamanho | Região | Tipo | Erro médio/canal (antes → depois) | p95 | Máx. | Pixels >16 | Pixels >48 | Diferença estrita |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | tasks-notes-max 1920x1080 | progress-star | sem texto | 74.208 → 74.041 | 207 | 246 | 62.80% | 58.12% | 78.44% |
| 2 | observers-notes-max 1920x1080 | progress-star | sem texto | 74.208 → 74.041 | 207 | 246 | 62.80% | 58.12% | 78.44% |
| 3 | history-notes-max 1920x1080 | progress-star | sem texto | 74.208 → 74.041 | 207 | 246 | 62.80% | 58.12% | 78.44% |
| 4 | tasks-six 1920x1080 | progress-star | sem texto | 74.208 → 74.041 | 207 | 246 | 62.80% | 58.12% | 78.44% |
| 5 | observers-one-off 1920x1080 | progress-star | sem texto | 74.208 → 74.041 | 207 | 246 | 62.80% | 58.12% | 78.44% |
| 6 | notes-partial 1920x1080 | progress-star | sem texto | 74.960 → 74.041 | 207 | 246 | 62.80% | 58.12% | 78.44% |
| 7 | tasks-notes-max 1397x742 | progress-star | sem texto | 73.862 → 73.160 | 209 | 245 | 61.73% | 57.47% | 78.61% |
| 8 | observers-notes-max 1397x742 | progress-star | sem texto | 73.862 → 73.160 | 209 | 245 | 61.73% | 57.47% | 78.61% |
| 9 | history-notes-max 1397x742 | progress-star | sem texto | 74.086 → 73.160 | 209 | 245 | 61.73% | 57.47% | 78.61% |
| 10 | tasks-six 1397x742 | progress-star | sem texto | 73.160 → 73.160 | 209 | 245 | 61.73% | 57.47% | 78.61% |
| 11 | observers-one-off 1397x742 | progress-star | sem texto | 73.862 → 73.160 | 209 | 245 | 61.73% | 57.47% | 78.61% |
| 12 | notes-partial 1397x742 | progress-star | sem texto | 74.086 → 73.160 | 209 | 245 | 61.73% | 57.47% | 78.61% |
| 13 | tasks-notes-max 1920x1080 | input-pencil | sem texto | 42.956 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 14 | observers-notes-max 1920x1080 | input-pencil | sem texto | 42.956 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 15 | history-notes-max 1920x1080 | input-pencil | sem texto | 42.956 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 16 | tasks-six 1920x1080 | input-pencil | sem texto | 42.956 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 17 | observers-one-off 1920x1080 | input-pencil | sem texto | 42.956 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 18 | notes-partial 1920x1080 | input-pencil | sem texto | 42.945 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 19 | tasks-notes-max 1920x1080 | nav-record-icon | sem texto | 47.153 → 42.124 | 187 | 233 | 49.82% | 28.01% | 95.83% |
| 20 | observers-notes-max 1920x1080 | nav-record-icon | sem texto | 47.153 → 42.124 | 187 | 233 | 49.82% | 28.01% | 95.83% |
| 21 | history-notes-max 1920x1080 | nav-record-icon | sem texto | 47.153 → 42.124 | 187 | 233 | 49.82% | 28.01% | 95.83% |
| 22 | tasks-six 1920x1080 | nav-record-icon | sem texto | 47.153 → 42.124 | 187 | 233 | 49.82% | 28.01% | 95.83% |
| 23 | observers-one-off 1920x1080 | nav-record-icon | sem texto | 47.153 → 42.124 | 187 | 233 | 49.82% | 28.01% | 95.83% |
| 24 | notes-partial 1920x1080 | nav-record-icon | sem texto | 47.389 → 42.124 | 187 | 233 | 49.82% | 28.01% | 95.83% |
| 25 | tasks-notes-max 1397x742 | input-pencil | sem texto | 41.211 → 41.307 | 195 | 206 | 34.09% | 29.27% | 87.80% |

### Total por quadro

| Estado/tamanho | Erro médio/canal antes | depois | p95 antes | depois | Pixels >16 antes | depois | Pixels >48 antes | depois | Diferença estrita antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 6.142 | 3.314 | 37 | 14 | 7.55% | 4.33% | 3.92% | 1.71% | 36.94% | 34.82% |
| tasks-notes-max 1920x1080 | 7.126 | 3.310 | 38 | 10 | 7.28% | 3.20% | 4.07% | 1.46% | 62.49% | 59.82% |
| observers-notes-max 1397x742 | 5.620 | 3.108 | 27 | 12 | 6.42% | 3.99% | 3.66% | 1.57% | 35.07% | 33.50% |
| observers-notes-max 1920x1080 | 6.568 | 3.140 | 31 | 10 | 6.23% | 2.93% | 3.83% | 1.32% | 60.84% | 58.86% |
| history-notes-max 1397x742 | 6.632 | 3.347 | 43 | 14 | 7.44% | 4.35% | 4.65% | 1.73% | 35.05% | 33.44% |
| history-notes-max 1920x1080 | 7.038 | 3.406 | 36 | 10 | 6.68% | 3.30% | 4.04% | 1.55% | 60.62% | 58.55% |
| tasks-six 1397x742 | 4.796 | 3.224 | 18 | 13 | 5.31% | 4.20% | 2.68% | 1.61% | 34.45% | 33.91% |
| tasks-six 1920x1080 | 7.132 | 3.286 | 38 | 10 | 6.98% | 3.16% | 4.22% | 1.43% | 60.59% | 58.24% |
| observers-one-off 1397x742 | 5.443 | 3.048 | 25 | 12 | 6.28% | 3.91% | 3.55% | 1.51% | 34.97% | 33.42% |
| observers-one-off 1920x1080 | 6.409 | 3.119 | 28 | 9 | 6.07% | 2.85% | 3.73% | 1.31% | 60.76% | 58.81% |
| notes-partial 1397x742 | 6.719 | 3.199 | 45 | 13 | 7.93% | 4.14% | 4.70% | 1.61% | 37.22% | 35.10% |
| notes-partial 1920x1080 | 7.531 | 3.248 | 46 | 10 | 7.32% | 3.04% | 4.81% | 1.41% | 62.82% | 60.17% |

### Dez recortes piores (Java | Web | diff, 3×)

- [worst-01-tasks-notes-max-1920x1080-3x.png](worst-01-tasks-notes-max-1920x1080-3x.png)
- [worst-02-observers-notes-max-1920x1080-3x.png](worst-02-observers-notes-max-1920x1080-3x.png)
- [worst-03-history-notes-max-1920x1080-3x.png](worst-03-history-notes-max-1920x1080-3x.png)
- [worst-04-tasks-six-1920x1080-3x.png](worst-04-tasks-six-1920x1080-3x.png)
- [worst-05-observers-one-off-1920x1080-3x.png](worst-05-observers-one-off-1920x1080-3x.png)
- [worst-06-notes-partial-1920x1080-3x.png](worst-06-notes-partial-1920x1080-3x.png)
- [worst-07-tasks-notes-max-1397x742-3x.png](worst-07-tasks-notes-max-1397x742-3x.png)
- [worst-08-observers-notes-max-1397x742-3x.png](worst-08-observers-notes-max-1397x742-3x.png)
- [worst-09-history-notes-max-1397x742-3x.png](worst-09-history-notes-max-1397x742-3x.png)
- [worst-10-tasks-six-1397x742-3x.png](worst-10-tasks-six-1397x742-3x.png)

## Divergências encontradas no código e não corrigidas (fora da lista)

- `MainScene.ribbon()`: caixa, tamanho por título (29 para mais de 10 letras, 28 para “Histórico”) e contorno α=200 (medido no experimento acima).
- `TextPainter.visualCenterBaseline` no placeholder do campo e no texto dos bilhetes (centerY+1); a web usa centerBaseline (2–4 px).
- Risco da tarefa concluída (Java centerY+1; web y+0,58h); rótulo da página de tarefas sem o `moved(…, 0, 3)`.
- `ProceduralArt.timePill` (raio = altura, traço 1,8; web raio 10, traço 1,5), `sparkleCluster` ao lado de “concluídas” e a estrela da barra de progresso não são desenhados na web.
- Rasterização do texto: baseline inteira no Canvas × fracionária no Java.

Dados completos: [measurements.json](measurements.json).
