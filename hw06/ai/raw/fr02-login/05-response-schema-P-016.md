# FR-02 · Stage 5 — Schema phản hồi

Nguồn `P-016`. Căn cứ là [API spec từ commit 85af3ba](../../../inputs/fr02-login/api-spec.md), [model đã duyệt](../../../inputs/fr02-login/01-endpoint-approved.md), [trạng thái đã duyệt](../../../inputs/fr02-login/03-state-approved.md) và [ánh xạ SEC đã duyệt](../../../inputs/fr02-login/04-security-approved.md). Bốn khối dưới đây là các JSON Schema Draft-07 riêng, dự kiến gắn với `schemaRef` khi ghép case.

## Trường đã có căn cứ và phần để mở

| Phản hồi | Trường và điều kiện kiểm | Phần để mở | Nguồn |
| --- | --- | --- | --- |
| Login 200 | Media type `application/json`. Có `token` chuỗi dạng JWT ba đoạn và `user` object có `id`, `email`. Cấm `user.password` kể cả khi giá trị là `null`. | Kiểu của `user.id`, `user.email` và các trường ngoài các ràng buộc đã chốt. Riêng case BODY-08 kiểm thêm giá trị `user.role` theo oracle của case. | SPEC §1.2, P-013/P-016 và SEC-01 qua HTTP. |
| Login lỗi | Dùng mã hoặc lớp mã theo oracle của từng case. Nếu có body JSON, mức schema tối thiểu là vắng thuộc tính `token` ở cấp phản hồi. | Có thể chưa biết media type, kiểu body, trường chứa thông báo và văn bản lỗi. Với cặp email không tồn tại/sai mật khẩu, đối chiếu giá trị thông báo quan sát được theo FR-02. | FR-02 và CONVENTION P-013/P-014/P-015. |
| Register 200 | Body mẫu có `message` chuỗi và `id` số nguyên. Đây là schema fixture dựa trên ví dụ. | Các trường khác, câu chữ cố định của `message` và header Content-Type chưa được quy định. | Ví dụ API spec §1.1 và P-016. |
| Users/me 200 | Hồ sơ có `id`, `email` khớp với `user` của response login. Cấm `password` ở object hồ sơ. | Kiểu chi tiết và các trường khác còn mở. Spec §2.1 chưa mô tả lớp bọc. Đề xuất nhận hồ sơ trực tiếp hoặc dưới `user`. | SPEC §2.1 về Bearer. CONVENTION P-015/P-016 cho oracle phản hồi. |
| Users/me với JWT không hợp lệ | Chấp nhận 401 hoặc 403, body vắng hồ sơ, không có trường `email` hoặc `id`. | Media type, kiểu body và nội dung thông báo từ chối. JWT hết hạn nằm ngoài bộ chấm. | SEC-02 và CONVENTION P-016. |

## JSON Schema Draft-07

### login-200

Pattern kiểm hình dạng JWT với ba đoạn Base64URL không rỗng. Việc JWT có được chấp nhận hay không được kiểm bằng request đã duyệt tới `GET /api/users/me`.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": [
    "token",
    "user"
  ],
  "properties": {
    "token": {
      "type": "string",
      "pattern": "^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$"
    },
    "user": {
      "type": "object",
      "required": [
        "id",
        "email"
      ],
      "not": {
        "required": [
          "password"
        ]
      },
      "additionalProperties": true
    }
  },
  "additionalProperties": true
}
```

### login-error-json

Áp dụng khi body lỗi parse được thành JSON. Schema cấm thuộc tính `token` ở cấp phản hồi, gồm cả trường hợp giá trị `null`. Nếu body rỗng hoặc không phải JSON, ghi lại kiểu phản hồi quan sát được và áp dụng kiểm tra HTTP của case. Spec chưa đặt yêu cầu mọi lỗi phải trả JSON.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "not": {
    "type": "object",
    "required": [
      "token"
    ]
  }
}
```

### register-200

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": [
    "message",
    "id"
  ],
  "properties": {
    "message": {
      "type": "string"
    },
    "id": {
      "type": "integer"
    }
  },
  "additionalProperties": true
}
```

### users-me-200

Đề xuất `anyOf` cho hai dạng hồ sơ thường gặp khi spec chưa mô tả lớp bọc. Khi thực thi, lấy `id` và `email` từ object hồ sơ rồi so với hai giá trị trong `user` của response login cùng fixture. So trực tiếp giá trị, không ép kiểu. Phép đối chiếu giữa hai response là assertion riêng. Nếu cả hai vị trí cùng có hồ sơ, đề xuất đối chiếu cả hai để tránh bỏ qua kết quả mâu thuẫn.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "not": {
    "required": [
      "password"
    ]
  },
  "properties": {
    "user": {
      "if": {
        "type": "object"
      },
      "then": {
        "not": {
          "required": [
            "password"
          ]
        }
      }
    }
  },
  "anyOf": [
    {
      "required": [
        "id",
        "email"
      ]
    },
    {
      "required": [
        "user"
      ],
      "properties": {
        "user": {
          "type": "object",
          "required": [
            "id",
            "email"
          ]
        }
      }
    }
  ],
  "additionalProperties": true
}
```

## Điểm cần Vỹ duyệt

1. Với `users-me-200`, duyệt hai dạng hồ sơ trực tiếp hoặc dưới `user`, hay muốn chốt một đường dẫn cụ thể?
2. Với ca `users/me` thiếu Bearer, mở rộng quy ước 401/403 đã chốt cho JWT không hợp lệ, hay giữ oracle từ chối và vắng hồ sơ?
