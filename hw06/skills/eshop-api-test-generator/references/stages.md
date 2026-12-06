# Hợp đồng đầu ra

- `apiId` dạng `fr02-login`. ID ca AI như `FR02-001` và ID ca sinh viên như `FR02-S01`. `sourcePrompts` dẫn prompt gốc. Đầu ra thô của các stage được giữ riêng để đối chiếu.
- `oracle` là `SPEC` nếu expected đến từ API spec, `FR` nếu đến từ FR/SEC hoặc `CONVENTION` nếu sinh viên chốt quy ước. `oracleRefs` dẫn nguồn hoặc prompt duyệt. `oracleReason` giải thích quy ước và đưa vào Excel Summary.
- `status` đi từ `DRAFT` đến `APPROVED` hoặc `EXCLUDED`. Ca AI đã chốt có `audit.verdict` và `reason`. `revision` mô tả phần sửa, còn request và expected ở cấp case là bản dùng để chạy. Giữ lớp audit và kết quả chạy độc lập.
- `request` ở cấp case mặc định dùng method và path của `endpoint`. Ca `REQUEST` có thể khai báo cả `method` và `path` để kiểm trực tiếp một endpoint phụ đã duyệt. Mỗi bước `before`/`after` có request riêng. Dùng `capture` ở cấp case cho request chính hoặc ở bước phụ để chuyển dữ liệu fixture. Tên capture bắt đầu bằng `case_`, dùng dạng `{{case_...}}` trong bước sau. Điền `delayMsBefore` nếu trạng thái thực sự có cửa sổ thời gian đã duyệt. Viết expected cho cả setup và bước kiểm trạng thái.
- Với ca kiểm từ chối JWT sai chữ ký, đặt `invalidateBearerSignature: true` cùng `bearerVariable` trỏ tới JWT vừa cấp cho fixture. Script chỉ thay ký tự đầu của đoạn chữ ký trước khi gửi, giữ nguyên header và payload.
- Với ca `STUDENT`, ghi lý do bản AI chưa phủ ca trong `audit.reason`, để `audit.verdict` và `audit.revision` là `null`.
- `expected.assertions` dùng `path` là mảng segment JSON. Các phép hỗ trợ gồm `exists`, `absent`, `equals`, `notEquals`, `lengthEquals`, `matchingCount`. Dùng `notEquals` khi cần xác nhận ID vừa trả khác ID đã capture, kể cả khi hai tài nguyên có cùng tên. Với `matchingCount`, `where` chứa các trường cần khớp và `value` là số phần tử kỳ vọng. `schemaRef` trỏ vào `responseSchemas`, mỗi schema tự chứa các định nghĩa nó dùng.
- `expected.status` nhận mã HTTP, danh sách mã hoặc lớp `4xx`. `contentType` kiểm media type, bỏ qua tham số như charset. Với `schemaIfJson: true`, bước kiểm mang tên `schema-if-json` và áp schema khi body parse được thành JSON.
- `rawBody` gửi nguyên văn dù chuỗi rỗng hay JSON sai cú pháp. Mỗi request khai báo tối đa một trong hai trường `body` và `rawBody`.
- Nếu cả `200` và `4xx` đều hợp lệ, dùng `status: [200, "4xx"]`, `schemaRef` cho nhánh thành công và `errorSchemaRef` cho JSON ở nhánh lỗi. `capture` dùng selector `status` để lưu mã HTTP. Assertion bước sau có thể đặt `when` với `statusVariable` và `status` để kiểm đúng trạng thái theo nhánh đã xảy ra.
- Với `equals` và `source: "profile"`, kiểm `path` trong hồ sơ ở cấp ngoài hoặc dưới `user`. Một vị trí được coi là hồ sơ khi có cả id lẫn email. Đối chiếu mọi hồ sơ hợp lệ có mặt và yêu cầu ít nhất một hồ sơ. Để so thông báo lỗi, dùng selector `message` trong `capture` và `source: "message"` kèm `path: []` trong assertion. Selector đọc `message`, `error.message`, `error` dạng chuỗi hoặc body là văn bản. Trường hợp không trích được thông báo thì phép so không đạt.
- CSV dành cho ca một request, không có bước phụ hoặc chờ. Các hàng trong cùng dataset có cùng việc gửi hay bỏ hẳn body. Ô `requestJson` giữ kiểu JSON, phân biệt trường thiếu, `null`, chuỗi rỗng và số. Với case cần setup/teardown, dùng `REQUEST`.
- Dùng `MANUAL` cho ca do sinh viên thực thi thủ công. Ghi quan sát trong `execution.note` và dẫn bằng chứng trong Report. Ca này nằm ngoài collection, CSV, Newman và thống kê assertion tự động. Excel hiển thị ghi chú chạy tay cùng method/path, và đếm riêng các ca có ghi nhận thủ công.
 - `knownBug` mặc định `null`. Sau xác minh, ghi một object gồm `issue`, `assertionIds` và `reason`, hoặc một mảng các object này khi cùng ca có nhiều Issue. Dùng ID dạng `main:status`, `main:schema` hoặc `<stepId>:<assertionId>` và chỉ gán mỗi assertion cho một Issue. Chế độ skip chỉ bỏ qua assertion đã gắn Issue. Mọi request và các assertion còn lại vẫn chạy.

