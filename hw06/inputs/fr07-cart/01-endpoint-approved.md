# FR-07 · Stage 1 — Model endpoint đã duyệt

**API ID `fr07-cart` · Duyệt tại `P-037`.** Base URL theo spec là `http://localhost:3000`. [Raw stage 1 · P-036](../../ai/raw/fr07-cart/01-endpoint-P-036.md) · [API specification](api-spec.md) · [FR và SEC](fr-sec.md)

## Oracle đã chốt

| Chủ đề | Quyết định | Nguồn oracle |
| --- | --- | --- |
| POST thành công | `POST /api/cart` trả HTTP `200` và phản hồi status/message. Xác minh thay đổi của giỏ bằng GET sau POST. Kiểu, tên trường wire và câu chữ thông báo sẽ chốt ở stage schema. | CONVENTION · P-037. |
| GET thành công | `GET /api/cart` trả HTTP `200` và mảng item trực tiếp. Giỏ rỗng trả `[]`. Tên và kiểu cụ thể của từng trường item sẽ chốt ở stage schema. | CONVENTION · P-037. |
| Thiếu JWT hoặc JWT sai | POST và GET giỏ trả `401` hoặc `403`. Response không chứa dữ liệu giỏ. | SPEC §4 · SEC-02 về JWT hợp lệ. CONVENTION P-037 về mã và dữ liệu phản hồi. |
| Body sai, ID không tồn tại | Phân xử lý theo từng lớp ở stage 2. Chưa cố định một mã HTTP cho toàn bộ lớp lỗi. | CONVENTION · P-037. |
| Nguồn giá | Giá của đúng sản phẩm trong `GET /api/products/:id` là giá chuẩn. Khi giá trong POST khác catalog, API có thể từ chối hoặc thêm bằng giá catalog. GET giỏ dùng để xác nhận không ghi nhận giá client lệch. Nguồn tên hiển thị còn mở. | CONVENTION · P-037. |
| Thêm trùng `id` | Giữ một dòng cho cùng sản phẩm. Quantity sau lần thêm tiếp theo bằng quantity trước cộng quantity của request mới. | FR-07 · P-037. |
| Miền quantity | Giá trị gửi qua HTTP là số nguyên dương và nhỏ nhất là `1`. Giới hạn trên chưa nêu. | FR-06 áp dụng cho HTTP theo P-037. |
| Fixture | Đăng ký mới hai tài khoản User A/B có email riêng. Đăng nhập riêng để giữ JWT của từng người. Kiểm giỏ của cả hai là `200 []` trước khi tạo trạng thái. | P-037 · [SPEC đăng ký](../fr02-login/api-spec.md#api-phụ--đăng-ký-tài-khoản). |

## Endpoint và tham số

| Endpoint | Request và auth | Vai trò |
| --- | --- | --- |
| `POST /api/cart` | Bearer JWT. Body JSON mẫu gồm `id` số nguyên, `name` chuỗi, `price` số, `quantity` số nguyên. | Thêm dòng hoặc cập nhật quantity của dòng cùng `id`. |
| `GET /api/cart` | Bearer JWT. Đường dẫn cố định. | Đọc baseline và phản hồi sau thao tác theo tài khoản. |
| `GET /api/products/:id` | `id` trong đường dẫn. Bản trích chưa nêu điều kiện auth và schema. | Lấy giá chuẩn của sản phẩm bằng đúng `id`. |
| `POST /api/login` | JSON `email`, `password`. Spec nêu `200` trả `token` và thông tin `user`. | Cấp hai JWT theo hai tài khoản thử. |
| `POST /api/register` | JSON mẫu có `name`, `email`, `password`. Spec đăng ký có ví dụ thành công `200`. | Chỉ dùng để tạo tài khoản fixture mới được duyệt tại P-037. |

Spec có ví dụ kiểu cho các trường cart. Mức bắt buộc của `id`, `name`, `price`, quy tắc nhận kiểu khác, trường dư, nguồn tên và biểu diễn dữ liệu lỗi còn mở. FR-08 là nguồn yêu cầu về tổng tiền thanh toán. Stage này dùng giá catalog để kiểm tính toàn vẹn của đơn giá trong giỏ, còn tên trường tổng tiền của API cart chưa chốt.

## OpenAPI fragment cập nhật

```yaml
openapi: 3.0.3
info:
  title: EShop HW06 - FR-07 cart endpoint model
  version: '0.1.0'
servers:
  - url: http://localhost:3000
paths:
  /api/cart:
    post:
      summary: Thêm sản phẩm vào giỏ hàng
      security:
        - bearerAuth: []
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                id:
                  type: integer
                name:
                  type: string
                price:
                  type: number
                quantity:
                  type: integer
                  minimum: 1
            example:
              id: 1
              name: Sản phẩm A
              price: 100000
              quantity: 2
      responses:
        '200':
          description: Status/message xác nhận thêm thành công. Việc lưu giỏ được đối chiếu bằng GET.
        '401':
          description: Một mã được chấp nhận khi JWT thiếu hoặc không hợp lệ. Body không chứa dữ liệu giỏ.
        '403':
          description: Một mã được chấp nhận khi JWT thiếu hoặc không hợp lệ. Body không chứa dữ liệu giỏ.
        default:
          description: Các mã từ chối cho body sai hoặc ID không tồn tại chờ phân lớp ở stage 2.
    get:
      summary: Đọc giỏ hàng theo JWT
      security:
        - bearerAuth: []
      responses:
        '200':
          description: Mảng item trực tiếp. Giỏ rỗng là mảng rỗng.
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
        '401':
          description: Một mã được chấp nhận khi JWT thiếu hoặc không hợp lệ. Body không chứa dữ liệu giỏ.
        '403':
          description: Một mã được chấp nhận khi JWT thiếu hoặc không hợp lệ. Body không chứa dữ liệu giỏ.
  /api/products/{id}:
    get:
      summary: Lấy dữ liệu catalog làm nguồn giá chuẩn
      parameters:
        - name: id
          in: path
          required: true
          schema: {}
      responses:
        default:
          description: Bản trích spec chưa nêu mã và schema. Xác minh được đơn giá rồi mới dùng làm oracle.
  /api/login:
    post:
      summary: Lấy JWT cho từng fixture
      security: []
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                password:
                  type: string
      responses:
        '200':
          description: Trả JWT dạng chuỗi ở token và thông tin user.
        default:
          description: Mã và body lỗi của endpoint setup nằm ngoài model giỏ hàng.
  /api/register:
    post:
      summary: Tạo tài khoản thử riêng
      security: []
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                name:
                  type: string
                email:
                  type: string
                password:
                  type: string
      responses:
        '200':
          description: Ví dụ spec trả message và id tạo thành công.
        default:
          description: Mã và body lỗi của endpoint setup nằm ngoài model giỏ hàng.
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```
