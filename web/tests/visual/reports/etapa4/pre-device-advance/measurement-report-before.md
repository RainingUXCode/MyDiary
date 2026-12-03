# Medição visual da Etapa 4 — nova rodada

Medição apenas informativa; nenhuma diferença reprova e nenhum limite foi definido ou alterado.

- SO: Windows_NT 10.0.22631 x64
- Chromium: 159.0.8154.6
- DPR da comparação: 1
- Viewports: 1397×742 e 1920×1080
- Checagem DPR 2: backing 3840×2160, CSS 1920×1080
- Estados Java: tasks-notes-max, observers-notes-max, history-notes-max, tasks-six, observers-one-off, notes-partial
- O erro médio/canal é a média do maior delta RGB de cada pixel; p95 e máximo usam o delta RGB por pixel. A diferença estrita (>0) é informativa.

## Dez regiões piores por erro médio/canal

| Estado/tamanho | Região | Tipo | Erro médio/canal | p95 | Máx. | Pixels >16 | Pixels >48 | Diferença estrita (info) |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| history-notes-max 1397x742 | history-clear-label | com texto | 42.078 | 187 | 187 | 47.87% | 29.57% | 87.98% |
| history-notes-max 1920x1080 | history-clear-label | com texto | 37.033 | 187 | 187 | 39.07% | 27.30% | 83.63% |
| history-notes-max 1920x1080 | history-2-time | com texto | 35.479 | 200 | 200 | 32.48% | 23.24% | 36.62% |
| history-notes-max 1920x1080 | history-3-time | com texto | 32.601 | 199 | 200 | 30.26% | 21.92% | 34.39% |
| history-notes-max 1397x742 | summary-ribbon | com texto | 32.390 | 185 | 210 | 37.19% | 23.22% | 86.76% |
| notes-partial 1397x742 | summary-ribbon | com texto | 32.390 | 185 | 210 | 37.19% | 23.22% | 86.76% |
| history-notes-max 1920x1080 | history-1-time | com texto | 31.467 | 194 | 200 | 29.17% | 21.04% | 32.94% |
| history-notes-max 1397x742 | nav-record-button | sem texto | 31.350 | 176 | 241 | 32.00% | 20.37% | 82.76% |
| history-notes-max 1397x742 | nav-record-icon | sem texto | 31.350 | 176 | 241 | 32.00% | 20.37% | 82.76% |
| history-notes-max 1397x742 | nav-record-label | com texto | 31.350 | 176 | 241 | 32.00% | 20.37% | 82.76% |

## Total por estado/tamanho

| Estado/tamanho | Erro médio/canal | p95 | Máx. | Pixels >16 | Pixels >48 | Diferença estrita (info) |
|---|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 6.142 | 37 | 250 | 7.55% | 3.92% | 36.94% |
| tasks-notes-max 1920x1080 | 7.126 | 38 | 246 | 7.28% | 4.07% | 62.49% |
| observers-notes-max 1397x742 | 5.620 | 27 | 250 | 6.42% | 3.66% | 35.07% |
| observers-notes-max 1920x1080 | 6.568 | 31 | 246 | 6.23% | 3.83% | 60.84% |
| history-notes-max 1397x742 | 6.632 | 43 | 250 | 7.44% | 4.65% | 35.05% |
| history-notes-max 1920x1080 | 7.038 | 36 | 246 | 6.68% | 4.04% | 60.62% |
| tasks-six 1397x742 | 4.796 | 18 | 250 | 5.31% | 2.68% | 34.45% |
| tasks-six 1920x1080 | 7.132 | 38 | 246 | 6.98% | 4.22% | 60.59% |
| observers-one-off 1397x742 | 5.443 | 25 | 250 | 6.28% | 3.55% | 34.97% |
| observers-one-off 1920x1080 | 6.409 | 28 | 246 | 6.07% | 3.73% | 60.76% |
| notes-partial 1397x742 | 6.719 | 45 | 250 | 7.93% | 4.70% | 37.22% |
| notes-partial 1920x1080 | 7.531 | 46 | 246 | 7.32% | 4.81% | 62.82% |

## Distribuição do erro médio/canal

| Viewport | Tipo | Regiões | Mín. | Mediana | p95 | Máx. |
|---|---|---:|---:|---:|---:|---:|
| 1397x742 | sem texto | 182 | 0.607 | 10.684 | 30.294 | 31.350 |
| 1397x742 | com texto | 166 | 2.935 | 11.559 | 30.595 | 42.078 |
| 1920x1080 | sem texto | 182 | 0.603 | 11.652 | 27.367 | 28.815 |
| 1920x1080 | com texto | 166 | 4.488 | 17.317 | 30.414 | 37.033 |

## Larguras Java versus Web (156 textos únicos, escala lógica)

