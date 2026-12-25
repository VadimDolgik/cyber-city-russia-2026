param(
  [int]$Budget = 25000,
  [string]$Url = 'http://127.0.0.1:8080/tests/run.html',
  [string]$Out = 'tests\_out.html',
  [string]$Err = 'tests\_err.txt',
  [string]$Size = '1280,720'
)
# Headless-прогон страницы в Chrome/Edge со СВЕЖИМ профилем (чтобы service worker не отдавал старый кэш).
# Пример: powershell -ExecutionPolicy Bypass -File tools\run_tests.ps1
$ErrorActionPreference = 'Stop'
$chrome = 'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe'
if (-not (Test-Path $chrome)) { $chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe' }
if (-not (Test-Path $chrome)) { $chrome = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' }
if (-not (Test-Path $chrome)) { throw 'Chrome/Edge не найден' }
$prof = Join-Path $env:TEMP 'cc_prof_test'
if (Test-Path $prof) { Remove-Item -Recurse -Force $prof -ErrorAction SilentlyContinue }
$a = @('--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
       ('--user-data-dir=' + $prof), ('--window-size=' + $Size), ('--virtual-time-budget=' + $Budget), '--dump-dom', $Url)
$p = Start-Process -FilePath $chrome -ArgumentList $a -PassThru -Wait -RedirectStandardOutput $Out -RedirectStandardError $Err
Write-Output ('exit=' + $p.ExitCode + ' out=' + (Get-Item $Out).Length + ' bytes; err=' + (Get-Item $Err).Length + ' bytes')
