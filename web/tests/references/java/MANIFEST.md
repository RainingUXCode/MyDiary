# Manifesto das referências Java

- Commit-fonte: `64b34c12228fafb5e38f8404bc24d38834f86dc7`
- Compilador: `javac 25.0.4.1` (`javac --release 17`)
- Runtime: `openjdk 25.0.4.1 2026-08-18 LTS; OpenJDK Runtime Environment Temurin-25.0.4.1+1 (build 25.0.4.1+1-LTS); OpenJDK 64-Bit Server VM Temurin-25.0.4.1+1 (build 25.0.4.1+1-LTS, mixed mode, sharing)`
- Sistema operacional: `Microsoft Windows 11 Pro 10.0.22631 (build 22631)`
- Renderer: PreviewRenderer → NotebookCanvas.paintScene → MainScene.paint → Surface
- Estados: TASKS, OBSERVERS e HISTORY, usando o fixture MockupSample (Little Notes e card de Conquistas visíveis no resumo).

## SHA-256

| Arquivo | SHA-256 |
| --- | --- |
| `TASKS-1397x742.png` | `e556b60e2f59168bc33be8f59f049657e7d597854a4f7405c1b655dd998cff70` |
| `OBSERVERS-1397x742.png` | `dc4275fbd86ffbdc74f8948a85b7456a236ae3580e859f645cee9d237a0a2ed1` |
| `HISTORY-1397x742.png` | `edebc75408d39d02047c0df2bb051968fa64d4d0b8ffbc919dee40bf6b1a4599` |
| `TASKS-1920x1080.png` | `c280b35982bb7ae46d06c55d356f63f61e4733e4dc049c955be6214110fb4a5b` |
| `OBSERVERS-1920x1080.png` | `3f7c44574ddfde2d9a6d93ac4a83116dedae2a3f6754391bb98f4b609fa13d0c` |
| `HISTORY-1920x1080.png` | `89ca3e7d2e1938fadfaf31e472ff72b672c85580b6a0ef8ec7c306325a0700f3` |

## Referencias da Etapa 4

- Commit Java de referência: 64b34c12228fafb5e38f8404bc24d38834f86dc7.
- Renderer: Etapa4ReferenceRenderer -> NotebookCanvas.paintScene -> MainScene.paint -> Surface.
- Modelos JSON (incluindo o estado padrao vazio) e larguras de texto gerados pelo helper Java compilado junto com as fontes do commit; javac --release 17, sem usar classes pre-compiladas.
- JDK: openjdk version "17.0.21.1" 2026-11-17; compilador: javac 17.0.21.1.
- Sistema operacional: Microsoft Windows 11 Pro 10.0.22631.
- Estados (1397x742 e 1920x1080): tasks-notes-max, observers-notes-max, history-notes-max, tasks-six, observers-one-off, notes-partial.

| Referencia | SHA-256 |
| --- | --- |
| stage4/history-notes-max-1397x742.png | 3ed727af570b04cc8d2c8a72e96f258cbc4e182128c34608d2f364aecc9425d5 |
| stage4/history-notes-max-1920x1080.png | fb92a9ee653255438e54953c46e287918bbea0c7dc83f66240638aa7b6387f56 |
| stage4/notes-partial-1397x742.png | 3d9e66cfd7753597713d009507158e82870194ae38406ee67d1cb54855f8d87d |
| stage4/notes-partial-1920x1080.png | 2ca44197963b6bb30ca4ee8fb1f8bb1783b8fea6ab5971df9b3cfa4621c994f7 |
| stage4/observers-notes-max-1397x742.png | f26068aa4f8cc4a041450856f2b8355612a7e160b05f0d7cceae9c87401e8382 |
| stage4/observers-notes-max-1920x1080.png | 59010f0300e11dd0ad461b079a25f6ce2678acbe6bf3148f1a436f2876087cf0 |
| stage4/observers-one-off-1397x742.png | b70b561e9ef457e08d5433b3157314a4b47eb2a2fcbb42f6743b26e7b824c649 |
| stage4/observers-one-off-1920x1080.png | f87c19b42a807c46ced6614bb40fc5e45902f075c59f9dd93b9a28c8d8c9cb62 |
| stage4/tasks-notes-max-1397x742.png | 188def7731c902433222188571ad6190d0f8f6da93600f9aad3deb52626afd84 |
| stage4/tasks-notes-max-1920x1080.png | f72024b208e9546d28bed69c24fd95316a8a3be1b50427714bde01c4aaba66e7 |
| stage4/tasks-six-1397x742.png | 280ebc8373bb49e1492a21a8b2f916b271fc6d4ea120686c88e5492bb2f9e976 |
| stage4/tasks-six-1920x1080.png | 85404289b25e705a6d4235de9d3c6e07df45ace8f49507c344a198d25865c6e5 |