## Sinh và chạy artifact

Từ `hw06/`, cài dependency đúng lockfile với `npm ci`. Mỗi lần xử lý một API. Khi build API tiếp theo, lấy collection chung hiện hành làm `--collection` và dùng lại cùng đích `--out`; generator thay thế folder của API đang xử lý và giữ `Smoke`, header cấp collection cùng folder API khác.

```powershell
$skill = 'skills/eshop-api-test-generator/scripts'
node "$skill/generate.mjs" validate cases/fr02-login.json

# Chỉ sau audit, bổ sung và có duyệt bộ case
node "$skill/generate.mjs" build cases/fr02-login.json --collection collections/HW06.postman_collection.json --out collections/HW06.postman_collection.json --data-dir data
node "$skill/run-newman.mjs" cases/fr02-login.json --collection collections/HW06.postman_collection.json --environment collections/HW06.Local.postman_environment.json --data-dir data --reports-dir reports
node "$skill/export-excel.mjs" cases/fr02-login.json --results reports/fr02-login/summary.json --out reports/fr02-login/test-cases.xlsx
```

Nếu chưa thực thi, xuất Excel bằng cách bỏ `--results`. Mỗi lượt Newman chỉ chạy một API. Runner tách folder `<api>-requests` và `<api>-csv`, chỉ truyền `--iteration-data` vào folder CSV. Mỗi case dùng đúng một trong hai. `reports/<api>/` có HTML và JSON theo phần, kèm `summary.json` cộng kết quả theo ID. Lưu hoặc đổi thư mục báo cáo khi cần giữ nhiều lượt chạy. HTML giữ URL, các header thông thường, request body và response body để đối chiếu lỗi. Runner loại header `Authorization` và thay giá trị token tìm thấy bằng `[REDACTED]` trước khi lưu HTML. Các báo cáo thô nằm trong thư mục tạm của lượt chạy. JSON ghi kết quả assertion và HTTP.

Lượt local và lượt mặc định đặt `skipKnownBugs=false`. Lượt CI riêng có thể dùng `--skip-known-bugs` khi `CI=true`. Báo cáo ghi riêng số assertion skip và Issue. Runner trả mã lỗi khi có kiểm tra fail hoặc kết quả không đủ. Chỉ dùng base URL loopback của EShop HW06.

 Trong lượt CI dùng `--skip-known-bugs`, `CI_UNSKIP_CASES` nhận danh sách case ID cách nhau bằng dấu phẩy. Assertion đã gắn Issue của các ca này chạy theo oracle gốc. Rebuild collection trước lượt chạy.

Để kiểm plumbing bằng fixture nhỏ, thêm `--fixture` vào các lệnh và dùng input/output dưới thư mục tạm. Chế độ này bỏ ngưỡng số ca, song vẫn kiểm schema, ID, audit khi build và luồng báo cáo.
