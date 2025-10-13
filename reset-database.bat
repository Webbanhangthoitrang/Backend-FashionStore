@echo off
echo ==========================================
echo         RESET DATABASE TO DEFAULT
echo ==========================================
echo.
echo This will:
echo - Delete ALL existing data
echo - Keep only Admin user (id=1)
echo - Reset AUTO_INCREMENT for new users to start from id=2
echo.
set /p confirm="Are you sure? (y/N): "

if /i "%confirm%"=="y" (
    echo.
    echo Resetting database...
    mysql -u root -p%DB_PASSWORD% -h %DB_HOST% -P %DB_PORT% %DB_NAME% < reset-data.sql
    
    if %ERRORLEVEL% == 0 (
        echo.
        echo ==========================================
        echo         RESET COMPLETED SUCCESSFULLY!
        echo ==========================================
        echo.
        echo Current state:
        echo - Admin user: id=1, email=admin@example.com
        echo - Next user registration will start from id=2
        echo - All other tables are empty
        echo.
    ) else (
        echo.
        echo ERROR: Reset failed!
    )
) else (
    echo Reset cancelled.
)

echo.
pause