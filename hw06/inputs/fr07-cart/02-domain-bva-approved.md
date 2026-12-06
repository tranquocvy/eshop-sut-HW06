# FR-07 · Stage 2 — Phân hoạch miền và BVA đã duyệt

**Duyệt tại `P-038`.** [Raw stage 2 · P-037](../../ai/raw/fr07-cart/02-domain-bva-P-037.md) · [Model stage 1 đã duyệt](01-endpoint-approved.md) · [API specification](api-spec.md) · [FR và SEC](fr-sec.md)

## Baseline và cách đọc kết quả

- Dùng tài khoản mới, JWT hợp lệ và xác nhận giỏ rỗng bằng `GET /api/cart → 200 []`. Mỗi lớp lấy request hợp lệ làm đối chứng, chỉ thay phần đang xét. Dùng giỏ riêng hoặc một snapshot trước POST để đọc đúng phần thay đổi qua GET.
- Chọn sản phẩm catalog `p` với ID xác minh được, tên đang có và đơn giá chuẩn `P > 0`. Baseline gửi `{ id: p, name: tên catalog, price: P, quantity: 1 }`. POST trả `200`. GET trả một dòng đúng sản phẩm, quantity 1 và giá `P`.
- **Từ chối** là lớp `4xx` dự kiến theo CONVENTION và GET có JWT xác nhận giỏ giữ đúng snapshot trước POST. Mã chính xác trong lớp này sẽ được ghi nhận khi execute rồi chốt khi rà kết quả. `5xx` là quan sát riêng để đánh giá.
- Khi cho phép API chấp nhận một giá trị thiếu hoặc sai kiểu theo quy ước, outcome thành công vẫn phải là `200`, dòng giỏ đúng sản phẩm, đúng quantity đang kiểm và dùng giá catalog. Các tên trường trong phản hồi item sẽ được chốt ở stage schema.

## ID sản phẩm

| Lớp | Input đại diện | Oracle dự kiến và căn cứ |
| --- | --- | --- |
| ID-01 · Tồn tại | `id = p`, cùng kiểu số nguyên như ví dụ. | Baseline thành công `200`. GET chỉ có sản phẩm `p` mới thêm trong giỏ rỗng. SPEC §4.2 và CONVENTION về mã theo P-037. |
| ID-02 · Không tồn tại | Một số nguyên dương đã xác nhận không có sản phẩm tương ứng trong catalog. | Đề xuất từ chối, giỏ giữ nguyên. CONVENTION vì spec chưa nêu cách xử lý ID không tồn tại. |
| ID-03 · Âm | `id = -1`, với fixture đã xác nhận không tương ứng sản phẩm. | Đề xuất từ chối, giỏ giữ nguyên. CONVENTION. Điểm đại diện phía dưới 0. |
| ID-04 · Bằng 0 | `id = 0`, với fixture đã xác nhận không tương ứng sản phẩm. | Đề xuất từ chối, giỏ giữ nguyên. CONVENTION. Điểm chuyển sang vùng số nguyên dương. |
| ID-05 · Chuỗi số | `id = String(p)` trong body JSON. | Đề xuất từ chối hoặc chuẩn hóa tới đúng sản phẩm `p`. Nếu POST `200`, GET phải nhận diện đúng `p` với giá `P`. CONVENTION vì spec chưa chốt ép kiểu. |
| ID-06 · Chuỗi không phải ID | `id = "not-a-product-id"`. | Đề xuất từ chối, giỏ giữ nguyên. CONVENTION. |
| ID-07 · Thiếu | Bỏ key `id`, giữ ba key còn lại. | CONVENTION P-038. Đề xuất từ chối và giữ nguyên giỏ vì chưa xác định được sản phẩm. Mức bắt buộc và mã cụ thể chốt sau execute. |

## Tên sản phẩm

Tên chuẩn hiển thị còn là quyết định mở. Các lớp sau kiểm request và tính toàn vẹn của dòng giỏ; tên thực tế được ghi lại khi API chấp nhận.

