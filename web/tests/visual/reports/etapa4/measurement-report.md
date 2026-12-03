# Medição visual da Etapa 4 — rodada 3: lápis, ícones e rótulos de navegação, compostos

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é o estado do commit c5a6adb
(capturas e relatório preservados em [pre-pencil-nav/](pre-pencil-nav/measurement-report-before.md)); “depois” é o estado
atual. Ambos são medidos agora com o mesmo catálogo de regiões, as mesmas janelas e a mesma decodificação.

- SO: Windows_NT 10.0.22631 x64; Chromium 159.0.8154.6; sonda Java 17.0.21.1 (JDK 17, sem alterar fontes Java)
- DPR da comparação: 1; tamanhos 1397×742 (S=1) e 1920×1080 (S=1.374374); DPR 2: backing 3840×2160, CSS 1920×1080
- PNG Java e Web lidos em Node, byte a byte, sem gerenciamento de cor. Erro médio/canal = média, por pixel, do maior |Δ| entre R, G e B.

## Resumo dos itens

Erro médio/canal da região (média dos estados em que aparece), antes → depois:

| Item | Elemento | Tamanho | Estados | Antes | Depois | Origem no Java |
|---|---|---:|---:|---:|---:|---:|
| 1 | Lápis do campo de texto | 1397x742 | 6 | 41.31 | 2.67 | ProceduralArt.pencil: rotação 40°, escala h/30, corpo #F06FA0, reflexo #FFB6D0, madeira #FBD9A8, ponta e traço #8E2A5C (1,7), topo #FF9CBB |
| 1 | Lápis do campo de texto | 1920x1080 | 6 | 43.03 | 2.31 | ProceduralArt.pencil: rotação 40°, escala h/30, corpo #F06FA0, reflexo #FFB6D0, madeira #FBD9A8, ponta e traço #8E2A5C (1,7), topo #FF9CBB |
| 2 | Ícone LIST (coração) | 1397x742 | 6 | 22.66 | 2.85 | MainScene.navButton: fitInside(icon, iconGuide); grupo centrado pela largura visual do texto |
| 2 | Ícone LIST (coração) | 1920x1080 | 6 | 9.44 | 3.10 | MainScene.navButton: fitInside(icon, iconGuide); grupo centrado pela largura visual do texto |
| 2 | Ícone ALERTS (estrela) | 1397x742 | 6 | 41.10 | 3.39 | idem |
| 2 | Ícone ALERTS (estrela) | 1920x1080 | 6 | 21.13 | 2.92 | idem |
| 2 | Ícone RECORD (livro) | 1397x742 | 6 | 30.59 | 4.06 | idem |
| 2 | Ícone RECORD (livro) | 1920x1080 | 6 | 23.59 | 4.32 | idem |
| 3 | Rótulo LIST | 1397x742 | 6 | 12.84 | 1.38 | TextPainter.draw: forma única, traço 5 (CAP/JOIN_ROUND) #B02A60 opaco, depois preenchimento branco |
| 3 | Rótulo LIST | 1920x1080 | 6 | 16.38 | 0.97 | TextPainter.draw: forma única, traço 5 (CAP/JOIN_ROUND) #B02A60 opaco, depois preenchimento branco |
| 3 | Rótulo ALERTS | 1397x742 | 6 | 16.74 | 1.40 | idem, contorno #6B2C91 |
| 3 | Rótulo ALERTS | 1920x1080 | 6 | 15.32 | 0.90 | idem, contorno #6B2C91 |
| 3 | Rótulo RECORD | 1397x742 | 6 | 22.12 | 1.82 | idem, contorno #8A3A10 |
| 3 | Rótulo RECORD | 1920x1080 | 6 | 17.21 | 1.45 | idem, contorno #8A3A10 |

Regiões com texto: média 6.207 → 1.315; sem texto: 5.601 → 3.346.
Regiões que pioraram mais de 0,3 nível: nenhuma.

## Item 1 — ProceduralArt.pencil

Porte literal do Java: caixa `(x + 0,36h, centerY − 0,36h, 0,72h, 0,72h)` do campo; translação ao centro, rotação de 40°,
escala h/30; corpo `fillRect(−4,5, −15, 9, 20)` #F06FA0, reflexo `(−4,5, −15, 3,2, 20)` #FFB6D0, madeira (−4,5)(4,5)(0,14)
#FBD9A8, grafite (−1,11)(1,11)(0,14) #8E2A5C, topo `(−4,5, −15, 9, 4)` #FF9CBB, e o traço #8E2A5C de 1,7 com ponta e junção
redondas no contorno e na linha da madeira. Recortes: - [diag-campo-texto-tasks-notes-max-1397x742-3x.png](diag-campo-texto-tasks-notes-max-1397x742-3x.png) - [diag-campo-texto-tasks-notes-max-1920x1080-3x.png](diag-campo-texto-tasks-notes-max-1920x1080-3x.png)

## Item 2 — ícones de navegação: retângulo de destino

O cálculo do retângulo é o mesmo nos dois lados (`fitInside` no guia do ícone; grupo ícone + 10 + largura visual + 5 centrado
no botão; `Surface.sprite` arredonda x, y, maxX e maxY em pixels do dispositivo). A diferença estava na **largura visual do texto**
usada para centralizar o grupo:

- `actualBoundingBox*` do Chromium no Windows é a caixa dos **pontos de controle** do contorno, mais larga que o contorno nas
  curvas (L e R ~0,33 px mais à esquerda, D/T mais à direita a 27,9 px). O Java usa `GlyphVector.getVisualBounds`, que é o
  contorno justo, em 26.6 (múltiplos de 1/64 px de dispositivo), com o tamanho em dispositivo truncado para 26.6
  (`FloatToF26Dot6` no `freetypeScaler.c` do JDK).
- Com a largura maior, `groupX` andava ~0,2 px para a esquerda e o arredondamento de `Surface.sprite` caía 1 px antes
  (coração em 1397: 157,503 → 158 no Java, 157,31 → 157 na web). Na rodada anterior a causa foi atribuída ao filtro de
  redimensionamento; a estrela da barra, também redimensionada, tinha erro 3,3, e com o destino certo os ícones caem para 2,9–4,3.

Correção em `text-painter.ts`: os limites de cada glifo vêm da **tinta rasterizada em 1000 px**, com a borda estimada em
subpixel pela cobertura do pixel extremo, escalada pelo tamanho em dispositivo truncado em 26.6 e quantizada em 1/64 px de
dispositivo. Validação contra a sonda Java (erro absoluto em px lógicos):

