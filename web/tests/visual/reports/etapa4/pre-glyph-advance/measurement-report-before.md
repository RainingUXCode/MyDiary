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
| history-notes-max 1397x742 | history-clear-label | com texto | 43.440 | 187 | 187 | 43.56% | 31.17% | 90.95% |
| history-notes-max 1920x1080 | history-clear-label | com texto | 36.097 | 187 | 187 | 37.58% | 26.13% | 82.26% |
| history-notes-max 1920x1080 | history-2-time | com texto | 36.010 | 200 | 200 | 32.62% | 23.58% | 36.62% |
| tasks-six 1397x742 | summary-ribbon | com texto | 33.143 | 188 | 210 | 38.01% | 23.73% | 87.05% |
| notes-partial 1397x742 | summary-ribbon | com texto | 33.143 | 188 | 210 | 38.01% | 23.73% | 87.05% |
| history-notes-max 1920x1080 | history-3-time | com texto | 32.802 | 199 | 200 | 30.35% | 22.08% | 34.39% |
| tasks-six 1397x742 | nav-record-button | sem texto | 32.646 | 184 | 241 | 32.44% | 20.92% | 82.99% |
| tasks-six 1397x742 | nav-record-icon | sem texto | 32.646 | 184 | 241 | 32.44% | 20.92% | 82.99% |
| tasks-six 1397x742 | nav-record-label | com texto | 32.646 | 184 | 241 | 32.44% | 20.92% | 82.99% |
| notes-partial 1397x742 | nav-record-button | sem texto | 32.646 | 184 | 241 | 32.44% | 20.92% | 82.99% |

## Total por estado/tamanho

| Estado/tamanho | Erro médio/canal | p95 | Máx. | Pixels >16 | Pixels >48 | Diferença estrita (info) |
|---|---:|---:|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | 6.825 | 41 | 250 | 7.95% | 4.37% | 37.18% |
| tasks-notes-max 1920x1080 | 6.729 | 34 | 246 | 7.05% | 3.83% | 62.33% |
| observers-notes-max 1397x742 | 6.210 | 32 | 250 | 6.76% | 4.08% | 35.26% |
| observers-notes-max 1920x1080 | 6.354 | 28 | 246 | 6.09% | 3.69% | 60.75% |
| history-notes-max 1397x742 | 6.959 | 42 | 250 | 7.40% | 4.53% | 35.35% |
| history-notes-max 1920x1080 | 7.380 | 44 | 246 | 6.86% | 4.72% | 60.58% |
| tasks-six 1397x742 | 7.273 | 50 | 250 | 8.07% | 5.13% | 35.83% |
| tasks-six 1920x1080 | 7.188 | 44 | 246 | 7.03% | 4.71% | 60.39% |
| observers-one-off 1397x742 | 6.080 | 31 | 250 | 6.64% | 4.01% | 35.17% |
| observers-one-off 1920x1080 | 6.197 | 26 | 246 | 5.93% | 3.59% | 60.66% |
| notes-partial 1397x742 | 7.414 | 49 | 250 | 8.29% | 5.13% | 37.47% |
| notes-partial 1920x1080 | 7.166 | 42 | 246 | 7.11% | 4.59% | 62.67% |

## Distribuição do erro médio/canal

| Viewport | Tipo | Regiões | Mín. | Mediana | p95 | Máx. |
|---|---|---:|---:|---:|---:|---:|
| 1397x742 | sem texto | 182 | 0.607 | 12.524 | 31.599 | 32.646 |
| 1397x742 | com texto | 166 | 4.612 | 14.280 | 31.869 | 43.440 |
| 1920x1080 | sem texto | 182 | 0.603 | 11.573 | 28.217 | 29.907 |
| 1920x1080 | com texto | 166 | 4.401 | 14.322 | 29.907 | 36.097 |

## Larguras Java versus Web (156 textos únicos, escala lógica)

