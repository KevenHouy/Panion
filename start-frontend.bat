@echo off
echo Starting Panion Frontend...
cd frontend
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
echo.
echo Starting frontend server...
echo Frontend will be available at http://localhost:3001
echo.
call npm run dev


