# HW06 · API Testing

## Phạm vi

| Pool | Feature | API |
| --- | --- | --- |
| A | FR-02 · Đăng nhập và khóa tài khoản | `POST /api/login` |
| B | FR-07 · Giỏ hàng | `POST /api/cart` |
| C | FR-14 · Quản lý danh mục | `POST /api/categories` |

Căn cứ kiểm thử là [API specification](../api_specification.md) và [yêu cầu hệ thống](../README.md). Các API phụ chỉ phục vụ chuẩn bị dữ liệu, kiểm tra kết quả và dọn dữ liệu.

## Tóm tắt kiểm thử

| Số API | Ca AI sinh | Ca bổ sung | Ca đã chạy | Pass | Fail | Lỗi |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | | | | | | |

Smoke môi trường T00 chạy `GET /api/products`. Postman Desktop và Newman đều ghi 2/2 kiểm tra đạt. Bảng trên dành cho ba API được chọn.

## Tự đánh giá

| Tiêu chí | Điểm tối đa | Điểm tự chấm |
| --- | ---: | ---: |
| API 1 · FR-02 · Đủ quy trình 5 bước | 30 | |
| API 2 · FR-07 · Đủ quy trình 5 bước | 30 | |
| API 3 · FR-14 · Đủ quy trình 5 bước | 30 | |
| Agent Skill · Thiết kế trình sinh API test | 10 | |
| **Tổng** | **100** | |

## Hồ sơ bài nộp

- [Báo cáo kiểm thử API](Report.md)
- [Môi trường kiểm thử](Environment.md)
- [Agent Skill sinh API test](skills/eshop-api-test-generator/SKILL.md) và [giả mã G9.5](skills/eshop-api-test-generator/design/pseudocode.py)
- [Collection Postman](collections/HW06.postman_collection.json) và [environment local](collections/HW06.Local.postman_environment.json)
- [Ảnh Postman Console](evidence/t00/postman-console-20261206-1440-utc-plus-07.png) và [Newman smoke HTML](reports/t00-smoke/newman.html)
- [Git commit log](GitCommitLog.txt)
- [Prompt Log · Codex](ai/PromptLog.md)
- [AI Audit Report · AI-02](ai/AI_Audit_Report.md)
- [AI Disclosure · AI-03](ai/AI_Disclosure.md)
- [Privacy Checklist · AI-05](ai/AI_Privacy_Checklist.md)
- [AI Critique](ai/AI_Critique.md)