| Estado | Região/texto | Java px | Web px | Diferença px |
| --- | --- | ---: | ---: | ---: |
| tasks-notes-max | logo-observer: Observer | 176.00 | 176.00 | 0.00 |
| tasks-notes-max | logo-notes: Notes | 84.00 | 84.00 | 0.00 |
| tasks-notes-max | nav-list: LIST | 59.00 | 59.00 | 0.00 |
| tasks-notes-max | nav-observers: ALERTS | 93.00 | 93.00 | 0.00 |
| tasks-notes-max | nav-history: RECORD | 91.00 | 91.00 | 0.00 |
| tasks-notes-max | input-placeholder: Escreva uma nova tarefa... | 271.00 | 271.00 | 0.00 |
| tasks-notes-max | add-button: + ADD | 89.00 | 89.00 | 0.00 |
| tasks-notes-max | main-ribbon: Tarefas | 106.00 | 106.00 | 0.00 |
| tasks-notes-max | task-page: 1/1 | 48.00 | 48.00 | 0.00 |
| tasks-notes-max | task-1: Estudar o Observer | 213.00 | 213.00 | 0.00 |
| tasks-notes-max | task-2: Desenhar o diagrama | 234.00 | 234.00 | 0.00 |
| tasks-notes-max | task-3: Escrever o README | 217.00 | 217.00 | 0.00 |
| tasks-notes-max | task-4: Ensaiar a apresentação | 258.00 | 258.00 | 0.00 |
| tasks-notes-max | summary-ribbon: Resumo | 112.00 | 112.00 | 0.00 |
| tasks-notes-max | counter: 2 de 4 | 84.00 | 84.00 | 0.00 |
| tasks-notes-max | summary-tasks: tarefas | 79.00 | 79.00 | 0.00 |
| tasks-notes-max | summary-completed: concluídas | 119.00 | 119.00 | 0.00 |
| tasks-notes-max | notes-title: Little Notes | 125.00 | 125.00 | 0.00 |
| tasks-notes-max | notes-count: 3 bilhetinhos | 109.00 | 109.00 | 0.00 |
| tasks-notes-max | note-1: Você está indo muito bem! | 195.00 | 195.00 | 0.00 |
| tasks-notes-max | note-2: Respire fundo e continue. | 186.00 | 186.00 | 0.00 |
| tasks-notes-max | note-3: Pequenos passos também contam. | 250.00 | 250.00 | 0.00 |
| tasks-notes-max | achievement-title: 16/16 marcos | 152.00 | 152.00 | 0.00 |
| tasks-notes-max | achievement-state: todas desbloqueadas | 174.00 | 174.00 | 0.00 |
| tasks-notes-max | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 409.00 | 0.00 |
| observers-notes-max | logo-observer: Observer | 176.00 | 176.00 | 0.00 |
| observers-notes-max | logo-notes: Notes | 84.00 | 84.00 | 0.00 |
| observers-notes-max | nav-list: LIST | 59.00 | 59.00 | 0.00 |
| observers-notes-max | nav-observers: ALERTS | 93.00 | 93.00 | 0.00 |
| observers-notes-max | nav-history: RECORD | 91.00 | 91.00 | 0.00 |
| observers-notes-max | input-placeholder: Escreva uma nova tarefa... | 271.00 | 271.00 | 0.00 |
| observers-notes-max | add-button: + ADD | 89.00 | 89.00 | 0.00 |
| observers-notes-max | main-ribbon: Observadores | 186.00 | 186.00 | 0.00 |
| observers-notes-max | observer-title-1: Histórico | 92.00 | 92.00 | 0.00 |
| observers-notes-max | observer-description-1: Registra cada evento | 161.00 | 161.00 | 0.00 |
| observers-notes-max | observer-title-2: Contador | 94.00 | 94.00 | 0.00 |
| observers-notes-max | observer-description-2: Conta tarefas concluídas | 191.00 | 191.00 | 0.00 |
| observers-notes-max | observer-title-3: Conquistas | 113.00 | 113.00 | 0.00 |
| observers-notes-max | observer-description-3: Premia marcos de progresso | 219.00 | 219.00 | 0.00 |
| observers-notes-max | summary-ribbon: Resumo | 112.00 | 112.00 | 0.00 |
| observers-notes-max | counter: 2 de 4 | 84.00 | 84.00 | 0.00 |
| observers-notes-max | summary-tasks: tarefas | 79.00 | 79.00 | 0.00 |
| observers-notes-max | summary-completed: concluídas | 119.00 | 119.00 | 0.00 |
| observers-notes-max | notes-title: Little Notes | 125.00 | 125.00 | 0.00 |
| observers-notes-max | notes-count: 3 bilhetinhos | 109.00 | 109.00 | 0.00 |
| observers-notes-max | note-1: Você está indo muito bem! | 195.00 | 195.00 | 0.00 |
| observers-notes-max | note-2: Respire fundo e continue. | 186.00 | 186.00 | 0.00 |
| observers-notes-max | note-3: Pequenos passos também contam. | 250.00 | 250.00 | 0.00 |
| observers-notes-max | achievement-title: 16/16 marcos | 152.00 | 152.00 | 0.00 |
| observers-notes-max | achievement-state: todas desbloqueadas | 174.00 | 174.00 | 0.00 |
| observers-notes-max | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 409.00 | 0.00 |
| history-notes-max | logo-observer: Observer | 176.00 | 176.00 | 0.00 |
| history-notes-max | logo-notes: Notes | 84.00 | 84.00 | 0.00 |
| history-notes-max | nav-list: LIST | 59.00 | 59.00 | 0.00 |
| history-notes-max | nav-observers: ALERTS | 93.00 | 93.00 | 0.00 |
| history-notes-max | nav-history: RECORD | 91.00 | 91.00 | 0.00 |
| history-notes-max | input-placeholder: Escreva uma nova tarefa... | 271.00 | 271.00 | 0.00 |
| history-notes-max | add-button: + ADD | 89.00 | 89.00 | 0.00 |
| history-notes-max | main-ribbon: Histórico | 129.00 | 129.00 | 0.00 |
| history-notes-max | history-clear: CLEAR | 74.00 | 74.00 | 0.00 |
| history-notes-max | history-time-1: 21:40 | 43.00 | 43.00 | 0.00 |
| history-notes-max | history-text-1: Concluída: Desenhar o diagrama | 302.00 | 302.00 | 0.00 |
| history-notes-max | history-time-2: 21:32 | 43.00 | 43.00 | 0.00 |
| history-notes-max | history-text-2: Concluída: Estudar o Observer | 283.00 | 283.00 | 0.00 |
| history-notes-max | history-time-3: 21:20 | 43.00 | 43.00 | 0.00 |
| history-notes-max | history-text-3: Criada: Ensaiar a apresentação | 289.00 | 289.00 | 0.00 |
| history-notes-max | history-time-4: 21:15 | 43.00 | 43.00 | 0.00 |
| history-notes-max | history-text-4: Criada: Escrever o README | 254.00 | 254.00 | 0.00 |
| history-notes-max | summary-ribbon: Resumo | 112.00 | 112.00 | 0.00 |
| history-notes-max | counter: 2 de 4 | 84.00 | 84.00 | 0.00 |
| history-notes-max | summary-tasks: tarefas | 79.00 | 79.00 | 0.00 |
| history-notes-max | summary-completed: concluídas | 119.00 | 119.00 | 0.00 |
| history-notes-max | notes-title: Little Notes | 125.00 | 125.00 | 0.00 |
| history-notes-max | notes-count: 3 bilhetinhos | 109.00 | 109.00 | 0.00 |
| history-notes-max | note-1: Você está indo muito bem! | 195.00 | 195.00 | 0.00 |
| history-notes-max | note-2: Respire fundo e continue. | 186.00 | 186.00 | 0.00 |
| history-notes-max | note-3: Pequenos passos também contam. | 250.00 | 250.00 | 0.00 |
| history-notes-max | achievement-title: 16/16 marcos | 152.00 | 152.00 | 0.00 |
| history-notes-max | achievement-state: todas desbloqueadas | 174.00 | 174.00 | 0.00 |
| history-notes-max | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 409.00 | 0.00 |
| tasks-six | logo-observer: Observer | 176.00 | 176.00 | 0.00 |
| tasks-six | logo-notes: Notes | 84.00 | 84.00 | 0.00 |
| tasks-six | nav-list: LIST | 59.00 | 59.00 | 0.00 |
| tasks-six | nav-observers: ALERTS | 93.00 | 93.00 | 0.00 |
| tasks-six | nav-history: RECORD | 91.00 | 91.00 | 0.00 |
| tasks-six | input-placeholder: Escreva uma nova tarefa... | 271.00 | 271.00 | 0.00 |
| tasks-six | add-button: + ADD | 89.00 | 89.00 | 0.00 |
| tasks-six | main-ribbon: Tarefas | 106.00 | 106.00 | 0.00 |
| tasks-six | task-page: 1/1 | 48.00 | 48.00 | 0.00 |
| tasks-six | task-1: Concluída: revisar o caderno | 316.00 | 316.00 | 0.00 |
| tasks-six | task-2: Planejar a próxima semana | 299.00 | 299.00 | 0.00 |
| tasks-six | task-3: Uma tarefa com um título longo que precisa terminar em reticências | 761.00 | 761.00 | 0.00 |
| tasks-six | task-4: Enviar os apontamentos | 266.00 | 266.00 | 0.00 |
| tasks-six | task-5: Ler as anotações | 190.00 | 190.00 | 0.00 |
| tasks-six | task-6: Preparar um resumo | 224.00 | 224.00 | 0.00 |
| tasks-six | summary-ribbon: Resumo | 112.00 | 112.00 | 0.00 |
| tasks-six | counter: 3 de 6 | 84.00 | 84.00 | 0.00 |
| tasks-six | summary-tasks: tarefas | 79.00 | 79.00 | 0.00 |
| tasks-six | summary-completed: concluídas | 119.00 | 119.00 | 0.00 |
| tasks-six | notes-title: Little Notes | 125.00 | 125.00 | 0.00 |
| tasks-six | notes-count: 3 bilhetinhos | 109.00 | 109.00 | 0.00 |
| tasks-six | note-1: Você está indo muito bem! | 195.00 | 195.00 | 0.00 |
| tasks-six | note-2: Respire fundo e continue. | 186.00 | 186.00 | 0.00 |
| tasks-six | note-3: Pequenos passos também contam. | 250.00 | 250.00 | 0.00 |
| tasks-six | achievement-title: Conquistas | 118.00 | 118.00 | 0.00 |
| tasks-six | achievement-state: algumas ainda | 116.00 | 116.00 | 0.00 |
| tasks-six | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 409.00 | 0.00 |
| observers-one-off | logo-observer: Observer | 176.00 | 176.00 | 0.00 |
| observers-one-off | logo-notes: Notes | 84.00 | 84.00 | 0.00 |
| observers-one-off | nav-list: LIST | 59.00 | 59.00 | 0.00 |
| observers-one-off | nav-observers: ALERTS | 93.00 | 93.00 | 0.00 |
| observers-one-off | nav-history: RECORD | 91.00 | 91.00 | 0.00 |
| observers-one-off | input-placeholder: Escreva uma nova tarefa... | 271.00 | 271.00 | 0.00 |
| observers-one-off | add-button: + ADD | 89.00 | 89.00 | 0.00 |
| observers-one-off | main-ribbon: Observadores | 186.00 | 186.00 | 0.00 |
| observers-one-off | observer-title-1: Histórico | 92.00 | 92.00 | 0.00 |
| observers-one-off | observer-description-1: Registra cada evento | 161.00 | 161.00 | 0.00 |
| observers-one-off | observer-title-2: Contador | 94.00 | 94.00 | 0.00 |
| observers-one-off | observer-description-2: Conta tarefas concluídas | 191.00 | 191.00 | 0.00 |
| observers-one-off | observer-title-3: Conquistas | 113.00 | 113.00 | 0.00 |
| observers-one-off | observer-description-3: Premia marcos de progresso | 219.00 | 219.00 | 0.00 |
| observers-one-off | summary-ribbon: Resumo | 112.00 | 112.00 | 0.00 |
| observers-one-off | counter: 2 de 4 | 84.00 | 84.00 | 0.00 |
| observers-one-off | summary-tasks: tarefas | 79.00 | 79.00 | 0.00 |
| observers-one-off | summary-completed: concluídas | 119.00 | 119.00 | 0.00 |
| observers-one-off | notes-title: Little Notes | 125.00 | 125.00 | 0.00 |
| observers-one-off | notes-count: 3 bilhetinhos | 109.00 | 109.00 | 0.00 |
| observers-one-off | note-1: Você está indo muito bem! | 195.00 | 195.00 | 0.00 |
| observers-one-off | note-2: Respire fundo e continue. | 186.00 | 186.00 | 0.00 |
| observers-one-off | note-3: Pequenos passos também contam. | 250.00 | 250.00 | 0.00 |
| observers-one-off | achievement-title: Conquistas | 118.00 | 118.00 | 0.00 |
| observers-one-off | achievement-state: algumas ainda | 116.00 | 116.00 | 0.00 |
| observers-one-off | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 409.00 | 0.00 |
| notes-partial | logo-observer: Observer | 176.00 | 176.00 | 0.00 |
| notes-partial | logo-notes: Notes | 84.00 | 84.00 | 0.00 |
| notes-partial | nav-list: LIST | 59.00 | 59.00 | 0.00 |
| notes-partial | nav-observers: ALERTS | 93.00 | 93.00 | 0.00 |
| notes-partial | nav-history: RECORD | 91.00 | 91.00 | 0.00 |
| notes-partial | input-placeholder: Escreva uma nova tarefa... | 271.00 | 271.00 | 0.00 |
| notes-partial | add-button: + ADD | 89.00 | 89.00 | 0.00 |
| notes-partial | main-ribbon: Tarefas | 106.00 | 106.00 | 0.00 |
| notes-partial | task-page: 1/1 | 48.00 | 48.00 | 0.00 |
| notes-partial | task-1: Estudar o Observer | 213.00 | 213.00 | 0.00 |
| notes-partial | task-2: Desenhar o diagrama | 234.00 | 234.00 | 0.00 |
| notes-partial | task-3: Escrever o README | 217.00 | 217.00 | 0.00 |
| notes-partial | task-4: Ensaiar a apresentação | 258.00 | 258.00 | 0.00 |
| notes-partial | summary-ribbon: Resumo | 112.00 | 112.00 | 0.00 |
| notes-partial | counter: 2 de 4 | 84.00 | 84.00 | 0.00 |
| notes-partial | summary-tasks: tarefas | 79.00 | 79.00 | 0.00 |
| notes-partial | summary-completed: concluídas | 119.00 | 119.00 | 0.00 |
| notes-partial | notes-title: Little Notes | 125.00 | 125.00 | 0.00 |
| notes-partial | notes-count: 1 bilhetinho | 100.00 | 100.00 | 0.00 |
| notes-partial | note-1: Lembrar de celebrar as pequenas vitórias. | 304.00 | 304.00 | 0.00 |
| notes-partial | achievement-title: Conquistas | 118.00 | 118.00 | 0.00 |
| notes-partial | achievement-state: 4/16 marcos | 109.00 | 109.00 | 0.00 |
| notes-partial | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 409.00 | 0.00 |

