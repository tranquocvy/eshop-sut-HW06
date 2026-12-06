# FR-02 · Stage 2 — Phân hoạch miền và BVA

Nguồn `P-013`. Căn cứ gồm [model stage 1 đã duyệt](../../../inputs/fr02-login/01-endpoint-approved.md), [API specification §1.2](../../../inputs/fr02-login/api-spec.md) và [FR/SEC](../../../inputs/fr02-login/fr-sec.md). Mỗi lớp thay đổi đầu vào được xét với tài khoản thử chưa khóa và các trường còn lại hợp lệ, trừ khi bảng nêu khác. Mọi phản hồi lỗi phải vắng trường `token`. Các dòng cần duyệt là đề xuất quy ước, chưa dùng làm expected.

## Miền của email

| ID | Lớp | Expected hoặc điều cần duyệt | Nguồn |
| --- | --- | --- | --- |
| EM-01 | Chuỗi đúng định dạng, trùng email đăng ký | 200 nếu mật khẩu khớp và tài khoản chưa khóa. | SPEC §1.2, FR-02. |
| EM-02 | Chuỗi đúng định dạng, chưa đăng ký | 401, so sánh thông báo với lớp sai mật khẩu. | CONVENTION P-013 cho mã, FR-02 và P-013 cho so sánh. |
| EM-03 | Thiếu key `email` | 400. | CONVENTION P-013. |
| EM-04 | `email: null` | 400 vì giá trị khác kiểu chuỗi. | SPEC §1.2 và CONVENTION P-013. |
| EM-05 | Chuỗi rỗng hoặc chỉ có khoảng trắng | 400 vì không có địa chỉ email hợp lệ. Giữ chuỗi rỗng và chuỗi chỉ có khoảng trắng làm hai điểm đại diện. | CONVENTION P-013. |
| EM-06 | Số, boolean, mảng hoặc object | 400. Giữ từng kiểu làm điểm đại diện của lớp sai kiểu. | SPEC §1.2 và CONVENTION P-013. |
| EM-07 | Chuỗi sai cấu trúc email thông thường, như thiếu local-part, thiếu domain, thiếu dấu @ hoặc có khoảng trắng bên trong local-part không trích dẫn | 400. | CONVENTION P-013 cho API. Kiểm định dạng HTML5 trong FR-02 thuộc giao diện. |
| EM-08 | Có khoảng trắng đầu hoặc cuối địa chỉ hợp lệ | Cần duyệt: kiểm chuỗi nguyên trạng và trả 400, hoặc trim trước rồi xử lý theo địa chỉ sau trim. | CONVENTION chưa chốt. |
| EM-09 | Viết hoa ở local-part hoặc domain của email đã đăng ký, đổi từng phần riêng | Cần duyệt cách so khớp với tài khoản gốc. Sau khi chốt, email khớp áp dụng EM-01 và email hợp lệ không khớp áp dụng EM-02. | CONVENTION chưa chốt về chuẩn hóa. |
| EM-10 | Ký tự đặc biệt trong địa chỉ, chọn riêng biến thể địa chỉ thử hợp lệ và biến thể sai cấu trúc | Với địa chỉ đã được chốt là hợp lệ, áp dụng EM-01 hoặc EM-02 theo fixture. Với địa chỉ sai cấu trúc, 400. Phạm vi chấp nhận ký tự đặc biệt chưa được chốt. | FR-01 yêu cầu email hợp lệ khi setup, CONVENTION P-013 cho mã lỗi. |
| EM-11 | Văn bản có hình thức giống cú pháp SQL, dùng dữ liệu trơ như dấu nháy trong văn bản | Dữ liệu phải được xử lý như đầu vào. Nếu sai định dạng, 400. Nếu hợp lệ nhưng chưa đăng ký, 401. Không được cấp token. | SEC-05 là căn cứ chọn lớp, CONVENTION P-013 cho expected quan sát được. |

## Miền của password

