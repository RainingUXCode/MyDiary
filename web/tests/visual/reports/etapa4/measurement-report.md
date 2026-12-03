# Medição visual da Etapa 4 — portes do Java, baseline e coalescência

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é o estado do commit da Etapa 4
(capturas e relatório preservados em [pre-ribbon-port/](pre-ribbon-port/measurement-report-before.md)); “depois” é o estado
atual. Ambos são medidos agora com o mesmo catálogo de regiões, as mesmas janelas e a mesma decodificação.

- SO: Windows_NT 10.0.22631 x64; Chromium 159.0.8154.6; sonda Java 17.0.21.1 (JDK 17, sem alterar fontes Java)
- DPR da comparação: 1; tamanhos 1397×742 (S=1) e 1920×1080 (S=1.374374); DPR 2: backing 3840×2160, CSS 1920×1080
- PNG Java e Web lidos em Node, byte a byte, sem gerenciamento de cor. Erro médio/canal = média, por pixel, do maior |Δ| entre R, G e B.

## Item 1 — portes com a geometria do Java

Erro médio/canal da região (média dos estados em que aparece), antes → depois:

| Item | Elemento | Tamanho | Estados | Antes | Depois | Origem no Java |
|---|---|---:|---:|---:|---:|---:|
| 1a | Estrela da barra de progresso | 1397x742 | 6 | 73.16 | 3.30 | MainScene.summaryPanel: TINY_STAR 40×38 em sx = x + max(0,9h, w·fração) − 0,25h |
| 1a | Estrela da barra de progresso | 1920x1080 | 6 | 74.04 | 3.29 | MainScene.summaryPanel: TINY_STAR 40×38 em sx = x + max(0,9h, w·fração) − 0,25h |
| 1a | Brilho ao lado de “concluídas” | 1397x742 | 6 | 40.15 | 1.59 | ProceduralArt.sparkleCluster(x + largura(“concluídas”) + 26, centerY + 6): raios 13 e 7, #FFD64D/#FFE48A |
| 1a | Brilho ao lado de “concluídas” | 1920x1080 | 6 | 40.35 | 2.40 | ProceduralArt.sparkleCluster(x + largura(“concluídas”) + 26, centerY + 6): raios 13 e 7, #FFD64D/#FFE48A |
| 1b | Faixa “Tarefas” | 1397x742 | 1 | 6.02 | 5.85 | MainScene.ribbon: caixa 0,16w/0,27h/0,68w/0,55h, tamanho 31, contorno branco α=200 |
| 1b | Faixa “Tarefas” | 1920x1080 | 1 | 4.66 | 4.48 | MainScene.ribbon: caixa 0,16w/0,27h/0,68w/0,55h, tamanho 31, contorno branco α=200 |
| 1b | Faixa “Observadores” | 1397x742 | 1 | 18.94 | 6.17 | MainScene.ribbon: mais de 10 letras → tamanho 29; faixa larga |
| 1b | Faixa “Observadores” | 1920x1080 | 1 | 8.52 | 4.85 | MainScene.ribbon: mais de 10 letras → tamanho 29; faixa larga |
| 1b | Faixa “Histórico” | 1397x742 | 1 | 35.86 | 6.60 | MainScene.ribbon: título acentuado → y = 0,30h e tamanho 28 |
| 1b | Faixa “Histórico” | 1920x1080 | 1 | 32.70 | 4.29 | MainScene.ribbon: título acentuado → y = 0,30h e tamanho 28 |
| 1b | Faixa “Resumo” | 1397x742 | 6 | 40.60 | 12.21 | MainScene.ribbon: mesma caixa; antes a web usava x+32/y+16/w−64 e branco opaco |
| 1b | Faixa “Resumo” | 1920x1080 | 6 | 35.05 | 4.68 | MainScene.ribbon: mesma caixa; antes a web usava x+32/y+16/w−64 e branco opaco |
| 1c | Placeholder do campo | 1397x742 | 6 | 13.28 | 3.82 | MainScene.textField: x = 1,25h, largura até maxX − 0,7h, baseline = TextPainter.visualCenterBaseline |
| 1c | Placeholder do campo | 1920x1080 | 6 | 14.32 | 3.62 | MainScene.textField: x = 1,25h, largura até maxX − 0,7h, baseline = TextPainter.visualCenterBaseline |
| 1c | Bilhete 1 | 1397x742 | 6 | 24.21 | 5.58 | MainScene.littleNotes: textX = x+9, largura w−18, centrado na largura, visualCenterBaseline(centerY+1), recorte próprio |
| 1c | Bilhete 1 | 1920x1080 | 6 | 25.60 | 3.75 | MainScene.littleNotes: textX = x+9, largura w−18, centrado na largura, visualCenterBaseline(centerY+1), recorte próprio |
| 1c | Bilhete 2 | 1397x742 | 5 | 18.90 | 6.65 | idem |
| 1c | Bilhete 2 | 1920x1080 | 5 | 19.06 | 5.01 | idem |
| 1c | Bilhete 3 | 1397x742 | 5 | 13.74 | 3.78 | idem |
| 1c | Bilhete 3 | 1920x1080 | 5 | 13.78 | 3.79 | idem |
| 1d | Tarefa concluída 1 (risco) | 1397x742 | 1 | 3.49 | 1.71 | TextPainter.strike: linha em centerY + 1, traço 2,2, ponta redonda |
| 1d | Tarefa concluída 1 (risco) | 1920x1080 | 1 | 3.13 | 1.37 | TextPainter.strike: linha em centerY + 1, traço 2,2, ponta redonda |
| 1d | Rótulo da página de tarefas | 1397x742 | 3 | 17.20 | 5.06 | MainScene.tasks: moved(scaled(badge, 0,88), 0, 3) |
| 1d | Rótulo da página de tarefas | 1920x1080 | 3 | 13.99 | 3.80 | MainScene.tasks: moved(scaled(badge, 0,88), 0, 3) |
| 1d | Pílula de horário | 1397x742 | 1 | 18.97 | 7.28 | ProceduralArt.timePill: arco = altura (raio h/2), traço 1,8 |
| 1d | Pílula de horário | 1920x1080 | 1 | 20.88 | 5.60 | ProceduralArt.timePill: arco = altura (raio h/2), traço 1,8 |
| 1d | Horário dentro da pílula | 1397x742 | 1 | 13.40 | 5.82 | TextPainter.centered na pílula (sem mudança; muda com a pílula) |
| 1d | Horário dentro da pílula | 1920x1080 | 1 | 13.73 | 5.98 | TextPainter.centered na pílula (sem mudança; muda com a pílula) |

Faixas de título: o Java traça o contorno de **uma única forma** com todos os glifos (`TextPainter.draw`). Com o branco α=200,
traçar glifo a glifo somaria alfa onde os traços vizinhos se sobrepõem. A web agora traça o contorno opaco numa camada e a
compõe uma única vez com α=200/255, e depois preenche todos os glifos.