## Caixas de tinta: antes e depois (312 combinações)

Cada valor L/R/W representa esquerda, direita e largura de tinta em pixels.

| Limite da caixa | Antes média | Antes p95 | Antes máx. | Depois média | Depois p95 | Depois máx. |
|---|---:|---:|---:|---:|---:|---:|
| left | 0.67 | 3.00 | 14.00 | 0.66 | 3.00 | 14.00 |
| right | 2.75 | 14.00 | 61.00 | 2.79 | 15.00 | 61.00 |
| width | 3.37 | 20.00 | 61.00 | 3.44 | 20.00 | 61.00 |

| Estado/tamanho | Texto | Java L/R/W | Web antes L/R/W | Web depois L/R/W | Erro abs. antes L/R/W | Erro abs. depois L/R/W |
|---|---|---|---|---|---|---|
| tasks-notes-max 1397x742 | logo-observer | 141/284/144 | 141/284/144 | 141/284/144 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | logo-notes | 163/265/103 | 163/265/103 | 163/265/103 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | nav-list | 199/290/92 | 199/290/92 | 199/290/92 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | nav-observers | 198/294/97 | 198/294/97 | 198/294/97 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | nav-history | 197/299/103 | 197/287/91 | 197/287/91 | 0/12/12 | 0/12/12 |
| tasks-notes-max 1397x742 | input-placeholder | 393/661/269 | 393/658/266 | 393/661/269 | 0/3/3 | 0/0/0 |
| tasks-notes-max 1397x742 | add-button | 1106/1230/125 | 1108/1226/119 | 1108/1226/119 | 2/4/6 | 2/4/6 |
| tasks-notes-max 1397x742 | main-ribbon | 340/572/233 | 340/572/233 | 340/572/233 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | task-page | 733/787/55 | 734/787/54 | 733/787/55 | 1/0/1 | 0/0/0 |
| tasks-notes-max 1397x742 | task-1 | 404/764/361 | 404/764/361 | 404/764/361 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | task-2 | 401/767/367 | 401/767/367 | 401/767/367 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | task-3 | 405/619/215 | 405/620/216 | 405/620/216 | 0/1/1 | 0/1/1 |
| tasks-notes-max 1397x742 | task-4 | 404/658/255 | 404/655/252 | 404/658/255 | 0/3/3 | 0/0/0 |
| tasks-notes-max 1397x742 | summary-ribbon | 897/1070/174 | 897/1070/174 | 897/1070/174 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | counter | 913/1043/131 | 913/1044/132 | 913/1044/132 | 0/1/1 | 0/1/1 |
| tasks-notes-max 1397x742 | summary-tasks | 1078/1154/77 | 1077/1153/77 | 1077/1154/78 | 1/1/0 | 1/0/1 |
| tasks-notes-max 1397x742 | summary-completed | 1078/1194/117 | 1078/1193/116 | 1078/1194/117 | 0/1/1 | 0/0/0 |
| tasks-notes-max 1397x742 | notes-title | 918/1040/123 | 916/1058/143 | 916/1058/143 | 2/18/20 | 2/18/20 |
| tasks-notes-max 1397x742 | notes-count | 934/1040/107 | 934/1040/107 | 934/1040/107 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | note-1 | 926/1040/115 | 926/1040/115 | 926/1040/115 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1397x742 | note-2 | 923/1044/122 | 924/1043/120 | 923/1044/122 | 1/1/2 | 0/0/0 |
| tasks-notes-max 1397x742 | note-3 | 926/1041/116 | 922/1045/124 | 926/1041/116 | 4/4/8 | 0/0/0 |
| tasks-notes-max 1397x742 | achievement-title | 1098/1239/142 | 1095/1242/148 | 1095/1243/149 | 3/3/6 | 3/4/7 |
| tasks-notes-max 1397x742 | achievement-state | 1094/1243/150 | 1085/1251/167 | 1085/1252/168 | 9/8/17 | 9/9/18 |
| tasks-notes-max 1397x742 | footer | 342/749/408 | 342/746/405 | 342/749/408 | 0/3/3 | 0/0/0 |
| tasks-notes-max 1920x1080 | logo-observer | 193/390/198 | 193/390/198 | 193/390/198 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1920x1080 | logo-notes | 224/365/142 | 224/365/142 | 224/365/142 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1920x1080 | nav-list | 274/399/126 | 274/399/126 | 274/399/126 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1920x1080 | nav-observers | 273/404/132 | 273/404/132 | 273/404/132 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1920x1080 | nav-history | 272/411/140 | 272/409/138 | 272/409/138 | 0/2/2 | 0/2/2 |
| tasks-notes-max 1920x1080 | input-placeholder | 540/904/365 | 540/905/366 | 540/909/370 | 0/1/1 | 0/5/5 |
| tasks-notes-max 1920x1080 | add-button | 1520/1691/172 | 1523/1691/169 | 1523/1691/169 | 3/0/3 | 3/0/3 |
| tasks-notes-max 1920x1080 | main-ribbon | 467/786/320 | 467/786/320 | 467/786/320 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1920x1080 | task-page | 1009/1067/59 | 1008/1067/60 | 1008/1067/60 | 1/0/1 | 1/0/1 |
| tasks-notes-max 1920x1080 | task-1 | 556/1050/495 | 556/1050/495 | 556/1050/495 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1920x1080 | task-2 | 551/1054/504 | 551/1054/504 | 551/1054/504 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1920x1080 | task-3 | 557/851/295 | 557/852/296 | 557/852/296 | 0/1/1 | 0/1/1 |
| tasks-notes-max 1920x1080 | task-4 | 555/898/344 | 555/901/347 | 555/906/352 | 0/3/3 | 0/8/8 |
| tasks-notes-max 1920x1080 | summary-ribbon | 1233/1470/238 | 1233/1470/238 | 1233/1470/238 | 0/0/0 | 0/0/0 |
| tasks-notes-max 1920x1080 | counter | 1256/1435/180 | 1255/1436/182 | 1255/1436/182 | 1/1/2 | 1/1/2 |
| tasks-notes-max 1920x1080 | summary-tasks | 1481/1584/104 | 1481/1584/104 | 1481/1586/106 | 0/0/0 | 0/2/2 |
| tasks-notes-max 1920x1080 | summary-completed | 1482/1638/157 | 1482/1640/159 | 1482/1641/160 | 0/2/2 | 0/3/3 |
| tasks-notes-max 1920x1080 | notes-title | 1261/1430/170 | 1258/1455/198 | 1258/1455/198 | 3/25/28 | 3/25/28 |
| tasks-notes-max 1920x1080 | notes-count | 1283/1430/148 | 1283/1491/209 | 1283/1491/209 | 0/61/61 | 0/61/61 |
| tasks-notes-max 1920x1080 | note-1 | 1273/1430/158 | 1272/1431/160 | 1272/1430/159 | 1/1/2 | 1/0/1 |
| tasks-notes-max 1920x1080 | note-2 | 1269/1434/166 | 1269/1434/166 | 1268/1435/168 | 0/0/0 | 1/1/2 |
| tasks-notes-max 1920x1080 | note-3 | 1268/1435/168 | 1267/1436/170 | 1272/1431/160 | 1/1/2 | 4/4/8 |
| tasks-notes-max 1920x1080 | achievement-title | 1507/1706/200 | 1506/1708/203 | 1505/1709/205 | 1/2/3 | 2/3/5 |
| tasks-notes-max 1920x1080 | achievement-state | 1505/1706/202 | 1491/1720/230 | 1491/1721/231 | 14/14/28 | 14/15/29 |
| tasks-notes-max 1920x1080 | footer | 469/1022/554 | 469/1026/558 | 469/1029/561 | 0/4/4 | 0/7/7 |
| observers-notes-max 1397x742 | logo-observer | 141/284/144 | 141/284/144 | 141/284/144 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | logo-notes | 163/265/103 | 163/265/103 | 163/265/103 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | nav-list | 199/290/92 | 199/290/92 | 199/290/92 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | nav-observers | 198/294/97 | 198/294/97 | 198/294/97 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | nav-history | 197/299/103 | 197/287/91 | 197/287/91 | 0/12/12 | 0/12/12 |
| observers-notes-max 1397x742 | input-placeholder | 393/661/269 | 393/658/266 | 393/661/269 | 0/3/3 | 0/0/0 |
| observers-notes-max 1397x742 | add-button | 1106/1230/125 | 1108/1226/119 | 1108/1226/119 | 2/4/6 | 2/4/6 |
| observers-notes-max 1397x742 | main-ribbon | 340/572/233 | 340/572/233 | 340/572/233 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | observer-title-1 | 437/525/89 | 437/525/89 | 437/525/89 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | observer-description-1 | 437/594/158 | 436/595/160 | 436/595/160 | 1/1/2 | 1/1/2 |
| observers-notes-max 1397x742 | observer-title-2 | 437/528/92 | 437/528/92 | 437/528/92 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | observer-description-2 | 436/625/190 | 436/625/190 | 436/625/190 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | observer-title-3 | 437/546/110 | 437/546/110 | 437/546/110 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | observer-description-3 | 437/652/216 | 436/652/217 | 436/653/218 | 1/0/1 | 1/1/2 |
| observers-notes-max 1397x742 | summary-ribbon | 897/1070/174 | 897/1070/174 | 897/1070/174 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | counter | 913/1043/131 | 913/1044/132 | 913/1044/132 | 0/1/1 | 0/1/1 |
| observers-notes-max 1397x742 | summary-tasks | 1078/1154/77 | 1077/1153/77 | 1077/1154/78 | 1/1/0 | 1/0/1 |
| observers-notes-max 1397x742 | summary-completed | 1078/1194/117 | 1078/1193/116 | 1078/1194/117 | 0/1/1 | 0/0/0 |
| observers-notes-max 1397x742 | notes-title | 918/1040/123 | 916/1058/143 | 916/1058/143 | 2/18/20 | 2/18/20 |
| observers-notes-max 1397x742 | notes-count | 934/1040/107 | 934/1040/107 | 934/1040/107 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | note-1 | 926/1040/115 | 926/1040/115 | 926/1040/115 | 0/0/0 | 0/0/0 |
| observers-notes-max 1397x742 | note-2 | 923/1044/122 | 924/1043/120 | 923/1044/122 | 1/1/2 | 0/0/0 |
| observers-notes-max 1397x742 | note-3 | 926/1041/116 | 922/1045/124 | 926/1041/116 | 4/4/8 | 0/0/0 |
| observers-notes-max 1397x742 | achievement-title | 1098/1239/142 | 1095/1242/148 | 1095/1243/149 | 3/3/6 | 3/4/7 |
| observers-notes-max 1397x742 | achievement-state | 1094/1243/150 | 1085/1251/167 | 1085/1252/168 | 9/8/17 | 9/9/18 |
| observers-notes-max 1397x742 | footer | 342/749/408 | 342/746/405 | 342/749/408 | 0/3/3 | 0/0/0 |
| observers-notes-max 1920x1080 | logo-observer | 193/390/198 | 193/390/198 | 193/390/198 | 0/0/0 | 0/0/0 |
| observers-notes-max 1920x1080 | logo-notes | 224/365/142 | 224/365/142 | 224/365/142 | 0/0/0 | 0/0/0 |
| observers-notes-max 1920x1080 | nav-list | 274/399/126 | 274/399/126 | 274/399/126 | 0/0/0 | 0/0/0 |
| observers-notes-max 1920x1080 | nav-observers | 273/404/132 | 273/404/132 | 273/404/132 | 0/0/0 | 0/0/0 |
| observers-notes-max 1920x1080 | nav-history | 272/411/140 | 272/409/138 | 272/409/138 | 0/2/2 | 0/2/2 |
| observers-notes-max 1920x1080 | input-placeholder | 540/904/365 | 540/905/366 | 540/909/370 | 0/1/1 | 0/5/5 |
| observers-notes-max 1920x1080 | add-button | 1520/1691/172 | 1523/1691/169 | 1523/1691/169 | 3/0/3 | 3/0/3 |
| observers-notes-max 1920x1080 | main-ribbon | 467/786/320 | 467/786/320 | 467/786/320 | 0/0/0 | 0/0/0 |
| observers-notes-max 1920x1080 | observer-title-1 | 601/721/121 | 601/722/122 | 601/723/123 | 0/1/1 | 0/2/2 |
| observers-notes-max 1920x1080 | observer-description-1 | 600/817/218 | 600/818/219 | 600/818/219 | 0/1/1 | 0/1/1 |
| observers-notes-max 1920x1080 | observer-title-2 | 600/726/127 | 600/726/127 | 600/726/127 | 0/0/0 | 0/0/0 |
| observers-notes-max 1920x1080 | observer-description-2 | 600/860/261 | 600/859/260 | 600/860/261 | 0/1/1 | 0/0/0 |
| observers-notes-max 1920x1080 | observer-title-3 | 600/751/152 | 600/751/152 | 600/751/152 | 0/0/0 | 0/0/0 |
| observers-notes-max 1920x1080 | observer-description-3 | 600/892/293 | 600/896/297 | 600/897/298 | 0/4/4 | 0/5/5 |
| observers-notes-max 1920x1080 | summary-ribbon | 1233/1470/238 | 1233/1470/238 | 1233/1470/238 | 0/0/0 | 0/0/0 |
| observers-notes-max 1920x1080 | counter | 1256/1435/180 | 1255/1436/182 | 1255/1436/182 | 1/1/2 | 1/1/2 |
| observers-notes-max 1920x1080 | summary-tasks | 1481/1584/104 | 1481/1584/104 | 1481/1586/106 | 0/0/0 | 0/2/2 |
| observers-notes-max 1920x1080 | summary-completed | 1482/1638/157 | 1482/1640/159 | 1482/1641/160 | 0/2/2 | 0/3/3 |
| observers-notes-max 1920x1080 | notes-title | 1261/1430/170 | 1258/1455/198 | 1258/1455/198 | 3/25/28 | 3/25/28 |
| observers-notes-max 1920x1080 | notes-count | 1283/1430/148 | 1283/1491/209 | 1283/1491/209 | 0/61/61 | 0/61/61 |
| observers-notes-max 1920x1080 | note-1 | 1273/1430/158 | 1272/1431/160 | 1272/1430/159 | 1/1/2 | 1/0/1 |
| observers-notes-max 1920x1080 | note-2 | 1269/1434/166 | 1269/1434/166 | 1268/1435/168 | 0/0/0 | 1/1/2 |
| observers-notes-max 1920x1080 | note-3 | 1268/1435/168 | 1267/1436/170 | 1272/1431/160 | 1/1/2 | 4/4/8 |
| observers-notes-max 1920x1080 | achievement-title | 1507/1706/200 | 1506/1708/203 | 1505/1709/205 | 1/2/3 | 2/3/5 |
| observers-notes-max 1920x1080 | achievement-state | 1505/1706/202 | 1491/1720/230 | 1491/1721/231 | 14/14/28 | 14/15/29 |
| observers-notes-max 1920x1080 | footer | 469/1022/554 | 469/1026/558 | 469/1029/561 | 0/4/4 | 0/7/7 |
| history-notes-max 1397x742 | logo-observer | 141/284/144 | 141/284/144 | 141/284/144 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | logo-notes | 163/265/103 | 163/265/103 | 163/265/103 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | nav-list | 199/290/92 | 199/290/92 | 199/290/92 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | nav-observers | 198/294/97 | 198/294/97 | 198/294/97 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | nav-history | 197/299/103 | 197/287/91 | 197/287/91 | 0/12/12 | 0/12/12 |
| history-notes-max 1397x742 | input-placeholder | 393/661/269 | 393/658/266 | 393/661/269 | 0/3/3 | 0/0/0 |
| history-notes-max 1397x742 | add-button | 1106/1230/125 | 1108/1226/119 | 1108/1226/119 | 2/4/6 | 2/4/6 |
| history-notes-max 1397x742 | main-ribbon | 340/572/233 | 340/572/233 | 340/572/233 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | history-clear | 741/817/77 | 741/817/77 | 741/817/77 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | history-time-1 | 375/416/42 | 375/416/42 | 375/416/42 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | history-text-1 | 452/750/299 | 452/748/297 | 452/750/299 | 0/2/2 | 0/0/0 |
| history-notes-max 1397x742 | history-time-2 | 372/413/42 | 373/413/41 | 372/413/42 | 1/0/1 | 0/0/0 |
| history-notes-max 1397x742 | history-text-2 | 446/727/282 | 446/726/281 | 446/727/282 | 0/1/1 | 0/0/0 |
| history-notes-max 1397x742 | history-time-3 | 374/415/42 | 374/415/42 | 374/415/42 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | history-text-3 | 450/736/287 | 450/732/283 | 450/736/287 | 0/4/4 | 0/0/0 |
| history-notes-max 1397x742 | history-time-4 | 373/414/42 | 373/414/42 | 373/414/42 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | history-text-4 | 448/700/253 | 448/699/252 | 448/700/253 | 0/1/1 | 0/0/0 |
| history-notes-max 1397x742 | summary-ribbon | 897/1070/174 | 897/1070/174 | 897/1070/174 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | counter | 913/1043/131 | 913/1044/132 | 913/1044/132 | 0/1/1 | 0/1/1 |
| history-notes-max 1397x742 | summary-tasks | 1078/1154/77 | 1077/1153/77 | 1077/1154/78 | 1/1/0 | 1/0/1 |
| history-notes-max 1397x742 | summary-completed | 1078/1194/117 | 1078/1193/116 | 1078/1194/117 | 0/1/1 | 0/0/0 |
| history-notes-max 1397x742 | notes-title | 918/1040/123 | 916/1058/143 | 916/1058/143 | 2/18/20 | 2/18/20 |
| history-notes-max 1397x742 | notes-count | 934/1040/107 | 934/1040/107 | 934/1040/107 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | note-1 | 926/1040/115 | 926/1040/115 | 926/1040/115 | 0/0/0 | 0/0/0 |
| history-notes-max 1397x742 | note-2 | 923/1044/122 | 924/1043/120 | 923/1044/122 | 1/1/2 | 0/0/0 |
| history-notes-max 1397x742 | note-3 | 926/1041/116 | 922/1045/124 | 926/1041/116 | 4/4/8 | 0/0/0 |
| history-notes-max 1397x742 | achievement-title | 1098/1239/142 | 1095/1242/148 | 1095/1243/149 | 3/3/6 | 3/4/7 |
| history-notes-max 1397x742 | achievement-state | 1094/1243/150 | 1085/1251/167 | 1085/1252/168 | 9/8/17 | 9/9/18 |
| history-notes-max 1397x742 | footer | 342/749/408 | 342/746/405 | 342/749/408 | 0/3/3 | 0/0/0 |
| history-notes-max 1920x1080 | logo-observer | 193/390/198 | 193/390/198 | 193/390/198 | 0/0/0 | 0/0/0 |
| history-notes-max 1920x1080 | logo-notes | 224/365/142 | 224/365/142 | 224/365/142 | 0/0/0 | 0/0/0 |
| history-notes-max 1920x1080 | nav-list | 274/399/126 | 274/399/126 | 274/399/126 | 0/0/0 | 0/0/0 |
| history-notes-max 1920x1080 | nav-observers | 273/404/132 | 273/404/132 | 273/404/132 | 0/0/0 | 0/0/0 |
| history-notes-max 1920x1080 | nav-history | 272/411/140 | 272/409/138 | 272/409/138 | 0/2/2 | 0/2/2 |
| history-notes-max 1920x1080 | input-placeholder | 540/904/365 | 540/905/366 | 540/909/370 | 0/1/1 | 0/5/5 |
| history-notes-max 1920x1080 | add-button | 1520/1691/172 | 1523/1691/169 | 1523/1691/169 | 3/0/3 | 3/0/3 |
| history-notes-max 1920x1080 | main-ribbon | 467/786/320 | 467/786/320 | 467/786/320 | 0/0/0 | 0/0/0 |
| history-notes-max 1920x1080 | history-clear | 1018/1111/94 | 1018/1121/104 | 1018/1122/105 | 0/10/10 | 0/11/11 |
| history-notes-max 1920x1080 | history-time-1 | 515/572/58 | 516/572/57 | 515/572/58 | 1/0/1 | 0/0/0 |
| history-notes-max 1920x1080 | history-text-1 | 621/1028/408 | 621/1028/408 | 621/1032/412 | 0/0/0 | 0/4/4 |
| history-notes-max 1920x1080 | history-time-2 | 511/568/58 | 512/568/57 | 511/568/58 | 1/0/1 | 0/0/0 |
| history-notes-max 1920x1080 | history-text-2 | 613/999/387 | 613/998/386 | 613/1000/388 | 0/1/1 | 0/1/1 |
| history-notes-max 1920x1080 | history-time-3 | 514/571/58 | 514/570/57 | 514/570/57 | 0/1/1 | 0/1/1 |
| history-notes-max 1920x1080 | history-text-3 | 618/1012/395 | 618/1007/390 | 618/1012/395 | 0/5/5 | 0/0/0 |
| history-notes-max 1920x1080 | history-time-4 | 512/569/58 | 513/569/57 | 513/569/57 | 1/0/1 | 1/0/1 |
| history-notes-max 1920x1080 | history-text-4 | 616/964/349 | 615/962/348 | 616/962/347 | 1/2/1 | 0/2/2 |
| history-notes-max 1920x1080 | summary-ribbon | 1233/1470/238 | 1233/1470/238 | 1233/1470/238 | 0/0/0 | 0/0/0 |
| history-notes-max 1920x1080 | counter | 1256/1435/180 | 1255/1436/182 | 1255/1436/182 | 1/1/2 | 1/1/2 |
| history-notes-max 1920x1080 | summary-tasks | 1481/1584/104 | 1481/1585/105 | 1481/1586/106 | 0/1/1 | 0/2/2 |
| history-notes-max 1920x1080 | summary-completed | 1482/1638/157 | 1482/1640/159 | 1482/1641/160 | 0/2/2 | 0/3/3 |
| history-notes-max 1920x1080 | notes-title | 1261/1430/170 | 1258/1455/198 | 1258/1455/198 | 3/25/28 | 3/25/28 |
| history-notes-max 1920x1080 | notes-count | 1283/1430/148 | 1283/1491/209 | 1283/1491/209 | 0/61/61 | 0/61/61 |
| history-notes-max 1920x1080 | note-1 | 1273/1430/158 | 1272/1431/160 | 1272/1430/159 | 1/1/2 | 1/0/1 |
| history-notes-max 1920x1080 | note-2 | 1269/1434/166 | 1269/1434/166 | 1268/1435/168 | 0/0/0 | 1/1/2 |
| history-notes-max 1920x1080 | note-3 | 1268/1435/168 | 1267/1436/170 | 1272/1431/160 | 1/1/2 | 4/4/8 |
| history-notes-max 1920x1080 | achievement-title | 1507/1706/200 | 1506/1708/203 | 1505/1709/205 | 1/2/3 | 2/3/5 |
| history-notes-max 1920x1080 | achievement-state | 1505/1706/202 | 1491/1720/230 | 1491/1721/231 | 14/14/28 | 14/15/29 |
| history-notes-max 1920x1080 | footer | 469/1022/554 | 469/1026/558 | 469/1029/561 | 0/4/4 | 0/7/7 |
| tasks-six 1397x742 | logo-observer | 141/284/144 | 141/284/144 | 141/284/144 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | logo-notes | 163/265/103 | 163/265/103 | 163/265/103 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | nav-list | 199/290/92 | 199/290/92 | 199/290/92 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | nav-observers | 198/294/97 | 198/294/97 | 198/294/97 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | nav-history | 197/299/103 | 197/287/91 | 197/287/91 | 0/12/12 | 0/12/12 |
| tasks-six 1397x742 | input-placeholder | 393/661/269 | 393/658/266 | 393/661/269 | 0/3/3 | 0/0/0 |
| tasks-six 1397x742 | add-button | 1106/1230/125 | 1108/1226/119 | 1108/1226/119 | 2/4/6 | 2/4/6 |
| tasks-six 1397x742 | main-ribbon | 340/572/233 | 340/572/233 | 340/572/233 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | task-page | 733/787/55 | 733/787/55 | 733/787/55 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | task-1 | 404/764/361 | 404/764/361 | 404/764/361 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | task-2 | 403/698/296 | 403/695/293 | 403/697/295 | 0/3/3 | 0/1/1 |
| tasks-six 1397x742 | task-3 | 403/765/363 | 403/765/363 | 403/765/363 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | task-4 | 404/666/263 | 404/666/263 | 404/666/263 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | task-5 | 400/768/369 | 400/768/369 | 400/768/369 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | task-6 | 403/623/221 | 403/622/220 | 403/623/221 | 0/1/1 | 0/0/0 |
| tasks-six 1397x742 | summary-ribbon | 897/1070/174 | 897/1070/174 | 897/1070/174 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | counter | 913/1043/131 | 913/1044/132 | 914/1043/130 | 0/1/1 | 1/0/1 |
| tasks-six 1397x742 | summary-tasks | 1078/1154/77 | 1077/1153/77 | 1077/1153/77 | 1/1/0 | 1/1/0 |
| tasks-six 1397x742 | summary-completed | 1078/1194/117 | 1078/1193/116 | 1078/1193/116 | 0/1/1 | 0/1/1 |
| tasks-six 1397x742 | notes-title | 918/1040/123 | 916/1059/144 | 916/1058/143 | 2/19/21 | 2/18/20 |
| tasks-six 1397x742 | notes-count | 934/1040/107 | 934/1040/107 | 934/1040/107 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | note-1 | 926/1040/115 | 926/1040/115 | 926/1040/115 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | note-2 | 923/1044/122 | 924/1043/120 | 923/1044/122 | 1/1/2 | 0/0/0 |
| tasks-six 1397x742 | note-3 | 926/1041/116 | 922/1045/124 | 926/1041/116 | 4/4/8 | 0/0/0 |
| tasks-six 1397x742 | achievement-title | 1111/1226/116 | 1111/1226/116 | 1111/1226/116 | 0/0/0 | 0/0/0 |
| tasks-six 1397x742 | achievement-state | 1111/1225/115 | 1110/1226/117 | 1111/1225/115 | 1/1/2 | 0/0/0 |
| tasks-six 1397x742 | footer | 342/749/408 | 342/746/405 | 342/749/408 | 0/3/3 | 0/0/0 |
| tasks-six 1920x1080 | logo-observer | 193/390/198 | 193/390/198 | 193/390/198 | 0/0/0 | 0/0/0 |
| tasks-six 1920x1080 | logo-notes | 224/365/142 | 224/365/142 | 224/365/142 | 0/0/0 | 0/0/0 |
| tasks-six 1920x1080 | nav-list | 274/399/126 | 274/399/126 | 274/399/126 | 0/0/0 | 0/0/0 |
| tasks-six 1920x1080 | nav-observers | 273/404/132 | 273/404/132 | 273/404/132 | 0/0/0 | 0/0/0 |
| tasks-six 1920x1080 | nav-history | 272/411/140 | 272/409/138 | 272/409/138 | 0/2/2 | 0/2/2 |
| tasks-six 1920x1080 | input-placeholder | 540/904/365 | 540/905/366 | 540/909/370 | 0/1/1 | 0/5/5 |
| tasks-six 1920x1080 | add-button | 1520/1691/172 | 1523/1691/169 | 1523/1691/169 | 3/0/3 | 3/0/3 |
| tasks-six 1920x1080 | main-ribbon | 467/786/320 | 467/786/320 | 467/786/320 | 0/0/0 | 0/0/0 |
| tasks-six 1920x1080 | task-page | 1009/1067/59 | 1008/1067/60 | 1008/1067/60 | 1/0/1 | 1/0/1 |
| tasks-six 1920x1080 | task-1 | 556/1050/495 | 556/1050/495 | 556/1050/495 | 0/0/0 | 0/0/0 |
| tasks-six 1920x1080 | task-2 | 554/953/400 | 554/956/403 | 554/960/407 | 0/3/3 | 0/7/7 |
| tasks-six 1920x1080 | task-3 | 554/1051/498 | 554/1051/498 | 554/1051/498 | 0/0/0 | 0/0/0 |
| tasks-six 1920x1080 | task-4 | 555/912/358 | 555/916/362 | 555/916/362 | 0/4/4 | 0/4/4 |
| tasks-six 1920x1080 | task-5 | 550/1055/506 | 550/1055/506 | 550/1055/506 | 0/0/0 | 0/0/0 |
| tasks-six 1920x1080 | task-6 | 554/854/301 | 554/856/303 | 554/857/304 | 0/2/2 | 0/3/3 |
| tasks-six 1920x1080 | summary-ribbon | 1233/1470/238 | 1233/1470/238 | 1233/1470/238 | 0/0/0 | 0/0/0 |
| tasks-six 1920x1080 | counter | 1256/1435/180 | 1255/1436/182 | 1255/1436/182 | 1/1/2 | 1/1/2 |
| tasks-six 1920x1080 | summary-tasks | 1481/1584/104 | 1481/1585/105 | 1481/1586/106 | 0/1/1 | 0/2/2 |
| tasks-six 1920x1080 | summary-completed | 1482/1638/157 | 1482/1640/159 | 1482/1641/160 | 0/2/2 | 0/3/3 |
| tasks-six 1920x1080 | notes-title | 1261/1430/170 | 1258/1455/198 | 1258/1455/198 | 3/25/28 | 3/25/28 |
| tasks-six 1920x1080 | notes-count | 1283/1430/148 | 1283/1430/148 | 1283/1429/147 | 0/0/0 | 0/1/1 |
| tasks-six 1920x1080 | note-1 | 1273/1430/158 | 1272/1431/160 | 1272/1430/159 | 1/1/2 | 1/0/1 |
| tasks-six 1920x1080 | note-2 | 1269/1434/166 | 1269/1434/166 | 1268/1435/168 | 0/0/0 | 1/1/2 |
| tasks-six 1920x1080 | note-3 | 1268/1435/168 | 1267/1436/170 | 1272/1431/160 | 1/1/2 | 4/4/8 |
| tasks-six 1920x1080 | achievement-title | 1527/1686/160 | 1527/1685/159 | 1527/1685/159 | 0/1/1 | 0/1/1 |
| tasks-six 1920x1080 | achievement-state | 1526/1686/161 | 1526/1685/160 | 1527/1685/159 | 0/1/1 | 1/1/2 |
| tasks-six 1920x1080 | footer | 469/1022/554 | 469/1026/558 | 469/1029/561 | 0/4/4 | 0/7/7 |
| observers-one-off 1397x742 | logo-observer | 141/284/144 | 141/284/144 | 141/284/144 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | logo-notes | 163/265/103 | 163/265/103 | 163/265/103 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | nav-list | 199/290/92 | 199/290/92 | 199/290/92 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | nav-observers | 198/294/97 | 198/294/97 | 198/294/97 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | nav-history | 197/299/103 | 197/287/91 | 197/287/91 | 0/12/12 | 0/12/12 |
| observers-one-off 1397x742 | input-placeholder | 393/661/269 | 393/658/266 | 393/661/269 | 0/3/3 | 0/0/0 |
| observers-one-off 1397x742 | add-button | 1106/1230/125 | 1108/1226/119 | 1108/1226/119 | 2/4/6 | 2/4/6 |
| observers-one-off 1397x742 | main-ribbon | 340/572/233 | 340/572/233 | 340/572/233 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | observer-title-1 | 437/525/89 | 437/525/89 | 437/525/89 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | observer-description-1 | 437/594/158 | 436/595/160 | 436/595/160 | 1/1/2 | 1/1/2 |
| observers-one-off 1397x742 | observer-title-2 | 437/528/92 | 437/528/92 | 437/528/92 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | observer-description-2 | 436/625/190 | 436/625/190 | 436/625/190 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | observer-title-3 | 437/546/110 | 437/546/110 | 437/546/110 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | observer-description-3 | 437/652/216 | 436/652/217 | 436/653/218 | 1/0/1 | 1/1/2 |
| observers-one-off 1397x742 | summary-ribbon | 897/1070/174 | 897/1070/174 | 897/1070/174 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | counter | 913/1043/131 | 913/1044/132 | 913/1044/132 | 0/1/1 | 0/1/1 |
| observers-one-off 1397x742 | summary-tasks | 1078/1154/77 | 1077/1153/77 | 1077/1154/78 | 1/1/0 | 1/0/1 |
| observers-one-off 1397x742 | summary-completed | 1078/1194/117 | 1078/1193/116 | 1078/1194/117 | 0/1/1 | 0/0/0 |
| observers-one-off 1397x742 | notes-title | 918/1040/123 | 916/1058/143 | 916/1058/143 | 2/18/20 | 2/18/20 |
| observers-one-off 1397x742 | notes-count | 934/1040/107 | 934/1040/107 | 934/1040/107 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | note-1 | 926/1040/115 | 926/1040/115 | 926/1040/115 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | note-2 | 923/1044/122 | 924/1043/120 | 923/1044/122 | 1/1/2 | 0/0/0 |
| observers-one-off 1397x742 | note-3 | 926/1041/116 | 922/1045/124 | 926/1041/116 | 4/4/8 | 0/0/0 |
| observers-one-off 1397x742 | achievement-title | 1111/1226/116 | 1111/1226/116 | 1111/1226/116 | 0/0/0 | 0/0/0 |
| observers-one-off 1397x742 | achievement-state | 1111/1225/115 | 1110/1226/117 | 1111/1225/115 | 1/1/2 | 0/0/0 |
| observers-one-off 1397x742 | footer | 342/749/408 | 342/746/405 | 342/749/408 | 0/3/3 | 0/0/0 |
| observers-one-off 1920x1080 | logo-observer | 193/390/198 | 193/390/198 | 193/390/198 | 0/0/0 | 0/0/0 |
| observers-one-off 1920x1080 | logo-notes | 224/365/142 | 224/365/142 | 224/365/142 | 0/0/0 | 0/0/0 |
| observers-one-off 1920x1080 | nav-list | 274/399/126 | 274/399/126 | 274/399/126 | 0/0/0 | 0/0/0 |
| observers-one-off 1920x1080 | nav-observers | 273/404/132 | 273/404/132 | 273/404/132 | 0/0/0 | 0/0/0 |
| observers-one-off 1920x1080 | nav-history | 272/411/140 | 272/409/138 | 272/409/138 | 0/2/2 | 0/2/2 |
| observers-one-off 1920x1080 | input-placeholder | 540/904/365 | 540/905/366 | 540/909/370 | 0/1/1 | 0/5/5 |
| observers-one-off 1920x1080 | add-button | 1520/1691/172 | 1523/1691/169 | 1523/1691/169 | 3/0/3 | 3/0/3 |
| observers-one-off 1920x1080 | main-ribbon | 467/786/320 | 467/786/320 | 467/786/320 | 0/0/0 | 0/0/0 |
| observers-one-off 1920x1080 | observer-title-1 | 601/721/121 | 601/722/122 | 601/723/123 | 0/1/1 | 0/2/2 |
| observers-one-off 1920x1080 | observer-description-1 | 600/817/218 | 600/818/219 | 600/818/219 | 0/1/1 | 0/1/1 |
| observers-one-off 1920x1080 | observer-title-2 | 600/726/127 | 600/726/127 | 600/726/127 | 0/0/0 | 0/0/0 |
| observers-one-off 1920x1080 | observer-description-2 | 600/860/261 | 600/859/260 | 600/860/261 | 0/1/1 | 0/0/0 |
| observers-one-off 1920x1080 | observer-title-3 | 600/751/152 | 600/751/152 | 600/751/152 | 0/0/0 | 0/0/0 |
| observers-one-off 1920x1080 | observer-description-3 | 600/892/293 | 600/896/297 | 600/897/298 | 0/4/4 | 0/5/5 |
| observers-one-off 1920x1080 | summary-ribbon | 1233/1470/238 | 1233/1470/238 | 1233/1470/238 | 0/0/0 | 0/0/0 |
| observers-one-off 1920x1080 | counter | 1256/1435/180 | 1255/1436/182 | 1255/1436/182 | 1/1/2 | 1/1/2 |
| observers-one-off 1920x1080 | summary-tasks | 1481/1584/104 | 1481/1584/104 | 1481/1586/106 | 0/0/0 | 0/2/2 |
| observers-one-off 1920x1080 | summary-completed | 1482/1638/157 | 1482/1640/159 | 1482/1641/160 | 0/2/2 | 0/3/3 |
| observers-one-off 1920x1080 | notes-title | 1261/1430/170 | 1258/1455/198 | 1258/1455/198 | 3/25/28 | 3/25/28 |
| observers-one-off 1920x1080 | notes-count | 1283/1430/148 | 1283/1430/148 | 1283/1429/147 | 0/0/0 | 0/1/1 |
| observers-one-off 1920x1080 | note-1 | 1273/1430/158 | 1272/1431/160 | 1272/1430/159 | 1/1/2 | 1/0/1 |
| observers-one-off 1920x1080 | note-2 | 1269/1434/166 | 1269/1434/166 | 1268/1435/168 | 0/0/0 | 1/1/2 |
| observers-one-off 1920x1080 | note-3 | 1268/1435/168 | 1267/1436/170 | 1272/1431/160 | 1/1/2 | 4/4/8 |
| observers-one-off 1920x1080 | achievement-title | 1527/1686/160 | 1527/1685/159 | 1527/1685/159 | 0/1/1 | 0/1/1 |
| observers-one-off 1920x1080 | achievement-state | 1526/1686/161 | 1526/1685/160 | 1527/1685/159 | 0/1/1 | 1/1/2 |
| observers-one-off 1920x1080 | footer | 469/1022/554 | 469/1026/558 | 469/1029/561 | 0/4/4 | 0/7/7 |
| notes-partial 1397x742 | logo-observer | 141/284/144 | 141/284/144 | 141/284/144 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | logo-notes | 163/265/103 | 163/265/103 | 163/265/103 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | nav-list | 199/290/92 | 199/290/92 | 199/290/92 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | nav-observers | 198/294/97 | 198/294/97 | 198/294/97 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | nav-history | 197/299/103 | 197/287/91 | 197/287/91 | 0/12/12 | 0/12/12 |
| notes-partial 1397x742 | input-placeholder | 393/661/269 | 393/658/266 | 393/661/269 | 0/3/3 | 0/0/0 |
| notes-partial 1397x742 | add-button | 1106/1230/125 | 1108/1226/119 | 1108/1226/119 | 2/4/6 | 2/4/6 |
| notes-partial 1397x742 | main-ribbon | 340/572/233 | 340/572/233 | 340/572/233 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | task-page | 733/787/55 | 733/787/55 | 733/787/55 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | task-1 | 404/764/361 | 404/764/361 | 404/764/361 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | task-2 | 401/767/367 | 401/767/367 | 401/767/367 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | task-3 | 405/619/215 | 405/620/216 | 405/620/216 | 0/1/1 | 0/1/1 |
| notes-partial 1397x742 | task-4 | 404/658/255 | 404/655/252 | 404/659/256 | 0/3/3 | 0/1/1 |
| notes-partial 1397x742 | summary-ribbon | 897/1070/174 | 897/1070/174 | 897/1070/174 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | counter | 913/1043/131 | 913/1044/132 | 913/1044/132 | 0/1/1 | 0/1/1 |
| notes-partial 1397x742 | summary-tasks | 1078/1154/77 | 1077/1153/77 | 1077/1154/78 | 1/1/0 | 1/0/1 |
| notes-partial 1397x742 | summary-completed | 1078/1194/117 | 1078/1193/116 | 1078/1194/117 | 0/1/1 | 0/0/0 |
| notes-partial 1397x742 | notes-title | 918/1040/123 | 916/1059/144 | 916/1058/143 | 2/19/21 | 2/18/20 |
| notes-partial 1397x742 | notes-count | 939/1035/97 | 938/1035/98 | 939/1035/97 | 1/0/1 | 0/0/0 |
| notes-partial 1397x742 | note-1 | 926/1040/115 | 922/1045/124 | 926/1040/115 | 4/5/9 | 0/0/0 |
| notes-partial 1397x742 | achievement-title | 1111/1226/116 | 1111/1226/116 | 1111/1226/116 | 0/0/0 | 0/0/0 |
| notes-partial 1397x742 | achievement-state | 1115/1221/107 | 1115/1221/107 | 1114/1222/109 | 0/0/0 | 1/1/2 |
| notes-partial 1397x742 | footer | 342/749/408 | 342/746/405 | 342/749/408 | 0/3/3 | 0/0/0 |
| notes-partial 1920x1080 | logo-observer | 193/390/198 | 193/390/198 | 193/390/198 | 0/0/0 | 0/0/0 |
| notes-partial 1920x1080 | logo-notes | 224/365/142 | 224/365/142 | 224/365/142 | 0/0/0 | 0/0/0 |
| notes-partial 1920x1080 | nav-list | 274/399/126 | 274/399/126 | 274/399/126 | 0/0/0 | 0/0/0 |
| notes-partial 1920x1080 | nav-observers | 273/404/132 | 273/404/132 | 273/404/132 | 0/0/0 | 0/0/0 |
| notes-partial 1920x1080 | nav-history | 272/411/140 | 272/409/138 | 272/409/138 | 0/2/2 | 0/2/2 |
| notes-partial 1920x1080 | input-placeholder | 540/904/365 | 540/905/366 | 540/909/370 | 0/1/1 | 0/5/5 |
| notes-partial 1920x1080 | add-button | 1520/1691/172 | 1523/1691/169 | 1523/1691/169 | 3/0/3 | 3/0/3 |
| notes-partial 1920x1080 | main-ribbon | 467/786/320 | 467/786/320 | 467/786/320 | 0/0/0 | 0/0/0 |
| notes-partial 1920x1080 | task-page | 1009/1067/59 | 1008/1067/60 | 1008/1067/60 | 1/0/1 | 1/0/1 |
| notes-partial 1920x1080 | task-1 | 556/1050/495 | 556/1050/495 | 556/1050/495 | 0/0/0 | 0/0/0 |
| notes-partial 1920x1080 | task-2 | 551/1054/504 | 551/1054/504 | 551/1054/504 | 0/0/0 | 0/0/0 |
| notes-partial 1920x1080 | task-3 | 557/851/295 | 557/852/296 | 557/852/296 | 0/1/1 | 0/1/1 |
| notes-partial 1920x1080 | task-4 | 555/898/344 | 555/901/347 | 555/906/352 | 0/3/3 | 0/8/8 |
| notes-partial 1920x1080 | summary-ribbon | 1233/1470/238 | 1233/1470/238 | 1233/1470/238 | 0/0/0 | 0/0/0 |
| notes-partial 1920x1080 | counter | 1256/1435/180 | 1255/1436/182 | 1255/1436/182 | 1/1/2 | 1/1/2 |
| notes-partial 1920x1080 | summary-tasks | 1481/1584/104 | 1481/1585/105 | 1481/1586/106 | 0/1/1 | 0/2/2 |
| notes-partial 1920x1080 | summary-completed | 1482/1638/157 | 1482/1640/159 | 1482/1641/160 | 0/2/2 | 0/3/3 |
| notes-partial 1920x1080 | notes-title | 1261/1430/170 | 1258/1455/198 | 1258/1455/198 | 3/25/28 | 3/25/28 |
| notes-partial 1920x1080 | notes-count | 1289/1423/135 | 1290/1424/135 | 1290/1423/134 | 1/1/0 | 1/0/1 |
| notes-partial 1920x1080 | note-1 | 1267/1436/170 | 1267/1437/171 | 1272/1430/159 | 0/1/1 | 5/6/11 |
| notes-partial 1920x1080 | achievement-title | 1527/1686/160 | 1527/1685/159 | 1527/1686/160 | 0/1/1 | 0/0/0 |
| notes-partial 1920x1080 | achievement-state | 1533/1678/146 | 1533/1678/146 | 1532/1679/148 | 0/0/0 | 1/1/2 |
| notes-partial 1920x1080 | footer | 469/1022/554 | 469/1026/558 | 469/1029/561 | 0/4/4 | 0/7/7 |

