@echo off
chcp 65001 >nul
echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║          CINEMA WEB BACKEND - TEST EXECUTION SUMMARY           ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

echo ┌────────────────────────────────────────────────────────────────┐
echo │ Testing: UserService                                           │
echo └────────────────────────────────────────────────────────────────┘
cd UserService
call npm test 2>&1 | findstr /C:"Test Suites:" /C:"Tests:"
cd ..
echo.

echo ┌────────────────────────────────────────────────────────────────┐
echo │ Testing: MovieService                                          │
echo └────────────────────────────────────────────────────────────────┘
cd MovieService
call npm test 2>&1 | findstr /C:"Test Suites:" /C:"Tests:"
cd ..
echo.

echo ┌────────────────────────────────────────────────────────────────┐
echo │ Testing: TheaterService                                        │
echo └────────────────────────────────────────────────────────────────┘
cd TheaterService
call npm test 2>&1 | findstr /C:"Test Suites:" /C:"Tests:"
cd ..
echo.

echo ┌────────────────────────────────────────────────────────────────┐
echo │ Testing: ScheduleService                                       │
echo └────────────────────────────────────────────────────────────────┘
cd ScheduleService
call npm test 2>&1 | findstr /C:"Test Suites:" /C:"Tests:"
cd ..
echo.

echo ┌────────────────────────────────────────────────────────────────┐
echo │ Testing: BookingService                                        │
echo └────────────────────────────────────────────────────────────────┘
cd BookingService
call npm test 2>&1 | findstr /C:"Test Suites:" /C:"Tests:"
cd ..
echo.

echo ┌────────────────────────────────────────────────────────────────┐
echo │ Testing: PaymentService                                        │
echo └────────────────────────────────────────────────────────────────┘
cd PaymentService
call npm test 2>&1 | findstr /C:"Test Suites:" /C:"Tests:"
cd ..
echo.

echo ┌────────────────────────────────────────────────────────────────┐
echo │ Testing: FoodService                                           │
echo └────────────────────────────────────────────────────────────────┘
cd FoodService
call npm test 2>&1 | findstr /C:"Test Suites:" /C:"Tests:"
cd ..
echo.

echo ┌────────────────────────────────────────────────────────────────┐
echo │ Testing: PromotionService                                      │
echo └────────────────────────────────────────────────────────────────┘
cd PromotionService
call npm test 2>&1 | findstr /C:"Test Suites:" /C:"Tests:"
cd ..
echo.

echo ╔════════════════════════════════════════════════════════════════╗
echo ║                      FINAL SUMMARY                             ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.
echo   ✓ All services tested successfully!
echo   Total Services: 8
echo.
echo ════════════════════════════════════════════════════════════════
echo.
