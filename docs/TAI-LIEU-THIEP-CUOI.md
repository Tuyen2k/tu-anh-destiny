# Tài liệu thiệp cưới online — Anh Tú & Nguyễn Ánh

Tổng hợp từ việc quét trang mẫu (theme "minimalism dark red") và những gì đã triển khai.
Mã nguồn viết lại hoàn toàn bằng HTML/CSS/JS thuần, không build, chạy thẳng trên GitHub Pages.
Hoa, phong bì, tim đều vẽ bằng SVG/CSS. Không dùng lại ảnh trang trí hay mã của trang mẫu.

## 1. Cấu trúc thư mục

```
index.html            Trang duy nhất (meta, nội dung)
css/style.css         Toàn bộ giao diện + animation
js/config.js          CẤU HÌNH: 2 API, nhạc, tài khoản quà mừng, thứ tự ảnh
js/app.js             Logic: mở thiệp, album 3D, đếm ngược, lịch, RSVP, lưu bút, quà mừng
images/NN.webp        30 ảnh đã nén (1600px) + NN-s.webp (640px, dùng cho album)
og-image.jpg          Ảnh xem trước 1200×630 khi chia sẻ (216 KB)
icons/                favicon 48, 192, 512, apple-touch-icon 180
manifest.json         Cài thiệp lên màn hình chính
scripts/set-site-url.js   Đặt link thật vào các thẻ meta
assets/music.mp3      (chưa có) nhạc nền, bạn tự thêm
```

## 2. Các phần của thiệp (theo thứ tự cuộn)

| # | Phần | Nội dung |
|---|------|----------|
| 0 | Màn hình phong bì | Nền gradient đỏ rượu `#6e1a20→#380a0e`, tim rơi, thẻ kem có tên, ngày, "Thân Mời", nút "Mở thiệp". Có link riêng `?to=Tên khách` thì hiện "Thân mời Tên khách" |
| 1 | Hero | "SAVE THE DATE", phong bì CSS có ảnh cặp đôi nhô ra, dấu sáp vàng hình tim, tên to |
| 2 | Thông tin lễ cưới | Thẻ đỏ: hai họ, "Trân trọng báo tin", tên chú rể/cô dâu, lễ tại tư gia nhà trai, 11:00 Chủ nhật, 17/01/2027, 10/12 Bính Ngọ |
| 3 | Album ảnh | 30 ảnh dạng thẻ 3D, tự chạy 4,2 giây, vuốt để chuyển, chạm vào ảnh giữa để xem phóng to |
| 4 | Thông tin tiệc | Giờ, ngày, đếm ngược theo giây, lịch tháng 1/2027 có trái tim ở ngày 17, "Thêm vào lịch" |
| 4b | RSVP | Tên, "Tôi sẽ đến / không thể đến", số khách (chỉ hiện khi đến) |
| 5 | Bản đồ | Google Maps nhúng theo toạ độ nhà chú rể (Plus Code `28XF+JH3` = 21.049012, 105.323922), nút "Chỉ đường" |
| 6 | Sổ lưu bút | Form tên + lời chúc, nút gửi, và một nút sách có huy hiệu số lời chúc. Bấm nút này mở popup danh sách lời chúc đã lưu |
| 7 | Hộp quà mừng | Hai phong bì đỏ nghiêng, chữ "Nhấn để mở". Bấm vào mở popup có hai tab Chú rể / Cô dâu, mã QR VietQR, nút sao chép số tài khoản |
| 8 | Lời cảm ơn | Chữ "Trân trọng cảm ơn!" |

## 3. Animation và hành vi

- Tim rơi (`ambient-fall`, 16 trái ở màn phong bì, 10 trái trong thiệp), tốc độ và độ lắc ngẫu nhiên.
- Thẻ bìa vào bằng `cardIn`, tim tròn đập (`beat`), nút "Mở thiệp" có vòng sáng (`pulse`).
- Bấm "Mở thiệp": thẻ phóng to và mờ dần, lớp phủ mờ đi, nhạc bắt đầu (nếu có).
- Phong bì hero lơ lửng nhẹ (`floaty`), ảnh trượt lên khi vào trang (`photoIn`).
- Từng khối hiện dần khi cuộn tới (IntersectionObserver).
- Album 3D: `translateX/translateZ/rotateY` theo khoảng cách tới ảnh giữa, chuyển 0,7 giây, dừng khi tab ẩn.
- Tự tôn trọng chế độ "giảm chuyển động" của hệ điều hành.
- Khi tab bị ẩn, nhạc tạm dừng, quay lại thì chạy tiếp.

