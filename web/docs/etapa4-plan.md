# Plano da Etapa 4 — Tela estática

**Status:** implementada. A primeira comparação é somente de medição; os limites continuam aguardando sua aprovação.

## Escopo

Portar para TypeScript o desenho necessário para reproduzir os painéis `TASKS`, `OBSERVERS` e `HISTORY` a partir de `ScreenModel` fixos: `Layout`, `Fonts`, `TextPainter`, `Surface`, a parte de desenho de `MainScene` e `SliceRenderer`, com os `SliceSpec` copiados do Java. O modelo permanece imutável na entrada do desenho.

O componente de desenho será puro em relação à interação: recebe modelo e superfície, pinta, e não registra listeners nem altera estado. Eventos, hit testing, comandos, áudio, animações, caret/edição e entrada de texto ficam para etapas posteriores. Para a captura estática, a proposta é pintar somente o frame visual e o placeholder inicial do campo, se esse elemento fizer parte do caminho Java; não haverá edição, foco, caret ou texto digitado. Isso preserva a composição da referência sem antecipar a interação.

Não serão alterados fontes, músicas, efeitos, imagens, cores ou coordenadas do Java. A fonte e sprites web já copiados serão carregados sem transformações dos arquivos originais.

## Caminho Java usado como referência

O fluxo real é `NotebookCanvas.paintScene` → `MainScene.paint` → `Surface`, com `Layout` fornecendo as coordenadas. `PreviewRenderer` instancia `NotebookCanvas`, define um `ScreenModel` e chama `paintScene`; portanto, não é um desenho paralelo. Ele usa o mesmo caminho de pintura do app Java. Para o novo estado com bilhetes, será criado um helper de referência em `web/tests/reference-java/`, sem modificar fontes Java de produção.

O helper grava cada `ScreenModel` como JSON em `web/tests/fixtures/java/screens/`; a web e a suíte visual carregam esses mesmos arquivos. Nenhum estado de referência é reescrito à mão no TypeScript. Também gera medidas Java de texto em arquivos `.texts.json` ao lado dos modelos. O helper é compilado junto das fontes Java do commit `64b34c12228fafb5e38f8404bc24d38834f86dc7`, sem classes pré-compiladas, e chama `NotebookCanvas.paintScene`.

São seis estados base (TASKS, OBSERVERS e HISTORY com três bilhetes e conquistas MAX, em dois tamanhos), mais três variações (TASKS com seis tarefas, OBSERVERS com um observador desligado, e uma nota com progresso parcial), cada uma nos dois tamanhos: doze PNGs no total. Um estado vazio de histórico não foi incluído. Hashes, commit, JDK e sistema operacional são registrados em `web/tests/references/java/MANIFEST.md`; as seis imagens aprovadas anteriormente não são sobrescritas.

No Vite, `?state=<id>` seleciona uma fixture somente no servidor de desenvolvimento, pelo endpoint `__visual_state`. A build de produção importa apenas `default-empty.json`, gerado pelo Java a partir de `ScreenModel.empty()`; endpoint e seletor de fixtures são exclusivos de desenvolvimento.

## Canvas, escala e letterbox

O espaço lógico permanece 1397×742. Para a área CSS disponível, a escala será `min(largura/1397, altura/742)`; a largura e altura do conteúdo serão arredondadas como no Java e centralizadas com offsets inteiros. O desenho lógico recebe essa escala e o letterbox, preservando as coordenadas de `Layout`.

O bitmap interno do canvas terá `round(larguraCSS × devicePixelRatio)` por `round(alturaCSS × devicePixelRatio)` pixels. A transformação combina DPR e escala lógica; isso aumenta a nitidez sem mudar as dimensões CSS nem o layout. O redesenho será sob demanda quando o modelo, tamanho CSS ou DPR mudar, sem loop contínuo.

O canvas ocupa toda a viewport e pinta a mesa `#FDE9F0` diretamente, inclusive nas margens do letterbox; não depende do fundo CSS. As capturas de comparação Java/Web são feitas em viewports CSS 1397×742 e 1920×1080, Playwright `deviceScaleFactor=1`. Um teste separado em DPR 2 verifica o bitmap interno 3840×2160 com viewport CSS 1920×1080; suas imagens não são comparadas pixel a pixel com referências DPR 1.

