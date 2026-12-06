@echo off
setlocal
cd /d "%~dp0"
echo UEBERMENSCH - http://127.0.0.1:8765/
echo Zum Beenden Strg+C druecken.
python -m http.server 8765 --bind 127.0.0.1
if errorlevel 1 pause
