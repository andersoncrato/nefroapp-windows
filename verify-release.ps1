$ErrorActionPreference = 'Stop'
$testDir = Join-Path $env:RUNNER_TEMP 'nefroapp-install-test'
New-Item -ItemType Directory -Path $testDir -Force | Out-Null
$target = Join-Path $testDir 'app'
$binary = Join-Path $target 'NefroAPP Mearim.exe'
$candidate = (Get-ChildItem 'release/*.exe' -File -ErrorAction Stop | Select-Object -First 1).FullName
function Install-NefroApp($setup) {
  $proc = Start-Process -FilePath $setup -ArgumentList @('/S', '/currentuser', "/D=$target") -Wait -PassThru
  if ($proc.ExitCode -ne 0 -or !(Test-Path $binary)) { throw "Instalação falhou: $setup ($($proc.ExitCode))" }
}
function Test-Startup($stage, $profileName) {
  $profile = Join-Path $testDir $profileName
  node verify-installed.mjs $binary $profile $stage
  if ($LASTEXITCODE -ne 0) { throw "Falha na abertura: $stage" }
}
$latest = Invoke-RestMethod "https://api.github.com/repos/$env:GITHUB_REPOSITORY/releases/latest"
$old = @($latest.assets | Where-Object { $_.name -like '*.exe' })
if ($old.Count -ne 1) { throw 'Instalador anterior não identificado' }
$previous = Join-Path $testDir 'previous.exe'
Invoke-WebRequest $old[0].browser_download_url -OutFile $previous
if ($old[0].digest -and ("sha256:" + (Get-FileHash $previous).Hash.ToLower()) -ne $old[0].digest) { throw 'Hash do instalador anterior divergente' }
Install-NefroApp $previous
Test-Startup 'previous' 'profile'
Install-NefroApp $candidate
Test-Startup 'upgrade' 'profile'
$uninstall = Get-ChildItem $target -Filter 'Uninstall*.exe' | Select-Object -First 1
if (!$uninstall) { throw 'Desinstalador ausente' }
$proc = Start-Process $uninstall.FullName -ArgumentList '/S' -PassThru -Wait
for ($i=0; $i -lt 60 -and (Test-Path $binary); $i++) { Start-Sleep 1 }
if ($proc.ExitCode -ne 0 -or (Test-Path $binary)) { throw 'Falha ao desinstalar para o teste limpo' }
Install-NefroApp $candidate
Test-Startup 'clean' 'clean-profile'
