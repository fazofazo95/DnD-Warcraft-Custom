Write-Host ""
Write-Host "  Shutting down..." -ForegroundColor Yellow

# Kill the Go server (anything on port 8080)
$port8080 = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
if ($port8080) {
    Stop-Process -Id $port8080 -Force -ErrorAction SilentlyContinue
    Write-Host "  Server stopped." -ForegroundColor Green
} else {
    Write-Host "  Server was not running." -ForegroundColor Gray
}

# Kill cloudflared
$cf = Get-Process cloudflared -ErrorAction SilentlyContinue
if ($cf) {
    $cf | Stop-Process -Force
    Write-Host "  Tunnel closed." -ForegroundColor Green
} else {
    Write-Host "  Tunnel was not running." -ForegroundColor Gray
}

Write-Host ""
Write-Host "  All done. Your app is offline." -ForegroundColor Cyan
Write-Host ""
Read-Host "  Press Enter to close"
