# FR-14 · Stage 5 — Schema response

**Nguồn P-049 đến P-051.** [Model](../../../inputs/fr14-categories/01-endpoint-approved.md) · [SEC](04-security-P-051.md)

## Hợp đồng đã chốt và phần để mở

| Bước | HTTP | Assertions và schema |
| --- | --- | --- |
| POST tạo thành công | `200` | Object bắt buộc `message` bằng `Category created` và `id` là số nguyên dương. GET kiểm danh mục theo ID capture và name. Dùng schema `category-create-200`. |
| POST name lỗi | `400` hoặc `200` | Cả hai nhánh phải giữ danh sách. Đặc tả không nêu shape lỗi. Không áp schema tạo thành công cho `200` không tạo. |
| POST thiếu/sai JWT hoặc User JWT | `401` / `403` theo từng lớp | Xác minh không tạo bằng GET. Không giả định field hay câu chữ lỗi. |
| POST body JSON sai cú pháp | `400` | Danh sách không đổi. Không yêu cầu JSON lỗi nếu parser trả định dạng khác. |
| POST Content-Type sai | `400/415` | Danh sách không đổi. Body lỗi chưa chốt. |
| GET danh mục | `200` | Mảng trực tiếp, từng item có số nguyên dương `id` và chuỗi `name`. Mảng rỗng hợp lệ. Trường bổ sung được phép. Dùng schema `category-list-200`. |
| DELETE Admin | `200/204` | Dùng GET sau để kiểm biến mất của ID. Shape body bất kỳ hoặc rỗng. |
| Login làm fixture | `200` | Có token không rỗng và object user với role khớp fixture. Không dùng các field ngoài role làm oracle FR-14. |

Field dư của POST `id` được kiểm bằng ID trả về khác ID client/seed đã capture. Với `description`, tìm đúng dòng mới theo ID và kiểm giá trị đánh dấu client không xuất hiện. Schema chung của GET vẫn mở với các field metadata của server.

## JSON Schema Draft-07

```json
{
  "category-create-200": {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "required": ["message", "id"],
    "properties": {
      "message": { "type": "string", "const": "Category created" },
      "id": { "type": "integer", "minimum": 1 }
    },
    "additionalProperties": true
  },
  "category-list-200": {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "array",
    "items": {
      "type": "object",
      "required": ["id", "name"],
      "properties": {
        "id": { "type": "integer", "minimum": 1 },
        "name": { "type": "string" }
      },
      "additionalProperties": true
    }
  },
  "category-login-admin-200": {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "required": ["token", "user"],
    "properties": {
      "token": { "type": "string", "minLength": 1 },
      "user": {
        "type": "object",
        "required": ["role"],
        "properties": { "role": { "const": "admin" } }
      }
    }
  },
  "category-login-user-200": {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "required": ["token", "user"],
    "properties": {
      "token": { "type": "string", "minLength": 1 },
      "user": {
        "type": "object",
        "required": ["role"],
        "properties": { "role": { "const": "user" } }
      }
    }
  }
}
```

## Điểm cần chốt ở gate 3

Duyệt bốn schema trên và phạm vi hai probe literal trơ. Ca JWT sai cấu trúc và sai chữ ký phân biệt theo fixture. Ca User chỉ dùng JWT xác nhận có role User. Phản hồi lỗi chỉ kiểm mã và danh sách không thay đổi.
