**Khoa Công nghệ Thông tin (FIT) – Trường Đại học Khoa học Tự nhiên (HCMUS)**

**CHÍNH SÁCH AI · BIỂU MẪU AI-03 — 2026 v1.0**

# Biểu mẫu Khai báo Sử dụng AI

## 1. Thông tin môn học và sinh viên

| Mục | Giá trị |
| --- | --- |
| Môn học | Kiểm chứng Phần mềm |
| Mã bài tập | HW06-AI |
| Tên bài tập | API Testing |
| Chính sách AI | Open |
| Cấp độ AI (1–5) | |
| Ngày lập khai báo | 06/12/2026, cập nhật 08/12/2026 |
| Họ tên sinh viên | TRẦN QUỐC VỸ |
| MSSV | 23120410 |

## 2. Câu hỏi khai báo

### 1. Công cụ AI đã dùng

- **OpenAI Codex** hỗ trợ thực thi. Tôi dùng Codex để đọc nguồn, tạo bộ test và script, chạy kiểm thử tự động, đối chiếu Newman và soạn hồ sơ. [Prompt Log Codex](PromptLog.md)
- **Claude** hỗ trợ lập kế hoạch, brainstorm, soạn prompt và review đầu ra. Tôi bổ sung transcript Claude khi đóng gói. [Mô tả vai trò](PromptLog.md#p-001)

### 2. Giai đoạn có dùng AI

- [x] Brainstorm phạm vi và rủi ro kiểm thử.
- [x] Lập dàn ý bài nộp.
- [x] Viết nháp phần tóm tắt đề, hồ sơ AI và khung báo cáo.
- [x] Phản hồi và sửa nội dung sau review.
- [x] Khởi tạo repository và đồng bộ Prompt Log.
- [x] Chuẩn bị môi trường, soạn script và chạy smoke kiểm tra môi trường.
- [x] Viết và kiểm script kiểm thử cùng Agent Skill.
- [x] Thực thi Newman và phân tích dữ liệu kiểm thử.
- [x] Tổng hợp kết quả, đối chiếu lỗi và chuẩn bị văn bản nộp.
- [ ] Thiết kế đồ họa.

### 3. Prompt hoặc nhiệm vụ chính

Trích nguyên văn từ bản công khai của Prompt Log. Phần đường dẫn cá nhân đã được che trong log.

#### [P-002](PromptLog.md#p-002)

```text
Đề xuất ghi log mình duyệt, giữ đúng cấu trúc hw06/ai/ và quy trình đồng bộ bạn nêu. Một điều chỉnh: chính sách chung của môn trong đề HW01 (dòng 106 và 121–123, file [gốc workspace đã ẩn]/HW01\2026.HW01.Jobs.Defects.PhysicalProduct_En.docx.md) yêu cầu mọi bài có dùng AI đính kèm AI-02, AI-03 (ký) và AI-05 (ký). Vì HW06 có luật thiếu tài liệu = 0 điểm, mình nộp đủ cả ba: thêm AI_Disclosure.md và AI_Privacy_Checklist.md vào hw06/ai/, phần ký và ngày ký để trống cho mình. Chưa tạo file lúc này, tạo ở bước chốt T00.\
\
Tiếp theo, phạm vi mình chọn (giữ bộ FR của HW02/HW04): Pool A FR-02 → POST /api/login, Pool B FR-07 → POST /api/cart, Pool C FR-14 → POST /api/categories. Endpoint phụ (register, GET cart, GET/DELETE categories, users/me) chỉ để setup và kiểm kết quả.\
Đọc api_specification.md và README.md của SUT (bản local HW05), rồi brainstorm cho mình: mỗi API có những tham số nào, luật FR/SEC nào áp dụng, phần state transition của từng API là gì, rủi ro khi test (lockout, giỏ nằm trong RAM, dữ liệu seed, dọn dữ liệu giữa các lượt chạy), và chỗ nào FR lệch spec. Không đọc code backend: bộ test phải là black-box từ spec và README. Chỉ phân tích, chưa tạo file.
```

#### [P-049](PromptLog.md#p-049)

```text
Làm FR-14 (POST /api/categories) qua skill eshop-api-test-generator, batched \~3 gate (stage1 model / stage2+3 partition+state / stage4+5 security+schema / stage6 combine). Lưu raw từng stage vào ai/raw/fr14-categories/. Ghi PromptLog từng stage (P tiếp theo).\
\
Sinh >=35 ca vào cases/fr14-categories.json, mỗi ca có oracle tag (SPEC/FR/CONVENTION) + execution.mode + status. Dùng ĐÚNG oracle sau:\
\- Success: admin token + name hợp lệ -> 200 {"message":"Category created","id"}, GET /api/categories thấy category mới.\
\- Auth SEC-02: no token -> 401; token sai/hỏng -> 403.\
\- RBAC FR-12+SEC-03: token role=user (login [email đã ẩn]) tạo category -> EXPECTED 403. (Đây là điểm nghi lỗi, giữ strict.)\
\- Name FR-14 bắt buộc: name thiếu / "" / chỉ khoảng trắng -> EXPECTED từ chối 400 hoặc không tạo. (Điểm nghi lỗi, giữ strict.)\
\- SEC-05: SQLi/XSS trong name -> EXPECTED 200, lưu nguyên văn literal, GET thấy đúng chuỗi literal, bảng categories không bị drop. (Probe, không phải lỗi.)\
\- Spec im lặng (NỚI, expected 200): tên trùng seed, tên >255 ký tự, unicode, ký tự đặc biệt, field dư (id/description) bị bỏ qua.\
Phủ: valid baseline, biên name (1 ký tự, dài), name rỗng/thiếu/null/sai kiểu, trùng, auth (thiếu/sai/malformed bearer), RBAC user, security probe, content-type sai, lifecycle create->GET->DELETE(admin).\
\
Audit từng ca (audit.verdict VALID/INVALID/INCOMPLETE — verdict chấm chất lượng ca AI gốc; sửa trong audit.revision). Cập nhật AI_Audit_Report mục thống kê.\
Commit + push (tác giả Trần Quốc Vỹ), cập nhật GitCommitLog.txt, báo hash + tổng số ca.
```

#### [P-054](PromptLog.md#p-054)

```text
Execute FR-14.\
1\. Build collection + CSV từ cases/fr14-categories.json (ca MANUAL loại khỏi build). skipKnownBugs=false, chưa gắn knownBug.\
2\. Backend local sạch (npm ci nếu cần, node server.js), login lấy cả admin token và user token. Chạy run-newman.mjs cho fr14-categories, xuất HTML/JSON vào reports/fr14-categories/.\
3\. Phân loại từng ca fail theo đúng oracle đã chốt:\
&#x20;  (a) BUG THẬT: RBAC (user tạo/xóa được -> FR-12/SEC-03) ; Name bắt buộc (tạo được tên rỗng/thiếu -> FR-14) ; nếu thiếu name gây 500 thì ghi bug phụ "unhandled error".\
&#x20;  (b) NỚI oracle (spec im lặng): trùng tên, tên dài, unicode, ký tự đặc biệt, field dư -> sửa expected về 200 + verdict INCOMPLETE + audit.revision ("spec im lặng, nới").\
&#x20;  (c) môi trường/fixture.\
4\. SỬA oracle nhóm (b) ngay trong cases JSON. GIỮ STRICT nhóm (a). Chưa gắn knownBug, chưa Issue.\
5\. Chạy lại skipKnownBugs=false, xác nhận chỉ còn nhóm (a) fail.\
6\. Cập nhật Report.md (3 nhóm) + Audit. Commit + push, cập nhật GitCommitLog, báo hash.\
7\. BÁO MÌNH: tổng pass/fail + danh sách ca nhóm (a) kèm expected vs actual, và cho biết ca nào chứng minh RBAC (user tạo) / name-rỗng để mình hướng dẫn chụp.
```

### 4. Phần cụ thể AI đóng góp

Codex tạo đầu ra sáu stage cho ba API, đề xuất audit theo ca, chuyển ca do tôi thiết kế sang JSON và dựng Agent Skill cùng collection. Codex chạy Newman strict và chế độ skip, phân tích assertion, đối chiếu bằng chứng Issue và hỗ trợ soạn văn bản. Claude hỗ trợ plan, brainstorm, chuẩn bị prompt và review các đầu ra qua tệp và số liệu. [AI Audit Report](AI_Audit_Report.md)

### 5. Cách tôi rà soát hoặc chỉnh sửa đầu ra AI

Tôi chọn ba endpoint và các API phụ dùng cho fixture. Tôi duyệt các gate trước khi ghép ca, chốt oracle cho phần đặc tả để mở và yêu cầu giữ strict cho lỗi SUT. Sau khi thấy GET ghi tên đã ép kiểu, tôi duyệt riêng việc nới FR14-021–025. [P-002](PromptLog.md#p-002) · [P-049–P-052](PromptLog.md#p-049) · [P-055](PromptLog.md#p-055)

Tôi chạy Smoke trên Postman Desktop, cung cấp ảnh Console và ghi kết quả bốn ca thủ công FR-02/FR-07. Tôi cung cấp ảnh minh chứng và phân công Issue cho các assertion fail. [P-007](PromptLog.md#p-007) · [FR-02 chạy tay](../evidence/fr02-sqli-manual-run.txt) · [FR-07 chạy tay](../evidence/fr07-cart-manual-run.txt) · [Danh mục lỗi](../Report.md#6-tổng-hợp-lỗi)

### 6. Trích dẫn

[1] OpenAI, “Codex,” trao đổi và hỗ trợ thực thi HW06, ngày 06–08/12/2026. [Prompt Log](PromptLog.md)

[2] Anthropic, “Claude,” hỗ trợ lập kế hoạch, soạn prompt và review. Transcript được tôi bổ sung khi đóng gói. [Mô tả vai trò](PromptLog.md#p-001)

## 3. Cam đoan trung thực

Bằng việc ký tên dưới đây, tôi cam đoan thông tin khai báo là chính xác và đầy đủ. Tôi hiểu rằng việc không khai báo hoặc khai báo sai lệch về việc dùng AI là vi phạm liêm chính học thuật.

| Mục | Giá trị |
| --- | --- |
| Họ tên sinh viên | TRẦN QUỐC VỸ |
| MSSV | 23120410 |
| Lớp / Khóa | 23_3 |
| Môn học | Kiểm chứng Phần mềm |
| Giảng viên | |
| Ngày ký | |
| Chữ ký | |

## Tham khảo

Med Kharbach, *AI Use Policy Templates for Higher Education*, 2026, CC BY-NC-SA 4.0. Biểu mẫu AI-03 được FIT@HCMUS điều chỉnh cho môn Kiểm chứng Phần mềm.
