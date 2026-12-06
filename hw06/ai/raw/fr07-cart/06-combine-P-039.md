# FR-07 · Stage 6 — Ghép case

Nguồn `P-039`. [Cases JSON](../../../cases/fr07-cart.json) là bản DRAFT từ năm đầu vào đã duyệt. [Model](../../../inputs/fr07-cart/01-endpoint-approved.md) · [Domain và BVA](../../../inputs/fr07-cart/02-domain-bva-approved.md) · [Trạng thái](../../../inputs/fr07-cart/03-state-approved.md) · [SEC](../../../inputs/fr07-cart/04-security-approved.md) · [Schema](../../../inputs/fr07-cart/05-response-schema-approved.md)

## Kết quả ghép và validate

Có **45 ca AI** từ FR07-001 đến FR07-045, gồm **13 CSV** cho phép kiểm một request và **32 REQUEST** có setup, đối chứng hoặc read-back. Tất cả ở trạng thái `DRAFT`, ba trường audit để `null` và `knownBug = null`. Nguồn bài tập gồm 8 ca SPEC, 4 ca FR và 33 ca CONVENTION.

Validator trả exit code 0 từ gốc repo.

```text
node hw06/skills/eshop-api-test-generator/scripts/generate.mjs validate hw06/cases/fr07-cart.json
validate: fr07-cart, 45 cases
```

## Bảng phủ stage 2

| Lớp | Case | Điều kiện được kiểm |
| --- | --- | --- |
| ID-01 | FR07-015 | ID tồn tại, xác minh đúng dòng qua GET. |
| ID-02 | FR07-001, FR07-045 | ID dương không tồn tại, mã/body lỗi và bất biến giỏ. |
| ID-03 | FR07-002, FR07-045 | ID âm. |
| ID-04 | FR07-003, FR07-045 | ID bằng 0. |
| ID-05 | FR07-016 | ID chuỗi số, nhánh chấp nhận phải lưu đúng ID số và giá catalog. |
| ID-06 | FR07-004, FR07-044, FR07-045 | Chuỗi không phải ID, gồm marker trơ để quan sát SEC-05. |
| ID-07 | FR07-005, FR07-045 | Thiếu key id, CONVENTION còn mở mã cụ thể. |
| NAME-01 | FR07-015 | Baseline tên catalog hợp lệ. |
| NAME-02 | FR07-017 | Thiếu tên, ghi nhận tên nếu POST được chấp nhận. |
| NAME-03 | FR07-018 | Tên rỗng và quan sát tên đọc lại. |
| NAME-04 | FR07-019 | Tên sai kiểu số. |
| PRICE-01 | FR07-015 | Giá gửi khớp giá catalog. |
| PRICE-02 | FR07-020–022, FR07-040 | Lệch xuống, lệch lên, dương rất thấp và gửi giá lệch khi dòng đã tồn tại. |
| PRICE-03 | FR07-023 | Giá âm, có từ chối hoặc dùng catalog. |
| PRICE-04 | FR07-024 | Giá từ client bằng 0 với fixture có giá catalog dương. |
| PRICE-05 | FR07-025, FR07-026 | Chuỗi số lệch catalog và chuỗi không phải số. |
| PRICE-06 | FR07-027 | Thiếu price, API có thể từ chối hoặc lấy từ danh mục. |
| QTY-01 | FR07-015, FR07-032 | Biên hợp lệ quantity 1. |
| QTY-02 | FR07-032, FR07-040 | Quantity 2 ở lần thêm tiếp theo, GET kiểm cộng dồn. |
| QTY-03 | FR07-006, FR07-045 | Quantity 0 ngay dưới biên. |
| QTY-04 | FR07-007, FR07-045 | Quantity nguyên âm. |
| QTY-05 | FR07-008, FR07-045 | Quantity thập phân dương. |
| QTY-06 | FR07-028 | Thăm dò quantity 1000000, chưa đặt biên trên. |
| QTY-07 | FR07-029, FR07-030 | Chuỗi số an toàn và chuỗi không biểu diễn quantity. |
| QTY-08 | FR07-009, FR07-045 | Thiếu quantity. |
| BODY-01 | FR07-015 | Object JSON đầy đủ theo baseline. |
| BODY-02 | FR07-010, FR07-045 | Object JSON rỗng. |
| BODY-03 | FR07-011, FR07-014, FR07-045 | Phân biệt raw 0 byte với request bỏ phần body. |
| BODY-04 | FR07-012, FR07-045 | JSON sai cú pháp trên wire. |
| BODY-05 | FR07-013, FR07-045 | Văn bản thường với media type text/plain. |
| BODY-06 | FR07-031 | Field note dư được bỏ qua, GET kiểm đúng dòng nghiệp vụ. |

FR07-001–013 kiểm HTTP và body lỗi theo từng hàng. FR07-045 dùng một fixture có sẵn một dòng để kiểm giá, lượng và số dòng sau **từng** loại lỗi, bổ sung oracle trạng thái chung cho 13 hàng. Mỗi hàng CSV cần token từ một tài khoản kiểm thử riêng và baseline giỏ rỗng chuẩn bị trước lượt chạy. Biến sản phẩm cho CSV phải giữ đúng kiểu số ở ID/price và kiểu chuỗi ở name.

## Bảng phủ stage 3

