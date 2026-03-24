@echo off
setlocal

set "PROJECT_DIR=C:\dev\titansecure-mobile-prototype"
set "EXPO_PUBLIC_API_BASE_URL=http://127.0.0.1:4000"
set "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=debug-placeholder"
set "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS=debug-placeholder"
set "WEB_PORT=8888"

cd /d "%PROJECT_DIR%"

echo Building and starting TitanSecure Web preview...
start "TitanSecure Mock API" cmd /k "cd /d "%PROJECT_DIR%" && npm.cmd run mock-api"
start "" http://127.0.0.1:%WEB_PORT%/
call npm.cmd run preview:web
