# HW06 · Môi trường kiểm thử API

Kiểm tra ngày **06/12/2026 (UTC+7)** trên bản xuất sạch từ commit `046c6c8` của repo HW06. Backend dùng lockfile gốc của SUT tại `85af3ba`. Các quan sát về hành vi đến từ HTTP và log khởi động.

## Môi trường đã xác nhận

| Thành phần | Giá trị |
| --- | --- |
| Hostname của API và Newman | `localhost`, cổng `3000` |
| Base URL | `http://localhost:3000` |
| Tên máy chạy (lệnh `hostname`) | `goyoonjung` |
| Hệ điều hành | Windows 11 Home 64-bit, build 26300 |
| Node.js | 24.14.0 |
| npm | 11.21.0 |
| Newman | 6.2.3 |
| newman-reporter-htmlextra | 1.23.1 |
| Postman Desktop | 11.85.1 x64, xác nhận từ danh sách ứng dụng cài đặt |

## Khởi động bản sạch

SQLite mẫu tại `backend/database.sqlite` được Git theo dõi. Xuất riêng thư mục backend sang thư mục tạm để các lần ghi DB diễn ra trên bản chạy cô lập. Từ gốc repo HW06, chạy trong PowerShell.

```powershell
$hw06Run = Join-Path ([IO.Path]::GetTempPath()) ("eshop-hw06-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $hw06Run | Out-Null
$hw06Archive = Join-Path $hw06Run 'backend.tar'
git archive --format=tar "--output=$hw06Archive" 046c6c8 backend
tar.exe -xf $hw06Archive -C $hw06Run
Set-Location -LiteralPath (Join-Path $hw06Run 'backend')
npm ci
node server.js
```

