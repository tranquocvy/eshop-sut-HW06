# FR-02 · Stage 3 — Mô hình trạng thái đã duyệt

Duyệt ở `P-015`. Xem [bản stage 3 thô P-014](../../ai/raw/fr02-login/03-state-P-014.md). Căn cứ là [FR-02 và SEC-02](fr-sec.md), [API specification](api-spec.md), [oracle stage 1](01-endpoint-approved.md) và [phân hoạch stage 2 đã duyệt](02-domain-bva-approved.md).

## Trạng thái và chuyển trạng thái

`S0`, `S1` và `S2` lần lượt biểu diễn 0, 1 và 2 lần sai liên tiếp trong mô hình FR-02. `L` biểu diễn tài khoản bị khóa sau lần sai thứ ba. Suy ra trạng thái từ chuỗi request và phản hồi HTTP. Hợp đồng hiện tại cho phép kiểm ngưỡng quan sát được, còn giá trị bộ đếm bên trong từng thời điểm không được API công bố.

| Trước | Hành động | Sau theo mô hình | Quan sát qua HTTP và nguồn |
| --- | --- | --- | --- |
| S0 | Sai mật khẩu lần đầu với body hợp lệ | S1 | 401, vắng token. FR-02 quy định mỗi lần sai tăng đúng 1. CONVENTION P-013 cho mã. |
| S1 | Sai lần hai liên tiếp | S2 | 401, vắng token. Một chuỗi đối chứng dùng thông tin đúng sau hai lần sai để kiểm chưa khóa. FR-02 và P-013. |
| S2 | Sai lần ba liên tiếp | L | 4xx và vắng token. FR-02 quy định vào cửa sổ khóa 30 giây. Lớp 4xx cho chính request trên ngưỡng là CONVENTION P-015. |
| S1 hoặc S2 | Gửi đúng thông tin trước ngưỡng khóa | S0 | 200 và schema thành công đã duyệt. Tiếp tục chuỗi riêng để xác minh các lần sai trước đó không còn được cộng vào chuỗi liên tiếp. FR-02, SPEC §1.2 và P-013. |
| L, còn trong cửa sổ khóa | Gửi đúng thông tin | L tại thời điểm quan sát | 4xx, vắng token. FR-02 và P-013. Tác động của request này lên thời điểm hết khóa chưa được chốt. |
| L, đã qua cửa sổ khóa | Gửi đúng thông tin | Đăng nhập được, chuỗi sai đã gián đoạn | 200 và schema thành công đã duyệt. FR-02, SPEC §1.2 và P-013. Chưa gán giá trị bộ đếm ngay khi hết giờ trước request này. |

## Fixture và cách đo thời gian

- Tạo một tài khoản thử riêng cho mỗi chuỗi, trừ ST-06 cần hai tài khoản riêng. Đăng ký qua `POST /api/register` với email duy nhất và mật khẩu hợp lệ theo FR-01. Xác nhận thông tin đăng nhập đúng và tài khoản hoạt động trước khi bắt đầu chuỗi. Giữ nguyên tiến trình backend và chạy tuần tự trong từng chuỗi.
- Ghi theo đồng hồ đơn điệu mốc gửi request sai thứ ba `t3-send`, mốc nhận response `t3-recv` và hai mốc tương ứng của request kiểm. Hai mốc quanh lần sai thứ ba dùng để đặt khoảng an toàn, vì HTTP không cho biết thời điểm nội bộ chính xác hệ thống bắt đầu khóa.
- **Kiểm ngay khi khóa:** gửi request kiểm sau khoảng **2–5 giây** tính từ `t3-recv`, hoàn tất trước `t3-send + 27 giây`.
- **Kiểm phía trước mốc 30 giây:** gửi khoảng **24–25 giây** sau `t3-recv`, hoàn tất trước `t3-send + 27 giây`. Nếu bị trễ và lỡ khoảng đo thì ghi chưa kết luận, chạy lại với fixture mới.
- **Kiểm phía sau mốc 30 giây:** dùng fixture khác và gửi request đầu tiên sau khi khóa vào khoảng **33–35 giây** tính từ `t3-recv`. Hai cửa sổ kiểm chứng hành vi trước và sau ngưỡng với khoảng an toàn. Kết quả không đo được thời hạn nội bộ chính xác đến từng giây.

