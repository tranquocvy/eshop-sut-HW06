# FR-14 · Stage 2 — Phân hoạch và BVA

**Nguồn P-049 và P-050.** [Model đã duyệt](../../../inputs/fr14-categories/01-endpoint-approved.md) · [API spec](../../../inputs/fr14-categories/api-spec.md) · [FR và SEC](../../../inputs/fr14-categories/fr-sec.md)

## Name hợp lệ theo oracle đã duyệt

| Mã lớp | Đại diện | Kỳ vọng |
| --- | --- | --- |
| N-01 | Tên ASCII có hậu tố fixture, ví dụ `FR14-bao-hanh-<run>`. | POST 200, message đúng, có ID mới. GET có đúng ID và tên đã gửi. |
| N-02 | Chuỗi một ký tự `A`. | POST 200. GET giữ đúng một ký tự. Đây là phía hợp lệ của biên không rỗng, không phải giới hạn khác do SPEC đặt ra. |
| N-03 | Tên có ký tự hợp lệ và khoảng trắng đầu/cuối, ví dụ ` Danh mục đệm `. | Đề xuất POST 200 và GET trả đúng literal. Tách khỏi lớp chỉ có khoảng trắng. Spec không nói trim tên hợp lệ. |
| N-04 | Tên có nhiều khoảng trắng ở giữa, ví dụ `Phụ kiện  văn phòng`. | Đề xuất POST 200 và giữ hai khoảng trắng, kiểm chuẩn hóa nội bộ tách khỏi trim hai đầu. |
| N-05–07 | ASCII dài 254, 255, 256 ký tự, đếm độ dài trước khi gửi. | Cả ba POST 200, GET giữ đủ ký tự. 255 là điểm so sánh được chọn vì P-049 cho phép tên dài hơn 255, không phải biên tối đa do spec đặt ra. |
| N-08 | Unicode tiếng Việt có dấu. | POST 200, GET giữ nguyên chuỗi. |
| N-09 | Văn bản CJK dùng ký tự ngoài Latin. | POST 200, GET giữ nguyên chuỗi. |
| N-10 | Tên có emoji ngoài BMP. | POST 200, GET giữ nguyên chuỗi; không dùng số code unit làm số ký tự nghiệp vụ. |
| N-11 | Tên có ký tự tổ hợp, ví dụ `Cafe\u0301` biểu diễn ký tự cuối bằng dấu tổ hợp. | Đề xuất POST 200 và giữ chuỗi literal theo P-049; ghi nhận nếu có chuẩn hóa Unicode. |
| N-12 | Dấu câu thông thường như dấu gạch, gạch chéo, ngoặc và `&`. | POST 200, GET trả đúng tên. |
| N-13 | Tên chứa dấu ngoặc kép hoặc dấu gạch chéo ngược đã được JSON serializer mã hóa. | POST 200, GET decode ra đúng tên literal. Đây là lớp ký tự cần escape trong JSON. |

## Name ngoài miền và body

Mọi ca dự kiến không tạo dùng GET trước và sau POST để so snapshot. Với lỗi name, `400` hoặc `200` đều chỉ được chấp nhận khi danh sách không có dòng mới. Schema của response POST thành công chỉ áp dụng khi oracle yêu cầu tạo thành công.

| Mã lớp | Đại diện | Căn cứ và kỳ vọng |
| --- | --- | --- |
| N-14 | Bỏ `name` nhưng body vẫn là JSON object có trường dư. | FR-14: name bắt buộc. Không tạo. |
| N-15 | `name: ""`. | FR-14: không rỗng. Đây là điểm 0 ký tự. Không tạo. |
| N-16 | `name: " "`, đúng một dấu cách. | FR-14 và P-049: một ký tự không đủ nếu toàn khoảng trắng. Không tạo. |
| N-17 | Chỉ tab, xuống dòng và khoảng trắng ASCII. | FR-14 và P-049: tách lớp trắng nhiều loại khỏi dấu cách đơn. Không tạo. |
| N-18 | Chỉ khoảng trắng Unicode như non-breaking space. | Đề xuất áp cùng quy tắc không để trống của FR-14 cho ký tự trắng Unicode. Không tạo. |
| N-19 | `name: null`. | CONVENTION P-050. Không tạo. |
| N-20 | `name: 0`. | CONVENTION P-050. Không tạo. Tách số 0 khỏi số khác 0 vì có thể bị nhầm với name thiếu trong đường kiểm tra giá trị rỗng. |
| N-21 | `name: 123`. | CONVENTION P-050. Không tạo. |
| N-22 | `name: true`. | CONVENTION P-050. Không tạo. |
| N-23 | `name: ["Danh mục"]`. | CONVENTION P-050. Không tạo và không ép mảng thành chuỗi. |
| N-24 | `name: {"label":"Danh mục"}`. | CONVENTION P-050. Không tạo và không ép object thành chuỗi. |
| B-01 | JSON object rỗng `{}`. | FR-14. Tách với N-14 ở chỗ không còn field nào để xử lý. Không tạo. |
| B-02 | Không gửi body hoặc gửi JSON 0 byte. | Đề xuất cùng oracle name thiếu nếu request đi qua parser. Không tạo. |
| B-03 | Body có JSON sai cú pháp với Content-Type đúng. | Đề xuất `400` và danh sách giữ nguyên. Chưa có status từ SPEC. |
| B-04 | JSON đầy đủ nhưng header `text/plain`. | CONVENTION P-050. `400/415` và không tạo. Chỉ thay media type để cô lập nguyên nhân. |
| B-05 | Body form được mã hóa theo `application/x-www-form-urlencoded`. | CONVENTION P-050. `400/415` và không tạo. Tách nhóm sai dạng serialization khỏi B-04. |

## Quan hệ giữa các trường và dữ liệu có trước

| Mã lớp | Đại diện | Kỳ vọng |
| --- | --- | --- |
| R-01 | Tên bằng tên seed đang có. | P-049. POST 200, ID mới khác ID seed, GET vẫn có cả dòng seed và dòng vừa tạo. |
| R-02 | Hai request hợp lệ liên tiếp với cùng tên mới trong fixture. | Đề xuất áp quy ước không bắt uniqueness cho cùng tên vừa tạo. Hai ID khác nhau và mỗi ID tìm được qua GET. |
| R-03 | `id` trong body trùng ID seed với tên mới khác. | P-049. POST 200, cấp ID khác, không sửa dòng seed. |
| R-04 | Thêm `description` cùng tên hợp lệ. | P-049. POST 200, GET thấy ID và tên. Dòng mới không có khóa `description` do client gửi. |
| R-05 | Gửi đồng thời `id` và `description`. | P-049. POST 200. Kiểm cả hai trường đều bị bỏ qua trong cùng request. |

Tất cả ca thành công cần GET theo ID mới. Dữ liệu Unicode và ký tự đặc biệt ở đây là tên hiển thị bình thường. Phần ánh xạ SEC và probe literal chi tiết nằm ở stage 4.
