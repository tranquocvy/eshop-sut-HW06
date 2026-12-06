# FR-07 · Stage 1 — Model endpoint

**Nguồn `P-036` · API ID `fr07-cart`.** Base URL theo spec là `http://localhost:3000`. Model dựa trên bản trích tại commit `85af3ba`. [API specification](../../../inputs/fr07-cart/api-spec.md) · [FR và SEC](../../../inputs/fr07-cart/fr-sec.md)

## Auth, request và phản hồi

| Endpoint | Vai trò | Auth theo nguồn | Request | Phản hồi đã nêu |
| --- | --- | --- | --- | --- |
| `POST /api/cart` | API chính, thêm sản phẩm vào giỏ của tài khoản đang xác thực. | `Authorization: Bearer <token>` theo ghi chú nhóm giỏ hàng. SEC-02 yêu cầu JWT hợp lệ. | JSON mẫu gồm `id`, `name`, `price`, `quantity`. SPEC §4.2. | Chưa nêu mã thành công, mã lỗi, media type hay cấu trúc body. |
| `GET /api/cart` | Đọc giỏ trước và sau POST. Đọc riêng giỏ của User A và User B để kiểm phạm vi theo tài khoản. | Cùng yêu cầu Bearer và JWT hợp lệ. | Đường dẫn cố định. SPEC §4.1 chưa nêu tham số. | Chưa nêu mã HTTP, shape danh sách, các field của một dòng hay biểu diễn giỏ rỗng. |
| `GET /api/products/:id` | Đọc chi tiết sản phẩm để đối chiếu giá danh mục của cùng `id`. | Bản trích SPEC §3.2 chưa nêu yêu cầu Bearer cho endpoint này. | `id` là tham số đường dẫn. Kiểu và miền giá trị chưa nêu. | Chưa nêu mã HTTP hay schema. Cần chốt vị trí đọc giá từ phản hồi trước khi dùng làm oracle. |
| `POST /api/login` | Lấy hai JWT theo hai bộ thông tin đăng nhập riêng cho User A và User B. | Dùng thông tin tài khoản để lấy token. Spec chưa nêu Bearer đầu vào. | Body JSON mẫu có `email` và `password`. SPEC §1.2. | `200 OK` có JWT dạng chuỗi ở `token` và thông tin `user`. Media type, các trường con của `user` và phản hồi lỗi chưa nêu trong bản trích. |

Hai JWT được lưu riêng theo tài khoản. Phép đối chiếu dự kiến là đọc giỏ A và B làm baseline, thêm bằng JWT của A, rồi đọc lại bằng từng JWT. Dữ liệu so sánh là thay đổi so với baseline của chính mỗi tài khoản.

## Body của POST /api/cart

Ví dụ SPEC §4.2 cho thấy kiểu của từng giá trị. Spec chưa liệt kê trường bắt buộc, quy tắc nhận `null`, chuyển kiểu hay xử lý trường dư.

| Trường | Kiểu và giá trị từ ví dụ | Căn cứ và điều chưa nêu |
| --- | --- | --- |
| `id` | Số nguyên, ví dụ `1`. | Dùng để đối chiếu cùng sản phẩm qua `GET /api/products/:id`. Kiểu chấp nhận chính thức, xử lý ID không tồn tại và khóa nhận diện dòng giỏ chưa nêu. |
| `name` | Chuỗi, ví dụ `Sản phẩm A`. | Chưa rõ tên trong giỏ lấy từ body POST hay từ bản ghi danh mục, cũng như cách xử lý khi hai tên khác nhau. |
| `price` | Số, ví dụ `100000`. | Chưa rõ giá trong giỏ lấy từ body POST hay từ danh mục, cũng như cách xử lý giá lệch. FR-08 quy định backend tự tính lại tổng tiền **khi thanh toán** và từ chối giá trị `total_amount` do client gửi lên. Hợp đồng của `POST /api/cart` chưa quy định nguồn đơn giá hay field tổng tiền. |
| `quantity` | Số nguyên, ví dụ `2`. | FR-06 quy định ô nhập số lượng ở giao diện nhận số nguyên dương, tối thiểu 1. Cần chốt việc áp dụng cùng quy tắc cho API. Giới hạn trên, ép kiểu và mã từ chối chưa nêu. |

