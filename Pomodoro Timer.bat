@echo off
echo 启动番茄钟应用...
echo.

cd /d "%~dp0"

echo 如果遇到问题，请确保：
echo 1. 已安装 Node.js (https://nodejs.org/)
echo 2. 运行了 npm install 安装依赖
echo.

REM 尝试使用 npm start
call npm start

if errorlevel 1 (
    echo.
    echo npm start 失败，尝试直接运行...

    REM 检查是否有 electron
    if exist "node_modules\.bin\electron.cmd" (
        call node_modules\.bin\electron.cmd .
    ) else (
        echo 错误：未找到 Electron，请运行 npm install
    )
)

echo.
pause