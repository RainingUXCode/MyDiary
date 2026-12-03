# Medição visual da Etapa 4 — rodada 4: setas, tracejados e resíduo

Medição somente informativa: nada reprova e nenhum limite visual foi definido. “Antes” é o commit ecbf8cb
([pre-arrows-dash/](pre-arrows-dash/measurement-report-before.md)).

- SO: Windows_NT 10.0.22631 x64; Chromium 159.0.8154.6; DPR 1; 1397×742 e 1920×1080.

## Item 1 — setas ‹ › e tracejados

| Item | Elemento | Tamanho | Estados | Antes | Depois | Origem no Java |
|---|---|---:|---:|---:|---:|---:|
| 1 | Seta ‹ da página | 1397x742 | 3 | 54.32 | 1.54 | MainScene.taskPageButton: círculo 23, degradê, borda 1,7, arco branco 42°+101°, divisa 2,7 |
| 1 | Seta ‹ da página | 1920x1080 | 3 | 52.91 | 1.31 | MainScene.taskPageButton: círculo 23, degradê, borda 1,7, arco branco 42°+101°, divisa 2,7 |
| 1 | Seta › da página | 1397x742 | 3 | 57.14 | 4.06 | idem |
| 1 | Seta › da página | 1920x1080 | 3 | 58.02 | 4.01 | idem |
| 1 | Linha “espaço livre” 5 | 1397x742 | 3 | 5.02 | 2.83 | MainScene.emptySlot: traço 1,5, padrão 6/5, fase 0, #EA5F93 α=179, caminho do RoundRectangle2D |
| 1 | Linha “espaço livre” 5 | 1920x1080 | 3 | 4.66 | 2.12 | MainScene.emptySlot: traço 1,5, padrão 6/5, fase 0, #EA5F93 α=179, caminho do RoundRectangle2D |
| 1 | Painel Resumo | 1397x742 | 6 | 3.45 | 2.37 | ProceduralArt.panel: traço 1,8, padrão 7/6, fase 0, #E7A3BD, arco 22 |
| 1 | Painel Resumo | 1920x1080 | 6 | 3.54 | 2.43 | ProceduralArt.panel: traço 1,8, padrão 7/6, fase 0, #E7A3BD, arco 22 |

O tracejado segue o caminho de `RoundRectangle2D` (começa na borda esquerda e desce), para a fase 0 coincidir.

| Tracejado | Estado/tamanho | Linha | Pixels da faixa (±2 px) | Erro antes | depois |
|---|---|---:|---:|---:|---:|
| espaço livre | 1397x742 | 5 | 3861 | 14.30 | 4.59 |
| espaço livre | 1397x742 | 6 | 3864 | 11.21 | 3.07 |
| painel Resumo | 1397x742 | — | 6185 | 15.04 | 2.31 |
| espaço livre | 1920x1080 | 5 | 7887 | 12.65 | 2.63 |
| espaço livre | 1920x1080 | 6 | 7304 | 12.05 | 3.32 |
| painel Resumo | 1920x1080 | — | 12188 | 14.68 | 2.08 |

Recortes: - [diag-setas-pagina-tasks-notes-max-1397x742-3x.png](diag-setas-pagina-tasks-notes-max-1397x742-3x.png) - [diag-setas-pagina-tasks-notes-max-1920x1080-3x.png](diag-setas-pagina-tasks-notes-max-1920x1080-3x.png) - [diag-espaco-livre-tasks-notes-max-1397x742-3x.png](diag-espaco-livre-tasks-notes-max-1397x742-3x.png) - [diag-espaco-livre-tasks-notes-max-1920x1080-3x.png](diag-espaco-livre-tasks-notes-max-1920x1080-3x.png) - [diag-tracejado-resumo-tasks-notes-max-1397x742-3x.png](diag-tracejado-resumo-tasks-notes-max-1397x742-3x.png) - [diag-tracejado-resumo-tasks-notes-max-1920x1080-3x.png](diag-tracejado-resumo-tasks-notes-max-1920x1080-3x.png)

Regiões com texto: média 1.315 → 1.315; sem texto: 4.448 → 3.247.
Regiões que pioraram mais de 0,3 nível: nenhuma.

## Item 2 — resíduo fora das regiões catalogadas

| Estado/tamanho | Área fora das regiões | Erro médio/canal antes → depois | Parcela do erro do quadro | Pixels >16 | Pixels >48 | Máx. | Agrupamentos |
|---|---|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 32.64% | 0.197 → 0.197 | 4.20% | 1510 | 260 | 198 | 16 |
| tasks-notes-max 1920x1080 | 36.52% | 1.184 → 1.184 | 25.16% | 1839 | 544 | 198 | 16 |
| observers-notes-max 1397x742 | 32.83% | 0.200 → 0.200 | 4.79% | 1518 | 268 | 198 | 16 |
| observers-notes-max 1920x1080 | 36.70% | 1.184 → 1.184 | 25.81% | 1862 | 562 | 198 | 16 |
| history-notes-max 1397x742 | 32.88% | 0.200 → 0.200 | 4.70% | 1522 | 270 | 198 | 16 |
| history-notes-max 1920x1080 | 36.75% | 1.184 → 1.184 | 26.21% | 1871 | 567 | 198 | 16 |
| tasks-six 1397x742 | 32.64% | 0.197 → 0.197 | 4.43% | 1510 | 260 | 198 | 16 |
| tasks-six 1920x1080 | 36.52% | 1.184 → 1.184 | 25.69% | 1839 | 544 | 198 | 16 |
| observers-one-off 1397x742 | 32.83% | 0.200 → 0.200 | 4.79% | 1518 | 268 | 198 | 16 |
| observers-one-off 1920x1080 | 36.70% | 1.184 → 1.184 | 26.14% | 1862 | 562 | 198 | 16 |
| notes-partial 1397x742 | 32.64% | 0.197 → 0.197 | 4.02% | 1510 | 260 | 198 | 16 |
| notes-partial 1920x1080 | 36.52% | 1.184 → 1.184 | 24.45% | 1839 | 544 | 198 | 16 |

Agrupamentos: pixels com |Δ| > 48 (a faixa “>48” já relatada), ligados a até 2 px. Recortes 3× (Java | Web | diff) dos maiores:

- [residual-fora-01-3x.png](residual-fora-01-3x.png) — tasks-notes-max 1920x1080, 43 px
- [residual-fora-02-3x.png](residual-fora-02-3x.png) — tasks-notes-max 1920x1080, 42 px
- [residual-fora-03-3x.png](residual-fora-03-3x.png) — tasks-notes-max 1920x1080, 42 px
- [residual-fora-04-3x.png](residual-fora-04-3x.png) — tasks-notes-max 1920x1080, 42 px
- [residual-fora-05-3x.png](residual-fora-05-3x.png) — tasks-notes-max 1920x1080, 42 px
- [residual-fora-06-3x.png](residual-fora-06-3x.png) — tasks-notes-max 1920x1080, 41 px
- [residual-fora-07-3x.png](residual-fora-07-3x.png) — tasks-notes-max 1920x1080, 41 px
- [residual-fora-08-3x.png](residual-fora-08-3x.png) — tasks-notes-max 1920x1080, 41 px
- [residual-base-01-3x.png](residual-base-01-3x.png) — notes-partial 1920x1080 · little-notes-area, 1196 px
- [residual-base-02-3x.png](residual-base-02-3x.png) — notes-partial 1397x742 · little-notes-area, 631 px
- [residual-base-03-3x.png](residual-base-03-3x.png) — tasks-notes-max 1920x1080 · main-panel, 337 px
- [residual-base-04-3x.png](residual-base-04-3x.png) — tasks-notes-max 1920x1080 · summary-panel, 334 px
- [residual-base-05-3x.png](residual-base-05-3x.png) — tasks-notes-max 1920x1080 · summary-panel, 328 px
- [residual-base-06-3x.png](residual-base-06-3x.png) — observers-notes-max 1920x1080 · main-panel, 325 px
- [residual-base-07-3x.png](residual-base-07-3x.png) — tasks-notes-max 1920x1080 · main-panel, 321 px
- [residual-base-08-3x.png](residual-base-08-3x.png) — tasks-notes-max 1920x1080 · summary-panel, 317 px

