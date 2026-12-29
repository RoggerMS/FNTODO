@echo off
cd /d "%~dp0"
if not exist node_modules (
  call npm ci || (pause & exit /b 1)
)
echo Exportando el video MP4. Puede tardar bastante.
echo Para 60 FPS usa: renderizar.bat --fps 60
call npm run render -- %*
if errorlevel 1 (
  echo Fallo la exportacion. Revisa el error anterior.
  pause
  exit /b 1
)
pause
