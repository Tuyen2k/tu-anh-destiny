# Đặc tả 2 API cho thiệp cưới (dành cho agent triển khai backend)

Tài liệu này mô tả chính xác những gì trang thiệp (frontend) đã gọi. Frontend **đã xong**, chỉ cần backend khớp với hợp đồng dưới đây rồi điền 2 địa chỉ vào `js/config.js`.

- Trang thiệp: `https://tuyen2k.github.io/tu-anh-destiny/` (static, GitHub Pages, repo `Tuyen2k/tu-anh-destiny`)
- Origin của trang (dùng cho CORS): `https://tuyen2k.github.io` (origin **không có đường dẫn**)
- Ngôn ngữ nội dung: tiếng Việt, UTF-8. Mọi chuỗi có dấu.

## 1. Tổng quan

Chỉ có **2 địa chỉ URL**, nhưng **3 loại dữ liệu**:

| URL cấu hình | Phương thức | Việc | Do ai gọi |
|---|---|---|---|
| `api.saveUrl` | `POST` | Ghi **lời chúc** (`type:"wish"`) | form "Sổ lưu bút" |
| `api.saveUrl` | `POST` | Ghi **xác nhận tham dự** (`type:"rsvp"`) | form "Xác nhận tham dự" |
| `api.listUrl` | `GET` | Lấy **danh sách lời chúc** | lúc mở trang và mỗi lần mở popup lưu bút |

- Không có cách đọc RSVP từ trang. RSVP chỉ ghi, chủ thiệp xem trực tiếp ở nơi lưu dữ liệu.
- Hai URL có thể là hai route của cùng một dịch vụ, ví dụ `POST /save` và `GET /list`.

## 2. API ghi: `POST {saveUrl}`

### Request (frontend gửi đúng như sau)

```
POST {saveUrl}
Content-Type: application/json

<body JSON, UTF-8>
```

Lời chúc:

```json
{ "type": "wish", "name": "Lan", "message": "Chúc hai bạn trăm năm hạnh phúc!", "time": "2026-12-20T02:38:21.597Z" }
```

Xác nhận tham dự:

```json
{ "type": "rsvp", "name": "Minh", "attending": true, "guests": 2, "time": "2026-12-20T02:38:22.841Z" }
```

### Quy tắc trường dữ liệu

| Trường | Áp dụng | Kiểu | Ràng buộc (backend **phải** tự kiểm tra lại) |
|---|---|---|---|
| `type` | cả hai | string | chỉ nhận `"wish"` hoặc `"rsvp"`; khác thì trả 400 |
| `name` | cả hai | string | bắt buộc, sau khi `trim` dài 1–60 ký tự |
| `message` | wish | string | bắt buộc, sau khi `trim` dài 1–300 ký tự; cho phép xuống dòng |
| `attending` | rsvp | boolean | bắt buộc |
| `guests` | rsvp | integer | 0–10. Frontend gửi `0` khi `attending=false`, ngược lại 1–10 |
| `time` | cả hai | string ISO-8601 | **do trình duyệt khách tự gửi, không tin được**; backend nên bỏ qua và ghi giờ máy chủ vào trường riêng (`createdAt`) |

Làm sạch chuỗi: bỏ ký tự điều khiển (trừ `\n`), gộp khoảng trắng đầu/cuối. Frontend hiển thị bằng `textContent` nên không bị XSS, nhưng backend vẫn lưu dạng văn bản thuần, không lưu HTML.

### Response

Thành công: HTTP `200` (hoặc `201`), body JSON:

```json
{ "ok": true }
```

Thất bại: HTTP `4xx` hoặc `5xx`, hoặc HTTP 200 kèm `{ "ok": false }`. Frontend coi cả ba trường hợp là lỗi và hiện "Chưa gửi được, bạn thử lại nhé". Nên trả kèm `{ "ok": false, "error": "mã_lỗi" }` để dễ gỡ lỗi (frontend không đọc `error`).

| Tình huống | Mã HTTP |
|---|---|
| Hợp lệ | 200 |
| JSON hỏng, thiếu trường, quá dài, `type` lạ | 400 |
| Body > 2 KB | 413 |
| Gửi quá nhanh (xem mục 5) | 429 |
| Lỗi lưu trữ | 500 |

## 3. API đọc: `GET {listUrl}`

Request: không có query, không có header đặc biệt. Frontend gọi với `cache: 'no-store'`.

Response `200`, `Content-Type: application/json`, **chỉ gồm lời chúc** (không lẫn RSVP), **mới nhất ở trên cùng**:

