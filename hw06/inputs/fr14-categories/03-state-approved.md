# FR-14 · Stage 3 — Mô hình trạng thái đã duyệt

**Duyệt tại P-051.** [Chuỗi trạng thái và fixture](../../ai/raw/fr14-categories/03-state-P-050.md) · [Phân hoạch đã duyệt](02-domain-bva-approved.md)

- Tạo hợp lệ phải đọc lại theo ID và đúng name. Dòng đối chứng được kiểm lại trong ca trùng, trường dư và probe literal.
- Ca dự kiến từ chối so danh sách trước và sau POST. Các bước dùng cùng backend trong một lượt.
- Ca lifecycle tự động chạy cuối trên backend cô lập. Sau khi POST, GET đối chiếu ID/name trước DELETE. DELETE dùng JWT Admin và ID capture từ phản hồi của chính ca. GET sau xóa đối chiếu baseline.