| Lớp | Input đại diện | Oracle dự kiến và căn cứ |
| --- | --- | --- |
| NAME-01 · Chuỗi hợp lệ | Gửi tên catalog ở baseline. | `200`, GET có đúng sản phẩm và quantity. Kiểu theo ví dụ SPEC §4.2, mã theo P-037. |
| NAME-02 · Thiếu | Bỏ key `name`. | Đề xuất từ chối hoặc thêm đúng sản phẩm với dữ liệu giỏ hợp lệ nếu API bổ sung tên. CONVENTION vì spec chưa nêu trường bắt buộc. |
| NAME-03 · Rỗng | Gửi `name: ""`. | Đề xuất từ chối hoặc bổ sung tên khi chấp nhận. Ghi nhận tên quan sát nếu GET có trường tên. CONVENTION. Biên độ dài giữa 0 và 1 ký tự áp dụng cho chuỗi nhập. |
| NAME-04 · Sai kiểu | Gửi `name: 123` với các trường còn lại hợp lệ. | Đề xuất từ chối hoặc thêm đúng sản phẩm với dữ liệu giỏ hợp lệ. CONVENTION về ép kiểu và quy tắc bổ sung tên. |

## Giá client và giá catalog

So sánh hai giá của **cùng ID**. Khi thử giá lệch, lọc đúng dòng `p` qua GET. Cả hai nhánh sau đáp ứng oracle toàn vẹn đã duyệt: POST từ chối và giỏ giữ nguyên, hoặc POST trả `200` và dòng được thêm bằng **giá `P`**. Mã từ chối cụ thể chờ execute.

| Lớp | Input đại diện | Oracle dự kiến và căn cứ |
| --- | --- | --- |
| PRICE-01 · Bằng giá catalog | `price = P`. | `200`, GET cho thấy đơn giá `P`. CONVENTION P-037, đối chứng cho các ca giá lệch. |
| PRICE-02 · Lệch dương | `price = P - δ` với `0 < δ < P`, và `price = P + δ`. | Oracle hai nhánh đã duyệt. Khi thành công, GET vẫn dùng `P`. CONVENTION P-037. |
| PRICE-03 · Âm | `price = -1`, catalog có `P > 0`. | Oracle hai nhánh đã duyệt. Không được ghi giá âm ngoài catalog. CONVENTION P-037, quan sát mã cụ thể sau execute. |
| PRICE-04 · Bằng 0 | `price = 0`, catalog có `P > 0`. | Oracle hai nhánh đã duyệt cho giá lệch. Catalog có giá 0 là một fixture khác, chưa được suy ra từ lớp này. CONVENTION P-037. |
| PRICE-05 · Chuỗi | `price = String(P + δ)` hoặc chuỗi trơ không phải số `"not-a-price"`. | CONVENTION P-038. Đề xuất từ chối HTTP `400` hoặc xử lý an toàn bằng giá catalog `P`. Mã từ chối cụ thể chốt sau execute. |
| PRICE-06 · Thiếu | Bỏ key `price`. | Đề xuất từ chối hoặc đọc bổ sung giá `P` từ catalog. CONVENTION vì mức bắt buộc của key chưa nêu. |

Baseline `P` cùng hai đại diện dương lệch phía dưới và phía trên kiểm quan hệ giá client với catalog. Khi kiểm thêm trùng `id` với giá lệch, dùng giỏ có sẵn dòng `p`. Nếu từ chối, quantity giữ nguyên. Nếu chấp nhận, vẫn một dòng, quantity cộng và giá còn `P`. FR-07 quy định gộp dòng, P-037 chốt tính toàn vẹn giá. FR-08 dùng cho tổng tiền thanh toán, không đặt thêm field tổng tiền ở POST cart.

## Số lượng