## Hipóteses de arredondamento

| Hipótese | Textos | Erro absoluto médio | Até 0,5 px | p95 | Máx. |
|---|---:|---:|---:|---:|---:|
| Soma dos avanços por glifo arredondados | 156 | 0.000 | 156 | 0.000 | 0.000 |
| Teto da largura total | 156 | 0.769 | 70 | 2.000 | 3.000 |

A regra de avanço arredondado por glifo foi aprovada e implementada; o teste confirma duas passadas globais (todos strokes antes dos fills), alinhamento, ajuste e elipses usando a largura arredondada.

## Diagnóstico dos recortes solicitados

Medições das regiões nomeadas no pedido (task-5-title foi reclassificada como espaço livre):

| Estado/tamanho | Região solicitada | Erro médio/canal | p95 | Máx. | Pixels >16 | Pixels >48 |
|---|---|---:|---:|---:|---:|---:|
| observers-notes-max 1397x742 | observer-1-toggle | 3.035 | 14 | 37 | 4.11% | 0.00% |
| observers-notes-max 1397x742 | observer-1-title | 7.502 | 59 | 230 | 9.19% | 6.10% |
| observers-notes-max 1397x742 | observer-1-description | 8.760 | 62 | 151 | 13.10% | 7.18% |
| observers-notes-max 1397x742 | observer-3-title | 9.799 | 76 | 230 | 11.34% | 7.49% |
| observers-notes-max 1397x742 | note-1-card | 8.800 | 60 | 160 | 13.84% | 6.32% |
| observers-notes-max 1397x742 | note-1-text | 8.516 | 57 | 160 | 13.38% | 6.07% |
| observers-notes-max 1397x742 | note-3-text | 11.559 | 85 | 187 | 15.38% | 8.00% |
| tasks-notes-max 1920x1080 | task-5-title (métrica anterior) | 11.989 | 52 | 146 | 18.07% | 5.51% |
| notes-partial 1397x742 | task-5-title (métrica anterior) | 15.849 | 73 | 147 | 23.17% | 10.18% |

