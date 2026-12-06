# FR-02 · Stage 6 — Ghép case

Nguồn `P-017`. [Cases JSON](../../../cases/fr02-login.json) là bản DRAFT từ năm đầu vào đã duyệt: [model](../../../inputs/fr02-login/01-endpoint-approved.md), [domain/BVA](../../../inputs/fr02-login/02-domain-bva-approved.md), [trạng thái](../../../inputs/fr02-login/03-state-approved.md), [SEC](../../../inputs/fr02-login/04-security-approved.md) và [schema](../../../inputs/fr02-login/05-response-schema-approved.md).

## Kết quả ghép và validate

Có 56 ca AI, từ FR02-001 đến FR02-056. Trong đó 34 ca CSV có một request và không có bước phụ. 22 ca REQUEST cần fixture, setup, bước quan sát hoặc chuỗi trạng thái. Mỗi fixture đăng ký có tên biến riêng. Mỗi ca có mã P của các stage liên quan và P-017, nguồn oracle, trạng thái DRAFT, ba trường audit null và knownBug null.

Chạy từ thư mục hw06. Validator trả exit code 0.

```text
node skills/eshop-api-test-generator/scripts/generate.mjs validate cases/fr02-login.json
validate: fr02-login, 56 cases
```

## Bảng phủ stage 2

| Lớp | Điều kiện | Case | Ghi chú |
| --- | --- | --- | --- |
| EM-01 | Email hợp lệ đã đăng ký | FR02-001, FR02-017, FR02-018, FR02-035, FR02-036 |  |
| EM-02 | Email hợp lệ chưa đăng ký | FR02-002 | Đối chiếu thông báo với FR02-021. |
| EM-03 | Thiếu email | FR02-003, FR02-040 |  |
| EM-04 | Email null | FR02-004 |  |
| EM-05 | Email rỗng / chỉ có khoảng trắng | FR02-005, FR02-006 |  |
| EM-06 | Email số, boolean, mảng, object | FR02-007–010 |  |
| EM-07 | Email sai cấu trúc | FR02-011–014, FR02-019 |  |
| EM-08 | Khoảng trắng đầu hoặc cuối email | FR02-015, FR02-016 |  |
| EM-09 | Chỉ đổi hoa/thường ở domain | FR02-017 |  |
| EM-10 | Ký tự đặc biệt trong email | FR02-018, FR02-019 | Dấu cộng cần fixture register thành công. Dấu phẩy không trích dẫn dùng cho lớp sai cấu trúc. |
| EM-11 | Văn bản trơ có dấu nháy | FR02-020 | 400/401, vắng token. |
| PW-01 | Mật khẩu đúng của tài khoản | FR02-001, FR02-035, FR02-036 |  |
| PW-02 | Mật khẩu không khớp | FR02-021, FR02-037–039 |  |
| PW-03 | Thiếu password | FR02-022, FR02-040 |  |
| PW-04 | Password null | FR02-023 |  |
| PW-05 | Password số, boolean, mảng, object | FR02-024–027 |  |
| PW-06 | Password rỗng / chỉ có khoảng trắng | FR02-028, FR02-029 | Lần lượt 400 và 401. |
| PW-07 | Thêm dấu cách vào mật khẩu đúng | FR02-030, FR02-031 |  |
| PW-08 | Đổi hoa/thường mật khẩu đúng | FR02-032 |  |
| PW-09 | Ký tự đặc biệt trong password | FR02-001, FR02-033, FR02-035 |  |
| PW-10 | Văn bản trơ có dấu nháy trong password | FR02-034 | 400/401, vắng token. |
| REL-01 | Email và password khớp cùng tài khoản | FR02-001 |  |
| REL-02 | Email có thật với mật khẩu sai | FR02-021 | Dùng cùng giá trị mật khẩu thử với FR02-002. |
| REL-03 | Email chưa đăng ký với cùng mật khẩu sai | FR02-002, FR02-021 | Mã 401 có trong JSON. So sánh giá trị thông báo cần audit/thực thi vì vị trí thông báo chưa được chốt. |
| REL-04 | Email A với mật khẩu B | FR02-039 |  |
| REL-05 | Lỗi cấu trúc một hoặc cả hai trường | FR02-003–014, FR02-022–028, FR02-040 |  |
| REL-06 | Cặp đúng nhưng tài khoản khóa | FR02-050, FR02-051, FR02-054, FR02-055 |  |
| BODY-01 | Object JSON gồm hai trường chính | FR02-001, FR02-002, FR02-021, FR02-050 | Đại diện cho 200, 401 và nhánh 4xx khi khóa. |
| BODY-02 | Object rỗng | FR02-040 |  |
| BODY-03 | Bỏ body hoặc body 0 byte | Chưa có | Folder CSV hiện yêu cầu các dòng thống nhất về việc có body. Không đổi thiếu body thành JSON null, vì null thuộc BODY-04. |
| BODY-04 | JSON cấp ngoài không phải object | FR02-041–045 |  |
| BODY-05 | JSON sai cú pháp | Chưa có | Request schema nhận giá trị JSON và generator gọi JSON.stringify. Chưa có dạng raw body để giữ cú pháp sai. |
| BODY-06 | Content-Type khác JSON | FR02-046 | 400 hoặc 415. |
| BODY-07 | Trường thừa vô hại | FR02-047 | So expected với ca hợp lệ FR02-001. |
| BODY-08 | Trường role thừa, quyền User bất biến | FR02-048 | Dùng nhãn guest không cấp đặc quyền. Chưa có biến thể gửi role đặc quyền. |