| Escala S | Textos | x visual: regra anterior (actualBoundingBox) | regra atual (tinta 1000 px, 26.6) | Largura visual: anterior | atual | Centro visual: anterior | atual |
|---|---|---:|---:|---:|---:|---:|---:|
| 1.000000 | 54 | 0.228 (máx. 0.531) | 0.002 (máx. 0.016) | 0.452 (p95 0.601) | 0.076 (p95 0.016) | 0.049 (máx. 0.177) | 0.003 (máx. 0.164) |
| 1.374374 | 54 | 0.228 (máx. 0.541) | 0.002 (máx. 0.011) | 0.445 (p95 0.591) | 0.070 (p95 0.011) | 0.048 (máx. 0.181) | 0.003 (máx. 0.165) |
| 1.374374 girado | 162 | 0.226 (máx. 0.540) | 0.004 (máx. 0.015) | 0.429 (p95 0.567) | 0.089 (p95 0.060) | 0.050 (máx. 0.180) | 0.010 (máx. 0.164) |
| 0.750000 | 54 | 0.230 (máx. 0.542) | 0.003 (máx. 0.021) | 0.494 (p95 0.885) | 0.126 (p95 0.021) | 0.047 (máx. 0.182) | 0.003 (máx. 0.167) |
| 2.000000 | 54 | 0.229 (máx. 0.539) | 0.003 (máx. 0.016) | 0.430 (p95 0.750) | 0.115 (p95 0.500) | 0.047 (máx. 0.180) | 0.003 (máx. 0.168) |

(As larguras que ainda divergem mais de 2/64 vêm das posições dos glifos — avanço acumulado em textos longos e o ✓ do Java
desenhado como ✔ —, não dos limites; o x visual e o centro visual batem com o Java em todas as escalas.)

| Tamanho | Botão | Largura visual do texto Java / web antes / depois | groupX lógico Java / antes / depois | Destino Java (x,y w×h px) | Web antes | Web depois | Erro do ícone antes → depois |
|---|---|---:|---:|---:|---:|---:|---:|
| 1397x742 | LIST | 57.0000 / 57.3859 / 57.0000 | 157.503 / 157.310 / 157.503 | 158,289 38×32 | 157,289 38×32 | 158,289 38×32 | 22.66 → 2.85 |
| 1397x742 | ALERTS | 90.7813 / 90.8125 / 90.7813 | 143.609 / 143.594 / 143.609 | 144,372 32×31 | 144,372 32×31 | 144,372 32×31 | 41.10 → 3.39 |
| 1397x742 | RECORD | 88.5469 / 88.8750 / 88.5625 | 135.244 / 135.080 / 135.237 | 135,455 51×34 | 135,455 51×34 | 135,455 51×34 | 30.59 → 4.06 |
| 1920x1080 | LIST | 56.2074 / 56.5870 / 56.2074 | 157.899 / 157.709 / 157.899 | 217,427 52×44 | 217,427 52×44 | 217,427 52×44 | 9.44 → 3.10 |
| 1920x1080 | ALERTS | 90.8937 / 90.9385 / 90.8937 | 143.553 / 143.531 / 143.553 | 197,542 45×42 | 197,542 45×42 | 197,542 45×42 | 21.13 → 2.92 |
| 1920x1080 | RECORD | 88.4949 / 88.8182 / 88.5062 | 135.270 / 135.109 / 135.265 | 186,655 70×47 | 186,655 70×47 | 186,655 70×47 | 23.59 → 4.32 |

## Item 3 — rótulos de navegação: espessura, cor, alfa e ordem do contorno

Comparado com `TextPainter.draw` do Java: traço de 5 px lógicos com `CAP_ROUND`/`JOIN_ROUND`, cores `OUTLINE_LIST`
#B02A60, `OUTLINE_ALERTS` #6B2C91 e `OUTLINE_RECORD` #8A3A10 opacas, preenchimento branco, contorno de todos os glifos antes de
qualquer preenchimento. **A web já tinha esses parâmetros.** A diferença estava no rasterizador: o Java preenche e traça a forma
do texto com o Marlin (`g.fill`/`g.draw`, antialias ligado, `STROKE_PURE`), que dá cobertura geométrica linear; a web usava
`fillText`/`strokeText`, cuja máscara de glifo (gama e contraste do DirectWrite) cobre ~13% mais área no preenchimento e ~4,5%
no traço, e cuja baseline é arredondada para pixel inteiro. O Java não usa `drawString` em nenhum lugar, então isso vale para
todo texto.

Correção: `draw` desenha contorno e preenchimento numa camada 16× alinhada à grade de pixels do dispositivo, reduz por médias
2×2 exatas e compõe cada camada uma vez (contorno com o alfa da cor, depois preenchimento), como o Java compõe a cobertura.
A baseline passa a valer em 1/16 px. A camada pronta fica em cache (texto, fonte, cores, parte linear da transformação e fração
subpixel da origem), então a repintura só compõe imagens: medido no app, repintura ~17 ms (antes ~22–35 ms); a primeira
pintura de um tamanho novo leva algumas centenas de ms.

| Tamanho | Rótulo | Cobertura branca Java / antes / depois (px) | Pixels de contorno puro Java / antes / depois | Erro médio/canal antes → depois |
|---|---|---:|---:|---:|
| 1397x742 | nav-list-label | 472.7 / 542.5 / 474.3 | 488 / 431 / 497 | 12.84 → 1.38 |
| 1397x742 | nav-alerts-label | 808.8 / 918.1 / 814.1 | 778 / 662 / 789 | 16.74 → 1.40 |
| 1397x742 | nav-record-label | 1004.4 / 1098.7 / 1006.6 | 724 / 704 / 729 | 22.12 → 1.82 |
| 1920x1080 | nav-list-label | 896.4 / 963.4 / 898.0 | 1005 / 1021 / 1008 | 16.38 → 0.97 |
| 1920x1080 | nav-alerts-label | 1489.0 / 1611.0 / 1492.5 | 1582 / 1494 / 1611 | 15.32 → 0.90 |
| 1920x1080 | nav-record-label | 1957.3 / 2057.8 / 1954.6 | 1628 / 1487 / 1616 | 17.21 → 1.45 |

Caixas de tinta dos rótulos:

