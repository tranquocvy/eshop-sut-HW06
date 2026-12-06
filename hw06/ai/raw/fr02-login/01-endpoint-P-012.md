# FR-02 · Stage 1 — Model endpoint

**Nguồn `P-012`.** Model dựa trên [API specification](../../../inputs/fr02-login/api-spec.md) và [FR/SEC](../../../inputs/fr02-login/fr-sec.md), trích từ commit `85af3ba`. Base URL là `http://localhost:3000`.

## Auth, request và phản hồi

| Endpoint | Vai trò | Auth | Request | Phản hồi spec đã nêu |
| --- | --- | --- | --- | --- |
| `POST /api/login` | API chính | Dùng email và mật khẩu để lấy JWT. Spec không nêu Bearer đầu vào. | Body JSON có `email` và `password`, đều là chuỗi theo ví dụ. FR-02 yêu cầu người dùng nhập cả hai. | `200 OK`, trả JWT dạng chuỗi ở `token` và thông tin `user`. |
| `POST /api/register` | Tạo tài khoản thử | Đăng ký trước khi đăng nhập theo FR-01. Spec không nêu Bearer đầu vào. | Body JSON có `name`, `email`, `password`. FR-01 quy định thông tin hợp lệ để tạo fixture. Trường xác nhận mật khẩu thuộc FR giao diện và chưa xuất hiện trong body mẫu. | `200 OK`, ví dụ `{"message":"User registered successfully","id":1}`. |
| `GET /api/users/me` | Dùng JWT vừa nhận để yêu cầu thông tin tài khoản | Header `Authorization: Bearer <token>`, phù hợp SEC-02. | Spec liệt kê đường dẫn cố định và header Bearer. | Spec chưa nêu mã HTTP, trường dữ liệu hay ví dụ response. |

Spec chưa nêu query hoặc path parameter cho ba endpoint này. Giới hạn mật khẩu mạnh của FR-01 áp dụng khi đăng ký fixture. FR-02 nêu validate email bằng HTML5 ở giao diện. Hai nguồn chưa mô tả cách API login phản hồi khi một trường thiếu, sai kiểu hoặc sai định dạng.

## Khoảng trống hợp đồng

| Điểm | Căn cứ hiện có | Chưa xác định |
| --- | --- | --- |
| Mã HTTP lỗi login | Spec nêu mã thành công `200`. FR-02 nêu khóa 30 giây khi sai từ 3 lần liên tiếp. | Mã cho sai thông tin, body không hợp lệ và tài khoản đang khóa. |
| Thông báo lỗi login | FR-02 yêu cầu thông báo phù hợp và không để lộ chi tiết nguyên nhân. | Trường nào chứa thông báo, cấu trúc body lỗi, nội dung cụ thể và quy tắc so sánh thông báo giữa các tình huống. |
| Dữ liệu `user` khi login thành công | Spec nêu có thông tin `user`. | Kiểu chính thức và các trường con bắt buộc như `id`, `email` hoặc `role`. Spec cũng chưa nêu header Content-Type của phản hồi login. |
| Phản hồi API phụ | Register có ví dụ thành công. Users/me có yêu cầu Bearer. | Mã và body lỗi của register, toàn bộ mã và cấu trúc phản hồi của users/me. |

## OpenAPI fragment

`application/json` ở phản hồi login 200 là cách biểu diễn nháp của hai thuộc tính được mô tả. Các mục `default` đánh dấu phần spec chưa nêu, chưa dùng làm expected.

```yaml
openapi: 3.0.3
info:
  title: EShop HW06 - FR-02 endpoint model
  version: '0.1.0'
servers:
  - url: http://localhost:3000
paths:
  /api/login:
    post:
      summary: Đăng nhập
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password]
              properties:
                email: { type: string }
                password: { type: string, writeOnly: true }
      responses:
        '200':
          description: Trả JWT token và thông tin user.
          x-unconfirmed:
            - Kiểu và trường con của user
            - Header Content-Type
          content:
            application/json:
              schema:
                type: object
                required: [token, user]
                properties:
                  token: { type: string, description: JWT }
                  user: { description: Thông tin user chưa có schema chi tiết. }
        default:
          description: Spec chưa nêu mã lỗi, cấu trúc body hay thông báo.
  /api/register:
    post:
      summary: Tạo tài khoản thử
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name, email, password]
              properties:
                name: { type: string }
                email: { type: string, format: email }
                password: { type: string, minLength: 8, writeOnly: true }
      responses:
        '200':
          description: Phản hồi thành công theo ví dụ spec.
          content:
            application/json:
              example:
                message: User registered successfully
                id: 1
        default:
          description: Spec chưa nêu mã và body lỗi.
  /api/users/me:
    get:
      summary: Yêu cầu thông tin tài khoản bằng JWT
      security:
        - bearerAuth: []
      responses:
        default:
          description: Spec chưa nêu mã HTTP hay cấu trúc phản hồi.
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

## Câu hỏi cần chốt

1. **Mã lỗi login.** Giữ từng mã cụ thể là chưa xác định và ghi nhận khi chạy, hay Vỹ muốn chốt một quy ước riêng cho sai thông tin, body không hợp lệ và tài khoản đang khóa?
2. **Schema thành công.** Chốt `user` là object ở mức tối thiểu và để mở trường con, hay Vỹ có nguồn để yêu cầu các trường cụ thể? Có chốt thêm `application/json` cho phản hồi 200 không?
3. **Thông báo lỗi.** Dùng tiêu chí FR-02 về việc không lộ chi tiết nguyên nhân. Vỹ muốn để mở tên trường và nội dung, hay chốt thêm một quy ước cụ thể cho body lỗi?
