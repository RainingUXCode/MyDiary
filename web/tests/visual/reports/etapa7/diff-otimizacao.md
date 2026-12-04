# Compostos: commit 84d63b7 × árvore otimizada

| Etapa | PNGs | regerados | pixels diferentes (antes × depois) | commitados × antes |
| --- | --- | --- | --- | --- |
| etapa4 | 348 | 85 | 0 | 46 de 348 diferem |
| etapa5 | 12 | 12 | 0 | 0 de 12 diferem |
| etapa6 | 10 | 10 | 0 | 0 de 10 diferem |
| etapa7 | 27 | 27 | 0 | 0 de 27 diferem |

"regerados" são os PNGs reescritos pelos geradores nesta comparação. Os da Etapa 4 gravados no repositório já diferiam
dos regerados no próprio commit 84d63b7 (não foram atualizados aqui). Para gerar a Etapa 4, `measure-visual.mjs` precisou,
só nas cópias temporárias, escolher o primeiro `canvas` (desde a Etapa 7 há dois).

## Quadros intermediários dos efeitos de linha (parcial × inteiro)

Máximo de pixels diferentes entre o quadro parcial e o inteiro, 1397×742 em DPR 1 / DPR 2 / 1280×720 em DPR 1,25.
É o antisserrilhado cortado pela borda do recorte; depois de assentar (`settle`) a diferença é de 0 bytes.

| Efeito | antes | depois |
| --- | --- | --- |
| criação | 192 / 373 / 200 | 9–13 / 20–57 / 9–17 |
| conclusão, primeira linha | 192 / 373 / 200 | 198 / 333 / 219 |
| conclusão, outras linhas | 192 / 373 / 200 | 8–28 / 25–125 / 20–47 |
| exclusão | 192 / 373 / 200 | 192 / 373 / 200 |
| vários ao mesmo tempo | 192 / 373 / 200 | 446 / 813 / 478 |

Depois: o gerador da Etapa 4 foi consertado e os relatórios dela regerados ([regeneracao.md](../etapa4/regeneracao.md));
a causa do antisserrilhado está em [etapa7-plan.md](../../../../docs/etapa7-plan.md).
