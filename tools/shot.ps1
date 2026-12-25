param(
  [string]$Query = 'scene=play',
  [string]$Size = '1280,720',
  [string]$Out = 'tests\shots\play.png',
  [int]$Budget = 1500
)
# Скриншот сцены tests/shot.html в headless Chrome (свежий профиль, без старого кэша SW).
# Пример: powershell -ExecutionPolicy Bypass -File tools\shot.ps1 -Query "scene=play&fire=1" -Size 1280,720 -Out tests\shots\play.png
$ErrorActionPreference = 'Stop'
$chrome = 'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe'
if (-not (Test-Path $chrome)) { $chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe' }
if (-not (Test-Path $chrome)) { $chrome = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' }
if (-not (Test-Path $chrome)) { throw 'Chrome/Edge не найден' }
$dir = Split-Path -Parent $Out
if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
$full = Join-Path (Get-Location) $Out
if (Test-Path $full) { Remove-Item -Force $full }
$prof = Join-Path $env:TEMP 'cc_prof_shot'
if (Test-Path $prof) { Remove-Item -Recurse -Force $prof -ErrorAction SilentlyContinue }
$err = Join-Path $env:TEMP 'cc_shot_err.txt'
$a = @('--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
       ('--user-data-dir=' + $prof), ('--window-size=' + $Size), ('--virtual-time-budget=' + $Budget),
       ('--screenshot=' + $full), ('http://127.0.0.1:8080/_shot.html?' + $Query))
$p = Start-Process -FilePath $chrome -ArgumentList $a -PassThru -Wait -RedirectStandardOutput (Join-Path $env:TEMP 'cc_shot_out.txt') -RedirectStandardError $err
$ok = Test-Path $full
Write-Output ('exit=' + $p.ExitCode + ' shot=' + $ok + ' ' + $(if ($ok) { (Get-Item $full).Length } else { 0 }) + ' bytes -> ' + $Out)
