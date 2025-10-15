Write-Host "Activating Python virtual environment..." -ForegroundColor Green

# Try to activate the virtual environment
try {
    & ".\env\Scripts\Activate.ps1"
    Write-Host "Virtual environment activated!" -ForegroundColor Green
} catch {
    Write-Host "PowerShell execution policy might be restricting script execution." -ForegroundColor Yellow
    Write-Host "You can manually activate by running: .\env\Scripts\python.exe" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Available commands:" -ForegroundColor Cyan
Write-Host "  - .\env\Scripts\python.exe manage.py runserver (from backend directory)" -ForegroundColor White
Write-Host "  - .\env\Scripts\python.exe manage.py migrate" -ForegroundColor White
Write-Host "  - .\env\Scripts\python.exe manage.py createsuperuser" -ForegroundColor White
Write-Host "  - .\env\Scripts\pip.exe install [package-name]" -ForegroundColor White
Write-Host ""
Write-Host "Virtual environment location: .\env\" -ForegroundColor Gray