| Texto | Tamanho | Ocorrências | Java L/R/T/B | Web antes | Web depois | Máx. erro de borda antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|
| nav-list | 1397x742 | 6 | 206/267/292/316 | 205/266/292/316 | 206/267/292/316 | 1 | 0 |
| nav-list | 1920x1080 | 6 | 283/366/431/464 | 283/367/431/465 | 283/366/431/464 | 1 | 0 |
| nav-observers | 1397x742 | 6 | 186/281/376/399 | 186/280/376/399 | 186/281/376/399 | 1 | 0 |
| nav-observers | 1920x1080 | 6 | 255/386/547/578 | 255/386/546/578 | 255/386/547/578 | 1 | 0 |
| nav-history | 1397x742 | 6 | 196/289/460/481 | 197/289/461/482 | 196/289/460/481 | 1 | 0 |
| nav-history | 1920x1080 | 6 | 270/397/663/692 | 270/397/662/692 | 270/397/663/692 | 1 | 0 |

Recortes 3× (Java | Web | diff): - [diag-nav-list-tasks-notes-max-1397x742-3x.png](diag-nav-list-tasks-notes-max-1397x742-3x.png) - [diag-nav-list-tasks-notes-max-1920x1080-3x.png](diag-nav-list-tasks-notes-max-1920x1080-3x.png) - [diag-nav-alerts-tasks-notes-max-1397x742-3x.png](diag-nav-alerts-tasks-notes-max-1397x742-3x.png) - [diag-nav-alerts-tasks-notes-max-1920x1080-3x.png](diag-nav-alerts-tasks-notes-max-1920x1080-3x.png) - [diag-nav-record-tasks-notes-max-1397x742-3x.png](diag-nav-record-tasks-notes-max-1397x742-3x.png) - [diag-nav-record-tasks-notes-max-1920x1080-3x.png](diag-nav-record-tasks-notes-max-1920x1080-3x.png)

## Item 4 — compostos em tamanho real (Java | Web | diff)

Cada arquivo tem o quadro Java, o quadro Web e o diff (|Δ| × 4 por canal) lado a lado, em tamanho real, separados por 6 px brancos:

- [tasks-notes-max-1397x742](composites/tasks-notes-max-1397x742-java-web-diff.png)
- [tasks-notes-max-1920x1080](composites/tasks-notes-max-1920x1080-java-web-diff.png)
- [observers-notes-max-1397x742](composites/observers-notes-max-1397x742-java-web-diff.png)
- [observers-notes-max-1920x1080](composites/observers-notes-max-1920x1080-java-web-diff.png)
- [history-notes-max-1397x742](composites/history-notes-max-1397x742-java-web-diff.png)
- [history-notes-max-1920x1080](composites/history-notes-max-1920x1080-java-web-diff.png)
- [tasks-six-1397x742](composites/tasks-six-1397x742-java-web-diff.png)
- [tasks-six-1920x1080](composites/tasks-six-1920x1080-java-web-diff.png)
- [observers-one-off-1397x742](composites/observers-one-off-1397x742-java-web-diff.png)
- [observers-one-off-1920x1080](composites/observers-one-off-1920x1080-java-web-diff.png)
- [notes-partial-1397x742](composites/notes-partial-1397x742-java-web-diff.png)
- [notes-partial-1920x1080](composites/notes-partial-1920x1080-java-web-diff.png)

## Caixas de tinta (312 combinações)

Janela: o retângulo Java do próprio texto (+3 px lógicos), sem pixels de outros textos; cor do texto com tolerância de 60.

| Limite | Antes média | Antes p95 | Antes máx. | Depois média | Depois p95 | Depois máx. |
|---|---|---:|---:|---:|---:|---:|
| left | 0.10 | 1 | 1 | 0.02 | 0 | 1 |
| right | 0.11 | 1 | 1 | 0.00 | 0 | 1 |
| top | 0.19 | 1 | 3 | 0.03 | 0 | 3 |
| bottom | 0.21 | 1 | 1 | 0.03 | 0 | 1 |
| width | 0.13 | 1 | 1 | 0.03 | 0 | 1 |
| height | 0.24 | 1 | 3 | 0.06 | 1 | 3 |

| Tamanho | Textos | Horizontal ≤1 px antes | depois | Vertical ≤1 px antes | depois | As quatro bordas ≤1 px antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|
| 1397x742 | 156 | 156 | 156 | 156 | 156 | 156 | 156 |
| 1920x1080 | 156 | 156 | 156 | 155 | 155 | 155 | 155 |

Textos que ainda passam de 1 px em alguma borda:

