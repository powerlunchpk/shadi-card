@echo off
title Inshara ^& Moazam — Wedding Invitation Preview
echo Starting local preview server at http://localhost:4173/i/f9x4 ...
start "" http://localhost:4173/i/f9x4
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0preview.ps1" -Port 4173
