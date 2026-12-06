# FR-02 · Stage 1 — Model endpoint đã duyệt

**Duyệt ở `P-013`.** Bản [stage 1 thô](../../ai/raw/fr02-login/01-endpoint-P-012.md) từ `P-012` vẫn lưu để đối chiếu. Căn cứ là [API specification](api-spec.md) và [FR/SEC](fr-sec.md), trích từ commit `85af3ba`. Base URL là `http://localhost:3000`.

## Auth, request và phản hồi

| Endpoint | Vai trò | Auth | Request | Phản hồi spec đã nêu |
| --- | --- | --- | --- | --- |
| `POST /api/login` | API chính | Dùng email và mật khẩu để lấy JWT. Spec không nêu Bearer đầu vào. | Body JSON có `email` và `password`, đều là chuỗi theo ví dụ. FR-02 yêu cầu người dùng nhập cả hai. | `200 OK`, trả JWT dạng chuỗi ở `token` và thông tin `user`. |
| `POST /api/register` | Tạo tài khoản thử | Đăng ký trước khi đăng nhập theo FR-01. Spec không nêu Bearer đầu vào. | Body JSON có `name`, `email`, `password`. FR-01 quy định thông tin hợp lệ để tạo fixture. Trường xác nhận mật khẩu thuộc FR giao diện và chưa xuất hiện trong body mẫu. | `200 OK`, ví dụ `{"message":"User registered successfully","id":1}`. |
| `GET /api/users/me` | Dùng JWT vừa nhận để yêu cầu thông tin tài khoản | Header `Authorization: Bearer <token>`, phù hợp SEC-02. | Spec liệt kê đường dẫn cố định và header Bearer. | Spec chưa nêu mã HTTP, trường dữ liệu hay ví dụ response. |

Spec chưa nêu query hoặc path parameter cho ba endpoint này. Giới hạn mật khẩu mạnh của FR-01 áp dụng khi đăng ký fixture. FR-02 nêu validate email bằng HTML5 ở giao diện. Hai nguồn chưa mô tả cách API login phản hồi khi một trường thiếu, sai kiểu hoặc sai định dạng.

## Oracle đã duyệt ở P-013

| Tình huống | Expected | Nguồn |
| --- | --- | --- |
| Đăng nhập thành công | HTTP 200. Media type `application/json`. Có `token` là chuỗi dạng JWT gồm ba đoạn và `user` là object có `id`, `email`. Cho phép các trường khác, ngoại trừ `password`. | SPEC §1.2 cho 200 và hai trường trả về. CONVENTION P-013 cho media type và cấu trúc chi tiết. Kiểm tra vắng `user.password` dựa trên SEC-01 và quyết định P-003/P-013. |
| Email hợp lệ nhưng không tồn tại, hoặc sai mật khẩu | HTTP 401. Hai tình huống phải trả cùng mã và cùng thông báo. So sánh giá trị thông báo giữa hai phản hồi. | CONVENTION P-013 cho 401. FR-02 và P-013 cho hành vi không tiết lộ nguyên nhân. |
| Body thiếu `email` hoặc `password`, sai kiểu, hoặc email sai định dạng | HTTP 400. | CONVENTION P-013. |
| Tài khoản đang khóa | HTTP 4xx. | FR-02 cho hành vi tạm khóa. P-013 chốt chỉ kiểm lớp 4xx. |
| Mọi phản hồi lỗi login | Không có trường `token`, kể cả dưới dạng `null`. | CONVENTION P-013. |

Spec còn để mở tên trường và cấu trúc thông báo lỗi, kiểu của `user.id`, kiểu của `user.email` và phản hồi của `GET /api/users/me`. Kiểm `user.password` qua HTTP giúp phát hiện lộ mật khẩu trong response. Cách lưu mật khẩu nằm ngoài quan sát này.

## OpenAPI fragment

Oracle theo tình huống nằm trong `x-hw06-oracles`. Với tài khoản khóa, chỉ kiểm lớp 4xx ngay cả khi mã cụ thể là 400 hoặc 401.

`{3}yaml
openapi: 3.0.3
info:
  title: EShop HW06 - FR-02 endpoint model
  version: '1.0.0'
servers:
  - url: http://localhost:3000
paths:
  /api/login:
    post:
      summary: Đăng nhập
      security: []
      x-hw06-oracles:
        invalidCredentials: { status: 401, source: CONVENTION, prompt: P-013 }
        invalidBody: { status: 400, source: CONVENTION, prompt: P-013 }
        lockedAccount: { statusClass: '4XX', source: FR-02, prompt: P-013 }
        errorToken: { absent: true, source: CONVENTION, prompt: P-013 }
        equivalentErrors:
          scenarios: [unknown-email, wrong-password]
          sameStatusAndMessage: true
          source: FR-02
          prompt: P-013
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
          description: Schema phản hồi đã được duyệt ở P-013.
          content:
            application/json:
              schema:
                type: object
                required: [token, user]
                properties:
                  token:
                    type: string
                    pattern: '^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$'
                  user:
                    type: object
                    required: [id, email]
                    properties:
                      id: { description: P-013 yêu cầu hiện diện, chưa chốt kiểu. }
                      email: { description: P-013 yêu cầu hiện diện, chưa chốt kiểu. }
                    additionalProperties: true
                    not:
                      required: [password]
        '400':
          description: Body thiếu trường, sai kiểu hoặc email sai định dạng. Quy ước P-013.
        '401':
          description: Thông tin đăng nhập sai. Quy ước P-013.
        '4XX':
          description: Tài khoản khóa chỉ yêu cầu 4xx. Khi trùng 400 hoặc 401, áp dụng oracle theo tình huống.
        default:
          description: Các phản hồi còn lại chưa được chốt.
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
`{3}
