# FR-07 · Stage 4 — Ánh xạ SEC cho giỏ hàng

**Nguồn `P-038` · Bản thô chờ duyệt.** [FR và SEC](../../../inputs/fr07-cart/fr-sec.md) · [Model đã duyệt](../../../inputs/fr07-cart/01-endpoint-approved.md) · [Phân hoạch đã duyệt](../../../inputs/fr07-cart/02-domain-bva-approved.md) · [Trạng thái đã duyệt](../../../inputs/fr07-cart/03-state-approved.md)

## Ánh xạ SEC-01–SEC-07

| Yêu cầu | Phạm vi FR-07 | Oracle hoặc giới hạn |
| --- | --- | --- |
| SEC-01 · Lưu mật khẩu | Ngoài phạm vi cart. | POST/GET cart không kiểm hành vi lưu mật khẩu. Login và đăng ký ở đây phục vụ fixture, còn kiểm tra mật khẩu thuộc FR-02. |
| SEC-02 · JWT hợp lệ | Kiểm được qua HTTP đối với POST và GET cart. Cô lập giỏ theo tài khoản được đối chiếu bằng hai JWT từ stage 3. | Các lớp JWT thiếu, sai cấu trúc hoặc sai chữ ký phải nhận `401/403` và body không có dữ liệu giỏ theo P-037/P-038. User B chỉ thấy giỏ của B, kể cả sau khi A đã thêm hàng. |
| SEC-03 · Quyền admin | Ngoài phạm vi cart. | Hai endpoint cart dùng fixture User. Kiểm tra quyền admin dành cho nhóm API admin. |
| SEC-04 · Escape khi hiển thị | Có thể quan sát việc tên có markup được lưu và trả về qua HTTP. | Ghi lại việc từ chối, chuẩn hóa hoặc phản hồi nguyên văn ở POST và GET sau đó. Kết quả HTTP chỉ cho biết dữ liệu API chuyển tiếp tới UI. Kiểm escape hoặc cách render cần bằng chứng riêng ở UI. |
| SEC-05 · Parameterized query | Có thể quan sát cách API xử lý dấu nháy và từ khóa SQL dạng văn bản trong `name` hoặc `id`. | Ghi mã HTTP, lỗi trả về và trạng thái giỏ. Qua HTTP chưa biết nhánh xử lý cart có truy cập DB hay không. Việc xử lý một đầu vào thử cũng chưa xác nhận cách câu truy vấn được xây dựng. |
| SEC-06 · Thay đổi role | Ngoài phạm vi cart. | Quy tắc này thuộc cập nhật hồ sơ và trường `role`. |
| SEC-07 · OTP | Ngoài phạm vi cart. | Quy tắc này thuộc luồng quên mật khẩu. Cart không cấp hoặc xác minh OTP. |

## SEC-02 · Xác thực và cô lập giỏ

Dùng User A và B mới, JWT riêng và baseline GET đã xác minh. Với phép thử từ chối, A có sẵn một dòng hợp lệ để đối chiếu. GET dùng JWT hợp lệ trước và sau các phép thử xác nhận backend và giỏ hoạt động. Mỗi request POST trong bảng có body hợp lệ, dùng giá chuẩn catalog để cô lập biến xác thực.

| Lớp | POST cart | GET cart | Oracle |
| --- | --- | --- | --- |
| Thiếu JWT | Gửi request thiếu `Authorization` (ST-04). | Gửi request thiếu `Authorization` (ST-03). | `401/403`, body vắng dữ liệu giỏ. Với POST, GET có JWT hợp lệ sau đó cho thấy giỏ A giữ snapshot. |
| JWT sai cấu trúc | Gửi Bearer với chuỗi fixture sai cấu trúc. | Dùng cùng lớp fixture trên GET. | `401/403`, body vắng dữ liệu giỏ. POST bị từ chối không thay đổi giỏ. |
| JWT sai chữ ký | Dùng fixture JWT lấy từ User A trong lượt test, với chữ ký đã làm mất tính hợp lệ. | Dùng cùng lớp fixture trên GET, có lần đối chứng với JWT hợp lệ của User A. | `401/403`, body vắng dữ liệu giỏ. POST bị từ chối không thay đổi giỏ. |