- Biên 0/1 của email và mật khẩu có FR02-005/013 và FR02-028/038. Biên hiện diện của key có FR02-003/022/040. Dấu cách đầu/cuối có FR02-015/016/030/031.
- FR02-035–037 dùng mốc 7–8–9 từ FR-01. Ca dài 7 là login nhập chuỗi bị cắt từ mật khẩu đúng dài 8. Ngưỡng đăng ký 8 ký tự chỉ dùng để bố trí fixture. Nguồn không có min/max độ dài riêng cho login.
- Biến thể hoa/thường local-part của email đã bỏ theo P-014.

## Bảng phủ stage 3

| Chuỗi | Điều kiện | Case | Ghi chú |
| --- | --- | --- | --- |
| ST-01 | Hai lần sai chưa khóa | FR02-049 |  |
| ST-02 | Sai thứ ba và lần đúng bị từ chối sau khi khóa | FR02-050 |  |
| ST-03 | Kiểm phía trước mốc 30 giây | FR02-051 |  |
| ST-04 | Kiểm hết khóa | FR02-052 |  |
| ST-05 | Đăng nhập đúng xen giữa hai chuỗi sai | FR02-053 |  |
| ST-06 | Độc lập tài khoản A và B | FR02-054 |  |
| ST-07 | JWT cũ vẫn dùng được khi bị khóa | FR02-055 | Gồm baseline có Bearer, đối chứng thiếu Bearer, xác nhận login bị khóa và kiểm lại bằng đúng JWT cũ. |

Delay của FR02-050/051/052 là 2/24/33 giây, tương ứng cửa sổ đã duyệt. Khi thực thi còn phải đối chiếu mốc HTTP thực tế và khoảng an toàn. Các lượt khóa và mở khóa dùng tài khoản riêng, giữ nguyên tiến trình trong từng chuỗi.

## Bảng phủ stage 4