| Faixa | Estado/tamanho | Java preench./contorno (px) | Web antes | Web depois | Centróide y do preench. Java / antes / depois |
|---|---|---:|---:|---:|---:|
| summary-ribbon-title | tasks-notes-max 1397x742 | 861/1342 | 652/1394 | 815/1221 | 203.2 / 204.2 / 201.3 |
| main-ribbon-title | tasks-notes-max 1397x742 | 817/1261 | 864/1245 | 864/1229 | 206.4 / 208.2 / 208.2 |
| summary-ribbon-title | tasks-notes-max 1920x1080 | 1713/2690 | 1380/2829 | 1557/2723 | 308.1 / 309.9 / 307.2 |
| main-ribbon-title | tasks-notes-max 1920x1080 | 1715/2652 | 1627/2686 | 1627/2682 | 313.8 / 313.1 / 313.1 |
| main-ribbon-title | observers-notes-max 1397x742 | 857/1155 | 944/1208 | 930/1113 | 207.4 / 209.2 / 209.3 |
| main-ribbon-title | observers-notes-max 1920x1080 | 1757/2836 | 1692/2914 | 1681/2917 | 314.8 / 314.5 / 314.5 |
| main-ribbon-title | history-notes-max 1397x742 | 829/1225 | 932/1260 | 871/1210 | 208.0 / 207.6 / 209.2 |
| main-ribbon-title | history-notes-max 1920x1080 | 1698/2791 | 1814/2953 | 1647/2766 | 315.7 / 313.0 / 315.3 |

“Resumo” em 1397×742 ainda fica em 12.21: as bordas da tinta batem com o Java e nenhum deslocamento inteiro melhora (melhor dx,dy = 0,0).
O que sobra é subpixel: a baseline cai numa fração de pixel, que o Java preenche e o Canvas arredonda. Com a inclinação testada no
item 2, essa região cairia para 6.43. (Os centróides acima incluem pixels do próprio sprite com cor parecida e servem só como indicação.)

Caixas de tinta dos textos portados:

| Texto | Tamanho | Ocorrências | Java L/R/T/B | Web antes | Web depois | Máx. erro de borda antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|
| main-ribbon (tasks-notes-max) | 1397x742 | 1 | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0 | 0 |
| main-ribbon (tasks-notes-max) | 1920x1080 | 1 | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0 | 0 |
| main-ribbon (observers-notes-max) | 1397x742 | 1 | 371/540/181/226 | 371/540/181/226 | 371/540/181/226 | 0 | 0 |
| main-ribbon (observers-notes-max) | 1920x1080 | 1 | 510/743/279/342 | 510/743/279/342 | 510/743/279/342 | 0 | 0 |
| main-ribbon (history-notes-max) | 1397x742 | 1 | 378/519/195/226 | 378/519/193/226 | 378/519/195/226 | 2 | 0 |
| main-ribbon (history-notes-max) | 1920x1080 | 1 | 519/713/298/342 | 519/713/295/342 | 519/713/298/342 | 3 | 0 |
| summary-ribbon | 1397x742 | 6 | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0 | 0 |
| summary-ribbon | 1920x1080 | 6 | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0 | 0 |
| input-placeholder | 1397x742 | 6 | 393/661/122/137 | 393/661/120/135 | 393/661/123/138 | 2 | 1 |
| input-placeholder | 1920x1080 | 6 | 540/904/197/219 | 540/904/193/215 | 540/904/197/219 | 4 | 0 |
| note-1 | 1397x742 | 6 | 926/1040/418/432 | 926/1040/416/430 | 926/1040/419/433 | 2 | 1 |
| note-1 | 1920x1080 | 6 | 1273/1430/605/625 | 1273/1430/601/621 | 1273/1430/605/625 | 4 | 1 |
| note-2 | 1397x742 | 5 | 923/1044/456/470 | 923/1044/455/469 | 923/1044/456/471 | 1 | 1 |
| note-2 | 1920x1080 | 5 | 1269/1434/657/677 | 1269/1434/655/675 | 1269/1434/657/677 | 2 | 0 |
| note-3 | 1397x742 | 5 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/494/508 | 1 | 0 |
| note-3 | 1920x1080 | 5 | 1268/1435/709/728 | 1268/1435/708/727 | 1268/1435/709/729 | 1 | 1 |
| task-page | 1397x742 | 3 | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0 | 0 |
| task-page | 1920x1080 | 3 | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0 | 0 |

`TextPainter.visualBounds` (usado pelo centro visual e pelos botões de navegação) passou a medir os limites com a fonte em
tamanho×S, como o FontRenderContext escalado do Java. Validação contra os limites visuais da sonda Java:

| Escala S | Textos | Centro visual medido em S: erro médio | p95 | máx. | Medido em S=1: erro médio | p95 | máx. |
|---|---|---:|---:|---:|---:|---:|---:|
| 1.000000 | 54 | 0.285 | 0.617 | 0.891 | 0.285 | 0.617 | 0.891 |
| 1.374374 | 54 | 0.211 | 0.512 | 0.585 | 0.284 | 0.617 | 0.895 |
| 1.374374 girado | 162 | 0.211 | 0.492 | 0.595 | 0.284 | 0.623 | 0.894 |
| 0.750000 | 54 | 0.445 | 0.948 | 1.062 | 0.283 | 0.615 | 0.896 |
| 2.000000 | 54 | 0.172 | 0.363 | 0.395 | 0.284 | 0.613 | 0.895 |

Recortes 3× (ordem **Java | Web | diff**):

- Faixas de título:
  - [diag-ribbon-tarefas-tasks-notes-max-1397x742-3x.png](diag-ribbon-tarefas-tasks-notes-max-1397x742-3x.png)
  - [diag-ribbon-tarefas-tasks-notes-max-1920x1080-3x.png](diag-ribbon-tarefas-tasks-notes-max-1920x1080-3x.png)
  - [diag-ribbon-observadores-observers-notes-max-1397x742-3x.png](diag-ribbon-observadores-observers-notes-max-1397x742-3x.png)
  - [diag-ribbon-observadores-observers-notes-max-1920x1080-3x.png](diag-ribbon-observadores-observers-notes-max-1920x1080-3x.png)
  - [diag-ribbon-historico-history-notes-max-1397x742-3x.png](diag-ribbon-historico-history-notes-max-1397x742-3x.png)
  - [diag-ribbon-historico-history-notes-max-1920x1080-3x.png](diag-ribbon-historico-history-notes-max-1920x1080-3x.png)
  - [diag-ribbon-resumo-tasks-notes-max-1397x742-3x.png](diag-ribbon-resumo-tasks-notes-max-1397x742-3x.png)
  - [diag-ribbon-resumo-tasks-notes-max-1920x1080-3x.png](diag-ribbon-resumo-tasks-notes-max-1920x1080-3x.png)
- Barra de progresso e brilho:
  - [diag-barra-progresso-tasks-notes-max-1397x742-3x.png](diag-barra-progresso-tasks-notes-max-1397x742-3x.png)
  - [diag-barra-progresso-tasks-notes-max-1920x1080-3x.png](diag-barra-progresso-tasks-notes-max-1920x1080-3x.png)
  - [diag-brilho-concluidas-tasks-notes-max-1397x742-3x.png](diag-brilho-concluidas-tasks-notes-max-1397x742-3x.png)
  - [diag-brilho-concluidas-tasks-notes-max-1920x1080-3x.png](diag-brilho-concluidas-tasks-notes-max-1920x1080-3x.png)
- Campo de texto:
  - [diag-campo-texto-tasks-notes-max-1397x742-3x.png](diag-campo-texto-tasks-notes-max-1397x742-3x.png)
  - [diag-campo-texto-tasks-notes-max-1920x1080-3x.png](diag-campo-texto-tasks-notes-max-1920x1080-3x.png)