| ID | Lớp | Expected hoặc điều cần duyệt | Nguồn |
| --- | --- | --- | --- |
| PW-01 | Chuỗi khớp mật khẩu đã đăng ký | 200 với email đúng và tài khoản chưa khóa. | SPEC §1.2, FR-02. |
| PW-02 | Chuỗi khác mật khẩu của tài khoản, kể cả mật khẩu hợp lệ của một tài khoản khác | 401. | FR-02, CONVENTION P-013. |
| PW-03 | Thiếu key `password` | 400. | CONVENTION P-013. |
| PW-04 | `password: null` | 400 vì khác kiểu chuỗi. | SPEC §1.2 và CONVENTION P-013. |
| PW-05 | Số, boolean, mảng hoặc object | 400. | SPEC §1.2 và CONVENTION P-013. |
| PW-06 | Chuỗi rỗng hoặc chỉ có khoảng trắng | Cần duyệt: coi là thiếu giá trị và trả 400, hoặc coi là chuỗi không khớp và trả 401. Tách riêng hai điểm đại diện. | CONVENTION chưa chốt. |
| PW-07 | Thêm khoảng trắng đầu hoặc cuối vào mật khẩu đúng | Đề xuất so khớp nguyên chuỗi, trả 401. Quy tắc trim chưa có trong hợp đồng. | CONVENTION cần duyệt. |
| PW-08 | Đổi hoa/thường một ký tự của mật khẩu đúng | Đề xuất phân biệt hoa/thường, trả 401. Rule về độ mạnh lúc đăng ký chưa quy định cách login so khớp hoa/thường. | CONVENTION cần duyệt. |
| PW-09 | Có ký tự đặc biệt trong mật khẩu | Dùng mật khẩu có ký tự đặc biệt đã đăng ký để kiểm 200. Đổi một ký tự thành ký tự khác và giữ độ dài để kiểm 401. | FR-01 cho fixture, SPEC §1.2 và CONVENTION P-013 cho kết quả login. |
| PW-10 | Văn bản có hình thức giống cú pháp SQL, dùng dữ liệu trơ chưa từng đặt làm mật khẩu | Xử lý như chuỗi mật khẩu không khớp, 401 và không có token. Phản hồi HTTP chỉ cho thấy hành vi quan sát được. | SEC-05 là căn cứ chọn lớp, CONVENTION P-013 cho mã 401 và vắng token. |

## Biên có căn cứ

| Miền | Điểm đại diện | Phạm vi kết luận |
| --- | --- | --- |
| Hiện diện của từng trường | 0 hoặc 1 lần xuất hiện của key, rồi phân biệt giá trị `null` với chuỗi độ dài 0 và 1 | Điểm chuyển giữa có và thiếu trường trong body. Chuỗi email thông thường độ dài 0 hoặc 1 đều sai định dạng. Với password, độ dài 0 còn chờ duyệt và độ dài 1 khác mật khẩu của fixture đã chọn. |
| Khoảng trắng | Không thêm ký tự hoặc thêm đúng một dấu cách ở đầu hay cuối, thử riêng từng phía | Điểm quanh ranh giới chuẩn hóa nếu Vỹ duyệt quy tắc. |
| Độ dài email login | Không có ngưỡng số ký tự trong spec hoặc FR-02. | Dùng các lớp định dạng EM-05/07. Chưa đặt min/max cho API. |
| Độ dài mật khẩu khi tạo fixture | 7, 8, 9 ký tự ASCII, cố định các điều kiện chữ hoa, chữ thường, số và ký tự đặc biệt có trong FR-01 | FR-01 có ngưỡng tối thiểu 8 cho register. Dùng fixture đã đăng ký ở 8 và 9 để quan sát login với mật khẩu tương ứng. Với fixture có mật khẩu 8 ký tự, rút còn 7 tạo chuỗi không khớp, thuộc PW-02. |
| Độ dài tối đa của mật khẩu login | Chưa có giá trị trong SPEC hoặc FR. | Chưa đặt biên trên làm oracle. |

## Quan hệ giữa các trường

