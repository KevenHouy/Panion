@echo off
echo Starting Panion Backend...
echo.
echo NOTE: Make sure PostgreSQL is running and database is set up!
echo.

cd backend
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)

if not exist .env (
    echo WARNING: .env file not found!
    echo Please create backend/.env with your configuration
    echo See SETUP_GUIDE.md for details
    echo.
    pause
)

echo.
echo Starting backend server...
echo Backend will be available at http://localhost:3000
echo.
call npm run dev


