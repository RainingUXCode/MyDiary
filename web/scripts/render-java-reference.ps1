param(
    [string]$SourceCommit = '64b34c12228fafb5e38f8404bc24d38834f86dc7'
)

$ErrorActionPreference = 'Stop'
$webRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$repositoryRoot = (Resolve-Path (Join-Path $webRoot '..')).Path
$referenceRoot = Join-Path $webRoot 'tests\references\java'
$workRoot = Join-Path $webRoot ".tmp\java-reference-$PID"
$sourceRoot = Join-Path $workRoot 'checkout'
$classesRoot = Join-Path $workRoot 'classes'
$testClassesRoot = Join-Path $workRoot 'test-classes'
$regeneratedRoot = Join-Path $workRoot 'regenerated'
$archive = Join-Path $workRoot 'source.tar'

New-Item -ItemType Directory -Force -Path $sourceRoot, $classesRoot, $testClassesRoot, $regeneratedRoot, $referenceRoot | Out-Null

$javacCommand = Get-Command javac -ErrorAction SilentlyContinue
if ($null -eq $javacCommand) {
    $bundledJavac = Get-ChildItem (Join-Path $env:USERPROFILE '.vscode\extensions\redhat.java-*\jre\*\bin\javac.exe') `
        -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1
    if ($null -eq $bundledJavac) { throw 'Não encontrei javac; instale um JDK para gerar as referências.' }
    $javacPath = $bundledJavac.FullName
} else {
    $javacPath = $javacCommand.Source
}
$javaPath = Join-Path (Split-Path $javacPath) 'java.exe'
if (!(Test-Path $javaPath)) { throw "java.exe não encontrado ao lado de javac: $javacPath" }

$resolvedCommit = (& git -C $repositoryRoot rev-parse --verify "$SourceCommit^{commit}").Trim()
if ($LASTEXITCODE -ne 0) { throw "Commit de referência inválido: $SourceCommit" }

Push-Location $repositoryRoot
try {
    & git archive --format=tar "--output=$archive" $resolvedCommit -- `
        pom.xml src/main/java src/main/resources `
        src/test/java/com/observernotes/tools/PreviewRenderer.java `
        src/test/java/com/observernotes/tools/MockupSample.java
    if ($LASTEXITCODE -ne 0) { throw 'Não foi possível extrair as fontes do commit indicado.' }
    & tar -xf $archive -C $sourceRoot
    if ($LASTEXITCODE -ne 0) { throw 'Não foi possível abrir o arquivo temporário de fontes Java.' }

    [xml]$pom = Get-Content -Raw -LiteralPath (Join-Path $sourceRoot 'pom.xml')
    $gsonDependency = $pom.project.dependencies.dependency | Where-Object artifactId -EQ 'gson' | Select-Object -First 1
    if ($null -eq $gsonDependency) { throw 'A dependência Gson não foi encontrada no pom.xml do commit.' }
    $gsonJar = Join-Path $env:USERPROFILE ".m2\repository\com\google\code\gson\gson\$($gsonDependency.version)\gson-$($gsonDependency.version).jar"
    if (!(Test-Path $gsonJar)) { throw "JAR Gson ausente no cache Maven local: $gsonJar" }

    $mainSources = Get-ChildItem (Join-Path $sourceRoot 'src\main\java') -Recurse -Filter '*.java' |
        ForEach-Object FullName
    & $javacPath --release 17 -encoding UTF-8 -cp $gsonJar -d $classesRoot $mainSources
    if ($LASTEXITCODE -ne 0) { throw 'javac falhou ao compilar as fontes de produção do commit.' }

    $rendererSources = @(
        (Join-Path $sourceRoot 'src\test\java\com\observernotes\tools\PreviewRenderer.java'),
        (Join-Path $sourceRoot 'src\test\java\com\observernotes\tools\MockupSample.java')
    )
    & $javacPath --release 17 -encoding UTF-8 -cp "$classesRoot;$gsonJar" -d $testClassesRoot $rendererSources
    if ($LASTEXITCODE -ne 0) { throw 'javac falhou ao compilar o PreviewRenderer e o estado de exemplo do commit.' }

    $runtimeJars = (Get-ChildItem (Join-Path $env:USERPROFILE '.m2\repository') -Recurse -Filter '*.jar' `
        -ErrorAction SilentlyContinue | ForEach-Object FullName) -join ';'
    $classpath = "$testClassesRoot;$classesRoot;$(Join-Path $sourceRoot 'src\main\resources');$runtimeJars"
    $sizes = @(@{ Width = 1397; Height = 742 }, @{ Width = 1920; Height = 1080 })
    $modes = @('TASKS', 'OBSERVERS', 'HISTORY')
    $results = [System.Collections.Generic.List[object]]::new()

    foreach ($size in $sizes) {
        foreach ($mode in $modes) {
            $name = "$mode-$($size.Width)x$($size.Height).png"
            $fresh = Join-Path $regeneratedRoot $name
            $existing = Join-Path $referenceRoot $name
            & $javaPath '-Djava.awt.headless=true' '-cp' $classpath `
                'com.observernotes.tools.PreviewRenderer' $fresh `
                "$($size.Width)" "$($size.Height)" $mode 'sample'
            if ($LASTEXITCODE -ne 0) { throw "PreviewRenderer falhou: $name" }

            $freshHash = (Get-FileHash -LiteralPath $fresh -Algorithm SHA256).Hash.ToLowerInvariant()
            if (Test-Path $existing) {
                $oldHash = (Get-FileHash -LiteralPath $existing -Algorithm SHA256).Hash.ToLowerInvariant()
                if ($oldHash -ne $freshHash) { throw "Referência mudou para $name (SHA-256 anterior $oldHash; novo $freshHash)." }
                Write-Host "IDÊNTICA: $name SHA-256 $freshHash"
            } else {
                Write-Host "GERADA: $name SHA-256 $freshHash"
            }
            Copy-Item -LiteralPath $fresh -Destination $existing -Force
            $results.Add([pscustomobject]@{ Name = $name; Hash = $freshHash })
        }
    }

    $compilerVersion = (& $javacPath -version 2>&1 | Out-String).Trim()
    $runtimeVersion = (& $javaPath --version 2>&1 | Out-String).Trim() -split "`r?`n" | Select-Object -First 3
    $os = Get-CimInstance Win32_OperatingSystem
    $manifest = @(
        '# Manifesto das referências Java',
        '',
        "- Commit-fonte: ``$resolvedCommit``",
        "- Compilador: ``$compilerVersion`` (``javac --release 17``)",
        "- Runtime: ``$($runtimeVersion -join '; ')``",
        "- Sistema operacional: ``$($os.Caption) $($os.Version) (build $($os.BuildNumber))``",
        '- Renderer: PreviewRenderer → NotebookCanvas.paintScene → MainScene.paint → Surface',
        '- Estados: TASKS, OBSERVERS e HISTORY, usando o fixture MockupSample (Little Notes e card de Conquistas visíveis no resumo).',
        '',
        '## SHA-256',
        '',
        '| Arquivo | SHA-256 |',
        '| --- | --- |'
    )
    foreach ($result in $results) { $manifest += "| ``$($result.Name)`` | ``$($result.Hash)`` |" }
    Set-Content -LiteralPath (Join-Path $referenceRoot 'MANIFEST.md') -Value $manifest -Encoding utf8
    Write-Host "Manifesto gravado: $(Join-Path $referenceRoot 'MANIFEST.md')"
}
finally {
    Pop-Location
}
