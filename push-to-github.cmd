@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

if "%~1"=="" (
  echo 用法: push-to-github.cmd https://github.com/^<你的用户名^>/doudou-wax-seal.git
  echo.
  echo 先在 https://github.com/new 建一个空仓库（不要勾 README），再把地址填进来。
  exit /b 1
)

git remote remove origin >nul 2>&1
git remote add origin "%~1"
echo.
echo   推送目标: %~1
echo   首次会弹 GitHub 登录窗口，浏览器里授权即可。
echo.
git push -u origin main
if errorlevel 1 (
  echo.
  echo   推送失败。若提示需要密码，请到 https://github.com/settings/tokens
  echo   生成 classic token（勾 repo）当作密码粘贴。
)
echo.
pause
