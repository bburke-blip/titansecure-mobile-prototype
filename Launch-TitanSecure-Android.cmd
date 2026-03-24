@echo off
setlocal
set "PROJECT_DIR=C:\dev\titansecure-mobile-prototype"
set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
set "PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator;%PATH%"
set "EXPO_NO_TELEMETRY=1"
set "NODE_ENV=development"
set "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=debug-placeholder"
cd /d "%PROJECT_DIR%"
echo Starting TitanSecure mock API...
start "TitanSecure Mock API" cmd /k "cd /d "%PROJECT_DIR%" && npm.cmd run mock-api"
echo Starting TitanSecure Android app...
call npm.cmd run android