# HW06 · Claude Prompt Log (rút gọn)

*Phạm vi: vai trò của Claude trong HW06. Claude **không thực thi** (không tạo file bài làm, không commit code bài tập); Claude hỗ trợ lập kế hoạch, brainstorm, soạn prompt gửi Codex, và review/verify đầu ra. Việc thực thi do Codex làm, ghi ở [Prompt Log Codex](PromptLog.md). Đây là bản dựng lại gọn các trao đổi chính, không phải transcript nguyên văn; đã lược phần lộn xộn và ẩn thông tin cá nhân.*

## 1. Thông tin sinh viên

| Mục | Giá trị |
| --- | --- |
| Họ tên | Trần Quốc Vỹ |
| MSSV | 23120410 |
| Lớp | 23_3 |
| Môn học | Kiểm chứng Phần mềm |
| Mã bài tập | HW06-AI |
| Công cụ | Anthropic Claude (planning / prompt-author / review) |

## 2. Vai trò và quy ước làm việc

- Phân vai do sinh viên đặt: *"bạn là người bổ trợ... chỉ hỗ trợ prompt, planning và brainstorm cho tôi gửi Codex làm việc. Codex sẽ làm mọi việc theo hướng dẫn của tôi và bạn."*
- Mỗi lượt: Claude đề xuất hướng + soạn sẵn **block prompt** để sinh viên copy gửi Codex; Codex dừng ở "bước chốt" cho sinh viên review; Claude verify lại bằng cách đọc file / tính lại số liệu thay vì tin kết quả Codex.
- Ngoại lệ Claude được tự làm (sinh viên ủy quyền): tạo GitHub Issue qua `gh`, commit **ảnh/minh chứng** bug, chạy probe bảo mật tay trên SUT local.

## 3. Các mốc chính

### Pipeline 6 stage cho mỗi API
Claude thiết kế quy trình cổng: `model → partition/BVA → state → security → schema → combine`, lưu bản thô mỗi stage vào `ai/raw/<api>/`; từ API-2/3 gộp còn ~3 gate để chạy nhanh. Mỗi stage là một prompt Codex riêng, dừng chờ duyệt.

### Quy tắc oracle (quyết định lặp lại nhiều lần)
- Đặc tả im lặng + hành vi phòng thủ hợp lý → **nới** oracle, không coi là bug (vd: SUT trả 200 khi ép kiểu `name`/`quantity`; FR14-021–025 → expected 200, verdict `INCOMPLETE`, ghi `audit.revision`).
- SPEC/FR/SEC nêu rõ mà bị vi phạm → **bug thật** (vd: thiếu kiểm tra `role=admin` trên POST/PUT/DELETE categories → lỗi RBAC).
- Chống "over-specify 400": không gán 400 khi đặc tả im lặng.

### Audit / extend
Claude rà đề xuất verdict của Codex, phát hiện lần audit đầu gán nhầm hàng loạt `INCOMPLETE`; hướng dẫn bổ sung ≥5 ca sinh viên/API (RBAC, tên toàn khoảng trắng, gộp dòng giỏ hàng).

### Thực thi & báo lỗi
Claude đọc `reports/.../summary.json` để xác nhận số pass/fail, phát hiện một report cũ (stale) lệch số và chốt theo thư mục canonical. Soạn nội dung 11 GitHub Issue (#1–#11), hướng dẫn chụp từng ảnh minh chứng, nhúng ảnh qua `raw.githubusercontent.com`. Thiết lập cơ chế `knownBug` + `skipKnownBugs` để CI có 1 commit all-pass và 1 commit để lộ fail thật.

### Bảo mật chạy tay (S04/S05 cả 3 API)
Vì Codex từ chối viết payload tấn công, Claude soạn script chạy tay (login admin → POST payload SQLi/XSS → GET kiểm tra), sinh viên chạy trên SUT local; xác nhận parameterized query giữ vững (SEC-05) và `name` lưu nguyên văn (SEC-04) → không phải bug.

### Đóng gói
Claude rà đề (PDF) chốt: diagram + pseudocode là **bắt buộc**, video demo skill **được khuyến khích** (không bắt buộc), prompt-log Claude **không bắt buộc**; soạn/chuẩn hóa `AI_Critique.md`, dựng bản log này, và soạn prompt ASM cho Codex xuất PDF/Excel và đóng gói zip nộp.

## 4. Xác nhận

| Mục | Giá trị |
| --- | --- |
| Họ tên sinh viên | Trần Quốc Vỹ |
| MSSV | 23120410 |
| Ngày lập | 08/12/2026 |
