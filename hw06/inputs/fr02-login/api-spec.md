# API specification · FR-02 · Đăng nhập

Trích nguyên văn từ đặc tả SUT tại commit `85af3ba`.

## Base URL

Nguồn [api_specification.md, dòng 5 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L5).

> **Base URL:** `http://localhost:3000`

## API chính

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

## API phụ · Đăng ký tài khoản

Nguồn [api_specification.md, dòng 11–21 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L11-L21).

### 1.1 Đăng ký tài khoản
- **Endpoint:** `POST /api/register`
- **Body (JSON):**
  ```json
  {
    "name": "Nguyen Van A",
    "email": "test@domain.com",
    "password": "Password123!"
  }
  ```
- **Phản hồi thành công (200 OK):** `{"message": "User registered successfully", "id": 1}`

## API phụ · Lấy thông tin cá nhân

Nguồn [api_specification.md, dòng 59–62 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L59-L62).

*Lưu ý: Các API dưới đây yêu cầu truyền Token ở Header: `Authorization: Bearer <token>`*

### 2.1 Lấy thông tin cá nhân
- **Endpoint:** `GET /api/users/me`
