# HW06 · CI/CD cho FR-02

## Pipeline

Workflow chạy khi có `push` và khi được gọi bằng `workflow_dispatch`. Job dùng `ubuntu-latest` và Node.js 20. [Workflow GitHub Actions](../.github/workflows/api-tests.yml)

1. Checkout repository, thiết lập Node.js 20 và chạy `npm ci` trong `backend/` và `hw06/` theo hai lockfile.
2. Khởi động `node server.js` trên cổng 3000. Vòng lặp gọi `GET /api/products` cho đến khi backend sẵn sàng.
3. Sinh collection và CSV từ cases FR-02, thêm fixture riêng cho lượt chạy dựa trên environment `HW06.Local`. Base URL của Newman là `http://localhost:3000`. Phạm vi CI là 61 ca tự động.
4. Chạy Newman bằng `run-newman.mjs --skip-known-bugs`. Chế độ mặc định dùng `skipKnownBugs=true`. Newman trả exit code 0 khi toàn bộ assertion được chạy đều đạt. Một assertion fail làm job đỏ.
5. Upload HTML mới dưới `hw06/reports/ci/` vào artifact `hw06-fr02-newman-html` sau bước test, kể cả khi Newman fail.

## Hai lần chạy mẫu

| Mẫu | Commit | Actions run | Pass | Fail | Skip | Kết luận |
| --- | --- | --- | ---: | ---: | ---: | --- |
| All pass | [`23a6fba`](https://github.com/tranquocvy/eshop-sut-HW06/commit/23a6fba355df4c59bdd6be67fb13c15962e4a70d) | [47644998378](https://github.com/tranquocvy/eshop-sut-HW06/actions/runs/47644998378) | 42 | 0 | 19 | Success |
| Một fail | [`6d4b3dd`](https://github.com/tranquocvy/eshop-sut-HW06/commit/6d4b3dd1e681f35adc5260db8ad60b472bf7a744) | [47645664244](https://github.com/tranquocvy/eshop-sut-HW06/actions/runs/47645664244) | 42 | 1 | 18 | Failure |

Các cột Pass, Fail và Skip đếm theo case ID. Một ca được ghi Skip khi có assertion đã gắn Issue được bỏ qua và các assertion còn lại của ca đều đạt.

### Ảnh run all-pass

> Chỗ chèn ảnh GitHub Actions của run 47644998378 (success).

[Tệp ảnh run xanh](evidence/ci/01-ci-all-passing-green.png)

### Ảnh run một fail

> Chỗ chèn ảnh GitHub Actions của run 47645664244 (failure).

[Tệp ảnh run đỏ](evidence/ci/02-ci-one-failing-red.png)

## Known bugs và cách tạo run một fail

Lượt CI mặc định skip 41 assertion đã ánh xạ tới năm Issue. Các request và assertion còn lại vẫn chạy. [#1 Lộ mật khẩu](https://github.com/tranquocvy/eshop-sut-HW06/issues/1) · [#2 Khóa sau hai lần sai](https://github.com/tranquocvy/eshop-sut-HW06/issues/2) · [#3 Khóa quá 30 giây](https://github.com/tranquocvy/eshop-sut-HW06/issues/3) · [#4 HTTP 500 do Content-Type](https://github.com/tranquocvy/eshop-sut-HW06/issues/4) · [#5 Lộ trạng thái khóa](https://github.com/tranquocvy/eshop-sut-HW06/issues/5)

Commit mẫu đỏ chỉ đặt `CI_UNSKIP_CASES=FR02-046`. Newman chạy lại assertion `FR02-046 main:status` theo oracle HTTP `400/415` và nhận HTTP `500` từ SUT. 40 assertion thuộc các lỗi còn lại vẫn được skip. GitHub Actions ghi Newman exit code 1 và upload HTML của lượt đó. [Bước chạy Newman của run đỏ](https://github.com/tranquocvy/eshop-sut-HW06/actions/runs/47645664244/job/146069891928)

Workflow hiện chạy ở cấu hình all-pass, với `--skip-known-bugs` và danh sách ngoại lệ trống. [Workflow hiện hành](../.github/workflows/api-tests.yml)
