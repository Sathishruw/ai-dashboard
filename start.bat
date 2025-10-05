@echo off
echo ===================================
echo   Metrics Dashboard Demo Setup
echo ===================================
echo.

echo Choose setup option:
echo 1) Frontend only (recommended for quick demo)
echo 2) Full stack (Frontend + Backend API)
set /p choice="Enter choice (1 or 2): "

if "%choice%"=="1" (
    echo.
    echo Starting Frontend...
    cd frontend
    
    if not exist "node_modules" (
        echo Installing dependencies...
        call npm install
    )
    
    echo Starting React app...
    call npm start
    
) else if "%choice%"=="2" (
    echo.
    echo Starting Full Stack...
    
    echo Starting Backend API...
    cd backend
    
    if not exist "venv" (
        echo Creating Python virtual environment...
        python -m venv venv
    )
    
    echo Activating virtual environment...
    call venv\Scripts\activate
    
    echo Installing Python dependencies...
    pip install -r requirements.txt
    
    echo Starting backend server...
    start cmd /k "python main.py"
    
    timeout /t 3
    
    echo Starting Frontend...
    cd ..\frontend
    
    if not exist "node_modules" (
        echo Installing frontend dependencies...
        call npm install
    )
    
    echo Starting React app...
    call npm start
    
) else (
    echo Invalid choice. Please run script again and choose 1 or 2.
    pause
)
