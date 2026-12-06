# FR-14 · Stage 1 — Model endpoint đã duyệt

**API ID `fr14-categories`.** Oracle chính tại P-049, model duyệt qua gate 1 tại P-050. [Model và OpenAPI](../../ai/raw/fr14-categories/01-endpoint-P-049.md) · [Trích SPEC](api-spec.md) · [Trích FR/SEC](fr-sec.md)

| Hạng mục | Oracle đã duyệt | Nguồn |
| --- | --- | --- |
| Admin tạo danh mục hợp lệ | POST `200`, JSON có `message = "Category created"` và `id`. GET thấy danh mục mới theo ID và tên. | SPEC mô tả endpoint. FR-14 quy định thao tác của Admin. Mã và shape POST đến từ P-049. |
| Xác thực và vai trò | Vắng token `401`, JWT sai/hỏng `403`, JWT User hợp lệ `403`. GET đối chiếu không có dòng mới. | FR-12, SEC-02, SEC-03 và P-049. |
| Tên không hợp lệ | Thiếu key, rỗng, toàn khoảng trắng, `null` và kiểu không phải chuỗi: `400` hoặc `200` với GET xác nhận không tạo dòng. | FR-14 cho yêu cầu không để trống. Lớp null/sai kiểu và mã HTTP do P-050 chốt. |
| Tên theo quy ước mở | Tên hợp lệ một ký tự, trùng seed, dài hơn 255 ký tự, Unicode và ký tự đặc biệt có thể tạo với `200`. Trường dư `id`/`description` bị bỏ qua. | P-049; spec chưa nêu giới hạn chiều dài, uniqueness hay trường dư. |
| GET và DELETE | GET `200` trả mảng trực tiếp, mỗi item có `id` nguyên dương và `name` chuỗi. DELETE với JWT Admin chấp nhận `200/204` khi GET xác nhận không còn dòng vừa xóa. | CONVENTION P-050. |
| Content-Type sai | `400/415` và không tạo dòng. | CONVENTION P-050. |
| Probe literal | POST thành công và GET giữ nguyên tên đã gửi, đồng thời đọc được các danh mục đã có. Dùng mẫu markup và văn bản SQL trơ. | P-049, đối chiếu SEC-04/05 ở phạm vi HTTP. |