| Estado | Região/texto | Java px | Web px | Diferença px |
| --- | --- | ---: | ---: | ---: |
| tasks-notes-max | logo-observer: Observer | 176.00 | 175.98 | -0.02 |
| tasks-notes-max | logo-notes: Notes | 84.00 | 83.51 | -0.49 |
| tasks-notes-max | nav-list: LIST | 59.00 | 58.51 | -0.49 |
| tasks-notes-max | nav-observers: ALERTS | 93.00 | 92.51 | -0.49 |
| tasks-notes-max | nav-history: RECORD | 91.00 | 90.96 | -0.04 |
| tasks-notes-max | input-placeholder: Escreva uma nova tarefa... | 271.00 | 268.24 | -2.76 |
| tasks-notes-max | add-button: + ADD | 89.00 | 89.86 | 0.86 |
| tasks-notes-max | main-ribbon: Tarefas | 106.00 | 106.79 | 0.79 |
| tasks-notes-max | task-page: 1/1 | 48.00 | 47.66 | -0.34 |
| tasks-notes-max | task-1: Estudar o Observer | 213.00 | 211.79 | -1.21 |
| tasks-notes-max | task-2: Desenhar o diagrama | 234.00 | 231.76 | -2.24 |
| tasks-notes-max | task-3: Escrever o README | 217.00 | 217.53 | 0.53 |
| tasks-notes-max | task-4: Ensaiar a apresentação | 258.00 | 254.65 | -3.35 |
| tasks-notes-max | summary-ribbon: Resumo | 112.00 | 112.34 | 0.34 |
| tasks-notes-max | counter: 2 de 4 | 84.00 | 83.10 | -0.90 |
| tasks-notes-max | summary-tasks: tarefas | 79.00 | 77.41 | -1.59 |
| tasks-notes-max | summary-completed: concluídas | 119.00 | 117.90 | -1.10 |
| tasks-notes-max | notes-title: Little Notes | 125.00 | 125.21 | 0.21 |
| tasks-notes-max | notes-count: 3 bilhetinhos | 109.00 | 108.86 | -0.14 |
| tasks-notes-max | note-1: Você está indo muito bem! | 195.00 | 194.55 | -0.45 |
| tasks-notes-max | note-2: Respire fundo e continue. | 186.00 | 184.68 | -1.32 |
| tasks-notes-max | note-3: Pequenos passos também contam. | 250.00 | 248.55 | -1.45 |
| tasks-notes-max | achievement-title: 16/16 marcos | 152.00 | 150.47 | -1.53 |
| tasks-notes-max | achievement-state: todas desbloqueadas | 174.00 | 176.13 | 2.13 |
| tasks-notes-max | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 406.72 | -2.28 |
| observers-notes-max | logo-observer: Observer | 176.00 | 175.98 | -0.02 |
| observers-notes-max | logo-notes: Notes | 84.00 | 83.51 | -0.49 |
| observers-notes-max | nav-list: LIST | 59.00 | 58.51 | -0.49 |
| observers-notes-max | nav-observers: ALERTS | 93.00 | 92.51 | -0.49 |
| observers-notes-max | nav-history: RECORD | 91.00 | 90.96 | -0.04 |
| observers-notes-max | input-placeholder: Escreva uma nova tarefa... | 271.00 | 268.24 | -2.76 |
| observers-notes-max | add-button: + ADD | 89.00 | 89.86 | 0.86 |
| observers-notes-max | main-ribbon: Observadores | 186.00 | 184.56 | -1.44 |
| observers-notes-max | observer-title-1: Histórico | 92.00 | 91.78 | -0.22 |
| observers-notes-max | observer-description-1: Registra cada evento | 161.00 | 160.76 | -0.24 |
| observers-notes-max | observer-title-2: Contador | 94.00 | 93.83 | -0.17 |
| observers-notes-max | observer-description-2: Conta tarefas concluídas | 191.00 | 190.69 | -0.31 |
| observers-notes-max | observer-title-3: Conquistas | 113.00 | 112.55 | -0.45 |
| observers-notes-max | observer-description-3: Premia marcos de progresso | 219.00 | 217.90 | -1.10 |
| observers-notes-max | summary-ribbon: Resumo | 112.00 | 112.34 | 0.34 |
| observers-notes-max | counter: 2 de 4 | 84.00 | 83.10 | -0.90 |
| observers-notes-max | summary-tasks: tarefas | 79.00 | 77.41 | -1.59 |
| observers-notes-max | summary-completed: concluídas | 119.00 | 117.90 | -1.10 |
| observers-notes-max | notes-title: Little Notes | 125.00 | 125.21 | 0.21 |
| observers-notes-max | notes-count: 3 bilhetinhos | 109.00 | 108.86 | -0.14 |
| observers-notes-max | note-1: Você está indo muito bem! | 195.00 | 194.55 | -0.45 |
| observers-notes-max | note-2: Respire fundo e continue. | 186.00 | 184.68 | -1.32 |
| observers-notes-max | note-3: Pequenos passos também contam. | 250.00 | 248.55 | -1.45 |
| observers-notes-max | achievement-title: 16/16 marcos | 152.00 | 150.47 | -1.53 |
| observers-notes-max | achievement-state: todas desbloqueadas | 174.00 | 176.13 | 2.13 |
| observers-notes-max | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 406.72 | -2.28 |
| history-notes-max | logo-observer: Observer | 176.00 | 175.98 | -0.02 |
| history-notes-max | logo-notes: Notes | 84.00 | 83.51 | -0.49 |
| history-notes-max | nav-list: LIST | 59.00 | 58.51 | -0.49 |
| history-notes-max | nav-observers: ALERTS | 93.00 | 92.51 | -0.49 |
| history-notes-max | nav-history: RECORD | 91.00 | 90.96 | -0.04 |
| history-notes-max | input-placeholder: Escreva uma nova tarefa... | 271.00 | 268.24 | -2.76 |
| history-notes-max | add-button: + ADD | 89.00 | 89.86 | 0.86 |
| history-notes-max | main-ribbon: Histórico | 129.00 | 129.33 | 0.33 |
| history-notes-max | history-clear: CLEAR | 74.00 | 73.20 | -0.80 |
| history-notes-max | history-time-1: 21:40 | 43.00 | 42.71 | -0.29 |
| history-notes-max | history-text-1: Concluída: Desenhar o diagrama | 302.00 | 299.15 | -2.85 |
| history-notes-max | history-time-2: 21:32 | 43.00 | 42.71 | -0.29 |
| history-notes-max | history-text-2: Concluída: Estudar o Observer | 283.00 | 282.25 | -0.75 |
| history-notes-max | history-time-3: 21:20 | 43.00 | 42.71 | -0.29 |
| history-notes-max | history-text-3: Criada: Ensaiar a apresentação | 289.00 | 285.28 | -3.72 |
| history-notes-max | history-time-4: 21:15 | 43.00 | 42.71 | -0.29 |
| history-notes-max | history-text-4: Criada: Escrever o README | 254.00 | 253.87 | -0.13 |
| history-notes-max | summary-ribbon: Resumo | 112.00 | 112.34 | 0.34 |
| history-notes-max | counter: 2 de 4 | 84.00 | 83.10 | -0.90 |
| history-notes-max | summary-tasks: tarefas | 79.00 | 77.41 | -1.59 |
| history-notes-max | summary-completed: concluídas | 119.00 | 117.90 | -1.10 |
| history-notes-max | notes-title: Little Notes | 125.00 | 125.21 | 0.21 |
| history-notes-max | notes-count: 3 bilhetinhos | 109.00 | 108.86 | -0.14 |
| history-notes-max | note-1: Você está indo muito bem! | 195.00 | 194.55 | -0.45 |
| history-notes-max | note-2: Respire fundo e continue. | 186.00 | 184.68 | -1.32 |
| history-notes-max | note-3: Pequenos passos também contam. | 250.00 | 248.55 | -1.45 |
| history-notes-max | achievement-title: 16/16 marcos | 152.00 | 150.47 | -1.53 |
| history-notes-max | achievement-state: todas desbloqueadas | 174.00 | 176.13 | 2.13 |
| history-notes-max | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 406.72 | -2.28 |
| tasks-six | logo-observer: Observer | 176.00 | 175.98 | -0.02 |
| tasks-six | logo-notes: Notes | 84.00 | 83.51 | -0.49 |
| tasks-six | nav-list: LIST | 59.00 | 58.51 | -0.49 |
| tasks-six | nav-observers: ALERTS | 93.00 | 92.51 | -0.49 |
| tasks-six | nav-history: RECORD | 91.00 | 90.96 | -0.04 |
| tasks-six | input-placeholder: Escreva uma nova tarefa... | 271.00 | 268.24 | -2.76 |
| tasks-six | add-button: + ADD | 89.00 | 89.86 | 0.86 |
| tasks-six | main-ribbon: Tarefas | 106.00 | 106.79 | 0.79 |
| tasks-six | task-page: 1/1 | 48.00 | 47.66 | -0.34 |
| tasks-six | task-1: Concluída: revisar o caderno | 316.00 | 314.52 | -1.48 |
| tasks-six | task-2: Planejar a próxima semana | 299.00 | 295.87 | -3.13 |
| tasks-six | task-3: Uma tarefa com um título longo que precisa terminar em reticências | 761.00 | 758.91 | -2.09 |
| tasks-six | task-4: Enviar os apontamentos | 266.00 | 265.20 | -0.80 |
| tasks-six | task-5: Ler as anotações | 190.00 | 187.56 | -2.44 |
| tasks-six | task-6: Preparar um resumo | 224.00 | 222.81 | -1.19 |
| tasks-six | summary-ribbon: Resumo | 112.00 | 112.34 | 0.34 |
| tasks-six | counter: 3 de 6 | 84.00 | 83.10 | -0.90 |
| tasks-six | summary-tasks: tarefas | 79.00 | 77.41 | -1.59 |
| tasks-six | summary-completed: concluídas | 119.00 | 117.90 | -1.10 |
| tasks-six | notes-title: Little Notes | 125.00 | 125.21 | 0.21 |
| tasks-six | notes-count: 3 bilhetinhos | 109.00 | 108.86 | -0.14 |
| tasks-six | note-1: Você está indo muito bem! | 195.00 | 194.55 | -0.45 |
| tasks-six | note-2: Respire fundo e continue. | 186.00 | 184.68 | -1.32 |
| tasks-six | note-3: Pequenos passos também contam. | 250.00 | 248.55 | -1.45 |
| tasks-six | achievement-title: Conquistas | 118.00 | 117.67 | -0.33 |
| tasks-six | achievement-state: algumas ainda | 116.00 | 117.76 | 1.76 |
| tasks-six | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 406.72 | -2.28 |
| observers-one-off | logo-observer: Observer | 176.00 | 175.98 | -0.02 |
| observers-one-off | logo-notes: Notes | 84.00 | 83.51 | -0.49 |
| observers-one-off | nav-list: LIST | 59.00 | 58.51 | -0.49 |
| observers-one-off | nav-observers: ALERTS | 93.00 | 92.51 | -0.49 |
| observers-one-off | nav-history: RECORD | 91.00 | 90.96 | -0.04 |
| observers-one-off | input-placeholder: Escreva uma nova tarefa... | 271.00 | 268.24 | -2.76 |
| observers-one-off | add-button: + ADD | 89.00 | 89.86 | 0.86 |
| observers-one-off | main-ribbon: Observadores | 186.00 | 184.56 | -1.44 |
| observers-one-off | observer-title-1: Histórico | 92.00 | 91.78 | -0.22 |
| observers-one-off | observer-description-1: Registra cada evento | 161.00 | 160.76 | -0.24 |
| observers-one-off | observer-title-2: Contador | 94.00 | 93.83 | -0.17 |
| observers-one-off | observer-description-2: Conta tarefas concluídas | 191.00 | 190.69 | -0.31 |
| observers-one-off | observer-title-3: Conquistas | 113.00 | 112.55 | -0.45 |
| observers-one-off | observer-description-3: Premia marcos de progresso | 219.00 | 217.90 | -1.10 |
| observers-one-off | summary-ribbon: Resumo | 112.00 | 112.34 | 0.34 |
| observers-one-off | counter: 2 de 4 | 84.00 | 83.10 | -0.90 |
| observers-one-off | summary-tasks: tarefas | 79.00 | 77.41 | -1.59 |
| observers-one-off | summary-completed: concluídas | 119.00 | 117.90 | -1.10 |
| observers-one-off | notes-title: Little Notes | 125.00 | 125.21 | 0.21 |
| observers-one-off | notes-count: 3 bilhetinhos | 109.00 | 108.86 | -0.14 |
| observers-one-off | note-1: Você está indo muito bem! | 195.00 | 194.55 | -0.45 |
| observers-one-off | note-2: Respire fundo e continue. | 186.00 | 184.68 | -1.32 |
| observers-one-off | note-3: Pequenos passos também contam. | 250.00 | 248.55 | -1.45 |
| observers-one-off | achievement-title: Conquistas | 118.00 | 117.67 | -0.33 |
| observers-one-off | achievement-state: algumas ainda | 116.00 | 117.76 | 1.76 |
| observers-one-off | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 406.72 | -2.28 |
| notes-partial | logo-observer: Observer | 176.00 | 175.98 | -0.02 |
| notes-partial | logo-notes: Notes | 84.00 | 83.51 | -0.49 |
| notes-partial | nav-list: LIST | 59.00 | 58.51 | -0.49 |
| notes-partial | nav-observers: ALERTS | 93.00 | 92.51 | -0.49 |
| notes-partial | nav-history: RECORD | 91.00 | 90.96 | -0.04 |
| notes-partial | input-placeholder: Escreva uma nova tarefa... | 271.00 | 268.24 | -2.76 |
| notes-partial | add-button: + ADD | 89.00 | 89.86 | 0.86 |
| notes-partial | main-ribbon: Tarefas | 106.00 | 106.79 | 0.79 |
| notes-partial | task-page: 1/1 | 48.00 | 47.66 | -0.34 |
| notes-partial | task-1: Estudar o Observer | 213.00 | 211.79 | -1.21 |
| notes-partial | task-2: Desenhar o diagrama | 234.00 | 231.76 | -2.24 |
| notes-partial | task-3: Escrever o README | 217.00 | 217.53 | 0.53 |
| notes-partial | task-4: Ensaiar a apresentação | 258.00 | 254.65 | -3.35 |
| notes-partial | summary-ribbon: Resumo | 112.00 | 112.34 | 0.34 |
| notes-partial | counter: 2 de 4 | 84.00 | 83.10 | -0.90 |
| notes-partial | summary-tasks: tarefas | 79.00 | 77.41 | -1.59 |
| notes-partial | summary-completed: concluídas | 119.00 | 117.90 | -1.10 |
| notes-partial | notes-title: Little Notes | 125.00 | 125.21 | 0.21 |
| notes-partial | notes-count: 1 bilhetinho | 100.00 | 100.12 | 0.12 |
| notes-partial | note-1: Lembrar de celebrar as pequenas vitórias. | 304.00 | 302.57 | -1.43 |
| notes-partial | achievement-title: Conquistas | 118.00 | 117.67 | -0.33 |
| notes-partial | achievement-state: 4/16 marcos | 109.00 | 106.97 | -2.03 |
| notes-partial | footer: 21:40 · ✓ Concluída: Desenhar o diagrama | 409.00 | 406.72 | -2.28 |

