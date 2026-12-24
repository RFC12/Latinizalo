@echo off
title Rogue Overhaul - installer
cd /d "%~dp0"
if not exist "installer\install.ps1" (
  echo.
  echo   Extract the whole zip first, then open INSTALL.bat again.
  echo   Extrae primero todo el zip y vuelve a abrir INSTALL.bat.
  echo.
  pause
  exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "installer\install.ps1" %*
