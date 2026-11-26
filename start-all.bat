@echo off
title NullPoint AI Security Suite
cd /d "%~dp0"
echo ==========================================================
echo Starting NullPoint Backend (Port 8000) & Vite (Port 5173)
echo ==========================================================

start "NullPoint Backend (8000)" cmd /k "%~dp0start-backend.bat"
start "NullPoint Frontend (5173)" cmd /k "npm run dev"

echo Both services launched! Opening browser at http://localhost:5173 ...
timeout /t 3 >nul
start http://localhost:5173
