# FR-02 · Stage 4 — Ánh xạ SEC-01–SEC-07 đã duyệt

Duyệt ở `P-016`. Xem [bản stage 4 thô P-015](../../ai/raw/fr02-login/04-security-P-015.md). Căn cứ gồm [FR/SEC từ bản SUT 85af3ba](fr-sec.md), [model đã duyệt](01-endpoint-approved.md), [phân hoạch đã duyệt](02-domain-bva-approved.md) và [mô hình trạng thái đã duyệt](03-state-approved.md). API chính là `POST /api/login`. Register dùng cho setup và `GET /api/users/me` dùng để quan sát việc chấp nhận JWT.

## Bảng ánh xạ

| SEC | Mức kiểm qua HTTP | Lý do và giới hạn | Case dự kiến và oracle |
| --- | --- | --- | --- |
| SEC-01 · Mật khẩu lưu dạng plaintext | **Trực tiếp cho dấu hiệu lộ dữ liệu** | Response login cho phép kiểm có lộ trường mật khẩu hay không. Cách lưu mật khẩu trong DB nằm ngoài quan sát HTTP. | **SEC01-01:** Login hợp lệ, 200 và schema thành công đã duyệt. `user.password` phải vắng, kể cả dưới dạng `null`. SEC-01 và quyết định P-003/P-013. |
| SEC-02 · JWT hợp lệ | **Trực tiếp qua users/me** | Endpoint có yêu cầu Bearer theo spec. Có thể kiểm việc nhận hoặc từ chối JWT và việc trả dữ liệu hồ sơ. | **SEC02-01–06** ở bảng dưới. SEC-02 cho hành vi bảo vệ, P-015 cho việc tiếp tục dùng JWT cũ khi tài khoản bị khóa. |
| SEC-03 · Quyền admin | **Gián tiếp qua login** | Có thể quan sát vai trò trả về khi xác thực tài khoản User. API admin nằm ngoài phạm vi FR-02. | **SEC03-01 / BODY-08:** Login hợp lệ của User với trường role thừa xung đột với quyền được cấp, 200 và `user.role = user`. Oracle cho login là CONVENTION P-014. Dùng chung một case với SEC-06. |
| SEC-04 · Escape khi hiển thị | **Gián tiếp qua dữ liệu HTTP** | HTTP cho biết API nhận hoặc trả dữ liệu đặc biệt như thế nào. Yêu cầu escape/không dùng `innerHTML` áp dụng lúc UI render. | **SEC04-01:** Chọn biến thể dữ liệu trơ từ EM-10 hoặc PW-09, dùng dấu câu hoặc markup vô hại. Đối chiếu oracle của lớp tham số tương ứng. Nếu có dữ liệu phản chiếu trong JSON, ghi dạng JSON quan sát được. Việc kiểm render UI nằm ngoài phạm vi FR-02. |
| SEC-05 · Parameterized query | **Gián tiếp qua hành vi từ chối** | Có thể quan sát API xử lý văn bản bất thường và có cấp token hay không. Quan sát này chưa xác nhận cách truy vấn DB được tạo. | **SEC05-01 / EM-11** và **SEC05-02 / PW-10:** Giữ dữ liệu trơ đã duyệt. Kết quả 400 hoặc 401 và vắng token theo CONVENTION P-014. |
| SEC-06 · Client không được đổi role | **Gián tiếp qua login** | SEC-06 nói về cập nhật hồ sơ. Trong phạm vi login, kiểm bất biến role trong response theo BODY-08. | Dùng chung **SEC03-01 / BODY-08**. `user.role` phải hiện diện và giữ `user` trong riêng case này. Schema thành công chung vẫn để mở các trường ngoài `id` và `email`. |
| SEC-07 · Entropy, hạn dùng và dùng một lần của OTP | **Ngoài phạm vi** | Áp dụng cho quên/đặt lại mật khẩu. Các endpoint OTP nằm ngoài danh sách API chính và phụ đã duyệt. | Không lập case OTP trong FR-02. |

## Case dự kiến cho SEC-02

| ID | Điều kiện của JWT hoặc request | Expected | Nguồn |
| --- | --- | --- | --- |
| SEC02-01 | JWT hợp lệ do login của tài khoản thử cấp | Users/me chấp nhận JWT và trả hồ sơ của phiên. Đối chiếu danh tính khi có trường tương ứng trong baseline. | SPEC §2.1 và SEC-02. |
| SEC02-02 | Request thiếu header Bearer | Users/me từ chối và không trả hồ sơ. | SPEC §2.1 và SEC-02. |
| SEC02-03 | Giá trị Bearer sai cấu trúc JWT | 401 hoặc 403 và không trả hồ sơ. Body vắng cả `email` và `id`. | SEC-02, CONVENTION P-016. |
| SEC02-04 | Fixture JWT không xác thực được nguồn cấp hoặc chữ ký | 401 hoặc 403 và không trả hồ sơ. Body vắng cả `email` và `id`. | SEC-02, CONVENTION P-016. |
| SEC02-05 | Fixture JWT thiếu chữ ký | 401 hoặc 403 và không trả hồ sơ. Body vắng cả `email` và `id`. | SEC-02, CONVENTION P-016. |
| SEC02-06 | JWT hợp lệ được cấp trước khi tài khoản bị khóa | Sau khi xác nhận login đang bị khóa, users/me dùng đúng JWT cũ trả 200. Gộp với ST-07. | CONVENTION P-015 và ST-07 đã duyệt. |

JWT hết hạn không thuộc bộ chấm FR-02 theo P-016 vì nguồn chưa công bố TTL.

Spec users/me chưa nêu mã HTTP từ chối. P-016 chốt **401 hoặc 403 và vắng hồ sơ** cho JWT không hợp lệ ở SEC02-03/04/05. Đối với SEC02-02 thiếu Bearer, giữ yêu cầu từ chối và không trả hồ sơ. Mã cụ thể của lớp này chưa được chốt. Case SEC01-01 có thể gộp với ca login thành công, SEC03-01 với BODY-08, SEC05-01/02 với EM-11/PW-10, và SEC02-06 với ST-07 khi ghép case.