- Bilhetes, risco, rótulo da página e pílula:
  - [diag-bilhetes-tasks-notes-max-1397x742-3x.png](diag-bilhetes-tasks-notes-max-1397x742-3x.png)
  - [diag-bilhetes-tasks-notes-max-1920x1080-3x.png](diag-bilhetes-tasks-notes-max-1920x1080-3x.png)
  - [diag-risco-tarefa-tasks-notes-max-1397x742-3x.png](diag-risco-tarefa-tasks-notes-max-1397x742-3x.png)
  - [diag-risco-tarefa-tasks-notes-max-1920x1080-3x.png](diag-risco-tarefa-tasks-notes-max-1920x1080-3x.png)
  - [diag-rotulo-pagina-tasks-notes-max-1397x742-3x.png](diag-rotulo-pagina-tasks-notes-max-1397x742-3x.png)
  - [diag-rotulo-pagina-tasks-notes-max-1920x1080-3x.png](diag-rotulo-pagina-tasks-notes-max-1920x1080-3x.png)
  - [diag-pilula-horario-history-notes-max-1397x742-3x.png](diag-pilula-horario-history-notes-max-1397x742-3x.png)
  - [diag-pilula-horario-history-notes-max-1920x1080-3x.png](diag-pilula-horario-history-notes-max-1920x1080-3x.png)

## Item 2 — baseline fracionária por transform sem alinhamento a pixel

Sonda no Chromium (Chromium 159, "Resumo Hgq" 22px, centróide vertical − y para y = 30…31 em passos de 1/16 (amplitude = variação do erro de posição)):

| Transformação | Amplitude do erro de posição vertical (px) |
|---|---|
| identidade | 0.937 |
| rotação/inclinação 1e-4 (inclusive escala 1,0001) | 0.937 |
| skewY 5e-4 | 0.366 |
| skewY 1e-3 | 0.366 |
| skewY 2e-3 | 0.367 |

Sem inclinação o Chromium arredonda a baseline para pixel inteiro (dente de serra de 1 px). Com skewY ≥ 5e-4 a baseline é quantizada em 1/4 px. A mesma inclinação muda a rasterização do glifo mesmo em y inteiro (619 pixels diferentes, até 187 níveis, no texto de teste).

Experimento no app inteiro (temporário e revertido; registro em [experiment-fractional-baseline.json](experiment-fractional-baseline.json)):
Inclinação skewY ε=1e-3 com pivô na origem de cada glifo (fillText/strokeText em (0,0) com setTransform(base·translate(x,baseline)·[1,ε,0,1])). Experimento temporário, revertido.

| Tamanho | Borda | Atual: média | p95 | máx. | Com inclinação: média | p95 | máx. |
|---|---|---:|---:|---:|---:|---:|---:|
| 1397x742 | top | 0.205 | 1 | 1 | 0.096 | 1 | 1 |
| 1397x742 | bottom | 0.224 | 1 | 1 | 0.205 | 1 | 1 |
| 1397x742 | left | 0.167 | 1 | 1 | 0.167 | 1 | 1 |
| 1397x742 | right | 0.167 | 1 | 1 | 0.167 | 1 | 1 |
| 1920x1080 | top | 0.173 | 1 | 3 | 0.019 | 0 | 3 |
| 1920x1080 | bottom | 0.192 | 1 | 1 | 0.064 | 1 | 1 |
| 1920x1080 | left | 0.026 | 0 | 1 | 0.026 | 0 | 1 |
| 1920x1080 | right | 0.045 | 0 | 1 | 0.045 | 0 | 1 |

| Tamanho | Erro médio das regiões de texto: atual | com inclinação | Regiões melhores (>0,5) | Regiões piores (>0,5) |
|---|---|---:|---:|---:|
| 1397x742 | 6.900 | 5.504 | 95 | 24 |
| 1920x1080 | 5.513 | 3.784 | 101 | 6 |

Regiões que pioram mais de 0,5 nível:

| Região | Ocorrências | Atual → com inclinação |
|---|---|---:|
| nav-list-label 1397x742 | 6 | 12.84 → 14.44 |
| nav-alerts-label 1397x742 | 6 | 16.74 → 17.41 |
| nav-record-label 1397x742 | 6 | 22.12 → 23.33 |
| input-placeholder 1397x742 | 6 | 3.82 → 4.36 |
| summary-label-completed 1920x1080 | 6 | 2.57 → 3.16 |

**Não adotado.** O erro vertical cai (topo médio de 0,17 para 0,02 px em 1920), e o erro total por quadro cai cerca de 0,2–0,3.
Mas há efeito colateral: a inclinação troca a rasterização do glifo mesmo quando a baseline já é inteira. Em 1397 (S=1),
os três rótulos de navegação, o placeholder e “concluídas” pioram até 1,6 nível.
Fica documentado como **piso**: o Canvas do Chromium arredonda a baseline de `fillText` para pixel inteiro em transformações
alinhadas aos eixos, enquanto o Java preenche o contorno na baseline fracionária. Isso deixa até 1 px de desvio vertical.

## Item 3 — coalescência das pinturas

`src/ui/paint-coalescer.ts`: no máximo uma pintura em andamento; pedidos feitos durante ela substituem uns aos outros e só o
último roda quando ela termina (os intermediários são descartados). `App.tsx` usa o coalescedor e só marca `ready` quando
não há pedido pendente. Testes Vitest (`paint-coalescer.test.ts`): rajada de 20 pedidos durante uma pintura → só a primeira e
a vigésima rodam; cinco rajadas de 7 → nunca há duas pinturas simultâneas e a última sempre é a mais recente; falha não trava a fila.

No app real (Chromium): 100 eventos de resize em 20 quadros seguidos → 20 pinturas (o
`requestAnimationFrame` já junta os pedidos do mesmo quadro); o quadro final de tasks-six-1397x742 é **idêntico byte a byte** à captura limpa.

## Item 4 — lint

`.oxlintrc.json` ganhou `ignorePatterns: ["tests/visual/reports/etapa4/pre-device-advance/**"]`; a pasta continua no lugar.

## Item 5 — relatório

### Caixas de tinta com topo, base e altura (312 combinações)

Janela: o retângulo Java do próprio texto (+3 px lógicos), sem pixels de outros textos; cor do texto com tolerância de 60.

Todas as 312:

| Limite | Antes média | Antes p95 | Antes máx. | Depois média | Depois p95 | Depois máx. |
|---|---|---:|---:|---:|---:|---:|
| left | 0.12 | 1 | 1 | 0.10 | 1 | 1 |
| right | 0.11 | 1 | 1 | 0.11 | 1 | 1 |
| top | 0.44 | 2 | 4 | 0.19 | 1 | 3 |
| bottom | 0.48 | 2 | 4 | 0.21 | 1 | 1 |
| width | 0.14 | 1 | 1 | 0.13 | 1 | 1 |
| height | 0.22 | 1 | 3 | 0.24 | 1 | 3 |

1397×742:

| Limite | Antes média | Antes p95 | Antes máx. | Depois média | Depois p95 | Depois máx. |
|---|---|---:|---:|---:|---:|---:|
| left | 0.17 | 1 | 1 | 0.17 | 1 | 1 |
| right | 0.17 | 1 | 1 | 0.17 | 1 | 1 |
| top | 0.36 | 2 | 2 | 0.21 | 1 | 1 |
| bottom | 0.33 | 2 | 2 | 0.22 | 1 | 1 |
| width | 0.18 | 1 | 1 | 0.18 | 1 | 1 |
| height | 0.14 | 1 | 2 | 0.16 | 1 | 1 |

1920×1080:

| Limite | Antes média | Antes p95 | Antes máx. | Depois média | Depois p95 | Depois máx. |
|---|---|---:|---:|---:|---:|---:|
| left | 0.06 | 1 | 1 | 0.03 | 0 | 1 |
| right | 0.04 | 0 | 1 | 0.04 | 0 | 1 |
| top | 0.52 | 4 | 4 | 0.17 | 1 | 3 |
| bottom | 0.63 | 4 | 4 | 0.19 | 1 | 1 |
| width | 0.11 | 1 | 1 | 0.07 | 1 | 1 |
| height | 0.31 | 1 | 3 | 0.33 | 1 | 3 |

