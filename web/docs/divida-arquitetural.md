# Dívida arquitetural

Regras em [CLAUDE.md](../CLAUDE.md), seção “Princípios SOLID”. As fronteiras de importação são conferidas por
[`src/architecture.test.ts`](../src/architecture.test.ts).

## Etapa zero (planejada)

**Importante.** Vem antes do primeiro módulo novo (diário, calendário, perfil, jogos), que também depende de mockup
aprovado. Sem mudança visual, protegida pelos testes e pelos compostos com 0 pixels diferentes. Consiste em pagar os
itens (a) a (d).

## Dívidas atuais

### (a) `PanelMode` é uma união fechada

`'TASKS' | 'OBSERVERS' | 'HISTORY'`, com `if` por modo em 7 arquivos: `ui/screen-model.ts`, `ui/main-scene.ts`,
`ui/scene-hit.ts`, `ui/notebook-interaction.ts`, `ui/widget/focus-ring.ts`, `ui/controller/app-controller.ts` e
`ui/controller/screen-assembler.ts`.

**Etapa zero:** tornar cada painel um módulo registrável.

### (b) `AppCore` concentra a composição

Cria serviços, observers, repositórios, fila de gravação e ouvintes do navegador (`pagehide`, `visibilitychange`), e
`open()` carrega documento por documento.

**Etapa zero:** registrar módulos persistentes, cada um com carregar, snapshot e gravar.

### (c) Dependência circular `application` ↔ `persistence`

- `application/app-core.ts` importa `MemoryDatabase`, `DocumentRepository` e `AutoSavePublisher`.
- `persistence/documents.ts` importa `application/observer-preferences`.
- `music/music-player.ts` importa `persistence/errors`.

**Etapa zero:** mover `DatabasePort` e os erros para a aplicação.

Dependências conhecidas de `application` para `persistence` (arquivos de produção). O teste de fronteiras aceita só
estas; a lista só deve diminuir.

| Arquivo em `application/` | Módulos de `persistence/` |
| --- | --- |
| `app-core.ts` | `database`, `documents`, `errors`, `types`, `write-queue` |
| `little-notes-service.ts` | `documents`, `errors` |

### (d) `AppController.handle` concentra responsabilidades

Navegação, notas, player, efeitos, avisos e erros passam pelo mesmo método e pela mesma classe.

**Etapa zero:** repartir por módulo.
