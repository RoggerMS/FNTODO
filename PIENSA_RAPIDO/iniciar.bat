@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Las dependencias no estan instaladas. Se abre la vista previa autonoma.
  start "" "%~dp0previsualizacion.html"
  exit /b 0
)
call npm run preview
pause