```json
[
  { "name": "Lan",  "message": "Chúc hai bạn trăm năm hạnh phúc!", "time": "2026-12-20T02:38:21.597Z" },
  { "name": "Minh", "message": "Mãi bên nhau nhé", "time": "2026-12-19T15:10:00.000Z" }
]
```

- `time` là giờ **máy chủ** lúc nhận (ISO-8601, UTC). Frontend hiển thị "vừa xong / x phút trước / dd/mm/yyyy".
- Chỉ trả 3 trường `name`, `message`, `time`. **Không** trả IP, id nội bộ, dữ liệu RSVP.
- Frontend cũng chấp nhận bọc dạng `{ "data": [...] }` hoặc `{ "items": [...] }`, nhưng nên trả mảng trần.
- Danh sách rỗng: trả `[]`.
- Giới hạn: trả tối đa **200** lời chúc mới nhất (frontend không phân trang, popup tự cuộn).
- Lỗi hoặc không phải HTTP 2xx: popup hiện "Chưa tải được lời chúc", trang vẫn chạy bình thường.

Có thể cache ngắn ở CDN (`Cache-Control: public, max-age=15`), vì sau khi khách gửi lời chúc, frontend tự thêm lời chúc đó lên đầu danh sách ngay, không chờ API.

## 4. CORS (bắt buộc, lỗi này chặn mọi lần gửi)

Vì request `POST` dùng `Content-Type: application/json`, trình duyệt gửi trước một request thăm dò:

```
OPTIONS {saveUrl}
Origin: https://tuyen2k.github.io
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type
```

Backend phải trả `204` (hoặc 200) cho `OPTIONS` với các header:

```
Access-Control-Allow-Origin: https://tuyen2k.github.io
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
Access-Control-Max-Age: 86400
```

Và **mọi** response thật (cả `POST` lẫn `GET`, cả lỗi 4xx/5xx) cũng phải có `Access-Control-Allow-Origin`, nếu không trình duyệt giấu response và frontend báo lỗi dù server đã lưu được.

- Cho phép thêm origin `http://localhost:8765` khi phát triển cục bộ (tùy chọn).
- Không dùng `*` kèm credentials; frontend không gửi cookie, nên không cần `Allow-Credentials`.
- **Cảnh báo nền tảng:** Google Apps Script Web App **không trả lời `OPTIONS`**, nên không dùng được với `application/json`. Nếu chọn Apps Script thì phải báo chủ dự án sửa frontend để gửi `Content-Type: text/plain;charset=utf-8` (body vẫn là chuỗi JSON, không gây thăm dò). Đừng tự ý đổi hợp đồng ở phía backend mà không báo.

## 5. Chống lạm dụng (trang công khai, ai cũng gửi được)

Frontend chỉ chặn nhẹ (15 giây/lần cho mỗi loại, nút bị khóa khi đang gửi). Phía backend phải tự chặn:

1. **Giới hạn tốc độ** theo IP: tối đa 5 request ghi mỗi phút và 30 mỗi giờ. Vượt thì `429`.
2. **Giới hạn kích thước** body 2 KB, độ dài trường như bảng ở mục 2.
3. **Chống trùng**: cùng IP + cùng `name` + cùng `message` trong 10 phút thì coi là gửi lặp, trả `{ "ok": true }` nhưng không lưu thêm.
4. **Lọc rác** (tùy chọn): từ chối `message` chứa URL (`http://`, `https://`, `www.`) hoặc quá nhiều ký tự lặp.
5. **Không ghi log nội dung nhạy cảm**; chỉ lưu tên và lời chúc khách tự nhập. IP chỉ dùng để giới hạn tốc độ, không lưu kèm bản ghi (hoặc băm một chiều).
6. Không đặt bí mật (token GitHub, khóa DB) trong frontend. Mọi bí mật nằm ở biến môi trường của backend.

## 6. Mô hình dữ liệu gợi ý

Hai bộ sưu tập/bảng/tab riêng:

`wishes`: `id`, `name`, `message`, `createdAt` (giờ máy chủ), `ipHash` (tùy chọn)
`rsvps`: `id`, `name`, `attending` (bool), `guests` (int), `createdAt`, `ipHash` (tùy chọn)

`GET {listUrl}` đọc `wishes`, sắp xếp `createdAt` giảm dần, lấy 200, map ra đúng 3 trường.

Chủ thiệp cần xem được tổng số khách: nơi lưu `rsvps` nên dễ xem hoặc xuất (bảng tính, file). Nếu cần endpoint tổng hợp cho chủ thiệp thì làm **route riêng có khóa bí mật**, không để lộ qua trang.

## 7. Gợi ý nền tảng (chủ dự án chọn, agent không tự quyết)

