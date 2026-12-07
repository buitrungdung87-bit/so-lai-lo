@echo off
rem Mo phan mem "So Lai Lo" trong cua so rieng nhu mot ung dung.
rem Neu may khong cho chay PowerShell thi mo bang trinh duyet nhu binh thuong.
powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0tools\chay.ps1"
if errorlevel 1 start "" "%~dp0index.html"
