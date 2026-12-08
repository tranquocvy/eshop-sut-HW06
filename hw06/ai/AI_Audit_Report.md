# HW06 · AI Audit Report

*Tôi đã duyệt hồ sơ T00 ở [P-008](PromptLog.md#p-008) và T01 ở [P-011](PromptLog.md#p-011), với yêu cầu điều chỉnh Verdict T01a. Verdict các stage generate FR-02 là đề xuất của Codex để tôi rà soát. Tôi đã duyệt phân bố verdict cuối của FR-02 ở [P-023](PromptLog.md#p-023). Verdict của artifact extend là đề xuất của Codex. Tôi đã duyệt phân bố verdict của 45 ca FR-07 ở [P-042](PromptLog.md#p-042). Verdict của artifact audit và extend FR-07 là đề xuất của Codex. Tôi duyệt các đầu vào FR-14 qua ba gate. Verdict từng ca FR-14 là đề xuất của Codex để tôi kiểm lại.*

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
- Chạy FR-02 bằng Newman, đối chiếu lượt strict và lượt skip theo từng assertion và ghi kết quả curl do tôi thực thi.
- Dựng GitHub Actions cho FR-02, kiểm hai lượt mẫu và tổng hợp báo cáo CI.
- Thiết kế bộ FR-07 theo sáu stage từ đầu vào black-box và hỗ trợ audit từng ca theo tiêu chí tôi chốt.
- Chuyển năm ca FR-07 do tôi thiết kế sang JSON và ghi kết quả hai ca tôi chạy tay bằng curl.
- Xây model, phân hoạch, trạng thái, SEC và schema FR-14 qua ba gate. Codex ghép 41 ca, giữ bản AI gốc và đề xuất audit từng ca.
- Chuyển năm ca FR-14 do tôi thiết kế sang JSON. Hai ca quan sát bảo mật ở chế độ MANUAL dùng placeholder để tôi tự điền khi chạy tay.
- Chạy FR-14 strict, tách các lỗi fixture do trạng thái danh mục và sửa năm oracle ép kiểu theo quyết định tôi chốt.
- Lập kế hoạch, brainstorm, soạn prompt và review với Claude. [P-001](PromptLog.md#p-001)
- Đối chiếu JSON strict và Issue, ráp Report, README và rà ba biểu mẫu AI. [P-057](PromptLog.md#p-057)

**OpenAI Codex** hỗ trợ thực thi các tác vụ kiểm thử, đọc kết quả Newman và chuẩn bị hồ sơ. **Claude** hỗ trợ plan, soạn prompt và review. Thời gian, prompt và phản hồi của Codex nằm trong Prompt Log Codex; phần hỗ trợ của Claude được dựng gọn trong Prompt Log Claude. [Prompt Log Codex](PromptLog.md) · [Prompt Log Claude](ClaudePromptLog.md) · [AI Disclosure](AI_Disclosure.md)

Công cụ kiểm thử gồm Postman Desktop 11.85.1, Newman 6.2.3 và reporter htmlextra 1.23.1. [Môi trường kiểm thử](../Environment.md)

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
| FR-02 · Stage 6 · OpenAI Codex · [P-017](PromptLog.md#p-017) | [Đầu ra sinh 56 ca AI](raw/fr02-login/06-combine-P-017.md) · [Bộ case gốc ở 82ad715](https://github.com/tranquocvy/eshop-sut-HW06/blob/82ad7159d0c7a23b061a1581e0ec5e09bc04137a/hw06/cases/fr02-login.json) | INCOMPLETE | Bộ 56 ca dùng được làm cơ sở kiểm thử, nhưng còn thiếu assertion vắng token ở nhiều ca lỗi, xử lý oracle chưa nhất quán giữa các ca cùng lớp và phủ SEC-02 còn sơ sài. FR02-018 sai nguồn oracle, còn FR02-020 và FR02-034 sai nhãn kỹ thuật. | Tôi chỉ ra các oracle và nhãn cần sửa trong bước audit [P-019](PromptLog.md#p-019). Ở bước extend, tôi bổ sung năm ca về bộ đếm khóa, thông báo lỗi và SEC-02 ([P-024](PromptLog.md#p-024)) rồi tự thêm hai ca SEC-05 sau khi Codex từ chối đưa payload vào ([P-025](PromptLog.md#p-025) · [P-027](PromptLog.md#p-027)). |
| FR-02 · Audit từng case · OpenAI Codex · [P-019](PromptLog.md#p-019) | [Kết quả audit ban đầu](PromptLog.md#msg-6a6c5ac80df2a3dc761c) · [56 case đã duyệt](../cases/fr02-login.json) | INCOMPLETE | Bản audit ban đầu xếp cả 56 ca vào INCOMPLETE và dùng thiếu kiểm Content-Type để hạ verdict. Các bản sửa về token, thông báo lỗi, id/email và lớp 4xx được giữ lại. | Tôi yêu cầu Codex chấm lại theo bản AI gốc ở commit `82ad715` và bỏ Content-Type khỏi căn cứ hạ verdict. Tôi chốt CONVENTION dùng assertion 400 cho lỗi nhập liệu và bắt buộc kiểm vắng token ở các ca thất bại xác thực, gồm FR02-046 vì gửi thông tin đăng nhập hợp lệ với Content-Type sai. Tôi duyệt phân bố cuối gồm 32 VALID, 3 INVALID và 21 INCOMPLETE. [P-021](PromptLog.md#p-021) · [P-022](PromptLog.md#p-022) · [P-023](PromptLog.md#p-023) |
| FR-02 · Bộ ca sinh viên · OpenAI Codex · [P-024](PromptLog.md#p-024) · [P-025](PromptLog.md#p-025) | [Năm ca được Codex chuyển sang JSON](PromptLog.md#p-024) · [Bộ case FR-02](../cases/fr02-login.json) | INCOMPLETE | Codex chuyển năm ca do sinh viên thiết kế sang schema và bổ sung hỗ trợ cho hai ca users/me. Hai ca kiểm SEC-05 cần sinh viên tự bổ sung sau khi [Codex từ chối đưa payload vào](PromptLog.md#msg-edcd0e17cf19926249c3). Bộ local sau bổ sung qua validate với 63 ca. | Tôi cung cấp oracle và lý do bổ sung cho bảy ca. Tôi tự thêm FR02-S06 và FR02-S07 vào file cases sau lượt từ chối. [P-025](PromptLog.md#p-025) · [P-027](PromptLog.md#p-027) |
| FR-02 · Ánh xạ knownBug · OpenAI Codex · [P-030](PromptLog.md#p-030) | [Bộ case](../cases/fr02-login.json) · [JSON strict](../reports/fr02-known-bugs/strict/fr02-login/summary.json) · [JSON skip](../reports/fr02-known-bugs/skip/fr02-login/summary.json) | VALID | Ánh xạ 41 assertion fail ở 19 ca tới đúng 5 Issue. Khi bật skip, đúng 41 assertion đó được bỏ qua và 281 assertion còn lại vẫn pass. | Tôi duyệt ánh xạ knownBug sau khi so sánh hai lượt Newman. [P-031](PromptLog.md#p-031) |
| FR-02 · Ghi nhận curl thủ công · Sinh viên thực thi, OpenAI Codex ghi biên bản · [P-031](PromptLog.md#p-031) | [Ghi nhận chạy tay FR02-S06 và FR02-S07](../evidence/fr02-sqli-manual-run.txt) | VALID | Biên bản ghi kết quả sinh viên báo cho cả hai ca là HTTP 401, vắng token và pass. Giá trị payload được ẩn trong biên bản. Hai ca dùng chế độ MANUAL. | Tôi tự chạy hai ca bằng curl trên localhost:3000 sau khi Codex từ chối thực thi payload. Tôi báo status và response để ghi vào hồ sơ. [P-031](PromptLog.md#p-031) |
| FR-02 · Pipeline CI · OpenAI Codex · [P-032](PromptLog.md#p-032) · [P-033](PromptLog.md#p-033) | [Workflow GitHub Actions](../../.github/workflows/api-tests.yml) · [Báo cáo CI](../CI_Report.md) | VALID | Hai run GitHub có kết quả đối chiếu được với cùng bộ 61 ca. Run xanh có 42 pass, 0 fail và 19 skip. Run đỏ có đúng một assertion fail ở FR02-046 và vẫn upload HTML. | Tôi yêu cầu chỉ bỏ skip FR02-046 ở commit mẫu đỏ để chạy theo oracle đã duyệt. Sau khi xem đủ hai run, tôi yêu cầu khôi phục workflow all-pass và sẽ chèn hai ảnh Actions. [P-033](PromptLog.md#p-033) · [P-034](PromptLog.md#p-034) |
| FR-07 · Audit từng case · OpenAI Codex · [P-040](PromptLog.md#p-040) | [Kết quả audit ban đầu](PromptLog.md#msg-dfa8a4eacd60ac8f49be) · [45 ca AI gốc](https://github.com/tranquocvy/eshop-sut-HW06/blob/21fa50acfafb4a5c85c3eece8d3964c7d58ec237/hw06/cases/fr07-cart.json) · [45 ca đã duyệt](../cases/fr07-cart.json) | INCOMPLETE | Bản audit đầu ghi sai verdict cho bảy ca SEC-02 vì dùng nguồn của mã HTTP để chấm toàn bộ ca. Các ca cô lập và từ chối JWT đã có assertion phù hợp. FR07-015 vẫn sai nguồn vì mã 200 trong ví dụ spec thuộc login. | Tôi dẫn yêu cầu Bearer và SEC-02 để xếp FR07-033–039 là VALID, ghi 401/403 theo CONVENTION và giữ FR07-015 là INVALID. Tôi duyệt phân bố cuối gồm 37 VALID, 7 INCOMPLETE và 1 INVALID. [P-041](PromptLog.md#p-041) · [P-042](PromptLog.md#p-042) |
| FR-07 · Bộ ca sinh viên · OpenAI Codex · [P-043](PromptLog.md#p-043) · [P-044](PromptLog.md#p-044) | [FR07-S01–S05](../cases/fr07-cart.json) · [Biên bản hai ca chạy tay](../evidence/fr07-cart-manual-run.txt) | INCOMPLETE | Codex chuyển ba ca nghiệp vụ và dựng khung MANUAL cho hai ca SEC-04/SEC-05 với placeholder. Phần đầu vào của hai ca bảo mật do sinh viên thêm ở bản local vì Codex không đưa payload vào artefact công khai. Bộ 50 ca qua validator. | Tôi thiết kế năm ca, tự điền payload cho FR07-S04/S05 và chạy hai ca bằng curl. Tôi báo cả POST và GET đều trả HTTP 200 và GET trả name nguyên văn. Payload thật đã được điền vào bộ cases (FR07-041 markup, FR07-043 SQL trơ) và biên bản chạy tay giữ mã HTTP cùng các trường kết quả đã che giá trị name. [P-043](PromptLog.md#p-043) · [P-044](PromptLog.md#p-044) · [P-045](PromptLog.md#p-045) |
| FR-07 · Ánh xạ knownBug · OpenAI Codex · [P-048](PromptLog.md#p-048) | [Bộ case](../cases/fr07-cart.json) · [JSON strict](../reports/fr07-known-bugs/strict/fr07-cart/summary.json) · [JSON skip](../reports/fr07-known-bugs/skip/fr07-cart/summary.json) | VALID | Lượt strict giữ 21 assertion fail ở đúng 14 ca. Lượt skip bỏ qua đúng 21 assertion đó và 989 assertion còn lại vẫn pass. | Tôi chỉ định Issue theo assertion, tách lỗi số dòng và giá ở FR07-040, và chốt assertion gộp ở FR07-S01 thuộc Issue #7. [P-048](PromptLog.md#p-048) |
| FR-14 · Model đến schema · OpenAI Codex · [P-049](PromptLog.md#p-049)–[P-052](PromptLog.md#p-052) | [Đầu vào đã duyệt](../inputs/fr14-categories/) · [Output stage 1–5](raw/fr14-categories/) | VALID | Model dùng nguồn black-box và oracle đã chốt. Các bảng dẫn lớp đầu vào, chuyển trạng thái, SEC và schema qua ba gate. | Tôi chốt oracle và duyệt tuần tự model, phân hoạch/trạng thái và SEC/schema. [P-050](PromptLog.md#p-050) · [P-051](PromptLog.md#p-051) · [P-052](PromptLog.md#p-052) |
| FR-14 · Bộ ca AI gốc · OpenAI Codex · [P-052](PromptLog.md#p-052) | [Bản AI gốc](raw/fr14-categories/06-cases-P-052.json) · [Bảng phủ](raw/fr14-categories/06-combine-P-052.md) · [Bộ ca sau audit](../cases/fr14-categories.json) | INCOMPLETE | Bộ gốc có 41 ca và qua validator. FR14-002 gắn sai nguồn oracle. FR14-001/031 thiếu so ID khác nhau. FR14-041 thiếu kiểm tên fixture vắng trước khi tạo. | Tôi giao Codex audit sau gate 3. Codex sửa bốn ca và ghi từng thay đổi trong audit.revision. Tôi sẽ rà soát verdict và bản sửa trước khi duyệt bộ ca. [P-052](PromptLog.md#p-052) |
| FR-14 · Bộ ca sinh viên · OpenAI Codex · [P-053](PromptLog.md#p-053) | [FR14-S01–S05](../cases/fr14-categories.json) | VALID | Bộ ca qua validator và có ba chuỗi REQUEST. Hai ca SEC-04/05 dùng placeholder MANUAL theo yêu cầu. Ca trùng tên Laptop ghi nhận số dòng và kiểm giữ seed, với 200 hoặc 4xx. | Tôi thiết kế năm ca bổ sung và chỉ định mã 403 cho DELETE bằng JWT User. Tôi đã tự điền payload và chạy tay FR14-S04/S05 bằng curl: cả hai trả HTTP 200, name lưu nguyên văn và bảng categories còn nguyên các seed (SEC-05 giữ, không injection). [P-053](PromptLog.md#p-053) · [Biên bản chạy tay](../evidence/fr14-categories-manual-run.txt) |
| FR-14 · Thực thi và triage · OpenAI Codex · [P-054](PromptLog.md#p-054) · [P-055](PromptLog.md#p-055) | [JSON lượt đầu](../reports/fr14-categories/before-triage/summary.json) · [JSON lượt cuối](../reports/fr14-categories/summary.json) | VALID | Mỗi lượt dùng seed sạch. Tách 12 ca bị ảnh hưởng bởi thứ tự, nới năm ca ép kiểu name, giữ strict cho 13 ca lỗi SUT. | Tôi yêu cầu giữ strict RBAC và tên thiếu/rỗng. Tôi chốt nới FR14-021–025 khi GET thực tế cho chuỗi không rỗng. [P-055](PromptLog.md#p-055) |
| FR-14 · Ánh xạ knownBug · OpenAI Codex · [P-056](PromptLog.md#p-056) | [Bộ ca](../cases/fr14-categories.json) · [JSON strict](../reports/fr14-known-bugs/strict/fr14-categories/summary.json) · [JSON skip](../reports/fr14-known-bugs/skip/fr14-categories/summary.json) | VALID | Lượt strict tái hiện đúng 23 assertion fail ở 13 ca. Lượt skip bỏ qua đúng 23 assertion đó và 393 assertion còn lại pass. | Tôi chỉ định Issue #9–#11 theo assertion với nguồn từ JSON strict. [P-056](PromptLog.md#p-056) |
| Ráp văn bản HW06 · OpenAI Codex · [P-057](PromptLog.md#p-057) | [Report](../Report.md) · [README](../README.md) · [AI-03](AI_Disclosure.md) · [AI-05](AI_Privacy_Checklist.md) | VALID | Bảng tổng hợp bám ba JSON strict sau triage và liên kết tới 11 Issue. Khai báo phân biệt Codex thực thi và Claude hỗ trợ plan/review. | Tôi định phạm vi ráp văn bản và mức tự chấm. Tôi sẽ rà nội dung, bổ sung transcript Claude và tự viết AI Critique. [P-057](PromptLog.md#p-057) |

## 4. Tổng kết đánh giá

### 4.1. Verdict theo artifact

| Verdict | Số artifact | Tỷ lệ |
| --- | ---: | ---: |
| VALID | 16 | 55,17% |
| INVALID | 0 | 0% |
| INCOMPLETE | 13 | 44,83% |
| **Tổng artifact** | **29** | **100%** |

Tỷ lệ tính trên toàn bộ 29 artifact ở mục 3.

### 4.2. Thống kê test case FR-02

| Nguồn | Số test case | Trạng thái |
| --- | ---: | --- |
| AI | 56 | APPROVED |
| STUDENT | 7 | APPROVED |
| **Tổng** | **63** | |

Validator kiểm được cả 63 ca trong [bộ case FR-02](../cases/fr02-login.json). Newman strict đã chạy 61 ca, tôi chạy tay 2 ca. Tổng kết quả thực thi là 44 pass và 19 fail. Bảng dưới ghi verdict audit của 56 ca AI ở bản generate.

| Verdict | Số test case | Tỷ lệ |
| --- | ---: | ---: |
| VALID | 32 | 57,14% |
| INVALID | 3 | 5,36% |
| INCOMPLETE | 21 | 37,50% |
| **Tổng** | **56** | **100%** |

Verdict đánh giá phiên bản AI gốc ở commit `82ad715`. Tôi đã duyệt phân bố cuối và bộ case đã sửa ở trạng thái `APPROVED`. [P-023](PromptLog.md#p-023) · [Bộ case FR-02](../cases/fr02-login.json)

### 4.3. Thống kê test case FR-07

Tôi duyệt 45 ca AI của FR-07 ở [P-042](PromptLog.md#p-042). Verdict trong bảng đánh giá [bản generate](https://github.com/tranquocvy/eshop-sut-HW06/blob/21fa50acfafb4a5c85c3eece8d3964c7d58ec237/hw06/cases/fr07-cart.json). Phân bố dưới đây đã được cập nhật sau khi tôi chốt cách triage ở [P-047](PromptLog.md#p-047). [Bộ case FR-07](../cases/fr07-cart.json)

| Verdict | Số test case AI | Tỷ lệ |
| --- | ---: | ---: |
| VALID | 24 | 53,33% |
| INVALID | 1 | 2,22% |
| INCOMPLETE | 20 | 44,44% |
| **Tổng** | **45** | **100%** |

Phân bố trước triage là 37 VALID, 7 INCOMPLETE và 1 INVALID. Sau lượt strict, tôi chốt 20 ca AI có oracle quá chặt cho đầu vào đặc tả để mở là INCOMPLETE. Hai ca AI kiểm gộp dòng FR07-032 và FR07-040 giữ expected strict và được chốt VALID. [Lượt trước triage](../reports/fr07-cart/before-triage/summary.json) · [Lượt sau triage](../reports/fr07-cart/summary.json)

Bộ case sau extend gồm **50 ca APPROVED**, trong đó 45 ca AI và 5 ca sinh viên. Hai ca FR07-S04/S05 ở chế độ MANUAL đã được tôi thực thi. Bảng verdict ở trên chỉ tính 45 ca AI. [P-045](PromptLog.md#p-045) · [Biên bản hai ca chạy tay](../evidence/fr07-cart-manual-run.txt)

#### Tham chiếu knownBug của FR-07

| Ca hoặc assertion | knownBug references | Số assertion skip |
| --- | --- | ---: |
| FR07-006, 007, 008, 030, S03 | [#6](https://github.com/tranquocvy/eshop-sut-HW06/issues/6) · Quantity ngoài miền FR-06 | 6 |
| FR07-032, FR07-S01 và FR07-040 `read-cart-for-post-outcome:success-lines` | [#7](https://github.com/tranquocvy/eshop-sut-HW06/issues/7) · Không gộp dòng FR-07 | 8 |
| FR07-020–024, FR07-S02 và FR07-040 `read-cart-for-post-outcome:success-catalog-price-and-quantity` | [#8](https://github.com/tranquocvy/eshop-sut-HW06/issues/8) · Đơn giá hiệu lực theo P-037 | 7 |

Trong FR07-S01, `read-conflicting-merge:merged-row-with-catalog-name-and-price` kiểm hệ quả của việc gộp nên tham chiếu #7. [JSON strict](../reports/fr07-known-bugs/strict/fr07-cart/summary.json) · [JSON skip](../reports/fr07-known-bugs/skip/fr07-cart/summary.json)

### 4.4. Thống kê test case FR-14

Codex đánh giá 41 ca của bộ AI gốc và lưu bản sửa trong JSON. 41 ca AI được chuyển sang APPROVED khi tôi giao thực thi. [Bản AI gốc](raw/fr14-categories/06-cases-P-052.json) · [Bộ case và audit từng ca](../cases/fr14-categories.json)

| Verdict | Số test case AI | Tỷ lệ |
| --- | ---: | ---: |
| VALID | 32 | 78,05% |
| INVALID | 1 | 2,44% |
| INCOMPLETE | 8 | 19,51% |
| **Tổng** | **41** | **100%** |

FR14-002 đổi nguồn oracle thành CONVENTION cho mã và body thành công. FR14-001/031 có thêm kiểm ID mới khác ID trước đó. FR14-041 kiểm tên fixture vắng trong baseline trước khi bắt đầu vòng đời. Hai ca SEC-04/05 dùng literal trơ và chỉ đánh giá dữ liệu quan sát qua HTTP.

Sau bước extend, bộ FR-14 có **46 ca** gồm 41 AI và 5 STUDENT. Ca sinh viên gồm 3 REQUEST và 2 MANUAL. Cả năm có ghi lý do phần phủ bổ sung. Hai ca MANUAL chờ tôi điền giá trị và thực thi. Bảng verdict ở trên tính trên 41 ca AI. [Bộ ca](../cases/fr14-categories.json) · [P-053](PromptLog.md#p-053)

Sau triage, tôi chốt FR14-021–025 là INCOMPLETE vì oracle không tạo ban đầu siết kiểu name khi đặc tả để mở. Codex cập nhật từng ca và kiểm được tên đã ép kiểu bằng GET. Khi hoàn thiện hồ sơ, tôi đã tự chạy hai ca MANUAL FR14-S04/S05 bằng curl. Cả hai đạt oracle lưu tên literal. [P-055](PromptLog.md#p-055) · [Kết quả strict](../reports/fr14-categories/summary.json) · [Biên bản chạy tay](../evidence/fr14-categories-manual-run.txt)

#### Tham chiếu knownBug của FR-14

| Ca | knownBug references | Số assertion skip |
| --- | --- | ---: |
| FR14-038, FR14-S01 | [#9](https://github.com/tranquocvy/eshop-sut-HW06/issues/9) · RBAC FR-12/SEC-03 | 5 |
| FR14-015–020, FR14-026/027, FR14-S02 | [#10](https://github.com/tranquocvy/eshop-sut-HW06/issues/10) · Tên bắt buộc FR-14 | 16 |
| FR14-029/030 | [#11](https://github.com/tranquocvy/eshop-sut-HW06/issues/11) · HTTP 500 khi Content-Type sai | 2 |

FR14-S01 gắn `main:status`, `verify-delete-did-not-change-catalog:fixture-remains` và `verify-delete-did-not-change-catalog:catalog-unchanged`. Verify schema của GET vẫn chạy. [JSON strict](../reports/fr14-known-bugs/strict/fr14-categories/summary.json) · [JSON skip](../reports/fr14-known-bugs/skip/fr14-categories/summary.json)

### 4.5. Tổng hợp verdict test case AI

| Verdict | Số ca AI | Tỷ lệ |
| --- | ---: | ---: |
| VALID | 88 | 61,97% |
| INVALID | 5 | 3,52% |
| INCOMPLETE | 49 | 34,51% |
| **Tổng** | **142** | **100%** |

Codex đối chiếu verdict trong ba file cases với 41, 45 và 56 ca AI đã lưu. Các ca do sinh viên viết được đếm riêng khi thống kê phạm vi. Tại bước thực thi, đối chiếu JSON strict giữ số liệu của lượt sau triage và dẫn riêng lượt ban đầu. Bảng kết quả chung ghi 153 ca Newman và 11 lỗi có Issue. Lượt chạy skip dùng để kiểm ánh xạ assertion, còn các kết quả chạy tay có biên bản riêng. Các bản raw vẫn lưu để so lại từng phán định và thay đổi oracle. [Test Summary](../Report.md#24-test-summary)

## 5. Xác nhận

| Mục | Thông tin |
| --- | --- |
| Họ tên sinh viên | Trần Quốc Vỹ |
| MSSV | 23120410 |
| Ngày xác nhận | 08/12/2026 |
| Chữ ký | Trần Quốc Vỹ |