## Caixas de tinta (312 combinações texto/tamanho)

| Estado/tamanho | Texto | Java esquerda | Java direita | Web esquerda | Web direita |
|---|---|---:|---:|---:|---:|
| tasks-notes-max 1397x742 | logo-observer | 141 | 284 | 141 | 284 |
| tasks-notes-max 1397x742 | logo-notes | 163 | 265 | 163 | 265 |
| tasks-notes-max 1397x742 | nav-list | 199 | 290 | 199 | 290 |
| tasks-notes-max 1397x742 | nav-observers | 198 | 294 | 198 | 294 |
| tasks-notes-max 1397x742 | nav-history | 197 | 299 | 197 | 287 |
| tasks-notes-max 1397x742 | input-placeholder | 393 | 661 | 393 | 658 |
| tasks-notes-max 1397x742 | add-button | 1106 | 1230 | 1108 | 1226 |
| tasks-notes-max 1397x742 | main-ribbon | 340 | 572 | 340 | 572 |
| tasks-notes-max 1397x742 | task-page | 733 | 787 | 734 | 787 |
| tasks-notes-max 1397x742 | task-1 | 404 | 764 | 404 | 764 |
| tasks-notes-max 1397x742 | task-2 | 401 | 767 | 401 | 767 |
| tasks-notes-max 1397x742 | task-3 | 405 | 619 | 405 | 620 |
| tasks-notes-max 1397x742 | task-4 | 404 | 658 | 404 | 655 |
| tasks-notes-max 1397x742 | summary-ribbon | 897 | 1070 | 897 | 1070 |
| tasks-notes-max 1397x742 | counter | 913 | 1043 | 913 | 1044 |
| tasks-notes-max 1397x742 | summary-tasks | 1078 | 1154 | 1077 | 1153 |
| tasks-notes-max 1397x742 | summary-completed | 1078 | 1194 | 1078 | 1193 |
| tasks-notes-max 1397x742 | notes-title | 918 | 1040 | 916 | 1058 |
| tasks-notes-max 1397x742 | notes-count | 934 | 1040 | 934 | 1040 |
| tasks-notes-max 1397x742 | note-1 | 926 | 1040 | 926 | 1040 |
| tasks-notes-max 1397x742 | note-2 | 923 | 1044 | 924 | 1043 |
| tasks-notes-max 1397x742 | note-3 | 926 | 1041 | 922 | 1045 |
| tasks-notes-max 1397x742 | achievement-title | 1098 | 1239 | 1095 | 1242 |
| tasks-notes-max 1397x742 | achievement-state | 1094 | 1243 | 1085 | 1251 |
| tasks-notes-max 1397x742 | footer | 342 | 749 | 342 | 746 |
| tasks-notes-max 1920x1080 | logo-observer | 193 | 390 | 193 | 390 |
| tasks-notes-max 1920x1080 | logo-notes | 224 | 365 | 224 | 365 |
| tasks-notes-max 1920x1080 | nav-list | 274 | 399 | 274 | 399 |
| tasks-notes-max 1920x1080 | nav-observers | 273 | 404 | 273 | 404 |
| tasks-notes-max 1920x1080 | nav-history | 272 | 411 | 272 | 409 |
| tasks-notes-max 1920x1080 | input-placeholder | 540 | 904 | 540 | 905 |
| tasks-notes-max 1920x1080 | add-button | 1520 | 1691 | 1523 | 1691 |
| tasks-notes-max 1920x1080 | main-ribbon | 467 | 786 | 467 | 786 |
| tasks-notes-max 1920x1080 | task-page | 1009 | 1067 | 1008 | 1067 |
| tasks-notes-max 1920x1080 | task-1 | 556 | 1050 | 556 | 1050 |
| tasks-notes-max 1920x1080 | task-2 | 551 | 1054 | 551 | 1054 |
| tasks-notes-max 1920x1080 | task-3 | 557 | 851 | 557 | 852 |
| tasks-notes-max 1920x1080 | task-4 | 555 | 898 | 555 | 901 |
| tasks-notes-max 1920x1080 | summary-ribbon | 1233 | 1470 | 1233 | 1470 |
| tasks-notes-max 1920x1080 | counter | 1256 | 1435 | 1255 | 1436 |
| tasks-notes-max 1920x1080 | summary-tasks | 1481 | 1584 | 1481 | 1584 |
| tasks-notes-max 1920x1080 | summary-completed | 1482 | 1638 | 1482 | 1640 |
| tasks-notes-max 1920x1080 | notes-title | 1261 | 1430 | 1258 | 1455 |
| tasks-notes-max 1920x1080 | notes-count | 1283 | 1430 | 1283 | 1491 |
| tasks-notes-max 1920x1080 | note-1 | 1273 | 1430 | 1272 | 1431 |
| tasks-notes-max 1920x1080 | note-2 | 1269 | 1434 | 1269 | 1434 |
| tasks-notes-max 1920x1080 | note-3 | 1268 | 1435 | 1267 | 1436 |
| tasks-notes-max 1920x1080 | achievement-title | 1507 | 1706 | 1506 | 1708 |
| tasks-notes-max 1920x1080 | achievement-state | 1505 | 1706 | 1491 | 1720 |
| tasks-notes-max 1920x1080 | footer | 469 | 1022 | 469 | 1026 |
| observers-notes-max 1397x742 | logo-observer | 141 | 284 | 141 | 284 |
| observers-notes-max 1397x742 | logo-notes | 163 | 265 | 163 | 265 |
| observers-notes-max 1397x742 | nav-list | 199 | 290 | 199 | 290 |
| observers-notes-max 1397x742 | nav-observers | 198 | 294 | 198 | 294 |
| observers-notes-max 1397x742 | nav-history | 197 | 299 | 197 | 287 |
| observers-notes-max 1397x742 | input-placeholder | 393 | 661 | 393 | 658 |
| observers-notes-max 1397x742 | add-button | 1106 | 1230 | 1108 | 1226 |
| observers-notes-max 1397x742 | main-ribbon | 340 | 572 | 340 | 572 |
| observers-notes-max 1397x742 | observer-title-1 | 437 | 525 | 437 | 525 |
| observers-notes-max 1397x742 | observer-description-1 | 437 | 594 | 436 | 595 |
| observers-notes-max 1397x742 | observer-title-2 | 437 | 528 | 437 | 528 |
| observers-notes-max 1397x742 | observer-description-2 | 436 | 625 | 436 | 625 |
| observers-notes-max 1397x742 | observer-title-3 | 437 | 546 | 437 | 546 |
| observers-notes-max 1397x742 | observer-description-3 | 437 | 652 | 436 | 652 |
| observers-notes-max 1397x742 | summary-ribbon | 897 | 1070 | 897 | 1070 |
| observers-notes-max 1397x742 | counter | 913 | 1043 | 913 | 1044 |
| observers-notes-max 1397x742 | summary-tasks | 1078 | 1154 | 1077 | 1153 |
| observers-notes-max 1397x742 | summary-completed | 1078 | 1194 | 1078 | 1193 |
| observers-notes-max 1397x742 | notes-title | 918 | 1040 | 916 | 1058 |
| observers-notes-max 1397x742 | notes-count | 934 | 1040 | 934 | 1040 |
| observers-notes-max 1397x742 | note-1 | 926 | 1040 | 926 | 1040 |
| observers-notes-max 1397x742 | note-2 | 923 | 1044 | 924 | 1043 |
| observers-notes-max 1397x742 | note-3 | 926 | 1041 | 922 | 1045 |
| observers-notes-max 1397x742 | achievement-title | 1098 | 1239 | 1095 | 1242 |
| observers-notes-max 1397x742 | achievement-state | 1094 | 1243 | 1085 | 1251 |
| observers-notes-max 1397x742 | footer | 342 | 749 | 342 | 746 |
| observers-notes-max 1920x1080 | logo-observer | 193 | 390 | 193 | 390 |
| observers-notes-max 1920x1080 | logo-notes | 224 | 365 | 224 | 365 |
| observers-notes-max 1920x1080 | nav-list | 274 | 399 | 274 | 399 |
| observers-notes-max 1920x1080 | nav-observers | 273 | 404 | 273 | 404 |
| observers-notes-max 1920x1080 | nav-history | 272 | 411 | 272 | 409 |
| observers-notes-max 1920x1080 | input-placeholder | 540 | 904 | 540 | 905 |
| observers-notes-max 1920x1080 | add-button | 1520 | 1691 | 1523 | 1691 |
| observers-notes-max 1920x1080 | main-ribbon | 467 | 786 | 467 | 786 |
| observers-notes-max 1920x1080 | observer-title-1 | 601 | 721 | 601 | 722 |
| observers-notes-max 1920x1080 | observer-description-1 | 600 | 817 | 600 | 818 |
| observers-notes-max 1920x1080 | observer-title-2 | 600 | 726 | 600 | 726 |
| observers-notes-max 1920x1080 | observer-description-2 | 600 | 860 | 600 | 859 |
| observers-notes-max 1920x1080 | observer-title-3 | 600 | 751 | 600 | 751 |
| observers-notes-max 1920x1080 | observer-description-3 | 600 | 892 | 600 | 896 |
| observers-notes-max 1920x1080 | summary-ribbon | 1233 | 1470 | 1233 | 1470 |
| observers-notes-max 1920x1080 | counter | 1256 | 1435 | 1255 | 1436 |
| observers-notes-max 1920x1080 | summary-tasks | 1481 | 1584 | 1481 | 1584 |
| observers-notes-max 1920x1080 | summary-completed | 1482 | 1638 | 1482 | 1640 |
| observers-notes-max 1920x1080 | notes-title | 1261 | 1430 | 1258 | 1455 |
| observers-notes-max 1920x1080 | notes-count | 1283 | 1430 | 1283 | 1491 |
| observers-notes-max 1920x1080 | note-1 | 1273 | 1430 | 1272 | 1431 |
| observers-notes-max 1920x1080 | note-2 | 1269 | 1434 | 1269 | 1434 |
| observers-notes-max 1920x1080 | note-3 | 1268 | 1435 | 1267 | 1436 |
| observers-notes-max 1920x1080 | achievement-title | 1507 | 1706 | 1506 | 1708 |
| observers-notes-max 1920x1080 | achievement-state | 1505 | 1706 | 1491 | 1720 |
| observers-notes-max 1920x1080 | footer | 469 | 1022 | 469 | 1026 |
| history-notes-max 1397x742 | logo-observer | 141 | 284 | 141 | 284 |
| history-notes-max 1397x742 | logo-notes | 163 | 265 | 163 | 265 |
| history-notes-max 1397x742 | nav-list | 199 | 290 | 199 | 290 |
| history-notes-max 1397x742 | nav-observers | 198 | 294 | 198 | 294 |
| history-notes-max 1397x742 | nav-history | 197 | 299 | 197 | 287 |
| history-notes-max 1397x742 | input-placeholder | 393 | 661 | 393 | 658 |
| history-notes-max 1397x742 | add-button | 1106 | 1230 | 1108 | 1226 |
| history-notes-max 1397x742 | main-ribbon | 340 | 572 | 340 | 572 |
| history-notes-max 1397x742 | history-clear | 741 | 817 | 741 | 817 |
| history-notes-max 1397x742 | history-time-1 | 375 | 416 | 375 | 416 |
| history-notes-max 1397x742 | history-text-1 | 452 | 750 | 452 | 748 |
| history-notes-max 1397x742 | history-time-2 | 372 | 413 | 373 | 413 |
| history-notes-max 1397x742 | history-text-2 | 446 | 727 | 446 | 726 |
| history-notes-max 1397x742 | history-time-3 | 374 | 415 | 374 | 415 |
| history-notes-max 1397x742 | history-text-3 | 450 | 736 | 450 | 732 |
| history-notes-max 1397x742 | history-time-4 | 373 | 414 | 373 | 414 |
| history-notes-max 1397x742 | history-text-4 | 448 | 700 | 448 | 699 |
| history-notes-max 1397x742 | summary-ribbon | 897 | 1070 | 897 | 1070 |
| history-notes-max 1397x742 | counter | 913 | 1043 | 913 | 1044 |
| history-notes-max 1397x742 | summary-tasks | 1078 | 1154 | 1077 | 1153 |
| history-notes-max 1397x742 | summary-completed | 1078 | 1194 | 1078 | 1193 |
| history-notes-max 1397x742 | notes-title | 918 | 1040 | 916 | 1058 |
| history-notes-max 1397x742 | notes-count | 934 | 1040 | 934 | 1040 |
| history-notes-max 1397x742 | note-1 | 926 | 1040 | 926 | 1040 |
| history-notes-max 1397x742 | note-2 | 923 | 1044 | 924 | 1043 |
| history-notes-max 1397x742 | note-3 | 926 | 1041 | 922 | 1045 |
| history-notes-max 1397x742 | achievement-title | 1098 | 1239 | 1095 | 1242 |
| history-notes-max 1397x742 | achievement-state | 1094 | 1243 | 1085 | 1251 |
| history-notes-max 1397x742 | footer | 342 | 749 | 342 | 746 |
| history-notes-max 1920x1080 | logo-observer | 193 | 390 | 193 | 390 |
| history-notes-max 1920x1080 | logo-notes | 224 | 365 | 224 | 365 |
| history-notes-max 1920x1080 | nav-list | 274 | 399 | 274 | 399 |
| history-notes-max 1920x1080 | nav-observers | 273 | 404 | 273 | 404 |
| history-notes-max 1920x1080 | nav-history | 272 | 411 | 272 | 409 |
| history-notes-max 1920x1080 | input-placeholder | 540 | 904 | 540 | 905 |
| history-notes-max 1920x1080 | add-button | 1520 | 1691 | 1523 | 1691 |
| history-notes-max 1920x1080 | main-ribbon | 467 | 786 | 467 | 786 |
| history-notes-max 1920x1080 | history-clear | 1018 | 1111 | 1018 | 1121 |
| history-notes-max 1920x1080 | history-time-1 | 515 | 572 | 516 | 572 |
| history-notes-max 1920x1080 | history-text-1 | 621 | 1028 | 621 | 1028 |
| history-notes-max 1920x1080 | history-time-2 | 511 | 568 | 512 | 568 |
| history-notes-max 1920x1080 | history-text-2 | 613 | 999 | 613 | 998 |
| history-notes-max 1920x1080 | history-time-3 | 514 | 571 | 514 | 570 |
| history-notes-max 1920x1080 | history-text-3 | 618 | 1012 | 618 | 1007 |
| history-notes-max 1920x1080 | history-time-4 | 512 | 569 | 513 | 569 |
| history-notes-max 1920x1080 | history-text-4 | 616 | 964 | 615 | 962 |
| history-notes-max 1920x1080 | summary-ribbon | 1233 | 1470 | 1233 | 1470 |
| history-notes-max 1920x1080 | counter | 1256 | 1435 | 1255 | 1436 |
| history-notes-max 1920x1080 | summary-tasks | 1481 | 1584 | 1481 | 1585 |
| history-notes-max 1920x1080 | summary-completed | 1482 | 1638 | 1482 | 1640 |
| history-notes-max 1920x1080 | notes-title | 1261 | 1430 | 1258 | 1455 |
| history-notes-max 1920x1080 | notes-count | 1283 | 1430 | 1283 | 1491 |
| history-notes-max 1920x1080 | note-1 | 1273 | 1430 | 1272 | 1431 |
| history-notes-max 1920x1080 | note-2 | 1269 | 1434 | 1269 | 1434 |
| history-notes-max 1920x1080 | note-3 | 1268 | 1435 | 1267 | 1436 |
| history-notes-max 1920x1080 | achievement-title | 1507 | 1706 | 1506 | 1708 |
| history-notes-max 1920x1080 | achievement-state | 1505 | 1706 | 1491 | 1720 |
| history-notes-max 1920x1080 | footer | 469 | 1022 | 469 | 1026 |
| tasks-six 1397x742 | logo-observer | 141 | 284 | 141 | 284 |
| tasks-six 1397x742 | logo-notes | 163 | 265 | 163 | 265 |
| tasks-six 1397x742 | nav-list | 199 | 290 | 199 | 290 |
| tasks-six 1397x742 | nav-observers | 198 | 294 | 198 | 294 |
| tasks-six 1397x742 | nav-history | 197 | 299 | 197 | 287 |
| tasks-six 1397x742 | input-placeholder | 393 | 661 | 393 | 658 |
| tasks-six 1397x742 | add-button | 1106 | 1230 | 1108 | 1226 |
| tasks-six 1397x742 | main-ribbon | 340 | 572 | 340 | 572 |
| tasks-six 1397x742 | task-page | 733 | 787 | 733 | 787 |
| tasks-six 1397x742 | task-1 | 404 | 764 | 404 | 764 |
| tasks-six 1397x742 | task-2 | 403 | 698 | 403 | 695 |
| tasks-six 1397x742 | task-3 | 403 | 765 | 403 | 765 |
| tasks-six 1397x742 | task-4 | 404 | 666 | 404 | 666 |
| tasks-six 1397x742 | task-5 | 400 | 768 | 400 | 768 |
| tasks-six 1397x742 | task-6 | 403 | 623 | 403 | 622 |
| tasks-six 1397x742 | summary-ribbon | 897 | 1070 | 897 | 1070 |
| tasks-six 1397x742 | counter | 913 | 1043 | 913 | 1044 |
| tasks-six 1397x742 | summary-tasks | 1078 | 1154 | 1077 | 1153 |
| tasks-six 1397x742 | summary-completed | 1078 | 1194 | 1078 | 1193 |
| tasks-six 1397x742 | notes-title | 918 | 1040 | 916 | 1059 |
| tasks-six 1397x742 | notes-count | 934 | 1040 | 934 | 1040 |
| tasks-six 1397x742 | note-1 | 926 | 1040 | 926 | 1040 |
| tasks-six 1397x742 | note-2 | 923 | 1044 | 924 | 1043 |
| tasks-six 1397x742 | note-3 | 926 | 1041 | 922 | 1045 |
| tasks-six 1397x742 | achievement-title | 1111 | 1226 | 1111 | 1226 |
| tasks-six 1397x742 | achievement-state | 1111 | 1225 | 1110 | 1226 |
| tasks-six 1397x742 | footer | 342 | 749 | 342 | 746 |
| tasks-six 1920x1080 | logo-observer | 193 | 390 | 193 | 390 |
| tasks-six 1920x1080 | logo-notes | 224 | 365 | 224 | 365 |
| tasks-six 1920x1080 | nav-list | 274 | 399 | 274 | 399 |
| tasks-six 1920x1080 | nav-observers | 273 | 404 | 273 | 404 |
| tasks-six 1920x1080 | nav-history | 272 | 411 | 272 | 409 |
| tasks-six 1920x1080 | input-placeholder | 540 | 904 | 540 | 905 |
| tasks-six 1920x1080 | add-button | 1520 | 1691 | 1523 | 1691 |
| tasks-six 1920x1080 | main-ribbon | 467 | 786 | 467 | 786 |
| tasks-six 1920x1080 | task-page | 1009 | 1067 | 1008 | 1067 |
| tasks-six 1920x1080 | task-1 | 556 | 1050 | 556 | 1050 |
| tasks-six 1920x1080 | task-2 | 554 | 953 | 554 | 956 |
| tasks-six 1920x1080 | task-3 | 554 | 1051 | 554 | 1051 |
| tasks-six 1920x1080 | task-4 | 555 | 912 | 555 | 916 |
| tasks-six 1920x1080 | task-5 | 550 | 1055 | 550 | 1055 |
| tasks-six 1920x1080 | task-6 | 554 | 854 | 554 | 856 |
| tasks-six 1920x1080 | summary-ribbon | 1233 | 1470 | 1233 | 1470 |
| tasks-six 1920x1080 | counter | 1256 | 1435 | 1255 | 1436 |
| tasks-six 1920x1080 | summary-tasks | 1481 | 1584 | 1481 | 1585 |
| tasks-six 1920x1080 | summary-completed | 1482 | 1638 | 1482 | 1640 |
| tasks-six 1920x1080 | notes-title | 1261 | 1430 | 1258 | 1455 |
| tasks-six 1920x1080 | notes-count | 1283 | 1430 | 1283 | 1430 |
| tasks-six 1920x1080 | note-1 | 1273 | 1430 | 1272 | 1431 |
| tasks-six 1920x1080 | note-2 | 1269 | 1434 | 1269 | 1434 |
| tasks-six 1920x1080 | note-3 | 1268 | 1435 | 1267 | 1436 |
| tasks-six 1920x1080 | achievement-title | 1527 | 1686 | 1527 | 1685 |
| tasks-six 1920x1080 | achievement-state | 1526 | 1686 | 1526 | 1685 |
| tasks-six 1920x1080 | footer | 469 | 1022 | 469 | 1026 |
| observers-one-off 1397x742 | logo-observer | 141 | 284 | 141 | 284 |
| observers-one-off 1397x742 | logo-notes | 163 | 265 | 163 | 265 |
| observers-one-off 1397x742 | nav-list | 199 | 290 | 199 | 290 |
| observers-one-off 1397x742 | nav-observers | 198 | 294 | 198 | 294 |
| observers-one-off 1397x742 | nav-history | 197 | 299 | 197 | 287 |
| observers-one-off 1397x742 | input-placeholder | 393 | 661 | 393 | 658 |
| observers-one-off 1397x742 | add-button | 1106 | 1230 | 1108 | 1226 |
| observers-one-off 1397x742 | main-ribbon | 340 | 572 | 340 | 572 |
| observers-one-off 1397x742 | observer-title-1 | 437 | 525 | 437 | 525 |
| observers-one-off 1397x742 | observer-description-1 | 437 | 594 | 436 | 595 |
| observers-one-off 1397x742 | observer-title-2 | 437 | 528 | 437 | 528 |
| observers-one-off 1397x742 | observer-description-2 | 436 | 625 | 436 | 625 |
| observers-one-off 1397x742 | observer-title-3 | 437 | 546 | 437 | 546 |
| observers-one-off 1397x742 | observer-description-3 | 437 | 652 | 436 | 652 |
| observers-one-off 1397x742 | summary-ribbon | 897 | 1070 | 897 | 1070 |
| observers-one-off 1397x742 | counter | 913 | 1043 | 913 | 1044 |
| observers-one-off 1397x742 | summary-tasks | 1078 | 1154 | 1077 | 1153 |
| observers-one-off 1397x742 | summary-completed | 1078 | 1194 | 1078 | 1193 |
| observers-one-off 1397x742 | notes-title | 918 | 1040 | 916 | 1058 |
| observers-one-off 1397x742 | notes-count | 934 | 1040 | 934 | 1040 |
| observers-one-off 1397x742 | note-1 | 926 | 1040 | 926 | 1040 |
| observers-one-off 1397x742 | note-2 | 923 | 1044 | 924 | 1043 |
| observers-one-off 1397x742 | note-3 | 926 | 1041 | 922 | 1045 |
| observers-one-off 1397x742 | achievement-title | 1111 | 1226 | 1111 | 1226 |
| observers-one-off 1397x742 | achievement-state | 1111 | 1225 | 1110 | 1226 |
| observers-one-off 1397x742 | footer | 342 | 749 | 342 | 746 |
| observers-one-off 1920x1080 | logo-observer | 193 | 390 | 193 | 390 |
| observers-one-off 1920x1080 | logo-notes | 224 | 365 | 224 | 365 |
| observers-one-off 1920x1080 | nav-list | 274 | 399 | 274 | 399 |
| observers-one-off 1920x1080 | nav-observers | 273 | 404 | 273 | 404 |
| observers-one-off 1920x1080 | nav-history | 272 | 411 | 272 | 409 |
| observers-one-off 1920x1080 | input-placeholder | 540 | 904 | 540 | 905 |
| observers-one-off 1920x1080 | add-button | 1520 | 1691 | 1523 | 1691 |
| observers-one-off 1920x1080 | main-ribbon | 467 | 786 | 467 | 786 |
| observers-one-off 1920x1080 | observer-title-1 | 601 | 721 | 601 | 722 |
| observers-one-off 1920x1080 | observer-description-1 | 600 | 817 | 600 | 818 |
| observers-one-off 1920x1080 | observer-title-2 | 600 | 726 | 600 | 726 |
| observers-one-off 1920x1080 | observer-description-2 | 600 | 860 | 600 | 859 |
| observers-one-off 1920x1080 | observer-title-3 | 600 | 751 | 600 | 751 |
| observers-one-off 1920x1080 | observer-description-3 | 600 | 892 | 600 | 896 |
| observers-one-off 1920x1080 | summary-ribbon | 1233 | 1470 | 1233 | 1470 |
| observers-one-off 1920x1080 | counter | 1256 | 1435 | 1255 | 1436 |
| observers-one-off 1920x1080 | summary-tasks | 1481 | 1584 | 1481 | 1584 |
| observers-one-off 1920x1080 | summary-completed | 1482 | 1638 | 1482 | 1640 |
| observers-one-off 1920x1080 | notes-title | 1261 | 1430 | 1258 | 1455 |
| observers-one-off 1920x1080 | notes-count | 1283 | 1430 | 1283 | 1430 |
| observers-one-off 1920x1080 | note-1 | 1273 | 1430 | 1272 | 1431 |
| observers-one-off 1920x1080 | note-2 | 1269 | 1434 | 1269 | 1434 |
| observers-one-off 1920x1080 | note-3 | 1268 | 1435 | 1267 | 1436 |
| observers-one-off 1920x1080 | achievement-title | 1527 | 1686 | 1527 | 1685 |
| observers-one-off 1920x1080 | achievement-state | 1526 | 1686 | 1526 | 1685 |
| observers-one-off 1920x1080 | footer | 469 | 1022 | 469 | 1026 |
| notes-partial 1397x742 | logo-observer | 141 | 284 | 141 | 284 |
| notes-partial 1397x742 | logo-notes | 163 | 265 | 163 | 265 |
| notes-partial 1397x742 | nav-list | 199 | 290 | 199 | 290 |
| notes-partial 1397x742 | nav-observers | 198 | 294 | 198 | 294 |
| notes-partial 1397x742 | nav-history | 197 | 299 | 197 | 287 |
| notes-partial 1397x742 | input-placeholder | 393 | 661 | 393 | 658 |
| notes-partial 1397x742 | add-button | 1106 | 1230 | 1108 | 1226 |
| notes-partial 1397x742 | main-ribbon | 340 | 572 | 340 | 572 |
| notes-partial 1397x742 | task-page | 733 | 787 | 733 | 787 |
| notes-partial 1397x742 | task-1 | 404 | 764 | 404 | 764 |
| notes-partial 1397x742 | task-2 | 401 | 767 | 401 | 767 |
| notes-partial 1397x742 | task-3 | 405 | 619 | 405 | 620 |
| notes-partial 1397x742 | task-4 | 404 | 658 | 404 | 655 |
| notes-partial 1397x742 | summary-ribbon | 897 | 1070 | 897 | 1070 |
| notes-partial 1397x742 | counter | 913 | 1043 | 913 | 1044 |
| notes-partial 1397x742 | summary-tasks | 1078 | 1154 | 1077 | 1153 |
| notes-partial 1397x742 | summary-completed | 1078 | 1194 | 1078 | 1193 |
| notes-partial 1397x742 | notes-title | 918 | 1040 | 916 | 1059 |
| notes-partial 1397x742 | notes-count | 939 | 1035 | 938 | 1035 |
| notes-partial 1397x742 | note-1 | 926 | 1040 | 922 | 1045 |
| notes-partial 1397x742 | achievement-title | 1111 | 1226 | 1111 | 1226 |
| notes-partial 1397x742 | achievement-state | 1115 | 1221 | 1115 | 1221 |
| notes-partial 1397x742 | footer | 342 | 749 | 342 | 746 |
| notes-partial 1920x1080 | logo-observer | 193 | 390 | 193 | 390 |
| notes-partial 1920x1080 | logo-notes | 224 | 365 | 224 | 365 |
| notes-partial 1920x1080 | nav-list | 274 | 399 | 274 | 399 |
| notes-partial 1920x1080 | nav-observers | 273 | 404 | 273 | 404 |
| notes-partial 1920x1080 | nav-history | 272 | 411 | 272 | 409 |
| notes-partial 1920x1080 | input-placeholder | 540 | 904 | 540 | 905 |
| notes-partial 1920x1080 | add-button | 1520 | 1691 | 1523 | 1691 |
| notes-partial 1920x1080 | main-ribbon | 467 | 786 | 467 | 786 |
| notes-partial 1920x1080 | task-page | 1009 | 1067 | 1008 | 1067 |
| notes-partial 1920x1080 | task-1 | 556 | 1050 | 556 | 1050 |
| notes-partial 1920x1080 | task-2 | 551 | 1054 | 551 | 1054 |
| notes-partial 1920x1080 | task-3 | 557 | 851 | 557 | 852 |
| notes-partial 1920x1080 | task-4 | 555 | 898 | 555 | 901 |
| notes-partial 1920x1080 | summary-ribbon | 1233 | 1470 | 1233 | 1470 |
| notes-partial 1920x1080 | counter | 1256 | 1435 | 1255 | 1436 |
| notes-partial 1920x1080 | summary-tasks | 1481 | 1584 | 1481 | 1585 |
| notes-partial 1920x1080 | summary-completed | 1482 | 1638 | 1482 | 1640 |
| notes-partial 1920x1080 | notes-title | 1261 | 1430 | 1258 | 1455 |
| notes-partial 1920x1080 | notes-count | 1289 | 1423 | 1290 | 1424 |
| notes-partial 1920x1080 | note-1 | 1267 | 1436 | 1267 | 1437 |
| notes-partial 1920x1080 | achievement-title | 1527 | 1686 | 1527 | 1685 |
| notes-partial 1920x1080 | achievement-state | 1533 | 1678 | 1533 | 1678 |
| notes-partial 1920x1080 | footer | 469 | 1022 | 469 | 1026 |