| Tamanho | Estado | Texto | Erro L/R/T/B | Java L/R/T/B | Web L/R/T/B | Causa |
|---|---|---:|---:|---:|---:|---:|
| 1920x1080 | tasks-six | task-5 (“Ler as anotações”) | 0/0/3/0 | 546/1059/699/752 | 546/1059/696/752 | Não é o texto: a janela de tinta inclui a borda rosa da base de tarefa concluída (TASK_DONE), cuja cor fica a 59–62 níveis de INK_DONE (#C27A9C). Na linha y=696 o sprite redimensionado difere 3–5 níveis do Java e cruza a tolerância de 60; por isso a “largura” medida é 514 px, não a do título (~261 px). A borda do texto em si está dentro de 1 px. |

## Piso: diferença de exatamente 1 nível

| Estado/tamanho | Erro médio/canal | Pixels iguais | Pixels com Δ = 1 | Pixels com Δ ≥ 2 | Erro médio se Δ = 1 fosse 0 | Parcela do erro vinda de Δ = 1 |
|---|---|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 1.749 | 66.05% | 21.53% | 12.42% | 1.533 | 12.31% |
| tasks-notes-max 1920x1080 | 1.932 | 40.95% | 42.81% | 16.24% | 1.503 | 22.16% |
| observers-notes-max 1397x742 | 1.453 | 67.37% | 21.80% | 10.83% | 1.235 | 15.00% |
| observers-notes-max 1920x1080 | 1.764 | 41.87% | 42.58% | 15.55% | 1.338 | 24.14% |
| history-notes-max 1397x742 | 1.483 | 67.56% | 21.54% | 10.91% | 1.267 | 14.53% |
| history-notes-max 1920x1080 | 1.740 | 42.32% | 42.67% | 15.01% | 1.313 | 24.52% |
| tasks-six 1397x742 | 1.603 | 67.10% | 20.47% | 12.44% | 1.398 | 12.77% |
| tasks-six 1920x1080 | 1.827 | 42.66% | 40.78% | 16.56% | 1.419 | 22.32% |
| observers-one-off 1397x742 | 1.453 | 67.43% | 21.72% | 10.85% | 1.236 | 14.94% |
| observers-one-off 1920x1080 | 1.742 | 41.93% | 42.51% | 15.56% | 1.317 | 24.40% |
| notes-partial 1397x742 | 1.816 | 65.68% | 22.09% | 12.23% | 1.595 | 12.16% |
| notes-partial 1920x1080 | 1.981 | 40.53% | 43.37% | 16.10% | 1.547 | 21.89% |

Moldura (`frame-top-strip`, tasks-six 1397×742):

| Classe (alfa da moldura) | Pixels | Java ≠ Web | Máx. Δ | Java = composição pré-multiplicada | Web = composição pré-multiplicada | Web = composição direta |
|---|---|---:|---:|---:|---:|---:|
| opaque | 79886 | 0 | 0 | 79886/79886 | 79886/79886 | 79886/79886 |
| transparent | 42948 | 0 | 0 | 42948/42948 | 42948/42948 | 42948/42948 |
| partial | 2896 | 1524 | 1 | 2896/2896 | 1372/2896 | 1487/2896 |

## 25 regiões piores por erro médio/canal (depois)

| # | Estado/tamanho | Região | Tipo | Erro médio/canal (antes → depois) | p95 | Máx. | Pixels >16 | Pixels >48 | Diferença estrita |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | tasks-notes-max 1397x742 | player-pause | sem texto | 7.676 → 7.676 | 34 | 67 | 18.20% | 1.49% | 87.27% |
| 2 | observers-notes-max 1397x742 | player-pause | sem texto | 7.676 → 7.676 | 34 | 67 | 18.20% | 1.49% | 87.27% |
| 3 | history-notes-max 1397x742 | player-pause | sem texto | 7.676 → 7.676 | 34 | 67 | 18.20% | 1.49% | 87.27% |
| 4 | tasks-six 1397x742 | player-pause | sem texto | 7.676 → 7.676 | 34 | 67 | 18.20% | 1.49% | 87.27% |
| 5 | observers-one-off 1397x742 | player-pause | sem texto | 7.676 → 7.676 | 34 | 67 | 18.20% | 1.49% | 87.27% |
| 6 | notes-partial 1397x742 | player-pause | sem texto | 7.676 → 7.676 | 34 | 67 | 18.20% | 1.49% | 87.27% |
| 7 | tasks-notes-max 1397x742 | player-previous | sem texto | 7.524 → 7.524 | 33 | 66 | 17.49% | 1.19% | 88.40% |
| 8 | observers-notes-max 1397x742 | player-previous | sem texto | 7.524 → 7.524 | 33 | 66 | 17.49% | 1.19% | 88.40% |
| 9 | history-notes-max 1397x742 | player-previous | sem texto | 7.524 → 7.524 | 33 | 66 | 17.49% | 1.19% | 88.40% |
| 10 | tasks-six 1397x742 | player-previous | sem texto | 7.524 → 7.524 | 33 | 66 | 17.49% | 1.19% | 88.40% |
| 11 | observers-one-off 1397x742 | player-previous | sem texto | 7.524 → 7.524 | 33 | 66 | 17.49% | 1.19% | 88.40% |
| 12 | notes-partial 1397x742 | player-previous | sem texto | 7.524 → 7.524 | 33 | 66 | 17.49% | 1.19% | 88.40% |
| 13 | notes-partial 1920x1080 | little-notes-area | sem texto | 7.462 → 7.462 | 12 | 210 | 4.63% | 4.50% | 68.89% |
| 14 | notes-partial 1397x742 | little-notes-area | sem texto | 7.370 → 7.370 | 12 | 210 | 4.71% | 4.49% | 67.90% |
| 15 | history-notes-max 1397x742 | history-1-pill | sem texto | 7.284 → 7.284 | 20 | 25 | 24.48% | 0.00% | 58.89% |
| 16 | tasks-notes-max 1397x742 | player-next | sem texto | 7.159 → 7.159 | 32 | 60 | 16.84% | 0.59% | 88.28% |
| 17 | observers-notes-max 1397x742 | player-next | sem texto | 7.159 → 7.159 | 32 | 60 | 16.84% | 0.59% | 88.28% |
| 18 | history-notes-max 1397x742 | player-next | sem texto | 7.159 → 7.159 | 32 | 60 | 16.84% | 0.59% | 88.28% |
| 19 | tasks-six 1397x742 | player-next | sem texto | 7.159 → 7.159 | 32 | 60 | 16.84% | 0.59% | 88.28% |
| 20 | observers-one-off 1397x742 | player-next | sem texto | 7.159 → 7.159 | 32 | 60 | 16.84% | 0.59% | 88.28% |
| 21 | notes-partial 1397x742 | player-next | sem texto | 7.159 → 7.159 | 32 | 60 | 16.84% | 0.59% | 88.28% |
| 22 | tasks-notes-max 1397x742 | note-2-card | sem texto | 7.084 → 7.084 | 24 | 184 | 8.62% | 3.22% | 55.02% |
| 23 | observers-notes-max 1397x742 | note-2-card | sem texto | 7.084 → 7.084 | 24 | 184 | 8.62% | 3.22% | 55.02% |
| 24 | history-notes-max 1397x742 | note-2-card | sem texto | 7.084 → 7.084 | 24 | 184 | 8.62% | 3.22% | 55.02% |
| 25 | tasks-six 1397x742 | note-2-card | sem texto | 7.084 → 7.084 | 24 | 184 | 8.62% | 3.22% | 55.02% |

## Distribuições (regiões sem sobreposição)

| Tamanho | Tipo | Regiões | Mín. antes → depois | Mediana | p95 | Máx. |
|---|---|---:|---:|---:|---:|---:|
| 1397x742 | sem texto | 276 | 0.012 → 0.012 | 3.605 → 3.431 | 30.594 → 7.284 | 41.307 → 7.676 |
| 1397x742 | com texto | 166 | 1.711 → 0.333 | 5.817 → 1.264 | 16.744 → 3.352 | 22.120 → 4.995 |
| 1920x1080 | sem texto | 276 | 0.083 → 0.083 | 3.177 → 3.097 | 21.135 → 5.746 | 43.029 → 7.462 |
| 1920x1080 | com texto | 166 | 1.288 → 0.274 | 4.268 → 0.915 | 16.378 → 2.305 | 17.207 → 3.093 |

## Total por quadro

| Estado/tamanho | Erro médio/canal antes | depois | p95 antes | depois | Pixels >16 antes | depois | Pixels >48 antes | depois | Diferença estrita antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 2.587 | 1.749 | 12 | 8 | 3.69% | 2.17% | 1.13% | 0.50% | 34.58% | 33.95% |
| tasks-notes-max 1920x1080 | 2.519 | 1.932 | 9 | 7 | 2.53% | 1.48% | 0.85% | 0.40% | 59.54% | 59.05% |
| observers-notes-max 1397x742 | 2.381 | 1.453 | 11 | 7 | 3.43% | 1.78% | 1.01% | 0.30% | 33.30% | 32.63% |
| observers-notes-max 1920x1080 | 2.405 | 1.764 | 9 | 7 | 2.36% | 1.24% | 0.78% | 0.27% | 58.65% | 58.13% |
| history-notes-max 1397x742 | 2.475 | 1.483 | 12 | 7 | 3.62% | 1.83% | 1.05% | 0.30% | 33.17% | 32.44% |
| history-notes-max 1920x1080 | 2.472 | 1.740 | 9 | 7 | 2.55% | 1.27% | 0.86% | 0.27% | 58.24% | 57.68% |
| tasks-six 1397x742 | 2.442 | 1.603 | 11 | 8 | 3.44% | 1.88% | 0.96% | 0.36% | 33.61% | 32.90% |
| tasks-six 1920x1080 | 2.440 | 1.827 | 9 | 7 | 2.38% | 1.29% | 0.76% | 0.31% | 57.89% | 57.34% |
| observers-one-off 1397x742 | 2.321 | 1.453 | 11 | 6 | 3.35% | 1.78% | 0.95% | 0.31% | 33.22% | 32.57% |
| observers-one-off 1920x1080 | 2.384 | 1.742 | 9 | 7 | 2.28% | 1.17% | 0.77% | 0.26% | 58.59% | 58.07% |
| notes-partial 1397x742 | 2.556 | 1.816 | 11 | 8 | 3.56% | 2.20% | 1.10% | 0.55% | 34.90% | 34.32% |
| notes-partial 1920x1080 | 2.556 | 1.981 | 9 | 7 | 2.44% | 1.45% | 0.88% | 0.44% | 59.94% | 59.47% |

## Coalescência (sem mudança nesta rodada)

100 eventos de resize em 20 quadros → 20 pinturas; quadro final idêntico byte a byte à captura limpa.

## Dez recortes piores (Java | Web | diff, 3×)

- [worst-01-tasks-notes-max-1397x742-3x.png](worst-01-tasks-notes-max-1397x742-3x.png)
- [worst-02-observers-notes-max-1397x742-3x.png](worst-02-observers-notes-max-1397x742-3x.png)
- [worst-03-history-notes-max-1397x742-3x.png](worst-03-history-notes-max-1397x742-3x.png)
- [worst-04-tasks-six-1397x742-3x.png](worst-04-tasks-six-1397x742-3x.png)
- [worst-05-observers-one-off-1397x742-3x.png](worst-05-observers-one-off-1397x742-3x.png)
- [worst-06-notes-partial-1397x742-3x.png](worst-06-notes-partial-1397x742-3x.png)
- [worst-07-tasks-notes-max-1397x742-3x.png](worst-07-tasks-notes-max-1397x742-3x.png)
- [worst-08-observers-notes-max-1397x742-3x.png](worst-08-observers-notes-max-1397x742-3x.png)
- [worst-09-history-notes-max-1397x742-3x.png](worst-09-history-notes-max-1397x742-3x.png)
- [worst-10-tasks-six-1397x742-3x.png](worst-10-tasks-six-1397x742-3x.png)

<details><summary>Tabela completa das 312 caixas</summary>

| Estado/tamanho | Texto | Java L/R/T/B | Web antes L/R/T/B | Web depois L/R/T/B | Erro antes L/R/T/B | Erro depois L/R/T/B | Altura Java/antes/depois |
|---|---|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| tasks-notes-max 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 206/267/292/316 | 1/1/0/0 | 0/0/0/0 | 25/25/25 |
| tasks-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/281/376/399 | 0/1/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 196/289/460/481 | 1/0/1/1 | 0/0/0/0 | 22/22/22 |
| tasks-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/123/138 | 393/661/122/137 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| tasks-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| tasks-notes-max 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| tasks-notes-max 1397x742 | task-page | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| tasks-notes-max 1397x742 | task-1 | 401/767/245/291 | 401/767/245/291 | 401/767/245/291 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-notes-max 1397x742 | task-2 | 398/770/303/346 | 398/770/303/347 | 398/770/303/347 | 0/0/0/1 | 0/0/0/1 | 44/45/45 |
| tasks-notes-max 1397x742 | task-3 | 405/619/374/390 | 406/619/374/390 | 405/619/374/390 | 1/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | task-4 | 404/658/432/453 | 404/658/432/453 | 404/658/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| tasks-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| tasks-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1078/1154/270/286 | 1/1/1/0 | 0/0/0/0 | 17/18/17 |
| tasks-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1194/297/314 | 0/1/0/0 | 0/0/0/0 | 18/18/18 |
| tasks-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| tasks-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/419/433 | 926/1040/418/433 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| tasks-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/471 | 923/1044/456/470 | 0/0/0/1 | 0/0/0/0 | 15/16/15 |
| tasks-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/535/552 | 1098/1239/536/553 | 0/0/1/1 | 0/0/0/0 | 18/18/18 |
| tasks-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| tasks-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| tasks-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| tasks-notes-max 1920x1080 | nav-list | 283/366/431/464 | 283/367/431/465 | 283/366/431/464 | 0/1/0/1 | 0/0/0/0 | 34/35/34 |
| tasks-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/546/578 | 255/386/547/578 | 0/0/1/0 | 0/0/0/0 | 32/33/32 |
| tasks-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/397/662/692 | 270/397/663/692 | 0/0/1/0 | 0/0/0/0 | 30/31/30 |
| tasks-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| tasks-notes-max 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-notes-max 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-notes-max 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-notes-max 1920x1080 | task-2 | 547/1058/449/507 | 547/1058/449/507 | 547/1058/449/507 | 0/0/0/0 | 0/0/0/0 | 59/59/59 |
| tasks-notes-max 1920x1080 | task-3 | 557/851/545/567 | 557/851/545/567 | 557/851/545/567 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-notes-max 1920x1080 | task-4 | 555/898/624/653 | 556/898/624/653 | 555/898/624/653 | 1/0/0/0 | 0/0/0/0 | 30/30/30 |
| tasks-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/788 | 0/0/0/1 | 0/0/0/0 | 24/23/24 |
| tasks-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| tasks-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/729 | 1268/1435/709/728 | 0/0/0/1 | 0/0/0/0 | 20/21/20 |
| tasks-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| tasks-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/808/827 | 1505/1706/809/828 | 0/0/1/1 | 0/0/0/0 | 20/20/20 |
| tasks-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| observers-notes-max 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 206/267/292/316 | 1/1/0/0 | 0/0/0/0 | 25/25/25 |
| observers-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/281/376/399 | 0/1/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 196/289/460/481 | 1/0/1/1 | 0/0/0/0 | 22/22/22 |
| observers-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/123/138 | 393/661/122/137 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | main-ribbon | 371/540/181/226 | 371/540/181/226 | 371/540/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-notes-max 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/290/305 | 437/525/290/305 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | observer-description-1 | 437/594/315/326 | 437/594/315/325 | 437/594/315/326 | 0/0/0/1 | 0/0/0/0 | 12/11/12 |
| observers-notes-max 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/398/413 | 437/528/398/413 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-notes-max 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/506/525 | 437/546/506/525 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1397x742 | observer-description-3 | 437/652/531/542 | 437/652/531/541 | 437/652/531/542 | 0/0/0/1 | 0/0/0/0 | 12/11/12 |
| observers-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| observers-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1078/1154/270/286 | 1/1/1/0 | 0/0/0/0 | 17/18/17 |
| observers-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1194/297/314 | 0/1/0/0 | 0/0/0/0 | 18/18/18 |
| observers-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| observers-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/419/433 | 926/1040/418/433 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| observers-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/471 | 923/1044/456/470 | 0/0/0/1 | 0/0/0/0 | 15/16/15 |
| observers-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/535/552 | 1098/1239/536/553 | 0/0/1/1 | 0/0/0/0 | 18/18/18 |
| observers-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| observers-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| observers-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| observers-notes-max 1920x1080 | nav-list | 283/366/431/464 | 283/367/431/465 | 283/366/431/464 | 0/1/0/1 | 0/0/0/0 | 34/35/34 |
| observers-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/546/578 | 255/386/547/578 | 0/0/1/0 | 0/0/0/0 | 32/33/32 |
| observers-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/397/662/692 | 270/397/663/692 | 0/0/1/0 | 0/0/0/0 | 30/31/30 |
| observers-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-notes-max 1920x1080 | main-ribbon | 510/743/279/342 | 510/743/279/342 | 510/743/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-notes-max 1920x1080 | observer-title-1 | 601/721/428/449 | 601/721/428/449 | 601/721/428/449 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-notes-max 1920x1080 | observer-description-1 | 600/817/463/478 | 600/817/463/478 | 600/817/463/478 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/597 | 600/726/576/598 | 0/0/0/1 | 0/0/0/0 | 23/22/23 |
| observers-notes-max 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/622 | 600/860/611/622 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-notes-max 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/726/752 | 600/751/726/752 | 0/0/0/0 | 0/0/0/0 | 27/27/27 |
| observers-notes-max 1920x1080 | observer-description-3 | 600/892/760/775 | 600/892/760/775 | 600/892/760/775 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| observers-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/788 | 0/0/0/1 | 0/0/0/0 | 24/23/24 |
| observers-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| observers-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/729 | 1268/1435/709/728 | 0/0/0/1 | 0/0/0/0 | 20/21/20 |
| observers-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| observers-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/808/827 | 1505/1706/809/828 | 0/0/1/1 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| history-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| history-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| history-notes-max 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 206/267/292/316 | 1/1/0/0 | 0/0/0/0 | 25/25/25 |
| history-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/281/376/399 | 0/1/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 196/289/460/481 | 1/0/1/1 | 0/0/0/0 | 22/22/22 |
| history-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/123/138 | 393/661/122/137 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| history-notes-max 1397x742 | main-ribbon | 378/519/195/226 | 378/519/195/226 | 378/519/195/226 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| history-notes-max 1397x742 | history-clear | 717/823/201/237 | 717/823/201/237 | 717/823/201/237 | 0/0/0/0 | 0/0/0/0 | 37/37/37 |
| history-notes-max 1397x742 | history-time-1 | 375/416/262/272 | 375/416/261/272 | 375/416/262/272 | 0/0/1/0 | 0/0/0/0 | 11/12/11 |
| history-notes-max 1397x742 | history-text-1 | 452/750/259/277 | 452/750/259/277 | 452/750/259/277 | 0/0/0/0 | 0/0/0/0 | 19/19/19 |
| history-notes-max 1397x742 | history-time-2 | 372/413/318/329 | 372/413/318/329 | 372/413/318/329 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| history-notes-max 1397x742 | history-text-2 | 446/727/316/329 | 446/727/315/329 | 446/727/316/329 | 0/0/1/0 | 0/0/0/0 | 14/15/14 |
| history-notes-max 1397x742 | history-time-3 | 374/415/378/389 | 374/415/378/389 | 374/415/378/389 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| history-notes-max 1397x742 | history-text-3 | 450/736/376/393 | 450/736/375/393 | 450/736/376/393 | 0/0/1/0 | 0/0/0/0 | 18/19/18 |
| history-notes-max 1397x742 | history-time-4 | 373/414/436/446 | 373/414/435/446 | 373/414/436/446 | 0/0/1/0 | 0/0/0/0 | 11/12/11 |
| history-notes-max 1397x742 | history-text-4 | 448/700/433/447 | 448/699/433/447 | 448/700/433/447 | 0/1/0/0 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| history-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| history-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1078/1154/270/286 | 1/1/1/0 | 0/0/0/0 | 17/18/17 |
| history-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1194/297/314 | 0/1/0/0 | 0/0/0/0 | 18/18/18 |
| history-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| history-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| history-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/419/433 | 926/1040/418/433 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| history-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/471 | 923/1044/456/470 | 0/0/0/1 | 0/0/0/0 | 15/16/15 |
| history-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/535/552 | 1098/1239/536/553 | 0/0/1/1 | 0/0/0/0 | 18/18/18 |
| history-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| history-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| history-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| history-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| history-notes-max 1920x1080 | nav-list | 283/366/431/464 | 283/367/431/465 | 283/366/431/464 | 0/1/0/1 | 0/0/0/0 | 34/35/34 |
| history-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/546/578 | 255/386/547/578 | 0/0/1/0 | 0/0/0/0 | 32/33/32 |
| history-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/397/662/692 | 270/397/663/692 | 0/0/1/0 | 0/0/0/0 | 30/31/30 |
| history-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| history-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| history-notes-max 1920x1080 | main-ribbon | 519/713/298/342 | 519/713/298/342 | 519/713/298/342 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| history-notes-max 1920x1080 | history-clear | 987/1132/306/357 | 986/1132/306/357 | 986/1132/306/357 | 1/0/0/0 | 1/0/0/0 | 52/52/52 |
| history-notes-max 1920x1080 | history-time-1 | 515/572/390/405 | 515/572/390/405 | 515/572/390/405 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-1 | 621/1028/386/411 | 621/1028/385/411 | 621/1028/386/411 | 0/0/1/0 | 0/0/0/0 | 26/27/26 |
| history-notes-max 1920x1080 | history-time-2 | 511/568/468/482 | 511/568/467/482 | 511/568/468/482 | 0/0/1/0 | 0/0/0/0 | 15/16/15 |
| history-notes-max 1920x1080 | history-text-2 | 613/999/464/483 | 613/999/463/483 | 613/999/464/483 | 0/0/1/0 | 0/0/0/0 | 20/21/20 |
| history-notes-max 1920x1080 | history-time-3 | 514/571/550/565 | 514/571/550/565 | 514/571/550/565 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-3 | 618/1012/546/571 | 618/1012/546/571 | 618/1012/546/571 | 0/0/0/0 | 0/0/0/0 | 26/26/26 |
| history-notes-max 1920x1080 | history-time-4 | 512/569/629/644 | 512/569/629/644 | 512/569/629/644 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-4 | 616/964/625/645 | 616/964/625/644 | 616/964/625/645 | 0/0/0/1 | 0/0/0/0 | 21/20/21 |
| history-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| history-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| history-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/788 | 0/0/0/1 | 0/0/0/0 | 24/23/24 |
| history-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| history-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| history-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| history-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/729 | 1268/1435/709/728 | 0/0/0/1 | 0/0/0/0 | 20/21/20 |
| history-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| history-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/808/827 | 1505/1706/809/828 | 0/0/1/1 | 0/0/0/0 | 20/20/20 |
| history-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| tasks-six 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-six 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| tasks-six 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 206/267/292/316 | 1/1/0/0 | 0/0/0/0 | 25/25/25 |
| tasks-six 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/281/376/399 | 0/1/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 196/289/460/481 | 1/0/1/1 | 0/0/0/0 | 22/22/22 |
| tasks-six 1397x742 | input-placeholder | 393/661/122/137 | 393/661/123/138 | 393/661/122/137 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| tasks-six 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| tasks-six 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| tasks-six 1397x742 | task-page | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| tasks-six 1397x742 | task-1 | 401/767/245/291 | 401/767/245/291 | 401/767/245/291 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-six 1397x742 | task-2 | 403/698/314/335 | 403/697/313/335 | 403/698/314/335 | 0/1/1/0 | 0/0/0/0 | 22/23/22 |
| tasks-six 1397x742 | task-3 | 400/768/362/407 | 400/768/362/407 | 400/768/362/407 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| tasks-six 1397x742 | task-4 | 404/666/432/453 | 404/666/432/453 | 404/666/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-six 1397x742 | task-5 | 397/771/482/524 | 397/771/482/524 | 397/771/482/524 | 0/0/0/0 | 0/0/0/0 | 43/43/43 |
| tasks-six 1397x742 | task-6 | 403/623/552/573 | 403/623/552/573 | 403/623/552/573 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-six 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| tasks-six 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| tasks-six 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1078/1154/270/286 | 1/1/1/0 | 0/0/0/0 | 17/18/17 |
| tasks-six 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1194/297/314 | 0/1/0/0 | 0/0/0/0 | 18/18/18 |
| tasks-six 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| tasks-six 1397x742 | note-1 | 926/1040/418/432 | 926/1040/419/433 | 926/1040/418/433 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| tasks-six 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/471 | 923/1044/456/470 | 0/0/0/1 | 0/0/0/0 | 15/16/15 |
| tasks-six 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-six 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/556 | 1111/1226/536/555 | 0/0/0/1 | 0/0/0/0 | 20/21/20 |
| tasks-six 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-six 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| tasks-six 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| tasks-six 1920x1080 | nav-list | 283/366/431/464 | 283/367/431/465 | 283/366/431/464 | 0/1/0/1 | 0/0/0/0 | 34/35/34 |
| tasks-six 1920x1080 | nav-observers | 255/386/547/578 | 255/386/546/578 | 255/386/547/578 | 0/0/1/0 | 0/0/0/0 | 32/33/32 |
| tasks-six 1920x1080 | nav-history | 270/397/663/692 | 270/397/662/692 | 270/397/663/692 | 0/0/1/0 | 0/0/0/0 | 30/31/30 |
| tasks-six 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-six 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| tasks-six 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-six 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-2 | 554/953/462/491 | 554/953/462/492 | 554/953/461/491 | 0/0/0/1 | 0/0/1/0 | 30/31/31 |
| tasks-six 1920x1080 | task-3 | 550/1055/528/591 | 550/1055/528/591 | 550/1055/528/591 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-4 | 555/912/624/652 | 556/912/624/653 | 555/912/624/652 | 1/0/0/1 | 0/0/0/0 | 29/30/29 |
| tasks-six 1920x1080 | task-5 | 546/1059/699/752 | 546/1059/696/752 | 546/1059/696/752 | 0/0/3/0 | 0/0/3/0 | 54/57/57 |
| tasks-six 1920x1080 | task-6 | 554/854/789/817 | 554/854/789/818 | 554/854/789/817 | 0/0/0/1 | 0/0/0/0 | 29/30/29 |
| tasks-six 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-six 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-six 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/788 | 0/0/0/1 | 0/0/0/0 | 24/23/24 |
| tasks-six 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| tasks-six 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-six 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-six 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/729 | 1268/1435/709/728 | 0/0/0/1 | 0/0/0/0 | 20/21/20 |
| tasks-six 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/793 | 1527/1686/766/794 | 0/0/0/1 | 0/0/0/0 | 29/28/29 |
| tasks-six 1920x1080 | achievement-state | 1526/1686/808/830 | 1526/1686/808/830 | 1526/1686/808/830 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-six 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-one-off 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-one-off 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| observers-one-off 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 206/267/292/316 | 1/1/0/0 | 0/0/0/0 | 25/25/25 |
| observers-one-off 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/281/376/399 | 0/1/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 196/289/460/481 | 1/0/1/1 | 0/0/0/0 | 22/22/22 |
| observers-one-off 1397x742 | input-placeholder | 393/661/122/137 | 393/661/123/138 | 393/661/122/137 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | main-ribbon | 371/540/181/226 | 371/540/181/226 | 371/540/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-one-off 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/290/305 | 437/525/290/305 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | observer-description-1 | 437/594/315/326 | 437/594/315/325 | 437/594/315/326 | 0/0/0/1 | 0/0/0/0 | 12/11/12 |
| observers-one-off 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/398/413 | 437/528/398/413 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-one-off 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/506/525 | 437/546/506/525 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-one-off 1397x742 | observer-description-3 | 437/652/531/542 | 437/652/531/541 | 437/652/531/542 | 0/0/0/1 | 0/0/0/0 | 12/11/12 |
| observers-one-off 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| observers-one-off 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1078/1154/270/286 | 1/1/1/0 | 0/0/0/0 | 17/18/17 |
| observers-one-off 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1194/297/314 | 0/1/0/0 | 0/0/0/0 | 18/18/18 |
| observers-one-off 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| observers-one-off 1397x742 | note-1 | 926/1040/418/432 | 926/1040/419/433 | 926/1040/418/433 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| observers-one-off 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/471 | 923/1044/456/470 | 0/0/0/1 | 0/0/0/0 | 15/16/15 |
| observers-one-off 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-one-off 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/556 | 1111/1226/536/555 | 0/0/0/1 | 0/0/0/0 | 20/21/20 |
| observers-one-off 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-one-off 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| observers-one-off 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| observers-one-off 1920x1080 | nav-list | 283/366/431/464 | 283/367/431/465 | 283/366/431/464 | 0/1/0/1 | 0/0/0/0 | 34/35/34 |
| observers-one-off 1920x1080 | nav-observers | 255/386/547/578 | 255/386/546/578 | 255/386/547/578 | 0/0/1/0 | 0/0/0/0 | 32/33/32 |
| observers-one-off 1920x1080 | nav-history | 270/397/663/692 | 270/397/662/692 | 270/397/663/692 | 0/0/1/0 | 0/0/0/0 | 30/31/30 |
| observers-one-off 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-one-off 1920x1080 | main-ribbon | 510/743/279/342 | 510/743/279/342 | 510/743/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-one-off 1920x1080 | observer-title-1 | 601/721/428/449 | 601/721/428/449 | 601/721/428/449 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-one-off 1920x1080 | observer-description-1 | 600/817/463/478 | 600/817/463/478 | 600/817/463/478 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/597 | 600/726/576/598 | 0/0/0/1 | 0/0/0/0 | 23/22/23 |
| observers-one-off 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/622 | 600/860/611/622 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-one-off 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/726/752 | 600/751/726/752 | 0/0/0/0 | 0/0/0/0 | 27/27/27 |
| observers-one-off 1920x1080 | observer-description-3 | 600/892/760/775 | 600/892/760/775 | 600/892/760/775 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| observers-one-off 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-one-off 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/788 | 0/0/0/1 | 0/0/0/0 | 24/23/24 |
| observers-one-off 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| observers-one-off 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-one-off 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-one-off 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/729 | 1268/1435/709/728 | 0/0/0/1 | 0/0/0/0 | 20/21/20 |
| observers-one-off 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/793 | 1527/1686/766/794 | 0/0/0/1 | 0/0/0/0 | 29/28/29 |
| observers-one-off 1920x1080 | achievement-state | 1526/1686/808/830 | 1526/1686/808/830 | 1526/1686/808/830 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| notes-partial 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| notes-partial 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| notes-partial 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 206/267/292/316 | 1/1/0/0 | 0/0/0/0 | 25/25/25 |
| notes-partial 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/281/376/399 | 0/1/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 196/289/460/481 | 1/0/1/1 | 0/0/0/0 | 22/22/22 |
| notes-partial 1397x742 | input-placeholder | 393/661/122/137 | 393/661/123/138 | 393/661/122/137 | 0/0/1/1 | 0/0/0/0 | 16/16/16 |
| notes-partial 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| notes-partial 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| notes-partial 1397x742 | task-page | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| notes-partial 1397x742 | task-1 | 401/767/245/291 | 401/767/245/291 | 401/767/245/291 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| notes-partial 1397x742 | task-2 | 398/770/303/346 | 398/770/303/347 | 398/770/303/347 | 0/0/0/1 | 0/0/0/1 | 44/45/45 |
| notes-partial 1397x742 | task-3 | 405/619/374/390 | 406/619/374/390 | 405/619/374/390 | 1/0/0/0 | 0/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | task-4 | 404/658/432/453 | 404/658/432/453 | 404/658/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| notes-partial 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| notes-partial 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| notes-partial 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1078/1154/270/286 | 1/1/1/0 | 0/0/0/0 | 17/18/17 |
| notes-partial 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1194/297/314 | 0/1/0/0 | 0/0/0/0 | 18/18/18 |
| notes-partial 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | notes-count | 939/1035/566/578 | 939/1035/566/578 | 939/1035/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| notes-partial 1397x742 | note-1 | 926/1040/418/432 | 926/1040/419/433 | 926/1040/418/433 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| notes-partial 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/556 | 1111/1226/536/555 | 0/0/0/1 | 0/0/0/0 | 20/21/20 |
| notes-partial 1397x742 | achievement-state | 1115/1221/566/580 | 1115/1221/566/580 | 1115/1221/566/580 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| notes-partial 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| notes-partial 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| notes-partial 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| notes-partial 1920x1080 | nav-list | 283/366/431/464 | 283/367/431/465 | 283/366/431/464 | 0/1/0/1 | 0/0/0/0 | 34/35/34 |
| notes-partial 1920x1080 | nav-observers | 255/386/547/578 | 255/386/546/578 | 255/386/547/578 | 0/0/1/0 | 0/0/0/0 | 32/33/32 |
| notes-partial 1920x1080 | nav-history | 270/397/663/692 | 270/397/662/692 | 270/397/663/692 | 0/0/1/0 | 0/0/0/0 | 30/31/30 |
| notes-partial 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| notes-partial 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| notes-partial 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| notes-partial 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| notes-partial 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| notes-partial 1920x1080 | task-2 | 547/1058/449/507 | 547/1058/449/507 | 547/1058/449/507 | 0/0/0/0 | 0/0/0/0 | 59/59/59 |
| notes-partial 1920x1080 | task-3 | 557/851/545/567 | 557/851/545/567 | 557/851/545/567 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| notes-partial 1920x1080 | task-4 | 555/898/624/653 | 556/898/624/653 | 555/898/624/653 | 1/0/0/0 | 0/0/0/0 | 30/30/30 |
| notes-partial 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| notes-partial 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| notes-partial 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/788 | 0/0/0/1 | 0/0/0/0 | 24/23/24 |
| notes-partial 1920x1080 | notes-count | 1289/1423/808/825 | 1289/1424/807/825 | 1289/1424/807/825 | 0/1/1/0 | 0/1/1/0 | 18/19/19 |
| notes-partial 1920x1080 | note-1 | 1267/1436/605/625 | 1267/1436/605/626 | 1267/1436/605/625 | 0/0/0/1 | 0/0/0/0 | 21/22/21 |
| notes-partial 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/793 | 1527/1686/766/794 | 0/0/0/1 | 0/0/0/0 | 29/28/29 |
| notes-partial 1920x1080 | achievement-state | 1533/1678/808/827 | 1533/1678/808/827 | 1533/1678/808/827 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| notes-partial 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |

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
