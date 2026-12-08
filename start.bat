@echo off
title BL_ADAM_07 portfolio
cd /d "%~dp0"
where python >nul 2>nul && (
  start "" http://localhost:8080
  python -m http.server 8080
  goto :eof
)
where node >nul 2>nul && (
  start "" http://localhost:8080
  npx --yes http-server -p 8080 -c-1
  goto :eof
)
echo Python or Node not found. Opening index.html directly...
start "" "%~dp0index.html"
