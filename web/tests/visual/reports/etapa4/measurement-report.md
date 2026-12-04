# Medição visual da Etapa 4 — rodada 5: texto com Path2D, botão “+” e cantos dos painéis

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é o commit df78f5e
([pre-path2d/](pre-path2d/measurements.json)). “Depois” é a árvore atual: o que mudou desde os números aceitos em
2f24de8, e por quê, está em [regeneracao.md](regeneracao.md).

- SO: Windows_NT 10.0.22631 x64; Chromium 159.0.8154.6; DPR 1; 1397×742 e 1920×1080.

## Item 1 — texto com Path2D

Contornos lidos do OTF em tempo de build (`scripts/glyph-outlines.ts`, plugin do Vite; nada gravado, nenhuma dependência nova).
Os 502 caracteres do cmap coincidem comando a comando com `GlyphVector.getOutline` do Java (hashes em
`tests/fixtures/java/glyph-outlines.json`); os outros 17 que o Java diz exibir são caracteres de controle sem tinta.

### Fidelidade

Média das 332 regiões com texto (doze quadros): 16× **1.340**, Path2D **5.046**;
126 regiões pioram mais de 0,5 nível e 16 melhoram.

| Tamanho | Rótulo (tasks-notes-max) | Erro 16× | Erro Path2D |
|---|---|---:|---:|
| 1397x742 | nav-list-label | 1.38 | 2.55 |
| 1397x742 | nav-alerts-label | 1.40 | 2.51 |
| 1397x742 | nav-record-label | 1.82 | 3.54 |
| 1920x1080 | nav-list-label | 0.97 | 1.75 |
| 1920x1080 | nav-alerts-label | 0.90 | 2.01 |
| 1920x1080 | nav-record-label | 1.45 | 3.11 |

Causa procurada (variantes em tasks-notes-max, [registro](experiment-path2d-fidelity.json)):

| Variante | 1397×742 | 1920×1080 |
|---|---|---:|
| 16× (antes) | 1.753 | 1.152 |
| Path2D direto (adotado) | 2.206 | 1.553 |
| canvas em software (willReadFrequently) | 2.206 | 1.553 |
| contorno 3% mais fino | 2.269 | 1.685 |
| contorno 3% mais grosso | 2.298 | 1.607 |
| deslocado −1/16 px em y | 2.377 | 1.646 |
| deslocado +1/16 px em y | 2.352 | 1.688 |
| deslocado −1/16 px em x | 2.752 | 1.951 |
| deslocado +1/16 px em x | 2.542 | 1.799 |
| Path2D numa camada 2×, reduzida | 1.730 | 1.178 |
| camada 4× | 1.684 | 1.114 |
| camada 8× | 1.677 | 1.112 |

- **Ordem** (um traço, depois um preenchimento da forma única), **regra de preenchimento** (não zero), **contornos** (idênticos ao
  Java, inclusive o fechamento) já são os do Java; **espessura** ±3% e **posição** ±1/16 px só pioram.
- Rasterizar o mesmo Path2D numa camada 2× ou mais, reduzida, devolve o erro ao nível do 16×. A diferença está, portanto, no
  antialiasing de caminhos do Chromium a 1× (o mesmo com o canvas em software), não numa das causas simples. **Não corrigido:
  refinamento futuro** (candidato: camada 2× só do texto; custo não medido).

## Desempenho: antes (16×) e depois (Path2D)

Chromium 159.0.8154.6 headless, Intel(R) Core(TM) i5-9400F CPU @ 2.90GHz (6 threads), servidor Vite de desenvolvimento, estado tasks-notes-max.
CPU 4× via CDP. “Antes” é o df78f5e medido de novo na mesma sessão ([antes](performance-16x-same-session.json), [depois](performance-path2d.json));
os tempos variam bastante entre execuções (a última coluna mostra a medição anterior do mesmo código antigo).

| Cenário | Fria, tamanho novo, mediana/máx. (ms): antes | depois | Primeira pintura (ms): antes | depois | Repintura (ms): antes | depois | Fria antes, medição anterior (mediana/máx.) |
|---|---|---:|---:|---:|---:|---:|---:|
| DPR 1, CPU 1× | 395/464 | 74/190 | 535 | 267 | 43 | 21 | 287/512 |
| DPR 1, CPU 4× | 2150/2280 | 775/1200 | 3342 | 1728 | 100 | 166 | 2089/2571 |
| DPR 2, CPU 1× | 1005/1309 | 190/297 | 945 | 387 | 71 | 56 | 1063/1238 |
| DPR 2, CPU 4× | 5063/9155 | 1226/1839 | 7773 | 2213 | 363 | 509 | 9490/11312 |

A repintura no mesmo tamanho não tem mais camadas prontas: o texto é traçado de novo a cada pintura.

| Cenário | Canvas temporários por pintura fria, máx. (MB): antes | depois | Camadas de texto em cache após 6 tamanhos (MB): antes | depois | Renderer no início (MB): antes | depois | Renderer após 20 tamanhos a mais (MB): antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| DPR 1, CPU 1× | 358 | 18 | 4.1 | 0.0 | 267 | 187 | 709 | 691 |
| DPR 1, CPU 4× | 358 | 18 | 4.1 | 0.0 | 414 | 190 | — | — |
| DPR 2, CPU 1× | 1354 | 51 | 15.7 | 0.0 | 459 | 275 | 1728 | 1446 |
| DPR 2, CPU 4× | 1354 | 51 | 15.7 | 0.0 | 444 | 289 | — | — |

### Redimensionamento contínuo (60 tamanhos, um a cada 50 ms)

| Cenário | Pinturas em 60 pedidos: antes | depois | Intervalo entre quadros, mediana/máx. (ms): antes | depois | Tarefa longa máx. (ms): antes | depois | Quadros no meio de uma pintura: antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| DPR 1, CPU 1× | 13 | 35 | 312/517 | 113/272 | 508 | 172 | 0 | 0 |
| DPR 1, CPU 4× | 4 | 7 | 1828/2397 | 862/1030 | 2354 | 1045 | 0 | 0 |
| DPR 2, CPU 1× | 6 | 18 | 1098/1240 | 236/503 | 1269 | 410 | 0 | 0 |
| DPR 2, CPU 4× | 3 | 8 | 4307/7015 | 750/1575 | 6965 | 1303 | 0 | 0 |

O que se vê, antes e depois: nenhum quadro em branco ou pela metade; a tela fica parada durante cada pintura e salta para o
tamanho novo. Depois da troca os saltos são mais frequentes, mas com CPU 4× continuam perceptíveis (cerca de um por segundo).
Medido em headless; o comportamento do compositor numa janela real não foi verificado.

## Item 2 — botão “+” e cantos dos painéis

