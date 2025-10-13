@echo off
echo ========================================
echo CLEANUP UNUSED FILES - Backend Project
echo ========================================
echo.

REM Backup warning
echo WARNING: This will DELETE unused files!
echo Press Ctrl+C to cancel, or
pause

echo.
echo Starting cleanup...
echo.

REM ==========================================
REM 1. XOA THU MUC validators/ (DUPLICATE)
REM ==========================================
echo [1/6] Removing duplicate validators/ folder...
if exist "validators\" (
    rmdir /s /q "validators"
    echo ✓ Deleted validators/ folder ^(duplicate of validation/^)
) else (
    echo - validators/ already removed
)

REM ==========================================
REM 2. XOA TEST SCRIPTS (da test xong)
REM ==========================================
echo [2/6] Removing test scripts...
if exist "test-register.js" del /q "test-register.js" & echo ✓ Deleted test-register.js
if exist "test-register-token.js" del /q "test-register-token.js" & echo ✓ Deleted test-register-token.js
if exist "test-endpoints.js" del /q "test-endpoints.js" & echo ✓ Deleted test-endpoints.js

REM ==========================================
REM 3. XOA DEBUG SCRIPTS (da dung xong)
REM ==========================================
echo [3/6] Removing debug scripts...
if exist "debug-user-registration.js" del /q "debug-user-registration.js" & echo ✓ Deleted debug-user-registration.js
if exist "health-check.js" del /q "health-check.js" & echo ✓ Deleted health-check.js

REM ==========================================
REM 4. XOA FIX SCRIPTS (da chay xong)
REM ==========================================
echo [4/6] Removing fix scripts...
if exist "fix-response-helper.js" del /q "fix-response-helper.js" & echo ✓ Deleted fix-response-helper.js
if exist "fix-all-models-timestamps.js" del /q "fix-all-models-timestamps.js" & echo ✓ Deleted fix-all-models-timestamps.js

REM ==========================================
REM 5. XOA TEST SQL FILES (temporary)
REM ==========================================
echo [5/6] Removing temporary SQL test files...
if exist "test-user-id.sql" del /q "test-user-id.sql" & echo ✓ Deleted test-user-id.sql
if exist "test-user-timestamps.sql" del /q "test-user-timestamps.sql" & echo ✓ Deleted test-user-timestamps.sql
if exist "verify-database.sql" del /q "verify-database.sql" & echo ✓ Deleted verify-database.sql

REM ==========================================
REM 6. XOA WORD DOCUMENT (nen luu o noi khac)
REM ==========================================
echo [6/6] Removing Word document...
if exist "Chuyên đề CNPM_Báo cáo.docx" (
    del /q "Chuyên đề CNPM_Báo cáo.docx"
    echo ✓ Deleted "Chuyên đề CNPM_Báo cáo.docx" ^(move to docs if needed^)
)

echo.
echo ========================================
echo CLEANUP COMPLETED!
echo ========================================
echo.
echo Files removed:
echo   - validators/ folder ^(duplicate^)
echo   - 3 test scripts
echo   - 2 debug scripts
echo   - 2 fix scripts
echo   - 3 temporary SQL files
echo   - 1 Word document
echo.
echo Total: ~12 files/folders removed
echo.
echo Press any key to exit...
pause > nul
