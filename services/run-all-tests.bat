@echo off
echo ========================================
echo Running All Service Tests
echo ========================================
echo.

set TOTAL_FAILED=0

echo [1/8] Testing UserService...
cd UserService
call npm test
if %ERRORLEVEL% NEQ 0 set /A TOTAL_FAILED+=1
cd ..
echo.

echo [2/8] Testing MovieService...
cd MovieService
call npm test
if %ERRORLEVEL% NEQ 0 set /A TOTAL_FAILED+=1
cd ..
echo.

echo [3/8] Testing TheaterService...
cd TheaterService
call npm test
if %ERRORLEVEL% NEQ 0 set /A TOTAL_FAILED+=1
cd ..
echo.

echo [4/8] Testing ScheduleService...
cd ScheduleService
call npm test
if %ERRORLEVEL% NEQ 0 set /A TOTAL_FAILED+=1
cd ..
echo.

echo [5/8] Testing BookingService...
cd BookingService
call npm test
if %ERRORLEVEL% NEQ 0 set /A TOTAL_FAILED+=1
cd ..
echo.

echo [6/8] Testing PaymentService...
cd PaymentService
call npm test
if %ERRORLEVEL% NEQ 0 set /A TOTAL_FAILED+=1
cd ..
echo.

echo [7/8] Testing FoodService...
cd FoodService
call npm test
if %ERRORLEVEL% NEQ 0 set /A TOTAL_FAILED+=1
cd ..
echo.

echo [8/8] Testing PromotionService...
cd PromotionService
call npm test
if %ERRORLEVEL% NEQ 0 set /A TOTAL_FAILED+=1
cd ..
echo.

echo ========================================
echo Test Summary
echo ========================================
if %TOTAL_FAILED% EQU 0 (
    echo All tests passed successfully!
    exit /b 0
) else (
    echo %TOTAL_FAILED% service(s) failed tests
    exit /b 1
)
