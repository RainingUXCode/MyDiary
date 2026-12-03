# Plano da Etapa 5 — Interação (aprovado e implementado)

Conforme o documento de decisões: “controlador, tarefas, paginação, foco, tooltips, reticiar títulos e campo de texto.
Aceite: mesmos fluxos do app Java, conferidos em roteiro curto.” Fonte: Java do commit 64b34c1.

## Entra

1. **Controlador** (`ui/controller`): `UiAction`, `ScreenAssembler`, `FooterMessages` (última notificação), avisos e falhas de
   gravação, e a parte do `AppController.handle` sem player e sem SFX, ligada a `AppCore`, `TaskService`,
   `LittleNotesService` e IndexedDB já portados. O `default-empty.json` deixa de ser a tela de produção.
2. **Ponteiro** (`InteractionState`, `ButtonId`): mesmos retângulos de `MainScene.hitTest`/`actionAt`; botões e itens agem ao
   soltar sobre o mesmo alvo; hover, pressionado e cursor como no Java.
3. **Tarefas e painéis:** criar, concluir, desfazer, excluir, 6 por página, setas; navegação entre os três painéis; ligar e
   desligar observadores; histórico com rolagem (roda) e limpar; avisos de título vazio e limite.
4. **Little Notes:** adicionar, editar, excluir (X ao passar o mouse, editar ou focar), salvar e cancelar.
5. **Campo de texto:** `<input>` real, transparente, sobre o campo; teclado, acentos, seleção e colar são dele; texto, cursor
   (pisca a 530 ms) e rolagem horizontal continuam pintados no canvas, como no Java. Mesmos limites do `TextInput`.
6. **Teclado e foco** (`FocusRing`): ordem de Tab, anel, atalhos e confirmação dupla (excluir tarefa, limpar histórico).
7. **Reticências, tooltips e letreiro:** tooltip do texto completo (tarefa e bilhete) e o deslocamento do título longo ao
   passar o mouse ou focar a linha.
8. **Acessibilidade mínima:** `aria-live` para os avisos; o canvas continua sendo a única tela visível.

## Não entra

SFX, player, playlist, alternância do rodapé a cada 6 s (Etapa 6); `EffectLayer`, celebrações e PWA (Etapa 7); navegação nova.
Os botões do player aparecem como hoje e não agem.

## Ordem de trabalho

1. **Redesenho:** hoje cada pintura refaz o quadro (repintura de 21–56 ms em CPU normal; 170–510 ms com CPU 4×), caro para
   hover, cursor e letreiro. Primeiro passo: camada fixa em cache e redesenho só do que muda; o quadro em repouso deve ficar
   idêntico byte a byte ao atual.
2. Controlador e persistência → ponteiro → campo de texto → bilhetes → teclado e foco → tooltips e letreiro.
3. Estados visuais de interação (hover, pressionado, foco, edição, tooltip) com referências novas geradas pelo Java e compostos
   Java | Web | diff para a sua avaliação. As referências atuais não mudam.

## Testes e aceite

- Vitest: casos portados dos testes Java de controlador, widgets, teclado e interação (`NotebookCanvas*Test`, `EndToEndTest`
  na parte sem áudio e efeitos).
- Playwright (Chromium): roteiro curto — criar, concluir, excluir, paginar, alternar painéis e observadores, bilhetes, recarregar
  e conferir que tudo permanece. Sem dependência nova.
- `checksum:assets`, tipos, lint e build. Um commit ao final, push só da `web-mobile`, sem merge e sem deploy.

## Decisões suas

- **Campo de texto:** aprovo o `<input>` transparente com texto pintado no canvas (recomendado; a seleção do navegador precisa
  ser pintada por nós) ou prefere o texto nativo visível, mais simples e menos fiel?
- **Correção prévia:** incluir no início desta etapa o 1 px de “espaço livre” e os cantos/posição dos bilhetes (relatório da
  Etapa 4)? Recomendo incluir.

## Riscos e pendências

- Foco, composição de acentos e área de transferência variam entre navegadores; Firefox e WebKit seguem sem teste.
- Conflito entre abas no documento `notes` precisa ser coberto aqui, porque os bilhetes passam a ser gravados pela tela.
- Projeto na Vercel continua pendente.

## Resultado

- Aprovado: `<input>` transparente e correção prévia (“espaço livre” e bilhetes).
- Redesenho: camada fixa e regiões alteradas durante a interação. O recorte muda o antisserrilhado das bordas que corta; 200 ms
  depois da última mudança as seções são refeitas sem recorte e o quadro fica idêntico, byte a byte, a um inteiro.
- `MemoryDatabase` passou a executar uma transação por vez, como o IndexedDB (gravações simultâneas se apagavam nos testes).
- Testes: Vitest e `npm run test:browser` (persistência e roteiro de interação, com o conflito de abas dos bilhetes).
- Referências Java dos estados: `scripts/generate-stage5-references.ps1`; compostos: `node tests/visual/composite-interaction.mjs`
  em `tests/visual/reports/etapa5/`. O tooltip é nativo (`title`) e não entra no quadro.
- Só na web: cor da seleção do texto. Avisos de partida num `alert` e confirmação do navegador ao sair com gravação pendente.
- Pendente: Firefox, WebKit e teclado de celular; rotação e letreiro do rodapé e player (Etapa 6); Vercel; revisar a licença da
  fonte (`docs/fonts-licencas/CloudSoft-README.txt`) antes de publicar.
