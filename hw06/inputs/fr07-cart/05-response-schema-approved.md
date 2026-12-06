# FR-07 · Stage 5 — JSON Schema phản hồi đã duyệt

Bản duyệt tại P-039. Hai schema dùng JSON Schema Draft-07. [Raw stage 5 · P-038](../../ai/raw/fr07-cart/05-response-schema-P-038.md) · [Model](01-endpoint-approved.md) · [Ánh xạ SEC](04-security-approved.md)

## Phạm vi schema

| Phản hồi thành công | Kiểm tra shape | Phần để mở |
| --- | --- | --- |
| `GET /api/cart → 200` | Mảng trực tiếp. Mỗi item là object có đủ `id` kiểu số, `name` kiểu chuỗi, `price` kiểu số và `quantity` kiểu số nguyên. Mảng rỗng hợp lệ. | Cho phép các trường bổ sung trên item. Thứ tự mảng, các trường hiển thị bổ sung và miền của số để mở ở mức schema. |
| `POST /api/cart → 200` | Object có trường `message`. Kiểm cập nhật giỏ bằng GET sau POST. | Kiểu và nội dung của `message` để mở vì quyết định P-038 chỉ yêu cầu trường có mặt. `status` và các trường response khác được phép xuất hiện. |

Schema kiểm shape của response `200`. Oracle giá catalog, cộng quantity, một dòng cho mỗi ID đang kiểm và cô lập tài khoản thuộc các assertion nghiệp vụ. Lỗi xác thực có oracle riêng `401/403` và body vắng dữ liệu giỏ theo stage 4.

## GET cart · Mảng item trực tiếp

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "FR-07 GET cart success",
  "type": "array",
  "items": {
    "type": "object",
    "required": ["id", "name", "price", "quantity"],
    "properties": {
      "id": { "type": "number" },
      "name": { "type": "string" },
      "price": { "type": "number" },
      "quantity": { "type": "integer" }
    },
    "additionalProperties": true
  }
}
```

## POST cart · Object xác nhận

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "FR-07 POST cart success",
  "type": "object",
  "required": ["message"],
  "properties": {
    "message": {}
  },
  "additionalProperties": true
}
```
