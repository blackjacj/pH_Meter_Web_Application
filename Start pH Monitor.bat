@echo off
start "pH Monitor Backend" /d "%~dp0Backend" cmd /k ".venv\Scripts\activate.bat && waitress-serve --listen=127.0.0.1:5000 --call app:create_app"
start "pH Monitor Frontend" /d "%~dp0Frontend" cmd /k "npx serve -s dist\capstone-practice\browser -l 4200 --no-clipboard"
timeout /t 5 /nobreak >nul
start "" http://localhost:4200