| Item | Elemento | Tamanho | Estados | Antes | Depois | Origem no Java |
|---|---|---:|---:|---:|---:|---:|
| 2 | Botão “+” dos bilhetes | 1397x742 | 1 | 89.81 | 2.76 | MainScene.littleNotes/noteAddRect: elipse 28, #F16A9D, borda #A92462 1,6, cruz branca ±6, traço 3 |
| 2 | Botão “+” dos bilhetes | 1920x1080 | 1 | 91.56 | 1.47 | MainScene.littleNotes/noteAddRect: elipse 28, #F16A9D, borda #A92462 1,6, cruz branca ±6, traço 3 |
| 2 | Painel central (cantos) | 1397x742 | 6 | 2.22 | 1.13 | ProceduralArt.panel: RoundRectangle2D de arco 30 (raio 15), traço 2,6 |
| 2 | Painel central (cantos) | 1920x1080 | 6 | 2.17 | 1.09 | ProceduralArt.panel: RoundRectangle2D de arco 30 (raio 15), traço 2,6 |
| 2 | Painel Resumo (cantos) | 1397x742 | 6 | 2.37 | 0.73 | idem |
| 2 | Painel Resumo (cantos) | 1920x1080 | 6 | 2.43 | 0.89 | idem |

Regiões com texto: média 1.340 → 5.046; sem texto: 3.525 → 3.189.

## Resíduo fora das regiões catalogadas

| Estado/tamanho | Área fora das regiões | Erro médio/canal antes → depois | Parcela do erro do quadro | Pixels >16 | Pixels >48 | Máx. | Agrupamentos |
|---|---|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 32.64% | 0.197 → 0.105 | 2.02% | 1220 | 0 | 27 | 0 |
| tasks-notes-max 1920x1080 | 36.52% | 1.184 → 1.081 | 20.25% | 1256 | 0 | 44 | 0 |
| observers-notes-max 1397x742 | 32.88% | 0.206 → 0.186 | 2.90% | 1483 | 208 | 239 | 2 |
| observers-notes-max 1920x1080 | 36.75% | 1.186 → 1.144 | 17.53% | 1738 | 355 | 236 | 2 |
| history-notes-max 1397x742 | 32.88% | 0.200 → 0.104 | 2.06% | 1220 | 0 | 27 | 0 |
| history-notes-max 1920x1080 | 36.75% | 1.184 → 1.078 | 20.91% | 1256 | 0 | 44 | 0 |
| tasks-six 1397x742 | 32.64% | 0.197 → 0.105 | 2.01% | 1220 | 0 | 27 | 0 |
| tasks-six 1920x1080 | 36.52% | 1.184 → 1.081 | 20.61% | 1256 | 0 | 44 | 0 |
| observers-one-off 1397x742 | 32.88% | 0.206 → 0.186 | 2.90% | 1483 | 208 | 239 | 2 |
| observers-one-off 1920x1080 | 36.75% | 1.186 → 1.144 | 17.68% | 1738 | 355 | 236 | 2 |
| notes-partial 1397x742 | 32.64% | 0.197 → 0.105 | 2.03% | 1220 | 0 | 27 | 0 |
| notes-partial 1920x1080 | 36.52% | 1.184 → 1.081 | 20.53% | 1256 | 0 | 44 | 0 |

Agrupamentos: pixels com |Δ| > 48 (a faixa “>48” já relatada), ligados a até 2 px. Recortes 3× (Java | Web | diff) dos maiores:

- [residual-fora-01-3x.png](residual-fora-01-3x.png) — observers-notes-max 1920x1080, 270 px
- [residual-fora-02-3x.png](residual-fora-02-3x.png) — observers-notes-max 1397x742, 166 px
- [residual-fora-03-3x.png](residual-fora-03-3x.png) — observers-notes-max 1920x1080, 85 px
- [residual-fora-04-3x.png](residual-fora-04-3x.png) — observers-notes-max 1397x742, 42 px
- [residual-base-01-3x.png](residual-base-01-3x.png) — observers-notes-max 1920x1080 · main-panel, 1250 px
- [residual-base-02-3x.png](residual-base-02-3x.png) — observers-notes-max 1397x742 · main-panel, 631 px
- [residual-base-03-3x.png](residual-base-03-3x.png) — observers-notes-max 1920x1080 · main-panel, 225 px
- [residual-base-04-3x.png](residual-base-04-3x.png) — observers-notes-max 1397x742 · main-panel, 98 px
- [residual-base-05-3x.png](residual-base-05-3x.png) — observers-notes-max 1920x1080 · main-panel, 55 px
- [residual-base-06-3x.png](residual-base-06-3x.png) — observers-notes-max 1397x742 · main-panel, 16 px
- [residual-base-07-3x.png](residual-base-07-3x.png) — tasks-notes-max 1397x742 · input-field-sprite, 1 px
- [residual-base-08-3x.png](residual-base-08-3x.png) — tasks-notes-max 1397x742 · footer-pill, 1 px

### Divergências registradas na rodada 5 (as três foram corrigidas na Etapa 5)

- “espaço livre” (já existia antes desta rodada; erro ~4,4–4,7 na região, máx. 149): do “p” em diante o texto fica 1 px fora. O Java dá avanço 11 ao “s” em 21,6 pt (linear 10,4976); a web arredonda para 10. Causa provável, não verificada na sonda completa: o Java quantiza o avanço em 26.6 (10,5) antes de arredondar ao pixel.
- Cartões dos bilhetes: o Java usa arco 7 (raio 3,5); a web passa 7 como raio.
- Bilhete vazio “Deixe um bilhete”: no Java, centrado na área, arco 8 (raio 4) e borda tracejada 4/4; na web, x deslocado, raio 8 e borda contínua. Não aparece nos doze quadros.

Fora das regiões:

<details><summary>tasks-notes-max 1397x742: 0 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|

</details>
<details><summary>tasks-notes-max 1920x1080: 0 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|

</details>
<details><summary>observers-notes-max 1397x742: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 545,180 | 23×10 | 166 | 119.1 | 239 | — |
| 346,181 | 6×9 | 42 | 144.5 | 234 | — |

</details>
<details><summary>observers-notes-max 1920x1080: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 748,278 | 32×13 | 270 | 124.4 | 233 | — |
| 475,279 | 10×12 | 85 | 141.0 | 236 | — |

</details>
<details><summary>history-notes-max 1397x742: 0 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|

</details>
<details><summary>history-notes-max 1920x1080: 0 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|

</details>
<details><summary>tasks-six 1397x742: 0 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|

</details>
<details><summary>tasks-six 1920x1080: 0 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|

</details>
<details><summary>observers-one-off 1397x742: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 545,180 | 23×10 | 166 | 119.1 | 239 | — |
| 346,181 | 6×9 | 42 | 144.5 | 234 | — |

</details>
<details><summary>observers-one-off 1920x1080: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 748,278 | 32×13 | 270 | 124.4 | 233 | — |
| 475,279 | 10×12 | 85 | 141.0 | 236 | — |

</details>
<details><summary>notes-partial 1397x742: 0 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|

</details>
<details><summary>notes-partial 1920x1080: 0 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|

</details>

Dentro das regiões de fundo (painéis, pílulas, área dos bilhetes), onde um elemento sem região própria se esconde:

<details><summary>tasks-notes-max 1397x742: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>tasks-notes-max 1920x1080: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |
| 1203,859 | 1×1 | 1 | 50.0 | 50 | summary-panel |

