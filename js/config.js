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
    saveUrl: '',
    listUrl: ''
  },

  event: {
    title: 'Lễ cưới Anh Tú & Nguyễn Ánh',
    start: '2027-01-17T11:00:00+07:00',
    end:   '2027-01-17T14:00:00+07:00',
    location: '122, ngã ba Hồng Ninh, Ba Vì, Hà Nội',
    mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=21.049012,105.323922',
    plusCode: '28XF+JH3 Ba Vì, Hà Nội',
    lat: 21.049012, lng: 105.323922
  },

  /* Nhạc nền: đặt file mp3 vào assets/music.mp3 (để trống '' nếu không dùng) */
  music: 'assets/music.mp3',

  /* Hộp quà mừng (QR tạo bởi VietQR từ mã ngân hàng + số tài khoản) */
  gifts: [
    { who: 'Chú rể', bankCode: 'MB',  bankName: 'MBBank', account: '3108200282222', name: 'NGUYỄN LÊ ANH TÚ' },
    { who: 'Cô dâu', bankCode: 'TPB', bankName: 'TPBank', account: '0988763302',    name: 'NGUYỄN THỊ ÁNH' }
  ],

  /* Thứ tự ảnh trong album (tên file trong images/, không gồm đuôi) */
  gallery: ['08','09','10','07','06','05','04','03','02','01','11','12','13','14','15',
            '16','17','18','19','20','21','22','23','24','25','26','27','28','29','30']
};
