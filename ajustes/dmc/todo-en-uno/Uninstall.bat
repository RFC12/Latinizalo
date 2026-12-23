@echo off
title DmC All in One Fix
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\setup.ps1" -Action uninstall
echo.
pause
