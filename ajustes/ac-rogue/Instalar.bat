@echo off
chcp 65001 >nul
title Assassin's Creed Rogue - 21:9 y FPS
echo.
echo   1. Instalar 21:9, sin limite de FPS y con VSync
echo   2. Quitar y dejar el juego como estaba
echo   3. Salir
echo.
choice /c 123 /n /m "Elige una opcion [1-3] "
if errorlevel 3 exit /b
if errorlevel 2 (set "A=quitar") else (set "A=instalar")
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar.ps1" -Accion %A%
pause
