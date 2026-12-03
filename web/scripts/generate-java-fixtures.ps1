param([string]$SourceCommit = '64b34c12228fafb5e38f8404bc24d38834f86dc7')
$ErrorActionPreference = 'Stop'
$webRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$repoRoot = (Resolve-Path (Join-Path $webRoot '..')).Path
$fixtureRoot = Join-Path $webRoot 'tests\fixtures\java'
$work = Join-Path $webRoot ".tmp\java-fixtures-$PID"
$sourceRoot = Join-Path $work 'source'
$classes = Join-Path $work 'classes'
$archive = Join-Path $work 'source.tar'
function Get-Sha256([string]$Path) {
    $algorithm = [System.Security.Cryptography.SHA256]::Create()
    try { return ([BitConverter]::ToString($algorithm.ComputeHash([IO.File]::ReadAllBytes($Path)))).Replace('-', '').ToLowerInvariant() }
    finally { $algorithm.Dispose() }
}
New-Item -ItemType Directory -Force -Path $sourceRoot, $classes, $fixtureRoot | Out-Null
$compiler = Get-Command javac -ErrorAction SilentlyContinue
if ($null -eq $compiler) {
    $compiler = Get-ChildItem (Join-Path $env:USERPROFILE '.vscode\extensions\redhat.java-*\jre\*\bin\javac.exe') -ErrorAction SilentlyContinue |
        Sort-Object FullName -Descending | Select-Object -First 1
    if ($null -eq $compiler) { throw 'javac não encontrado.' }
    $javac = $compiler.FullName
} else { $javac = $compiler.Source }
$java = Join-Path (Split-Path $javac) 'java.exe'
$commit = (& git -C $repoRoot rev-parse --verify "$SourceCommit^{commit}").Trim()
if ($LASTEXITCODE -ne 0) { throw 'Commit-fonte inválido.' }
$gson = Join-Path $env:USERPROFILE '.m2\repository\com\google\code\gson\gson\2.10.1\gson-2.10.1.jar'
if (!(Test-Path $gson)) { throw "Gson 2.10.1 não encontrado: $gson" }
try {
    & git -C $repoRoot archive --format=tar "--output=$archive" $commit -- src/main/java
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao extrair as fontes do commit-fonte.' }
    & tar -xf $archive -C $sourceRoot
    if ($LASTEXITCODE -ne 0) { throw 'Falha ao abrir fontes Java temporárias.' }
    $runner = Join-Path $webRoot 'tests\reference-java\FixtureGenerator.java'
    & $javac --release 17 -encoding UTF-8 -cp $gson -sourcepath (Join-Path $sourceRoot 'src\main\java') -d $classes $runner
    if ($LASTEXITCODE -ne 0) { throw 'javac falhou compilando o gerador com os mappers reais.' }
    & $java -cp "$classes;$gson" com.observernotes.persistence.FixtureGenerator $fixtureRoot
    if ($LASTEXITCODE -ne 0) { throw 'O gerador Java de fixtures falhou.' }
    $runtime = (& $java --version 2>&1 | Select-Object -First 1).Trim()
    $manifest = @('# Fixtures geradas pelos mappers Java', '', "- Commit das fontes Java: ``$commit``", "- Compilador: ``$((& $javac -version 2>&1 | Out-String).Trim())`` usando ``--release 17``", "- Runtime: ``$runtime``", "- Sistema operacional: ``$([Environment]::OSVersion.VersionString)``", '- Gerador: `tests/reference-java/FixtureGenerator.java`', '- `state.json`, `settings.json` e `notes.json` sao produzidos por `JsonStateRepository`, `JsonSettingsRepository` e `JsonNotesRepository`.', '- `backup-envelope.example.json` combina os documentos Java completos, sem alterar os campos dos mappers.', '- `differential-route.json` e executado por `TaskService`, `TaskBoard`, `AchievementLedger` e `SynchronousEventBus` Java.', '', '## SHA-256', '', '| Arquivo | SHA-256 |', '| --- | --- |')
    Get-ChildItem $fixtureRoot -File -Filter '*.json' | Sort-Object Name | ForEach-Object {
        $hash = Get-Sha256 $_.FullName
        $manifest += "| ``$($_.Name)`` | ``$hash`` |"
    }
    $manifestText = [string]::Join([Environment]::NewLine, $manifest) + [Environment]::NewLine
    [IO.File]::WriteAllText((Join-Path $fixtureRoot 'MANIFEST.md'), $manifestText, [Text.UTF8Encoding]::new($false))
} finally {
    if (Test-Path $work) { Remove-Item -LiteralPath $work -Recurse -Force }
}
