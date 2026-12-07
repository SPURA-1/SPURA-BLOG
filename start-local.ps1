# 一键拉起本地环境：MySQL(3307) -> 后端(3000) -> 前端(8080)
# 已经在跑的会自动跳过，双击 start-local.cmd 或右键用 PowerShell 运行

$ErrorActionPreference = 'SilentlyContinue'
$repo = Split-Path -Parent $MyInvocation.MyCommand.Path
$mysqlHome = 'F:\BLOG\mysql'

function Test-Port($port) {
  return [bool](Get-NetTCPConnection -LocalPort $port -State Listen)
}

Write-Host '=== SPURA-BLOG 本地环境 ===' -ForegroundColor Cyan

# 1. MySQL
if (Test-Port 3307) {
  Write-Host '[1/3] MySQL 已在 3307 运行'
} else {
  Write-Host '[1/3] 启动 MySQL ...'
  Start-Process -FilePath (Join-Path $mysqlHome 'bin\mysqld.exe') `
    -ArgumentList "--defaults-file=$mysqlHome\my.ini" -WindowStyle Hidden
  for ($i = 0; $i -lt 20 -and -not (Test-Port 3307); $i++) { Start-Sleep -Milliseconds 500 }
  if (Test-Port 3307) { Write-Host '      MySQL 就绪' } else { Write-Host '      MySQL 启动失败，请检查 F:\BLOG\mysql' -ForegroundColor Red }
}

# 2. 后端
if (Test-Port 3000) {
  Write-Host '[2/3] 后端已在 3000 运行'
} else {
  Write-Host '[2/3] 启动后端 ...'
  Start-Process -FilePath 'node.exe' -ArgumentList 'src/app.js' `
    -WorkingDirectory (Join-Path $repo 'server') -WindowStyle Hidden `
    -RedirectStandardOutput "$env:TEMP\spura-server.log" -RedirectStandardError "$env:TEMP\spura-server.err.log"
  for ($i = 0; $i -lt 30 -and -not (Test-Port 3000); $i++) { Start-Sleep -Milliseconds 500 }
  if (Test-Port 3000) { Write-Host '      后端就绪 http://127.0.0.1:3000' } else { Write-Host '      后端启动失败，见 %TEMP%\spura-server.log' -ForegroundColor Red }
}

# 3. 前端
if (Test-Port 8080) {
  Write-Host '[3/3] 前端已在 8080 运行'
} else {
  Write-Host '[3/3] 启动前端（首次编译约 10 秒）...'
  Start-Process -FilePath 'node.exe' `
    -ArgumentList 'node_modules/@vue/cli-service/bin/vue-cli-service.js', 'serve' `
    -WorkingDirectory $repo -WindowStyle Hidden `
    -RedirectStandardOutput "$env:TEMP\spura-web.log" -RedirectStandardError "$env:TEMP\spura-web.err.log"
  for ($i = 0; $i -lt 60 -and -not (Test-Port 8080); $i++) { Start-Sleep -Milliseconds 500 }
  if (Test-Port 8080) { Write-Host '      前端就绪 http://localhost:8080' } else { Write-Host '      前端启动失败，见 %TEMP%\spura-web.log' -ForegroundColor Red }
}

Write-Host ''
Write-Host '打开 http://localhost:8080   账号 spura / spura111' -ForegroundColor Green
Start-Process 'http://localhost:8080'
Write-Host ''
Write-Host '按任意键关闭本窗口（服务会继续在后台运行）'
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')