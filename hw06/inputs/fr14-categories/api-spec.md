# API specification · FR-14 · Quản lý danh mục

Trích nguyên văn từ đặc tả SUT tại commit `85af3ba`.

## Base URL

Nguồn [api_specification.md, dòng 5 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L5).

> **Base URL:** `http://localhost:3000`

## API chính · Thêm danh mục

Nguồn [api_specification.md, dòng 104 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L104).

- **Thêm mới:** `POST /api/categories` *(Body: `{"name": "Tên DM"}`)*

## API phụ · Lấy danh sách danh mục

Nguồn [api_specification.md, dòng 102–103 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L102-L103).

### 3.4 Danh mục (Categories)
- **Lấy danh sách:** `GET /api/categories`

## API phụ · Xóa danh mục

Nguồn [api_specification.md, dòng 106 tại 85af3ba](https://github.com/ttbhanh/eshop-sut/blob/85af3ba875c88283615e22cb108f13e2fccaf0e9/api_specification.md#L106).

- **Xóa:** `DELETE /api/categories/:id`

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
