@echo off
title NullPoint AI Call Security Backend Server
cd /d "%~dp0"
echo ===================================================
echo Starting NullPoint FastAPI + Gemini Backend Server
echo ===================================================

set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"

if exist "%PYTHON_EXE%" (
    echo Using Python: %PYTHON_EXE%
    "%PYTHON_EXE%" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
) else (
    echo Searching for python in system PATH...
    python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
)

pause
