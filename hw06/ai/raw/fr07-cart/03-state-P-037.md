# FR-07 · Stage 3 — Mô hình trạng thái giỏ hàng

**Nguồn `P-037` · Bản thô chờ duyệt.** Các chuỗi dưới đây dùng oracle của [stage 1 đã duyệt](../../../inputs/fr07-cart/01-endpoint-approved.md). [Bản phân hoạch stage 2](02-domain-bva-P-037.md) được lưu riêng để duyệt cùng lượt. Chuỗi trạng thái dùng request hợp lệ và oracle xác thực đã chốt. [FR và SEC](../../../inputs/fr07-cart/fr-sec.md)

## Fixture và cách quan sát

- Mỗi chuỗi đăng ký mới hai tài khoản riêng `U-A` và `U-B` với email mới, rồi gọi login riêng để giữ `JWT-A` và `JWT-B`. Tên A/B trong chuỗi khác đại diện cho fixture khác. Xác nhận cả hai giỏ trả `200 []` bằng JWT tương ứng trước khi bắt đầu.
- Dùng `pA` và `pB` cho hai sản phẩm khác ID đã xác minh qua catalog. Lấy tên và giá catalog cho mọi POST hợp lệ. Khi chỉ có `pA` trong chuỗi, chụp trạng thái của đúng dòng `pA`.
- Giữ cùng một tiến trình backend từ lúc tạo fixture đến hết chuỗi. Request POST thành công kiểm HTTP `200` và phản hồi status/message. GET sau POST xác nhận trạng thái lưu.
- Mô hình biểu diễn item bằng cặp ngữ nghĩa `id → quantity`. Kiểm số dòng và đối chiếu đúng ID với quantity tương ứng. Tên trường wire được chốt ở stage schema. Thứ tự trả về của mảng nằm ngoài oracle hiện tại.

## Chuỗi ST-01 · Thêm mới, gộp và thêm ID khác

Fixture riêng `U-A-01/U-B-01`, hai sản phẩm `pA` và `pB` có giá catalog lần lượt là `P_A` và `P_B`. Thực hiện các bước bằng JWT của `U-A-01`.

| Bước | Request | Phản hồi và trạng thái đọc được |
| --- | --- | --- |
| 0 · Rỗng | GET giỏ. | `200`, mảng `[]`. |
| 1 · Thêm pA | POST `pA`, quantity `1`. | POST `200`. GET `200`, đúng một dòng `pA → 1` với giá `P_A`. |
| 2 · Thêm lại pA | POST `pA`, quantity `2`. | POST `200`. GET `200`, vẫn đúng một dòng `pA → 3` với giá `P_A`. Lượng tăng thêm là 2, đúng quantity gửi lần thứ hai. |
| 3 · Thêm pB | POST `pB`, quantity `1`. | POST `200`. GET `200`, đúng hai dòng với hai ID khác nhau, gồm `pA → 3` và `pB → 1`. Giá của hai dòng lần lượt là `P_A` và `P_B`. |

**Căn cứ:** FR-07 và P-037 cho gộp dòng, FR-06 cho quantity, CONVENTION P-037 cho giá và phản hồi HTTP.

## Chuỗi ST-02 · Cô lập giỏ giữa hai người dùng

Fixture riêng `U-A-02/U-B-02` và sản phẩm `pA`. Hai JWT được giữ tách biệt trong suốt chuỗi.

| Bước | Request | Phản hồi và trạng thái đọc được |
| --- | --- | --- |
| 0 · Hai baseline rỗng | GET bằng JWT-A, rồi GET bằng JWT-B. | Mỗi lượt trả `200 []`. |
| 1 · A thêm | POST `pA`, quantity `1`, bằng JWT-A. | POST `200`. GET bằng JWT-A trả một dòng `pA → 1` tại giá catalog. |
| 2 · B đọc | GET bằng JWT-B. | `200 []`. B vẫn có giỏ rỗng. |
| 3 · A đọc lại | GET bằng JWT-A. | `200`, đúng trạng thái của A sau bước 1. |

**Căn cứ:** Phạm vi giỏ theo tài khoản được quan sát bằng hai JWT hợp lệ. Fixture rỗng và trạng thái nhận diện riêng theo P-037.

## Chuỗi ST-03 và ST-04 · Request thiếu Authorization

Mỗi chuỗi có một cặp người dùng mới. Sau baseline rỗng, dùng JWT của A để thêm một dòng `pA → 1`, rồi đọc GET có xác thực và ghi snapshot. B vẫn rỗng. Bước thiếu xác thực gửi request không có header `Authorization`.

| Chuỗi và fixture | Request kiểm ở trạng thái đã chuẩn bị | Phản hồi và trạng thái đọc được |
| --- | --- | --- |
| ST-03 · `U-A-03/U-B-03` | GET giỏ không có JWT. | `401` hoặc `403`, body không chứa item hoặc dữ liệu giỏ. GET đối chứng bằng JWT-A vẫn trả `200` và đúng snapshot. |
| ST-04 · `U-A-04/U-B-04` | POST hợp lệ về dữ liệu với `pA`, quantity `2`, không có JWT. | `401` hoặc `403`, body không chứa dữ liệu giỏ. GET lại bằng JWT-A vẫn có `pA → 1` với giá cũ và GET bằng JWT-B vẫn trả `200 []`. |

**Căn cứ:** SEC-02 và ghi chú Bearer của spec xác lập yêu cầu xác thực. CONVENTION P-037 chốt nhóm mã từ chối, dữ liệu phản hồi và cách kiểm qua HTTP.