**Cô lập giỏ theo tài khoản · ST-02.** A thêm sản phẩm bằng JWT-A. GET bằng JWT-A thấy dòng của A. GET bằng JWT-B trả `200 []` vì B chưa thêm gì. Kiểm tra rằng mảng của B không chứa dòng giỏ của A. Đây là quan sát cô lập tài nguyên (IDOR) theo danh tính trong JWT, trong phạm vi hai endpoint cart và fixture đã duyệt.

Oracle từ chối JWT lấy từ SEC-02 và CONVENTION P-037/P-038. Kết quả body lỗi được đối chiếu với snapshot giỏ và dữ liệu item quan sát được. Câu chữ thông báo lỗi còn mở.

## Tính toàn vẹn giá theo catalog

Dùng sản phẩm `p` đã xác minh bằng `GET /api/products/:id`, giá chuẩn `P > 0`, quantity hợp lệ và fixture giỏ riêng. Gửi một lượt đối chứng với `price = P`. Các ca thay đổi giá gửi lại cùng `id` và lượng, với giá cao hơn catalog, giá thấp hơn và một giá dương rất thấp so với `P`.

| Phản hồi POST | Kiểm lại qua GET có JWT hợp lệ |
| --- | --- |
| API từ chối giá lệch. | Giỏ giữ nguyên snapshot trước POST. Mã từ chối cụ thể chờ execute như stage 2. |
| API thêm thành công với HTTP `200`. | Đọc dòng của đúng `id` và so đơn giá lưu với `P`. PASS khi giá hiệu lực bằng `P`. |
| API thêm thành công và giá hiệu lực bằng giá client đã gửi khác `P`. | FAIL oracle toàn vẹn giá CONVENTION P-037/P-038. |

Nếu giỏ có sẵn `p`, giữ thêm bất biến FR-07. Nhánh chấp nhận phải gộp thành một dòng, cộng đúng quantity và giữ giá `P`. FR-08 quy định tính tổng tiền ở checkout. Oracle tại đây kiểm đơn giá hiệu lực của dòng giỏ.

## Mẫu dữ liệu trơ cho SEC-04 và SEC-05

| Quan sát | Input đại diện và phép đối chiếu | Giới hạn kết luận |
| --- | --- | --- |
| SEC-04 · Tên chứa HTML hoặc marker kiểu script | Thay `name` trong POST bằng markup không thực thi, ví dụ `<b>fr07-marker</b>` hoặc `<script type="text/plain">fr07-marker</script>`. Giữ các trường còn lại hợp lệ. So sánh chuỗi gửi với nội dung trả về ở POST nếu có, rồi GET dòng theo `id` để ghi nhận chuỗi được lưu và trả nguyên văn hay bị thay đổi. | Chuỗi trùng khớp là dấu hiệu API chuyển tiếp dữ liệu cho UI. Kiểm render/escape là phạm vi UI. |
| SEC-05 · Văn bản dạng SQL trong `name` | Dùng tên trơ như `Mẫu SELECT của O'Reilly` với ID catalog và các trường còn lại hợp lệ. Quan sát lớp HTTP, nội dung lỗi và dòng giỏ đọc lại. | Ghi nhận việc giữ, chuẩn hóa hoặc từ chối văn bản. Không suy ra có hay không có parameterized query từ kết quả này. |
| SEC-05 · Văn bản dạng SQL trong `id` | Dùng chuỗi trơ không tương ứng sản phẩm, ví dụ `cart-id-SELECT-marker`. Giữ `name`, giá và lượng như đối chứng, ghi mã và response, rồi kiểm snapshot giỏ. | Áp dụng lớp ID chuỗi không hợp lệ của stage 2. Ghi riêng bất kỳ lỗi máy chủ nào. Mức bao phủ phụ thuộc việc endpoint có chạm DB ở nhánh này hay không. |