Thực hiện theo thứ tự và kiểm tra mỗi lệnh hoàn tất trước khi chạy lệnh sau. Giữ terminal chạy `node server.js` mở. Cổng 3000 cần trống trước khi khởi động. Hướng dẫn SUT có bước seed riêng. Với bản này, kiểm tra restart bên dưới xác nhận tiến trình server khởi tạo lại các fixture đã quan sát khi tự khởi động. [Hướng dẫn khởi động của SUT](https://github.com/tranquocvy/eshop-sut-HW06/blob/85af3ba/setup_guide.md)

## Seed và trạng thái giỏ hàng

| Kiểm tra | Kết quả quan sát |
| --- | --- |
| Tài khoản mặc định Admin | `POST /api/login` và `GET /api/users/me` đều trả 200. Danh tính khớp tài khoản trong README, vai trò `admin`. |
| Tài khoản mặc định User | Hai API trên đều trả 200. Danh tính khớp tài khoản trong README, vai trò `user`. |
| `GET /api/products` | 200, 5 sản phẩm. |
| `GET /api/categories` | 200, 3 danh mục. |
| Giỏ của User seed trên bản chạy cô lập | `GET /api/cart` ban đầu có 0 dòng. `POST /api/cart` trả 200 và GET kế tiếp có 1 dòng, số lượng 1. Sau khi restart riêng `node server.js` và đăng nhập lại thành công, GET có 0 dòng. |
| Tài khoản thử mới đăng ký | Đăng ký, đăng nhập và thêm giỏ thành công trước restart. Cùng thông tin đăng nhập trả 401 sau restart. |

Các request smoke đều mang `X-Student-Id`. Khi chỉ khởi động lại `node server.js`, giỏ User seed từ một dòng về rỗng. Một lần kiểm tra riêng cũng xác nhận cùng kiểu restart đưa dữ liệu tài khoản và danh mục thử về trạng thái seed như mô tả bên dưới. Giữ tiến trình backend ổn định giữa các request của một kịch bản giỏ hàng. [Tài khoản mặc định trong README](https://github.com/tranquocvy/eshop-sut-HW06/blob/85af3ba/README.md)

## Restart riêng `node server.js`

Kiểm tra trên bản cô lập đang có 5 sản phẩm và 3 danh mục seed. Đăng ký một tài khoản thử, đăng nhập bằng tài khoản đó và tạo một danh mục bằng token Admin seed. Sau khi xác nhận cả hai fixture, dừng tiến trình đang chạy và chỉ khởi động lại bằng `node server.js`.

| Quan sát | Trước restart | Sau restart |
| --- | --- | --- |
| Đăng nhập bằng cùng thông tin của user mới | 200 | 401 |
| `GET /api/categories` | 4 danh mục, có danh mục thử | 3 danh mục, khớp ID và tên seed. Danh mục thử biến mất. |
| `GET /api/products` | 5 sản phẩm | 5 sản phẩm |

Lần restart này đưa các dữ liệu tài khoản và danh mục đã kiểm về trạng thái seed. Kết quả black-box bao quát các fixture trên và số sản phẩm, nên hành vi của các bảng khác vẫn cần kiểm chứng riêng. Khi thiết kế test cho bản SUT này, khởi động backend tạo một phiên mới cho các fixture đã quan sát. Giữ nguyên tiến trình giữa các bước của cùng một kịch bản.

## Reset DB và giữ tài khoản seed

1. Dừng `node server.js` đang chạy trên bản cô lập. Nếu chạy ở terminal như trên, dùng Ctrl+C.
2. Trong thư mục backend cô lập, chạy lại `node server.js`. Lần xác minh restart ở trên chỉ dùng lệnh này.
3. Xác nhận baseline bằng `GET /api/products` và `GET /api/categories`. Kết quả kiểm là **5 sản phẩm và 3 danh mục**. Tạo lại user thử, token và dữ liệu cần cho kịch bản tiếp theo.

Nếu dùng chung một tiến trình qua nhiều case, dùng tên và tài khoản thử riêng, kiểm tra giỏ ban đầu và xóa danh mục do case tạo bằng ID đã xác minh sau khi kiểm xong. Nếu đã restart ở ranh giới giữa hai nhóm test, kiểm tra baseline rồi tạo fixture mới. Hai loại fixture đã kiểm không cần dọn thủ công sau lần restart đưa chúng về seed.

Dùng Admin và User seed với thông tin đúng trong README để setup và xác minh vai trò. Với chuỗi login sai và lockout FR-02, đăng ký tài khoản riêng và chạy tuần tự theo tài khoản.

## Newman và HTML Extra

Hai gói nằm trong `devDependencies`, ghim phiên bản trong [package.json](package.json) và [package-lock.json](package-lock.json). Dùng cùng lockfile cho local và CI. Từ thư mục `hw06/`, chạy.

```powershell
npm ci
npx --no-install newman --version
npm ls --depth=0
```

Collection [HW06](collections/HW06.postman_collection.json) dùng environment [HW06 Local](collections/HW06.Local.postman_environment.json). Script trước request ở cấp collection đặt `X-Student-Id` từ biến `studentId` và ghi giá trị ra Console.

Từ thư mục `hw06/`, chạy folder Smoke với hai reporter.

```powershell
npx --no-install newman run collections/HW06.postman_collection.json -e collections/HW06.Local.postman_environment.json --folder Smoke -r cli,htmlextra --reporter-htmlextra-export reports/t00-smoke/newman.html
```

Kết quả `GET /api/products` là **200 OK**, **2 assertion pass, 0 fail**. Phần **Request Information** trong [HTML smoke](reports/t00-smoke/newman.html) ghi URL `http://localhost:3000/api/products`. Phần **Request Headers** ghi `X-Student-Id: 23120410`.

## Công cụ xuất PDF

Các bản PDF dùng Markdown nguồn UTF-8, markdown-it-py 4.0.0 để tạo HTML có bảng, Google Chrome headless 158.0.8127.108 để in PDF, và pypdf 6.14.0 để giữ liên kết nội bộ theo đường dẫn tương đối. Lệnh dưới đây chạy từ `hw06/`. [Script xuất PDF](exports/render-pdfs.py)

```powershell
python -m pip install markdown-it-py==4.0.0 pypdf==6.14.0
python exports/render-pdfs.py --chrome 'C:\Program Files\Google\Chrome\Application\chrome.exe'
```

## Phạm vi chưa kiểm

- Phân tích cảnh báo từ npm. Khi cài, npm báo 5 vấn đề dependency ở backend và 21 vấn đề ở bộ công cụ HW06.