| Chuỗi | Case | Điểm kiểm |
| --- | --- | --- |
| ST-01 | FR07-032 | Giỏ rỗng → pA lượng 1 → thêm pA lượng 2, còn một dòng lượng 3 → thêm pB, được hai dòng. |
| ST-02 | FR07-033 | User A thêm và đọc được dòng của A. User B đọc giỏ rỗng. A đọc lại vẫn có dòng cũ. |
| ST-03 | FR07-034 | GET thiếu JWT khi A đang có hàng. Phản hồi từ chối không lộ giỏ, GET có JWT vẫn đúng snapshot. |
| ST-04 | FR07-035 | POST hợp lệ về dữ liệu nhưng thiếu JWT. Đọc lại giỏ của A và B để xác minh không đổi. |
| Toàn vẹn giá, gồm dòng đã tồn tại | FR07-020–027, FR07-040 | Lấy giá từ catalog, kiểm sau POST bằng GET. Nhánh 200 so đúng giá và lượng của dòng, nhánh 4xx so giỏ giữ nguyên. |

Mỗi ca REQUEST tạo fixture với email gắn ID ca và `fr07RunId`. Hai tài khoản được tạo riêng trong chuỗi theo người dùng hoặc xác thực. Khi ghép dòng, các assertion tìm theo ID trong mảng. Thứ tự phần tử nằm ngoài oracle.

## Bảng phủ stage 4

| Yêu cầu | Case | Phạm vi |
| --- | --- | --- |
| SEC-01 | Ngoài phạm vi | Cart không kiểm lưu mật khẩu. Login/register thuộc setup. |
| SEC-02 · Bearer | FR07-034–039 | Cả GET và POST có ba lớp thiếu JWT, sai cấu trúc và chữ ký không hợp lệ. Kỳ vọng 401/403 và vắng dữ liệu giỏ trong response. |
| SEC-02 · Cô lập tài khoản | FR07-033 | Hai JWT hợp lệ chỉ đọc giỏ của từng tài khoản. |
| SEC-03 | Ngoài phạm vi | Kiểm quyền admin thuộc API admin. |
| SEC-04 | FR07-041–042 | So sánh tên nhận được qua HTTP với markup trơ đã gửi. GET đọc đúng ID và ghi nhận tên đã lưu nếu POST được chấp nhận. Việc escape tại UI cần phép kiểm riêng. |
| SEC-05 | FR07-043–044 | Hai kiểu dữ liệu trơ trong name và id. Quan sát HTTP và trạng thái đọc lại. Phép kiểm không xác nhận parameterized query hoặc việc endpoint có chạm DB. |
| SEC-06 | Ngoài phạm vi | Quy tắc cấm sửa role thuộc luồng cập nhật hồ sơ. |
| SEC-07 | Ngoài phạm vi | OTP thuộc luồng đặt lại mật khẩu. |
| Toàn vẹn giá | FR07-020–027, FR07-040 | Giá đọc lại của đúng ID là giá catalog ở nhánh 200. Có đại diện giá dương rất thấp. |

## Bảng phủ stage 5

| Schema | Case | Điểm kiểm |
| --- | --- | --- |
| `cart-get-200` | FR07-014–045 | Áp trên mọi GET giỏ kỳ vọng 200, gồm mảng rỗng, một dòng và nhiều dòng. |
| `cart-post-200` | FR07-014–045 | Áp tại mọi POST kỳ vọng 200 và nhánh 200 của ca chấp nhận hai kết quả. Các ca kiểm từ chối vẫn có POST 200 khi tạo snapshot đã xác thực. |
| `cart-error-json` | FR07-001–014, 016–030, 034–045 | Áp trên các 4xx và nhánh 4xx của ca có hai kết quả. Khi body parse JSON, schema kiểm vắng cart/cartItems và object có cặp định danh với quantity, kể cả khi lồng. |
| `register-fixture-200`, `login-fixture-200`, `catalog-fixture-200` | FR07-014–045 | Schema tối thiểu để setup. Schema catalog giả định id/name/price ở cấp ngoài theo fixture được chọn. Cần xác nhận vị trí các trường phản hồi ở bước audit. |

## Phạm vi còn mở khi audit

- Cả 31 lớp đã duyệt ở stage 2 có đại diện. Chưa có biên trên cố định cho quantity vì spec không nêu. QTY-06 là điểm thăm dò. Hành vi giá lệch và ép kiểu dùng oracle hai nhánh, mã 4xx cụ thể còn mở.
- Bản DRAFT cần chuẩn bị các biến catalog, JWT và run ID ở bước execute. Các schema phụ chỉ làm điều kiện fixture. Với lỗi có body phi JSON, schema vắng dữ liệu giỏ không áp được. Cần xem bằng chứng body khi chạy đối với lớp đó.
- Giữ một case cho mỗi giá trị hoặc luồng riêng. Thiếu JWT và JWT sai chữ ký được tách theo phương thức GET/POST để phân biệt kiểm đọc với kiểm ghi. SEC-04 và SEC-05 dùng marker trơ và chỉ đánh giá quan sát HTTP.
- Skill bổ sung `rawBody`, schema response theo nhánh 200/4xx, capture HTTP status và assertion `when` ở bước sau. Hai kết quả hợp lệ của cùng một request nằm trong cùng case. Lượt này chỉ validate, chưa build collection/CSV hoặc chạy Newman.