## 4. Thẻ meta cho mạng xã hội (quan trọng)

Facebook, Zalo, Messenger không chạy JavaScript khi lấy bản xem trước, nên mọi thẻ nằm sẵn trong `index.html`:

| Thẻ | Giá trị |
|-----|---------|
| `og:title` | Anh Tú & Nguyễn Ánh |
| `og:description` | Thân mời quý khách đến dự lễ cưới của Anh Tú & Nguyễn Ánh \| Chủ Nhật, 17 tháng 1, 2027 \| 122, ngã ba Hồng Ninh, Ba Vì, Hà Nội |
| `og:image` | `<link-thật>/og-image.jpg`, 1200×630, JPEG, 216 KB |
| `og:image:width/height/type/alt` | 1200 / 630 / image/jpeg / mô tả |
| `og:url`, `canonical` | link thật |
| `og:locale` | vi_VN |
| `twitter:card` | summary_large_image (+ title, description, image) |
| JSON-LD `Event` | tên sự kiện, 2027-01-17T11:00+07:00, địa điểm |

**Bắt buộc:** `og:image` và `og:url` phải là link tuyệt đối. Trong `index.html` đang để chỗ trống `__SITE_URL__`.
Sau khi biết link GitHub Pages, chạy:

```
node scripts/set-site-url.js https://TEN-GITHUB.github.io/TEN-REPO/
```

**Làm mới bản xem trước (Facebook/Zalo lưu đệm):**
- Facebook: dán link vào https://developers.facebook.com/tools/debug/ rồi bấm "Scrape Again".
- Zalo: thêm đuôi `?v=2` vào link khi gửi để buộc tải lại.
- Link riêng từng khách (`?to=...`) vẫn dùng cùng ảnh xem trước, chỉ phần mở thiệp hiện tên khách.

## 5. Ảnh

- Gốc 30 ảnh = 464 MB, đã nén còn **4,9 MB** (WebP, cạnh dài 1600px, chất lượng 80).
- Album dùng bản nhỏ 640px, chỉ khi phóng to mới tải bản 1600px.
- `images/anh_meta.jpg` là ảnh gốc để làm ảnh chia sẻ. Đã đưa vào `.gitignore` để không đẩy lên GitHub (file nặng).

## 6. Hai API (bạn cung cấp sau)

Điền vào `js/config.js`:

```js
api: { saveUrl: 'https://...', listUrl: 'https://...' }
```

- **Lưu** — `POST saveUrl`, `Content-Type: application/json`
  - Lời chúc: `{ "type":"wish", "name":"...", "message":"...", "time":"ISO" }`
  - RSVP: `{ "type":"rsvp", "name":"...", "attending":true, "guests":2, "time":"ISO" }`
  - Trả `{ "ok": true }`. Trả lỗi hoặc `{"ok":false}` thì trang báo "Chưa gửi được".
- **Lấy** — `GET listUrl` trả mảng `[{ "name","message","time" }]`, mới nhất trước (cũng nhận `{data:[...]}` hoặc `{items:[...]}`).
- API phải bật CORS cho domain GitHub Pages, giới hạn độ dài, và chặn gửi rác.
- Khi để trống, thiệp chạy chế độ thử: lời chúc chỉ lưu trong trình duyệt của người gửi.
- Trang tự chống gửi dồn (15 giây/lần cho mỗi loại) và hiển thị nội dung bằng `textContent` nên không bị chèn mã.

## 7. Triển khai GitHub Pages

1. Tạo repo, đẩy toàn bộ thư mục này lên nhánh `main`.
2. Settings → Pages → Source: `Deploy from a branch`, `main` / `/ (root)`.
3. Có link rồi thì chạy `node scripts/set-site-url.js <link>` và đẩy lại.
4. Thêm nhạc: đặt `assets/music.mp3` (nên dưới 3 MB). Không có file thì nút nhạc tự ẩn.
5. Gửi thử link vào Zalo/Messenger để kiểm tra bản xem trước.

## 8. Đã kiểm thử

