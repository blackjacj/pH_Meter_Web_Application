@echo off
start "pH Monitor Backend" /d "%~dp0Backend" cmd /k ".venv\Scripts\activate.bat && python -m flask run"
start "pH Monitor Frontend" /d "%~dp0Frontend" cmd /k "npm start -- --open"