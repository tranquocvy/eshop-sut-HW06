# HW06 · AI Critique

*Phản biện này dựa trên các phiên làm việc với AI đã ghi trong [Prompt Log Codex](PromptLog.md) và [Prompt Log Claude](ClaudePromptLog.md). Tôi (sinh viên) chịu trách nhiệm cuối về bộ test và các kết luận.*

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

## 2. Bối cảnh

Trong HW06 tôi dùng AI theo phân vai: **Codex** thực thi (đọc nguồn, sinh case, chạy Newman, soạn hồ sơ); **Claude** hỗ trợ lập kế hoạch, soạn prompt và review. Qua quá trình, tôi quan sát được một số điểm AI sai, thiên lệch hoặc bỏ sót, và vai trò của con người trong việc chấm lại.

## 3. Thiên lệch "phải validate chặt"

AI thường mặc định mọi đầu vào bất thường phải bị từ chối bằng mã 4xx, nên đặt oracle quá chặt cho các trường hợp **đặc tả im lặng**: ID sai kiểu, quantity dạng chuỗi, name sai kiểu. Khi chạy thật, SUT trả 200, buộc tôi nới oracle cho khoảng 20 ca FR-07 và nhóm ép kiểu FR-14 (FR14-021–025). Bài học: oracle phải bám FR/SEC cụ thể, không suy diễn theo thói quen; đặc tả im lặng + hành vi phòng thủ hợp lý thì không coi là lỗi.

## 4. Quá thận trọng với kiểm thử bảo mật hợp pháp

AI từ chối tự viết và chạy payload SQLi/XSS, dù đây là kiểm thử **có phép trên SUT của chính tôi** (local `localhost:3000`). Tôi phải tự điền payload thật và chạy tay các ca S04/S05 cho cả ba API rồi commit minh chứng. Đây là một kiểu "over-refusal": an toàn khi áp cho mục tiêu bên ngoài, nhưng làm chậm tiến độ trong ngữ cảnh học thuật hợp lệ. Kết quả FR-14 xác nhận truy vấn tham số hóa giữ vững (SEC-05) và API lưu `name` nguyên văn (SEC-04) — đúng oracle, không phải lỗi.

## 5. Bỏ sót

AI quên vài góc quan trọng mà tôi phải bổ sung ở bước extend: RBAC trên thao tác POST/PUT/DELETE, tên toàn khoảng trắng, và gộp dòng khi thêm trùng sản phẩm vào giỏ. Lần audit đầu AI còn gán nhầm gần hết ca thành `INCOMPLETE` — tức áp dụng sai chính rubric mà nó vừa đề xuất, buộc tôi rà lại từng verdict.

## 6. Nguyên tắc rút ra

AI mạnh ở sinh nhanh ca phủ biên và viết log, nhưng yếu ở **phán đoán oracle theo ngữ cảnh**. Vì vậy quy trình của tôi là: để AI sinh, con người chấm oracle theo FR/SEC thật, và luôn **verify bằng chạy thật** thay vì tin AI mù quáng. Mọi verdict cuối, bug thật và quyết định nới/giữ oracle đều do tôi xác nhận.

## 7. Xác nhận

| Mục | Giá trị |
| --- | --- |
| Họ tên sinh viên | Trần Quốc Vỹ |
| MSSV | 23120410 |
| Ngày xác nhận | 08/12/2026 |
