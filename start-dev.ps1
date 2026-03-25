# 开发环境启动脚本 - 自动启动前后端服务
$ErrorActionPreference = "Stop"

$backendPort = 8003
$frontendPort = 5173
$condaEnv = "waoowaoo-backend"

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  灵影工坊 - 开发环境启动脚本" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# 清理占用端口的进程
function Kill-Port($port) {
    $processes = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object OwningProcess
    if ($processes) {
        foreach ($proc in $processes) {
            if ($proc.OwningProcess) {
                $p = Get-Process -Id $proc.OwningProcess -ErrorAction SilentlyContinue
                if ($p) {
                    $pidInfo = "PID: $($p.Id)"
                    Write-Host "  [清理] 停止占用端口 $port 的进程: $($p.ProcessName) ($pidInfo)" -ForegroundColor Yellow
                    Stop-Process -Id $proc.OwningProcess -Force -ErrorAction SilentlyContinue
                    Start-Sleep -Milliseconds 500
                }
            }
        }
    }
}

Write-Host "[1/4] 清理端口占用..." -ForegroundColor Green
Kill-Port $backendPort
Kill-Port $frontendPort
Write-Host "  端口清理完成" -ForegroundColor Green
Write-Host ""

# 检查 conda 环境
Write-Host "[2/4] 检查 conda 环境..." -ForegroundColor Green
$condaPath = "C:\conda\Scripts\conda.exe"
if (!(Test-Path $condaPath)) {
    Write-Host "  错误: 找不到 conda: $condaPath" -ForegroundColor Red
    exit 1
}
Write-Host "  conda 环境: $condaEnv" -ForegroundColor Cyan
Write-Host ""

# 启动后端服务
Write-Host "[3/4] 启动后端服务..." -ForegroundColor Green
$backendScriptFile = "$env:TEMP\waoowaoo_backend.py"
$backendScript = @'
import sys
sys.path.insert(0, "backend-python")
from uvicorn import run
from app.main import app
run(app, host="0.0.0.0", port=8003)
'@
$backendScript | Out-File -FilePath $backendScriptFile -Encoding utf8

$backendProcess = Start-Process -FilePath "C:\conda\envs\$condaEnv\python.exe" -ArgumentList $backendScriptFile -WorkingDirectory (Get-Location) -PassThru -NoNewWindow

Write-Host "  后端 PID: $($backendProcess.Id)" -ForegroundColor Cyan
Write-Host "  后端地址: http://localhost:$backendPort" -ForegroundColor Cyan
Write-Host ""

# 等待后端启动
Write-Host "  等待后端启动..." -ForegroundColor Yellow
$retries = 0
$maxRetries = 10
while ($retries -lt $maxRetries) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:$backendPort/health" -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -eq 200) {
            Write-Host "  后端启动成功!" -ForegroundColor Green
            break
        }
    } catch {
        $retries++
        Start-Sleep -Milliseconds 500
    }
}

if ($retries -ge $maxRetries) {
    Write-Host "  警告: 后端启动超时，但继续启动前端..." -ForegroundColor Yellow
}
Write-Host ""

# 启动前端服务
Write-Host "[4/4] 启动前端服务..." -ForegroundColor Green
$frontendProcess = Start-Process -FilePath "npm" -ArgumentList "run", "dev" -WorkingDirectory "frontend-vue" -PassThru

Write-Host "  前端 PID: $($frontendProcess.Id)" -ForegroundColor Cyan
Write-Host "  前端地址: http://localhost:$frontendPort" -ForegroundColor Cyan
Write-Host ""

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  服务启动完成!" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  前端: http://localhost:$frontendPort/zh" -ForegroundColor White
Write-Host "  后端: http://localhost:$backendPort/api/docs" -ForegroundColor White
Write-Host ""
Write-Host "  运行 stop-dev.ps1 停止所有服务" -ForegroundColor Yellow
Write-Host ""

Write-Host "  服务运行中，按任意键退出..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