| Tamanho | Textos | Horizontal ≤1 px antes | depois | Vertical ≤1 px antes | depois | As quatro bordas ≤1 px antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|
| 1397x742 | 156 | 156 | 156 | 143 | 156 | 143 | 156 |
| 1920x1080 | 156 | 156 | 156 | 137 | 155 | 137 | 155 |

### Textos que ainda passam de 1 px em alguma das quatro bordas

| Tamanho | Estado | Texto | Erro L/R/T/B | Java L/R/T/B | Web L/R/T/B | Causa |
|---|---|---:|---:|---:|---:|---:|
| 1920x1080 | tasks-six | task-5 (“Ler as anotações”) | 0/0/3/0 | 546/1059/699/752 | 546/1059/696/752 | Não é o texto: a janela de tinta inclui a borda rosa da base de tarefa concluída (TASK_DONE), cuja cor fica a 59–62 níveis de INK_DONE (#C27A9C). Na linha y=696 o sprite redimensionado difere 3–5 níveis do Java e cruza a tolerância de 60; por isso a “largura” medida é 514 px, não a do título (~261 px). A borda do texto em si está dentro de 1 px. |

### Piso inerente: diferença de exatamente 1 nível

Pixels cujo maior |Δ| por canal é 1, por quadro. A causa medida na moldura (sprite sem escala sobre a mesa) é a composição de
pixels semitransparentes: o Java usa TYPE_INT_ARGB_PRE com round(c·α/255) + mesa·(255−α)/255; o Skia arredonda ÷255 de
outro modo. Os degradês dos painéis e as bordas antialiasadas também dão Δ = 1.

| Estado/tamanho | Erro médio/canal | Pixels iguais | Pixels com Δ = 1 | Pixels com Δ ≥ 2 | Erro médio se Δ = 1 fosse 0 | Parcela do erro vinda de Δ = 1 |
|---|---|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 2.587 | 65.42% | 20.94% | 13.65% | 2.377 | 8.09% |
| tasks-notes-max 1920x1080 | 2.519 | 40.46% | 42.41% | 17.13% | 2.095 | 16.84% |
| observers-notes-max 1397x742 | 2.381 | 66.70% | 21.22% | 12.08% | 2.169 | 8.91% |
| observers-notes-max 1920x1080 | 2.405 | 41.35% | 42.22% | 16.43% | 1.983 | 17.56% |
| history-notes-max 1397x742 | 2.475 | 66.83% | 20.94% | 12.23% | 2.266 | 8.46% |
| history-notes-max 1920x1080 | 2.472 | 41.76% | 42.28% | 15.96% | 2.049 | 17.10% |
| tasks-six 1397x742 | 2.442 | 66.39% | 19.84% | 13.78% | 2.244 | 8.12% |
| tasks-six 1920x1080 | 2.440 | 42.11% | 40.38% | 17.51% | 2.036 | 16.55% |
| observers-one-off 1397x742 | 2.321 | 66.78% | 21.15% | 12.07% | 2.109 | 9.11% |
| observers-one-off 1920x1080 | 2.384 | 41.41% | 42.17% | 16.42% | 1.962 | 17.69% |
| notes-partial 1397x742 | 2.556 | 65.10% | 21.53% | 13.36% | 2.341 | 8.42% |
| notes-partial 1920x1080 | 2.556 | 40.06% | 42.99% | 16.95% | 2.127 | 16.82% |

Moldura (`frame-top-strip`, tasks-six 1397×742):

| Classe (alfa da moldura) | Pixels | Java ≠ Web | Máx. Δ | Java = composição pré-multiplicada | Web = composição pré-multiplicada | Web = composição direta |
|---|---|---:|---:|---:|---:|---:|
| opaque | 79886 | 0 | 0 | 79886/79886 | 79886/79886 | 79886/79886 |
| transparent | 42948 | 0 | 0 | 42948/42948 | 42948/42948 | 42948/42948 |
| partial | 2896 | 1524 | 1 | 2896/2896 | 1372/2896 | 1487/2896 |

### 25 regiões piores por erro médio/canal (depois)

| # | Estado/tamanho | Região | Tipo | Erro médio/canal (antes → depois) | p95 | Máx. | Pixels >16 | Pixels >48 | Diferença estrita |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | tasks-notes-max 1920x1080 | input-pencil | sem texto | 43.029 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 2 | observers-notes-max 1920x1080 | input-pencil | sem texto | 43.029 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 3 | history-notes-max 1920x1080 | input-pencil | sem texto | 43.029 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 4 | tasks-six 1920x1080 | input-pencil | sem texto | 43.029 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 5 | observers-one-off 1920x1080 | input-pencil | sem texto | 43.029 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 6 | notes-partial 1920x1080 | input-pencil | sem texto | 43.029 → 43.029 | 197 | 207 | 34.73% | 30.13% | 86.58% |
| 7 | tasks-notes-max 1397x742 | input-pencil | sem texto | 41.307 → 41.307 | 195 | 206 | 34.09% | 29.27% | 87.80% |
| 8 | observers-notes-max 1397x742 | input-pencil | sem texto | 41.307 → 41.307 | 195 | 206 | 34.09% | 29.27% | 87.80% |
| 9 | history-notes-max 1397x742 | input-pencil | sem texto | 41.307 → 41.307 | 195 | 206 | 34.09% | 29.27% | 87.80% |
| 10 | tasks-six 1397x742 | input-pencil | sem texto | 41.307 → 41.307 | 195 | 206 | 34.09% | 29.27% | 87.80% |
| 11 | observers-one-off 1397x742 | input-pencil | sem texto | 41.307 → 41.307 | 195 | 206 | 34.09% | 29.27% | 87.80% |
| 12 | notes-partial 1397x742 | input-pencil | sem texto | 41.307 → 41.307 | 195 | 206 | 34.09% | 29.27% | 87.80% |
| 13 | tasks-notes-max 1397x742 | nav-alerts-icon | sem texto | 41.096 → 41.096 | 193 | 247 | 39.98% | 27.85% | 90.53% |
| 14 | observers-notes-max 1397x742 | nav-alerts-icon | sem texto | 41.096 → 41.096 | 193 | 247 | 39.98% | 27.85% | 90.53% |
| 15 | history-notes-max 1397x742 | nav-alerts-icon | sem texto | 41.096 → 41.096 | 193 | 247 | 39.98% | 27.85% | 90.53% |
| 16 | tasks-six 1397x742 | nav-alerts-icon | sem texto | 41.096 → 41.096 | 193 | 247 | 39.98% | 27.85% | 90.53% |
| 17 | observers-one-off 1397x742 | nav-alerts-icon | sem texto | 41.096 → 41.096 | 193 | 247 | 39.98% | 27.85% | 90.53% |
| 18 | notes-partial 1397x742 | nav-alerts-icon | sem texto | 41.096 → 41.096 | 193 | 247 | 39.98% | 27.85% | 90.53% |
| 19 | tasks-notes-max 1397x742 | nav-record-icon | sem texto | 30.594 → 30.594 | 141 | 198 | 38.52% | 21.48% | 97.64% |
| 20 | observers-notes-max 1397x742 | nav-record-icon | sem texto | 30.594 → 30.594 | 141 | 198 | 38.52% | 21.48% | 97.64% |
| 21 | history-notes-max 1397x742 | nav-record-icon | sem texto | 30.594 → 30.594 | 141 | 198 | 38.52% | 21.48% | 97.64% |
| 22 | tasks-six 1397x742 | nav-record-icon | sem texto | 30.594 → 30.594 | 141 | 198 | 38.52% | 21.48% | 97.64% |
| 23 | observers-one-off 1397x742 | nav-record-icon | sem texto | 30.594 → 30.594 | 141 | 198 | 38.52% | 21.48% | 97.64% |
| 24 | notes-partial 1397x742 | nav-record-icon | sem texto | 30.594 → 30.594 | 141 | 198 | 38.52% | 21.48% | 97.64% |
| 25 | tasks-notes-max 1920x1080 | nav-record-icon | sem texto | 42.124 → 23.588 | 106 | 164 | 33.98% | 17.08% | 95.21% |

### Distribuições (regiões sem sobreposição)

| Tamanho | Tipo | Regiões | Mín. antes → depois | Mediana | p95 | Máx. |
|---|---|---:|---:|---:|---:|---:|
| 1397x742 | sem texto | 276 | 0.012 → 0.012 | 3.728 → 3.605 | 41.096 → 30.594 | 73.160 → 41.307 |
| 1397x742 | com texto | 166 | 2.000 → 1.711 | 6.200 → 5.817 | 24.568 → 16.744 | 40.596 → 22.120 |
| 1920x1080 | sem texto | 276 | 0.083 → 0.083 | 3.321 → 3.177 | 42.124 → 21.135 | 74.041 → 43.029 |
| 1920x1080 | com texto | 166 | 1.288 → 1.288 | 5.498 → 4.268 | 28.250 → 16.378 | 35.051 → 17.207 |

### Total por quadro

| Estado/tamanho | Erro médio/canal antes | depois | p95 antes | depois | Pixels >16 antes | depois | Pixels >48 antes | depois | Diferença estrita antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 3.314 | 2.587 | 14 | 12 | 4.33% | 3.69% | 1.71% | 1.13% | 34.82% | 34.58% |
| tasks-notes-max 1920x1080 | 3.310 | 2.519 | 10 | 9 | 3.20% | 2.53% | 1.46% | 0.85% | 59.82% | 59.54% |
| observers-notes-max 1397x742 | 3.108 | 2.381 | 12 | 11 | 3.99% | 3.43% | 1.57% | 1.01% | 33.50% | 33.30% |
| observers-notes-max 1920x1080 | 3.140 | 2.405 | 10 | 9 | 2.93% | 2.36% | 1.32% | 0.78% | 58.86% | 58.65% |
| history-notes-max 1397x742 | 3.347 | 2.475 | 14 | 12 | 4.35% | 3.62% | 1.73% | 1.05% | 33.44% | 33.17% |
| history-notes-max 1920x1080 | 3.406 | 2.472 | 10 | 9 | 3.30% | 2.55% | 1.55% | 0.86% | 58.55% | 58.24% |
| tasks-six 1397x742 | 3.224 | 2.442 | 13 | 11 | 4.20% | 3.44% | 1.61% | 0.96% | 33.91% | 33.61% |
| tasks-six 1920x1080 | 3.286 | 2.440 | 10 | 9 | 3.16% | 2.38% | 1.43% | 0.76% | 58.24% | 57.89% |
| observers-one-off 1397x742 | 3.048 | 2.321 | 12 | 11 | 3.91% | 3.35% | 1.51% | 0.95% | 33.42% | 33.22% |
| observers-one-off 1920x1080 | 3.119 | 2.384 | 9 | 9 | 2.85% | 2.28% | 1.31% | 0.77% | 58.81% | 58.59% |
| notes-partial 1397x742 | 3.199 | 2.556 | 13 | 11 | 4.14% | 3.56% | 1.61% | 1.10% | 35.10% | 34.90% |
| notes-partial 1920x1080 | 3.248 | 2.556 | 10 | 9 | 3.04% | 2.44% | 1.41% | 0.88% | 60.17% | 59.94% |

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

<details><summary>Tabela completa das 312 caixas</summary>

| Estado/tamanho | Texto | Java L/R/T/B | Web antes L/R/T/B | Web depois L/R/T/B | Erro antes L/R/T/B | Erro depois L/R/T/B | Altura Java/antes/depois |
|---|---|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| tasks-notes-max 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 205/266/292/316 | 1/1/0/0 | 1/1/0/0 | 25/25/25 |
| tasks-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/280/376/399 | 0/1/0/0 | 0/1/0/0 | 24/24/24 |
| tasks-notes-max 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 197/289/461/482 | 1/0/1/1 | 1/0/1/1 | 22/22/22 |
| tasks-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/120/135 | 393/661/123/138 | 0/0/2/2 | 0/0/1/1 | 16/16/16 |
| tasks-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| tasks-notes-max 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| tasks-notes-max 1397x742 | task-page | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| tasks-notes-max 1397x742 | task-1 | 401/767/245/291 | 401/767/245/291 | 401/767/245/291 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-notes-max 1397x742 | task-2 | 398/770/303/346 | 398/770/303/347 | 398/770/303/347 | 0/0/0/1 | 0/0/0/1 | 44/45/45 |
| tasks-notes-max 1397x742 | task-3 | 405/619/374/390 | 406/619/374/390 | 406/619/374/390 | 1/0/0/0 | 1/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | task-4 | 404/658/432/453 | 404/658/432/453 | 404/658/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| tasks-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| tasks-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1077/1153/269/286 | 1/1/1/0 | 1/1/1/0 | 17/18/18 |
| tasks-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1193/297/314 | 0/1/0/0 | 0/1/0/0 | 18/18/18 |
| tasks-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| tasks-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/416/430 | 926/1040/419/433 | 0/0/2/2 | 0/0/1/1 | 15/15/15 |
| tasks-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/469 | 923/1044/456/471 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| tasks-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/494/508 | 0/0/1/1 | 0/0/0/0 | 15/15/15 |
| tasks-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/535/552 | 1098/1239/535/552 | 0/0/1/1 | 0/0/1/1 | 18/18/18 |
| tasks-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| tasks-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| tasks-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| tasks-notes-max 1920x1080 | nav-list | 283/366/431/464 | 282/366/431/465 | 283/367/431/465 | 1/0/0/1 | 0/1/0/1 | 34/35/35 |
| tasks-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/579 | 255/386/546/578 | 0/0/0/1 | 0/0/1/0 | 32/33/33 |
| tasks-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/398/663/693 | 270/397/662/692 | 0/1/0/1 | 0/0/1/0 | 30/31/31 |
| tasks-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/193/215 | 540/904/197/219 | 0/0/4/4 | 0/0/0/0 | 23/23/23 |
| tasks-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| tasks-notes-max 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-notes-max 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-notes-max 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-notes-max 1920x1080 | task-2 | 547/1058/449/507 | 547/1058/449/507 | 547/1058/449/507 | 0/0/0/0 | 0/0/0/0 | 59/59/59 |
| tasks-notes-max 1920x1080 | task-3 | 557/851/545/567 | 557/851/545/567 | 557/851/545/567 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-notes-max 1920x1080 | task-4 | 555/898/624/653 | 556/898/624/653 | 556/898/624/653 | 1/0/0/0 | 1/0/0/0 | 30/30/30 |
| tasks-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/787 | 0/0/0/1 | 0/0/0/1 | 24/23/23 |
| tasks-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| tasks-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/601/621 | 1273/1430/605/625 | 0/0/4/4 | 0/0/0/0 | 21/21/21 |
| tasks-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/655/675 | 1269/1434/657/677 | 0/0/2/2 | 0/0/0/0 | 21/21/21 |
| tasks-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/708/727 | 1268/1435/709/729 | 0/0/1/1 | 0/0/0/1 | 20/20/21 |
| tasks-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| tasks-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/808/827 | 1505/1706/808/827 | 0/0/1/1 | 0/0/1/1 | 20/20/20 |
| tasks-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| observers-notes-max 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 205/266/292/316 | 1/1/0/0 | 1/1/0/0 | 25/25/25 |
| observers-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/280/376/399 | 0/1/0/0 | 0/1/0/0 | 24/24/24 |
| observers-notes-max 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 197/289/461/482 | 1/0/1/1 | 1/0/1/1 | 22/22/22 |
| observers-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/120/135 | 393/661/123/138 | 0/0/2/2 | 0/0/1/1 | 16/16/16 |
| observers-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | main-ribbon | 371/540/181/226 | 371/540/181/226 | 371/540/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-notes-max 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/290/305 | 437/525/290/305 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | observer-description-1 | 437/594/315/326 | 437/594/315/325 | 437/594/315/325 | 0/0/0/1 | 0/0/0/1 | 12/11/11 |
| observers-notes-max 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/398/413 | 437/528/398/413 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-notes-max 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/506/525 | 437/546/506/525 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1397x742 | observer-description-3 | 437/652/531/542 | 437/652/531/541 | 437/652/531/541 | 0/0/0/1 | 0/0/0/1 | 12/11/11 |
| observers-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| observers-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1077/1153/269/286 | 1/1/1/0 | 1/1/1/0 | 17/18/18 |
| observers-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1193/297/314 | 0/1/0/0 | 0/1/0/0 | 18/18/18 |
| observers-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| observers-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/416/430 | 926/1040/419/433 | 0/0/2/2 | 0/0/1/1 | 15/15/15 |
| observers-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/469 | 923/1044/456/471 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| observers-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/494/508 | 0/0/1/1 | 0/0/0/0 | 15/15/15 |
| observers-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/535/552 | 1098/1239/535/552 | 0/0/1/1 | 0/0/1/1 | 18/18/18 |
| observers-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| observers-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| observers-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| observers-notes-max 1920x1080 | nav-list | 283/366/431/464 | 282/366/431/465 | 283/367/431/465 | 1/0/0/1 | 0/1/0/1 | 34/35/35 |
| observers-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/579 | 255/386/546/578 | 0/0/0/1 | 0/0/1/0 | 32/33/33 |
| observers-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/398/663/693 | 270/397/662/692 | 0/1/0/1 | 0/0/1/0 | 30/31/31 |
| observers-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/193/215 | 540/904/197/219 | 0/0/4/4 | 0/0/0/0 | 23/23/23 |
| observers-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-notes-max 1920x1080 | main-ribbon | 510/743/279/342 | 510/743/279/342 | 510/743/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-notes-max 1920x1080 | observer-title-1 | 601/721/428/449 | 601/721/428/449 | 601/721/428/449 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-notes-max 1920x1080 | observer-description-1 | 600/817/463/478 | 600/817/463/478 | 600/817/463/478 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/597 | 600/726/576/597 | 0/0/0/1 | 0/0/0/1 | 23/22/22 |
| observers-notes-max 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/622 | 600/860/611/622 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-notes-max 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/726/752 | 600/751/726/752 | 0/0/0/0 | 0/0/0/0 | 27/27/27 |
| observers-notes-max 1920x1080 | observer-description-3 | 600/892/760/775 | 600/892/760/775 | 600/892/760/775 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| observers-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/787 | 0/0/0/1 | 0/0/0/1 | 24/23/23 |
| observers-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| observers-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/601/621 | 1273/1430/605/625 | 0/0/4/4 | 0/0/0/0 | 21/21/21 |
| observers-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/655/675 | 1269/1434/657/677 | 0/0/2/2 | 0/0/0/0 | 21/21/21 |
| observers-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/708/727 | 1268/1435/709/729 | 0/0/1/1 | 0/0/0/1 | 20/20/21 |
| observers-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| observers-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/808/827 | 1505/1706/808/827 | 0/0/1/1 | 0/0/1/1 | 20/20/20 |
| observers-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| history-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| history-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| history-notes-max 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 205/266/292/316 | 1/1/0/0 | 1/1/0/0 | 25/25/25 |
| history-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/280/376/399 | 0/1/0/0 | 0/1/0/0 | 24/24/24 |
| history-notes-max 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 197/289/461/482 | 1/0/1/1 | 1/0/1/1 | 22/22/22 |
| history-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/120/135 | 393/661/123/138 | 0/0/2/2 | 0/0/1/1 | 16/16/16 |
| history-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| history-notes-max 1397x742 | main-ribbon | 378/519/195/226 | 378/519/193/226 | 378/519/195/226 | 0/0/2/0 | 0/0/0/0 | 32/34/32 |
| history-notes-max 1397x742 | history-clear | 717/823/201/237 | 717/823/201/237 | 717/823/201/237 | 0/0/0/0 | 0/0/0/0 | 37/37/37 |
| history-notes-max 1397x742 | history-time-1 | 375/416/262/272 | 375/416/261/272 | 375/416/261/272 | 0/0/1/0 | 0/0/1/0 | 11/12/12 |
| history-notes-max 1397x742 | history-text-1 | 452/750/259/277 | 452/750/259/277 | 452/750/259/277 | 0/0/0/0 | 0/0/0/0 | 19/19/19 |
| history-notes-max 1397x742 | history-time-2 | 372/413/318/329 | 372/413/318/329 | 372/413/318/329 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| history-notes-max 1397x742 | history-text-2 | 446/727/316/329 | 446/727/315/329 | 446/727/315/329 | 0/0/1/0 | 0/0/1/0 | 14/15/15 |
| history-notes-max 1397x742 | history-time-3 | 374/415/378/389 | 374/415/378/389 | 374/415/378/389 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| history-notes-max 1397x742 | history-text-3 | 450/736/376/393 | 450/736/375/393 | 450/736/375/393 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| history-notes-max 1397x742 | history-time-4 | 373/414/436/446 | 373/414/435/446 | 373/414/435/446 | 0/0/1/0 | 0/0/1/0 | 11/12/12 |
| history-notes-max 1397x742 | history-text-4 | 448/700/433/447 | 448/699/433/447 | 448/699/433/447 | 0/1/0/0 | 0/1/0/0 | 15/15/15 |
| history-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| history-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| history-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1077/1153/269/286 | 1/1/1/0 | 1/1/1/0 | 17/18/18 |
| history-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1193/297/314 | 0/1/0/0 | 0/1/0/0 | 18/18/18 |
| history-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| history-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| history-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/416/430 | 926/1040/419/433 | 0/0/2/2 | 0/0/1/1 | 15/15/15 |
| history-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/469 | 923/1044/456/471 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| history-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/494/508 | 0/0/1/1 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/535/552 | 1098/1239/535/552 | 0/0/1/1 | 0/0/1/1 | 18/18/18 |
| history-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| history-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| history-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| history-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| history-notes-max 1920x1080 | nav-list | 283/366/431/464 | 282/366/431/465 | 283/367/431/465 | 1/0/0/1 | 0/1/0/1 | 34/35/35 |
| history-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/579 | 255/386/546/578 | 0/0/0/1 | 0/0/1/0 | 32/33/33 |
| history-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/398/663/693 | 270/397/662/692 | 0/1/0/1 | 0/0/1/0 | 30/31/31 |
| history-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/193/215 | 540/904/197/219 | 0/0/4/4 | 0/0/0/0 | 23/23/23 |
| history-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| history-notes-max 1920x1080 | main-ribbon | 519/713/298/342 | 519/713/295/342 | 519/713/298/342 | 0/0/3/0 | 0/0/0/0 | 45/48/45 |
| history-notes-max 1920x1080 | history-clear | 987/1132/306/357 | 986/1132/306/357 | 986/1132/306/357 | 1/0/0/0 | 1/0/0/0 | 52/52/52 |
| history-notes-max 1920x1080 | history-time-1 | 515/572/390/405 | 515/572/390/405 | 515/572/390/405 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-1 | 621/1028/386/411 | 621/1028/385/411 | 621/1028/385/411 | 0/0/1/0 | 0/0/1/0 | 26/27/27 |
| history-notes-max 1920x1080 | history-time-2 | 511/568/468/482 | 511/568/467/482 | 511/568/467/482 | 0/0/1/0 | 0/0/1/0 | 15/16/16 |
| history-notes-max 1920x1080 | history-text-2 | 613/999/464/483 | 613/999/463/483 | 613/999/463/483 | 0/0/1/0 | 0/0/1/0 | 20/21/21 |
| history-notes-max 1920x1080 | history-time-3 | 514/571/550/565 | 514/571/550/565 | 514/571/550/565 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-3 | 618/1012/546/571 | 618/1012/546/571 | 618/1012/546/571 | 0/0/0/0 | 0/0/0/0 | 26/26/26 |
| history-notes-max 1920x1080 | history-time-4 | 512/569/629/644 | 512/569/629/644 | 512/569/629/644 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-4 | 616/964/625/645 | 616/964/625/644 | 616/964/625/644 | 0/0/0/1 | 0/0/0/1 | 21/20/20 |
| history-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| history-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| history-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/787 | 0/0/0/1 | 0/0/0/1 | 24/23/23 |
| history-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| history-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/601/621 | 1273/1430/605/625 | 0/0/4/4 | 0/0/0/0 | 21/21/21 |
| history-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/655/675 | 1269/1434/657/677 | 0/0/2/2 | 0/0/0/0 | 21/21/21 |
| history-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/708/727 | 1268/1435/709/729 | 0/0/1/1 | 0/0/0/1 | 20/20/21 |
| history-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| history-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/808/827 | 1505/1706/808/827 | 0/0/1/1 | 0/0/1/1 | 20/20/20 |
| history-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| tasks-six 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-six 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| tasks-six 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 205/266/292/316 | 1/1/0/0 | 1/1/0/0 | 25/25/25 |
| tasks-six 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/280/376/399 | 0/1/0/0 | 0/1/0/0 | 24/24/24 |
| tasks-six 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 197/289/461/482 | 1/0/1/1 | 1/0/1/1 | 22/22/22 |
| tasks-six 1397x742 | input-placeholder | 393/661/122/137 | 393/661/120/135 | 393/661/123/138 | 0/0/2/2 | 0/0/1/1 | 16/16/16 |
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
| tasks-six 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| tasks-six 1397x742 | note-1 | 926/1040/418/432 | 926/1040/416/430 | 926/1040/419/433 | 0/0/2/2 | 0/0/1/1 | 15/15/15 |
| tasks-six 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/469 | 923/1044/456/471 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| tasks-six 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/494/508 | 0/0/1/1 | 0/0/0/0 | 15/15/15 |
| tasks-six 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/556 | 1111/1226/536/556 | 0/0/0/1 | 0/0/0/1 | 20/21/21 |
| tasks-six 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-six 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| tasks-six 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| tasks-six 1920x1080 | nav-list | 283/366/431/464 | 282/366/431/465 | 283/367/431/465 | 1/0/0/1 | 0/1/0/1 | 34/35/35 |
| tasks-six 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/579 | 255/386/546/578 | 0/0/0/1 | 0/0/1/0 | 32/33/33 |
| tasks-six 1920x1080 | nav-history | 270/397/663/692 | 270/398/663/693 | 270/397/662/692 | 0/1/0/1 | 0/0/1/0 | 30/31/31 |
| tasks-six 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/193/215 | 540/904/197/219 | 0/0/4/4 | 0/0/0/0 | 23/23/23 |
| tasks-six 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| tasks-six 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-six 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-2 | 554/953/462/491 | 554/953/462/492 | 554/953/462/492 | 0/0/0/1 | 0/0/0/1 | 30/31/31 |
| tasks-six 1920x1080 | task-3 | 550/1055/528/591 | 550/1055/528/591 | 550/1055/528/591 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-4 | 555/912/624/652 | 556/912/624/653 | 556/912/624/653 | 1/0/0/1 | 1/0/0/1 | 29/30/30 |
| tasks-six 1920x1080 | task-5 | 546/1059/699/752 | 546/1059/696/752 | 546/1059/696/752 | 0/0/3/0 | 0/0/3/0 | 54/57/57 |
| tasks-six 1920x1080 | task-6 | 554/854/789/817 | 554/854/789/818 | 554/854/789/818 | 0/0/0/1 | 0/0/0/1 | 29/30/30 |
| tasks-six 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-six 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-six 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/787 | 0/0/0/1 | 0/0/0/1 | 24/23/23 |
| tasks-six 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| tasks-six 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/601/621 | 1273/1430/605/625 | 0/0/4/4 | 0/0/0/0 | 21/21/21 |
| tasks-six 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/655/675 | 1269/1434/657/677 | 0/0/2/2 | 0/0/0/0 | 21/21/21 |
| tasks-six 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/708/727 | 1268/1435/709/729 | 0/0/1/1 | 0/0/0/1 | 20/20/21 |
| tasks-six 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/793 | 1527/1686/766/793 | 0/0/0/1 | 0/0/0/1 | 29/28/28 |
| tasks-six 1920x1080 | achievement-state | 1526/1686/808/830 | 1526/1686/808/830 | 1526/1686/808/830 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-six 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-one-off 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-one-off 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| observers-one-off 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 205/266/292/316 | 1/1/0/0 | 1/1/0/0 | 25/25/25 |
| observers-one-off 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/280/376/399 | 0/1/0/0 | 0/1/0/0 | 24/24/24 |
| observers-one-off 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 197/289/461/482 | 1/0/1/1 | 1/0/1/1 | 22/22/22 |
| observers-one-off 1397x742 | input-placeholder | 393/661/122/137 | 393/661/120/135 | 393/661/123/138 | 0/0/2/2 | 0/0/1/1 | 16/16/16 |
| observers-one-off 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | main-ribbon | 371/540/181/226 | 371/540/181/226 | 371/540/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-one-off 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/290/305 | 437/525/290/305 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | observer-description-1 | 437/594/315/326 | 437/594/315/325 | 437/594/315/325 | 0/0/0/1 | 0/0/0/1 | 12/11/11 |
| observers-one-off 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/398/413 | 437/528/398/413 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-one-off 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/506/525 | 437/546/506/525 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-one-off 1397x742 | observer-description-3 | 437/652/531/542 | 437/652/531/541 | 437/652/531/541 | 0/0/0/1 | 0/0/0/1 | 12/11/11 |
| observers-one-off 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| observers-one-off 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1077/1153/269/286 | 1/1/1/0 | 1/1/1/0 | 17/18/18 |
| observers-one-off 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1193/297/314 | 0/1/0/0 | 0/1/0/0 | 18/18/18 |
| observers-one-off 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| observers-one-off 1397x742 | note-1 | 926/1040/418/432 | 926/1040/416/430 | 926/1040/419/433 | 0/0/2/2 | 0/0/1/1 | 15/15/15 |
| observers-one-off 1397x742 | note-2 | 923/1044/456/470 | 923/1044/455/469 | 923/1044/456/471 | 0/0/1/1 | 0/0/0/1 | 15/15/16 |
| observers-one-off 1397x742 | note-3 | 926/1041/494/508 | 926/1041/493/507 | 926/1041/494/508 | 0/0/1/1 | 0/0/0/0 | 15/15/15 |
| observers-one-off 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/556 | 1111/1226/536/556 | 0/0/0/1 | 0/0/0/1 | 20/21/21 |
| observers-one-off 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-one-off 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| observers-one-off 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| observers-one-off 1920x1080 | nav-list | 283/366/431/464 | 282/366/431/465 | 283/367/431/465 | 1/0/0/1 | 0/1/0/1 | 34/35/35 |
| observers-one-off 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/579 | 255/386/546/578 | 0/0/0/1 | 0/0/1/0 | 32/33/33 |
| observers-one-off 1920x1080 | nav-history | 270/397/663/692 | 270/398/663/693 | 270/397/662/692 | 0/1/0/1 | 0/0/1/0 | 30/31/31 |
| observers-one-off 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/193/215 | 540/904/197/219 | 0/0/4/4 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-one-off 1920x1080 | main-ribbon | 510/743/279/342 | 510/743/279/342 | 510/743/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-one-off 1920x1080 | observer-title-1 | 601/721/428/449 | 601/721/428/449 | 601/721/428/449 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-one-off 1920x1080 | observer-description-1 | 600/817/463/478 | 600/817/463/478 | 600/817/463/478 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/597 | 600/726/576/597 | 0/0/0/1 | 0/0/0/1 | 23/22/22 |
| observers-one-off 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/622 | 600/860/611/622 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-one-off 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/726/752 | 600/751/726/752 | 0/0/0/0 | 0/0/0/0 | 27/27/27 |
| observers-one-off 1920x1080 | observer-description-3 | 600/892/760/775 | 600/892/760/775 | 600/892/760/775 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| observers-one-off 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-one-off 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/787 | 0/0/0/1 | 0/0/0/1 | 24/23/23 |
| observers-one-off 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| observers-one-off 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/601/621 | 1273/1430/605/625 | 0/0/4/4 | 0/0/0/0 | 21/21/21 |
| observers-one-off 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/655/675 | 1269/1434/657/677 | 0/0/2/2 | 0/0/0/0 | 21/21/21 |
| observers-one-off 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/708/727 | 1268/1435/709/729 | 0/0/1/1 | 0/0/0/1 | 20/20/21 |
| observers-one-off 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/793 | 1527/1686/766/793 | 0/0/0/1 | 0/0/0/1 | 29/28/28 |
| observers-one-off 1920x1080 | achievement-state | 1526/1686/808/830 | 1526/1686/808/830 | 1526/1686/808/830 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| notes-partial 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| notes-partial 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| notes-partial 1397x742 | nav-list | 206/267/292/316 | 205/266/292/316 | 205/266/292/316 | 1/1/0/0 | 1/1/0/0 | 25/25/25 |
| notes-partial 1397x742 | nav-observers | 186/281/376/399 | 186/280/376/399 | 186/280/376/399 | 0/1/0/0 | 0/1/0/0 | 24/24/24 |
| notes-partial 1397x742 | nav-history | 196/289/460/481 | 197/289/461/482 | 197/289/461/482 | 1/0/1/1 | 1/0/1/1 | 22/22/22 |
| notes-partial 1397x742 | input-placeholder | 393/661/122/137 | 393/661/120/135 | 393/661/123/138 | 0/0/2/2 | 0/0/1/1 | 16/16/16 |
| notes-partial 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| notes-partial 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| notes-partial 1397x742 | task-page | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| notes-partial 1397x742 | task-1 | 401/767/245/291 | 401/767/245/291 | 401/767/245/291 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| notes-partial 1397x742 | task-2 | 398/770/303/346 | 398/770/303/347 | 398/770/303/347 | 0/0/0/1 | 0/0/0/1 | 44/45/45 |
| notes-partial 1397x742 | task-3 | 405/619/374/390 | 406/619/374/390 | 406/619/374/390 | 1/0/0/0 | 1/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | task-4 | 404/658/432/453 | 404/658/432/453 | 404/658/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| notes-partial 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| notes-partial 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| notes-partial 1397x742 | summary-tasks | 1078/1154/270/286 | 1077/1153/269/286 | 1077/1153/269/286 | 1/1/1/0 | 1/1/1/0 | 17/18/18 |
| notes-partial 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1193/297/314 | 1078/1193/297/314 | 0/1/0/0 | 0/1/0/0 | 18/18/18 |
| notes-partial 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | notes-count | 939/1035/566/578 | 939/1035/566/578 | 939/1035/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| notes-partial 1397x742 | note-1 | 926/1040/418/432 | 926/1040/416/430 | 926/1040/419/433 | 0/0/2/2 | 0/0/1/1 | 15/15/15 |
| notes-partial 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/556 | 1111/1226/536/556 | 0/0/0/1 | 0/0/0/1 | 20/21/21 |
| notes-partial 1397x742 | achievement-state | 1115/1221/566/580 | 1115/1221/566/580 | 1115/1221/566/580 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| notes-partial 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| notes-partial 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| notes-partial 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| notes-partial 1920x1080 | nav-list | 283/366/431/464 | 282/366/431/465 | 283/367/431/465 | 1/0/0/1 | 0/1/0/1 | 34/35/35 |
| notes-partial 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/579 | 255/386/546/578 | 0/0/0/1 | 0/0/1/0 | 32/33/33 |
| notes-partial 1920x1080 | nav-history | 270/397/663/692 | 270/398/663/693 | 270/397/662/692 | 0/1/0/1 | 0/0/1/0 | 30/31/31 |
| notes-partial 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/193/215 | 540/904/197/219 | 0/0/4/4 | 0/0/0/0 | 23/23/23 |
| notes-partial 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| notes-partial 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| notes-partial 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| notes-partial 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| notes-partial 1920x1080 | task-2 | 547/1058/449/507 | 547/1058/449/507 | 547/1058/449/507 | 0/0/0/0 | 0/0/0/0 | 59/59/59 |
| notes-partial 1920x1080 | task-3 | 557/851/545/567 | 557/851/545/567 | 557/851/545/567 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| notes-partial 1920x1080 | task-4 | 555/898/624/653 | 556/898/624/653 | 556/898/624/653 | 1/0/0/0 | 1/0/0/0 | 30/30/30 |
| notes-partial 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| notes-partial 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| notes-partial 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/787 | 1261/1430/765/787 | 0/0/0/1 | 0/0/0/1 | 24/23/23 |
| notes-partial 1920x1080 | notes-count | 1289/1423/808/825 | 1289/1424/807/825 | 1289/1424/807/825 | 0/1/1/0 | 0/1/1/0 | 18/19/19 |
| notes-partial 1920x1080 | note-1 | 1267/1436/605/625 | 1267/1436/601/621 | 1267/1436/605/626 | 0/0/4/4 | 0/0/0/1 | 21/21/22 |
| notes-partial 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/793 | 1527/1686/766/793 | 0/0/0/1 | 0/0/0/1 | 29/28/28 |
| notes-partial 1920x1080 | achievement-state | 1533/1678/808/827 | 1533/1678/808/827 | 1533/1678/808/827 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| notes-partial 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |

</details>

## Divergências que restam (fora desta lista)

- `ProceduralArt.pencil` no campo de texto: a web desenha um traço simples (`input-pencil`, pior região do ranking).
- Ícones e rótulos dos botões de navegação: o erro restante está no redimensionamento dos sprites (bicúbico do Java × filtro do
  Canvas) e na rasterização do texto (ver recortes `worst-*`).
- Baseline inteira no Canvas × fracionária no Java (item 2).

Dados completos: [measurements.json](measurements.json).