## Chuỗi kiểm thử dự kiến

Trong mọi chuỗi, chính lần sai thứ ba phải trả 4xx và vắng token theo P-015.

| ID | Fixture riêng | Chuỗi HTTP | Kết quả cần quan sát |
| --- | --- | --- | --- |
| ST-01 | Tài khoản ngưỡng dưới | Sai → sai → đúng. | Hai lần sai 401 và vắng token. Lần đúng 200. Đây là đối chứng rằng hai lần sai liên tiếp chưa khóa tài khoản. |
| ST-02 | Tài khoản kiểm ngưỡng khóa | Sai → sai → sai → đúng trong cửa sổ 2–5 giây. | Hai lần đầu 401. Lần thứ ba trả 4xx và vắng token. Lần đúng ngay sau đó trả 4xx và vắng token. Đối chiếu với ST-01 để kiểm ngưỡng trên HTTP. |
| ST-03 | Tài khoản kiểm trước hết khóa | Sai ba lần → đúng trong cửa sổ 24–25 giây. | Lần đúng vẫn trả 4xx và vắng token. Giữa lần sai thứ ba và request kiểm, giữ fixture yên để quan sát cửa sổ khóa ban đầu. |
| ST-04 | Tài khoản kiểm hết khóa | Sai ba lần → giữ yên tài khoản → đúng ở mốc 33–35 giây. | Lần đúng trả 200 và schema đạt. Dùng fixture riêng khỏi ST-03 để kết quả không phụ thuộc tác động của một lượt thử khi đang khóa. |
| ST-05 | Tài khoản kiểm tính liên tiếp | Sai → sai → đúng → sai → sai → đúng. | Bốn lần sai trả 401. Hai lần đúng trả 200. Lần đúng xen giữa tách hai chuỗi sai. Một lần đúng còn thành công sau hai lần sai tiếp theo là bằng chứng hành vi reset theo FR-02. |
| ST-06 | Hai tài khoản thử A và B | Sai A → sai B → sai A → sai B → sai A → đúng B → đúng A. | B chỉ có hai lần sai của riêng B và đăng nhập đúng trả 200 trong khi A đang khóa. Đúng A trong cùng cửa sổ trả 4xx, vắng token. Lần sai thứ ba của A trả 4xx, vắng token. |
| ST-07 | Tài khoản kiểm JWT đã cấp | Đăng nhập đúng lấy JWT T0 → gọi `GET /api/users/me` bằng T0 để lấy baseline → sai ba lần → xác nhận thông tin đúng bị từ chối khi khóa → gọi lại users/me bằng đúng T0 trong cùng cửa sổ khóa. | Users/me dùng đúng T0 trả 200 trong lúc tài khoản bị khóa. CONVENTION P-015 coi việc khóa đăng nhập theo FR-02 không thu hồi JWT hợp lệ đã cấp. SEC-02 vẫn áp dụng cho users/me. |

### Đối chứng cho ST-07

Trước khi khóa, xác nhận `GET /api/users/me` chấp nhận T0 và từ chối request đối chứng thiếu Bearer. Nếu request đối chứng cũng trả hồ sơ, ghi rằng lượt đo chưa phân biệt được tác dụng của T0. Sau lần sai thứ ba, xác nhận thông tin đúng bị từ chối với 4xx và vắng token. Nếu login lại thành công, ghi nhận lỗi ngưỡng khóa và dừng kết luận về JWT trong lúc khóa trên fixture đó. Khi đã xác nhận khóa, dùng lại T0 và kiểm users/me trả 200. Ghi lại thời gian và việc có hay không có dữ liệu hồ sơ. Chỉ đối chiếu danh tính nếu response baseline có trường tương ứng. T0 chỉ được giữ trong biến lúc chạy và được che trong minh chứng.
