@echo off
setlocal

title ScorePredict - Student Performance Predictor

echo ======================================================================
echo           ScorePredict - Student Performance Predictor
echo ======================================================================
echo.

python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not found in system PATH.
    echo Please install Python 3.10+ and add it to your PATH.
    pause
    exit /b 1
)

node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not found in system PATH.
    echo Please install Node.js 18+ and npm.
    pause
    exit /b 1
)

echo [1/4] Checking machine learning model artifacts...

if exist "backend\models\linear_model.pkl" goto check_risk
echo       Training score prediction model (Linear Regression)...
python -m backend.ml.train
if errorlevel 1 (
    echo [ERROR] Linear Regression model training failed.
    pause
    exit /b 1
)

:check_risk
if exist "backend\risk_model\models\academic_risk_model.pkl" goto models_ready
echo       Training academic risk detection model (Logistic Regression)...
python -m backend.risk_model.train
if errorlevel 1 (
    echo [ERROR] Academic Risk model training failed.
    pause
    exit /b 1
)

:models_ready
echo       All machine learning model artifacts verified.
echo.

echo [2/4] Checking frontend dependencies...
if exist "frontend\node_modules\" goto deps_ready
echo       node_modules not found. Running npm install...
cd frontend
call npm install
cd ..
if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
)

:deps_ready
echo       Frontend dependencies verified.
echo.

echo [3/4] Starting FastAPI backend on http://127.0.0.1:8000 ...
start "ScorePredict Backend (FastAPI)" cmd /k "python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000"

echo.
echo [4/4] Starting React / Vite frontend on http://localhost:5173 ...
start "ScorePredict Frontend (Vite)" cmd /k "cd frontend && npm run dev"

echo.
echo ======================================================================
echo                   Services Launched Successfully!
echo ======================================================================
echo.
echo   * Score Predictor UI : http://localhost:5173
echo   * Risk Assessment UI : http://localhost:5173/risk-assessment
echo   * FastAPI Docs       : http://127.0.0.1:8000/docs
echo   * Health Check       : http://127.0.0.1:8000/health
echo.
echo Opening browser in 3 seconds...
ping 127.0.0.1 -n 4 >nul
start http://localhost:5173

echo.
echo Press any key to close this launcher window (servers will remain running).
pause >nul