</details>
<details><summary>observers-notes-max 1397x742: 5 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 545,190 | 24×37 | 631 | 125.4 | 252 | main-panel |
| 344,208 | 8×19 | 98 | 152.5 | 251 | main-panel |
| 348,190 | 4×7 | 16 | 159.2 | 246 | main-panel |
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>observers-notes-max 1920x1080: 5 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 748,291 | 33×52 | 1250 | 125.4 | 250 | main-panel |
| 473,315 | 12×28 | 225 | 150.0 | 251 | main-panel |
| 478,291 | 7×13 | 55 | 159.2 | 251 | main-panel |
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |
| 1203,859 | 1×1 | 1 | 50.0 | 50 | summary-panel |

</details>
<details><summary>history-notes-max 1397x742: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>history-notes-max 1920x1080: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |
| 1203,859 | 1×1 | 1 | 50.0 | 50 | summary-panel |

</details>
<details><summary>tasks-six 1397x742: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>tasks-six 1920x1080: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |
| 1203,859 | 1×1 | 1 | 50.0 | 50 | summary-panel |

</details>
<details><summary>observers-one-off 1397x742: 5 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 545,190 | 24×37 | 631 | 125.4 | 252 | main-panel |
| 344,208 | 8×19 | 98 | 152.5 | 251 | main-panel |
| 348,190 | 4×7 | 16 | 159.2 | 246 | main-panel |
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>observers-one-off 1920x1080: 5 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 748,291 | 33×52 | 1250 | 125.4 | 250 | main-panel |
| 473,315 | 12×28 | 225 | 150.0 | 251 | main-panel |
| 478,291 | 7×13 | 55 | 159.2 | 251 | main-panel |
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |
| 1203,859 | 1×1 | 1 | 50.0 | 50 | summary-panel |

</details>
<details><summary>notes-partial 1397x742: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>notes-partial 1920x1080: 2 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |
| 1203,859 | 1×1 | 1 | 50.0 | 50 | summary-panel |

</details>

Regiões sem texto que pioraram mais de 0,3 nível: observers-notes-max 1397x742 main-ribbon-sprite, observers-notes-max 1920x1080 main-ribbon-sprite, observers-one-off 1397x742 main-ribbon-sprite, observers-one-off 1920x1080 main-ribbon-sprite.

## Compostos em tamanho real (Java | Web | diff)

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
| left | 0.02 | 0 | 1 | 0.02 | 0 | 1 |
| right | 0.00 | 0 | 1 | 0.04 | 0 | 1 |
| top | 0.03 | 0 | 3 | 0.06 | 1 | 3 |
| bottom | 0.03 | 0 | 1 | 0.06 | 1 | 1 |
| width | 0.03 | 0 | 1 | 0.07 | 1 | 1 |
| height | 0.06 | 1 | 3 | 0.12 | 1 | 3 |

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
| tasks-notes-max 1397x742 | 1.703 | 66.40% | 21.53% | 12.07% | 1.488 | 12.64% |
| tasks-notes-max 1920x1080 | 1.950 | 41.16% | 42.90% | 15.94% | 1.521 | 22.00% |
| observers-notes-max 1397x742 | 2.115 | 67.38% | 21.55% | 11.07% | 1.900 | 10.19% |
| observers-notes-max 1920x1080 | 2.398 | 41.71% | 42.42% | 15.87% | 1.974 | 17.69% |
| history-notes-max 1397x742 | 1.668 | 67.84% | 21.37% | 10.79% | 1.454 | 12.81% |
| history-notes-max 1920x1080 | 1.895 | 42.50% | 42.65% | 14.85% | 1.469 | 22.50% |
| tasks-six 1397x742 | 1.709 | 67.40% | 20.35% | 12.25% | 1.505 | 11.91% |
| tasks-six 1920x1080 | 1.916 | 42.84% | 40.82% | 16.34% | 1.507 | 21.31% |
| observers-one-off 1397x742 | 2.116 | 67.44% | 21.46% | 11.10% | 1.901 | 10.14% |
| observers-one-off 1920x1080 | 2.377 | 41.76% | 42.36% | 15.87% | 1.953 | 17.82% |
| notes-partial 1397x742 | 1.694 | 66.06% | 22.10% | 11.84% | 1.473 | 13.04% |
| notes-partial 1920x1080 | 1.922 | 40.77% | 43.47% | 15.76% | 1.488 | 22.61% |

Moldura (`frame-top-strip`, tasks-six 1397×742):

| Classe (alfa da moldura) | Pixels | Java ≠ Web | Máx. Δ | Java = composição pré-multiplicada | Web = composição pré-multiplicada | Web = composição direta |
|---|---|---:|---:|---:|---:|---:|
| opaque | 79886 | 0 | 0 | 79886/79886 | 79886/79886 | 79886/79886 |
| transparent | 42948 | 0 | 0 | 42948/42948 | 42948/42948 | 42948/42948 |
| partial | 2896 | 1524 | 1 | 2896/2896 | 1372/2896 | 1487/2896 |

## 25 regiões piores por erro médio/canal (depois)

