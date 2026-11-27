@echo off
title NullPoint AI Call Security Backend Server
cd /d "%~dp0"
echo ===================================================
echo Starting NullPoint FastAPI + Gemini Backend Server
echo ===================================================

set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"

if exist "%PYTHON_EXE%" (
    echo Using Python: %PYTHON_EXE%
    "%PYTHON_EXE%" -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
) else (
    echo Searching for python in system PATH...
    node scripts\run-backend.js
)

pause
