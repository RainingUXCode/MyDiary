$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$web = Join-Path $repo 'web'
$tmp = Join-Path $web '.tmp/etapa4'
$classes = Join-Path $tmp 'classes'
$source = Join-Path $tmp 'source'
$fixtures = Join-Path $web 'tests/fixtures/java/screens'
$images = Join-Path $web 'tests/references/java/stage4'
New-Item -ItemType Directory -Force -Path $classes, $source, $fixtures, $images | Out-Null

Push-Location $repo
try {
  $javaHome = Get-ChildItem (Join-Path $web '.tmp/jdk') -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
  $javac = if (Get-Command javac -ErrorAction SilentlyContinue) { (Get-Command javac).Source } elseif ($javaHome) { Join-Path $javaHome.FullName 'bin/javac.exe' } else { throw 'JDK 17 não encontrado. Instale um JDK 17 e execute novamente.' }
  $java = if (Get-Command java -ErrorAction SilentlyContinue) { (Get-Command java).Source } elseif ($javaHome) { Join-Path $javaHome.FullName 'bin/java.exe' } else { throw 'Runtime Java não encontrado.' }
  $gson = Join-Path $env:USERPROFILE '.m2/repository/com/google/code/gson/gson/2.10.1/gson-2.10.1.jar'
  if (-not (Test-Path $gson)) {
    $gson = Join-Path $tmp 'gson-2.10.1.jar'
    Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/com/google/code/gson/gson/2.10.1/gson-2.10.1.jar' -OutFile $gson
  }
  $commit = '64b34c12228fafb5e38f8404bc24d38834f86dc7'
  $archive = Join-Path $tmp 'java64.tar'
  git archive --format=tar -o $archive $commit src/main/java src/main/resources src/test/java/com/observernotes/tools/MockupSample.java
  if ($LASTEXITCODE -ne 0) { throw "Não foi possível ler fontes Java do commit $commit." }
  tar -xf $archive -C $source
  if ($LASTEXITCODE -ne 0) { throw 'Não foi possível extrair as fontes Java temporárias.' }
  $sourceList = Join-Path $tmp 'sources.txt'
  $sourceFiles = @(Get-ChildItem (Join-Path $source 'src/main/java') -Filter '*.java' -Recurse | ForEach-Object FullName)
  $sourceFiles += Join-Path $source 'src/test/java/com/observernotes/tools/MockupSample.java'
  $sourceFiles += Join-Path $web 'tests/reference-java/Etapa4ReferenceRenderer.java'
  [System.IO.File]::WriteAllLines($sourceList, $sourceFiles, [System.Text.UTF8Encoding]::new($false))
  & $javac --release 17 -encoding UTF-8 -cp $gson -d $classes "@$sourceList"
  if ($LASTEXITCODE -ne 0) { throw 'javac falhou ao compilar o gerador de referências.' }
  $runClassPath = "$classes;$gson;$(Join-Path $source 'src/main/resources')"
  & $java '-Djava.awt.headless=true' -cp $runClassPath com.observernotes.tools.Etapa4ReferenceRenderer $fixtures $images
  if ($LASTEXITCODE -ne 0) { throw 'O gerador Java falhou.' }

  $sourceCommit = $commit
  $oldPreference = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $jdk = ((& $java -version 2>&1 | Select-Object -First 1).ToString()).Trim()
  $javacVersion = ((& $javac -version 2>&1 | Select-Object -First 1).ToString()).Trim()
  $ErrorActionPreference = $oldPreference
  $os = (Get-CimInstance Win32_OperatingSystem).Caption + ' ' + (Get-CimInstance Win32_OperatingSystem).Version
  $manifest = Join-Path $web 'tests/references/java/MANIFEST.md'
  $section = @(
    '',
    '## Referencias da Etapa 4',
    '',
    "- Commit Java de referencia: $sourceCommit.",
    '- Renderer: Etapa4ReferenceRenderer -> NotebookCanvas.paintScene -> MainScene.paint -> Surface.',
    '- Modelos JSON (incluindo o estado padrao vazio) e larguras de texto gerados pelo helper Java compilado junto com as fontes do commit; javac --release 17, sem usar classes pre-compiladas.',
    "- JDK: $jdk; compilador: $javacVersion.",
    "- Sistema operacional: $os.",
    '- Estados (1397x742 e 1920x1080): tasks-notes-max, observers-notes-max, history-notes-max, tasks-six, observers-one-off, notes-partial.',
    '',
    "| Referencia | SHA-256 |",
    "| --- | --- |"
  )
  Get-ChildItem $images -Filter '*.png' | Sort-Object Name | ForEach-Object {
    $hash = (Get-FileHash -Algorithm SHA256 -LiteralPath $_.FullName).Hash.ToLowerInvariant()
    $section += "| stage4/$($_.Name) | $hash |"
  }
  $manifestText = [System.IO.File]::ReadAllText($manifest, [System.Text.Encoding]::UTF8)
  $marker = '## Referencias da Etapa 4'
  $existing = $manifestText.IndexOf($marker)
  if ($existing -ge 0) { $manifestText = $manifestText.Substring(0, $existing).TrimEnd() + "`n" }
  [System.IO.File]::WriteAllText($manifest, $manifestText + ($section -join "`n") + "`n", [System.Text.UTF8Encoding]::new($false))
} finally {
  Pop-Location
}
