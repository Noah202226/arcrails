@echo off
setlocal

pushd "%~dp0..\..\..\.." || exit /b 1

if /I "%~1"=="--build" goto run_build
if /I "%~1"=="--release" goto run_build

echo [1/2] Running TypeScript typecheck...
call npm.cmd run typecheck
if errorlevel 1 (
  echo Typecheck failed.
  popd
  exit /b 1
)

echo [2/2] Running ESLint...
call npm.cmd run lint
if errorlevel 1 (
  echo Lint failed.
  popd
  exit /b 1
)

echo Dev verification passed: typecheck and lint.
popd
exit /b 0

:run_build
echo [1/1] Running Next.js production build...
call npm.cmd run build
if errorlevel 1 (
  echo Production build failed.
  popd
  exit /b 1
)

echo Pre-push build verification passed.
popd
exit /b 0