## Hipóteses de arredondamento

| Hipótese | Textos | Erro absoluto médio | Até 0,5 px | p95 | Máx. |
|---|---:|---:|---:|---:|---:|
| Soma dos avanços por glifo arredondados | 156 | 0.000 | 156 | 0.000 | 0.000 |
| Teto da largura total | 156 | 0.769 | 70 | 2.000 | 3.000 |

Proposta para aprovação: a hipótese com erro ≤0,5 px em todos os textos poderia ser aplicada ao TextPainter; nenhuma mudança foi feita.

## Diagnóstico dos recortes solicitados

Medições das regiões nomeadas no pedido (task-5-title foi reclassificada como espaço livre):

| Estado/tamanho | Região solicitada | Erro médio/canal | p95 | Máx. | Pixels >16 | Pixels >48 |
|---|---|---:|---:|---:|---:|---:|
| observers-notes-max 1397x742 | observer-1-toggle | 3.035 | 14 | 37 | 4.11% | 0.00% |
| observers-notes-max 1397x742 | observer-1-title | 7.635 | 61 | 229 | 9.15% | 6.10% |
| observers-notes-max 1397x742 | observer-1-description | 10.626 | 78 | 151 | 14.52% | 9.01% |
| observers-notes-max 1397x742 | observer-3-title | 10.392 | 92 | 229 | 11.47% | 7.87% |
| observers-notes-max 1397x742 | note-1-card | 9.512 | 67 | 170 | 14.46% | 7.24% |
| observers-notes-max 1397x742 | note-1-text | 9.280 | 64 | 170 | 14.05% | 7.06% |
| observers-notes-max 1397x742 | note-3-text | 22.418 | 169 | 191 | 21.37% | 14.75% |
| tasks-notes-max 1920x1080 | task-5-title (métrica anterior) | 10.760 | 47 | 128 | 17.00% | 4.53% |
| notes-partial 1397x742 | task-5-title (métrica anterior) | 15.078 | 72 | 144 | 22.54% | 9.22% |

