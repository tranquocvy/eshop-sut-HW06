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
| Ngày lập khai báo | 06/12/2026 |
| Họ tên sinh viên | TRẦN QUỐC VỸ |
| MSSV | 23120410 |

## 2. Câu hỏi khai báo

### 1. Công cụ AI đã dùng

Tôi dùng **OpenAI Codex** để đọc tài liệu, phân tích yêu cầu và chuẩn bị repository. Tôi dùng **Claude** để review và soạn prompt. Tôi sẽ bổ sung transcript Claude khi đóng gói bộ nộp. [P-001](PromptLog.md#p-001)

### 2. Giai đoạn có dùng AI

- [x] Brainstorm phạm vi và rủi ro kiểm thử.
- [x] Lập dàn ý bài nộp.
- [x] Viết nháp phần tóm tắt đề, hồ sơ AI và khung báo cáo.
- [x] Phản hồi và sửa nội dung sau review.
- [x] Khởi tạo repository và đồng bộ Prompt Log.
- [x] Chuẩn bị môi trường, soạn script và chạy smoke kiểm tra môi trường.
- [ ] Viết mã kiểm thử.
- [ ] Phân tích dữ liệu kiểm thử.
- [ ] Thiết kế đồ họa.

### 3. Prompt hoặc nhiệm vụ chính

Trích từ Prompt Log. Phần đường dẫn cá nhân đã được che.

#### [P-000](PromptLog.md#p-000)

```text
Session này tập trung vào HW06 (API Testing). Đọc và hiểu đề trước: [gốc workspace đã ẩn]/HW06\2026.HW06.API Testing_En.pdf. Tóm tắt cho mình: yêu cầu cho mỗi API (5 bước), yêu cầu chung (Postman features, CI/CD), Agent Skill, AI Audit/Critique, anti-cheat, danh mục nộp, rubric. Chỉ đọc và tóm tắt, chưa tạo gì.

```

#### [P-002](PromptLog.md#p-002)

```text
Đề xuất ghi log mình duyệt, giữ đúng cấu trúc hw06/ai/ và quy trình đồng bộ bạn nêu. Một điều chỉnh: chính sách chung của môn trong đề HW01 (dòng 106 và 121–123, file [gốc workspace đã ẩn]/HW01\2026.HW01.Jobs.Defects.PhysicalProduct_En.docx.md) yêu cầu mọi bài có dùng AI đính kèm AI-02, AI-03 (ký) và AI-05 (ký). Vì HW06 có luật thiếu tài liệu = 0 điểm, mình nộp đủ cả ba: thêm AI_Disclosure.md và AI_Privacy_Checklist.md vào hw06/ai/, phần ký và ngày ký để trống cho mình. Chưa tạo file lúc này, tạo ở bước chốt T00.\
\
Tiếp theo, phạm vi mình chọn (giữ bộ FR của HW02/HW04): Pool A FR-02 → POST /api/login, Pool B FR-07 → POST /api/cart, Pool C FR-14 → POST /api/categories. Endpoint phụ (register, GET cart, GET/DELETE categories, users/me) chỉ để setup và kiểm kết quả.\
Đọc api_specification.md và README.md của SUT (bản local HW05), rồi brainstorm cho mình: mỗi API có những tham số nào, luật FR/SEC nào áp dụng, phần state transition của từng API là gì, rủi ro khi test (lockout, giỏ nằm trong RAM, dữ liệu seed, dọn dữ liệu giữa các lượt chạy), và chỗ nào FR lệch spec. Không đọc code backend: bộ test phải là black-box từ spec và README. Chỉ phân tích, chưa tạo file.

```

[P-001](PromptLog.md#p-001) ghi phần đối chiếu HW05, biểu mẫu AI và cách trích transcript.

### 4. Phần cụ thể AI đóng góp

Codex tạo bản tóm tắt đề, đề xuất cách lưu output thô và audit theo hai tầng, phân tích ba API, tạo repository, soạn hồ sơ T00, chuẩn bị backend và chạy smoke bằng Newman. Claude hỗ trợ review và soạn prompt theo quy trình tôi đã nêu. [AI Audit Report](AI_Audit_Report.md)

### 5. Cách tôi rà soát hoặc chỉnh sửa đầu ra AI

Tôi bổ sung nguồn các yêu cầu SEC và các chi tiết khai báo trong đề, quy định nộp AI-03/AI-05 của môn, cùng các hành vi bảo mật có thể quan sát bằng HTTP. Tôi chọn ba endpoint và giới hạn các endpoint phụ vào setup, quan sát kết quả và dọn dữ liệu. [P-001](PromptLog.md#p-001) · [P-002](PromptLog.md#p-002) · [P-003](PromptLog.md#p-003)

Tôi chạy smoke trên Postman Desktop, đối chiếu kết quả 2/2 và cung cấp ảnh Console. [P-007](PromptLog.md#p-007)

### 6. Trích dẫn

[1] OpenAI, “Codex,” trao đổi trong giai đoạn T00, ngày 06/12/2026. [Prompt Log](PromptLog.md)

[2] Anthropic, “Claude,” hỗ trợ review và soạn prompt. Transcript sẽ được bổ sung khi đóng gói.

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
