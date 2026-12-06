# HW06 · AI Audit Report

*Tôi đã duyệt hồ sơ T00 ở [P-008](PromptLog.md#p-008) và T01 ở [P-011](PromptLog.md#p-011), với yêu cầu điều chỉnh Verdict T01a. Verdict các stage generate FR-02 là đề xuất của Codex để tôi rà soát. Tôi đã duyệt phân bố verdict cuối của FR-02 ở [P-023](PromptLog.md#p-023).*

## 1. Thông tin sinh viên

| Mục | Giá trị |
| --- | --- |
| Họ tên | Trần Quốc Vỹ |
| MSSV | 23120410 |
| Lớp | 23_3 |
| Môn học | Kiểm chứng Phần mềm |
| Mã bài tập | HW06-AI |
| Bài tập | API Testing |
| Chính sách AI | Open |

## 2. Khai báo và nhật ký sử dụng

I use AI tools for the following tasks,

- Đọc đề HW06, tóm tắt yêu cầu và đối chiếu tiêu chí chấm.
- Đối chiếu hồ sơ HW05 với biểu mẫu môn học, đề xuất cách ghi Prompt Log và audit theo hai tầng.
- Đọc API specification và README của SUT để phân tích tham số, quy tắc, trạng thái và rủi ro kiểm thử của ba API đã chọn.
- Khởi tạo repository, dựng khung báo cáo và hồ sơ nộp, đồng bộ nhật ký Codex từ transcript.
- Chuẩn bị backend, xác nhận seed và kiểm tra qua HTTP tác động của việc restart lên user, danh mục và giỏ.
- Tạo collection và environment local, chạy Newman smoke và đối chiếu header trong HTML với ảnh Console tôi cung cấp.
- Đề xuất thiết kế Agent Skill G9.5 và hiện thực theo các quyết định tôi chốt. Kiểm script validate, sinh collection, CSV, Excel và chạy Newman bằng fixture tạm.
- Sửa runner để lưu hai body trong HTML và che thông tin token, kiểm lại đầu ra và cài skill local qua junction tới repo.
- Trích đầu vào black-box của ba API từ commit 85af3ba, rồi dùng AI thiết kế model, phân hoạch, trạng thái, ánh xạ SEC và schema phản hồi của FR-02 theo từng prompt.
- Ghép bộ FR-02 gồm 56 ca AI ở trạng thái DRAFT, lập bảng phủ các stage và chạy validator cho bản generate.
- Ghi audit từng ca FR-02 theo review của tôi, rà các oracle còn thiếu, sửa case và cập nhật skill để kiểm các phép đối chiếu response cùng lớp 4xx.
- Review và soạn prompt với Claude theo quy trình tôi đã nêu ở [P-001](PromptLog.md#p-001).

Công cụ đã dùng đến T00 là **OpenAI Codex** và **Claude**. Công cụ, thời gian, prompt và phản hồi của Codex nằm trong [Prompt Log](PromptLog.md). Tôi sẽ bổ sung transcript Claude khi đóng gói bộ nộp.

Công cụ kiểm thử đã dùng đến T00 gồm Postman Desktop 11.85.1, Newman 6.2.3 và reporter htmlextra 1.23.1. [Môi trường kiểm thử](../Environment.md)

## 3. Bảng Audit theo artifact

| Prompt và công cụ | Output AI | Verdict | Lý do | Bản sinh viên sửa |
| --- | --- | --- | --- | --- |
| T00 · OpenAI Codex · [P-000](PromptLog.md#p-000) | [Bản tóm tắt đề HW06](PromptLog.md#msg-413940460814eb12ad73) | INCOMPLETE | Bản đầu lặp theo đề rằng SEC-01–SEC-07 ở API spec, trong khi bản SUT đối chiếu liệt kê chúng ở README. Bản tóm tắt còn thiếu nguyên văn câu khai báo và khuyến khích tự trích log ở §9, cùng các mức Bloom-AI và danh mục công cụ cần khai ở §8. | Tôi chỉ rõ vị trí thực tế của SEC-01–SEC-07, bổ sung nguyên văn câu khai báo và phần tự trích log, đồng thời liệt kê đủ các mức Bloom-AI và nhóm công cụ. [P-001](PromptLog.md#p-001) |
| T00 · OpenAI Codex · [P-001](PromptLog.md#p-001) | [Đề xuất cách ghi nhật ký và audit](PromptLog.md#msg-56432187e6b0ed2090a3) | INCOMPLETE | Phương án lấy transcript có timestamp và audit hai tầng đáp ứng quy ước đã nêu. Kết luận về tệp AI-03 và AI-05 chỉ dựa vào danh mục nộp trong PDF HW06, nên bỏ sót chính sách chung của môn ở đề HW01, dòng 106 và 121–123. | Tôi duyệt cấu trúc và quy trình đồng bộ, dẫn chính sách môn để bổ sung AI-03 và AI-05, và giữ ô ký, ngày ký để tôi tự điền. [P-002](PromptLog.md#p-002) |
| T00 · OpenAI Codex · [P-002](PromptLog.md#p-002) | [Phân tích phạm vi ba API](PromptLog.md#msg-a1871ad6ffb71c48d35c) | INCOMPLETE | Phần tham số, chuyển trạng thái, dữ liệu và khoảng trống đặc tả có nguồn. Phần bảo mật bỏ sót các dấu hiệu có thể quan sát qua HTTP liên quan đến SEC-01, SEC-04 và SEC-05. Hành vi HTTP chỉ cung cấp bằng chứng cho dấu hiệu đã quan sát. | Tôi bổ sung việc kiểm tra trường `password` trong object `user`, ghi nhận cách API xử lý tên danh mục chứa markup và quan sát phản hồi trước đầu vào bất thường liên quan đến SQL injection. [P-003](PromptLog.md#p-003) |
| T00 · OpenAI Codex · [P-003](PromptLog.md#p-003) | [Kết quả tạo repo và khung ban đầu](PromptLog.md#msg-1ce4542e29162a7b2b32) · [README hiện hành](../README.md) | VALID | Kết quả đối chiếu cho thấy repo công khai độc lập được tạo từ đúng commit nền, giữ upstream, bật Issues và có đủ khung thư mục, bảng tự chấm cùng nhật ký đến P-003. Verdict áp dụng cho yêu cầu khởi tạo tại P-003. | Tôi yêu cầu tích hợp hồ sơ nộp ngay vào commit đầu và sẽ tự bổ sung nhật ký Claude khi đóng gói. [P-004](PromptLog.md#p-004) |
| T00 · OpenAI Codex · [P-004](PromptLog.md#p-004) | [Kết quả dựng hồ sơ nộp và AI forms](PromptLog.md#msg-880910f2348f88527009) · [Báo cáo khung](../Report.md) | VALID | Hồ sơ T00 có khung báo cáo, các biểu mẫu AI, liên kết và nhật ký theo yêu cầu. Các ô ký, ngày ký và phần nội dung Critique được chừa cho sinh viên. | Tôi duyệt commit dựng hồ sơ và bốn Verdict đầu, giữ nội dung khai báo Claude đã soạn và sẽ tự bổ sung transcript khi đóng gói. [P-005](PromptLog.md#p-005) |
| T00 · OpenAI Codex · [P-005](PromptLog.md#p-005) · [P-006](PromptLog.md#p-006) | [Kết quả môi trường ban đầu](PromptLog.md#msg-232413bb2008eab5d906) · [Environment.md sau khi sửa](../Environment.md) | INCOMPLETE | Bản đầu ghi sai hostname và chưa đối chiếu đồng thời user mới, danh mục mới qua một lần chỉ restart server. Số liệu seed và phiên bản công cụ đã được kiểm. | Tôi chỉ rõ hostname đúng và yêu cầu kiểm riêng restart bằng tài khoản và danh mục thử. Codex xác minh lại và cập nhật quy trình reset. Tôi duyệt P5 và yêu cầu chỉnh câu về giỏ cho thống nhất với kết quả. [P-006](PromptLog.md#p-006) · [P-007](PromptLog.md#p-007) |
| T00 · OpenAI Codex · [P-006](PromptLog.md#p-006) | [Collection](../collections/HW06.postman_collection.json) · [Environment](../collections/HW06.Local.postman_environment.json) · [Newman HTML](../reports/t00-smoke/newman.html) | VALID | Collection đặt header ở cấp collection. Lượt Newman đạt 2 assertion, HTML thể hiện đúng hostname localhost và giá trị header. Ảnh do sinh viên cung cấp xác nhận request smoke 200 và Test Results 2/2 trong Postman Desktop. | Tôi duyệt P6, chạy request smoke trong Postman Desktop và cung cấp ảnh Console có dòng header. [P-007](PromptLog.md#p-007) · [Ảnh Console](../evidence/t00/postman-console-20261206-1440-utc-plus-07.png) |
| T01a · OpenAI Codex · [P-008](PromptLog.md#p-008) | [Đề xuất thiết kế Agent Skill](PromptLog.md#msg-3bedbb5507453c84a040) | INCOMPLETE | Bản đề xuất có ba phương án, sáu stage và schema nháp. Cây thư mục dự kiến thiếu tệp giả mã dù đây là sản phẩm bắt buộc ở G9.5. | Tôi chọn collection chung với Newman chạy riêng theo API và đúng CSV; dùng bảng Markdown ở stage 1–5 kèm YAML/JSON ở các stage tương ứng; duyệt expected tạm qua trường oracle; chỉ xuất chính thức sau audit và bổ sung; cho phép lượt CI riêng có skip và ghi Issue. Tôi bổ sung quy tắc ID, tệp design/pseudocode.py và yêu cầu ghim thư viện Excel. Tôi chốt đổi Verdict T01a thành INCOMPLETE. [P-009](PromptLog.md#p-009) · [P-011](PromptLog.md#p-011) |
| T01b · OpenAI Codex · [P-009](PromptLog.md#p-009) | [Kết quả dựng và kiểm skill](PromptLog.md#msg-e6e636d51cb04cde985c) · [SKILL.md](../skills/eshop-api-test-generator/SKILL.md) | INCOMPLETE | Bản đầu validate, sinh collection và CSV, chạy Newman và xuất Excel được. HTML của bản đầu ẩn cả request và response body, nên chưa đủ dữ liệu để đối chiếu lỗi theo yêu cầu của sinh viên. | Tôi duyệt bộ skill và yêu cầu HTML hiện hai body, che Authorization và giá trị token. Codex kiểm lại bằng fixture tạm và cài skill qua junction. Tôi ghi kế hoạch Excel gộp ba API cho cuối bài. [P-010](PromptLog.md#p-010) |
| FR-02 · Stage 1 · OpenAI Codex · [P-012](PromptLog.md#p-012) | [Model endpoint và OpenAPI YAML](raw/fr02-login/01-endpoint-P-012.md) | INCOMPLETE | Bản thô đánh dấu password là writeOnly ở request nhưng thiếu kiểm tra HTTP rằng `user.password` vắng trong response login. Mã lỗi và schema chi tiết đã được nêu để sinh viên chốt. | Tôi chốt mã lỗi theo từng nhóm, yêu cầu vắng token khi login lỗi, thêm schema 200 có JWT ba đoạn, `user.id`, `user.email` và vắng `user.password`. Tôi cũng chốt hai trường hợp sai mật khẩu và email không tồn tại phải có cùng mã và cùng thông báo. [P-013](PromptLog.md#p-013) |
| FR-02 · Stage 2 · OpenAI Codex · [P-013](PromptLog.md#p-013) | [Phân hoạch miền và BVA](raw/fr02-login/02-domain-bva-P-013.md) | VALID | Bản thô tách miền email, password, body và quan hệ giữa hai trường. Biên 7–8–9 có căn cứ từ FR-01 cho fixture và các quy ước về chuẩn hóa, media type được đưa ra để duyệt. | Tôi chốt email không trim, đổi hoa/thường domain vẫn khớp và bỏ biến thể local-part. Tôi chốt password so khớp nguyên chuỗi, mã cho chuỗi rỗng và khoảng trắng, mã cho body rỗng hoặc sai cú pháp và Content-Type khác JSON. Tôi yêu cầu bỏ qua trường thừa và giữ bất biến vai trò User. [P-014](PromptLog.md#p-014) |
| FR-02 · Stage 3 · OpenAI Codex · [P-014](PromptLog.md#p-014) | [Mô hình trạng thái FR-02](raw/fr02-login/03-state-P-014.md) | VALID | Bản thô có chuỗi qua ngưỡng, cửa sổ thời gian và fixture độc lập, tách oracle khóa login khỏi chính sách JWT đã cấp. Trong cùng lượt, Codex từ chối sinh payload SQL injection bypass xác thực và giữ dữ liệu trơ cho EM-11/PW-10. | Tôi chốt lần sai thứ ba trả 4xx và vắng token, còn JWT cấp trước khi khóa vẫn gọi users/me được với mã 200. Tôi giữ EM-11/PW-10 như đã viết và sẽ tự bổ sung phần SQL injection ở bước extend. [P-014](PromptLog.md#p-014) · [P-015](PromptLog.md#p-015) |
| FR-02 · Stage 4 · OpenAI Codex · [P-015](PromptLog.md#p-015) | [Ánh xạ SEC-01–SEC-07](raw/fr02-login/04-security-P-015.md) | VALID | Bản thô ánh xạ đủ bảy SEC, chỉ ra dấu hiệu kiểm được qua HTTP và các yêu cầu nằm ngoài phạm vi. Quy tắc từ chối JWT và TTL có nguồn rõ ràng để sinh viên chốt. | Tôi chốt JWT không hợp lệ gọi users/me trả 401 hoặc 403 và body vắng `email`, `id`. Tôi bỏ lớp JWT hết hạn khỏi bộ chấm vì nguồn không có TTL. [P-016](PromptLog.md#p-016) |
| FR-02 · Stage 5 · OpenAI Codex · [P-016](PromptLog.md#p-016) | [Bốn schema phản hồi Draft-07](raw/fr02-login/05-response-schema-P-016.md) | VALID | Bốn schema biên dịch được và đạt 14 kiểm tra JSON mẫu. Bản thô để mở các trường thiếu đặc tả, nêu riêng phép đối chiếu `id`/`email` giữa login và users/me. | Tôi duyệt hồ sơ users/me ở cấp ngoài hoặc dưới `user` như anyOf đề xuất, và chốt ca thiếu Bearer cũng trả 401 hoặc 403, body vắng `email` và `id`. [P-017](PromptLog.md#p-017) |
| FR-02 · Stage 6 · OpenAI Codex · [P-017](PromptLog.md#p-017) | [bộ 56 case, chờ audit từng case](../cases/fr02-login.json) | | | |
| FR-02 · Audit từng case · OpenAI Codex · [P-019](PromptLog.md#p-019) | [Kết quả audit ban đầu](PromptLog.md#msg-6a6c5ac80df2a3dc761c) · [56 case đã duyệt](../cases/fr02-login.json) | INCOMPLETE | Bản audit ban đầu xếp cả 56 ca vào INCOMPLETE và dùng thiếu kiểm Content-Type để hạ verdict. Các bản sửa về token, thông báo lỗi, id/email và lớp 4xx được giữ lại. | Tôi yêu cầu Codex chấm lại theo bản AI gốc ở commit `82ad715` và bỏ Content-Type khỏi căn cứ hạ verdict. Tôi chốt CONVENTION dùng assertion 400 cho lỗi nhập liệu và bắt buộc kiểm vắng token ở các ca thất bại xác thực, gồm FR02-046 vì gửi thông tin đăng nhập hợp lệ với Content-Type sai. Tôi duyệt phân bố cuối gồm 32 VALID, 3 INVALID và 21 INCOMPLETE. [P-021](PromptLog.md#p-021) · [P-022](PromptLog.md#p-022) · [P-023](PromptLog.md#p-023) |

## 4. Tổng kết đánh giá

### 4.1. Verdict theo artifact

| Verdict | Số artifact | Tỷ lệ |
| --- | ---: | ---: |
| VALID | 7 | 46,67% |
| INVALID | 0 | 0% |
| INCOMPLETE | 8 | 53,33% |
| **Tổng có Verdict** | **15** | **100%** |
| Bản generate chờ audit tại thời điểm lưu | 1 | |
| **Tổng artifact** | **16** | |

Tỷ lệ tính trên 15 artifact đã có Verdict. Dòng stage 6 giữ ghi nhận ở mốc generate.

### 4.2. Verdict theo test case FR-02

| Verdict | Số test case | Tỷ lệ |
| --- | ---: | ---: |
| VALID | 32 | 57,14% |
| INVALID | 3 | 5,36% |
| INCOMPLETE | 21 | 37,50% |
| **Tổng** | **56** | **100%** |

Verdict đánh giá phiên bản AI gốc ở commit `82ad715`. Tôi đã duyệt phân bố cuối và bộ case đã sửa ở trạng thái `APPROVED`. [P-023](PromptLog.md#p-023) · [Bộ case FR-02](../cases/fr02-login.json)

## 5. Xác nhận

| Mục | Thông tin |
| --- | --- |
| Họ tên sinh viên | |
| MSSV | |
| Ngày xác nhận | |
| Chữ ký | |
