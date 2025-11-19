@echo off
echo ========================================
echo AI Yoga Pose Estimator - Windows Build
echo ========================================
echo.

echo Installing Node.js dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install Node.js dependencies
    pause
    exit /b 1
)

echo.
echo Building React application...
call npm run build
if %errorlevel% neq 0 (
    echo ERROR: Failed to build React application
    pause
    exit /b 1
)

echo.
echo Packaging Electron application for Windows...
call npm run build:electron
if %errorlevel% neq 0 (
    echo ERROR: Failed to package Electron application
    pause
    exit /b 1
)

echo.
echo ========================================
echo Build completed successfully!
echo Installer can be found in the 'dist' folder
echo ========================================
pause