## Sprites e fatiamento

O documento de decisões mencionava “nove partes” por engano. A fonte Java define `SliceRenderer` como 3-slice horizontal (ponta esquerda, miolo, ponta direita) e há quatro specs em `MainScene`: PILL, ROW, FIELD e CARD. A porta segue fielmente esse comportamento aprovado.

`SliceSpec` é copiado campo a campo. O `SliceRenderer` mantém as bordas e o comportamento do miolo (esticado ou tiled, conforme cada spec). A cache usa chave baseada no sprite, spec e tamanho final, evitando reconstrução em cada quadro.

O redimensionamento intermediário usará cache de `OffscreenCanvas` e redução por etapas de metade até ficar próximo do destino, com `imageSmoothingEnabled=true` e `imageSmoothingQuality="high"` na etapa final. Isso segue a estratégia do `ImageScaler` Java de reduzir progressivamente e do `SpriteCache` de reutilizar resultados por tamanho/spec. Não é garantia de igualdade matemática: Java usa `Graphics2D` com interpolação bicúbica e imagens `ARGB_PRE`; o filtro Canvas é definido pelo navegador e pode produzir diferenças de borda/cor. A comparação medirá esses desvios nos sprites e nas regiões sem texto, sem máscaras; nenhuma troca de filtro ou tolerância será feita para esconder diferenças sem aprovação.

## Texto

`FontFace` carregará Cloud Soft Bold a partir da cópia existente. Antes do primeiro desenho, o renderer aguardará `document.fonts.load` para os estilos usados e confirmará que a família ficou disponível. Canvas usará `fontKerning = "none"`; elementos CSS auxiliares, se houver, usarão `font-kerning: none` e `font-variant-ligatures: none`.

O `TextPainter` portará medição, escala de ajuste proporcional, ajuste com reticências, alinhamento e baseline visual. A reticência seguirá a lógica Java de busca do maior prefixo que cabe, removendo espaços finais e sem cortar pares surrogate. O traço será desenhado primeiro com `strokeText`, junções e extremidades arredondadas e a largura equivalente à regra Java; depois virá `fillText`. Serão preservados os papéis/tamanhos de fonte e os fallbacks por caractere necessários para as letras suportadas, documentando diferenças inevitáveis entre métricas Java e Canvas.

## Comparação visual e relatório de medição

A primeira execução será somente de medição e não reprovará a suíte. Não haverá limite de aprovação implícito. A comparação será feita contra as referências Java, em cada um dos três modos e tamanhos, com DPR 1.

O catálogo de regiões virá dos retângulos de `Layout`, com uma região por elemento desenhado e uma região total. As regiões serão classificadas como **sem texto** (sprites/formas) ou **com texto** (elemento e linhas de texto); as linhas também terão medições próprias. Não haverá máscaras nem exclusão de pixels.

O relatório inclui, por região, contagem e percentual de pixels diferentes, erro absoluto médio de canal e maior diferença de canal; total do frame; tabela das dez regiões piores; diffs completos e os dez recortes globais ampliados; e largura de cada string Java versus Web em pixels lógicos. `measurements.json` guarda todas as métricas regionais e de texto. Os limites finais serão definidos somente após sua revisão. A aceitação continua sendo diferença imperceptível. Nenhum limite será afrouxado sem sua aprovação.

O relatório registrará OS, versão do Chromium, JDK usado para as referências, commit da fonte Java, dimensões, DPR, nomes de estado e SHA-256 das imagens. Os diffs gerados ficam em `web/tests/visual/reports/` e não substituem as referências Java.

## Arquivos previstos

Novos arquivos de produção, todos dentro de `web/`:

- `src/ui/layout.ts` e `src/ui/screen-model.ts`: coordenadas e tipos/modelos somente leitura usados pelo desenho.
- `src/ui/fonts.ts` e `src/ui/text-painter.ts`: carga da fonte e medidas/desenho de texto.
- `src/ui/surface.ts`: operações de desenho lógico, formas, sprites e texto.
- `src/ui/slice-spec.ts`, `src/ui/slice-renderer.ts`, `src/ui/image-scaler.ts` e `src/ui/sprite-cache.ts`: fatiamento, redução e cache de sprites.
- `src/ui/main-scene.ts`: somente funções de pintura para os três painéis; sem eventos ou mutação.
- `src/App.tsx` e `src/index.css`: canvas de viewport, escala, letterbox, DPR e redesenho sob demanda.
- `tests/reference-java/Etapa4ReferenceRenderer.java` e `scripts/generate-stage4-references.ps1`: geração reproduzível dos modelos Java, larguras de texto e doze referências novas; compila as fontes do commit de referência sem tocar em fontes Java de produção.
- Seis fixtures JSON de modelos, seis sidecars com medidas Java, doze PNGs novos e acréscimos a `tests/references/java/MANIFEST.md`.
- `tests/visual/measure-visual.mjs` e `tests/visual/reports/etapa4/`: Playwright, doze capturas Web, diffs, relatório Markdown e métricas JSON; sem threshold de aprovação nesta primeira medição.

Não se prevê dependência de runtime nova. Os scripts Vitest/Playwright já existentes serão reutilizados; qualquer necessidade de nova dependência de desenvolvimento será apresentada antes de adicioná-la.

## Testes previstos

**Vitest:**

- `layout.test.ts`: dimensões e escala/letterbox em 1397×742 e 1920×1080; backing store DPR 2.
- `slice-spec.test.ts` e `slice-renderer.test.ts`: quatro specs Java, pontas, miolo stretch/tile e alvo estreito.
- A suíte Playwright carrega Cloud Soft Bold, mede larguras de texto contra os sidecars Java e compara o canvas nas doze combinações estado/tamanho.

**Playwright:**

- renderizar as doze combinações estado/tamanho com Chromium, DPR 1, fonte carregada antes do primeiro paint;
- capturar canvas em DPR 1 para relatório regional de medição e confirmar dimensões e letterbox;
- abrir em DPR 2 e verificar backing store nítido com geometria CSS inalterada;
- verificar redesenho quando tamanho, DPR ou modelo muda, sem redesenhos contínuos;
- registrar comparação com as referências e gerar relatório/diffs sem reprovar por diferenças nesta primeira medição.

Os testes não cobrirão interação, áudio, animação nem persistência nesta etapa.

## Riscos

- Métricas de texto e rasterização diferem entre `Graphics2D` e Canvas mesmo com fonte, kerning e ligaturas alinhados.
- O filtro de `imageSmoothingQuality` depende do navegador e pode divergir da interpolação bicúbica Java.
- `OffscreenCanvas` e `FontFace` têm suporte/temporização próprios; a fonte precisa estar carregada antes de qualquer screenshot.
- Arredondamento em DPR, escala e letterbox pode deslocar bordas em um pixel se a ordem das transformações diferir do Java.
- `MainScene.java` mistura desenho com hit testing; a porta seleciona apenas funções de pintura e não inclui handlers.
- O pedido menciona nove partes, mas o Java de referência contém um `SliceRenderer` 3-slice e quatro `SliceSpec`; a comparação segue o código Java real.
- A referência nova deve construir notes e conquistas com tipos Java reais para não criar um estado impossível ou alterar produção.

## Estado (rodada 3, aguardando avaliação visual)

Relatório: [measurement-report.md](../tests/visual/reports/etapa4/measurement-report.md); “antes” = commit c5a6adb ([pre-pencil-nav/](../tests/visual/reports/etapa4/pre-pencil-nav/)).

- Feito: tela estática em canvas nas doze combinações estado/tamanho; ribbon, estrela, brilho, centro visual, risco, rótulo
  de página e pílula portados do Java; coalescência das pinturas; lápis `ProceduralArt.pencil` portado.
- Ícones de navegação: causa do deslocamento de 1 px foi a largura visual do texto (caixa dos pontos de controle do
  Chromium × contorno justo do Java em 26.6), que mudava o `groupX` e o arredondamento do sprite. Limites visuais agora
  vêm da tinta rasterizada em 1000 px, no tamanho de dispositivo truncado em 26.6; os retângulos de destino coincidem com o Java.
- Rótulos de navegação: parâmetros do contorno já eram os do Java; a diferença era o rasterizador. Todo texto passa a ser
  desenhado com cobertura geométrica (camada 16×, reduzida por médias 2×2, em cache), como o Marlin do Java.