| SEC | Điều kiện | Case | Ghi chú |
| --- | --- | --- | --- |
| SEC-01 | Vắng user.password | FR02-001 | Được kiểm trong login-200. Cách lưu trong DB ngoài quan sát HTTP. |
| SEC-02 | JWT hợp lệ/không hợp lệ tại users/me | FR02-055, FR02-056 | Xem bảng SEC-02 chi tiết bên dưới. |
| SEC-03 | Bất biến role của User ở login | FR02-048 | Quan sát gián tiếp. API quản trị nằm ngoài phạm vi. |
| SEC-04 | Dữ liệu đặc biệt vô hại qua HTTP | FR02-020, FR02-033 | Không dùng kết quả HTTP thay bằng chứng UI escape. |
| SEC-05 | Không cấp JWT cho dữ liệu trơ bất thường | FR02-020, FR02-034 | Quan sát gián tiếp, không suy ra cách tạo câu truy vấn. |
| SEC-06 | Bất biến user.role khi có trường thừa | FR02-048 | Dùng cùng case với SEC-03. PUT users/me ngoài phạm vi. |
| SEC-07 | OTP | Ngoài phạm vi | Không có endpoint quên hoặc đổi mật khẩu trong API chính hoặc phụ đã duyệt. |

| Nhánh JWT | Điều kiện | Case | Ghi chú |
| --- | --- | --- | --- |
| SEC02-01 | JWT hợp lệ | FR02-055 |  |
| SEC02-02 | Thiếu Bearer | FR02-055 | 401/403, vắng hồ sơ theo P-017. |
| SEC02-03 | Bearer sai cấu trúc | FR02-056 | 401/403, vắng hồ sơ theo P-016. |
| SEC02-04 | JWT không xác thực được nguồn hoặc chữ ký | Chưa có | Chờ fixture âm tính đã được duyệt. Không dùng một chuỗi sai cấu trúc để tính trùng lớp SEC02-03. |
| SEC02-05 | JWT thiếu chữ ký | Chưa có | Chờ fixture âm tính riêng để phân biệt lớp thiếu chữ ký với Bearer sai cấu trúc. |
| SEC02-06 | JWT cấp trước khi khóa | FR02-055 | GET users/me trả 200 theo P-015. |

JWT hết hạn đã được loại khỏi bộ chấm theo P-016.

## Bảng phủ stage 5

| Schema | Điều kiện | Case | Ghi chú |
| --- | --- | --- | --- |
| login-200 | Body login thành công | FR02-001, FR02-017–018, FR02-035–036, FR02-047–056 | Gắn schemaRef. Header Content-Type cần kiểm khi chạy, ngoài JSON Schema body. |
| login-error-json | Body login lỗi khi là JSON | FR02-002–016, FR02-019–034, FR02-037–046, FR02-049–055 | Oracle vắng token đã ghi trong case. Chưa gắn schemaRef vô điều kiện vì runner hiện ép parse JSON cho mọi schemaRef. |
| register-200 | Body register của các fixture | FR02-017–018, FR02-021, FR02-029–039, FR02-049–056 | Gắn schemaRef lên bước setup register. |
| users-me-200 | Hồ sơ 200 cấp ngoài hoặc dưới user | FR02-055 | Schema anyOf đã gắn. So sánh id/email với login cần kiểm riêng khi chạy. |

## Kiểm khi audit trước khi xuất bộ chính thức

- Một số oracle đã duyệt còn cần kiểm theo body thực tế, gồm vắng token khi body lỗi là JSON, vắng email/id ở phản hồi users/me từ chối và cùng thông báo ở FR02-002/021. Runner hiện có kiểm schema/assertion vô điều kiện, còn vị trí và media type của body lỗi chưa cố định.
- FR02-055 có capture id/email từ login và schema anyOf cho users/me. Cần chốt cách xác minh hai giá trị đều khớp tại vị trí hồ sơ thực tế, vì anyOf chỉ kiểm cấu trúc một response.
- BODY-03, BODY-05 và SEC02-04/05 chưa có case vì các giới hạn ở bảng phủ. Không tính các khoảng trống hoặc các bước setup riêng lẻ vào 56 ca.

Chưa build collection, xuất CSV/Excel hoặc chạy Newman. Dừng ở bản DRAFT để sinh viên audit.
