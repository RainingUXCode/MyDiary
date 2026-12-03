# Etapa 6 — Áudio (plano aprovado)

Documento de decisões: “SFX, player, playlist, rodapé alternando a cada 6 s e músicas adicionadas pela pessoa.
Aceite: comportamento igual, incluindo volumes independentes.” Fonte: Java do commit 64b34c1. Etapa 5 aprovada.

## Entra

1. **Núcleo do player** (`music/`, sem navegador): `Playlist`, `PlayerEngine`, `MusicPlayer` e a porta `AudioBackend`, quase
   linha a linha: avanço automático, repetir, volta nas pontas, faixa que falha é marcada e pulada, retorno atrasado ignorado.
2. **Áudio no navegador:** música em `<audio>` com ganho = volume² (como o `VolumeScaler`); efeitos em Web Audio, os cinco
   decodificados uma vez, um por vez (o mais novo interrompe o anterior), ganho = volume. Nada toca antes de um clique ou tecla.
3. **Persistência:** documentos `music` e `sfx-settings` e o armazenamento `tracks` (banco versão 2, sem tocar no que existe).
   As sete músicas padrão vêm do site, entram uma única vez e não voltam se removidas. Conflito entre abas avisa, sem sobrescrever.
4. **Músicas da pessoa:** “+ Música” abre o seletor do navegador; o arquivo é copiado para `tracks`; repetidas são ignoradas.
5. **Interface** (geometria de `MainScene`/`PlayerUi`): botões do rodapé, botão da playlist no lugar do “NOVA!”, painel com
   tocar, subir, descer, remover, rolagem, repetir, volume da música, efeitos ligados e volume; roda, teclado, foco e Esc.
6. **SFX nas ações:** mesmas regras do `AppController` (clique, página, criar, concluir, medalha vence; slider em silêncio).
7. **Rodapé:** `FooterRotation` (6 s, “♪ Now Playing”, troca vertical de 400 ms, letreiro das mensagens longas), usando o
   redesenho parcial e o quadro refeito em repouso.

## Não entra

`EffectLayer` (inclusive efeitos de música), celebrações e PWA (Etapa 7); controles do sistema operacional; tela de backup.

## Ordem de trabalho

Núcleo e testes → persistência → áudio do navegador e SFX → rodapé → painel e seletor → referências e compostos.

## Testes e aceite

- Vitest: casos portados de `PlaylistTest`, `PlayerEngineTest`, `MusicPlayerTest`, `PlayerUiTest`, `DefaultPlaylistTest`,
  `VolumeScalerTest`, `SfxServiceTest`, `FooterRotationTest` e os efeitos sonoros do controlador, com áudio falso e relógio fixo.
- Playwright (Chromium): tocar, pausar, avançar, volumes independentes, adicionar um WAV gerado no teste, remover, recarregar
  (tudo volta e nada toca sozinho), banco da versão 1 atualizado sem perda, conflito de abas.
- Referências Java novas (rodapé com player, painel vazio, com faixas, tocando, faixa indisponível, efeitos desligados) e compostos
  Java | Web | diff para sua avaliação. As referências atuais não mudam.
- `checksum:assets`, tipos, lint e build. Um commit ao final, push só da `web-mobile`, sem merge e sem deploy.

## Decisões suas (recomendo as três)

1. **Formatos:** só MP3 e WAV. AIFF e AU, aceitos pelo Java, não tocam na maioria dos navegadores.
2. **Remover música adicionada:** apaga também a cópia guardada no navegador (no Java o arquivo original fica no computador,
   e aqui ele também fica; some só a cópia).
3. **Aviso de espaço:** no aviso do rodapé que já existe (“1 música adicionada · 4,2 MB guardados neste navegador”), sem tela nova.

## Riscos e pendências

- Áudio testado só no Chromium sem alto-falante: o som em si precisa da sua audição. Firefox, WebKit e celular sem teste.
- Cota do navegador pode recusar arquivos grandes: aviso no rodapé, sem afetar o resto.
- Antes de publicar: confirmar a licença das músicas (Suno), dos efeitos (Pixabay) e da fonte; Vercel continua pendente.

## Resultado

Entrou tudo o que o plano lista, com as três decisões recomendadas.

- Vitest: 273 testes. Playwright (Chromium): persistência, interação (13 estados) e o roteiro novo `scripts/test-audio-browser.mjs`
  (6 estados) com redesenho parcial idêntico à repintura completa. `checksum:assets`, tipos, lint e build sem erros.
- Referências Java novas em `tests/references/java/stage6` (10 estados) e compostos em `tests/visual/reports/etapa6`.
- Rodapé: a área de informação agora segue o Java (filete branco interno e texto sem redução, centrado). Por isso os quadros
  estáticos da web mudaram nessa faixa; os compostos da Etapa 5 foram regerados. Nenhuma referência Java aprovada mudou.
- O `PlayerUiTest` do Java em 64b34c1 espera rolagem máxima 3 com oito faixas; o modelo tem quatro linhas, e a web usa 4.
- No teste de letreiro da Etapa 5, a comparação passou a ignorar o rodapé, que agora também corre com o título longo.

## Pendências

- Ouvir o áudio de verdade; testar Firefox, WebKit e celular.
- Como no Java, com a playlist aberta no Histórico a borda ao redor de “+ Música” ainda aciona o CLEAR escondido
  (e, nas Tarefas, as setas de página escondidas). Mudar é decisão de regra.
- Licenças (Suno, Pixabay, fonte), Vercel, e EffectLayer, celebrações e PWA na Etapa 7.
