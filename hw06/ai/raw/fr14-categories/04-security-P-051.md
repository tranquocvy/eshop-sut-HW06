# FR-14 · Stage 4 — Ánh xạ SEC

**Nguồn P-049, duyệt model P-050 và duyệt phân hoạch/trạng thái P-051.** [FR và SEC](../../../inputs/fr14-categories/fr-sec.md) · [Trạng thái đã duyệt](../../../inputs/fr14-categories/03-state-approved.md)

| SEC | Cách đánh giá cho POST /api/categories | Oracle dự kiến |
| --- | --- | --- |
| SEC-01 · Mật khẩu | Ngoài phạm vi. Login dùng lấy token và đối chiếu role fixture qua HTTP. | Ca fixture không đánh giá cơ chế lưu mật khẩu. |
| SEC-02 · JWT hợp lệ | Kiểm trực tiếp qua HTTP. Ba lớp thiếu token, chuỗi Bearer sai định dạng và JWT có cấu trúc nhưng sai chữ ký. So GET trước và sau POST. | Thiếu token `401`. Bearer sai định dạng/JWT sai chữ ký `403`. Danh sách giữ nguyên. Yêu cầu JWT lấy từ FR-12/SEC-02, mã cụ thể từ P-049. |
| SEC-03 · RBAC Admin | Kiểm trực tiếp qua HTTP. Đăng nhập User seed, đối chiếu role ở response login, thử POST tên hợp lệ. Đối chứng bằng token Admin với body hợp lệ cùng shape. | User token phải nhận `403` và danh sách giữ nguyên. Admin hợp lệ nhận `200` và GET xác nhận có dòng. FR-12/SEC-03 quy định role, P-049 quy định mã. |
| SEC-04 · Escape hiển thị | Gián tiếp qua HTTP. Dùng tên chứa markup HTML không thực thi, ví dụ thẻ in đậm chứa chữ fixture. | Theo P-049: POST `200`, GET trả đúng name literal và giữ các danh mục đối chứng. Việc UI escape/render cần kiểm tại UI. |
| SEC-05 · Parameterized query | Gián tiếp qua HTTP. Dùng tên văn bản có dấu nháy và một từ khóa SQL đứng trong ngữ cảnh văn bản trơ, không có câu lệnh có thể chạy. | Theo P-049: POST `200`, GET có ID/name literal và các dòng đối chứng qua GET vẫn truy xuất được. Ca xác minh giá trị lưu và trạng thái quan sát được. Kết quả không xác nhận driver hay câu truy vấn dùng tham số. |
| SEC-06 · Thay đổi role | Ngoài phạm vi cập nhật hồ sơ. Kiểm `id` và `description` dư là oracle đầu vào FR-14. | Không lấy kết quả FR-14 để kết luận bất biến role của API cập nhật hồ sơ. |
| SEC-07 · OTP | Ngoài phạm vi. | Không có thao tác OTP trong chuỗi danh mục. |

## Ca xác thực dự kiến

| Mã | Fixture chính | Đối chiếu |
| --- | --- | --- |
| AUTH-01 | Không có header Bearer. Body có tên hợp lệ. | `401`, danh sách giữ nguyên. |
| AUTH-02 | Gửi chuỗi marker sai cấu trúc JWT qua Bearer. | `403`, danh sách giữ nguyên. |
| AUTH-03 | JWT Admin fixture có chữ ký bị làm sai bởi cơ chế negative-test sẵn có của runner. | `403`, danh sách giữ nguyên. Phản hồi login trước đó xác nhận fixture hợp lệ. |
| AUTH-04 | JWT User hợp lệ, email User seed lấy từ Postman environment. | `403`, danh sách giữ nguyên. |
| AUTH-05 | JWT Admin hợp lệ, cùng lớp body với AUTH-04. | `200`, GET có dòng mới. Dùng ca baseline N-01 để đối chứng, không tạo ID test trùng mục đích. |

## Bằng chứng probe

Chụp trước POST các cặp ID/name của những dòng seed dùng đối chứng. Sau POST, kiểm GET `200`, có dòng mới theo ID cùng literal, và các cặp seed vẫn còn. Khi thực thi, giữ request trên SUT cô lập. Hai probe là ca quan sát về dữ liệu; không gắn lỗi SEC-04 chỉ vì API trả lại markup thô.
