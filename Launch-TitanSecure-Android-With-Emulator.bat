@echo off
setlocal

set "PROJECT_DIR=C:\dev\titansecure-mobile-prototype"
set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
set "EMULATOR_NAME=Medium_Phone_API_36.1"
set "PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator;%PATH%"
set "EXPO_NO_TELEMETRY=1"
set "NODE_ENV=development"
set "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=debug-placeholder"

cd /d "%PROJECT_DIR%"

echo Checking emulator status...
adb.exe get-state 1>nul 2>nul
if errorlevel 1 (
  echo Starting Android emulator "%EMULATOR_NAME%"...
  start "" "%ANDROID_HOME%\emulator\emulator.exe" -avd "%EMULATOR_NAME%"

  echo Waiting for emulator to connect...
  adb.exe wait-for-device

  echo Waiting for Android to finish booting...
  :wait_boot
  for /f "delims=" %%i in ('adb.exe shell getprop sys.boot_completed 2^>nul') do set "BOOT_STATUS=%%i"
  if not "%BOOT_STATUS%"=="1" (
    timeout /t 5 /nobreak >nul
    goto wait_boot
  )
)

echo Starting TitanSecure mock API...
start "TitanSecure Mock API" cmd /k "cd /d "%PROJECT_DIR%" && npm.cmd run mock-api"

echo Starting TitanSecure Android app...
call npm.cmd run android