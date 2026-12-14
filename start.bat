@echo off
cd /d "%~dp0"

set PORT=3000
if not "%~1"=="" set PORT=%~1

if not exist "node_modules" (
  echo Installing dependencies with Bun...
  bun install
  if errorlevel 1 (
    echo Failed to install dependencies.
    pause
    exit /b 1
  )
)

echo Starting portfolio dev server at http://localhost:%PORT% ...
start "" http://localhost:%PORT%
bun run dev -- -p %PORT%
if errorlevel 1 pause
