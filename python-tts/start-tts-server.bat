@echo off
echo ============================================
echo   Brane Storm - Python TTS Server
echo ============================================
echo.
cd /d "%~dp0"

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH
    echo Please install Python from https://python.org
    pause
    exit /b 1
)

echo [INFO] Installing dependencies...
pip install -r requirements.txt -q

echo.
echo [INFO] Starting TTS Server on http://localhost:5000
echo [INFO] Press Ctrl+C to stop the server
echo.

python app.py
pause
