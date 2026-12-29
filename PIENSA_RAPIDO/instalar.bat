@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instala Node.js 22 LTS desde https://nodejs.org y vuelve a ejecutar este archivo. & pause & exit /b 1)
call npm install || (echo Fallo la instalacion de dependencias. & pause & exit /b 1)
where ffmpeg >nul 2>nul || echo Aviso: FFmpeg no esta en el PATH. Solo hace falta para cambiar voz o sonidos. Instalalo con: winget install Gyan.FFmpeg
where python >nul 2>nul && (python -m pip install -r tools\requisitos.txt) || echo Aviso: Python no esta instalado. Solo hace falta para regenerar voz o sonidos.
echo.
echo Instalacion terminada. Abre iniciar.bat para ver la animacion.
pause
