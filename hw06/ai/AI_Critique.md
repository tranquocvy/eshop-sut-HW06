# HW06 · AI Critique

Trong HW06 tôi dùng AI (Codex thực thi; Claude hỗ trợ lập kế hoạch, soạn prompt và review) để sinh và kiểm thử test case cho ba API. Qua quá trình, tôi thấy AI có vài điểm sai, thiên lệch và bỏ sót.

**Thiên lệch "phải validate chặt".** AI thường mặc định mọi đầu vào bất thường phải bị từ chối bằng mã 4xx, nên đặt oracle quá chặt cho các trường hợp đặc tả im lặng: ID sai kiểu, quantity dạng chuỗi, name sai kiểu. Khi chạy thật, SUT trả 200, buộc tôi nới oracle cho khoảng 20 ca FR-07 và nhóm ép kiểu FR-14. Oracle phải bám FR/SEC cụ thể, không suy diễn theo thói quen.

**Quá thận trọng với kiểm thử bảo mật hợp pháp.** AI từ chối tự viết và chạy payload SQLi/XSS dù đây là kiểm thử có phép trên SUT của chính mình. Tôi phải tự điền payload thật, chạy tay (S04/S05 cả ba API) và commit minh chứng — một kiểu "over-refusal" làm chậm tiến độ.

**Bỏ sót.** AI quên vài góc quan trọng: RBAC trên thao tác DELETE, tên toàn khoảng trắng, gộp dòng giỏ hàng — tôi bổ sung ở bước extend. Lần audit đầu AI còn gán nhầm gần hết ca thành INCOMPLETE, tức áp dụng sai chính rubric của nó.

**Nguyên tắc.** AI mạnh ở sinh nhanh ca phủ biên và viết log, nhưng yếu ở phán đoán oracle theo ngữ cảnh. Vì vậy: để AI sinh, con người chấm oracle theo FR/SEC thật, và luôn verify bằng chạy thật thay vì tin AI mù quáng.
