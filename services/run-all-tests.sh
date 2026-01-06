#!/bin/bash

echo "========================================"
echo "Running All Service Tests"
echo "========================================"
echo ""

TOTAL_FAILED=0

echo "[1/8] Testing UserService..."
cd UserService
npm test
if [ $? -ne 0 ]; then
    ((TOTAL_FAILED++))
fi
cd ..
echo ""

echo "[2/8] Testing MovieService..."
cd MovieService
npm test
if [ $? -ne 0 ]; then
    ((TOTAL_FAILED++))
fi
cd ..
echo ""

echo "[3/8] Testing TheaterService..."
cd TheaterService
npm test
if [ $? -ne 0 ]; then
    ((TOTAL_FAILED++))
fi
cd ..
echo ""

echo "[4/8] Testing ScheduleService..."
cd ScheduleService
npm test
if [ $? -ne 0 ]; then
    ((TOTAL_FAILED++))
fi
cd ..
echo ""

echo "[5/8] Testing BookingService..."
cd BookingService
npm test
if [ $? -ne 0 ]; then
    ((TOTAL_FAILED++))
fi
cd ..
echo ""

echo "[6/8] Testing PaymentService..."
cd PaymentService
npm test
if [ $? -ne 0 ]; then
    ((TOTAL_FAILED++))
fi
cd ..
echo ""

echo "[7/8] Testing FoodService..."
cd FoodService
npm test
if [ $? -ne 0 ]; then
    ((TOTAL_FAILED++))
fi
cd ..
echo ""

echo "[8/8] Testing PromotionService..."
cd PromotionService
npm test
if [ $? -ne 0 ]; then
    ((TOTAL_FAILED++))
fi
cd ..
echo ""

echo "========================================"
echo "Test Summary"
echo "========================================"
if [ $TOTAL_FAILED -eq 0 ]; then
    echo "All tests passed successfully!"
    exit 0
else
    echo "$TOTAL_FAILED service(s) failed tests"
    exit 1
fi
