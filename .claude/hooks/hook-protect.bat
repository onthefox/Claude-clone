@echo off
REM .claude/hooks/hook-protect.bat
REM Wrapper that calls the PowerShell script
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0hook-protect.ps1"
