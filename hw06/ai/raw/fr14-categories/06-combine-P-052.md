# FR-14 · Stage 6 — Ghép case

**Nguồn P-049 đến P-052.** [Model](../../../inputs/fr14-categories/01-endpoint-approved.md) · [Phân hoạch](../../../inputs/fr14-categories/02-domain-bva-approved.md) · [Trạng thái](../../../inputs/fr14-categories/03-state-approved.md) · [SEC](../../../inputs/fr14-categories/04-security-approved.md) · [Schema](../../../inputs/fr14-categories/05-response-schema-approved.md)

Bản AI gốc gồm **41 ca REQUEST**, ID FR14-001 đến FR14-041. Mỗi ca có oracle và nguồn tương ứng, `status: DRAFT`, chưa có verdict audit. REQUEST dùng để xác minh GET trước/sau hoặc kiểm ID/name sau POST. Request dùng để lấy token, đọc lại và dọn danh mục là các bước của một ca.

- [Bản ca AI gốc](06-cases-P-052.json)
- [Bộ case đang theo dõi](../../../cases/fr14-categories.json)

## Kết quả validate của bản AI gốc

```text
node hw06/skills/eshop-api-test-generator/scripts/generate.mjs validate hw06/ai/raw/fr14-categories/06-cases-P-052.json
validate: fr14-categories, 41 cases
```

Bốn response schema qua 11 phép kiểm dữ liệu mẫu. Các phép kiểm xác nhận kiểu ID, message, shape mảng, token tối thiểu và role fixture. Chưa tạo collection hay thực thi SUT.

## Phủ lớp và oracle

| Lớp đã duyệt | Ca | Điều kiện phân biệt |
| --- | --- | --- |
| R-01 / ST-02 | FR14-001 | Tên trùng seed, tìm dòng seed và dòng vừa tạo. |
| N-01–04 / ST-01 | FR14-002–005 | Admin baseline, một ký tự, đệm hai đầu và whitespace nội bộ. |
| N-05–07 | FR14-006–008 | 254, 255 và 256 ký tự ASCII, tất cả phải nhận để tạo. |
| N-08–13 | FR14-009–014 | Tiếng Việt, CJK, emoji, dấu tổ hợp, dấu câu và ký tự cần escape trong JSON. |
| N-14–18 / ST-03 | FR14-015–019 | Name thiếu, chuỗi rỗng, một dấu cách, whitespace hỗn hợp và whitespace Unicode. |
| N-19–24 / ST-03 | FR14-020–025 | Null, số 0, số khác 0, boolean, mảng, object. |
| B-01–05 | FR14-026–030 | Object rỗng, JSON 0 byte, JSON hỏng, text/plain và body form. |
| R-02–05 | FR14-031–034 | Trùng tên vừa tạo, trường id dư, description dư và hai field dư cùng lúc. |
| AUTH-01–04 / ST-04 | FR14-035–038 | Thiếu Bearer, bearer sai định dạng, JWT sai chữ ký và JWT User hợp lệ. |
| AUTH-05 / ST-01 | FR14-002 | Ca Admin hợp lệ làm đối chứng RBAC, dùng cùng lớp tên hợp lệ. |
| SEC-04/05 / ST-06 | FR14-039–040 | **Dữ liệu literal trơ**. Đọc lại chính xác tên và các dòng đối chứng còn tồn tại qua HTTP. |
| ST-05 | FR14-041 | Admin tạo, GET, xóa ID vừa tạo, GET sau xóa trở về baseline. |

Schema `category-create-200` gắn với các thao tác kỳ vọng tạo thành công. `category-list-200` áp dụng ở các bước GET. Hai schema login fixture xác nhận role Admin/User trước phép kiểm tương ứng. GET ở các ca no-write đối chiếu snapshot. Probe ghi nhận khả năng đọc danh mục và literal sau POST trong phạm vi quan sát HTTP.

## Điều kiện thực thi dự kiến

Environment dùng biến tài khoản seed hiện có, `fr14RunId` duy nhất mỗi lượt, và `fr14MalformedBearer` là marker trơ sai định dạng. FR14-001 chạy đầu với seed sạch. FR14-041 chạy cuối trên backend cô lập có thể reset. Các bước test dùng chính sách chạy tuần tự trong cùng tiến trình.
