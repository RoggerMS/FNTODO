@echo off
cd /d "%~dp0"
if not exist node_modules call npm install || (pause & exit /b 1)
echo Exportando el video MP4 en out\ep01.mp4. Puede tardar bastante.
echo Para 60 FPS usa: renderizar.bat --fps 60
call npm run render -- %*
pause
