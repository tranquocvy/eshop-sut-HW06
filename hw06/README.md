# HW06 · API Testing

[Repository công khai](https://github.com/tranquocvy/eshop-sut-HW06) · [Danh sách Issue](https://github.com/tranquocvy/eshop-sut-HW06/issues)

## Phạm vi

| Pool | Feature | API |
| --- | --- | --- |
| A | FR-02 · Đăng nhập và khóa tài khoản | `POST /api/login` |
| B | FR-07 · Giỏ hàng | `POST /api/cart` |
| C | FR-14 · Quản lý danh mục | `POST /api/categories` |

Căn cứ kiểm thử lấy từ commit nền `85af3ba`. Các API phụ phục vụ chuẩn bị dữ liệu, kiểm tra kết quả và dọn dữ liệu. [API specification](https://github.com/tranquocvy/eshop-sut-HW06/blob/85af3ba/api_specification.md) · [Yêu cầu hệ thống](https://github.com/tranquocvy/eshop-sut-HW06/blob/85af3ba/README.md)

## Test Summary

| API | Ca AI sinh | Ca sinh viên thêm | Tổng ca | Ca tự động | Pass strict | Fail strict | Số bug |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| API 1 · FR-02 | 56 | 7 | 63 | 61 | 42 | 19 | 5 |
| API 2 · FR-07 | 45 | 5 | 50 | 48 | 34 | 14 | 3 |
| API 3 · FR-14 | 41 | 5 | 46 | 44 | 31 | 13 | 3 |
| **Tổng** | **142** | **17** | **159** | **153** | **107** | **46** | **11** |

Pass và Fail lấy từ Newman strict sau triage với `skipKnownBugs=false`. Ngoài bảng này, mỗi API có hai ca chạy tay đã lưu kết quả. [Nguồn JSON và bảng đối chiếu](Report.md#24-test-summary)

### Issue theo API

- **FR-02** · [#1 Lộ mật khẩu](https://github.com/tranquocvy/eshop-sut-HW06/issues/1) · [#2 Khóa sau hai lần sai](https://github.com/tranquocvy/eshop-sut-HW06/issues/2) · [#3 Khóa quá 30 giây](https://github.com/tranquocvy/eshop-sut-HW06/issues/3) · [#4 HTTP 500 do Content-Type](https://github.com/tranquocvy/eshop-sut-HW06/issues/4) · [#5 Lộ trạng thái khóa](https://github.com/tranquocvy/eshop-sut-HW06/issues/5)
- **FR-07** · [#6 Quantity ngoài miền](https://github.com/tranquocvy/eshop-sut-HW06/issues/6) · [#7 Không gộp dòng](https://github.com/tranquocvy/eshop-sut-HW06/issues/7) · [#8 Tin giá client](https://github.com/tranquocvy/eshop-sut-HW06/issues/8)
- **FR-14** · [#9 RBAC tạo/xóa danh mục](https://github.com/tranquocvy/eshop-sut-HW06/issues/9) · [#10 Tên danh mục bắt buộc](https://github.com/tranquocvy/eshop-sut-HW06/issues/10) · [#11 HTTP 500 do Content-Type](https://github.com/tranquocvy/eshop-sut-HW06/issues/11)

Smoke T00 kiểm `GET /api/products`. Postman Desktop và Newman ghi 2/2 kiểm tra đạt.

## CI/CD

Pipeline FR-02 chạy Newman trên Ubuntu với Node 20 và lưu HTML làm artifact. [Workflow](https://github.com/tranquocvy/eshop-sut-HW06/blob/main/.github/workflows/api-tests.yml) · [Báo cáo CI](CI_Report.md)

- All pass · 42 pass, 0 fail, 19 skip. [Run 47644998378](https://github.com/tranquocvy/eshop-sut-HW06/actions/runs/47644998378)
- Một fail · 42 pass, 1 fail, 18 skip. [Run 47645664244](https://github.com/tranquocvy/eshop-sut-HW06/actions/runs/47645664244)

## Tự đánh giá

| Tiêu chí | Điểm tối đa | Điểm tự chấm |
| --- | ---: | ---: |
| API 1 · FR-02 · Đủ quy trình 5 bước | 30 | 30 |
| API 2 · FR-07 · Đủ quy trình 5 bước | 30 | 30 |
| API 3 · FR-14 · Đủ quy trình 5 bước | 30 | 30 |
| Agent Skill · Thiết kế trình sinh API test | 10 | 10 |
| **Tổng** | **100** | **100** |

Điểm tự chấm dự kiến theo mức sinh viên cung cấp cho bản rà soát. Tiến độ các hạng mục còn lại được ghi trong báo cáo.

**Hạng mục khuyến khích chưa thực hiện:** video demo Agent Skill — đề chỉ *khuyến khích* (encouraged), không bắt buộc, nên không ảnh hưởng điểm. Sơ đồ và giả mã (bắt buộc) đã nộp đủ.

## Hồ sơ bài nộp

- [Báo cáo kiểm thử API](Report.md)
- [Môi trường kiểm thử](Environment.md)
- [Agent Skill sinh API test](skills/eshop-api-test-generator/SKILL.md) và [giả mã G9.5](skills/eshop-api-test-generator/design/pseudocode.py)
- [Collection Postman](collections/HW06.postman_collection.json) và [environment local](collections/HW06.Local.postman_environment.json)
- [Ảnh Postman Console](evidence/t00/postman-console-20261206-1440-utc-plus-07.png) và [Newman smoke HTML](reports/t00-smoke/newman.html)
- [Git commit log](GitCommitLog.txt)
- [Prompt Log · Codex](ai/PromptLog.md)
- [Prompt Log · Claude](ai/ClaudePromptLog.md)
- [Tệp Excel test cases + summary](exports/HW06_API_Tests.xlsx)
- [Bản PDF](exports/pdf/)
- [AI Audit Report · AI-02](ai/AI_Audit_Report.md)
- [AI Disclosure · AI-03](ai/AI_Disclosure.md)
- [Privacy Checklist · AI-05](ai/AI_Privacy_Checklist.md)
- [AI Critique](ai/AI_Critique.md)
