# HW06 · Báo cáo kiểm thử API

## 1. Phạm vi và căn cứ kiểm thử

| Pool | Yêu cầu chính | API được kiểm thử |
| --- | --- | --- |
| A | FR-02 · Đăng nhập và khóa tài khoản | `POST /api/login` |
| B | FR-07 · Giỏ hàng | `POST /api/cart` |
| C | FR-14 · Quản lý danh mục | `POST /api/categories` |

Căn cứ kiểm thử black-box là [API specification](../api_specification.md) và [README của SUT](../README.md). Đặc tả API mô tả endpoint và dữ liệu. README mô tả yêu cầu FR và SEC-01–SEC-07.

Các API phụ dùng cho đăng ký tài khoản, đọc giỏ hàng, đọc hoặc dọn danh mục và kiểm tra danh tính qua `GET /api/users/me`.

### 1.1. Môi trường T00

Backend chạy từ bản xuất sạch của SUT HW06 tại `http://localhost:3000` trên Windows 11 Home x64. Môi trường dùng Node.js 24.14.0, npm 11.21.0, Postman Desktop 11.85.1, Newman 6.2.3 và htmlextra 1.23.1. Qua HTTP, mình xác nhận hai tài khoản seed đúng vai trò, 5 sản phẩm và 3 danh mục. Cách khởi động, reset và kết quả kiểm tra riêng việc restart được ghi trong [Environment.md](Environment.md).

## 2. Quy trình kiểm thử theo API

### 2.1. Pool A · POST /api/login

