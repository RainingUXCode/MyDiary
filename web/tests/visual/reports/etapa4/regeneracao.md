# Etapa 4 regerada: o que mudou desde os números aceitos (commit 2f24de8)

O gerador (`tests/visual/measure-visual.mjs`) parava desde a Etapa 7 na conferência de DPR 2, porque o app passou a ter
dois canvas; agora escolhe o do caderno. Comandos: `npm run test:visual` e `node tests/visual/report-visual.mjs`.

## Como as diferenças foram atribuídas

O mesmo gerador corrigido rodou em cópias de cada commit. Em 2f24de8 ele reproduz o que estava aceito: 85 PNGs com
0 pixels diferentes e `measurements.json` sem nenhum campo diferente.

| De → para | PNGs diferentes (de 85) | Regiões alteradas |
| --- | --- | --- |
| 2f24de8 → 6cfdf07 (Etapa 5) | 41 | 60 |
| 6cfdf07 → caa1c27 (Etapa 6) | 41 | 24 |
| caa1c27 → 9a57e51 → 84d63b7 (Etapa 7) | 0 | 0 |
| 84d63b7 → 345e33f (otimização das linhas) | 0 | 0 |
| aceito → árvore atual (soma) | 46 | 84 |

Não mudaram: as 312 caixas de tinta, as larguras de texto, as conferências de sprite e de decodificação e o backing store
em DPR 2.

## Causas

| Regiões (nos doze quadros) | Erro médio/canal | Causa | Etapa |
| --- | --- | --- | --- |
| `task-5/6-empty-label` (4) | 4,66 → 1,13 e 4,43 → 0,94; máx. 149 → 32 | avanço dos glifos como o FreeType (“espaço livre”) | 5 |
| cartões dos bilhetes `note-1/2/3-card` | 3,3–7,1 → 1,5–2,7; máx. até 200 → 40 | cantos com o arco 7 do Java (raio 3,5, não 7) e traço arredondado | 5 |
| `note-1-text` | ±0,04 (melhora em 1397×742, piora 0,015 em 1920×1080) | mesmo desenho do cartão | 5 |
| `little-notes-area` | −0,005 a +0,046; máx. 4 → 6 e 39 → 8 | mesmo desenho do cartão | 5 |
| `footer-message` (12) | 1,90 → 1,14 e 1,94 → 0,94 | área de informação do rodapé como no Java (filete branco, texto sem redução, centrado) | 6 |
| `footer-pill` (12) | 3,61 → 3,41 e 2,82 → 2,62 | idem | 6 |

Separação dentro da Etapa 5: com o avanço de glifos antigo e o resto do commit, só os quatro rótulos “espaço livre” voltam
ao valor aceito; as 56 regiões dos bilhetes dão os mesmos valores com ou sem ele.

## Totais por quadro

O erro médio/canal e os pixels com Δ > 16 caíram nos doze quadros.

| Estado/tamanho | Erro médio/canal: aceito → atual | Pixels >16 (%): aceito → atual |
| --- | --- | --- |
| tasks-notes-max 1397x742 | 1,334 → 1,208 | 1,81 → 1,63 |
| tasks-notes-max 1920x1080 | 1,519 → 1,473 | 1,15 → 1,08 |
| observers-notes-max 1397x742 | 1,173 → 1,127 | 1,67 → 1,61 |
| observers-notes-max 1920x1080 | 1,481 → 1,435 | 1,09 → 1,03 |
| history-notes-max 1397x742 | 1,219 → 1,173 | 1,78 → 1,72 |
| history-notes-max 1920x1080 | 1,464 → 1,419 | 1,17 → 1,11 |
| tasks-six 1397x742 | 1,260 → 1,214 | 1,68 → 1,62 |
| tasks-six 1920x1080 | 1,485 → 1,439 | 1,07 → 1,01 |
| observers-one-off 1397x742 | 1,174 → 1,128 | 1,67 → 1,61 |
| observers-one-off 1920x1080 | 1,460 → 1,414 | 1,03 → 0,97 |
| notes-partial 1397x742 | 1,309 → 1,199 | 1,76 → 1,61 |
| notes-partial 1920x1080 | 1,478 → 1,446 | 1,05 → 1,00 |

## Coalescência: 20 → 0 pinturas

Surgiu na Etapa 5. A rajada de eventos `resize` não muda o tamanho, e o `MainScene` passou a redesenhar só o que mudou:
não há mais preenchimento do quadro inteiro para contar. O quadro final continua idêntico byte a byte à captura limpa.
Essa contagem deixou de dizer algo sobre a coalescência (os testes do `paint-coalescer` a cobrem); não troquei a medição.

## Não regerado

Os registros de desempenho e de experimentos (`performance*.json`, `experiment-*.json`, `path2d/`), as pastas `pre-*` e
os recortes de rodadas antigas que o relatório atual não cita continuam como estavam.