| Lựa chọn | Phù hợp khi | Lưu ý |
|---|---|---|
| Cloudflare Worker + KV hoặc D1 | muốn miễn phí, ổn định, xử lý CORS và giới hạn tốc độ dễ | KV là eventually consistent, D1 (SQL) tiện cho sắp xếp |
| Cloudflare Worker ghi file trong repo GitHub (Contents API) | chủ thiệp muốn dữ liệu nằm trong repo dưới dạng file text (đã nói ở đầu dự án) | token GitHub chỉ có quyền ghi một repo, nằm ở biến bí mật của Worker. Mỗi lần ghi là một commit, nếu hai người gửi cùng lúc có thể lỗi xung đột `sha` nên phải thử lại. Trang tĩnh GitHub Pages cập nhật chậm vài chục giây nên `GET` nên đọc qua API chứ không đọc file Pages |
| Google Apps Script + Google Sheet | muốn xem dữ liệu bằng bảng tính | không có `OPTIONS` (xem mục 4), cần đổi frontend sang `text/plain` |

## 8. Nối vào frontend

Sau khi backend chạy, sửa `js/config.js`:

```js
api: {
  saveUrl: 'https://<host>/save',
  listUrl: 'https://<host>/list'
},
```

Để trống cả hai thì trang chạy "chế độ thử": lời chúc chỉ lưu trong trình duyệt của người gửi. Không cần sửa mã khác. Sau khi sửa file, commit và đẩy lên nhánh `main` thì GitHub Pages tự cập nhật.

## 9. Kiểm thử chấp nhận (agent chạy trước khi báo xong)

Thay `$S` và `$L` bằng hai địa chỉ thật.

```bash
O=https://tuyen2k.github.io

# 1. Thăm dò CORS: phải 200/204 và có đủ 3 header Allow-*
curl -si -X OPTIONS "$S" -H "Origin: $O" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type"

# 2. Ghi lời chúc hợp lệ: 200, {"ok":true}, có Access-Control-Allow-Origin
curl -si -X POST "$S" -H "Origin: $O" -H "Content-Type: application/json" \
  -d '{"type":"wish","name":"Test","message":"Chúc mừng hạnh phúc","time":"2026-01-01T00:00:00Z"}'

# 3. Ghi RSVP hợp lệ: 200
curl -si -X POST "$S" -H "Origin: $O" -H "Content-Type: application/json" \
  -d '{"type":"rsvp","name":"Test","attending":true,"guests":2,"time":"2026-01-01T00:00:00Z"}'

# 4. Đọc danh sách: mảng, lời chúc Test ở đầu, chỉ có name/message/time, KHÔNG có RSVP
curl -s "$L" -H "Origin: $O"

# 5. Dữ liệu xấu: phải 400 (và vẫn có header CORS)
curl -si -X POST "$S" -H "Origin: $O" -H "Content-Type: application/json" -d '{"type":"hack","name":"x"}'
curl -si -X POST "$S" -H "Origin: $O" -H "Content-Type: application/json" -d '{"type":"wish","name":"","message":"x"}'
curl -si -X POST "$S" -H "Origin: $O" -H "Content-Type: application/json" -d '{"type":"wish","name":"a","message":"'"$(head -c 400 /dev/zero | tr '\0' 'a')"'"}'

# 6. Giới hạn tốc độ: gửi liên tiếp 8 lần trong vài giây, từ lần thứ 6 phải 429
# 7. Dọn: xóa các bản ghi "Test" khỏi nơi lưu
```

Tiêu chí đạt:
- Cả 7 bước đúng như mô tả; `time` trong `GET` là giờ máy chủ, không phải giờ trong body.
- Mở `https://tuyen2k.github.io/tu-anh-destiny/` (sau khi điền config): gửi một lời chúc, mở popup (nút sách cạnh "GỬI LỜI CHÚC"), thấy lời chúc; tải lại trang vẫn còn lời chúc đó.
- Tắt API thử: trang vẫn hiện bình thường, form báo "Chưa gửi được, bạn thử lại nhé".

## 10. Phạm vi ngoài hợp đồng hiện tại (không làm trừ khi chủ dự án yêu cầu)

- Trang chưa gửi thông tin "khách đến từ link nhà trai hay nhà gái" (`?nha=gai`). Nếu cần thống kê RSVP theo nhà thì phải thêm trường `side` ở frontend, chưa có.
- Không có đăng nhập, sửa hoặc xóa lời chúc từ trang. Chủ thiệp tự quản trị ở nơi lưu dữ liệu.
- Không gửi email hoặc thông báo khi có lời chúc hoặc RSVP mới.