| Região solicitada | Diagnóstico e ação |
|---|---|
| observer-1-toggle | Web usava sprite maior e deslocado; bounds corrigidos para MainScene.toggleRect do Java. |
| observer-1-title / description e observer-3-title | Web usava centerY Java como baseline; convertido para baseline centrado pela métrica da fonte. |
| note-1-card / note-1-text | Web usava shadowBlur aproximado e omitia as hachuras da fita; Canvas agora reproduz o kernel gaussiano 5×5 e a fita hachurada Java. O erro restante é de rasterização. |
| note-3-text | Após o avanço arredondado, Java e Web mostram pass…; o recorte confirma o mesmo prefixo e reticências. A diferença residual é de rasterização. |
| task-5-title (tasks-notes-max, notes-partial) | Métrica incorreta: esses estados têm quatro tarefas; a quinta linha é um espaço livre. O catálogo não deve chamar seu texto de título de tarefa. |

Os arquivos diagnostic-*-3x.png mostram **Java | Web | diff**, ampliados 3×. A referência Java não contém foco nem hover: os modelos têm editingId vazio, sem caret e sem interação ativa. Nenhuma referência Java foi alterada para esconder esses estados.

## Sinal de prontidão e origem da geometria

Playwright aguarda o atributo data-visual-state da fixture e canvas.dataset.ready === true. O app só marca o canvas pronto depois que MainScene.paint termina; a comparação não usa espera fixa.

