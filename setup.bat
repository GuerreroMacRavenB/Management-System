@echo off
echo ======================================================
echo   Tarlac Tourism - Inventory Supply Data System
echo   Setup Script for Windows
echo ======================================================
echo.

echo [1/4] Installing backend dependencies...
cd backend
call npm install
if %ERRORLEVEL% neq 0 ( echo ERROR: Backend install failed & pause & exit /b 1 )

echo.
echo [2/4] Copying .env file...
if not exist .env (
    copy .env.example .env
    echo .env created from example.
) else (
    echo .env already exists, skipping.
)

echo.
echo [3/4] Installing frontend dependencies...
cd ..\frontend
call npm install
if %ERRORLEVEL% neq 0 ( echo ERROR: Frontend install failed & pause & exit /b 1 )

echo.
echo ======================================================
echo   SETUP COMPLETE!
echo ======================================================
echo.
echo NEXT STEPS:
echo   1. Make sure MongoDB is running
echo   2. Edit backend\.env if you need to change DB settings
echo   3. Run: start-backend.bat   (in new terminal)
echo   4. Run: start-frontend.bat  (in new terminal)
echo   5. Open browser: http://localhost:3000
echo   6. Seed admin account: POST http://localhost:5000/api/auth/seed
echo.
pause
