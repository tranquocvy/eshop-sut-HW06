---
name: eshop-api-test-generator
description: Thiết kế và sinh API test black-box cho EShop HW06 theo sáu stage có sinh viên duyệt, rồi tạo collection Postman, CSV và Excel từ cases JSON đã audit.
---

# EShop HW06 API Test Generator

Áp dụng cho một endpoint mỗi lượt. Xác định API, stage được yêu cầu, API specification và bản trích FR/SEC tương ứng trong `hw06/inputs/`. Đọc các quyết định đã được sinh viên duyệt cho API đó. Đánh dấu thông tin thiếu hoặc mâu thuẫn để người dùng quyết định.

## Quy tắc thực hiện

- Chỉ dùng đặc tả, FR/SEC và đầu ra stage trước đã được sinh viên duyệt. Giữ kiểm thử ở mức HTTP black-box. Các tài liệu tham chiếu phục vụ phương pháp và định dạng. Lỗi quan sát được đi vào bằng chứng thực thi, không dùng làm đầu vào sinh case.
- Mỗi prompt của sinh viên gọi đúng một stage. Lưu nguyên văn output của stage, gồm cả bảng và khối mã, vào `hw06/ai/raw/<api>/` trước mọi chỉnh sửa. Dùng tên như `03-state-P-xxx.md` khi đã có mã từ transcript. Nếu mã chưa được cấp, ghi liên kết đến tin nhắn nguồn và gắn mã đúng lúc đồng bộ log.
- Dừng sau output thô và các câu hỏi cần chốt. Chỉ tiếp tục khi sinh viên duyệt rồi gọi stage kế tiếp. Giữ bản thô khi sửa; bản đã duyệt có đường dẫn hoặc mã prompt riêng.
- Mọi expected có nguồn `SPEC`, `FR` hoặc `CONVENTION`. Ghi lý do và xin duyệt trước khi dùng quy ước cho khoảng trống đặc tả. Giữ các thao tác setup, quan sát, dọn dữ liệu trong phạm vi các endpoint phụ đã được sinh viên duyệt.

## Sáu stage và prompt mẫu

| Stage | Đầu ra | Prompt mẫu của sinh viên |
| --- | --- | --- |
| 1. Model endpoint | Bảng Markdown về auth, tham số và phản hồi đã biết, kèm OpenAPI fragment YAML. | “Chạy stage 1 cho `<method> <path>` từ spec và FR/SEC của API này. Lập bảng và OpenAPI YAML, đánh dấu chỗ hợp đồng chưa nêu.” |
| 2. Domain + BVA | Bảng Markdown theo tham số, giá trị biên, quan hệ giữa các trường và nguồn. | “Chạy stage 2 từ model đã duyệt. Phân hoạch từng tham số và nêu BVA theo biên có căn cứ, giữ riêng missing, null và chuỗi rỗng.” |
| 3. Trạng thái | Bảng Markdown trạng thái trước, tác nhân, trạng thái sau và cách quan sát qua HTTP. | “Chạy stage 3. Mô tả fixture, chuyển trạng thái, precondition, dữ liệu cần giữ giữa các request và cách dọn.” |
| 4. SEC | Bảng Markdown ánh xạ SEC-01–07, khả năng quan sát và lý do nếu ngoài phạm vi. | “Chạy stage 4. Ánh xạ từng SEC, ghi hành vi phòng thủ có thể quan sát và giới hạn của bằng chứng HTTP.” |
| 5. Response schema | Bảng Markdown theo nhóm phản hồi, kèm JSON Schema Draft-07. | “Chạy stage 5. Viết schema theo contract đã duyệt và liệt kê những trường hoặc kiểu còn chưa xác định.” |
| 6. Ghép case | Ít nhất 35 ca AI riêng biệt cho API trong `hw06/cases/<api>.json`, kèm kết quả validate. | “Chạy stage 6 từ năm stage đã duyệt. Ghép case, giữ liên kết nguồn, chạy validate JSON và dừng để tôi audit.” |

## Sau giai đoạn sinh case

Xem [quy cách stage và lệnh chạy](references/stages.md) và [schema cases](references/cases.schema.json). Ở stage 6 chỉ chạy `generate.mjs validate`. Sinh viên audit từng ca AI, ghi verdict, lý do, bản sửa và tự viết ít nhất năm ca bổ sung. Chỉ khi bộ đã được sinh viên duyệt, chạy `generate.mjs build` và `export-excel.mjs` để tạo artifact chính thức. Chạy `run-newman.mjs` khi được giao thực thi. Chi tiết vòng làm việc ở [giả mã](design/pseudocode.py).