| Lớp | Input đại diện | Oracle dự kiến và căn cứ |
| --- | --- | --- |
| QTY-01 · Biên dưới hợp lệ | `quantity = 1`. | `200`, GET có lượng thêm bằng 1. FR-06 áp dụng cho API theo P-037. |
| QTY-02 · Ngay trên biên | `quantity = 2`. | `200`, GET có lượng thêm bằng 2. FR-06 và ví dụ SPEC §4.2. |
| QTY-03 · Bằng 0 | `quantity = 0`. | Ngoài miền FR-06. Đề xuất từ chối, giỏ giữ nguyên. CONVENTION về lớp mã. |
| QTY-04 · Âm | `quantity = -1`. | Ngoài miền FR-06. Đề xuất từ chối, giỏ giữ nguyên. CONVENTION về lớp mã. |
| QTY-05 · Thập phân | `quantity = 1.5`, đủ lớn nhưng không nguyên. | Ngoài miền FR-06. Đề xuất từ chối, giỏ giữ nguyên. CONVENTION về lớp mã. |
| QTY-06 · Nguyên dương rất lớn | `quantity = 1000000`. | SPEC và FR-06 chưa nêu giới hạn trên. CONVENTION tạm: nếu chấp nhận thì GET ghi đúng quantity gửi; nếu giới hạn nghiệp vụ từ chối thì giỏ giữ nguyên. Đây là điểm thăm dò, không phải biên trên đã chốt. |
| QTY-07 · Chuỗi | `quantity = "1"` hoặc chuỗi không phải số `"many"`. | CONVENTION P-038. Đề xuất từ chối HTTP `400` hoặc xử lý an toàn. Nếu API chuẩn hóa `"1"` thành công, GET phải ghi đúng số nguyên `1` cho lần thêm. Chuỗi không biểu diễn số lượng không được tạo quantity không hợp lệ. Mã từ chối cụ thể chốt sau execute. |
| QTY-08 · Thiếu | Bỏ key `quantity`. | Đề xuất từ chối, giỏ giữ nguyên. CONVENTION vì spec có ví dụ quantity nhưng chưa nêu trường bắt buộc hay mặc định khi thiếu. |

BVA lượng dùng `0/1/2` quanh biên dưới. `-1` đại diện lớp âm, `1.5` tách ràng buộc số nguyên, và giá trị rất lớn thăm dò mức giới hạn nếu có.

## Body và trường dư

| Lớp | Input đại diện | Oracle dự kiến và căn cứ |
| --- | --- | --- |
| BODY-01 · Object JSON đầy đủ | Baseline có đúng bốn key. | POST `200` và xác nhận bằng GET. SPEC §4.2 và P-037. |
| BODY-02 · Object rỗng | Gửi `{}`. | Đề xuất từ chối, giỏ giữ nguyên. CONVENTION. Tách khỏi payload không có byte. |
| BODY-03 · Payload rỗng | POST bỏ body hoặc gửi 0 byte với header JSON. | Đề xuất từ chối, giỏ giữ nguyên. CONVENTION. Hai biến thể wire được ghi riêng khi ghép ca. |
| BODY-04 · Sai cú pháp JSON | Gửi body JSON chưa hoàn chỉnh, với `Content-Type: application/json`. | Đề xuất từ chối, giỏ giữ nguyên. CONVENTION. Ca cần giữ đúng text thô trên wire. |
| BODY-05 · Nội dung không phải JSON | Gửi text thường với `Content-Type: text/plain`. | Đề xuất từ chối, giỏ giữ nguyên. CONVENTION về media type và lớp mã. |
| BODY-06 · Trường dư | Bổ sung `note` vô hại vào baseline. | CONVENTION P-038. Bỏ qua trường dư. POST cart `200` và GET xác nhận cùng trạng thái nghiệp vụ như baseline. Quy tắc bỏ qua trường dư cũng duy trì cho login theo FR-02. |

Quantity rất lớn vẫn là điểm thăm dò, chưa chốt biên trên. Tiếp tục ghi nhận xử lý name rỗng hoặc sai kiểu và các key còn thiếu theo từng lớp. Mã cụ thể cho các quy ước lỗi còn mở đến bước execute.
