@echo off
setlocal ENABLEDELAYEDEXPANSION

echo ==============================================
echo   APPLY DATABASE PATCHES (idempotent, safe)
echo ==============================================
echo.
if "%DB_HOST%"=="" set DB_HOST=localhost
if "%DB_PORT%"=="" set DB_PORT=3306
if "%DB_NAME%"=="" set DB_NAME=fashion_db

if "%DB_PASSWORD%"=="" (
  echo Enter DB root password (input will be visible):
  set /p DB_PASSWORD=Password: 
)

echo.
echo Applying patches to %DB_NAME% on %DB_HOST%:%DB_PORT% ...

for %%F in ("database\patches\*.sql") do (
  echo ------------------------------------------------
  echo Running patch: %%~nxF
  mysql -u root -p%DB_PASSWORD% -h %DB_HOST% -P %DB_PORT% %DB_NAME% < "%%F"
  if errorlevel 1 (
    echo ERROR running %%~nxF
    goto :end
  ) else (
    echo Done: %%~nxF
  )
)

echo.
echo All patches applied successfully.

:end
pause
endlocal
