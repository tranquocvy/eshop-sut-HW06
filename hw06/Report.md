# HW06 · Báo cáo kiểm thử API

## 1. Phạm vi và căn cứ kiểm thử

| Pool | Yêu cầu chính | API được kiểm thử |
| --- | --- | --- |
| A | FR-02 · Đăng nhập và khóa tài khoản | `POST /api/login` |
| B | FR-07 · Giỏ hàng | `POST /api/cart` |
| C | FR-14 · Quản lý danh mục | `POST /api/categories` |

Căn cứ kiểm thử black-box là [API specification](../api_specification.md) và [README của SUT](../README.md). Đặc tả API mô tả endpoint và dữ liệu. README mô tả yêu cầu FR và SEC-01–SEC-07.

Các API phụ dùng cho đăng ký tài khoản, đọc giỏ hàng, đọc hoặc dọn danh mục và kiểm tra danh tính qua `GET /api/users/me`.

## 2. Quy trình kiểm thử theo API

### 2.1. Pool A · POST /api/login

| Bước | Kết quả và minh chứng |
| --- | --- |
| 1. Sinh test case với AI theo từng bước | Chưa thực hiện |
| 2. Audit và sửa từng test case AI sinh | Chưa thực hiện |
| 3. Bổ sung test case do sinh viên viết | Chưa thực hiện |
| 4. Thực thi, ghi kết quả và dẫn báo cáo chạy | Chưa thực hiện |
| 5. Báo lỗi và gắn minh chứng | Chưa thực hiện |

### 2.2. Pool B · POST /api/cart

| Bước | Kết quả và minh chứng |
| --- | --- |
| 1. Sinh test case với AI theo từng bước | Chưa thực hiện |
| 2. Audit và sửa từng test case AI sinh | Chưa thực hiện |
| 3. Bổ sung test case do sinh viên viết | Chưa thực hiện |
| 4. Thực thi, ghi kết quả và dẫn báo cáo chạy | Chưa thực hiện |
| 5. Báo lỗi và gắn minh chứng | Chưa thực hiện |

### 2.3. Pool C · POST /api/categories

| Bước | Kết quả và minh chứng |
| --- | --- |
| 1. Sinh test case với AI theo từng bước | Chưa thực hiện |
| 2. Audit và sửa từng test case AI sinh | Chưa thực hiện |
| 3. Bổ sung test case do sinh viên viết | Chưa thực hiện |
| 4. Thực thi, ghi kết quả và dẫn báo cáo chạy | Chưa thực hiện |
| 5. Báo lỗi và gắn minh chứng | Chưa thực hiện |

## 3. Postman và Newman

| Hạng mục | Kết quả và minh chứng |
| --- | --- |
| Collection, môi trường và tính năng Postman đã dùng | Chưa thực hiện |
| Pre-request script và ảnh console của `X-Student-Id` | Chưa thực hiện |
| Báo cáo Newman HTML | Chưa thực hiện |

## 4. CI/CD

| Hạng mục | Kết quả và minh chứng |
| --- | --- |
| Cấu hình pipeline | Chưa thực hiện |
| Commit mẫu có tất cả test pass, link và ảnh pipeline | Chưa thực hiện |
| Commit mẫu có một test fail, link và ảnh pipeline | Chưa thực hiện |

## 5. Agent Skill

| Hạng mục | Kết quả và minh chứng |
| --- | --- |
| Thiết kế trình sinh API test và sơ đồ do sinh viên tự vẽ | Chưa thực hiện |
| Giả mã | Chưa thực hiện |
| Hiện thực Agent Skill và demo (tùy chọn) | Chưa thực hiện |

## 6. Tổng hợp lỗi

GitHub Issues, báo cáo lỗi và ảnh minh chứng. Chưa thực hiện.

## 7. Kết luận

Chưa thực hiện.

## 8. Phụ lục AI và lịch sử commit

- [Prompt Log · Codex](ai/PromptLog.md)
- [AI Audit Report · AI-02](ai/AI_Audit_Report.md)
- [AI Disclosure · AI-03](ai/AI_Disclosure.md)
- [Privacy Checklist · AI-05](ai/AI_Privacy_Checklist.md)
- [AI Critique](ai/AI_Critique.md) · Chưa thực hiện.
- [Git commit log](GitCommitLog.txt)
