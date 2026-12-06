# API specification · FR-07 · Giỏ hàng

Trích nguyên văn từ đặc tả SUT tại commit `85af3ba`.

## Base URL

Nguồn [api_specification.md, dòng 5 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L5).

> **Base URL:** `http://localhost:3000`

## Xác thực của nhóm API giỏ hàng

Nguồn [api_specification.md, dòng 112 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L112).

*Yêu cầu Header: `Authorization: Bearer <token>`*

## API chính

Nguồn [api_specification.md, dòng 117–127 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L117-L127).

### 4.2 Thêm vào giỏ hàng
- **Endpoint:** `POST /api/cart`
- **Body (JSON):** 
  ```json
  {
    "id": 1,
    "name": "Sản phẩm A",
    "price": 100000,
    "quantity": 2
  }
  ```

## API phụ · Lấy giỏ hàng

Nguồn [api_specification.md, dòng 114–115 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L114-L115).

### 4.1 Lấy giỏ hàng
- **Endpoint:** `GET /api/cart`

## API phụ · Xem chi tiết sản phẩm

Nguồn [api_specification.md, dòng 84–85 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L84-L85).

### 3.2 Xem chi tiết một sản phẩm
- **Endpoint:** `GET /api/products/:id`

## API phụ · Đăng nhập

Nguồn [api_specification.md, dòng 23–32 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L23-L32).

### 1.2 Đăng nhập
- **Endpoint:** `POST /api/login`
- **Body (JSON):**
  ```json
  {
    "email": "test@domain.com",
    "password": "Password123!"
  }
  ```
- **Phản hồi thành công (200 OK):** Trả về chuỗi JWT `token` và thông tin `user`.
