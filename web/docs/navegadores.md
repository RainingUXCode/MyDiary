# Rodada de navegadores

Chromium 159, Firefox 159 e WebKit 27.2 do Playwright 1.65.2, headless, Windows 11. **O WebKit do Playwright no Windows
não é o Safari**: não tem `OffscreenCanvas` nem Web Audio e o `<audio>` só toca de URL http.

## Como repetir

```powershell
npx playwright install firefox webkit
$env:BROWSER = 'firefox'; npm run test:browser
$env:BROWSER = 'firefox'; $env:VISUAL_OUT = '.tmp/e4-firefox'; node tests/visual/measure-visual.mjs
node tests/visual/text-browsers.mjs chromium=tests/visual/reports/etapa4 firefox=.tmp/e4-firefox webkit=.tmp/e4-webkit
```

(Idem com `webkit`; `Remove-Item Env:BROWSER, Env:VISUAL_OUT` volta ao Chromium.)

## Resultado por cenário

| Cenário | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Persistência: gravar, recarregar, importar (recusa sem confirmação, inválido, abortado), estado corrompido | ok | ok | ok |
| Duas abas, tarefas e bilhetes, nos dois sentidos, com o aviso no rodapé | ok | ok | ok |
| Armazenamento persistente pedido só depois da primeira gravação | ok | ok | ok |
| Interação (13 estados parcial = inteiro) | ok | ok (depois da correção 1) | ok (depois da correção 2) |
| Nada soa antes de um gesto; volumes de música e efeitos separados | ok | ok | volumes guardados; efeitos não verificáveis |
| Música acrescentada: guardar e tocar a cópia | ok | ok | guarda; tocar não verificável |
| PWA: offline e atualização entre dois builds com IndexedDB intacto | ok | ok | ok; música offline não verificável |
| Caixas de tinta (312) com alguma borda a mais de 1 px do Java | 1 | 1 | 0 |
| Larguras (378 cadeias) a mais de 1 px do Java | 7 | 7 | 7 |

As 7 cadeias são a mensagem “✓ Concluída” da sonda Java, nos três motores (até 7 px no Chromium, 8 px nos outros); a caixa
de tinta desse texto no rodapé coincide com a do Java. A caixa do Chromium e do Firefox (`task-5`, 1920×1080, topo 3 px)
é a causa já registrada na Etapa 4 (borda da base da tarefa concluída entra na janela de tinta).

## Corrigido (nada muda no Chromium)

1. **Firefox: o app não abria.** `navigator.storage.persist()` fica pendente até a pessoa responder ao pedido de
   permissão, e a abertura esperava por ele. Agora o pedido só é feito depois da primeira gravação da pessoa, sem que
   nada espere (testes em `app-core-persistence.test.ts`).
2. **WebKit sem `OffscreenCanvas` (também Safari anterior ao 16.4): a tela não desenhava.** Canvas fora da página como
   reserva (`src/ui/new-canvas.ts`).
3. **WebKit no Windows: o ✔ do rodapé saía como emoji colorido** e empurrava o texto. Fonte de símbolos na lista só para
   esse caractere (`glyphFont`, em `text-painter.ts`).

## Diferenças que ficam

### Obrigatório

Nenhuma conhecida depois das correções.

### Importante

- Todos os motores: conflito entre abas em preferências dos observadores, efeitos sonoros e playlist continua com o
  texto genérico de falha ao salvar; o aviso “Dados alterados em outra aba. Recarregue a página.” vale para tarefas e
  bilhetes.
- Todos os motores: backup e importação existem só no núcleo (`BackupService`); não há tela para usá-los.
- Safari real (macOS e iOS) não testado: efeitos sonoros, tocar música acrescentada, música offline, a regra de primeiro
  gesto e o ✔.
- WebKit sem perfil em disco (como numa janela privada) não guarda a cópia da música no IndexedDB.

### Refinamento

- Firefox: o pedido de armazenamento persistente aparece depois da primeira gravação de cada abertura enquanto não for
  respondido. Nada espera por ele; sem resposta em 500 ms o resultado fica indefinido.
- Firefox e WebKit, 1920×1080: o texto do rodapé depois do ✔ fica cerca de 2 px à direita (o ✔ da fonte do sistema é mais
  largo); erro médio da região 0,9 → 5,9.
- Firefox, 1920×1080: linhas de tarefa, histórico e cartões 0,4–0,7 nível acima do Chromium (máx. 22), por antisserrilhado
  ou reamostragem; causa não investigada.
- Caixas de tinta contra o Chromium: Firefox 302 iguais e 10 a 1 px; WebKit 299 iguais, 12 a 1 px e 1 a 3 px (a `task-5`
  acima, em que o WebKit coincide com o Java).

## Limites dos roteiros

- Firefox do Playwright: com o seletor de arquivos interceptado chega um `cancel` antes dos arquivos; o roteiro o ignora.
  O seletor nativo não foi verificado.
- WebKit: o roteiro de PWA usa perfil em disco. O que não roda no WebKit do Windows é pulado e dito na saída.
- O pedido de permissão do Firefox e o som em si não são observados por pessoa.
