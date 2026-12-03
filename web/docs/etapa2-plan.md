# Etapa 2 — Núcleo sem tela

## Escopo e classes

Portar o domínio de tarefas e conquistas, os serviços de aplicação sem armazenamento e os contratos/implementações dos observadores. `AppCore`, `AutoSavePublisher` e `LittleNotesService` ficam para a Etapa 3 porque dependem de repositórios e persistência.

- **Domínio:** `Task`, `TaskId`, `TaskView`, `TaskBoard`, `CompletionResult`, `DomainState`, `DomainRestorer`, `BoardFullException`, `InvalidStateException`, `Milestone`, `RewardType`, `AchievementProgress`, `AchievementLedger`.
- **Eventos:** `DomainEvent`, `TaskCreated`, `TaskCompleted`, `TaskUncompleted`, `TaskDeleted`, `MilestoneUnlocked`.
- **Aplicação sem persistência:** `TaskService`, `ObserverRegistry`; `ObserverKind` e `ObserverPreferences` são tipos de apoio para o registro.
- **Observer:** `Observer`, `Subject`, `Subscription`, `EventPublisher`, `ObserverFailureHandler`, `SynchronousEventBus`, `HistoryEntry`, `HistoryObserver`, `CounterObserver`, `AchievementObserver`.

Os tipos equivalentes a records serão `readonly`, com arrays copiados e congelados na criação quando forem valores publicados. Métodos que alteram o estado retornarão novas projeções imutáveis.

## Portas determinísticas

`TaskService` receberá uma porta `Clock` com `instant(): string` e `TaskBoard` receberá `IdGenerator` com `next(): string`. Os testes usarão implementações fixas/roteirizadas. O núcleo não chamará `Date.now()`, `Math.random()` ou `crypto.randomUUID()` diretamente.

## Reentrância no lugar de `synchronized`

O monitor Java de `synchronized` é reentrante. Enquanto `TaskService.complete()` publica `TaskCompleted`, um observador pode chamar novamente o serviço. A chamada interna executa imediatamente na mesma pilha e publica seu evento de forma aninhada; após ela retornar, a entrega externa continua e o `MilestoneUnlocked` da conclusão externa só é publicado depois que a entrega de `TaskCompleted` termina.

No JavaScript, o serviço e o barramento também executarão de forma síncrona e não enfileirarão eventos nem aplicarão uma trava de não reentrância. Assim a chamada aninhada conserva a mesma ordem observável. `task-service.test.ts` terá um caso dedicado: o observador cria uma tarefa ao receber `TaskCompleted`, e o teste confere a ordem aninhada antes de `MilestoneUnlocked`.

## Matriz JUnit → Vitest

Contagens JUnit obtidas contando as anotações `@Test` no commit-base. Cada arquivo Vitest terá pelo menos a contagem correspondente; a cobertura extra de reentrância entra em `task-service.test.ts`.

| Classe JUnit | `@Test` | Arquivo Vitest | Casos previstos | Omissões justificadas |
| --- | ---: | --- | ---: | --- |
| `AchievementLedgerTest` | 4 | `achievement-ledger.test.ts` | 4 | Nenhuma |
| `AchievementProgressTest` | 5 | `achievement-progress.test.ts` | 5 | Nenhuma |
| `DomainRestorerTest` | 14 | `domain-restorer.test.ts` | 15 | +1 teste de cópia/congelamento do record `DomainState`. |
| `MilestoneTest` | 3 | `milestone.test.ts` | 3 | Nenhuma |
| `TaskBoardTest` | 12 | `task-board.test.ts` | 13 | +1 teste de congelamento da coleção retornada. |
| `ObserverRegistryTest` | 7 | `observer-registry.test.ts` | 8 | +1 teste de imutabilidade de `ObserverPreferences`. |
| `TaskServiceTest` | 18 | `task-service.test.ts` | 20 | 3 casos adicionais: reentrância, imutabilidade e portas determinísticas. `concurrentCalls` usa threads Java; o event loop JS não tem concorrência compartilhada. Cobertura substituta: cenário de reentrância síncrona, sem alegar equivalência a threads. |
| `ObserversTest` | 12 | `observers.test.ts` | 12 | Nenhuma |
| `SynchronousEventBusTest` | 6 | `synchronous-event-bus.test.ts` | 6 | Nenhuma |
| **Total** | **81** | **9 arquivos** | **86** | **4 verificações adicionais de imutabilidade; 1 teste de threads substituído e justificado** |

O caso Java de concorrência será documentado junto do teste substituto e não será silenciosamente contado como idêntico: a implementação JS preserva serialização pelo event loop e testa a única chamada síncrona reentrante que pode ocorrer durante a publicação.

Os dois arquivos JUnit abaixo ficam explicitamente adiados para a Etapa 3 junto de suas classes, por exercitarem integração com repositórios e salvamento; não são testes do núcleo sem persistência:

| Classe JUnit | `@Test` | Arquivo Vitest | Situação / justificativa |
| --- | ---: | --- | --- |
| `AppCorePersistenceTest` | 20 | `app-core-persistence.test.ts` | Adiado à Etapa 3 com `AppCore` e `AutoSavePublisher`; cobre carga, recuperação e persistência. |
| `LittleNotesServiceTest` | 2 | `little-notes-service.test.ts` | Adiado à Etapa 3 com `LittleNotesService`; depende de `NotesRepository`. |

## Aceite

Rodar `npm test` (Vitest), `npm run build`, lint e as verificações determinísticas do domínio. Os resultados esperados de estados, pontuação e sequência de eventos serão comparados com os asserts JUnit correspondentes; nenhum teste omitido ficará sem justificativa.
