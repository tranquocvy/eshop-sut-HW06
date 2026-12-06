# FR-14 · Stage 5 — Schema response đã duyệt

**Duyệt tại P-052.** [Bốn schema Draft-07 và bảng HTTP](../../ai/raw/fr14-categories/05-response-schema-P-051.md) · [SEC đã duyệt](04-security-approved.md)

- Dùng `category-create-200` cho ca kỳ vọng tạo mới, `category-list-200` cho GET, và hai schema login xác thực role fixture.
- Nhánh `200` không tạo của name lỗi dùng bất biến GET. Phản hồi từ chối giữ mã đã chốt, để mở shape lỗi. DELETE Admin `200/204` được xác nhận bằng GET sau xóa.
- Thông tin thêm do server cung cấp có thể tồn tại trong GET. Ca field dư đối chiếu ID và giá trị đánh dấu `description` mà client gửi.