| # | Estado/tamanho | Região | Tipo | Erro médio/canal (antes → depois) | p95 | Máx. | Pixels >16 | Pixels >48 | Diferença estrita |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | tasks-notes-max 1397x742 | logo-line-observer | com texto | 2.029 → 52.574 | 213 | 213 | 43.60% | 36.43% | 84.47% |
| 2 | observers-notes-max 1397x742 | logo-line-observer | com texto | 2.029 → 52.574 | 213 | 213 | 43.60% | 36.43% | 84.47% |
| 3 | history-notes-max 1397x742 | logo-line-observer | com texto | 2.029 → 52.574 | 213 | 213 | 43.60% | 36.43% | 84.47% |
| 4 | tasks-six 1397x742 | logo-line-observer | com texto | 2.029 → 52.574 | 213 | 213 | 43.60% | 36.43% | 84.47% |
| 5 | observers-one-off 1397x742 | logo-line-observer | com texto | 2.029 → 52.574 | 213 | 213 | 43.60% | 36.43% | 84.47% |
| 6 | notes-partial 1397x742 | logo-line-observer | com texto | 2.029 → 52.574 | 213 | 213 | 43.60% | 36.43% | 84.47% |
| 7 | tasks-notes-max 1920x1080 | logo-line-observer | com texto | 1.006 → 51.218 | 213 | 213 | 39.57% | 34.89% | 73.90% |
| 8 | observers-notes-max 1920x1080 | logo-line-observer | com texto | 1.006 → 51.218 | 213 | 213 | 39.57% | 34.89% | 73.90% |
| 9 | history-notes-max 1920x1080 | logo-line-observer | com texto | 1.006 → 51.218 | 213 | 213 | 39.57% | 34.89% | 73.90% |
| 10 | tasks-six 1920x1080 | logo-line-observer | com texto | 1.006 → 51.218 | 213 | 213 | 39.57% | 34.89% | 73.90% |
| 11 | observers-one-off 1920x1080 | logo-line-observer | com texto | 1.006 → 51.218 | 213 | 213 | 39.57% | 34.89% | 73.90% |
| 12 | notes-partial 1920x1080 | logo-line-observer | com texto | 1.006 → 51.218 | 213 | 213 | 39.57% | 34.89% | 73.90% |
| 13 | observers-notes-max 1920x1080 | main-ribbon-title | com texto | 1.287 → 42.953 | 202 | 203 | 39.28% | 31.90% | 85.85% |
| 14 | observers-one-off 1920x1080 | main-ribbon-title | com texto | 1.287 → 42.953 | 202 | 203 | 39.28% | 31.90% | 85.85% |
| 15 | observers-notes-max 1397x742 | main-ribbon-title | com texto | 2.124 → 42.410 | 202 | 203 | 41.19% | 31.20% | 87.45% |
| 16 | observers-one-off 1397x742 | main-ribbon-title | com texto | 2.124 → 42.410 | 202 | 203 | 41.19% | 31.20% | 87.45% |
| 17 | observers-notes-max 1397x742 | main-ribbon-sprite | sem texto | 3.814 → 36.093 | 129 | 252 | 42.92% | 28.48% | 86.64% |
| 18 | observers-one-off 1397x742 | main-ribbon-sprite | sem texto | 3.814 → 36.093 | 129 | 252 | 42.92% | 28.48% | 86.64% |
| 19 | observers-notes-max 1920x1080 | main-ribbon-sprite | sem texto | 1.664 → 35.945 | 142 | 250 | 37.32% | 28.43% | 93.32% |
| 20 | observers-one-off 1920x1080 | main-ribbon-sprite | sem texto | 1.664 → 35.945 | 142 | 250 | 37.32% | 28.43% | 93.32% |
| 21 | tasks-notes-max 1397x742 | logo-line-notes | com texto | 2.986 → 30.840 | 201 | 213 | 29.20% | 20.30% | 73.77% |
| 22 | observers-notes-max 1397x742 | logo-line-notes | com texto | 2.986 → 30.840 | 201 | 213 | 29.20% | 20.30% | 73.77% |
| 23 | history-notes-max 1397x742 | logo-line-notes | com texto | 2.986 → 30.840 | 201 | 213 | 29.20% | 20.30% | 73.77% |
| 24 | tasks-six 1397x742 | logo-line-notes | com texto | 2.986 → 30.840 | 201 | 213 | 29.20% | 20.30% | 73.77% |
| 25 | observers-one-off 1397x742 | logo-line-notes | com texto | 2.986 → 30.840 | 201 | 213 | 29.20% | 20.30% | 73.77% |

## Distribuições (regiões sem sobreposição)

| Tamanho | Tipo | Regiões | Mín. antes → depois | Mediana | p95 | Máx. |
|---|---|---:|---:|---:|---:|---:|
| 1397x742 | sem texto | 283 | 0.012 → 0.012 | 3.388 → 3.113 | 7.159 → 7.284 | 89.810 → 36.093 |
| 1397x742 | com texto | 166 | 0.333 → 0.712 | 1.264 → 1.769 | 3.350 → 30.840 | 4.995 → 52.574 |
| 1920x1080 | sem texto | 283 | 0.083 → 0.083 | 2.822 → 2.401 | 5.297 → 5.248 | 91.556 → 35.945 |
| 1920x1080 | com texto | 166 | 0.274 → 0.485 | 0.968 → 1.406 | 2.305 → 29.983 | 3.093 → 51.218 |

## Total por quadro

| Estado/tamanho | Erro médio/canal antes | depois | p95 antes | depois | Pixels >16 antes | depois | Pixels >48 antes | depois | Diferença estrita antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 1.531 | 1.703 | 7 | 8 | 1.78% | 2.04% | 0.27% | 0.38% | 33.86% | 33.60% |
| tasks-notes-max 1920x1080 | 1.718 | 1.950 | 7 | 7 | 1.14% | 1.45% | 0.19% | 0.36% | 58.93% | 58.84% |
| observers-notes-max 1397x742 | 1.371 | 2.115 | 6 | 8 | 1.63% | 2.50% | 0.20% | 0.78% | 32.58% | 32.62% |
| observers-notes-max 1920x1080 | 1.684 | 2.398 | 7 | 8 | 1.09% | 1.85% | 0.19% | 0.74% | 58.05% | 58.29% |
| history-notes-max 1397x742 | 1.401 | 1.668 | 7 | 8 | 1.68% | 2.13% | 0.20% | 0.38% | 32.40% | 32.16% |
| history-notes-max 1920x1080 | 1.660 | 1.895 | 7 | 7 | 1.13% | 1.47% | 0.19% | 0.36% | 57.60% | 57.50% |
| tasks-six 1397x742 | 1.452 | 1.709 | 7 | 8 | 1.64% | 2.03% | 0.20% | 0.38% | 32.84% | 32.60% |
| tasks-six 1920x1080 | 1.683 | 1.916 | 7 | 7 | 1.06% | 1.37% | 0.17% | 0.35% | 57.24% | 57.16% |
| observers-one-off 1397x742 | 1.372 | 2.116 | 6 | 8 | 1.63% | 2.50% | 0.20% | 0.78% | 32.52% | 32.56% |
| observers-one-off 1920x1080 | 1.663 | 2.377 | 7 | 8 | 1.03% | 1.79% | 0.18% | 0.73% | 58.00% | 58.24% |
| notes-partial 1397x742 | 1.599 | 1.694 | 7 | 7 | 1.81% | 2.02% | 0.32% | 0.39% | 34.24% | 33.94% |
| notes-partial 1920x1080 | 1.768 | 1.922 | 7 | 7 | 1.11% | 1.37% | 0.22% | 0.35% | 59.35% | 59.23% |

## Coalescência

A contagem é de preenchimentos do quadro inteiro no canvas visível. Desde o redesenho parcial (Etapa 5), pedidos sem
mudança de tamanho nem de estado não repintam nada.

100 eventos de resize em 20 quadros → 0 pinturas; quadro final idêntico byte a byte à captura limpa.

## Recortes por elemento (Java | Web | diff, 3×)

