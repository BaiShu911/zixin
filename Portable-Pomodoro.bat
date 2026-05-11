@echo off
title 番茄钟专业版 - 便携版

cd /d "%~dp0"

echo ==========================================
echo     番茄钟专业版 - 便携版
echo ==========================================
echo.

REM 检查 Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo 错误：未安装 Node.js
    echo 请下载安装：https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM 检查依赖
if not exist "node_modules" (
    echo 正在安装依赖...
    call npm install
    if errorlevel 1 (
        echo.
        echo 安装失败！请检查网络连接。
        pause
        exit /b 1
    )
    echo.
    echo 依赖安装完成！
    echo.
)

REM 运行应用
echo 正在启动番茄钟...
echo 按Ctrl+C可以退出应用
echo.

call npm start

echo.
echo 应用已退出。
echo.