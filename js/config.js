/* =====================================================================
 *  CẤU HÌNH THIỆP — chỉ cần sửa file này
 * ===================================================================== */
window.WEDDING_CONFIG = {

  /* ---- 2 API cho Sổ lưu bút + RSVP (điền khi đã có) ----------------------
   *  saveUrl : POST JSON  { type:"wish"|"rsvp", name, message?, attending?, guests? }
   *            -> trả { "ok": true }
   *  listUrl : GET -> trả [ { name, message, time(ISO) }, ... ] (mới nhất trước)
   *  Để trống: thiệp chạy "chế độ thử", lưu lời chúc trong trình duyệt của chính
   *  người xem (không chia sẻ cho người khác).
   * ----------------------------------------------------------------------- */
  api: {
    saveUrl: 'https://hrm-solution.tuyen4835.workers.dev/api/exception-configs/wedding/save',
    listUrl: 'https://hrm-solution.tuyen4835.workers.dev/api/exception-configs/wedding/list'
  },

  event: {
    title: 'Lễ cưới Anh Tú & Nguyễn Ánh',
    start: '2027-01-17T11:00:00+07:00',
    end:   '2027-01-17T14:00:00+07:00',
    location: '122, ngã ba Hồng Ninh, Ba Vì, Hà Nội',
    mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=21.049012,105.323922',
    venue: 'TƯ GIA NHÀ TRAI',
    plusCode: '28XF+JH3 Ba Vì, Hà Nội',
    mapQuery: '21.049012,105.323922'
  },

  /* ---- Link dành cho NHÀ GÁI:  .../?nha=gai  ----
   *  Ghi đè các mục của "event" ở trên, đồng thời đảo thứ tự: cô dâu và nhà gái lên trước.
   *  (Thời gian kết thúc 10:00 là giả định để tạo lịch, bạn sửa nếu khác.) */
  brideEvent: {
    title: 'Lễ cưới Nguyễn Ánh & Anh Tú',
    start: '2027-01-17T07:00:00+07:00',
    end:   '2027-01-17T10:00:00+07:00',
    location: 'Ngã ba Quý Dương, Mao Điền, Hải Phòng',
    mapUrl: 'https://maps.app.goo.gl/finZJiRiuYZt7LyX7?g_st=ic',
    mapQuery: 'W6PJ+CC9 Ngã Ba Quý Dương, Mao Điền, Hải Phòng',
    venue: 'TƯ GIA NHÀ GÁI',
    brideFullName: 'Nguyễn Thị Ánh'
  },

  /* Nhạc nền: đặt file mp3 vào assets/music.mp3 (để trống '' nếu không dùng) */
  music: 'assets/music.mp3',

  /* Hộp quà mừng: ảnh QR tự cung cấp (qr). Nếu thiếu file qr thì tự tạo QR VietQR từ mã ngân hàng + số tài khoản */
  gifts: [
    { who: 'Chú rể', qr: 'images/qr/groom.webp', bankCode: 'MB',  bankName: 'MBBank', account: '3108200282222', name: 'NGUYỄN LÊ ANH TÚ' },
    { who: 'Cô dâu', qr: 'images/qr/bride.webp', bankCode: 'TPB', bankName: 'TPBank', account: '0988763302',    name: 'NGUYỄN THỊ ÁNH' }
  ],

  /* Thứ tự ảnh trong album (tên file trong images/, không gồm đuôi) */
  gallery: ['08','09','10','07','06','05','04','03','02','01','11','12','13','14','15',
            '16','17','18','19','20','21','22','23','24','25','26','27','28','29','30']
};
