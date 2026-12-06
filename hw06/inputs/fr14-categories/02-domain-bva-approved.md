# FR-14 · Stage 2 — Phân hoạch và BVA đã duyệt

**Duyệt tại P-051.** [Bảng lớp đầu vào và oracle](../../ai/raw/fr14-categories/02-domain-bva-P-050.md) · [Model đã duyệt](01-endpoint-approved.md)

- Tên hợp lệ được đọc lại theo literal, gồm khoảng trắng đầu/cuối, khoảng trắng bên trong, ký tự tổ hợp và tên dài 254/255/256 ký tự. Không đặt giới hạn tối đa 255.
- Tên toàn khoảng trắng (gồm khoảng trắng Unicode), thiếu, rỗng, null hoặc khác kiểu chuỗi áp dụng `400` hoặc nhánh `200` không tạo, với danh sách giữ nguyên.
- Body 0 byte áp oracle name thiếu. JSON sai cú pháp với media type JSON trả `400`. Content-Type sai trả `400/415`. Các ca này kiểm không tạo.
- Tên trùng và trường dư giữ oracle P-049.