| Região solicitada | Diagnóstico e ação |
|---|---|
| observer-1-toggle | Web usava sprite maior e deslocado; bounds corrigidos para MainScene.toggleRect do Java. |
| observer-1-title / description e observer-3-title | Web usava centerY Java como baseline; convertido para baseline centrado pela métrica da fonte. |
| note-1-card / note-1-text | Web usava shadowBlur aproximado e omitia as hachuras da fita; Canvas agora reproduz o kernel gaussiano 5×5 e a fita hachurada Java. O erro restante é de rasterização. |
| note-3-text | A Web mantém um caractere a mais antes das reticências (passo… versus pass… no Java). A medição confirma que arredondar avanços por glifo reproduz larguras Java; qualquer ajuste do TextPainter fica proposto para sua aprovação. |
| task-5-title (tasks-notes-max, notes-partial) | Métrica incorreta: esses estados têm quatro tarefas; a quinta linha é um espaço livre. O catálogo não deve chamar seu texto de título de tarefa. |

Os arquivos diagnostic-*-3x.png mostram **Java | Web | diff**, ampliados 3×. A referência Java não contém foco nem hover: os modelos têm editingId vazio, sem caret e sem interação ativa. Nenhuma referência Java foi alterada para esconder esses estados.

## Rodapé e SliceRenderer

