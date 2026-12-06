# HW06 · AI Audit Report

*T00. Tôi đã duyệt bốn Verdict đầu ở [P-005](PromptLog.md#p-005). Ba Verdict còn lại do Codex đề xuất để tôi rà soát.*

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

## 4. Tổng kết đánh giá

| Verdict | Số artifact | Tỷ lệ |
| --- | ---: | ---: |
| VALID | 3 | 42,86% |
| INVALID | 0 | 0% |
| INCOMPLETE | 4 | 57,14% |
| **Tổng** | **7** | **100%** |

## 5. Xác nhận

| Mục | Thông tin |
| --- | --- |
| Họ tên sinh viên | |
| MSSV | |
| Ngày xác nhận | |
| Chữ ký | |
