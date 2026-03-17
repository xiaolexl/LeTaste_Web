@echo off
echo ================================
echo   食堂菜品评分系统 - 安装脚本
echo ================================
echo.

echo [1/2] 正在安装依赖...
call npm install --registry=https://registry.npmmirror.com

if %errorlevel% neq 0 (
    echo.
    echo 错误：依赖安装失败！
    pause
    exit /b 1
)

echo.
echo [2/2] 正在启动开发服务器...
echo.
echo 成功后请在浏览器访问：http://localhost:3000
echo.
pause

call npm run dev
