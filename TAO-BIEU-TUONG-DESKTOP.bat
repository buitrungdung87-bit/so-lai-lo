@echo off
rem Tao bieu tuong "So Lai Lo" ngoai man hinh Desktop (lam mot lan).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\tao-bieu-tuong.ps1"
if errorlevel 1 echo Khong tao duoc bieu tuong. Ban chup man hinh loi nay gui lai nhe.
pause
