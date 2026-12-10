@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Installing project dependencies...
  call npm install
  if errorlevel 1 pause & exit /b 1
)
if not exist .env (
  copy .env.example .env >nul
  echo Created .env from .env.example. Edit it to change the admin password.
)
call npm run dev
pause