- [diag-ribbon-tarefas-tasks-notes-max-1397x742-3x.png](diag-ribbon-tarefas-tasks-notes-max-1397x742-3x.png)
- [diag-ribbon-tarefas-tasks-notes-max-1920x1080-3x.png](diag-ribbon-tarefas-tasks-notes-max-1920x1080-3x.png)
- [diag-ribbon-observadores-observers-notes-max-1397x742-3x.png](diag-ribbon-observadores-observers-notes-max-1397x742-3x.png)
- [diag-ribbon-observadores-observers-notes-max-1920x1080-3x.png](diag-ribbon-observadores-observers-notes-max-1920x1080-3x.png)
- [diag-ribbon-historico-history-notes-max-1397x742-3x.png](diag-ribbon-historico-history-notes-max-1397x742-3x.png)
- [diag-ribbon-historico-history-notes-max-1920x1080-3x.png](diag-ribbon-historico-history-notes-max-1920x1080-3x.png)
- [diag-ribbon-resumo-tasks-notes-max-1397x742-3x.png](diag-ribbon-resumo-tasks-notes-max-1397x742-3x.png)
- [diag-ribbon-resumo-tasks-notes-max-1920x1080-3x.png](diag-ribbon-resumo-tasks-notes-max-1920x1080-3x.png)
- [diag-barra-progresso-tasks-notes-max-1397x742-3x.png](diag-barra-progresso-tasks-notes-max-1397x742-3x.png)
- [diag-barra-progresso-tasks-notes-max-1920x1080-3x.png](diag-barra-progresso-tasks-notes-max-1920x1080-3x.png)
- [diag-brilho-concluidas-tasks-notes-max-1397x742-3x.png](diag-brilho-concluidas-tasks-notes-max-1397x742-3x.png)
- [diag-brilho-concluidas-tasks-notes-max-1920x1080-3x.png](diag-brilho-concluidas-tasks-notes-max-1920x1080-3x.png)
- [diag-campo-texto-tasks-notes-max-1397x742-3x.png](diag-campo-texto-tasks-notes-max-1397x742-3x.png)
- [diag-campo-texto-tasks-notes-max-1920x1080-3x.png](diag-campo-texto-tasks-notes-max-1920x1080-3x.png)
- [diag-bilhetes-tasks-notes-max-1397x742-3x.png](diag-bilhetes-tasks-notes-max-1397x742-3x.png)
- [diag-bilhetes-tasks-notes-max-1920x1080-3x.png](diag-bilhetes-tasks-notes-max-1920x1080-3x.png)
- [diag-risco-tarefa-tasks-notes-max-1397x742-3x.png](diag-risco-tarefa-tasks-notes-max-1397x742-3x.png)
- [diag-risco-tarefa-tasks-notes-max-1920x1080-3x.png](diag-risco-tarefa-tasks-notes-max-1920x1080-3x.png)
- [diag-rotulo-pagina-tasks-notes-max-1397x742-3x.png](diag-rotulo-pagina-tasks-notes-max-1397x742-3x.png)
- [diag-rotulo-pagina-tasks-notes-max-1920x1080-3x.png](diag-rotulo-pagina-tasks-notes-max-1920x1080-3x.png)
- [diag-pilula-horario-history-notes-max-1397x742-3x.png](diag-pilula-horario-history-notes-max-1397x742-3x.png)
- [diag-pilula-horario-history-notes-max-1920x1080-3x.png](diag-pilula-horario-history-notes-max-1920x1080-3x.png)
- [diag-nav-list-tasks-notes-max-1397x742-3x.png](diag-nav-list-tasks-notes-max-1397x742-3x.png)
- [diag-nav-list-tasks-notes-max-1920x1080-3x.png](diag-nav-list-tasks-notes-max-1920x1080-3x.png)
- [diag-nav-alerts-tasks-notes-max-1397x742-3x.png](diag-nav-alerts-tasks-notes-max-1397x742-3x.png)
- [diag-nav-alerts-tasks-notes-max-1920x1080-3x.png](diag-nav-alerts-tasks-notes-max-1920x1080-3x.png)
- [diag-nav-record-tasks-notes-max-1397x742-3x.png](diag-nav-record-tasks-notes-max-1397x742-3x.png)
- [diag-nav-record-tasks-notes-max-1920x1080-3x.png](diag-nav-record-tasks-notes-max-1920x1080-3x.png)
- [diag-setas-pagina-tasks-notes-max-1397x742-3x.png](diag-setas-pagina-tasks-notes-max-1397x742-3x.png)
- [diag-setas-pagina-tasks-notes-max-1920x1080-3x.png](diag-setas-pagina-tasks-notes-max-1920x1080-3x.png)
- [diag-espaco-livre-tasks-notes-max-1397x742-3x.png](diag-espaco-livre-tasks-notes-max-1397x742-3x.png)
- [diag-espaco-livre-tasks-notes-max-1920x1080-3x.png](diag-espaco-livre-tasks-notes-max-1920x1080-3x.png)
- [diag-tracejado-resumo-tasks-notes-max-1397x742-3x.png](diag-tracejado-resumo-tasks-notes-max-1397x742-3x.png)
- [diag-tracejado-resumo-tasks-notes-max-1920x1080-3x.png](diag-tracejado-resumo-tasks-notes-max-1920x1080-3x.png)

## Dez recortes piores (Java | Web | diff, 3×)

- [worst-01-tasks-notes-max-1397x742-3x.png](worst-01-tasks-notes-max-1397x742-3x.png)
- [worst-02-observers-notes-max-1397x742-3x.png](worst-02-observers-notes-max-1397x742-3x.png)
- [worst-03-history-notes-max-1397x742-3x.png](worst-03-history-notes-max-1397x742-3x.png)
- [worst-04-tasks-six-1397x742-3x.png](worst-04-tasks-six-1397x742-3x.png)
- [worst-05-observers-one-off-1397x742-3x.png](worst-05-observers-one-off-1397x742-3x.png)
- [worst-06-notes-partial-1397x742-3x.png](worst-06-notes-partial-1397x742-3x.png)
- [worst-07-tasks-notes-max-1920x1080-3x.png](worst-07-tasks-notes-max-1920x1080-3x.png)
- [worst-08-observers-notes-max-1920x1080-3x.png](worst-08-observers-notes-max-1920x1080-3x.png)
- [worst-09-history-notes-max-1920x1080-3x.png](worst-09-history-notes-max-1920x1080-3x.png)
- [worst-10-tasks-six-1920x1080-3x.png](worst-10-tasks-six-1920x1080-3x.png)

<details><summary>Tabela completa das 312 caixas</summary>

