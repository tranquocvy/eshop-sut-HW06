# FR-14 · Stage 4 — SEC đã duyệt

**Duyệt tại P-052.** [Bảng SEC-01–07](../../ai/raw/fr14-categories/04-security-P-051.md) · [Mô hình đã duyệt](01-endpoint-approved.md)

- Thiếu Bearer trả `401`. Bearer sai định dạng và JWT sai chữ ký là hai ca `403` riêng. JWT hợp lệ có role User vẫn nhận `403`. Cả bốn ca đối chiếu không có dòng mới.
- Hai probe HTTP dùng tên literal trơ: markup không thực thi và văn bản có dấu nháy/từ khóa SQL. Khi POST thành công, GET đối chiếu ID/name và xác nhận các dòng đối chứng vẫn đọc được.
