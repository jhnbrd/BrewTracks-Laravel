# Start BrewTracks-Laravel (dev mode)
# Run this script from inside BrewTracks-Laravel\
param()

Write-Host "Starting BrewTracks Laravel..." -ForegroundColor Cyan

# Start Laravel artisan serve in background
$artisan = Start-Process powershell -ArgumentList '-NoExit', '-Command', 'php artisan serve --port=8000' -PassThru -WorkingDirectory $PSScriptRoot

# Wait a moment for Laravel to start
Start-Sleep -Seconds 2

# Start Vite dev server  
$vite = Start-Process powershell -ArgumentList '-NoExit', '-Command', 'npx vite --port 5173' -PassThru -WorkingDirectory $PSScriptRoot

Write-Host ""
Write-Host "======================================" -ForegroundColor Green
Write-Host "  BrewTracks Laravel is running!"      -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend:  http://localhost:5173" -ForegroundColor Yellow
Write-Host "  API:       http://localhost:8000/api" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Demo accounts (password: Demo@1234):" -ForegroundColor Cyan
Write-Host "    Owner    : admin123@jhnbrd.com" -ForegroundColor White
Write-Host "    Manager  : manager@jhnbrd.com" -ForegroundColor White
Write-Host "    Barista  : cashier123@jhnbrd.com" -ForegroundColor White
Write-Host "    Inventory: inv@jhnbrd.com" -ForegroundColor White
Write-Host "    HR/Acct  : hr@jhnbrd.com" -ForegroundColor White
Write-Host ""
Write-Host "  SuperAdmin: jhiannejoseberida@gmail.com / Admin@1234" -ForegroundColor Magenta
Write-Host ""
Write-Host "Press Ctrl+C to stop..." -ForegroundColor Gray
Wait-Process -Id $artisan.Id, $vite.Id