As medidas web vieram diretamente do código Java: toggle via MainScene.toggleRect (tw=0,95h, centro x=maxX−1,05h); checkbox via checkRect (size=0,55h, centerX=x+0,67h); exclusão via closeRect (0,50h, ancorado a maxX−0,95h); textos de observador via TextPainter.left nos centros y+0,40h e y+0,66h. Não foram ajustadas visualmente; nenhum layout Java foi alterado nesta rodada.

## Rodapé e SliceRenderer

Java carrega Cloud Soft Bold; verificação com JDK 17: · usa o glyph ID 322 e ✓ e ✔ usam o mesmo glyph ID 354, portanto os três são desenhados pela Cloud Soft sem fallback. Java substitui ✓ por ✔ antes de pintar o rodapé. A Web faz a mesma substituição; as medidas Canvas estão em measurements.json. O desenho usa o mesmo glifo; Java2D e Canvas ainda diferem levemente na rasterização.

| Glifo | Web largura | Web caixa de tinta | Java Cloud Soft |
|---|---:|---:|---|
| · | 3.87 px | 3.00 px | ID 322 |
| ✓ | 15.85 px | 16.00 px | ID 354 |
| ✔ | 16.94 px | 17.00 px | ID 354 |

O Java usa SliceRenderer horizontal de três fatias e quatro SliceSpec; “nove partes” no documento de decisões foi um engano. A porta fiel de três fatias está aprovada.