| ID | Email và password | Expected | Nguồn |
| --- | --- | --- | --- |
| REL-01 | Email A đang hoạt động + mật khẩu A | 200, kiểm schema thành công đã duyệt. | SPEC §1.2, FR-02 và P-013. |
| REL-02 | Email A + một mật khẩu sai | 401, vắng token. | CONVENTION P-013. |
| REL-03 | Email chưa đăng ký nhưng đúng định dạng + cùng mật khẩu sai ở REL-02 | 401, vắng token. Dùng cùng body hợp lệ về cấu trúc và so sánh giá trị thông báo giữa REL-02 và REL-03. | CONVENTION P-013 cho mã, FR-02 và P-013 cho so sánh. |
| REL-04 | Email A + mật khẩu đúng của B, với hai mật khẩu khác nhau | 401, vắng token. | FR-02 và CONVENTION P-013. |
| REL-05 | Một trường thiếu, sai kiểu hoặc email sai định dạng, trường kia hợp lệ hoặc cũng lỗi cấu trúc | 400, vắng token. Nếu cả hai cùng lỗi, chưa chốt thứ tự thông báo lỗi. | CONVENTION P-013. |
| REL-06 | Cặp thông tin đúng của tài khoản đang khóa và body hợp lệ | 4xx, vắng token. Chuyển trạng thái và ưu tiên khi có thêm lỗi body sẽ được xét riêng. | FR-02 và P-013. |

Dùng cùng giá trị password và trạng thái chưa khóa cho cặp REL-02/03 để sự khác biệt chính là email có tồn tại hay không. So sánh giá trị thông báo quan sát được, không gắn trước tên trường chứa thông báo.

## Miền của body

| ID | Lớp | Expected hoặc điều cần duyệt | Nguồn |
| --- | --- | --- | --- |
| BODY-01 | JSON object có đúng hai trường theo spec | Chọn 200, 400 hoặc 401 theo lớp tham số, quan hệ và trạng thái. | SPEC §1.2, FR-02, CONVENTION P-013. |
| BODY-02 | JSON object rỗng `{}` | 400 vì thiếu cả hai trường. | CONVENTION P-013. |
| BODY-03 | Bỏ hẳn body hoặc gửi body 0 byte với Content-Type JSON | Đề xuất 400. Ghi hai biến thể riêng để phân biệt thiếu body và có header JSON với payload rỗng. | CONVENTION cần duyệt cho cách xử lý trước khi parse. |
| BODY-04 | JSON hợp lệ nhưng cấp ngoài là `null`, mảng, chuỗi, số hoặc boolean | 400 vì body sai kiểu, khác object đã đặc tả. | SPEC §1.2, CONVENTION P-013. |
| BODY-05 | Nội dung sai cú pháp JSON dù khai Content-Type JSON | Đề xuất 400 và vắng token. | SPEC §1.2 yêu cầu body JSON. Mã parse lỗi là CONVENTION cần duyệt. |
| BODY-06 | Body có định dạng hoặc Content-Type khác JSON | Cần duyệt mã, ví dụ 400 hoặc 415 khi API từ chối media type. | SPEC §1.2 nêu JSON, CONVENTION chưa chốt cho lỗi media type. |
| BODY-07 | Body hợp lệ kèm một trường thường không có trong spec | Cần duyệt bỏ qua trường thừa và xử lý thông tin đăng nhập bình thường, hoặc từ chối body bằng 400. | CONVENTION chưa chốt. |

## Các điểm cần duyệt trước khi ghép case

1. Với email, có trim hai đầu và tách quy tắc hoa/thường cho local-part và domain không? Các ký tự đặc biệt chưa có quy tắc, giữ ở diện khảo sát trừ khi fixture đã xác nhận cách xử lý?
2. Với password, chọn 400 hay 401 cho chuỗi rỗng hoặc chỉ có khoảng trắng? Có chốt so khớp nguyên chuỗi, gồm khoảng trắng và hoa/thường không?
3. Có chốt 400 cho body bỏ trống và JSON sai cú pháp không? Với Content-Type khác JSON, chốt 400, 415 hay giữ để quan sát?
4. Với trường thừa vô hại, bỏ qua hay từ chối bằng 400?
