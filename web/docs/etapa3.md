# Etapa 3 — Persistência

## Documentos e compatibilidade

O IndexedDB (`mydiary`, object store `documents`) guarda registros com `revision` ao lado do valor JSON. A revisão fica fora do documento; os campos JSON seguem os mappers Java:

- `state`: `formatVersion`, `savedAt`, `tasks`, `achievements.scoredTaskIds`, `history` e `taskPage`.
- `settings`: `formatVersion` e `observers` (`HISTORY`, `COUNTER`, `ACHIEVEMENTS`). Chaves desconhecidas, incluindo a antiga Constelação, são ignoradas.
- `notes`: `formatVersion` e `notes` com `id` e `text` (até 3 itens, até 60 caracteres cada).

As fixtures ficam em `tests/fixtures/java/`. `npm run fixtures:java` extrai as fontes do commit `64b34c12228fafb5e38f8404bc24d38834f86dc7`, compila o `FixtureGenerator.java` com `javac --release 17` e executa os repositórios e mappers Java reais. O script atualiza `MANIFEST.md` com commit, JDK, sistema operacional e SHA-256. Nenhum JSON de fixture é montado à mão.

O exemplo do envelope, [backup-envelope.example.json](../tests/fixtures/java/backup-envelope.example.json), é gerado pelo mesmo programa Java a partir dos três arquivos de exemplo. Seus documentos são completos e preservam o JSON Java, incluindo somente `formatVersion`/`savedAt` que os repositórios Java realmente gravam.

## Revisões, fila e falhas

Cada gravação compara a revisão carregada com a revisão atual na mesma transação que aplica a mudança. Se outra aba já gravou, a operação falha com `dados alterados em outra aba`; o estado em memória continua disponível e `lastSaveError()` ou `lastSettingsSaveError()` expõe o erro. Tarefas, preferências e bilhetes usam revisões independentes.

As gravações de estado são serializadas e coalescem alterações pendentes, persistindo o último snapshot submetido depois da gravação em andamento. Preferências têm uma fila equivalente; os comandos do Little Notes são serializados. `pagehide` e `visibilitychange` (ao ocultar a página) tentam descarregar as filas. **Limitação do navegador:** esses eventos não garantem que uma transação assíncrona termine antes do processo ser suspenso ou encerrado.

Cada gravação de `state` copia a última versão válida para `state:backup` e grava a nova versão na mesma transação. Importar cria `import:backup`, com o snapshot anterior de `state`, `settings` e `notes`, e aplica os novos documentos numa única transação. Esse snapshot permanece até uma importação posterior concluir com sucesso. A falha aborta tanto a cópia quanto a substituição.

Documentos inválidos são guardados em chaves `state:corrupt:<data>`; as três cópias mais recentes são mantidas. O estado tenta recuperação por `state:backup`. A aplicação expõe mensagens de recuperação e não sobrescreve conteúdo inválido antes de preservá-lo.

Falhas de escrita distinguem `QuotaExceededError` (armazenamento cheio) de banco inacessível. A memória conserva as alterações; uma próxima mutação tenta salvar o snapshot pendente mais recente. Se o banco não puder ser aberto, a inicialização falha com erro exposto em vez de carregar dados vazios.

`navigator.storage.persist()` é solicitado na abertura. Seu resultado fica em `storagePersisted`; `shouldRemindBackup` sinaliza quando o navegador recusou, sem adicionar interface nesta etapa.

## Envelope de backup

O formato aceito está ilustrado no fixture Java citado acima:

```json
{
  "format": "mydiary-backup",
  "formatVersion": 1,
  "exportedAt": "2026-11-13T21:40:00Z",
  "documents": {
    "state": { "formatVersion": 1, "savedAt": "...", "tasks": [], "achievements": { "scoredTaskIds": [] }, "history": [], "taskPage": 0 },
    "settings": { "formatVersion": 1, "observers": { "HISTORY": true, "COUNTER": true, "ACHIEVEMENTS": true } },
    "notes": { "formatVersion": 1, "notes": [] }
  },
  "addedMusicNames": ["trilha-local.ogg"]
}
```

`documents` contém os JSONs completos, conforme os exemplos reais; os valores resumidos acima mostram o esquema. Áudio, caminhos de arquivos e conteúdo de músicas não entram; somente nomes são preservados. A importação exige `confirmed === true`, valida todo o envelope e todos os documentos antes de abrir a transação, e recusa JSON truncado, inválido ou de versão futura sem alterar registros.

## Etapa 6

`sfx-settings`, `music` e `tracks` continuam reservados para a Etapa 6. O backup da Etapa 3 aceita somente `addedMusicNames`; músicas adicionadas pela pessoa não são copiadas.

## Verificação diferencial

O item importante aprovado para esta etapa está implementado: o gerador Java produz `differential-route.json` com **34 operações** (16 criações, 16 conclusões, uma reabertura e uma exclusão), IDs e relógio fixos, desbloqueando os 16 marcos. Cada operação contém `op`, `id` e `title` quando aplicável. O resultado de referência contém tarefas finais, IDs pontuados, contagem concluída, total de pontos, histórico e eventos ordenados com payloads e instantes.

`differential-java.test.ts` reproduz o mesmo roteiro com as portas determinísticas do TypeScript e compara o objeto completo com o JSON produzido pelo Java.

## Testes de navegador

`npm run test:browser` usa Playwright `launchPersistentContext`, Chromium headless e `deviceScaleFactor=1`. O diretório de perfil é temporário e o mesmo caminho é reaberto após fechar o primeiro contexto. O cenário verifica duas páginas no mesmo contexto, conflitos de revisão para `state` e `settings`, tarefas/histórico/bilhetes/preferências após reabertura, exportação, limpeza do banco, importação, JSON inválido/truncado, versão futura e rollback de transação abortada sem alteração parcial.

O exemplo atual de resultado e ambiente sai no log da suíte; a execução de implementação foi validada em Chromium 159.0.8154.6 no Windows 11 (build 22631).

## Pendências importantes

- Confirmar em Playwright que `notes` usa a mesma detecção de conflito entre abas que `state` e `settings`: duas páginas devem carregar a mesma revisão; após uma gravar, a gravação da outra deve expor `dados alterados em outra aba` e preservar seu estado em memória. O teste de navegador atual cobre somente `state` e `settings`.
- Antes da publicação, repetir os cenários de persistência com Firefox e WebKit pelo Playwright, incluindo contexto persistente, reabertura, backup/importação e falhas. Registrar o risco de o Safari remover dados de sites sem uso ou sob pressão de armazenamento, mesmo com `navigator.storage.persist()` solicitado.
