# Plano da Etapa 7 — Conquistas, efeitos e PWA (aprovado: opções 1, 1 e 1)

Documento de decisões: “EffectLayer, celebrações e uso offline. Aceite: paridade completa.” Fonte: Java do commit 64b34c1.

## Entra

1. **EffectLayer** (puro, relógio injetado, teto de 24): linha criada (320 ms), concluída (650), excluída (300), estrela (1500),
   medalha (2800), conquista máxima (3600), anel de tocar/pausar (480). Falha de efeito nunca afeta tarefas nem gravação.
2. **Celebrações:** como no `AppController`, só para marcos que o domínio acabou de publicar (recarregar nunca repete); com o
   observador de Conquistas desligado não há animação, mas o desbloqueio e o som da medalha continuam. Desenho do `MainScene`:
   estrela com faíscas, medalha com raios, onda, confete determinístico, título e pulo do ícone.
3. **PWA:** manifesto e Service Worker escrito no projeto, com a lista de arquivos gerada no build. Sem dependência nova.

## Orçamento de repintura (Chromium, escala 1, 1397×742)

| Quadro de animação | CPU normal (p95) | CPU 4× (p95) |
| --- | --- | --- |
| Linha de tarefa, anel do player, rodapé | ≤ 8 ms | ≤ 33 ms |
| Estrela, medalha e conquista máxima | ≤ 16 ms | ≤ 50 ms |

- Comemorações num segundo canvas transparente por cima, sem refazer o caderno; linhas e ícone usam o redesenho parcial atual.
- Animação por tempo: quadro perdido não alonga o efeito. Sem efeito, nenhum quadro é pedido.
- Terminado o efeito, o quadro em repouso volta a ser idêntico, byte a byte, a uma repintura completa.
- A medição entra no roteiro do navegador; se um limite estourar, trago os números antes de mudar qualquer desenho.

## Referências Java (novas; as atuais não mudam)

Geradas com o relógio injetado, e comparadas em compostos Java | Web | diff para a sua avaliação:
- Ícone e legenda: nenhuma, estrelas, bronze, prata, ouro e máxima.
- Estrela, bronze, prata, ouro e máxima, cada uma no começo, no meio e na saída; observador desligado.
- Linha criada, concluída e excluída no meio do efeito; anel de tocar e de pausar.

## Atualização do Service Worker sem tocar no IndexedDB

- O Service Worker só usa o Cache Storage, com nome por versão; apaga apenas os próprios caches antigos. Nunca abre o IndexedDB.
- Versão nova baixa ao lado e **espera**: sem `skipWaiting` nem recarga forçada; assume quando todas as abas fecham.
  Download incompleto descarta a versão nova e mantém a atual.
- Músicas em cache respondem aos pedidos parciais (Range) do `<audio>`; as adicionadas continuam no IndexedDB.
- Teste: dois builds seguidos, com tarefas, bilhetes, playlist e música adicionada; o IndexedDB deve sair idêntico.

## Primeiro som só após o primeiro gesto

Já vale desde a Etapa 6 e passa a ser testado também no app em cache, offline e depois de atualizar: antes de um clique ou
tecla, nenhum `play()`, nenhum `AudioContext`. Nada retoma a música ao reabrir; efeito visual nunca dispara som sozinho.

## Não entra

Módulos novos, mudança nas animações do Java, tela de backup, controles de mídia do sistema, deploy.

## Ordem, testes e aceite

EffectLayer → efeitos de linha e player → celebrações → referências e orçamento → PWA. Vitest com os testes Java de efeitos e
celebrações; Playwright (Chromium) sobre o build: comemorar, recarregar sem repetir, offline, atualização e primeiro gesto.
`checksum:assets`, tipos, lint e build. Um commit ao final, push só da `web-mobile`, sem merge e sem deploy.

## Decisões suas (recomendo a primeira de cada)

1. **Offline:** guardar tudo na instalação, inclusive as 7 músicas (≈ 25 MB) / só o app, e cada música após tocar (≈ 12 MB).
2. **Aviso de versão nova:** texto no rodapé que já existe, “Nova versão pronta: feche e abra o MyDiary” / botão “Atualizar”
   (layout novo).
3. **Ícones do app:** hoje não há. Criar PNGs 192 e 512 novos a partir do logotipo, sem alterar o original (é uma imagem
   derivada, exceção à regra de não redimensionar) / você fornece os ícones.

## Riscos e pendências

Instalação e offline testados só no Chromium; Firefox, WebKit e celular sem teste. O navegador pode apagar o cache sob falta de
espaço. Publicar exige o projeto na Vercel e as licenças (Suno, Pixabay, fonte).

## Resultado

Implementado como planejado. Condições da aprovação: Service Worker registrado só na build de produção, depois do primeiro
desenho; `vercel.json` com `Cache-Control: no-cache` para `sw.js` e o manifesto; `?state=` continua só no desenvolvimento.

- Efeitos: `src/ui/anim/effect-layer.ts`, `src/ui/celebration-scene.ts` (canvas sobreposto) e linhas/ícone no `MainScene`.
- PWA: `src/pwa/`, `scripts/pwa-plugin.ts` (gera `dist/sw.js`), `public/manifest.webmanifest` e `public/icons/`
  (`node scripts/generate-pwa-icons.mjs`, o logotipo como o app o desenha).
- Referências e compostos: `scripts/generate-stage7-references.ps1`, `node tests/visual/composite-effects.mjs`,
  [tests/visual/reports/etapa7](../tests/visual/reports/etapa7/README.md).
