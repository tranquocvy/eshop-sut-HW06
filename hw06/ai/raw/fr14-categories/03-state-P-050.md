# FR-14 · Stage 3 — Mô hình trạng thái và fixture

**Nguồn P-049 và P-050.** [Model đã duyệt](../../../inputs/fr14-categories/01-endpoint-approved.md) · [Phân hoạch stage 2](02-domain-bva-P-050.md)

## Trạng thái quan sát qua HTTP

| Mã | Tiền điều kiện | Chuyển trạng thái | Cách quan sát |
| --- | --- | --- | --- |
| ST-01 | JWT Admin hợp lệ. GET trả danh sách trước thao tác. | POST tên hợp lệ → tạo một danh mục. | Kiểm `200`, message bằng `Category created`, capture ID, GET tìm đúng một dòng có ID và name tương ứng. |
| ST-02 | Có sẵn dòng seed với tên T. | POST tên T → thêm dòng khác thay vì đè seed theo oracle P-049. | Capture ID/tên seed trước POST. ID mới khác ID seed. GET thấy cả hai dòng. |
| ST-03 | JWT Admin hợp lệ. Có baseline GET. | POST name thiếu/rỗng/blank/null/sai kiểu → danh sách giữ nguyên. | Chụp mảng GET trước POST. Sau POST kiểm `400` hoặc nhánh `200` không tạo, rồi so mảng GET. Khi cùng tiến trình trả thứ tự ổn định có thể so snapshot toàn mảng. |
| ST-04 | Dùng user seed có JWT hợp lệ và role User, hoặc request thiếu/sai JWT. Có baseline GET. | POST tên hợp lệ → `403` với User/JWT sai hoặc `401` khi thiếu JWT. Không thêm danh mục. | Login fixture kiểm role User ở ca RBAC. So danh sách GET trước và sau. Khác biệt role được cô lập bằng cùng shape tên hợp lệ và ca Admin đối chứng. |
| ST-05 | SUT cô lập, JWT Admin. Tạo danh mục đúng namespace của ca và lấy ID trả về. | POST → GET thấy dòng mới → DELETE chính ID đã tạo → GET trở về baseline. | Kiểm từng mã, kết quả GET chứa ID trước xóa và vắng ID sau xóa. DELETE `200/204`. Tên có thể trùng, nên dùng ID để đối chiếu. |
| ST-06 | JWT Admin. Đọc baseline và lưu các cặp ID/tên seed làm đối chứng. | POST tên literal trơ → GET vẫn truy xuất được danh sách và giữ nguyên các dòng đối chứng. | Tìm dòng mới theo ID/thông tin tên và đối chiếu các cặp ID/tên trước POST. Kết quả không xác định cách truy vấn DB hoặc cách trình duyệt hiển thị. |

## Tổ chức fixture

- Mỗi lượt dùng backend cô lập, giữ cùng tiến trình trong chuỗi của một ca. Seed chỉ dùng làm đối chứng; tách tên fixture có hậu tố run/case khi lớp đầu vào cho phép.
- Lấy JWT Admin và User từ thông tin đăng nhập đã có trong environment. Đối chiếu role ở response login. Token sai dùng giá trị giả chỉ làm test từ chối.
- Ca thành công dùng GET kiểm đúng ID/name, kể cả khi tên trùng. Ca dự kiến từ chối so snapshot trước/sau. Nếu phát sinh dòng ngoài dự kiến, giữ bằng chứng của ca rồi để quy trình reset của instance cô lập thu hồi dữ liệu.
- Đặt ca lifecycle chạy cuối trên instance cô lập. Chỉ lấy ID từ phản hồi tạo của ca đó và kiểm đúng ID/tên qua GET trước bước xóa. Runner hiện chạy tiếp các bước sau một assertion fail, nên backend chuyên dùng và có thể reset là tiền điều kiện của ca lifecycle tự động.
- Với probe literal, đọc các dòng seed đối chứng trước POST, rồi kiểm lại chúng sau POST. Dữ liệu của từng ca probe không chứa script thực thi hoặc câu lệnh injection.

## Kế hoạch ghép

Mỗi ca có oracle và nguồn riêng. Các ca cần GET để xác nhận tạo dòng, giữ raw name hoặc chứng minh không tạo sẽ dùng `REQUEST` tuần tự theo fixture. Tổng dự kiến vượt 35 ca khi kết hợp các miền stage 2 với SEC và lifecycle, không đếm riêng request setup/readback thành test case.

## Điểm cần chốt ở gate 2

1. Với tên hợp lệ có khoảng trắng hai đầu hoặc ký tự tổ hợp, dùng kết quả GET theo literal đã gửi. Với tên chỉ chứa khoảng trắng Unicode, áp oracle không tạo.
2. Body JSON 0 byte dùng oracle name thiếu. JSON sai cú pháp kiểm `400` và danh sách danh mục giữ nguyên.
3. Ca lifecycle chạy tự động cuối trên backend cô lập dành cho test. So snapshot cố định cho các ca từ chối.
