# MyDiary Web (pasta web/)

Regras permanentes (valem em todo pedido):

- Responda em português do Brasil. Resumo final de no máximo 20 linhas: implementado / testado / pendente.
- Só altere arquivos em web/. Nunca altere o Java, fontes, músicas, SFX, imagens, posicionamento nem as referências aprovadas. `npm run checksum:assets` deve passar.
- Não apague nem mova nada. Commit e push só quando eu autorizar no prompt, e somente na branch que eu indicar. Hoje a branch de trabalho e de produção é a main, e um push nela publica automaticamente no endereço público da Vercel; a web-mobile fica como cópia de referência. Sem merge nem force push.
- Alterações cirúrgicas, sem refatorações não pedidas. Sem novas dependências de execução (só React). Dependência de desenvolvimento só com justificativa.
- Geometria, cores e regras vêm do código Java (commit 64b34c1); nada de ajuste visual por tentativa.
- Fidelidade visual: o critério final é a minha avaliação dos compostos Java | Web | diff. Não defina limites nem acrescente medições além do que for pedido.

Etapas (documento "MyDiary Web — Decisões de arquitetura"): 1 fundação (feita), 2 núcleo (feita), 3 persistência (feita), 4 tela estática (em fechamento), 5 interação, 6 áudio, 7 conquistas, efeitos e PWA.

Pendências importantes: projeto na Vercel; persistência em Firefox e WebKit; conflito de abas no documento notes.

Ritmo: por etapa, planeje em até uma página, implemente tudo, rode os testes, faça o commit (se autorizado) e entregue o resumo. Pare antes só se houver uma decisão que seja minha (layout novo, mudança de regra de negócio, custo alto).

## Princípios SOLID (regra permanente)

1. Antes de alterar código, confira que a mudança respeita as fronteiras: `domain/` e `observer/` não importam `application`, `persistence`, `ui`, `audio`, `music`, `sfx` nem `pwa`; `application` não importa implementações concretas de `persistence` (só portas); `ui` não escreve direto na persistência.
2. Não refatore por conta própria. Se uma tarefa exigir editar vários arquivos por causa de um tipo fechado (como `PanelMode`), ou fizer `AppCore`/`AppController` crescerem, pare, registre em `web/docs/divida-arquitetural.md` e me avise.
3. Sem abstração especulativa: só crie interface ou módulo quando um uso real pedir.
4. Todo resumo de etapa termina com uma linha "SOLID: ok" ou "SOLID: dívida nova — <qual>".
5. Módulos novos (diário, calendário, perfil, jogos) só entram depois da "etapa zero" de preparação (em `web/docs/divida-arquitetural.md`) e com mockup aprovado.