- Testes: Vitest (efeitos, controlador, confete igual ao gerador de 64 bits do Java) e `scripts/test-pwa-browser.mjs`
  sobre a build (comemorações, offline, Range, atualização entre dois builds com o IndexedDB idêntico, download
  incompleto descartado, nada soa antes de um gesto). Os compostos das Etapas 5 e 6 saíram sem alteração.

### Orçamento de repintura: não cumprido em parte

[Tabela completa](../tests/visual/reports/etapa7/performance.md) (`node tests/visual/measure-effects.mjs`; cada quadro inclui
um `getImageData` de 1 px para esvaziar a fila do canvas). 17 dos 36 casos ficaram fora, em duas execuções; nenhum desenho
foi mudado por causa disso.

- DPR 1, CPU normal: dentro, salvo as linhas de tarefa na borda do limite (p95 de 6 a 13 ms entre execuções; limite 8).
- DPR 2, CPU normal: linhas de 12 a 16 ms (limite 8); anel e comemorações dentro; letreiro 5 e 11 ms.
- CPU 4×: linhas de 70 a 250 ms e rodapé de 39 a 99 ms (limite 33); conquista máxima e, em DPR 2, medalha pouco acima de 50.
  Esses números variam muito entre execuções e crescem bem mais que 4×; a causa não foi investigada.
- Primeira comemoração (bitmaps ainda não escalados): um quadro isolado de até 36 ms (CPU normal) e 600 ms (CPU 4×).

Causa provável das linhas: cada quadro refaz o painel principal inteiro. Caminho a avaliar: recortar só as linhas em efeito.

### Pendências

Instalação e offline só no Chromium; Firefox, WebKit e celular sem teste. Projeto na Vercel, licenças e conflito de abas
em `notes` continuam abertos. `heart-stars.png` tem um pequeno risco claro à direita, visível no ícone com fundo escuro.

## Otimização das linhas de tarefa (uma rodada)

Cada efeito de linha passou a redesenhar só a sua área (`rowEffectArea` em `src/ui/main-scene.ts`), em pixels inteiros e
com margem; áreas que se cruzam são unidas. A primeira comemoração ganhou um pré-aquecimento barato dos bitmaps de tamanho
fixo (`CelebrationScene.warm`, 1,5 s depois de abrir). Isso substitui os números e a causa provável da seção acima.

Medição: [antes](../tests/visual/reports/etapa7/performance-antes.md), [depois](../tests/visual/reports/etapa7/performance.md)
(15 execuções por caso; `node tests/visual/measure-effects.mjs`). Compostos das Etapas 4 a 7:
[0 pixels diferentes](../tests/visual/reports/etapa7/diff-otimizacao.md).

- Fora do orçamento: 14 casos antes, 11 depois.
- Dispersão: antes, só o anel do player (DPR 1, CPU 4×, ±50%) passava de ±30%; depois, também linha criada e estrela em
  4× e o anel em DPR 1 (valores abaixo de 1 ms). Causa provável: a medição (a desaceleração por CDP pesa de forma irregular
  em quadros curtos e o p95 de 20 a 40 quadros é quase o pior quadro). O coalescer não entra na medição; GC não foi
  verificado por trace.
- Medalha em DPR 2, 4×: passou de 49 para 56,6 ms entre as duas sessões, sem mudança no desenho dela. Repetida alternando
  as duas versões (15 execuções cada): 62,3 antes e 51,8 depois. É variação entre sessões, na borda do limite.

### Refinamentos que ficam (CPU 4×, p95 em ms)

- Linhas (limite 33): concluída 33,6 e excluída 47,4 em DPR 1; criada 35,1, concluída 62,4 e excluída 59,1 em DPR 2.
  A exclusão ainda coincide com a mudança da lista, que refaz o painel principal.
- Rodapé (limite 33): troca 46 e 74; letreiro 53 e 79.
- Medalha 57 e conquista máxima 67 em DPR 2 (limite 50).
- Primeira comemoração: o aquecimento reduziu o pior quadro frio da medalha e da máxima, mas a estrela continua em cerca de
  160 a 180 ms (4×), com casos isolados acima de 400. Os tamanhos dela mudam a cada quadro; aquecê-los exige mais do que
  esta rodada.

## Antisserrilhado nos quadros intermediários (diagnóstico; não corrigido)

Causa: o rasterizador do Chromium não produz a mesma cobertura para um caminho quando um recorte o atravessa. O recorte
está em pixels inteiros; o que muda é o antisserrilhado de curvas e retas inclinadas cortadas por ele (aqui, os contornos
do texto na borda superior: o título “Tarefas” e o texto do campo).

- Reprodução mínima em Chromium 159, a mesma forma com e sem recorte: círculos, curvas, polígonos e traços inclinados
  diferem (Δ até 84/255) a até cerca de 160 px da borda; imagem escalada não difere; retângulo, só em 1 de 153 posições (Δ 1).
- No app (1397×742, DPR 1), nos redesenhos de uma região só, tirar apenas o recorte (mantendo a cópia da base) leva a
  diferença dentro da região a 0 px em todos os quadros. Quadros com duas regiões não servem a esse controle.
- Os pixels ficam na tela até algo redesenhá-los: por isso efeitos simultâneos somam mais (as bordas de recortes de quadros
  anteriores continuam).
- Assentado (200 ms depois), o quadro é refeito sem recortes: 0 bytes de diferença.

Não há correção pequena: como a diferença não se limita a uma faixa junto à borda, aumentar a margem não a elimina. Ser
exato exigiria desenhar as seções sem recorte num canvas auxiliar e copiar a área, o que volta a rasterizar o painel
inteiro a cada quadro e desfaz o ganho desta etapa. Não verificado em canvas com GPU fora do headless.
