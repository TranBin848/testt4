# Script chạy test với output đẹp để chụp màn hình
Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║          CINEMA WEB BACKEND - TEST EXECUTION SUMMARY           ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$services = @(
    @{Name="UserService"; Path="UserService"},
    @{Name="MovieService"; Path="MovieService"},
    @{Name="TheaterService"; Path="TheaterService"},
    @{Name="ScheduleService"; Path="ScheduleService"},
    @{Name="BookingService"; Path="BookingService"},
    @{Name="PaymentService"; Path="PaymentService"},
    @{Name="FoodService"; Path="FoodService"},
    @{Name="PromotionService"; Path="PromotionService"}
)

$totalSuites = 0
$totalTests = 0
$allPassed = $true

foreach ($service in $services) {
    Write-Host "┌────────────────────────────────────────────────────────────────┐" -ForegroundColor Gray
    Write-Host "│ Testing: $($service.Name.PadRight(52)) │" -ForegroundColor White
    Write-Host "└────────────────────────────────────────────────────────────────┘" -ForegroundColor Gray
    
    Push-Location $service.Path
    
    # Run test and capture output
    $output = npm test 2>&1 | Out-String
    
    # Extract test results
    if ($output -match "Test Suites:\s+(\d+)\s+passed,\s+(\d+)\s+total") {
        $suitesPassed = $matches[1]
        $suitesTotal = $matches[2]
        $totalSuites += [int]$suitesTotal
    }
    
    if ($output -match "Tests:\s+(\d+)\s+passed,\s+(\d+)\s+total") {
        $testsPassed = $matches[1]
        $testsTotal = $matches[2]
        $totalTests += [int]$testsTotal
    }
    
    # Check if all passed
    if ($output -match "Test Suites:.*failed" -or $output -match "Tests:.*failed") {
        $allPassed = $false
        Write-Host "  ✗ Status: " -NoNewline -ForegroundColor Red
        Write-Host "FAILED" -ForegroundColor Red
    } else {
        Write-Host "  ✓ Status: " -NoNewline -ForegroundColor Green
        Write-Host "PASSED" -ForegroundColor Green
    }
    
    Write-Host "  │ Test Suites: " -NoNewline -ForegroundColor Gray
    Write-Host "$suitesPassed/$suitesTotal passed" -ForegroundColor Cyan
    Write-Host "  │ Tests:       " -NoNewline -ForegroundColor Gray
    Write-Host "$testsPassed/$testsTotal passed" -ForegroundColor Cyan
    Write-Host ""
    
    Pop-Location
}

Write-Host "╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                      FINAL SUMMARY                             ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

if ($allPassed) {
    Write-Host "  ✓ Overall Status: " -NoNewline -ForegroundColor Green
    Write-Host "ALL TESTS PASSED" -ForegroundColor Green -BackgroundColor DarkGreen
} else {
    Write-Host "  ✗ Overall Status: " -NoNewline -ForegroundColor Red
    Write-Host "SOME TESTS FAILED" -ForegroundColor Red -BackgroundColor DarkRed
}

Write-Host ""
Write-Host "  Total Test Suites: " -NoNewline -ForegroundColor Gray
Write-Host "$totalSuites" -ForegroundColor Cyan
Write-Host "  Total Tests:       " -NoNewline -ForegroundColor Gray
Write-Host "$totalTests" -ForegroundColor Cyan
Write-Host "  Services Tested:   " -NoNewline -ForegroundColor Gray
Write-Host "8" -ForegroundColor Cyan
Write-Host ""
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