- Compostos Java | Web | diff em tamanho real dos doze quadros em `tests/visual/reports/etapa4/composites/`.
- Divergências vistas nos compostos e não tratadas: setas ‹ › da pílula de página, tracejados de “espaço livre” e do painel Resumo,
  filtro de escala dos sprites.

Rodar a versão web localmente (na pasta `web/`): `npm install` e `npm run dev`, depois abrir o endereço indicado pelo Vite
(estados fixos com `?state=<id>`, por exemplo `?state=tasks-notes-max`). Medição: `node tests/visual/measure-visual.mjs`
e `node tests/visual/report-visual.mjs`.

## Estado (rodada 4, parcial)

- Feito: setas ‹ › da página e tracejados de “espaço livre” e do painel Resumo portados; resíduo fora das regiões no relatório; compostos regerados.
- Achados não corrigidos: botão “+” dos bilhetes ausente na web; cantos dos painéis com raio 30 (Java: 15).
- Falta: medir desempenho do texto 16× (DPR 1 e 2, CPU 4×, memória, redimensionamento contínuo) e, se necessário, a proposta Path2D com amostra.

## Estado (rodada 4, concluída)

- Desempenho do texto 16× medido (`node tests/visual/measure-performance.mjs`; `performance.json`): pintura fria de ~0,3 s (DPR 1) a ~9–11 s (DPR 2, CPU 4×), com centenas de MB de canvas temporários.
- Proposta, não implementada: contornos vetoriais da Cloud Soft com `Path2D` (amostra em `experiment-path2d.json` e `path2d/`): muito mais rápido e leve, com texto um pouco menos fiel. Decisão do usuário.
- Achados não corrigidos: botão “+” dos bilhetes ausente; cantos dos painéis com raio 30 (Java: 15).

## Estado (rodada 5: pronta para a avaliação visual)

- Texto desenhado com `Path2D`: contornos lidos do OTF em tempo de build (`scripts/glyph-outlines.ts` e plugin em `vite.config.ts`),
  sem dependência nova, nada gravado e fonte intocada; conferidos com o Java nos 502 caracteres (`GlyphOutlineProbe.java`).
  A camada 16× saiu.
- Fidelidade do texto: média 1,32 (16×) → 1,80. Ordem, espessura, preenchimento e contorno já são os do Java; a diferença é o
  antialiasing de caminhos do Chromium a 1×. Fica como refinamento futuro (camada 2× só do texto recupera o nível do 16×; custo não medido).
- Botão “+” dos bilhetes e cantos dos painéis (arco 30, raio 15) portados.
- Desempenho antes/depois no [relatório](../tests/visual/reports/etapa4/measurement-report.md).
- Divergências conhecidas, não corrigidas: 1 px em “espaço livre”; arco dos cartões e do bilhete vazio (posição e tracejado).
- Antes de publicar: a licença incluída (`docs/fonts-licencas/CloudSoft-README.txt`) diz “Free for personal use”, versão de
  prévia; vale para o OTF já servido e para os contornos derivados dele.

## Pendências

### Obrigatório

- Revisar o relatório de medição e aprovar limites regionais antes de transformar a comparação em critério que reprova.
- Preservar as referências existentes e todo conteúdo fora de `web/`; nenhum commit, push, merge ou deploy está incluído.

### Importante

- Etapa 3: testar em Playwright o conflito entre abas no documento `notes`, além de `state` e `settings`.
- Antes da publicação: repetir persistência em Firefox e WebKit e documentar risco de remoção de armazenamento ocioso pelo Safari.
- Revisar as diferenças de interpolação dos sprites e larguras de texto medidas antes de definir limites finais.
- A nova referência com três bilhetes e tier `MAX` cobre o estado solicitado; estados com combinações adicionais podem ser adicionados se a medição revelar uma lacuna de cobertura.

### Refinamento futuro

- Fidelidade do texto com `Path2D` (antialiasing do Chromium).
- Experimento da baseline fracionária (registrado em `experiment-fractional-baseline.json`, não adotado); reavaliar sobre a cobertura geométrica.
- Guarda de regressão por região.
- Medição adicional.
- Cache/relatório visual incremental para acelerar iterações sem alterar resultados de comparação.
- Expandir estados fixos para combinações adicionais de conteúdo após a tela estática inicial ser aceita.
- Avaliar diferenças entre navegadores além do Chromium, sem substituir a medição de referência aprovada.