| Estado/tamanho | Texto | Java L/R/T/B | Web antes L/R/T/B | Web depois L/R/T/B | Erro antes L/R/T/B | Erro depois L/R/T/B | Altura Java/antes/depois |
|---|---|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | logo-observer | 126/297/133/170 | 126/297/133/170 | 126/297/133/170 | 0/0/0/0 | 0/0/0/0 | 38/38/38 |
| tasks-notes-max 1397x742 | logo-notes | 127/292/171/218 | 127/292/171/218 | 127/292/171/218 | 0/0/0/0 | 0/0/0/0 | 48/48/48 |
| tasks-notes-max 1397x742 | nav-list | 206/267/292/316 | 206/267/292/316 | 206/267/292/316 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| tasks-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/281/376/399 | 186/281/376/399 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1397x742 | nav-history | 196/289/460/481 | 196/289/460/481 | 196/289/460/481 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/122/137 | 393/661/122/137 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| tasks-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| tasks-notes-max 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| tasks-notes-max 1397x742 | task-page | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| tasks-notes-max 1397x742 | task-1 | 401/767/245/291 | 401/767/245/291 | 401/767/245/291 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-notes-max 1397x742 | task-2 | 398/770/303/346 | 398/770/303/347 | 398/770/303/347 | 0/0/0/1 | 0/0/0/1 | 44/45/45 |
| tasks-notes-max 1397x742 | task-3 | 405/619/374/390 | 405/619/374/390 | 405/619/374/390 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | task-4 | 404/658/432/453 | 404/658/432/453 | 404/658/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| tasks-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| tasks-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1153/269/286 | 0/0/0/0 | 0/1/1/0 | 17/17/18 |
| tasks-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| tasks-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| tasks-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| tasks-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/536/553 | 1098/1239/536/552 | 0/0/0/0 | 0/0/0/1 | 18/18/17 |
| tasks-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| tasks-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-notes-max 1920x1080 | logo-observer | 173/409/212/264 | 173/409/212/264 | 173/409/212/264 | 0/0/0/0 | 0/0/0/0 | 53/53/53 |
| tasks-notes-max 1920x1080 | logo-notes | 176/402/265/330 | 176/402/265/330 | 176/402/265/330 | 0/0/0/0 | 0/0/0/0 | 66/66/66 |
| tasks-notes-max 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| tasks-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| tasks-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| tasks-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| tasks-notes-max 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-notes-max 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-notes-max 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-notes-max 1920x1080 | task-2 | 547/1058/449/507 | 547/1058/449/507 | 547/1058/449/507 | 0/0/0/0 | 0/0/0/0 | 59/59/59 |
| tasks-notes-max 1920x1080 | task-3 | 557/851/545/567 | 557/851/545/567 | 557/851/545/567 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-notes-max 1920x1080 | task-4 | 555/898/624/653 | 555/898/624/653 | 555/898/624/653 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| tasks-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/424 | 0/0/0/0 | 0/0/0/1 | 24/24/25 |
| tasks-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/808/825 | 0/0/1/0 | 0/0/0/0 | 18/19/18 |
| tasks-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/656/677 | 0/0/0/0 | 0/0/1/0 | 21/21/22 |
| tasks-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| tasks-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| tasks-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/809/828 | 1505/1706/809/828 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| tasks-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-notes-max 1397x742 | logo-observer | 126/297/133/170 | 126/297/133/170 | 126/297/133/170 | 0/0/0/0 | 0/0/0/0 | 38/38/38 |
| observers-notes-max 1397x742 | logo-notes | 127/292/171/218 | 127/292/171/218 | 127/292/171/218 | 0/0/0/0 | 0/0/0/0 | 48/48/48 |
| observers-notes-max 1397x742 | nav-list | 206/267/292/316 | 206/267/292/316 | 206/267/292/316 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| observers-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/281/376/399 | 186/281/376/399 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1397x742 | nav-history | 196/289/460/481 | 196/289/460/481 | 196/289/460/481 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/122/137 | 393/661/122/137 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-notes-max 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/290/305 | 437/525/290/305 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | observer-description-1 | 437/594/315/326 | 437/594/315/326 | 437/594/315/326 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-notes-max 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/398/413 | 437/528/397/413 | 0/0/0/0 | 0/0/1/0 | 16/16/17 |
| observers-notes-max 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-notes-max 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/506/525 | 437/546/506/525 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1397x742 | observer-description-3 | 437/652/531/542 | 437/652/531/542 | 437/652/531/542 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| observers-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1153/269/286 | 0/0/0/0 | 0/1/1/0 | 17/17/18 |
| observers-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| observers-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| observers-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| observers-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/536/553 | 1098/1239/536/552 | 0/0/0/0 | 0/0/0/1 | 18/18/17 |
| observers-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| observers-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-notes-max 1920x1080 | logo-observer | 173/409/212/264 | 173/409/212/264 | 173/409/212/264 | 0/0/0/0 | 0/0/0/0 | 53/53/53 |
| observers-notes-max 1920x1080 | logo-notes | 176/402/265/330 | 176/402/265/330 | 176/402/265/330 | 0/0/0/0 | 0/0/0/0 | 66/66/66 |
| observers-notes-max 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| observers-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| observers-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| observers-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-notes-max 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-notes-max 1920x1080 | observer-title-1 | 601/721/428/449 | 601/721/428/449 | 601/721/428/449 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-notes-max 1920x1080 | observer-description-1 | 600/817/463/478 | 600/817/463/478 | 600/817/463/478 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/598 | 600/726/576/598 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-notes-max 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/622 | 600/860/611/622 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-notes-max 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/726/752 | 600/751/726/752 | 0/0/0/0 | 0/0/0/0 | 27/27/27 |
| observers-notes-max 1920x1080 | observer-description-3 | 600/892/760/775 | 600/892/760/775 | 600/892/760/775 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| observers-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/424 | 0/0/0/0 | 0/0/0/1 | 24/24/25 |
| observers-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/808/825 | 0/0/1/0 | 0/0/0/0 | 18/19/18 |
| observers-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/656/677 | 0/0/0/0 | 0/0/1/0 | 21/21/22 |
| observers-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| observers-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/809/828 | 1505/1706/809/828 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| history-notes-max 1397x742 | logo-observer | 126/297/133/170 | 126/297/133/170 | 126/297/133/170 | 0/0/0/0 | 0/0/0/0 | 38/38/38 |
| history-notes-max 1397x742 | logo-notes | 127/292/171/218 | 127/292/171/218 | 127/292/171/218 | 0/0/0/0 | 0/0/0/0 | 48/48/48 |
| history-notes-max 1397x742 | nav-list | 206/267/292/316 | 206/267/292/316 | 206/267/292/316 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| history-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/281/376/399 | 186/281/376/399 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1397x742 | nav-history | 196/289/460/481 | 196/289/460/481 | 196/289/460/481 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| history-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/122/137 | 393/661/122/137 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| history-notes-max 1397x742 | main-ribbon | 378/519/195/226 | 378/519/195/226 | 378/519/195/226 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| history-notes-max 1397x742 | history-clear | 717/823/201/237 | 717/823/201/237 | 717/823/201/237 | 0/0/0/0 | 0/0/0/0 | 37/37/37 |
| history-notes-max 1397x742 | history-time-1 | 375/416/262/272 | 375/416/262/272 | 375/416/262/272 | 0/0/0/0 | 0/0/0/0 | 11/11/11 |
| history-notes-max 1397x742 | history-text-1 | 452/750/259/277 | 452/750/259/277 | 452/750/259/277 | 0/0/0/0 | 0/0/0/0 | 19/19/19 |
| history-notes-max 1397x742 | history-time-2 | 372/413/318/329 | 372/413/318/329 | 372/413/318/329 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| history-notes-max 1397x742 | history-text-2 | 446/727/316/329 | 446/727/316/329 | 446/727/316/330 | 0/0/0/0 | 0/0/0/1 | 14/14/15 |
| history-notes-max 1397x742 | history-time-3 | 374/415/378/389 | 374/415/378/389 | 374/415/378/389 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| history-notes-max 1397x742 | history-text-3 | 450/736/376/393 | 450/736/376/393 | 450/736/376/393 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| history-notes-max 1397x742 | history-time-4 | 373/414/436/446 | 373/414/436/446 | 373/413/436/446 | 0/0/0/0 | 0/1/0/0 | 11/11/11 |
| history-notes-max 1397x742 | history-text-4 | 448/700/433/447 | 448/700/433/447 | 448/700/433/447 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| history-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| history-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1153/269/286 | 0/0/0/0 | 0/1/1/0 | 17/17/18 |
| history-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| history-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| history-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| history-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| history-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/536/553 | 1098/1239/536/552 | 0/0/0/0 | 0/0/0/1 | 18/18/17 |
| history-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| history-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| history-notes-max 1920x1080 | logo-observer | 173/409/212/264 | 173/409/212/264 | 173/409/212/264 | 0/0/0/0 | 0/0/0/0 | 53/53/53 |
| history-notes-max 1920x1080 | logo-notes | 176/402/265/330 | 176/402/265/330 | 176/402/265/330 | 0/0/0/0 | 0/0/0/0 | 66/66/66 |
| history-notes-max 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| history-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| history-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| history-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| history-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| history-notes-max 1920x1080 | main-ribbon | 519/713/298/342 | 519/713/298/342 | 519/713/298/342 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| history-notes-max 1920x1080 | history-clear | 987/1132/306/357 | 986/1132/306/357 | 986/1132/306/357 | 1/0/0/0 | 1/0/0/0 | 52/52/52 |
| history-notes-max 1920x1080 | history-time-1 | 515/572/390/405 | 515/572/390/405 | 515/572/389/405 | 0/0/0/0 | 0/0/1/0 | 16/16/17 |
| history-notes-max 1920x1080 | history-text-1 | 621/1028/386/411 | 621/1028/386/411 | 621/1028/386/411 | 0/0/0/0 | 0/0/0/0 | 26/26/26 |
| history-notes-max 1920x1080 | history-time-2 | 511/568/468/482 | 511/568/468/482 | 511/568/467/483 | 0/0/0/0 | 0/0/1/1 | 15/15/17 |
| history-notes-max 1920x1080 | history-text-2 | 613/999/464/483 | 613/999/464/483 | 613/999/464/483 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| history-notes-max 1920x1080 | history-time-3 | 514/571/550/565 | 514/571/550/565 | 514/570/550/565 | 0/0/0/0 | 0/1/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-3 | 618/1012/546/571 | 618/1012/546/571 | 618/1012/546/571 | 0/0/0/0 | 0/0/0/0 | 26/26/26 |
| history-notes-max 1920x1080 | history-time-4 | 512/569/629/644 | 512/569/629/644 | 512/569/629/644 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-4 | 616/964/625/645 | 616/964/625/645 | 616/964/625/645 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| history-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| history-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| history-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/424 | 0/0/0/0 | 0/0/0/1 | 24/24/25 |
| history-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/808/825 | 0/0/1/0 | 0/0/0/0 | 18/19/18 |
| history-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| history-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/656/677 | 0/0/0/0 | 0/0/1/0 | 21/21/22 |
| history-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| history-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| history-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/809/828 | 1505/1706/809/828 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| history-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| tasks-six 1397x742 | logo-observer | 126/297/133/170 | 126/297/133/170 | 126/297/133/170 | 0/0/0/0 | 0/0/0/0 | 38/38/38 |
| tasks-six 1397x742 | logo-notes | 127/292/171/218 | 127/292/171/218 | 127/292/171/218 | 0/0/0/0 | 0/0/0/0 | 48/48/48 |
| tasks-six 1397x742 | nav-list | 206/267/292/316 | 206/267/292/316 | 206/267/292/316 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| tasks-six 1397x742 | nav-observers | 186/281/376/399 | 186/281/376/399 | 186/281/376/399 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1397x742 | nav-history | 196/289/460/481 | 196/289/460/481 | 196/289/460/481 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-six 1397x742 | input-placeholder | 393/661/122/137 | 393/661/122/137 | 393/661/122/137 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| tasks-six 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| tasks-six 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| tasks-six 1397x742 | task-page | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| tasks-six 1397x742 | task-1 | 401/767/245/291 | 401/767/245/291 | 401/767/245/291 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-six 1397x742 | task-2 | 403/698/314/335 | 403/698/314/335 | 403/698/314/335 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-six 1397x742 | task-3 | 400/768/362/407 | 400/768/362/407 | 400/768/362/407 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| tasks-six 1397x742 | task-4 | 404/666/432/453 | 404/666/432/453 | 404/666/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-six 1397x742 | task-5 | 397/771/482/524 | 397/771/482/524 | 397/771/482/524 | 0/0/0/0 | 0/0/0/0 | 43/43/43 |
| tasks-six 1397x742 | task-6 | 403/623/552/573 | 403/623/552/573 | 403/623/552/573 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| tasks-six 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| tasks-six 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| tasks-six 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1153/269/286 | 0/0/0/0 | 0/1/1/0 | 17/17/18 |
| tasks-six 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| tasks-six 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| tasks-six 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| tasks-six 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-six 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-six 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/555 | 1111/1226/536/555 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| tasks-six 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-six 1920x1080 | logo-observer | 173/409/212/264 | 173/409/212/264 | 173/409/212/264 | 0/0/0/0 | 0/0/0/0 | 53/53/53 |
| tasks-six 1920x1080 | logo-notes | 176/402/265/330 | 176/402/265/330 | 176/402/265/330 | 0/0/0/0 | 0/0/0/0 | 66/66/66 |
| tasks-six 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| tasks-six 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| tasks-six 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| tasks-six 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-six 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| tasks-six 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-six 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-2 | 554/953/462/491 | 554/953/461/491 | 554/953/462/491 | 0/0/1/0 | 0/0/0/0 | 30/31/30 |
| tasks-six 1920x1080 | task-3 | 550/1055/528/591 | 550/1055/528/591 | 550/1055/528/591 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-4 | 555/912/624/652 | 555/912/624/652 | 555/912/624/652 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| tasks-six 1920x1080 | task-5 | 546/1059/699/752 | 546/1059/696/752 | 546/1059/696/752 | 0/0/3/0 | 0/0/3/0 | 54/57/57 |
| tasks-six 1920x1080 | task-6 | 554/854/789/817 | 554/854/789/817 | 554/854/789/817 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| tasks-six 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-six 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-six 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/424 | 0/0/0/0 | 0/0/0/1 | 24/24/25 |
| tasks-six 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/808/825 | 0/0/1/0 | 0/0/0/0 | 18/19/18 |
| tasks-six 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-six 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/656/677 | 0/0/0/0 | 0/0/1/0 | 21/21/22 |
| tasks-six 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| tasks-six 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/794 | 1527/1686/766/794 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| tasks-six 1920x1080 | achievement-state | 1526/1686/808/830 | 1526/1686/808/830 | 1526/1686/808/830 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-six 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-one-off 1397x742 | logo-observer | 126/297/133/170 | 126/297/133/170 | 126/297/133/170 | 0/0/0/0 | 0/0/0/0 | 38/38/38 |
| observers-one-off 1397x742 | logo-notes | 127/292/171/218 | 127/292/171/218 | 127/292/171/218 | 0/0/0/0 | 0/0/0/0 | 48/48/48 |
| observers-one-off 1397x742 | nav-list | 206/267/292/316 | 206/267/292/316 | 206/267/292/316 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| observers-one-off 1397x742 | nav-observers | 186/281/376/399 | 186/281/376/399 | 186/281/376/399 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1397x742 | nav-history | 196/289/460/481 | 196/289/460/481 | 196/289/460/481 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-one-off 1397x742 | input-placeholder | 393/661/122/137 | 393/661/122/137 | 393/661/122/137 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-one-off 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/290/305 | 437/525/290/305 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | observer-description-1 | 437/594/315/326 | 437/594/315/326 | 437/594/315/326 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-one-off 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/398/413 | 437/528/397/413 | 0/0/0/0 | 0/0/1/0 | 16/16/17 |
| observers-one-off 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-one-off 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/506/525 | 437/546/506/525 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-one-off 1397x742 | observer-description-3 | 437/652/531/542 | 437/652/531/542 | 437/652/531/542 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-one-off 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| observers-one-off 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1153/269/286 | 0/0/0/0 | 0/1/1/0 | 17/17/18 |
| observers-one-off 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| observers-one-off 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| observers-one-off 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| observers-one-off 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-one-off 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-one-off 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/555 | 1111/1226/536/555 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-one-off 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-one-off 1920x1080 | logo-observer | 173/409/212/264 | 173/409/212/264 | 173/409/212/264 | 0/0/0/0 | 0/0/0/0 | 53/53/53 |
| observers-one-off 1920x1080 | logo-notes | 176/402/265/330 | 176/402/265/330 | 176/402/265/330 | 0/0/0/0 | 0/0/0/0 | 66/66/66 |
| observers-one-off 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| observers-one-off 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| observers-one-off 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| observers-one-off 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-one-off 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-one-off 1920x1080 | observer-title-1 | 601/721/428/449 | 601/721/428/449 | 601/721/428/449 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-one-off 1920x1080 | observer-description-1 | 600/817/463/478 | 600/817/463/478 | 600/817/463/478 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/598 | 600/726/576/598 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/622 | 600/860/611/622 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-one-off 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/726/752 | 600/751/726/752 | 0/0/0/0 | 0/0/0/0 | 27/27/27 |
| observers-one-off 1920x1080 | observer-description-3 | 600/892/760/775 | 600/892/760/775 | 600/892/760/775 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| observers-one-off 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-one-off 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/424 | 0/0/0/0 | 0/0/0/1 | 24/24/25 |
| observers-one-off 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/808/825 | 0/0/1/0 | 0/0/0/0 | 18/19/18 |
| observers-one-off 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-one-off 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/656/677 | 0/0/0/0 | 0/0/1/0 | 21/21/22 |
| observers-one-off 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-one-off 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/794 | 1527/1686/766/794 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| observers-one-off 1920x1080 | achievement-state | 1526/1686/808/830 | 1526/1686/808/830 | 1526/1686/808/830 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| notes-partial 1397x742 | logo-observer | 126/297/133/170 | 126/297/133/170 | 126/297/133/170 | 0/0/0/0 | 0/0/0/0 | 38/38/38 |
| notes-partial 1397x742 | logo-notes | 127/292/171/218 | 127/292/171/218 | 127/292/171/218 | 0/0/0/0 | 0/0/0/0 | 48/48/48 |
| notes-partial 1397x742 | nav-list | 206/267/292/316 | 206/267/292/316 | 206/267/292/316 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| notes-partial 1397x742 | nav-observers | 186/281/376/399 | 186/281/376/399 | 186/281/376/399 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1397x742 | nav-history | 196/289/460/481 | 196/289/460/481 | 196/289/460/481 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| notes-partial 1397x742 | input-placeholder | 393/661/122/137 | 393/661/122/137 | 393/661/122/137 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| notes-partial 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| notes-partial 1397x742 | main-ribbon | 378/519/181/226 | 378/519/181/226 | 378/519/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| notes-partial 1397x742 | task-page | 716/794/178/222 | 716/794/178/222 | 716/794/178/222 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| notes-partial 1397x742 | task-1 | 401/767/245/291 | 401/767/245/291 | 401/767/245/291 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| notes-partial 1397x742 | task-2 | 398/770/303/346 | 398/770/303/347 | 398/770/303/347 | 0/0/0/1 | 0/0/0/1 | 44/45/45 |
| notes-partial 1397x742 | task-3 | 405/619/374/390 | 405/619/374/390 | 405/619/374/390 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | task-4 | 404/658/432/453 | 404/658/432/453 | 404/658/432/453 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| notes-partial 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| notes-partial 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| notes-partial 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1153/269/286 | 0/0/0/0 | 0/1/1/0 | 17/17/18 |
| notes-partial 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1193/297/314 | 0/0/0/0 | 0/1/0/0 | 18/18/18 |
| notes-partial 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | notes-count | 939/1035/566/578 | 939/1035/566/578 | 939/1035/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| notes-partial 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| notes-partial 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/555 | 1111/1226/536/555 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| notes-partial 1397x742 | achievement-state | 1115/1221/566/580 | 1115/1221/566/580 | 1115/1221/566/580 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| notes-partial 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| notes-partial 1920x1080 | logo-observer | 173/409/212/264 | 173/409/212/264 | 173/409/212/264 | 0/0/0/0 | 0/0/0/0 | 53/53/53 |
| notes-partial 1920x1080 | logo-notes | 176/402/265/330 | 176/402/265/330 | 176/402/265/330 | 0/0/0/0 | 0/0/0/0 | 66/66/66 |
| notes-partial 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| notes-partial 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| notes-partial 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| notes-partial 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| notes-partial 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| notes-partial 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| notes-partial 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| notes-partial 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| notes-partial 1920x1080 | task-2 | 547/1058/449/507 | 547/1058/449/507 | 547/1058/449/507 | 0/0/0/0 | 0/0/0/0 | 59/59/59 |
| notes-partial 1920x1080 | task-3 | 557/851/545/567 | 557/851/545/567 | 557/851/545/567 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| notes-partial 1920x1080 | task-4 | 555/898/624/653 | 555/898/624/653 | 555/898/624/653 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| notes-partial 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| notes-partial 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| notes-partial 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/424 | 0/0/0/0 | 0/0/0/1 | 24/24/25 |
| notes-partial 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | notes-count | 1289/1423/808/825 | 1289/1424/807/825 | 1289/1423/808/825 | 0/1/1/0 | 0/0/0/0 | 18/19/18 |
| notes-partial 1920x1080 | note-1 | 1267/1436/605/625 | 1267/1436/605/625 | 1267/1436/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| notes-partial 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/794 | 1527/1686/766/794 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| notes-partial 1920x1080 | achievement-state | 1533/1678/808/827 | 1533/1678/808/827 | 1533/1678/808/827 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| notes-partial 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |

</details>

## Refinamento futuro (não feito nesta rodada)

- Fidelidade do texto com Path2D: antialiasing de caminhos do Chromium (ver item 1).
- Experimento da baseline fracionária por inclinação ([registro](experiment-fractional-baseline.json)).
- Guarda de regressão por região.
- Medição adicional.

Dados completos: [measurements.json](measurements.json).
