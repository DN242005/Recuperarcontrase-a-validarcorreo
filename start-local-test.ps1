$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\\backend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\\frontend'; npm run dev"

Write-Host "Backend:  http://localhost:4000"
Write-Host "Frontend: http://localhost:5173"
Write-Host "Si usas hotspot, prueba desde el celular con:"
Write-Host "http://192.168.137.1:5173"