Java carrega Cloud Soft Bold; verificação com JDK 17: · usa o glyph ID 322 e ✓ e ✔ usam o mesmo glyph ID 354, portanto os três são desenhados pela Cloud Soft sem fallback. Java substitui ✓ por ✔ antes de pintar o rodapé. A Web faz a mesma substituição; as medidas Canvas estão em measurements.json. O desenho usa o mesmo glifo; Java2D e Canvas ainda diferem levemente na rasterização.

| Glifo | Web largura | Web caixa de tinta | Java Cloud Soft |
|---|---:|---:|---|
| · | 3.87 px | 3.00 px | ID 322 |
| ✓ | 15.85 px | 16.00 px | ID 354 |
| ✔ | 16.94 px | 17.00 px | ID 354 |

O Java usa SliceRenderer horizontal de três fatias e quatro SliceSpec; “nove partes” no documento de decisões foi um engano. A porta fiel de três fatias está aprovada.

As caixas de tinta guardam esquerda/direita de Java e Web em cada viewport (pixels da captura); larguras continuam em escala lógica. A hipótese A reproduziu as 156 larguras dentro de 0,5 px. Proponho, para sua aprovação, medir e desenhar letra a letra com o avanço de cada glifo arredondado a inteiro, usando os mesmos avanços no traço e no preenchimento; não alterei TextPainter. Todas as métricas e caixas de tinta estão em [measurements.json](measurements.json); diffs completos têm sufixo -diff.png.

![worst-01-history-notes-max-1397x742.png](worst-01-history-notes-max-1397x742.png)

![worst-02-history-notes-max-1920x1080.png](worst-02-history-notes-max-1920x1080.png)

![worst-03-history-notes-max-1920x1080.png](worst-03-history-notes-max-1920x1080.png)

![worst-04-tasks-six-1397x742.png](worst-04-tasks-six-1397x742.png)

![worst-05-notes-partial-1397x742.png](worst-05-notes-partial-1397x742.png)

![worst-06-history-notes-max-1920x1080.png](worst-06-history-notes-max-1920x1080.png)

![worst-07-tasks-six-1397x742.png](worst-07-tasks-six-1397x742.png)

![worst-08-tasks-six-1397x742.png](worst-08-tasks-six-1397x742.png)

![worst-09-tasks-six-1397x742.png](worst-09-tasks-six-1397x742.png)

![worst-10-notes-partial-1397x742.png](worst-10-notes-partial-1397x742.png)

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
