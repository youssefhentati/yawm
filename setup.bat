@echo off
echo.
echo  yawm v3 - setting up...
echo.
where node >nul 2>&1
if %errorlevel% neq 0 (echo  ERROR: Node.js not found. Go to https://nodejs.org & pause & exit /b 1)
echo  Installing dependencies...
call npm install --save-dev electron electron-builder
echo  Building...
call npm run build-win
echo.
echo  Done! Find yawm.exe in the "dist" folder.
echo.
pause
