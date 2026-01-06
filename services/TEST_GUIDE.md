# Hướng dẫn chạy Test

## Chạy toàn bộ test của tất cả services

### Cách 1: Sử dụng npm scripts (khuyến nghị)

```bash
cd services
npm run test
```

Lệnh này sẽ chạy test tuần tự cho từng service:
- UserService
- MovieService
- TheaterService
- ScheduleService
- BookingService
- PaymentService
- FoodService
- PromotionService

### Cách 2: Chạy song song (nhanh hơn)

```bash
cd services
npm run test:all
```

Lệnh này sử dụng `concurrently` để chạy tất cả test đồng thời, giúp tiết kiệm thời gian.

### Cách 3: Sử dụng script file

**Trên Windows:**
```bash
cd services
.\run-all-tests.bat
```

**Trên Linux/Mac:**
```bash
cd services
chmod +x run-all-tests.sh
./run-all-tests.sh
```

## Chạy test cho từng service riêng lẻ

```bash
cd services
npm run test:user        # Test UserService
npm run test:movie       # Test MovieService
npm run test:theater     # Test TheaterService
npm run test:schedule    # Test ScheduleService
npm run test:booking     # Test BookingService
npm run test:payment     # Test PaymentService
npm run test:food        # Test FoodService
npm run test:promotion   # Test PromotionService
```

## Chạy test trực tiếp trong service

```bash
cd services/UserService
npm test
```

## Xem coverage report

Sau khi chạy test, các service có coverage report sẽ tạo folder `coverage/`:
- Xem HTML report: Mở file `coverage/lcov-report/index.html` trong browser
- Xem tóm tắt: File `coverage/lcov.info` hoặc `coverage/coverage-final.json`

## Lưu ý

- Đảm bảo đã cài đặt dependencies cho tất cả services trước khi chạy test
- Một số test có thể yêu cầu database hoặc redis đang chạy
- Xem file TESTING.md hoặc UNIT_TEST_DEFECT_LOG.md trong mỗi service để biết thêm chi tiết