FR-07 yêu cầu thêm lại cùng sản phẩm phải tăng số lượng và vẫn giữ một dòng. Chưa nêu một dòng được ghép theo `id` ra sao ở HTTP, cách tính lượng tăng theo số lượng gửi, và cách xử lý khi lần thêm sau có `name` hoặc `price` khác.

## OpenAPI fragment

Schema request thể hiện kiểu rút ra từ ví dụ. Những phản hồi có `default` trong fragment là chỗ đánh dấu spec chưa nêu mã cụ thể. Các schema phản hồi giỏ và danh mục để mở cho đến khi chốt oracle.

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
        description: Body JSON theo ví dụ SPEC 4.2. Các quy tắc bắt buộc, kiểu và miền chờ chốt.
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
            example:
              id: 1
              name: Sản phẩm A
              price: 100000
              quantity: 2
      responses:
        default:
          description: Spec chưa nêu mã thành công, mã lỗi hay cấu trúc response.
    get:
      summary: Đọc giỏ hàng của tài khoản đang xác thực
      security:
        - bearerAuth: []
      responses:
        default:
          description: Spec chưa nêu mã HTTP hoặc schema cho giỏ rỗng và giỏ có sản phẩm.
  /api/products/{id}:
    get:
      summary: Đọc chi tiết sản phẩm để đối chiếu với danh mục
      description: Bản trích spec chưa nêu auth, mã HTTP hoặc tên trường giá.
      parameters:
        - name: id
          in: path
          required: true
          description: Định danh sản phẩm trong đường dẫn. Kiểu hợp đồng chưa được nêu.
          schema: {}
      responses:
        default:
          description: Spec chưa nêu status hoặc schema phản hồi chi tiết sản phẩm.
  /api/login:
    post:
      summary: Lấy JWT cho từng tài khoản thử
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
          description: Trả JWT dưới dạng chuỗi ở token và thông tin user. Spec chưa nêu media type phản hồi.
        default:
          description: Spec chưa nêu mã hay body lỗi đăng nhập.
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

## Câu hỏi chốt trước stage 2

1. **Mã HTTP.** Bạn muốn chốt mã cụ thể cho thành công của POST và GET giỏ, hay dùng `2xx` trước? Với lỗi, đề xuất dùng `401/403` khi JWT thiếu hoặc không hợp lệ, `400` khi body sai, và `404` hoặc lớp `4xx` nếu `id` không tồn tại. Các mã này cần được duyệt như CONVENTION.
2. **Dữ liệu danh mục.** Bạn muốn dùng giá và tên do danh mục trả về làm chuẩn cho giỏ không? Khi body POST gửi giá hoặc tên khác, oracle nên yêu cầu từ chối request hay cho phép thêm sản phẩm với dữ liệu chuẩn từ danh mục?
3. **Shape phản hồi.** Bạn muốn chốt GET giỏ trả mảng trực tiếp hay object bọc danh sách? POST thành công chỉ cần mã và xác minh bằng GET sau đó, hay phải trả dòng giỏ hoặc cả giỏ? Các field giá/tên để đối chiếu trong response sản phẩm cần được chốt cùng phần này.
4. **Gộp dòng và số lượng.** Đề xuất ghép theo cùng `id`, giữ một dòng và tính `quantity_sau = quantity_trước + quantity_gửi`. Bạn có chốt quy tắc này và áp dụng số nguyên dương tối thiểu 1 của FR-06 cho HTTP không? Khi gửi lại cùng `id` với tên hoặc giá khác, áp dụng quyết định nào ở mục 2?
5. **Hai fixture.** User A và User B sẽ dùng hai tài khoản thử nào, và bắt đầu với giỏ rỗng hoặc trạng thái đã ghi nhận? Model dùng hai lượt login độc lập để giữ JWT theo từng tài khoản.
