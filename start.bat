@echo off
chcp 65001 >nul
title Party Box v6.3 破冰桌游 - 640题8大领域版
echo.
echo ===================================================
echo   Party Box v6.3 破冰桌游 (12英雄 + 1236总题库)
echo ===================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js: https://nodejs.org/
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/2] 首次运行，正在安装依赖包...
    call npm install
    if %errorlevel% neq 0 (
        echo [错误] 依赖安装失败，请检查网络连接。
        pause
        exit /b 1
    )
)

echo [2/2] 正在启动破冰桌游 v6.3 服务...
start "" http://localhost:3000
node server.js
pause
