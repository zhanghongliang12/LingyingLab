# 开发环境停止脚本
$ErrorActionPreference = "Stop"

Write-Host "停止开发环境服务..." -ForegroundColor Yellow

function Kill-Port($port) {
    $processes = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object OwningProcess
    if ($processes) {
        foreach ($proc in $processes) {
            if ($proc.OwningProcess) {
                $p = Get-Process -Id $proc.OwningProcess -ErrorAction SilentlyContinue
                if ($p) {
                    Write-Host "  停止: $($p.ProcessName) (PID: $($p.Id), 端口: $port)" -ForegroundColor Gray
                    Stop-Process -Id $proc.OwningProcess -Force -ErrorAction SilentlyContinue
                }
            }
        }
    }
}

Kill-Port 8003
Kill-Port 5173
Kill-Port 8001
Kill-Port 8002

Write-Host "所有服务已停止" -ForegroundColor Green
