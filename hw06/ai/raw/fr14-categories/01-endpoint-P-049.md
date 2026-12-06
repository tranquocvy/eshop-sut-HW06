# FR-14 · Stage 1 — Model endpoint

**Nguồn P-049 · API ID fr14-categories.** Model black-box dựa trên bản trích tại commit 85af3ba và oracle sinh viên chốt. Base URL theo spec là `http://localhost:3000`. [API specification](../../../inputs/fr14-categories/api-spec.md) · [FR và SEC](../../../inputs/fr14-categories/fr-sec.md)

## Endpoint và xác thực

| Endpoint | Vai trò | Request và auth | Expected và căn cứ |
| --- | --- | --- | --- |
| `POST /api/categories` | Thêm danh mục. | JSON có `name` theo SPEC dòng 104. Bearer JWT hợp lệ và role Admin theo FR-12, SEC-02 và SEC-03. | Admin tạo hợp lệ → `200`, `message = "Category created"`, có `id` và GET thấy danh mục mới theo P-049. Thiếu token → `401`. Token sai hoặc hỏng → `403`. JWT hợp lệ với role User → `403` và không phát sinh danh mục. Các mã cụ thể lấy từ CONVENTION P-049. |
| `GET /api/categories` | Đọc baseline, tìm danh mục vừa tạo và xác nhận trạng thái sau từ chối hoặc xóa. | SPEC dòng 102–103 ghi đường dẫn. FR-12 quy định nhóm thao tác làm thay đổi dữ liệu. Mô hình không áp yêu cầu Bearer lên GET. | Đề xuất `200` với mảng trực tiếp. Mỗi phần tử có `id` và `name`. Hợp đồng response của GET chưa nêu trong spec. |
| `DELETE /api/categories/:id` | Dọn đúng danh mục do ca test tạo và kiểm vòng đời. | `id` ở đường dẫn theo SPEC dòng 106. Bearer Admin theo FR-12/SEC-02/SEC-03. | Đề xuất chấp nhận `200` hoặc `204`. GET sau DELETE phải vắng ID đã tạo. Spec chưa nêu mã hoặc response body của DELETE. |
| `POST /api/login` | Lấy token Admin và token của tài khoản User seed `test@eshop.com`. | JSON `email`, `password` theo SPEC dòng 23–32. Lấy giá trị từ environment của bộ bài. | `200` có `token` và `user` theo SPEC. Kiểm role fixture tương ứng trước ca RBAC. Các field khác của user nằm ngoài oracle FR-14. |

## Trường đầu vào và bất biến

| Chủ đề | Expected |
| --- | --- |
| `name` | Chuỗi trong ví dụ SPEC. FR-14 nói tên bắt buộc và không rỗng. Thiếu key, chuỗi rỗng, chuỗi chỉ khoảng trắng phải trả `400` hoặc không thêm danh mục theo P-049. Dùng GET trước và sau POST để đối chiếu danh sách danh mục. |
| `null`, sai kiểu | Đề xuất áp dụng cùng bất biến không thêm dòng. Spec chưa định nghĩa ép kiểu hoặc mã lỗi cho các miền này. |
| Tên hợp lệ theo quy ước | Tên một ký tự, trùng seed, hơn 255 ký tự, Unicode và ký tự đặc biệt đều có nhánh thành công `200`. GET tìm theo ID trả về và tên tương ứng. Tên trùng seed có thêm một dòng mới, đồng thời giữ nguyên dòng seed. Không coi 255 là giới hạn đặc tả. |
| Trường dư | Khi body chứa `id` hoặc `description`, POST vẫn `200`. ID được hệ thống cấp, độc lập với giá trị gửi, và trường dư không được lưu vào danh mục mới theo P-049. |
| Probe dữ liệu literal | Admin POST `200` với markup HTML không thực thi và văn bản có dấu nháy/từ khóa SQL dùng làm dữ liệu trơ. GET thấy tên đúng nguyên văn và vẫn thấy các dòng baseline. Kết quả chỉ ghi nhận dữ liệu HTTP và sự hiện diện của danh mục. SEC-04 về hiển thị thuộc UI. SEC-05 về cách xây dựng truy vấn cần bằng chứng khác. |
| `Content-Type` sai | Đề xuất `400` hoặc `415` và danh sách giữ nguyên. Spec không quy định mã hoặc media type lỗi. |

Khóa nhận diện dòng mới là `id` từ POST, không dùng tên làm khóa xóa vì có ca trùng seed. Nếu một thao tác dự kiến bị từ chối lại sinh dòng, lưu bằng chứng trước khi dọn. Chỉ dùng Admin DELETE cho ID xác minh là mới so với danh sách trước POST.

## OpenAPI fragment

Fragment ghi mã đã chốt ở POST và thể hiện riêng các đề xuất chưa có trong SPEC cho GET và DELETE. Nhánh `200` thành công khi tạo có schema bên dưới. Nếu name không hợp lệ, nhánh không tạo được xác minh bằng GET, không dùng schema tạo thành công cho tình huống đó.

```yaml
openapi: 3.0.3
info:
  title: EShop HW06 FR-14
  version: 0.1.0
servers:
  - url: http://localhost:3000
paths:
  /api/categories:
    post:
      summary: Thêm danh mục bằng tài khoản Admin
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [name]
              properties:
                name:
                  type: string
                  minLength: 1
                  pattern: '\S'
              additionalProperties: true
      responses:
        '200':
          description: Tạo thành công theo P-049
          content:
            application/json:
              schema:
                type: object
                required: [message, id]
                properties:
                  message:
                    type: string
                    enum: [Category created]
                  id:
                    type: integer
                    minimum: 1
        '400':
          description: Từ chối name không hợp lệ theo oracle P-049
        '401':
          description: Thiếu Bearer theo P-049
        '403':
          description: JWT không hợp lệ hoặc tài khoản thiếu role Admin theo P-049
    get:
      summary: Đọc danh mục để đối chiếu trạng thái
      responses:
        '200':
          description: Shape mảng trực tiếp đề xuất cho oracle
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  required: [id, name]
                  properties:
                    id:
                      type: integer
                      minimum: 1
                    name:
                      type: string
  /api/categories/{id}:
    delete:
      summary: Xóa danh mục vừa được ca test tạo
      security:
        - bearerAuth: []
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
            minimum: 1
      responses:
        '200':
          description: Một mã thành công đề xuất
        '204':
          description: Một mã thành công đề xuất
  /api/login:
    post:
      summary: Lấy JWT cho fixture Admin hoặc User
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password]
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
      responses:
        '200':
          description: Đăng nhập thành công theo SPEC
          content:
            application/json:
              schema:
                type: object
                required: [token, user]
                properties:
                  token:
                    type: string
                  user:
                    type: object
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

## Điểm cần chốt ở gate 1

1. Chốt schema GET đề xuất là mảng trực tiếp có `id` nguyên dương và `name` chuỗi. Chốt DELETE Admin chấp nhận `200/204` khi GET kiểm được dòng đã biến mất.
2. Chốt ca name thiếu, rỗng, chỉ khoảng trắng và các lớp `null`/sai kiểu chấp nhận `400` hoặc `200` với điều kiện GET xác nhận không phát sinh danh mục. Chốt `400/415` và không thay đổi dữ liệu với Content-Type sai.
3. Dùng hai nhóm dữ liệu trơ cho probe. Các ca phải đọc lại được literal, giữ nguyên danh mục seed và chỉ dọn ID mới đã xác minh.