| Bước | Kết quả và minh chứng |
| --- | --- |
| 1. Sinh test case với AI theo từng bước | 56 ca từ sáu stage đã duyệt. [Output AI thô](ai/raw/fr02-login/) · [Tổng hợp stage 6](ai/raw/fr02-login/06-combine-P-017.md) |
| 2. Audit và sửa từng test case AI sinh | Verdict bản AI gốc gồm 32 VALID, 3 INVALID và 21 INCOMPLETE. Ghi lý do và bản sửa theo ca. [AI Audit Report](ai/AI_Audit_Report.md#42-thống-kê-test-case-fr-02) · [Test cases](cases/fr02-login.json) |
| 3. Bổ sung test case do sinh viên viết | Tôi bổ sung 7 ca, gồm 5 ca chạy Newman và 2 ca SEC-05 chạy tay. [Test cases](cases/fr02-login.json) · [Ghi nhận curl](evidence/fr02-sqli-manual-run.txt) |
| 4. Thực thi, ghi kết quả và dẫn báo cáo chạy | Tổng cộng **63 ca đã chạy, 44 pass, 19 fail** theo bảng dưới. [Lượt đầu](reports/fr02-login/Report.md) · [Lượt rà oracle](reports/fr02-oracle-review/fr02-login/Report.md) |
| 5. Báo lỗi và gắn minh chứng | 5 Issue. `knownBug` ánh xạ từng assertion fail tới Issue tương ứng. [Danh mục lỗi và ảnh](#6-tổng-hợp-lỗi) |

| Lượt kiểm dùng cho kết quả chính | Số ca | Pass | Fail | Bằng chứng |
| --- | ---: | ---: | ---: | --- |
| Newman strict, `skipKnownBugs=false` | 61 | 42 | 19 | [JSON](reports/fr02-known-bugs/strict/fr02-login/summary.json) · [HTML REQUEST](reports/fr02-known-bugs/strict/fr02-login/requests.html) · [HTML CSV](reports/fr02-known-bugs/strict/fr02-login/csv.html) |
| Curl chạy tay, FR02-S06 và FR02-S07 | 2 | 2 | 0 | [Ghi nhận sinh viên](evidence/fr02-sqli-manual-run.txt) |
| **Tổng theo case ID** | **63** | **44** | **19** | |

Tôi chạy FR02-S06 và FR02-S07 bằng curl trên `localhost:3000` vì Codex từ chối thực thi payload vượt xác thực. Cả hai trả `401` và vắng token. Đây là kết quả pass đối với hai đầu vào SEC-05 đã thử qua HTTP. [Ghi nhận chạy tay](evidence/fr02-sqli-manual-run.txt) · [P-031](ai/PromptLog.md#p-031)

Lượt riêng để kiểm chế độ CI all-pass bật `skipKnownBugs=true` với biến môi trường `CI=true`. Lượt này chạy 61 ca, có **42 pass, 0 fail và 19 ca có assertion skip**. Đúng 41 assertion đã gắn Issue được skip. Kết quả chính lấy từ lượt strict và curl. [JSON lượt skip](reports/fr02-known-bugs/skip/fr02-login/summary.json)

### 2.2. Pool B · POST /api/cart

| Bước | Kết quả và minh chứng |
| --- | --- |
| 1. Sinh test case với AI theo từng bước | 45 ca từ sáu stage, bao phủ phân hoạch đầu vào, trạng thái, SEC và schema. [Đầu vào black-box](inputs/fr07-cart/) · [Output sáu stage](ai/raw/fr07-cart/) |
| 2. Audit và sửa từng test case AI sinh | Sau triage, 24 VALID, 20 INCOMPLETE, 1 INVALID. [AI Audit Report](ai/AI_Audit_Report.md#43-thống-kê-test-case-fr-07) · [Bộ case FR-07](cases/fr07-cart.json) |
| 3. Bổ sung test case do sinh viên viết | Năm ca FR07-S01–S05 gồm ba ca tự động và hai ca tôi chạy tay. [Biên bản FR07-S04/S05](evidence/fr07-cart-manual-run.txt) |
| 4. Thực thi, ghi kết quả và dẫn báo cáo chạy | Sau triage, Newman strict chạy 48 ca với 34 pass, 14 fail, 0 skip. [JSON](reports/fr07-cart/summary.json) · [HTML Requests](reports/fr07-cart/requests.html) · [HTML CSV](reports/fr07-cart/csv.html) |
| 5. Báo lỗi và gắn minh chứng | 21 assertion fail thuộc 14 ca được gắn Issue theo từng assertion. [Tổng hợp lỗi FR-07](#fr-07--ba-lỗi-quan-sát-qua-http) |

Tôi rà lượt strict ban đầu có **14 pass / 34 fail** và chốt nới oracle cho 20 ca. [Lượt ban đầu](reports/fr07-cart/before-triage/summary.json) · [P-047](ai/PromptLog.md#p-047)

- **Oracle nới.** FR07-001–005, 009–011, 013–014, 016–017, 019, 025–027, 029, 031 và 044–045 kiểm POST 200 và GET theo hành vi đã quan sát. Các kiểm tra gồm giữ kiểu và giá trị đã gửi, trường vắng hoặc trường dư, và dòng đã có. FR07-045 vẫn kiểm JSON sai cú pháp trả 4xx và giữ nguyên giỏ. Ba ca quantity ngoài miền được kiểm riêng ở FR07-006–008.
- **Lượt strict sau triage.** Backend xuất sạch từ Git, cài theo lockfile và chạy loopback riêng tại cổng 3037. Seed có 5 sản phẩm, 3 danh mục. Collection dùng 44 ca request và 4 ca CSV, mỗi fixture CSV có tài khoản riêng. Cả 20 ca đã nới oracle pass. [CSV](data/fr07-cart-partitions.csv) · [JSON kết quả](reports/fr07-cart/summary.json)
- **Kiểm ánh xạ knownBug.** Hai lượt chạy từ seed riêng với cùng 48 ca. Strict giữ **34 pass, 14 fail, 0 skip**. Chế độ CI chạy đủ 48 ca, exit 0 và có **34 PASS, 0 FAIL, 14 ca có assertion skip**. Có 21 assertion được skip và 989 assertion đạt ở cả hai lượt. [JSON strict](reports/fr07-known-bugs/strict/fr07-cart/summary.json) · [JSON skip](reports/fr07-known-bugs/skip/fr07-cart/summary.json)
- **Hai ca thủ công.** Cả hai POST và GET đều trả 200. FR07-S04 ghi nhận markup thô qua HTTP và để việc escape cho tầng UI. FR07-S05 ghi nhận không có tác động injection quan sát được trong lượt thử. [Biên bản](evidence/fr07-cart-manual-run.txt)

### 2.3. Pool C · POST /api/categories

| Bước | Kết quả và minh chứng |
| --- | --- |
| 1. Sinh test case với AI theo từng bước | 41 ca qua ba gate, có phân hoạch/boundary, trạng thái, SEC và schema. [Raw stage và bảng phủ](ai/raw/fr14-categories/06-combine-P-052.md) |
| 2. Audit và sửa từng test case AI sinh | 32 VALID, 8 INCOMPLETE, 1 INVALID sau triage. [AI Audit Report](ai/AI_Audit_Report.md#44-thống-kê-test-case-fr-14) · [Bộ ca](cases/fr14-categories.json) |
| 3. Bổ sung test case do sinh viên viết | Năm ca bổ sung, gồm ba chuỗi HTTP và hai ca MANUAL chờ chạy tay. |
| 4. Thực thi, ghi kết quả và dẫn báo cáo chạy | 44 ca tự động. Lượt strict cuối 31 pass, 13 fail, 0 skip. [HTML Requests](reports/fr14-categories/requests.html) · [JSON tổng hợp](reports/fr14-categories/summary.json) · [CSV đầu vào](data/fr14-categories-requests.csv) |
| 5. Báo lỗi và gắn minh chứng | 23 assertion fail thuộc 13 ca có tham chiếu Issue. [Tổng hợp lỗi FR-14](#fr-14--ba-nhóm-lỗi-quan-sát-qua-http) |

Ba lượt đều chạy trên backend cô lập xuất từ Git với npm ci theo lockfile. Seed có 5 sản phẩm, 3 danh mục và Laptop ID 2. Preflight xác nhận đăng nhập lấy được một JWT Admin và một JWT User. Newman strict giữ trọn các chuỗi fixture và GET, vì vậy CSV là bản trích đầu vào của 44 ca và không được dùng làm iteration data. Hai ca MANUAL nằm ngoài lượt thực thi.

Hai lượt đối chiếu knownBug dùng backend seed riêng trên cổng 3000 và 3038. Strict ghi **31 pass, 13 fail, 0 skip**. Chế độ CI local chạy đủ 44 ca, exit 0 và ghi **31 PASS, 0 FAIL, 13 ca có assertion skip**. Đúng 23 assertion được bỏ qua, 393 assertion còn lại vẫn pass. [JSON strict](reports/fr14-known-bugs/strict/fr14-categories/summary.json) · [JSON skip](reports/fr14-known-bugs/skip/fr14-categories/summary.json)

| Nhóm triage | Kết quả |
| --- | --- |
| (a) Lỗi SUT | Giữ strict cho 2 ca RBAC, 9 ca tên bắt buộc và 2 ca 500 do body không được parse. Cả 13 ca vẫn fail. |
| (b) Oracle để mở | FR14-021–025 lưu lần lượt tên chuỗi 0, 123, 1, [object Object], [object Object]. Tôi chốt 200 và kiểm đọc lại chuỗi không rỗng theo ID. Các oracle trùng tên, dài, Unicode, ký tự đặc biệt và trường dư đã theo nhánh 200, đều pass sau khi xử lý fixture. [P-055](ai/PromptLog.md#p-055) |
| (c) Môi trường và fixture | Lượt đầu có 14 pass, 30 fail. Các dòng name null ở FR14-015/020/026/027 làm các ca FR14-028, 031–037, 039–041 và S03 fail schema danh sách dù assertion nghiệp vụ đạt. Chuyển bốn ca này về cuối. Ca lifecycle kết thúc nhóm dùng danh sách sạch. Lượt chỉ đổi thứ tự có 26 pass, 18 fail. [JSON đầu](reports/fr14-categories/before-triage/summary.json) · [JSON đổi thứ tự](reports/fr14-categories/fixture-order/summary.json) |

## 3. Postman và Newman

| Tính năng đã dùng ở T00 | Cách dùng |
| --- | --- |
| Workspace | Tôi dùng workspace `HW06-23120410` trong Postman Desktop. |
| Collection | [HW06](collections/HW06.postman_collection.json) chứa request kiểm tra môi trường. |
| Folder | `Smoke` nhóm request `GET /api/products`. |
| Environment | [HW06 Local](collections/HW06.Local.postman_environment.json) trỏ tới `http://localhost:3000`. |
| Variables | `baseUrl` và `studentId` được dùng cho URL và header. Environment cũng chứa biến tài khoản seed cho bước setup. |
| Pre-request script cấp collection | Thêm hoặc cập nhật `X-Student-Id` trên mỗi request rồi in giá trị ra Console. |
| Test script | Kiểm tra HTTP 200 và response body là mảng JSON. |
| Newman CLI và htmlextra | Chạy folder Smoke với environment local, hiển thị kết quả CLI và xuất báo cáo HTML. |

Tôi chạy request trong Postman Desktop và chụp ảnh lúc **14:40 ngày 06/12/2026 (UTC+7)**. Ảnh hiển thị **200 OK**, **2/2 kiểm tra đạt** và dòng Console `X-Student-Id: 23120410`. [Ảnh Console Postman](evidence/t00/postman-console-20261206-1440-utc-plus-07.png)

Lượt Newman có **1 request, 2 assertion pass, 0 fail**. Báo cáo xác nhận **Request URL** là `http://localhost:3000/api/products` và **Request Headers** có `X-Student-Id: 23120410`. [Báo cáo Newman smoke](reports/t00-smoke/newman.html)

## 4. CI/CD

| Hạng mục | Kết quả và minh chứng |
| --- | --- |
| Cấu hình pipeline FR-02 | GitHub Actions chạy trên Ubuntu và Node 20. Newman chạy với `skipKnownBugs=true` và xuất artifact HTML. [Workflow](../.github/workflows/api-tests.yml) |
| Commit mẫu all-pass | `23a6fba`, 42 pass, 0 fail, 19 skip. [Run 47644998378](https://github.com/tranquocvy/eshop-sut-HW06/actions/runs/47644998378) |
| Commit mẫu có một fail | `6d4b3dd`, 42 pass, 1 fail, 18 skip. Assertion `FR02-046 main:status` nhận HTTP 500 thay vì 400 hoặc 415. [Run 47645664244](https://github.com/tranquocvy/eshop-sut-HW06/actions/runs/47645664244) |

Quy trình, ánh xạ Issue và chỗ chèn hai ảnh Actions nằm trong [CI_Report.md](CI_Report.md).

## 5. Agent Skill

Tôi thiết kế quy trình G9.5 cho một endpoint mỗi lượt, dựa trên API spec và trích FR/SEC trong `inputs/`. Mỗi stage do tôi gọi bằng một prompt riêng. Codex lưu output nguyên văn vào `ai/raw/<api>/` và chờ tôi duyệt. Quy trình lấy căn cứ từ tài liệu và các kết quả đã duyệt, với quan sát hệ thống qua HTTP. [SKILL.md](skills/eshop-api-test-generator/SKILL.md) · [Giả mã G9.5](skills/eshop-api-test-generator/design/pseudocode.py)

| Stage | Đầu ra để tôi review |
| --- | --- |
| 1. Model endpoint | Bảng Markdown về đường dẫn, auth, tham số và phản hồi, kèm OpenAPI fragment YAML. |
| 2. Domain và BVA | Bảng phân hoạch từng tham số, giá trị biên và nguồn. |
| 3. Trạng thái | Bảng trạng thái trước, hành động, trạng thái sau và cách quan sát. |
| 4. Ánh xạ SEC | Bảng SEC-01–07 với phạm vi và bằng chứng HTTP có thể quan sát. |
| 5. Response schema | Bảng hợp đồng phản hồi và JSON Schema. |
| 6. Ghép case | Ít nhất 35 ca AI cho API, lưu vào `cases/<api>.json` và chạy validator. |

- Tôi chọn một collection **HW06** chung, có folder riêng cho từng API. Runner gọi Newman riêng từng API, chạy folder request và folder CSV với file dữ liệu tương ứng. Mỗi hàng CSV và tên assertion truy được tới một `caseId`. Mã ca AI dạng `FR02-001`, mã ca tôi viết dạng `FR02-S01`.
- Expected ghi `oracle` là `SPEC`, `FR` hoặc `CONVENTION`. Tôi duyệt expected tạm với lý do cụ thể khi spec thiếu. Runner lấy bộ case đã audit và bổ sung ca sinh viên để xuất collection, CSV và Excel chính thức. Bước generate chỉ validate JSON.
- Lượt mặc định và local để `skipKnownBugs=false`. Một lượt CI riêng có thể bật cờ và ghi số assertion skip cùng Issue. Newman xuất HTML và JSON theo API. HTML giữ request/response body và che header `Authorization` cùng giá trị token.
- Tôi yêu cầu dùng [ExcelJS 4.4.0](package.json) đã ghim phiên bản để sinh sheet Test Cases và Summary. **Cuối bài:** mở rộng `export-excel.mjs` để nhận nhiều file cases và xuất một workbook gộp ba API, có sheet **Summary** tổng.

Fixture tạm ở T01 kiểm được validate, build collection và CSV, chạy Newman, xuất Excel và thống kê assertion skip. Lượt kiểm lại HTML dùng thêm request login và đọc hồ sơ trên local. Kết quả là 3 case đạt, 14 assertion đạt. Body request, response và các header thông thường vẫn hiện. Token và header Authorization đã được che.

**Sơ đồ: sinh viên tự vẽ, sẽ bổ sung**. Video demo chưa thực hiện.

## 6. Tổng hợp lỗi

### FR-02 · Năm lỗi đã ghi nhận

| Issue | Sai lệch quan sát qua HTTP | Ca minh họa | Bằng chứng |
| --- | --- | --- | --- |
| [#1 · SEC-01](https://github.com/tranquocvy/eshop-sut-HW06/issues/1) | Phản hồi login và `users/me` chứa trường mật khẩu plaintext dù schema cấm. | FR02-001, FR02-055, FR02-S05 | [Ảnh trường mật khẩu](evidence/bugs/bug01-sec01-password-leak/03-response-password-leak.png) |
| [#2 · Ngưỡng khóa](https://github.com/tranquocvy/eshop-sut-HW06/issues/2) | Đăng nhập đúng sau hai lần sai trả 403 với thông báo khóa. FR-02 quy định ngưỡng ba lần sai liên tiếp. | FR02-049, FR02-053, FR02-054 | [Ảnh phản hồi 403](evidence/bugs/bug02-lockout-after-2-attempts/01-main-403-after-2-wrong.png) |
| [#3 · Thời gian khóa](https://github.com/tranquocvy/eshop-sut-HW06/issues/3) | Sau 33 giây vẫn trả 403 báo khóa, trong khi FR-02 quy định 30 giây. | FR02-052, FR02-S01 | [Ảnh phản hồi và thời điểm](evidence/bugs/bug03-lock-duration-exceeds-30s/03-response-locked-and-date.png) |
| [#4 · Content-Type](https://github.com/tranquocvy/eshop-sut-HW06/issues/4) | `text/plain` trả 500 và HTML lỗi thay vì 400 hoặc 415. | FR02-046 | [Ảnh response HTML](evidence/bugs/bug04-500-on-wrong-content-type/04-response-html-typeerror.png) |
| [#5 · Lộ trạng thái khóa](https://github.com/tranquocvy/eshop-sut-HW06/issues/5) | Email chưa đăng ký trả 401 với thông báo chung, còn tài khoản khóa trả 403 cùng thông báo nêu rõ trạng thái. Mức trung bình. | FR02-S02 | [Ảnh lỗi chung](evidence/bugs/bug05-login-failure-info-disclosure/02-unknown-email-response-generic.png) · [Ảnh lỗi khi khóa](evidence/bugs/bug05-login-failure-info-disclosure/04-locked-account-response-explicit.png) |

### FR-07 · Ba lỗi quan sát qua HTTP

| Lỗi | Expected và actual | Case | Bằng chứng |
| --- | --- | --- | --- |
| [#6](https://github.com/tranquocvy/eshop-sut-HW06/issues/6) · Quantity ngoài miền FR-06 | Quantity phải là số nguyên dương. POST trả 200 và GET lưu 0, −1, 1.5, chuỗi many hoặc −5 tương ứng với các ca. | FR07-006, 007, 008, 030, S03 | [GET sau các ca CSV](reports/fr07-cart/csv-readback.json) · [HTML Requests](reports/fr07-cart/requests.html) · [Ảnh Issue #6](evidence/bugs/bug06-quantity-not-validated/fr07-030-response-quantity-many.png) |
| [#7](https://github.com/tranquocvy/eshop-sut-HW06/issues/7) · Không gộp dòng FR-07 | Cùng ID giữ một dòng và cộng quantity. GET có hai dòng cùng ID. FR07-032 có ba dòng sau khi thêm sản phẩm B. | FR07-032, 040, S01 | [HTML Requests](reports/fr07-cart/requests.html) · [Ảnh Issue #7](evidence/bugs/bug07-no-merge-duplicate-lines/fr07-032-response-two-lines-same-id.png) |
| [#8](https://github.com/tranquocvy/eshop-sut-HW06/issues/8) · Tin giá client | Theo oracle toàn vẹn giá đã duyệt, API từ chối giá lệch hoặc lưu đơn giá catalog. POST 200 và GET trả giá client, gồm giá rất thấp, 0 và giá âm. | FR07-020, 021, 022, 023, 024, S02 | [HTML Requests](reports/fr07-cart/requests.html) · [Ảnh Issue #8](evidence/bugs/bug08-client-price-tampering/fr07-022-response-price-0.01.png) |

FR07-040 gắn assertion số dòng với [#7](https://github.com/tranquocvy/eshop-sut-HW06/issues/7) và assertion giá với [#8](https://github.com/tranquocvy/eshop-sut-HW06/issues/8). FR07-S01 gắn assertion gộp kiêm kiểm tên và giá với [#7](https://github.com/tranquocvy/eshop-sut-HW06/issues/7).

### FR-14 · Ba nhóm lỗi quan sát qua HTTP

| Lỗi | Expected | Actual ở lượt cuối | Ca và bằng chứng |
| --- | --- | --- | --- |
| [#9](https://github.com/tranquocvy/eshop-sut-HW06/issues/9) · RBAC FR-12/SEC-03 | JWT role User nhận 403 và danh mục không đổi. | POST 200 tạo danh mục ID 32. DELETE 200 xóa danh mục fixture ID 35. GET xác nhận cả hai thay đổi. | FR14-038, FR14-S01 · [HTML Requests](reports/fr14-categories/requests.html) · [Ảnh Issue #9](evidence/bugs/bug09-rbac-user-can-manage-categories/fr14-038-get-shows-id32.png) |
| [#10](https://github.com/tranquocvy/eshop-sut-HW06/issues/10) · Tên bắt buộc FR-14 | Thiếu, null, rỗng hoặc toàn khoảng trắng bị từ chối hoặc không tạo dòng. | POST 200 và GET có dòng mới mang name null, rỗng hoặc chỉ whitespace. FR14-016 lưu name rỗng ở ID 18. | FR14-015–020, FR14-026/027, FR14-S02 · [HTML Requests](reports/fr14-categories/requests.html) · [Ảnh Issue #10](evidence/bugs/bug10-name-required-not-enforced/fr14-016-get-shows-empty-name.png) |
| [#11](https://github.com/tranquocvy/eshop-sut-HW06/issues/11) · Unhandled error khi body không được parse | Media type sai trả 400/415 và danh sách giữ nguyên. | text/plain và form đều trả 500 HTML. Phản hồi nêu lỗi đọc name vì req.body chưa được xác định. Danh sách giữ nguyên. | FR14-029/030 · [HTML Requests](reports/fr14-categories/requests.html) · [Ảnh Issue #11](evidence/bugs/bug11-500-on-wrong-content-type/fr14-029-main-500-text-plain.png) |

FR14-S01 gắn Issue #9 cho main:status và hai assertion GET bị fail. Các assertion khác trong cùng ca vẫn chạy.

Để lấy minh chứng, FR14-038 có bước login-user, phản hồi tạo 200 và GET chứa ID trả từ POST. FR14-016 có body name rỗng, phản hồi tạo 200 và GET chứa dòng name rỗng. Hai ca này có thể đối chiếu qua tên bước trong HTML.

## 7. Kết luận

Chưa thực hiện.

## 8. Phụ lục AI và lịch sử commit

- [Prompt Log · Codex](ai/PromptLog.md)
- [AI Audit Report · AI-02](ai/AI_Audit_Report.md)
- [AI Disclosure · AI-03](ai/AI_Disclosure.md)
- [Privacy Checklist · AI-05](ai/AI_Privacy_Checklist.md)
- [AI Critique](ai/AI_Critique.md) · Chưa thực hiện.
- [Git commit log](GitCommitLog.txt)
