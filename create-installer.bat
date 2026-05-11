@echo off
echo ========================================
echo     番茄钟专业版 - 安装包制作工具
echo ========================================
echo.

cd /d "%~dp0"

echo 正在创建便携版安装包...
echo.

REM 创建发布目录
if not exist "release" mkdir release
if not exist "release\pomodoro-timer-pro" mkdir "release\pomodoro-timer-pro"

echo 复制应用文件...
xcopy "dist\win-unpacked" "release\pomodoro-timer-pro\" /E /I /H /Y >nul

echo 复制启动脚本...
copy "Portable-Pomodoro.bat" "release\pomodoro-timer-pro\" >nul
copy "RELEASE-NOTES.md" "release\pomodoro-timer-pro\" >nul

echo 创建说明文件...
echo @echo off > "release\pomodoro-timer-pro\启动应用.bat"
echo echo 启动番茄钟... >> "release\pomodoro-timer-pro\启动应用.bat"
echo cd /d "%%~dp0" >> "release\pomodoro-timer-pro\启动应用.bat"
echo call Portable-Pomodoro.bat >> "release\pomodoro-timer-pro\启动应用.bat"

echo.
echo ========================================
echo 便携版已创建在：release\pomodoro-timer-pro\
echo ========================================
echo.
echo 使用方法：
echo 1. 进入 release\pomodoro-timer-pro\ 目录
echo 2. 双击 "启动应用.bat" 运行番茄钟
echo 3. 或者直接运行 番茄钟.exe
echo.
echo 文件结构：
echo   - 番茄钟.exe (主程序)
echo   - Portable-Pomodoro.bat (启动脚本)
echo   - 启动应用.bat (简化启动器)
echo   - RELEASE-NOTES.md (说明文档)
echo.

pause