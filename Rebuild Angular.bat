@echo off
cd /d "%~dp0Frontend"
call npm run build
echo.
echo Build finished. Close the pH Monitor Frontend window and run the start file again.
pause