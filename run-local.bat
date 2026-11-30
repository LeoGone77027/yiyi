@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -m http.server 4173 --directory dist
  exit /b
)
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 4173 --directory dist
  exit /b
)
where node >nul 2>nul
if %errorlevel%==0 (
  node preview.mjs
  exit /b
)
echo Please install Python 3 or Node.js, then run this file again.
pause
