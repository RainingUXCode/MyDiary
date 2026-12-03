$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$web = Join-Path $repo 'web'
$tmp = Join-Path $web '.tmp/etapa5-java'
$classes = Join-Path $tmp 'classes'
$source = Join-Path $tmp 'source'
$images = Join-Path $web 'tests/references/java/stage5'
New-Item -ItemType Directory -Force -Path $classes, $source, $images | Out-Null

Push-Location $repo
try {
  $javaHome = Get-ChildItem (Join-Path $web '.tmp/jdk') -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
  $javac = if (Get-Command javac -ErrorAction SilentlyContinue) { (Get-Command javac).Source } elseif ($javaHome) { Join-Path $javaHome.FullName 'bin/javac.exe' } else { throw 'JDK 17 não encontrado.' }
  $java = if (Get-Command java -ErrorAction SilentlyContinue) { (Get-Command java).Source } elseif ($javaHome) { Join-Path $javaHome.FullName 'bin/java.exe' } else { throw 'Runtime Java não encontrado.' }
  $gson = Join-Path $env:USERPROFILE '.m2/repository/com/google/code/gson/gson/2.10.1/gson-2.10.1.jar'
  if (-not (Test-Path $gson)) { $gson = Join-Path $web '.tmp/etapa4/gson-2.10.1.jar' }
  if (-not (Test-Path $gson)) { throw 'gson 2.10.1 não encontrado: rode antes scripts/generate-stage4-references.ps1.' }
  $commit = '64b34c12228fafb5e38f8404bc24d38834f86dc7'
  $archive = Join-Path $tmp 'java64.tar'
  git archive --format=tar -o $archive $commit src/main/java src/main/resources
  if ($LASTEXITCODE -ne 0) { throw "Não foi possível ler fontes Java do commit $commit." }
  tar -xf $archive -C $source
  if ($LASTEXITCODE -ne 0) { throw 'Não foi possível extrair as fontes Java temporárias.' }
  $sourceList = Join-Path $tmp 'sources.txt'
  $sourceFiles = @(Get-ChildItem (Join-Path $source 'src/main/java') -Filter '*.java' -Recurse | ForEach-Object FullName)
  $sourceFiles += Join-Path $web 'tests/reference-java/Etapa5ReferenceRenderer.java'
  [System.IO.File]::WriteAllLines($sourceList, $sourceFiles, [System.Text.UTF8Encoding]::new($false))
  & $javac --release 17 -encoding UTF-8 -cp $gson -d $classes "@$sourceList"
  if ($LASTEXITCODE -ne 0) { throw 'javac falhou ao compilar o gerador de referências.' }
  $runClassPath = "$classes;$gson;$(Join-Path $source 'src/main/resources')"
  & $java '-Djava.awt.headless=true' -cp $runClassPath com.observernotes.tools.Etapa5ReferenceRenderer `
    (Join-Path $web 'tests/reference-java/etapa5-states.json') (Join-Path $web 'tests/fixtures/java/screens') $images
  if ($LASTEXITCODE -ne 0) { throw 'O gerador Java falhou.' }

  $manifest = @(
    '# Referências da Etapa 5 (estados de interação)',
    '',
    "- Commit Java de referência: $commit.",
    '- Renderer: Etapa5ReferenceRenderer: eventos de mouse e teclado no NotebookCanvas do app, depois paintScene em 1397x742.',
    '- Estados e operações: tests/reference-java/etapa5-states.json. O tooltip é um componente do Swing e não entra no quadro.',
    '',
    '| Referência | SHA-256 |',
    '| --- | --- |'
  )
  Get-ChildItem $images -Filter '*.png' | Sort-Object Name | ForEach-Object {
    $manifest += "| $($_.Name) | $((Get-FileHash -Algorithm SHA256 -LiteralPath $_.FullName).Hash.ToLowerInvariant()) |"
  }
  [System.IO.File]::WriteAllText((Join-Path $images 'MANIFEST.md'), ($manifest -join "`n") + "`n", [System.Text.UTF8Encoding]::new($false))
} finally {
  Pop-Location
}