As caixas de tinta comparam Java e Web antes e depois nas 312 combinações texto/tamanho; médias, p95 e máximos absolutos estão em pixels. As larguras de texto depois da alteração têm erro 0 nos 156 textos. A alteração aprovada no TextPainter mede avanço por code point arredondado, faz uma passada global de stroke e uma passada global de fill, e usa essa métrica para alinhamento, ajuste e reticências. Não houve mudanças nas referências ou em assets. Os dados completos ficam em [measurements.json](measurements.json), com a medição anterior preservada em [measurements-before.json](pre-glyph-advance/measurements-before.json).

![worst-01-history-notes-max-1397x742.png](worst-01-history-notes-max-1397x742.png)

![worst-02-history-notes-max-1920x1080.png](worst-02-history-notes-max-1920x1080.png)

![worst-03-history-notes-max-1920x1080.png](worst-03-history-notes-max-1920x1080.png)

![worst-04-history-notes-max-1920x1080.png](worst-04-history-notes-max-1920x1080.png)

![worst-05-history-notes-max-1397x742.png](worst-05-history-notes-max-1397x742.png)

![worst-06-notes-partial-1397x742.png](worst-06-notes-partial-1397x742.png)

![worst-07-history-notes-max-1920x1080.png](worst-07-history-notes-max-1920x1080.png)