### Elementos não catalogados ou divergentes encontrados (não corrigidos: fora do escopo)

- **Botão “+” dos bilhetes ausente na web** (`MainScene.littleNotes`, quando `canAdd()`: círculo 28, #F16A9D, borda #A92462 1,6, cruz branca 3); aparece em notes-partial.
- **Cantos dos painéis central e Resumo**: o Java usa arco 30 (diâmetro, raio 15); a web passa 30 como raio. É a origem dos agrupamentos nos quatro cantos de cada painel, dentro e fora das regiões.

Fora das regiões:

<details><summary>tasks-notes-max 1397x742: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 313,200 | 2×17 | 27 | 114.8 | 197 | — |
| 313,583 | 2×18 | 27 | 113.3 | 198 | — |
| 845,201 | 1×17 | 17 | 144.3 | 182 | — |
| 845,583 | 1×17 | 17 | 141.7 | 182 | — |
| 326,611 | 17×1 | 17 | 122.1 | 149 | — |
| 326,189 | 16×1 | 16 | 153.3 | 197 | — |
| 865,198 | 1×16 | 16 | 159.1 | 198 | — |
| 865,580 | 1×16 | 16 | 160.6 | 197 | — |
| 817,611 | 16×1 | 16 | 127.6 | 149 | — |
| 878,186 | 15×1 | 15 | 88.7 | 99 | — |
| 1255,186 | 15×1 | 15 | 88.4 | 98 | — |
| 880,607 | 15×1 | 15 | 70.4 | 73 | — |
| 1254,607 | 14×1 | 14 | 71.4 | 73 | — |
| 1283,202 | 1×13 | 13 | 70.2 | 71 | — |
| 1283,579 | 1×13 | 13 | 70.2 | 72 | — |
| 828,189 | 6×1 | 6 | 156.5 | 198 | — |

</details>
<details><summary>tasks-notes-max 1920x1080: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1122,869 | 26×2 | 43 | 150.0 | 197 | — |
| 1203,286 | 26×2 | 42 | 150.8 | 197 | — |
| 1161,830 | 2×26 | 42 | 140.5 | 197 | — |
| 1203,863 | 26×2 | 42 | 148.4 | 197 | — |
| 446,869 | 26×2 | 42 | 151.7 | 197 | — |
| 1724,286 | 25×2 | 41 | 152.1 | 196 | — |
| 1161,305 | 2×25 | 41 | 143.4 | 198 | — |
| 1724,863 | 25×2 | 41 | 150.9 | 198 | — |
| 1188,825 | 2×24 | 40 | 122.9 | 197 | — |
| 1188,302 | 2×24 | 39 | 123.2 | 197 | — |
| 447,289 | 25×2 | 31 | 128.3 | 197 | — |
| 431,307 | 1×23 | 23 | 134.4 | 157 | — |
| 1763,824 | 1×23 | 23 | 136.3 | 161 | — |
| 431,830 | 1×23 | 23 | 133.0 | 157 | — |
| 1763,304 | 1×22 | 22 | 136.7 | 161 | — |
| 1138,290 | 9×1 | 9 | 164.8 | 198 | — |

</details>
<details><summary>observers-notes-max 1397x742: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 313,200 | 2×17 | 27 | 114.8 | 197 | — |
| 313,583 | 2×18 | 27 | 113.3 | 198 | — |
| 845,201 | 1×17 | 17 | 144.3 | 182 | — |
| 845,583 | 1×17 | 17 | 141.7 | 182 | — |
| 326,611 | 17×1 | 17 | 122.1 | 149 | — |
| 818,189 | 16×1 | 16 | 154.6 | 198 | — |
| 865,198 | 1×16 | 16 | 159.1 | 198 | — |
| 865,580 | 1×16 | 16 | 160.6 | 197 | — |
| 817,611 | 16×1 | 16 | 127.6 | 149 | — |
| 878,186 | 15×1 | 15 | 88.7 | 99 | — |
| 1255,186 | 15×1 | 15 | 88.4 | 98 | — |
| 880,607 | 15×1 | 15 | 70.4 | 73 | — |
| 326,189 | 14×1 | 14 | 166.4 | 197 | — |
| 1254,607 | 14×1 | 14 | 71.4 | 73 | — |
| 1283,202 | 1×13 | 13 | 70.2 | 71 | — |
| 1283,579 | 1×13 | 13 | 70.2 | 72 | — |

</details>
<details><summary>observers-notes-max 1920x1080: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1122,869 | 26×2 | 43 | 150.0 | 197 | — |
| 1203,286 | 26×2 | 42 | 150.8 | 197 | — |
| 1161,830 | 2×26 | 42 | 140.5 | 197 | — |
| 1203,863 | 26×2 | 42 | 148.4 | 197 | — |
| 446,869 | 26×2 | 42 | 151.7 | 197 | — |
| 1724,286 | 25×2 | 41 | 152.1 | 196 | — |
| 1161,305 | 2×25 | 41 | 143.4 | 198 | — |
| 1724,863 | 25×2 | 41 | 150.9 | 198 | — |
| 1188,825 | 2×24 | 40 | 122.9 | 197 | — |
| 1188,302 | 2×24 | 39 | 123.2 | 197 | — |
| 1122,289 | 25×2 | 32 | 126.3 | 198 | — |
| 447,289 | 20×2 | 26 | 142.9 | 197 | — |
| 431,307 | 1×23 | 23 | 134.4 | 157 | — |
| 1763,824 | 1×23 | 23 | 136.3 | 161 | — |
| 431,830 | 1×23 | 23 | 133.0 | 157 | — |
| 1763,304 | 1×22 | 22 | 136.7 | 161 | — |

</details>
<details><summary>history-notes-max 1397x742: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 313,200 | 2×17 | 27 | 114.8 | 197 | — |
| 313,583 | 2×18 | 27 | 113.3 | 198 | — |
| 845,201 | 1×17 | 17 | 144.3 | 182 | — |
| 845,583 | 1×17 | 17 | 141.7 | 182 | — |
| 326,611 | 17×1 | 17 | 122.1 | 149 | — |
| 326,189 | 16×1 | 16 | 153.3 | 197 | — |
| 818,189 | 16×1 | 16 | 154.6 | 198 | — |
| 865,198 | 1×16 | 16 | 159.1 | 198 | — |
| 865,580 | 1×16 | 16 | 160.6 | 197 | — |
| 817,611 | 16×1 | 16 | 127.6 | 149 | — |
| 878,186 | 15×1 | 15 | 88.7 | 99 | — |
| 1255,186 | 15×1 | 15 | 88.4 | 98 | — |
| 880,607 | 15×1 | 15 | 70.4 | 73 | — |
| 1254,607 | 14×1 | 14 | 71.4 | 73 | — |
| 1283,202 | 1×13 | 13 | 70.2 | 71 | — |
| 1283,579 | 1×13 | 13 | 70.2 | 72 | — |

</details>
<details><summary>history-notes-max 1920x1080: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1122,869 | 26×2 | 43 | 150.0 | 197 | — |
| 1203,286 | 26×2 | 42 | 150.8 | 197 | — |
| 1161,830 | 2×26 | 42 | 140.5 | 197 | — |
| 1203,863 | 26×2 | 42 | 148.4 | 197 | — |
| 446,869 | 26×2 | 42 | 151.7 | 197 | — |
| 1724,286 | 25×2 | 41 | 152.1 | 196 | — |
| 1161,305 | 2×25 | 41 | 143.4 | 198 | — |
| 1724,863 | 25×2 | 41 | 150.9 | 198 | — |
| 1188,825 | 2×24 | 40 | 122.9 | 197 | — |
| 1188,302 | 2×24 | 39 | 123.2 | 197 | — |
| 1122,289 | 25×2 | 32 | 126.3 | 198 | — |
| 447,289 | 25×2 | 31 | 128.3 | 197 | — |
| 431,307 | 1×23 | 23 | 134.4 | 157 | — |
| 1763,824 | 1×23 | 23 | 136.3 | 161 | — |
| 431,830 | 1×23 | 23 | 133.0 | 157 | — |
| 1763,304 | 1×22 | 22 | 136.7 | 161 | — |

</details>
<details><summary>tasks-six 1397x742: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 313,200 | 2×17 | 27 | 114.8 | 197 | — |
| 313,583 | 2×18 | 27 | 113.3 | 198 | — |
| 845,201 | 1×17 | 17 | 144.3 | 182 | — |
| 845,583 | 1×17 | 17 | 141.7 | 182 | — |
| 326,611 | 17×1 | 17 | 122.1 | 149 | — |
| 326,189 | 16×1 | 16 | 153.3 | 197 | — |
| 865,198 | 1×16 | 16 | 159.1 | 198 | — |
| 865,580 | 1×16 | 16 | 160.6 | 197 | — |
| 817,611 | 16×1 | 16 | 127.6 | 149 | — |
| 878,186 | 15×1 | 15 | 88.7 | 99 | — |
| 1255,186 | 15×1 | 15 | 88.4 | 98 | — |
| 880,607 | 15×1 | 15 | 70.4 | 73 | — |
| 1254,607 | 14×1 | 14 | 71.4 | 73 | — |
| 1283,202 | 1×13 | 13 | 70.2 | 71 | — |
| 1283,579 | 1×13 | 13 | 70.2 | 72 | — |
| 828,189 | 6×1 | 6 | 156.5 | 198 | — |

</details>
<details><summary>tasks-six 1920x1080: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1122,869 | 26×2 | 43 | 150.0 | 197 | — |
| 1203,286 | 26×2 | 42 | 150.8 | 197 | — |
| 1161,830 | 2×26 | 42 | 140.5 | 197 | — |
| 1203,863 | 26×2 | 42 | 148.4 | 197 | — |
| 446,869 | 26×2 | 42 | 151.7 | 197 | — |
| 1724,286 | 25×2 | 41 | 152.1 | 196 | — |
| 1161,305 | 2×25 | 41 | 143.4 | 198 | — |
| 1724,863 | 25×2 | 41 | 150.9 | 198 | — |
| 1188,825 | 2×24 | 40 | 122.9 | 197 | — |
| 1188,302 | 2×24 | 39 | 123.2 | 197 | — |
| 447,289 | 25×2 | 31 | 128.3 | 197 | — |
| 431,307 | 1×23 | 23 | 134.4 | 157 | — |
| 1763,824 | 1×23 | 23 | 136.3 | 161 | — |
| 431,830 | 1×23 | 23 | 133.0 | 157 | — |
| 1763,304 | 1×22 | 22 | 136.7 | 161 | — |
| 1138,290 | 9×1 | 9 | 164.8 | 198 | — |

</details>
<details><summary>observers-one-off 1397x742: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 313,200 | 2×17 | 27 | 114.8 | 197 | — |
| 313,583 | 2×18 | 27 | 113.3 | 198 | — |
| 845,201 | 1×17 | 17 | 144.3 | 182 | — |
| 845,583 | 1×17 | 17 | 141.7 | 182 | — |
| 326,611 | 17×1 | 17 | 122.1 | 149 | — |
| 818,189 | 16×1 | 16 | 154.6 | 198 | — |
| 865,198 | 1×16 | 16 | 159.1 | 198 | — |
| 865,580 | 1×16 | 16 | 160.6 | 197 | — |
| 817,611 | 16×1 | 16 | 127.6 | 149 | — |
| 878,186 | 15×1 | 15 | 88.7 | 99 | — |
| 1255,186 | 15×1 | 15 | 88.4 | 98 | — |
| 880,607 | 15×1 | 15 | 70.4 | 73 | — |
| 326,189 | 14×1 | 14 | 166.4 | 197 | — |
| 1254,607 | 14×1 | 14 | 71.4 | 73 | — |
| 1283,202 | 1×13 | 13 | 70.2 | 71 | — |
| 1283,579 | 1×13 | 13 | 70.2 | 72 | — |

</details>
<details><summary>observers-one-off 1920x1080: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1122,869 | 26×2 | 43 | 150.0 | 197 | — |
| 1203,286 | 26×2 | 42 | 150.8 | 197 | — |
| 1161,830 | 2×26 | 42 | 140.5 | 197 | — |
| 1203,863 | 26×2 | 42 | 148.4 | 197 | — |
| 446,869 | 26×2 | 42 | 151.7 | 197 | — |
| 1724,286 | 25×2 | 41 | 152.1 | 196 | — |
| 1161,305 | 2×25 | 41 | 143.4 | 198 | — |
| 1724,863 | 25×2 | 41 | 150.9 | 198 | — |
| 1188,825 | 2×24 | 40 | 122.9 | 197 | — |
| 1188,302 | 2×24 | 39 | 123.2 | 197 | — |
| 1122,289 | 25×2 | 32 | 126.3 | 198 | — |
| 447,289 | 20×2 | 26 | 142.9 | 197 | — |
| 431,307 | 1×23 | 23 | 134.4 | 157 | — |
| 1763,824 | 1×23 | 23 | 136.3 | 161 | — |
| 431,830 | 1×23 | 23 | 133.0 | 157 | — |
| 1763,304 | 1×22 | 22 | 136.7 | 161 | — |

</details>
<details><summary>notes-partial 1397x742: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 313,200 | 2×17 | 27 | 114.8 | 197 | — |
| 313,583 | 2×18 | 27 | 113.3 | 198 | — |
| 845,201 | 1×17 | 17 | 144.3 | 182 | — |
| 845,583 | 1×17 | 17 | 141.7 | 182 | — |
| 326,611 | 17×1 | 17 | 122.1 | 149 | — |
| 326,189 | 16×1 | 16 | 153.3 | 197 | — |
| 865,198 | 1×16 | 16 | 159.1 | 198 | — |
| 865,580 | 1×16 | 16 | 160.6 | 197 | — |
| 817,611 | 16×1 | 16 | 127.6 | 149 | — |
| 878,186 | 15×1 | 15 | 88.7 | 99 | — |
| 1255,186 | 15×1 | 15 | 88.4 | 98 | — |
| 880,607 | 15×1 | 15 | 70.4 | 73 | — |
| 1254,607 | 14×1 | 14 | 71.4 | 73 | — |
| 1283,202 | 1×13 | 13 | 70.2 | 71 | — |
| 1283,579 | 1×13 | 13 | 70.2 | 72 | — |
| 828,189 | 6×1 | 6 | 156.5 | 198 | — |

</details>
<details><summary>notes-partial 1920x1080: 16 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1122,869 | 26×2 | 43 | 150.0 | 197 | — |
| 1203,286 | 26×2 | 42 | 150.8 | 197 | — |
| 1161,830 | 2×26 | 42 | 140.5 | 197 | — |
| 1203,863 | 26×2 | 42 | 148.4 | 197 | — |
| 446,869 | 26×2 | 42 | 151.7 | 197 | — |
| 1724,286 | 25×2 | 41 | 152.1 | 196 | — |
| 1161,305 | 2×25 | 41 | 143.4 | 198 | — |
| 1724,863 | 25×2 | 41 | 150.9 | 198 | — |
| 1188,825 | 2×24 | 40 | 122.9 | 197 | — |
| 1188,302 | 2×24 | 39 | 123.2 | 197 | — |
| 447,289 | 25×2 | 31 | 128.3 | 197 | — |
| 431,307 | 1×23 | 23 | 134.4 | 157 | — |
| 1763,824 | 1×23 | 23 | 136.3 | 161 | — |
| 431,830 | 1×23 | 23 | 133.0 | 157 | — |
| 1763,304 | 1×22 | 22 | 136.7 | 161 | — |
| 1138,290 | 9×1 | 9 | 164.8 | 198 | — |

</details>

Dentro das regiões de fundo (painéis, pílulas, área dos bilhetes), onde um elemento sem região própria se esconde:

<details><summary>tasks-notes-max 1397x742: 11 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1255,579 | 28×28 | 195 | 161.7 | 199 | summary-panel |
| 1255,187 | 28×28 | 190 | 167.0 | 211 | summary-panel |
| 866,579 | 27×28 | 188 | 157.7 | 199 | summary-panel |
| 866,187 | 28×28 | 182 | 163.8 | 211 | summary-panel |
| 820,583 | 25×28 | 181 | 159.7 | 199 | main-panel |
| 315,190 | 29×27 | 178 | 161.0 | 210 | main-panel |
| 315,583 | 25×28 | 174 | 162.0 | 199 | main-panel |
| 828,190 | 17×27 | 154 | 166.5 | 210 | main-panel |
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 148,214 | 1×1 | 1 | 49.0 | 49 | logo-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>tasks-notes-max 1920x1080: 9 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 432,291 | 41×37 | 337 | 174.3 | 210 | main-panel |
| 1723,288 | 40×39 | 334 | 166.1 | 211 | summary-panel |
| 1724,824 | 39×39 | 328 | 168.5 | 199 | summary-panel |
| 432,833 | 40×36 | 321 | 171.0 | 199 | main-panel |
| 1190,288 | 39×39 | 317 | 169.7 | 211 | summary-panel |
| 1190,824 | 38×39 | 314 | 170.2 | 199 | summary-panel |
| 1122,831 | 39×38 | 304 | 172.8 | 199 | main-panel |
| 1138,291 | 23×39 | 274 | 177.0 | 210 | main-panel |
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |

</details>
<details><summary>observers-notes-max 1397x742: 11 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1255,579 | 28×28 | 195 | 161.7 | 199 | summary-panel |
| 1255,187 | 28×28 | 190 | 167.0 | 211 | summary-panel |
| 866,579 | 27×28 | 188 | 157.7 | 199 | summary-panel |
| 816,190 | 29×27 | 183 | 161.1 | 210 | main-panel |
| 866,187 | 28×28 | 182 | 163.8 | 211 | summary-panel |
| 820,583 | 25×28 | 181 | 159.7 | 199 | main-panel |
| 315,190 | 25×27 | 174 | 163.0 | 210 | main-panel |
| 315,583 | 25×28 | 174 | 162.0 | 199 | main-panel |
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 148,214 | 1×1 | 1 | 49.0 | 49 | logo-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>observers-notes-max 1920x1080: 9 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1723,288 | 40×39 | 334 | 166.1 | 211 | summary-panel |
| 432,291 | 35×37 | 331 | 175.5 | 210 | main-panel |
| 1724,824 | 39×39 | 328 | 168.5 | 199 | summary-panel |
| 1121,291 | 40×39 | 325 | 174.4 | 210 | main-panel |
| 432,833 | 40×36 | 321 | 171.0 | 199 | main-panel |
| 1190,288 | 39×39 | 317 | 169.7 | 211 | summary-panel |
| 1190,824 | 38×39 | 314 | 170.2 | 199 | summary-panel |
| 1122,831 | 39×38 | 304 | 172.8 | 199 | main-panel |
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |

</details>
<details><summary>history-notes-max 1397x742: 11 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1255,579 | 28×28 | 195 | 161.7 | 199 | summary-panel |
| 1255,187 | 28×28 | 190 | 167.0 | 211 | summary-panel |
| 866,579 | 27×28 | 188 | 157.7 | 199 | summary-panel |
| 816,190 | 29×27 | 183 | 161.1 | 210 | main-panel |
| 866,187 | 28×28 | 182 | 163.8 | 211 | summary-panel |
| 820,583 | 25×28 | 181 | 159.7 | 199 | main-panel |
| 315,190 | 29×27 | 178 | 161.0 | 210 | main-panel |
| 315,583 | 25×28 | 174 | 162.0 | 199 | main-panel |
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 148,214 | 1×1 | 1 | 49.0 | 49 | logo-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>history-notes-max 1920x1080: 9 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 432,291 | 41×37 | 337 | 174.3 | 210 | main-panel |
| 1723,288 | 40×39 | 334 | 166.1 | 211 | summary-panel |
| 1724,824 | 39×39 | 328 | 168.5 | 199 | summary-panel |
| 1121,291 | 40×39 | 325 | 174.4 | 210 | main-panel |
| 432,833 | 40×36 | 321 | 171.0 | 199 | main-panel |
| 1190,288 | 39×39 | 317 | 169.7 | 211 | summary-panel |
| 1190,824 | 38×39 | 314 | 170.2 | 199 | summary-panel |
| 1122,831 | 39×38 | 304 | 172.8 | 199 | main-panel |
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |

</details>
<details><summary>tasks-six 1397x742: 11 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1255,579 | 28×28 | 195 | 161.7 | 199 | summary-panel |
| 1255,187 | 28×28 | 190 | 167.0 | 211 | summary-panel |
| 866,579 | 27×28 | 188 | 157.7 | 199 | summary-panel |
| 866,187 | 28×28 | 182 | 163.8 | 211 | summary-panel |
| 820,583 | 25×28 | 181 | 159.7 | 199 | main-panel |
| 315,190 | 29×27 | 178 | 161.0 | 210 | main-panel |
| 315,583 | 25×28 | 174 | 162.0 | 199 | main-panel |
| 828,190 | 17×27 | 154 | 166.5 | 210 | main-panel |
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 148,214 | 1×1 | 1 | 49.0 | 49 | logo-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>tasks-six 1920x1080: 9 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 432,291 | 41×37 | 337 | 174.3 | 210 | main-panel |
| 1723,288 | 40×39 | 334 | 166.1 | 211 | summary-panel |
| 1724,824 | 39×39 | 328 | 168.5 | 199 | summary-panel |
| 432,833 | 40×36 | 321 | 171.0 | 199 | main-panel |
| 1190,288 | 39×39 | 317 | 169.7 | 211 | summary-panel |
| 1190,824 | 38×39 | 314 | 170.2 | 199 | summary-panel |
| 1122,831 | 39×38 | 304 | 172.8 | 199 | main-panel |
| 1138,291 | 23×39 | 274 | 177.0 | 210 | main-panel |
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |

</details>
<details><summary>observers-one-off 1397x742: 11 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1255,579 | 28×28 | 195 | 161.7 | 199 | summary-panel |
| 1255,187 | 28×28 | 190 | 167.0 | 211 | summary-panel |
| 866,579 | 27×28 | 188 | 157.7 | 199 | summary-panel |
| 816,190 | 29×27 | 183 | 161.1 | 210 | main-panel |
| 866,187 | 28×28 | 182 | 163.8 | 211 | summary-panel |
| 820,583 | 25×28 | 181 | 159.7 | 199 | main-panel |
| 315,190 | 25×27 | 174 | 163.0 | 210 | main-panel |
| 315,583 | 25×28 | 174 | 162.0 | 199 | main-panel |
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 148,214 | 1×1 | 1 | 49.0 | 49 | logo-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>observers-one-off 1920x1080: 9 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1723,288 | 40×39 | 334 | 166.1 | 211 | summary-panel |
| 432,291 | 35×37 | 331 | 175.5 | 210 | main-panel |
| 1724,824 | 39×39 | 328 | 168.5 | 199 | summary-panel |
| 1121,291 | 40×39 | 325 | 174.4 | 210 | main-panel |
| 432,833 | 40×36 | 321 | 171.0 | 199 | main-panel |
| 1190,288 | 39×39 | 317 | 169.7 | 211 | summary-panel |
| 1190,824 | 38×39 | 314 | 170.2 | 199 | summary-panel |
| 1122,831 | 39×38 | 304 | 172.8 | 199 | main-panel |
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |

</details>
<details><summary>notes-partial 1397x742: 12 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 969,451 | 30×30 | 631 | 147.2 | 210 | little-notes-area |
| 1255,579 | 28×28 | 195 | 161.7 | 199 | summary-panel |
| 1255,187 | 28×28 | 190 | 167.0 | 211 | summary-panel |
| 866,579 | 27×28 | 188 | 157.7 | 199 | summary-panel |
| 866,187 | 28×28 | 182 | 163.8 | 211 | summary-panel |
| 820,583 | 25×28 | 181 | 159.7 | 199 | main-panel |
| 315,190 | 29×27 | 178 | 161.0 | 210 | main-panel |
| 315,583 | 25×28 | 174 | 162.0 | 199 | main-panel |
| 828,190 | 17×27 | 154 | 166.5 | 210 | main-panel |
| 1025,122 | 1×1 | 1 | 50.0 | 50 | input-field-sprite |
| 148,214 | 1×1 | 1 | 49.0 | 49 | logo-sprite |
| 1035,677 | 1×1 | 1 | 49.0 | 49 | footer-pill |

</details>
<details><summary>notes-partial 1920x1080: 10 agrupamentos</summary>

| x,y | w×h | Pixels >${res.high} | Δ médio | Δ máx. | Base |
|---|---|---:|---:|---:|---:|
| 1331,649 | 42×42 | 1196 | 148.9 | 210 | little-notes-area |
| 432,291 | 41×37 | 337 | 174.3 | 210 | main-panel |
| 1723,288 | 40×39 | 334 | 166.1 | 211 | summary-panel |
| 1724,824 | 39×39 | 328 | 168.5 | 199 | summary-panel |
| 432,833 | 40×36 | 321 | 171.0 | 199 | main-panel |
| 1190,288 | 39×39 | 317 | 169.7 | 211 | summary-panel |
| 1190,824 | 38×39 | 314 | 170.2 | 199 | summary-panel |
| 1122,831 | 39×38 | 304 | 172.8 | 199 | main-panel |
| 1138,291 | 23×39 | 274 | 177.0 | 210 | main-panel |
| 1209,316 | 1×1 | 1 | 49.0 | 49 | summary-panel |

</details>

## Desempenho do texto com supersampling 16×

Chromium 159.0.8154.6 headless, Intel(R) Core(TM) i5-9400F CPU @ 2.90GHz (6 threads), servidor Vite de desenvolvimento, estado tasks-notes-max.
CPU 4× via CDP. Pintura = da redimensão do canvas até o fim do desenho (com leitura de 1 px). Dados: [performance.json](performance.json).

| Cenário | Primeira pintura (ms) | Desde a navegação (ms) | Fria, tamanho novo: mediana (ms) | máx. | Repintura com cache (ms) |
|---|---|---:|---:|---:|---:|
| DPR 1, CPU 1× | 507 | 780 | 287 | 512 | 43 |
| DPR 1, CPU 4× | 3885 | 4822 | 2089 | 2571 | 177 |
| DPR 2, CPU 1× | 946 | 1237 | 1063 | 1238 | 39 |
| DPR 2, CPU 4× | 10319 | 11389 | 9490 | 11312 | 281 |

| Cenário | Camadas em cache: 1 tamanho (MB) | após 6 tamanhos | cache cheio (512) | Canvas temporários por pintura fria (máx., MB) | Maior canvas (px) | Processo renderer: início (MB) | após 20 tamanhos a mais |
|---|---|---:|---:|---:|---:|---:|---:|
| DPR 1, CPU 1× | 0.5 | 4.1 | 14.0 | 358.3 | 8992×1020 | 172.4 | 770.9 |
| DPR 1, CPU 4× | 0.5 | 4.1 | — | 358.3 | 8992×1020 | 251.4 | — |
| DPR 2, CPU 1× | 2.1 | 15.7 | 53.0 | 1354.2 | 18080×2040 | 1039.5 | 1532.2 |
| DPR 2, CPU 4× | 2.1 | 15.7 | — | 1354.2 | 18080×2040 | 258.0 | — |

### Redimensionamento contínuo (60 tamanhos, um a cada 50 ms)

| Cenário | Pedidos (a cada 50 ms) | Pinturas | Quadros compostos na tela | Intervalo entre quadros: mediana (ms) | máx. | Tarefa longa máx. (ms) | Pinturas com quadro intermediário |
|---|---|---:|---:|---:|---:|---:|---:|
| DPR 1, CPU 1× | 60 | 13 | 14 | 311 | 448 | 440 | 0 |
| DPR 1, CPU 4× | 60 | 4 | 6 | 2376 | 2474 | 2472 | 0 |
| DPR 2, CPU 1× | 60 | 6 | 7 | 947 | 1249 | 1276 | 0 |
| DPR 2, CPU 4× | 60 | 3 | 4 | 5945 | 9527 | 9479 | 0 |

O que se vê: a tela **não pisca nem aparece pela metade** (nenhum quadro do navegador entrou no meio de uma pintura), mas fica
**parada** enquanto cada pintura bloqueia a thread principal e salta para o tamanho novo quando ela termina: cerca de 3 saltos
por segundo em DPR 1, 1 em DPR 2, um a cada ~2,4 s com CPU 4×, e um a cada 6–9 s em DPR 2 com CPU 4×. Nesse intervalo a
página não responderia a toque ou clique. Medido em headless; como o compositor de uma janela real mostra o quadro antigo
durante o arrasto não foi verificado.

## Proposta (não implementada): contornos vetoriais da Cloud Soft com Path2D

A pintura fria passa de 500 ms em DPR 2 e com CPU 4×, e cada uma aloca centenas de MB em canvas temporários.

| Cenário | Fria mediana/máx. (ms): 16× | sem 16× (fillText) | Path2D | Repintura (ms): 16× / fillText / Path2D | Temporários máx. (MB): 16× / fillText / Path2D |
|---|---|---:|---:|---:|---:|
| DPR 1, CPU 1× | 287/512 | 228/420 | 117/212 | 43 / 31 / 18 | 358.3 / 33.5 / 17.7 |
| DPR 1, CPU 4× | 2089/2571 | 622/1230 | 536/575 | 177 / 181 / 124 | 358.3 / 33.5 / 17.7 |
| DPR 2, CPU 1× | 1063/1238 | 253/256 | 211/224 | 39 / 152 / 57 | 1354.2 / 113.9 / 50.7 |
| DPR 2, CPU 4× | 9490/11312 | 1415/2351 | 820/1161 | 281 / 674 / 242 | 1354.2 / 113.9 / 50.7 |

Fidelidade da amostra (média das 332 regiões com texto): 16× **1.315**, Path2D **1.844**;
118 regiões pioram mais de 0,5 nível e 0 melhoram. Para referência, antes da cobertura 16× (commit c5a6adb) a média era 6,2.

| Tamanho | Rótulo | Erro 16× | Erro Path2D |
|---|---|---:|---:|
| 1397x742 | nav-list-label | 1.38 | 2.55 |
| 1397x742 | nav-alerts-label | 1.40 | 2.51 |
| 1397x742 | nav-record-label | 1.82 | 3.54 |
| 1920x1080 | nav-list-label | 0.97 | 1.75 |
| 1920x1080 | nav-alerts-label | 0.90 | 2.01 |
| 1920x1080 | nav-record-label | 1.45 | 3.11 |

Recortes 3× para avaliação visual (**Java | 16× | Path2D**):

- [path2d/navegacao-1397x742-java-16x-path2d-3x.png](path2d/navegacao-1397x742-java-16x-path2d-3x.png)
- [path2d/rodape-1397x742-java-16x-path2d-3x.png](path2d/rodape-1397x742-java-16x-path2d-3x.png)
- [path2d/tarefas-1397x742-java-16x-path2d-3x.png](path2d/tarefas-1397x742-java-16x-path2d-3x.png)
- [path2d/resumo-1397x742-java-16x-path2d-3x.png](path2d/resumo-1397x742-java-16x-path2d-3x.png)
- [path2d/navegacao-1920x1080-java-16x-path2d-3x.png](path2d/navegacao-1920x1080-java-16x-path2d-3x.png)
- [path2d/rodape-1920x1080-java-16x-path2d-3x.png](path2d/rodape-1920x1080-java-16x-path2d-3x.png)
- [path2d/tarefas-1920x1080-java-16x-path2d-3x.png](path2d/tarefas-1920x1080-java-16x-path2d-3x.png)
- [path2d/resumo-1920x1080-java-16x-path2d-3x.png](path2d/resumo-1920x1080-java-16x-path2d-3x.png)

Como seria:

1. Gerador em tempo de build em `web/scripts/`: lê o OTF sem alterá-lo (SHA-256 5a1448bf17b65bfb…, conferido por `checksum:assets`)
   e grava contornos e limites por glifo num arquivo versionado. A amostra usou a sonda Java (`GlyphVector.getOutline`, JDK só
   na geração, sem dependência nova). Alternativa sem JDK: leitor CFF próprio ou uma dependência de desenvolvimento.
2. `draw`: um Path2D por glifo em cache; um traço e um preenchimento da forma combinada, como o Java. Caractere fora da fonte
   continua no `fillText`.
3. Tamanho: 519 caracteres = 392 KB (66 KB gzip); só Latin-1 = 26 KB gzip.
4. Antes de adotar: conferir se a licença da Cloud Soft permite distribuir os contornos extraídos (não verifiquei).

Limites: o Path2D ainda passa de 500 ms em DPR 2 com CPU 4× (e fica na faixa de 540–580 ms em DPR 1 com CPU 4×); esse tempo inclui
desenhar os sprites, que não foi medido em separado. A memória do processo após muitos tamanhos é parecida nas três variantes, portanto vem principalmente fora do
texto (as camadas de texto em cache são a parcela da tabela acima). Método: Amostra isolada numa cópia de web/ fora do repositório: draw() desenha os contornos de GlyphVector.getOutline (sonda Java a 1000 pt) com Path2D; “direto” é a mesma cópia com fillText/strokeText, sem a camada 16×.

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
| right | 0.00 | 0 | 1 | 0.00 | 0 | 1 |
| top | 0.03 | 0 | 3 | 0.03 | 0 | 3 |
| bottom | 0.03 | 0 | 1 | 0.03 | 0 | 1 |
| width | 0.03 | 0 | 1 | 0.03 | 0 | 1 |
| height | 0.06 | 1 | 3 | 0.06 | 1 | 3 |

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
| tasks-notes-max 1397x742 | 1.531 | 66.14% | 21.69% | 12.18% | 1.314 | 14.16% |
| tasks-notes-max 1920x1080 | 1.718 | 41.07% | 42.97% | 15.96% | 1.288 | 25.01% |
| observers-notes-max 1397x742 | 1.371 | 67.42% | 21.85% | 10.74% | 1.153 | 15.93% |
| observers-notes-max 1920x1080 | 1.684 | 41.95% | 42.63% | 15.42% | 1.258 | 25.31% |
| history-notes-max 1397x742 | 1.401 | 67.60% | 21.58% | 10.81% | 1.185 | 15.41% |
| history-notes-max 1920x1080 | 1.660 | 42.40% | 42.72% | 14.88% | 1.233 | 25.73% |
| tasks-six 1397x742 | 1.452 | 67.16% | 20.56% | 12.27% | 1.247 | 14.16% |
| tasks-six 1920x1080 | 1.683 | 42.76% | 40.88% | 16.36% | 1.274 | 24.30% |
| observers-one-off 1397x742 | 1.372 | 67.48% | 21.77% | 10.76% | 1.154 | 15.87% |
| observers-one-off 1920x1080 | 1.663 | 42.00% | 42.57% | 15.43% | 1.237 | 25.60% |
| notes-partial 1397x742 | 1.599 | 65.76% | 22.25% | 11.99% | 1.377 | 13.91% |
| notes-partial 1920x1080 | 1.768 | 40.65% | 43.53% | 15.82% | 1.332 | 24.62% |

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
| 1397x742 | sem texto | 282 | 0.012 → 0.012 | 3.497 → 3.388 | 7.524 → 7.159 | 57.138 → 7.676 |
| 1397x742 | com texto | 166 | 0.333 → 0.333 | 1.264 → 1.264 | 3.352 → 3.350 | 4.995 → 4.995 |
| 1920x1080 | sem texto | 282 | 0.083 → 0.083 | 3.097 → 2.822 | 5.746 → 5.297 | 58.015 → 7.462 |
| 1920x1080 | com texto | 166 | 0.274 → 0.274 | 0.915 → 0.915 | 2.305 → 2.305 | 3.093 → 3.093 |

## Total por quadro

| Estado/tamanho | Erro médio/canal antes | depois | p95 antes | depois | Pixels >16 antes | depois | Pixels >48 antes | depois | Diferença estrita antes | depois |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 1.749 | 1.531 | 8 | 7 | 2.17% | 1.78% | 0.50% | 0.27% | 33.95% | 33.86% |
| tasks-notes-max 1920x1080 | 1.932 | 1.718 | 7 | 7 | 1.48% | 1.14% | 0.40% | 0.19% | 59.05% | 58.93% |
| observers-notes-max 1397x742 | 1.453 | 1.371 | 7 | 6 | 1.78% | 1.63% | 0.30% | 0.20% | 32.63% | 32.58% |
| observers-notes-max 1920x1080 | 1.764 | 1.684 | 7 | 7 | 1.24% | 1.09% | 0.27% | 0.19% | 58.13% | 58.05% |
| history-notes-max 1397x742 | 1.483 | 1.401 | 7 | 7 | 1.83% | 1.68% | 0.30% | 0.20% | 32.44% | 32.40% |
| history-notes-max 1920x1080 | 1.740 | 1.660 | 7 | 7 | 1.27% | 1.13% | 0.27% | 0.19% | 57.68% | 57.60% |
| tasks-six 1397x742 | 1.603 | 1.452 | 8 | 7 | 1.88% | 1.64% | 0.36% | 0.20% | 32.90% | 32.84% |
| tasks-six 1920x1080 | 1.827 | 1.683 | 7 | 7 | 1.29% | 1.06% | 0.31% | 0.17% | 57.34% | 57.24% |
| observers-one-off 1397x742 | 1.453 | 1.372 | 6 | 6 | 1.78% | 1.63% | 0.31% | 0.20% | 32.57% | 32.52% |
| observers-one-off 1920x1080 | 1.742 | 1.663 | 7 | 7 | 1.17% | 1.03% | 0.26% | 0.18% | 58.07% | 58.00% |
| notes-partial 1397x742 | 1.816 | 1.599 | 8 | 7 | 2.20% | 1.81% | 0.55% | 0.32% | 34.32% | 34.24% |
| notes-partial 1920x1080 | 1.981 | 1.768 | 7 | 7 | 1.45% | 1.11% | 0.44% | 0.22% | 59.47% | 59.35% |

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
| tasks-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1154/270/286 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1194/297/314 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| tasks-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| tasks-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| tasks-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/536/553 | 1098/1239/536/553 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| tasks-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| tasks-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| tasks-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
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
| tasks-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| tasks-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| tasks-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| tasks-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/809/828 | 1505/1706/809/828 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| tasks-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| observers-notes-max 1397x742 | nav-list | 206/267/292/316 | 206/267/292/316 | 206/267/292/316 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| observers-notes-max 1397x742 | nav-observers | 186/281/376/399 | 186/281/376/399 | 186/281/376/399 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1397x742 | nav-history | 196/289/460/481 | 196/289/460/481 | 196/289/460/481 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-notes-max 1397x742 | input-placeholder | 393/661/122/137 | 393/661/122/137 | 393/661/122/137 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | main-ribbon | 371/540/181/226 | 371/540/181/226 | 371/540/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-notes-max 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/290/305 | 437/525/290/305 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | observer-description-1 | 437/594/315/326 | 437/594/315/326 | 437/594/315/326 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-notes-max 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/398/413 | 437/528/398/413 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-notes-max 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/506/525 | 437/546/506/525 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1397x742 | observer-description-3 | 437/652/531/542 | 437/652/531/542 | 437/652/531/542 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| observers-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| observers-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1154/270/286 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1194/297/314 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| observers-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| observers-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| observers-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/536/553 | 1098/1239/536/553 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| observers-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| observers-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| observers-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| observers-notes-max 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| observers-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| observers-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| observers-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-notes-max 1920x1080 | main-ribbon | 510/743/279/342 | 510/743/279/342 | 510/743/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-notes-max 1920x1080 | observer-title-1 | 601/721/428/449 | 601/721/428/449 | 601/721/428/449 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-notes-max 1920x1080 | observer-description-1 | 600/817/463/478 | 600/817/463/478 | 600/817/463/478 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/598 | 600/726/576/598 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-notes-max 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/622 | 600/860/611/622 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-notes-max 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/726/752 | 600/751/726/752 | 0/0/0/0 | 0/0/0/0 | 27/27/27 |
| observers-notes-max 1920x1080 | observer-description-3 | 600/892/760/775 | 600/892/760/775 | 600/892/760/775 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| observers-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| observers-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| observers-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/809/828 | 1505/1706/809/828 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| history-notes-max 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| history-notes-max 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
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
| history-notes-max 1397x742 | history-text-2 | 446/727/316/329 | 446/727/316/329 | 446/727/316/329 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| history-notes-max 1397x742 | history-time-3 | 374/415/378/389 | 374/415/378/389 | 374/415/378/389 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| history-notes-max 1397x742 | history-text-3 | 450/736/376/393 | 450/736/376/393 | 450/736/376/393 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| history-notes-max 1397x742 | history-time-4 | 373/414/436/446 | 373/414/436/446 | 373/414/436/446 | 0/0/0/0 | 0/0/0/0 | 11/11/11 |
| history-notes-max 1397x742 | history-text-4 | 448/700/433/447 | 448/700/433/447 | 448/700/433/447 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| history-notes-max 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| history-notes-max 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1154/270/286 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| history-notes-max 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1194/297/314 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| history-notes-max 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| history-notes-max 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| history-notes-max 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| history-notes-max 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1397x742 | achievement-title | 1098/1239/536/553 | 1098/1239/536/553 | 1098/1239/536/553 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| history-notes-max 1397x742 | achievement-state | 1094/1243/567/580 | 1094/1243/567/580 | 1094/1243/567/580 | 0/0/0/0 | 0/0/0/0 | 14/14/14 |
| history-notes-max 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| history-notes-max 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| history-notes-max 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| history-notes-max 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| history-notes-max 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| history-notes-max 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| history-notes-max 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| history-notes-max 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| history-notes-max 1920x1080 | main-ribbon | 519/713/298/342 | 519/713/298/342 | 519/713/298/342 | 0/0/0/0 | 0/0/0/0 | 45/45/45 |
| history-notes-max 1920x1080 | history-clear | 987/1132/306/357 | 986/1132/306/357 | 986/1132/306/357 | 1/0/0/0 | 1/0/0/0 | 52/52/52 |
| history-notes-max 1920x1080 | history-time-1 | 515/572/390/405 | 515/572/390/405 | 515/572/390/405 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-1 | 621/1028/386/411 | 621/1028/386/411 | 621/1028/386/411 | 0/0/0/0 | 0/0/0/0 | 26/26/26 |
| history-notes-max 1920x1080 | history-time-2 | 511/568/468/482 | 511/568/468/482 | 511/568/468/482 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| history-notes-max 1920x1080 | history-text-2 | 613/999/464/483 | 613/999/464/483 | 613/999/464/483 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| history-notes-max 1920x1080 | history-time-3 | 514/571/550/565 | 514/571/550/565 | 514/571/550/565 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-3 | 618/1012/546/571 | 618/1012/546/571 | 618/1012/546/571 | 0/0/0/0 | 0/0/0/0 | 26/26/26 |
| history-notes-max 1920x1080 | history-time-4 | 512/569/629/644 | 512/569/629/644 | 512/569/629/644 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| history-notes-max 1920x1080 | history-text-4 | 616/964/625/645 | 616/964/625/645 | 616/964/625/645 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| history-notes-max 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| history-notes-max 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| history-notes-max 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| history-notes-max 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| history-notes-max 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| history-notes-max 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| history-notes-max 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| history-notes-max 1920x1080 | achievement-title | 1507/1706/766/790 | 1507/1706/766/790 | 1507/1706/766/790 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| history-notes-max 1920x1080 | achievement-state | 1505/1706/809/828 | 1505/1706/809/828 | 1505/1706/809/828 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| history-notes-max 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| tasks-six 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-six 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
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
| tasks-six 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1154/270/286 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1194/297/314 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| tasks-six 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| tasks-six 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| tasks-six 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-six 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| tasks-six 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/555 | 1111/1226/536/555 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| tasks-six 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| tasks-six 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| tasks-six 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| tasks-six 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| tasks-six 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| tasks-six 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| tasks-six 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| tasks-six 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-six 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| tasks-six 1920x1080 | main-ribbon | 519/713/279/342 | 519/713/279/342 | 519/713/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-page | 983/1092/275/335 | 983/1092/275/335 | 983/1092/275/335 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-six 1920x1080 | task-1 | 552/1054/368/431 | 552/1054/368/431 | 552/1054/368/431 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-2 | 554/953/462/491 | 554/953/461/491 | 554/953/461/491 | 0/0/1/0 | 0/0/1/0 | 30/31/31 |
| tasks-six 1920x1080 | task-3 | 550/1055/528/591 | 550/1055/528/591 | 550/1055/528/591 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| tasks-six 1920x1080 | task-4 | 555/912/624/652 | 555/912/624/652 | 555/912/624/652 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| tasks-six 1920x1080 | task-5 | 546/1059/699/752 | 546/1059/696/752 | 546/1059/696/752 | 0/0/3/0 | 0/0/3/0 | 54/57/57 |
| tasks-six 1920x1080 | task-6 | 554/854/789/817 | 554/854/789/817 | 554/854/789/817 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| tasks-six 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| tasks-six 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| tasks-six 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| tasks-six 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| tasks-six 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-six 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| tasks-six 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| tasks-six 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/794 | 1527/1686/766/794 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| tasks-six 1920x1080 | achievement-state | 1526/1686/808/830 | 1526/1686/808/830 | 1526/1686/808/830 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| tasks-six 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| observers-one-off 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-one-off 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
| observers-one-off 1397x742 | nav-list | 206/267/292/316 | 206/267/292/316 | 206/267/292/316 | 0/0/0/0 | 0/0/0/0 | 25/25/25 |
| observers-one-off 1397x742 | nav-observers | 186/281/376/399 | 186/281/376/399 | 186/281/376/399 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1397x742 | nav-history | 196/289/460/481 | 196/289/460/481 | 196/289/460/481 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-one-off 1397x742 | input-placeholder | 393/661/122/137 | 393/661/122/137 | 393/661/122/137 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | add-button | 1095/1241/104/154 | 1095/1241/104/154 | 1095/1241/104/154 | 0/0/0/0 | 0/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | main-ribbon | 371/540/181/226 | 371/540/181/226 | 371/540/181/226 | 0/0/0/0 | 0/0/0/0 | 46/46/46 |
| observers-one-off 1397x742 | observer-title-1 | 437/525/290/305 | 437/525/290/305 | 437/525/290/305 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | observer-description-1 | 437/594/315/326 | 437/594/315/326 | 437/594/315/326 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-one-off 1397x742 | observer-title-2 | 437/528/398/413 | 437/528/398/413 | 437/528/398/413 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1397x742 | observer-description-2 | 436/625/423/430 | 436/625/423/430 | 436/625/423/430 | 0/0/0/0 | 0/0/0/0 | 8/8/8 |
| observers-one-off 1397x742 | observer-title-3 | 437/546/506/525 | 437/546/506/525 | 437/546/506/525 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-one-off 1397x742 | observer-description-3 | 437/652/531/542 | 437/652/531/542 | 437/652/531/542 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-one-off 1397x742 | summary-ribbon | 919/1048/180/223 | 919/1048/180/223 | 919/1048/180/223 | 0/0/0/0 | 0/0/0/0 | 44/44/44 |
| observers-one-off 1397x742 | counter | 913/1043/272/322 | 914/1043/272/322 | 914/1043/272/322 | 1/0/0/0 | 1/0/0/0 | 51/51/51 |
| observers-one-off 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1154/270/286 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1194/297/314 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| observers-one-off 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | notes-count | 934/1040/566/578 | 934/1040/566/578 | 934/1040/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| observers-one-off 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| observers-one-off 1397x742 | note-2 | 923/1044/456/470 | 923/1044/456/470 | 923/1044/456/470 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-one-off 1397x742 | note-3 | 926/1041/494/508 | 926/1041/494/508 | 926/1041/494/508 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| observers-one-off 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/555 | 1111/1226/536/555 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-one-off 1397x742 | achievement-state | 1111/1225/566/582 | 1111/1225/566/582 | 1111/1225/566/582 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| observers-one-off 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| observers-one-off 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| observers-one-off 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
| observers-one-off 1920x1080 | nav-list | 283/366/431/464 | 283/366/431/464 | 283/366/431/464 | 0/0/0/0 | 0/0/0/0 | 34/34/34 |
| observers-one-off 1920x1080 | nav-observers | 255/386/547/578 | 255/386/547/578 | 255/386/547/578 | 0/0/0/0 | 0/0/0/0 | 32/32/32 |
| observers-one-off 1920x1080 | nav-history | 270/397/663/692 | 270/397/663/692 | 270/397/663/692 | 0/0/0/0 | 0/0/0/0 | 30/30/30 |
| observers-one-off 1920x1080 | input-placeholder | 540/904/197/219 | 540/904/197/219 | 540/904/197/219 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | add-button | 1505/1706/173/243 | 1505/1706/173/243 | 1505/1706/173/243 | 0/0/0/0 | 0/0/0/0 | 71/71/71 |
| observers-one-off 1920x1080 | main-ribbon | 510/743/279/342 | 510/743/279/342 | 510/743/279/342 | 0/0/0/0 | 0/0/0/0 | 64/64/64 |
| observers-one-off 1920x1080 | observer-title-1 | 601/721/428/449 | 601/721/428/449 | 601/721/428/449 | 0/0/0/0 | 0/0/0/0 | 22/22/22 |
| observers-one-off 1920x1080 | observer-description-1 | 600/817/463/478 | 600/817/463/478 | 600/817/463/478 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | observer-title-2 | 600/726/576/598 | 600/726/576/598 | 600/726/576/598 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | observer-description-2 | 600/860/611/622 | 600/860/611/622 | 600/860/611/622 | 0/0/0/0 | 0/0/0/0 | 12/12/12 |
| observers-one-off 1920x1080 | observer-title-3 | 600/751/726/752 | 600/751/726/752 | 600/751/726/752 | 0/0/0/0 | 0/0/0/0 | 27/27/27 |
| observers-one-off 1920x1080 | observer-description-3 | 600/892/760/775 | 600/892/760/775 | 600/892/760/775 | 0/0/0/0 | 0/0/0/0 | 16/16/16 |
| observers-one-off 1920x1080 | summary-ribbon | 1263/1440/276/336 | 1263/1440/276/336 | 1263/1440/276/336 | 0/0/0/0 | 0/0/0/0 | 61/61/61 |
| observers-one-off 1920x1080 | counter | 1256/1435/403/472 | 1256/1435/403/472 | 1256/1435/403/472 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| observers-one-off 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| observers-one-off 1920x1080 | notes-count | 1283/1430/808/825 | 1283/1430/807/825 | 1283/1430/807/825 | 0/0/1/0 | 0/0/1/0 | 18/19/19 |
| observers-one-off 1920x1080 | note-1 | 1273/1430/605/625 | 1273/1430/605/625 | 1273/1430/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-one-off 1920x1080 | note-2 | 1269/1434/657/677 | 1269/1434/657/677 | 1269/1434/657/677 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| observers-one-off 1920x1080 | note-3 | 1268/1435/709/728 | 1268/1435/709/728 | 1268/1435/709/728 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| observers-one-off 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/794 | 1527/1686/766/794 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| observers-one-off 1920x1080 | achievement-state | 1526/1686/808/830 | 1526/1686/808/830 | 1526/1686/808/830 | 0/0/0/0 | 0/0/0/0 | 23/23/23 |
| observers-one-off 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |
| notes-partial 1397x742 | logo-observer | 135/289/126/195 | 135/289/126/195 | 135/289/126/195 | 0/0/0/0 | 0/0/0/0 | 70/70/70 |
| notes-partial 1397x742 | logo-notes | 157/271/167/218 | 157/271/167/218 | 157/271/167/218 | 0/0/0/0 | 0/0/0/0 | 52/52/52 |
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
| notes-partial 1397x742 | summary-tasks | 1078/1154/270/286 | 1078/1154/270/286 | 1078/1154/270/286 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | summary-completed | 1078/1194/297/314 | 1078/1194/297/314 | 1078/1194/297/314 | 0/0/0/0 | 0/0/0/0 | 18/18/18 |
| notes-partial 1397x742 | notes-title | 918/1040/535/551 | 918/1040/535/551 | 918/1040/535/551 | 0/0/0/0 | 0/0/0/0 | 17/17/17 |
| notes-partial 1397x742 | notes-count | 939/1035/566/578 | 939/1035/566/578 | 939/1035/566/578 | 0/0/0/0 | 0/0/0/0 | 13/13/13 |
| notes-partial 1397x742 | note-1 | 926/1040/418/432 | 926/1040/418/433 | 926/1040/418/433 | 0/0/0/1 | 0/0/0/1 | 15/16/16 |
| notes-partial 1397x742 | achievement-title | 1111/1226/536/555 | 1111/1226/536/555 | 1111/1226/536/555 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| notes-partial 1397x742 | achievement-state | 1115/1221/566/580 | 1115/1221/566/580 | 1115/1221/566/580 | 0/0/0/0 | 0/0/0/0 | 15/15/15 |
| notes-partial 1397x742 | footer | 337/1033/632/678 | 337/1033/632/678 | 337/1033/632/678 | 0/0/0/0 | 0/0/0/0 | 47/47/47 |
| notes-partial 1920x1080 | logo-observer | 186/398/203/298 | 186/398/203/298 | 186/398/203/298 | 0/0/0/0 | 0/0/0/0 | 96/96/96 |
| notes-partial 1920x1080 | logo-notes | 216/373/259/330 | 216/373/259/330 | 216/373/259/330 | 0/0/0/0 | 0/0/0/0 | 72/72/72 |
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
| notes-partial 1920x1080 | summary-tasks | 1481/1584/400/423 | 1481/1584/400/423 | 1481/1584/400/423 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | summary-completed | 1482/1638/439/462 | 1482/1638/439/462 | 1482/1638/439/462 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | notes-title | 1261/1430/765/788 | 1261/1430/765/788 | 1261/1430/765/788 | 0/0/0/0 | 0/0/0/0 | 24/24/24 |
| notes-partial 1920x1080 | notes-count | 1289/1423/808/825 | 1289/1424/807/825 | 1289/1424/807/825 | 0/1/1/0 | 0/1/1/0 | 18/19/19 |
| notes-partial 1920x1080 | note-1 | 1267/1436/605/625 | 1267/1436/605/625 | 1267/1436/605/625 | 0/0/0/0 | 0/0/0/0 | 21/21/21 |
| notes-partial 1920x1080 | achievement-title | 1527/1686/766/794 | 1527/1686/766/794 | 1527/1686/766/794 | 0/0/0/0 | 0/0/0/0 | 29/29/29 |
| notes-partial 1920x1080 | achievement-state | 1533/1678/808/827 | 1533/1678/808/827 | 1533/1678/808/827 | 0/0/0/0 | 0/0/0/0 | 20/20/20 |
| notes-partial 1920x1080 | footer | 464/1420/898/962 | 464/1420/898/962 | 464/1420/898/962 | 0/0/0/0 | 0/0/0/0 | 65/65/65 |

</details>

## Refinamento futuro (não feito nesta rodada)

- Experimento da baseline fracionária por inclinação ([registro](experiment-fractional-baseline.json)); a cobertura geométrica
  desta rodada já põe a baseline em 1/16 px, o experimento pode ser reavaliado sobre ela.
- Guarda de regressão por região.
- Medição adicional.

Dados completos: [measurements.json](measurements.json).
