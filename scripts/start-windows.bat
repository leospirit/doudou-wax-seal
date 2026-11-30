@echo off
REM Doudou wax seal - local preview
REM Keep this file ASCII-only: cmd mangles CJK batch files.
chcp 65001 >nul
setlocal
cd /d "%~dp0.."

set PORT=8080
if not "%~1"=="" set PORT=%~1

echo.
echo   Doudou wax seal - local preview
echo   --------------------------------------------
echo   site        : http://127.0.0.1:%PORT%/
echo   single file : single-file\doudou-seal.html  (double-click, no server)
echo   --------------------------------------------
echo   Close this window to stop the server
echo.

start "" "http://127.0.0.1:%PORT%/"
python -m http.server %PORT% --bind 0.0.0.0 --directory site
if errorlevel 1 py -m http.server %PORT% --bind 0.0.0.0 --directory site
pause