![worst-08-history-notes-max-1397x742.png](worst-08-history-notes-max-1397x742.png)

![worst-09-history-notes-max-1397x742.png](worst-09-history-notes-max-1397x742.png)

![worst-10-history-notes-max-1397x742.png](worst-10-history-notes-max-1397x742.png)

![diagnostic-observers-notes-max-observer-1-toggle-1397x742-3x.png](diagnostic-observers-notes-max-observer-1-toggle-1397x742-3x.png)

![diagnostic-observers-notes-max-observer-1-title-1397x742-3x.png](diagnostic-observers-notes-max-observer-1-title-1397x742-3x.png)

![diagnostic-observers-notes-max-observer-1-description-1397x742-3x.png](diagnostic-observers-notes-max-observer-1-description-1397x742-3x.png)

![diagnostic-observers-notes-max-observer-3-title-1397x742-3x.png](diagnostic-observers-notes-max-observer-3-title-1397x742-3x.png)

![diagnostic-observers-notes-max-note-1-card-1397x742-3x.png](diagnostic-observers-notes-max-note-1-card-1397x742-3x.png)

![diagnostic-observers-notes-max-note-1-text-1397x742-3x.png](diagnostic-observers-notes-max-note-1-text-1397x742-3x.png)

![diagnostic-observers-notes-max-note-3-text-1397x742-3x.png](diagnostic-observers-notes-max-note-3-text-1397x742-3x.png)

![diagnostic-tasks-notes-max-task-5-title-1920x1080-3x.png](diagnostic-tasks-notes-max-task-5-title-1920x1080-3x.png)

![diagnostic-notes-partial-task-5-title-1397x742-3x.png](diagnostic-notes-partial-task-5-title-1397x742-3x.png)

![diagnostic-tasks-notes-max-footer-message-1397x742-3x.png](diagnostic-tasks-notes-max-footer-message-1397x742-3x.png)
