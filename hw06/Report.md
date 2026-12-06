# HW06 · Báo cáo kiểm thử API

## 1. Phạm vi và căn cứ kiểm thử

| Pool | Yêu cầu chính | API được kiểm thử |
| --- | --- | --- |
| A | FR-02 · Đăng nhập và khóa tài khoản | `POST /api/login` |
| B | FR-07 · Giỏ hàng | `POST /api/cart` |
| C | FR-14 · Quản lý danh mục | `POST /api/categories` |

Căn cứ kiểm thử black-box là [API specification](../api_specification.md) và [README của SUT](../README.md). Đặc tả API mô tả endpoint và dữ liệu. README mô tả yêu cầu FR và SEC-01–SEC-07.

Các API phụ dùng cho đăng ký tài khoản, đọc giỏ hàng, đọc hoặc dọn danh mục và kiểm tra danh tính qua `GET /api/users/me`.

### 1.1. Môi trường T00

Backend chạy từ bản xuất sạch của SUT HW06 tại `http://localhost:3000` trên Windows 11 Home x64. Môi trường dùng Node.js 24.14.0, npm 11.21.0, Postman Desktop 11.85.1, Newman 6.2.3 và htmlextra 1.23.1. Qua HTTP, mình xác nhận hai tài khoản seed đúng vai trò, 5 sản phẩm và 3 danh mục. Cách khởi động, reset và kết quả kiểm tra riêng việc restart được ghi trong [Environment.md](Environment.md).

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

| Tính năng đã dùng ở T00 | Cách dùng |
| --- | --- |
| Workspace | Tôi dùng workspace `HW06-23120410` trong Postman Desktop. |
| Collection | [HW06](collections/HW06.postman_collection.json) chứa request kiểm tra môi trường. |
| Folder | `Smoke` nhóm request `GET /api/products`. |
| Environment | [HW06 Local](collections/HW06.Local.postman_environment.json) trỏ tới `http://localhost:3000`. |
| Variables | `baseUrl` và `studentId` được dùng cho URL và header. Environment cũng chứa biến tài khoản seed cho bước setup. |
| Pre-request script cấp collection | Thêm hoặc cập nhật `X-Student-Id` trên mỗi request rồi in giá trị ra Console. |
| Test script | Kiểm tra HTTP 200 và response body là mảng JSON. |
| Newman CLI và htmlextra | Chạy folder Smoke với environment local, hiển thị kết quả CLI và xuất báo cáo HTML. |

Tôi chạy request trong Postman Desktop và chụp ảnh lúc **14:40 ngày 06/12/2026 (UTC+7)**. Ảnh hiển thị **200 OK**, **2/2 kiểm tra đạt** và dòng Console `X-Student-Id: 23120410`. [Ảnh Console Postman](evidence/t00/postman-console-20261206-1440-utc-plus-07.png)

Lượt Newman có **1 request, 2 assertion pass, 0 fail**. Báo cáo xác nhận **Request URL** là `http://localhost:3000/api/products` và **Request Headers** có `X-Student-Id: 23120410`. [Báo cáo Newman smoke](reports/t00-smoke/newman.html)

## 4. CI/CD

| Hạng mục | Kết quả và minh chứng |
| --- | --- |
| Cấu hình pipeline | Chưa thực hiện |
| Commit mẫu có tất cả test pass, link và ảnh pipeline | Chưa thực hiện |
| Commit mẫu có một test fail, link và ảnh pipeline | Chưa thực hiện |

## 5. Agent Skill

Tôi thiết kế quy trình G9.5 cho một endpoint mỗi lượt, dựa trên API spec và trích FR/SEC trong `inputs/`. Mỗi stage do tôi gọi bằng một prompt riêng. Codex lưu output nguyên văn vào `ai/raw/<api>/` và chờ tôi duyệt. Quy trình lấy căn cứ từ tài liệu và các kết quả đã duyệt, với quan sát hệ thống qua HTTP. [SKILL.md](skills/eshop-api-test-generator/SKILL.md) · [Giả mã G9.5](skills/eshop-api-test-generator/design/pseudocode.py)

| Stage | Đầu ra để tôi review |
| --- | --- |
| 1. Model endpoint | Bảng Markdown về đường dẫn, auth, tham số và phản hồi, kèm OpenAPI fragment YAML. |
| 2. Domain và BVA | Bảng phân hoạch từng tham số, giá trị biên và nguồn. |
| 3. Trạng thái | Bảng trạng thái trước, hành động, trạng thái sau và cách quan sát. |
| 4. Ánh xạ SEC | Bảng SEC-01–07 với phạm vi và bằng chứng HTTP có thể quan sát. |
| 5. Response schema | Bảng hợp đồng phản hồi và JSON Schema. |
| 6. Ghép case | Ít nhất 35 ca AI cho API, lưu vào `cases/<api>.json` và chạy validator. |

- Tôi chọn một collection **HW06** chung, có folder riêng cho từng API. Runner gọi Newman riêng từng API, chạy folder request và folder CSV với file dữ liệu tương ứng. Mỗi hàng CSV và tên assertion truy được tới một `caseId`. Mã ca AI dạng `FR02-001`, mã ca tôi viết dạng `FR02-S01`.
- Expected ghi `oracle` là `SPEC`, `FR` hoặc `CONVENTION`. Tôi duyệt expected tạm với lý do cụ thể khi spec thiếu. Runner lấy bộ case đã audit và bổ sung ca sinh viên để xuất collection, CSV và Excel chính thức. Bước generate chỉ validate JSON.
- Lượt mặc định và local để `skipKnownBugs=false`. Một lượt CI riêng có thể bật cờ và ghi số assertion skip cùng Issue. Newman xuất HTML và JSON theo API. HTML giữ request/response body và che header `Authorization` cùng giá trị token.
- Tôi yêu cầu dùng [ExcelJS 4.4.0](package.json) đã ghim phiên bản để sinh sheet Test Cases và Summary. **Cuối bài:** mở rộng `export-excel.mjs` để nhận nhiều file cases và xuất một workbook gộp ba API, có sheet **Summary** tổng.

Fixture tạm ở T01 kiểm được validate, build collection và CSV, chạy Newman, xuất Excel và thống kê assertion skip. Lượt kiểm lại HTML dùng thêm request login và đọc hồ sơ trên local. Kết quả là 3 case đạt, 14 assertion đạt. Body request, response và các header thông thường vẫn hiện. Token và header Authorization đã được che.

**Sơ đồ: sinh viên tự vẽ, sẽ bổ sung**. Video demo chưa thực hiện.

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