Chạy trên Chrome giả lập điện thoại 420px: mở thiệp, cuộn hết trang, RSVP, gửi lời chúc (chuỗi HTML bị vô hiệu), mở hộp quà và chuyển tab, mở phóng to ảnh. Không có lỗi JavaScript.
Chưa kiểm thử: nhạc (chưa có file), API thật, Zalo/Facebook thật (cần link công khai).

## 9. Màn hình lớn và ảnh trang trí

- Từ 900px trở lên thẻ rộng 960px (từ 1280px là 1040px), phong bì hero phóng to, album 3D rộng hơn, các khối nội dung canh giữa tối đa 700-760px.
- Hoa, tòa nhà nền (images/theme/castle.svg) và phong bì quà mừng là hình tự vẽ của dự án.
- Muốn dùng ảnh trang trí có giấy phép của bạn: thả vào images/theme/ đúng tên castle-background.webp, lower-decoration.webp, gift-envelope.webp. Trang tự nhận và thay hình vẽ, không cần sửa mã.


## 10. Đối chiếu lần 2 với trang mẫu

- Chữ nội dung dùng Times New Roman như mẫu, tên dùng Viaoda Libre, tháng trên lịch dùng Pattaya.
- Nút nhạc nền: tròn, góc dưới phải, thanh equalizer nhấp nháy khi đang phát (chỉ hiện khi có file nhạc).
- Trong thiệp không còn tim rơi (chỉ giữ ở màn phong bì), giống mẫu.
- Album: ảnh dọc 2:3 có viền trắng, ảnh hai bên nghiêng 3D.
- Ảnh phong bì quà có giấy phép (nếu có) đặt tại images/theme/gift-envelope.webp.


## 11. Lazy load

- Lúc mở trang chỉ tải 7 ảnh (ảnh phong bì ở đầu thiệp, hoa, tòa nhà nền, icon), còn lại tải khi cuộn tới.
- Album: chỉ bắt đầu tải khi cuộn gần tới, mỗi lần chỉ tải 7 ảnh quanh ảnh đang hiển thị. Ảnh phóng to chỉ tải khi bấm vào.
- Nền giấy sổ lưu bút, tòa nhà ở bản đồ và lời cảm ơn là ảnh nền CSS nên được tải bằng IntersectionObserver (thêm lớp `near` khi còn cách khoảng 700px).
- Ảnh phong bì quà, bản đồ và nhạc nền đều chỉ tải khi cần.

## 12. Link nhà gái và nhạc nền

- Link nhà trai (mặc định): `.../tu-anh-destiny/`. Link nhà gái: `.../tu-anh-destiny/?nha=gai` (cũng nhận `?side=bride`). Có thể kèm tên khách: `?nha=gai&to=Chị Lan`.
- Nhà gái: cô dâu và nhà gái lên trước (bìa, tên đầu thiệp, hai họ, tên đầy đủ "Nguyễn Thị Ánh"), "TƯ GIA NHÀ GÁI", 07:00 cùng ngày (đếm ngược, lịch, thêm vào lịch), địa chỉ và bản đồ nhà gái, tab quà mừng cô dâu lên trước.
- Mọi thông số nhà gái nằm trong `brideEvent` ở `js/config.js`.
- Lưu ý: thẻ meta (ảnh/mô tả khi chia sẻ) là tĩnh nên dùng chung cho cả hai link, mô tả đang là giờ và địa chỉ nhà trai.
- Nhạc: `assets/music.mp3` (3,7 MB, 3:55). Nút tròn góc dưới phải bật/tắt nhạc và báo "Đã bật/tắt nhạc".

## 13. API đã kết nối

- Backend: Cloudflare Worker `https://hrm-solution.tuyen4835.workers.dev/api/exception-configs/wedding/{save,list}`. Tài liệu triển khai nằm ở repo `Tuyen2k/HRM-Solution`, nhánh `production-backend`, file `docs/wedding-api.md`. Hợp đồng gốc: `docs/API-SPEC.md`.
- CORS của API chỉ cho phép `https://tuyen2k.github.io` và `http://127.0.0.1:5500`. Đổi tên miền hoặc chạy thử bằng cổng khác thì phải thêm vào `Cors:WeddingOrigins` của backend.
- API trả danh sách có cache 15 giây, nên trang giữ lại lời chúc khách vừa gửi cho tới khi server trả về chính nó.
