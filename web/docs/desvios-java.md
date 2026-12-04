# Desvios intencionais do Java

A web reproduz o app Java (commit 64b34c1, tag `java-v1`), que não muda. O que está aqui diverge de propósito.

## Nome do app: “My Sweet Diary”

| Onde | Java | Web |
| --- | --- | --- |
| Coração, linha 1 | Observer, `display` 42 | My Sweet, `display` 27,6 |
| Coração, linha 2 | Notes, `display` 31 | Diary, `display` 27,6 |

Cor e contorno são os do Java. Tamanho e posição foram escolhidos na web (candidato D8): as duas linhas no mesmo
tamanho, o maior que mantém a tinta contornada a pelo menos 8 px lógicos da costura (o pontilhado branco do coração),
com pelo menos 4 px livres entre as linhas, folgas laterais iguais em “My Sweet” e o centro de massa da tinta 3,5 px
abaixo do centro da área interna. A costura foi extraída dos pixels de `heart-stars.png` (sob a estrela, interpolada); o
asset não mudou. As caixas passaram a `x` 0,0407, `y` 0,2745 e 0,4937, largura 0,9 e altura 0,25 do retângulo do coração.

| Medida (px lógicos) | 1397×742 | 1920×1080 | DPR 2 |
| --- | --- | --- | --- |
| Folga mínima até a costura | 8,1 | 8,4 | 8,5 |
| Vão entre “My Sweet” e “Diary” | 4,0 | 4,4 | 4,0 |

Zooms dos candidatos, com a costura em vermelho só na conferência:
[candidatos-zoom.png](../tests/visual/reports/nome/candidatos-zoom.png).

Também trocam o título da aba, `name` e `short_name` do manifesto, os rótulos de acessibilidade, o
README e o aviso de versão nova.

Os ícones PWA (`public/icons/icon-192.png` e `icon-512.png`; o 192 é também o ícone da aba e do iOS) foram gerados de
novo pelo mesmo desenho do coração (`node scripts/generate-pwa-icons.mjs`). Continua com o nome antigo só o comentário
de `public/assets/music/playlist.txt`.

## Página ALERTS: faixa “Alertas”

O Java usa a faixa larga (`MAIN_RIBBON_WIDE`) com “Observadores” em 29. A web usa nessa página a faixa normal, a mesma
de “Tarefas” (`mainRibbon`), com “Alertas” em 31. As outras páginas não mudam.

## Regiões que divergem dos compostos Java

| Região (`tests/visual/regions.mjs`) | Quadros |
| --- | --- |
| `logo-line-observer`, `logo-line-notes` | os 12 da Etapa 4; todos os das Etapas 5 e 6 |
| `main-ribbon-title`, `main-ribbon-sprite`, `main-panel` (área que a faixa larga cobria) | `observers-notes-max` e `observers-one-off` (Etapa 4); `hover-toggle` (Etapa 5) |

Os recortes da Etapa 7 não incluem o coração nem a faixa. Fora do coração e da faixa larga antiga, os quadros web
continuam com 0 pixels diferentes dos anteriores.

## Como as caixas de texto novas foram conferidas

`tests/fixtures/java/text-metrics.json` ganhou as cadeias de `tests/reference-java/web-texts.json`, medidas pelo Java 17
com a mesma fonte (só acréscimos). Para as caixas de tinta, uma cópia temporária das fontes Java com os textos, as caixas
do coração e a faixa trocados foi renderizada fora do repositório e medida com `VISUAL_REFS` e `VISUAL_SIDECARS` em `measure-visual.mjs`: o
coração e a faixa têm as mesmas caixas nos dois lados. As referências Java aprovadas não foram regeradas.
