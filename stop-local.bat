@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0local-control.ps1" -StopServer
if errorlevel 1 pause
