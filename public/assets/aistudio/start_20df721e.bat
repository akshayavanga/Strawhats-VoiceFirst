@echo off
title VoiceFirst Server
cd /d "%~dp0"
echo ===================================================
echo   VoiceFirst - Telugu-First Business Assistant
echo ===================================================
echo Opening application in your default browser...
start http://localhost:3000
node server.js
pause
