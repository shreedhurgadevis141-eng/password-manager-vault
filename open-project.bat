@echo off
REM One-click starter for this project
REM - Opens a terminal and runs the dev server
REM - Opens the default browser to the local dev URL

cd /d "%~dp0"
echo Starting dev server in a new terminal...
start "Dev Server" cmd /k "npm run dev"
timeout /t 1 >nul
echo Opening browser to http://localhost:8443/
start "" "http://localhost:8443/"

exit /b 0
