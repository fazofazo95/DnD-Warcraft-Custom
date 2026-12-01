# ── Build frontend ────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "  [1/3] Building frontend..." -ForegroundColor Yellow

Set-Location "$PSScriptRoot\frontend"
npm run build --silent
if ($LASTEXITCODE -ne 0) {
    Write-Host "  Build failed. Fix the errors above and try again." -ForegroundColor Red
    Read-Host "  Press Enter to close"
    exit 1
}
Write-Host "  Build complete." -ForegroundColor Green

# ── Start Go server ───────────────────────────────────────────────────────────
Write-Host "  [2/3] Starting server..." -ForegroundColor Yellow

# Kill any leftover instances first
$port8080 = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
if ($port8080) { Stop-Process -Id $port8080 -Force -ErrorAction SilentlyContinue }
Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

Set-Location $PSScriptRoot
Start-Process -FilePath "go" -ArgumentList "run ." -WorkingDirectory $PSScriptRoot -WindowStyle Hidden
Start-Sleep -Seconds 3
Write-Host "  Server running on :8080" -ForegroundColor Green

# ── Start Cloudflare tunnel ───────────────────────────────────────────────────
Write-Host "  [3/3] Opening tunnel..." -ForegroundColor Yellow

$cloudflared = "C:\Program Files (x86)\cloudflared\cloudflared.exe"
$logFile     = "$env:TEMP\cf_tunnel.log"
if (Test-Path $logFile) { Remove-Item $logFile -Force }

Start-Process -FilePath $cloudflared -ArgumentList "tunnel --url http://localhost:8080" -RedirectStandardError $logFile -WindowStyle Hidden

# Poll stderr for the public URL (up to 20 seconds)
$url = $null
for ($i = 0; $i -lt 20; $i++) {
    Start-Sleep -Seconds 1
    if (Test-Path $logFile) {
        $content = Get-Content $logFile -Raw -ErrorAction SilentlyContinue
        if ($content -match 'https://[a-z0-9\-]+\.trycloudflare\.com') {
            $url = $Matches[0]
            break
        }
    }
}

Write-Host ""
if ($url) {
    Write-Host "  ╔══════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "  ║                                                  ║" -ForegroundColor Cyan
    Write-Host "  ║   Your app is live at:                           ║" -ForegroundColor Cyan
    Write-Host "  ║   $url" -ForegroundColor White
    Write-Host "  ║                                                  ║" -ForegroundColor Cyan
    Write-Host "  ║   Share this link with your friends!             ║" -ForegroundColor Cyan
    Write-Host "  ║                                                  ║" -ForegroundColor Cyan
    Write-Host "  ╚══════════════════════════════════════════════════╝" -ForegroundColor Cyan

    # Copy to clipboard automatically
    $url | Set-Clipboard
    Write-Host ""
    Write-Host "  (URL copied to clipboard)" -ForegroundColor Gray
} else {
    Write-Host "  Tunnel started but URL not detected. Check: $logFile" -ForegroundColor Red
}

Write-Host ""
Write-Host "  Run stop.ps1 to shut everything down." -ForegroundColor Gray
Write-Host ""
Read-Host "  Press Enter to close this window (server keeps running)"
