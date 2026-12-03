# Fixtures geradas pelos mappers Java

- Commit das fontes Java: `64b34c12228fafb5e38f8404bc24d38834f86dc7`
- Compilador: `javac 25.0.4.1` usando `--release 17`
- Runtime: `openjdk 25.0.4.1 2026-08-18 LTS`
- Sistema operacional: `Microsoft Windows NT 10.0.22631.0`
- Gerador: `tests/reference-java/FixtureGenerator.java`
- `state.json`, `settings.json` e `notes.json` sao produzidos por `JsonStateRepository`, `JsonSettingsRepository` e `JsonNotesRepository`.
- `backup-envelope.example.json` combina os documentos Java completos, sem alterar os campos dos mappers.
- `differential-route.json` e executado por `TaskService`, `TaskBoard`, `AchievementLedger` e `SynchronousEventBus` Java.

## SHA-256

| Arquivo | SHA-256 |
| --- | --- |
| `backup-envelope.example.json` | `54ed893c175d9659d27a9d211cfda36bee1892145936c0dc816dc8ceb6944a3f` |
| `differential-route.json` | `286eb54a3857bf8d0efdc4a10939441af3ce3301ae8bd9bcc0b83d84c2035147` |
| `notes.json` | `cdd1598740ebdb4b5bb89d57edc48417649955e57ea2456da2d3e72934e4cca1` |
| `settings.json` | `2807d1e50fb1309b19bc7fbc9ac8761c60f6bcee73c9d172c043cfa51aede71c` |
| `state.json` | `4564e90f3bcbcd7af51f40b5a013658cc64814a229418e8fa7b0367f797fcde6` |
