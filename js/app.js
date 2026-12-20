/* Thiệp cưới Anh Tú & Nguyễn Ánh — không phụ thuộc thư viện ngoài */
(function () {
  'use strict';
  var C = window.WEDDING_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- link nhà gái: ?nha=gai (hoặc ?side=bride) ---------- */
  var qs = new URLSearchParams(location.search);
  var BRIDE = ['gai', 'nhagai', 'bride', 'girl'].indexOf((qs.get('nha') || qs.get('side') || '').toLowerCase()) > -1;
  if (BRIDE) {
    C.event = Object.assign({}, C.event, C.brideEvent);
    C.gifts = C.gifts.slice().reverse();           /* tab cô dâu lên trước */
    document.documentElement.setAttribute('data-side', 'bride');
    document.title = 'Thiệp cưới Nguyễn Ánh & Anh Tú';
  }
  function swapText(sel) {
    var n = $$(sel); if (n.length < 2) return;
    var t = n[0].textContent; n[0].textContent = n[1].textContent; n[1].textContent = t;
  }
  function applySide() {
    var ev = C.event;
    /* giờ + địa điểm (cả hai nhà đều lấy từ config) */
    $$('.ev-time').forEach(function (e) { e.textContent = e.getAttribute('data-prefix') + ev.start.slice(11, 16); });
    $$('.venue').forEach(function (e) { e.textContent = ev.venue; });
    $('.map-addr').textContent = ev.location;
    $('#directions').href = ev.mapUrl;
    if (!BRIDE) return;
    /* cô dâu + nhà gái lên trước */
    swapText('.cover-names span'); swapText('.hero-names span');
    var par = $('.parents'), a = par.children[0], b = par.children[2], t = a.innerHTML;
    a.innerHTML = b.innerHTML; b.innerHTML = t;
    var names = $$('.family .big-name'), roles = $$('.family .role');
    names[0].textContent = ev.brideFullName; names[1].textContent = 'Nguyễn Lê Anh Tú';
    roles[0].textContent = 'ÚT NỮ'; roles[1].textContent = 'TRƯỞNG NAM';
  }
  applySide();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- toast ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- hoa vẽ bằng SVG (tác phẩm riêng, có chuyển màu) ---------- */
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<radialGradient id="gR" cx="50%" cy="88%" r="95%"><stop offset="0" stop-color="#b8404f"/><stop offset=".5" stop-color="#7b1a27"/><stop offset="1" stop-color="#430b13"/></radialGradient>' +
    '<radialGradient id="gR2" cx="50%" cy="88%" r="95%"><stop offset="0" stop-color="#a8323f"/><stop offset=".6" stop-color="#6b1522"/><stop offset="1" stop-color="#3b0911"/></radialGradient>' +
    '<radialGradient id="gC" cx="50%" cy="88%" r="95%"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#eddcb9"/><stop offset="1" stop-color="#c7ab7c"/></radialGradient>' +
    '<linearGradient id="gL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b3ad7d"/><stop offset="1" stop-color="#6f6b41"/></linearGradient>' +
    '</defs></svg>');
  function ring(n, rx, ry, dist, fill, rot) {
    var s = '';
    for (var i = 0; i < n; i++) {
      s += '<ellipse cx="0" cy="' + (-dist) + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + fill + ')" stroke="rgba(30,5,9,.28)" stroke-width=".7" transform="rotate(' + (360 / n * i + rot) + ')"/>';
    }
    return s;
  }
  function peony(cx, cy, r, kind, rot) {
    var f1 = kind === 'R' ? 'gR' : 'gC', f2 = kind === 'R' ? 'gR2' : 'gC', stam = '';
    for (var i = 0; i < 14; i++) { var a = i * 25.7 * Math.PI / 180, d = 2 + (i % 3) * 1.6; stam += '<circle cx="' + (Math.cos(a) * d).toFixed(1) + '" cy="' + (Math.sin(a) * d).toFixed(1) + '" r="1" fill="#d9a441"/>'; }
    return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (rot || 0) + ') scale(' + (r / 40) + ')">' +
      ring(10, 15, 24, 23, f1, 0) + ring(9, 13, 21, 17, f2, 18) + ring(8, 11, 17, 12, f1, 7) + ring(6, 9, 13, 7, f2, 30) +
      '<circle r="7" fill="' + (kind === 'R' ? '#5a0f19' : '#d8c08f') + '"/>' + stam + '</g>';
  }
  function leaf(x, y, rot, len) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><path d="M0 0C' + (len * .3) + ' ' + (-len * .3) + ' ' + (len * .75) + ' ' + (-len * .24) + ' ' + len + ' 0C' +
      (len * .75) + ' ' + (len * .24) + ' ' + (len * .3) + ' ' + (len * .3) + ' 0 0Z" fill="url(#gL)" stroke="rgba(60,55,30,.35)" stroke-width=".6"/>' +
      '<path d="M2 0H' + (len * .92) + '" stroke="rgba(60,55,30,.4)" stroke-width=".6"/></g>';
  }
  function sprig(x, y, ang, len, col) {
    var ex = x + len * Math.cos(ang), ey = y + len * Math.sin(ang),
      s = '<path d="M' + x + ' ' + y + ' Q' + ((x + ex) / 2) + ' ' + ((y + ey) / 2 - len * .25) + ' ' + ex + ' ' + ey + '" stroke="#7b5a4a" stroke-width="1.1" fill="none"/>';
    for (var i = 1; i <= 6; i++) {
      var t = i / 6.5, px = x + (ex - x) * t, py = y + (ey - y) * t - Math.sin(t * Math.PI) * len * .18;
      s += '<circle cx="' + (px + (i % 2 ? 3 : -3)).toFixed(1) + '" cy="' + (py - 2).toFixed(1) + '" r="' + (2.2 + (i % 3) * .4) + '" fill="' + col + '"/>';
    }
    return s;
  }
  var FLOWERS = {
    c: '<svg viewBox="0 0 100 100">' + leaf(50, 62, -150, 30) + leaf(50, 62, -30, 30) + leaf(48, 66, 100, 24) +
      peony(40, 50, 30, 'R', 0) + peony(66, 40, 19, 'C', 20) + peony(62, 68, 14, 'C', 40) + '</svg>',
    a: '<svg viewBox="0 0 150 150">' + sprig(30, 70, -1.2, 78, '#7b1a27') + sprig(60, 40, -0.4, 60, '#f1e3c8') +
      leaf(70, 80, 25, 38) + leaf(50, 104, 75, 32) + leaf(86, 56, -35, 30) +
      peony(50, 54, 36, 'R', 10) + peony(92, 36, 22, 'C', 30) + peony(36, 100, 21, 'C', 0) + peony(86, 84, 14, 'R', 40) + '</svg>',
    b: '<svg viewBox="0 0 150 150">' + sprig(20, 96, -1.0, 88, '#7b1a27') + sprig(46, 128, -0.55, 70, '#f1e3c8') + sprig(100, 18, 1.5, 50, '#f1e3c8') +
      leaf(80, 92, 8, 44) + leaf(60, 124, 58, 36) + leaf(104, 64, -30, 34) + leaf(40, 62, -100, 30) +
      peony(58, 70, 44, 'R', 0) + peony(108, 46, 27, 'C', 20) + peony(40, 118, 25, 'C', 50) + peony(100, 102, 20, 'R', 10) + peony(24, 66, 14, 'C', 0) + '</svg>'
  };
  /* hoa: ảnh thật (images/theme/flower-deco.webp); nếu thiếu file thì dùng hình vẽ SVG dự phòng */
  $$('.deco[data-flower]').forEach(function (el) {
    var k = el.getAttribute('data-flower');
    if (k === 'c') { el.innerHTML = FLOWERS.c; return; }
    var img = new Image(); img.alt = ''; img.decoding = 'async'; img.loading = el.closest('#cover') ? 'eager' : 'lazy'; img.src = 'images/theme/flower-deco.webp';
    img.onerror = function () { el.innerHTML = FLOWERS[k] || ''; };
    el.appendChild(img);
  });

  /* ---------- tim rơi ---------- */
  var HEART = '<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  function hearts(host, n, cols) {
    if (reduce) return;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span'), d = 18 + Math.random() * 10;
      s.style.cssText = 'left:' + (Math.random() * 100) + '%;color:' + cols[i % cols.length] + ';font-size:' + (11 + Math.random() * 12) + 'px;' +
        '--sway:' + ((Math.random() - .5) * 70) + 'px;animation-duration:' + d + 's;animation-delay:-' + (Math.random() * d) + 's';
      s.innerHTML = HEART; host.appendChild(s);
    }
  }
  hearts($('#coverHearts'), 16, ['#a8323b', '#c9a24a', '#7a1f26', '#ece4d8']);

  /* ---------- link mời riêng: ?to=Tên khách ---------- */
  var to = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 40);
  if (to) $('#coverInvite').textContent = 'Thân mời ' + to;

  /* ---------- nhạc nền ---------- */
  var bgm = $('#bgm'), musicBtn = $('#musicBtn'), musicOn = false;
  function setMusicUi(on) { musicBtn.classList.toggle('playing', on); musicBtn.classList.toggle('off', !on); }
  function showMusicBtn() { musicBtn.hidden = false; requestAnimationFrame(function () { musicBtn.classList.add('show'); }); }
  var musicReady = false;
  function prepareMusic() {                      /* nạp sẵn lúc rảnh để lúc mở thiệp không phải tải/giải mã nhạc */
    if (!C.music || musicReady) return; musicReady = true;
    bgm.preload = 'auto'; bgm.volume = .7;
    bgm.addEventListener('error', function () { musicBtn.hidden = true; musicOn = false; }, { once: true });
    bgm.src = C.music;
  }
  function startMusic() {
    if (!C.music) return;
    prepareMusic(); showMusicBtn(); setMusicUi(false);
    var p = bgm.play();
    if (p && p.then) p.then(function () { musicOn = true; setMusicUi(true); }).catch(function () { musicOn = false; setMusicUi(false); });
  }
  musicBtn.addEventListener('click', function () {
    if (musicOn) { bgm.pause(); musicOn = false; toast('Đã tắt nhạc'); }
    else { bgm.play().then(function () { musicOn = true; setMusicUi(true); toast('Đã bật nhạc'); }).catch(function () {}); return; }
    setMusicUi(false);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && musicOn) bgm.pause(); else if (!document.hidden && musicOn) bgm.play().catch(function () {});
  });

  /* ---------- mở thiệp ---------- */
  var cover = $('#cover');
  /* ảnh đầu thiệp: tải + giải mã sẵn trong lúc khách đang xem màn hình mở thiệp */
  var heroReady = Promise.all($$('.env img, .env-photo img').map(function (im) {
    return (im.decode ? im.decode() : Promise.resolve()).catch(function () {});
  }).concat(['images/theme/castle.webp', 'images/theme/flower-deco.webp'].map(function (u) {
    var i = new Image(); i.src = u; return (i.decode ? i.decode() : Promise.resolve()).catch(function () {});
  })));
  heroReady.then(function () { setTimeout(prepareMusic, 600); });
  var opening = false;
  function openCard() {
    if (opening || cover.classList.contains('gone')) return;
    opening = true; startMusic();                /* play() phải nằm ngay trong cú bấm */
    $('#btnOpen').classList.add('busy');
    var wait = new Promise(function (r) { setTimeout(r, 1500); });   /* mạng chậm: tối đa đợi 1,5 giây */
    Promise.race([heroReady, wait]).then(function () {
      requestAnimationFrame(function () {
        cover.classList.add('gone'); document.body.classList.remove('locked');
        if (window.scrollY) window.scrollTo(0, 0);
        revealInit(true);
        setTimeout(function () { cover.style.display = 'none'; revealInit(); }, 1000);
      });
    });
  }
  $('#btnOpen').addEventListener('click', openCard);

  /* ---------- bản đồ: chỉ nạp khi gần tới, nạp lại khi đổi kích thước màn hình ---------- */
  var mapFrame = $('#mapFrame'), mapLoadedW = 0, mapT;
  function loadMap() {
    mapFrame.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(C.event.mapQuery) + '&hl=vi&z=16&output=embed';
    mapLoadedW = mapFrame.clientWidth;
  }
  function onMapNear() { if (!mapLoadedW) loadMap(); }
  window.addEventListener('resize', function () {
    clearTimeout(mapT);
    mapT = setTimeout(function () {          /* Google Maps không tự vẽ lại khi khung đổi cỡ → nạp lại */
      if (mapLoadedW && Math.abs(mapFrame.clientWidth - mapLoadedW) > 24) loadMap();
    }, 400);
  });

  /* ---------- ảnh nền CSS chỉ tải khi cuộn gần tới ---------- */
  (function () {
    var els = $$('.map, .thanks, .gb-paper');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('near'); }); onMapNear(); return; }
    var o = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('near'); if (en.target.classList.contains('map')) onMapNear(); o.unobserve(en.target); } });
    }, { rootMargin: '700px 0px' });
    els.forEach(function (e) { o.observe(e); });
  })();

  /* ---------- hiệu ứng cuộn ---------- */
  var io;
  function revealInit(early) {
    var els = $$('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    if (!io) io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- album 3D ---------- */
  var ids = C.gallery, N = ids.length, active = 0, stage = $('#cards3d'), cards = [], auto, dragX = null, moved = false;
  ids.forEach(function (id, i) {
    var c = document.createElement('div'); c.className = 'c3';
    var im = new Image(); im.setAttribute('data-src', 'images/' + id + '-s.webp'); im.alt = 'Ảnh cưới ' + (i + 1); im.decoding = 'async';
    c.appendChild(im); stage.appendChild(c); cards.push(c);
    c.addEventListener('click', function () {
      if (moved) return;
      var d = off(i); if (d === 0) openLb(i); else { go(i); restartAuto(); }
    });
  });
  function off(i) { var d = i - active; if (d > N / 2) d -= N; if (d < -N / 2) d += N; return d; }
  var STEP = 54, albumNear = false;
  function layout() {
    STEP = window.innerWidth >= 900 ? 80 : 54;
    cards.forEach(function (c, i) {
      var d = off(i), a = Math.abs(d), s = c.style;
      if (albumNear && a <= 3 && !c.firstChild.src) c.firstChild.src = c.firstChild.getAttribute('data-src');
      if (a > 2) { s.opacity = 0; s.pointerEvents = 'none'; s.zIndex = 0; s.transform = 'translateX(' + (d > 0 ? 110 : -110) + '%) scale(.6)'; return; }
      s.pointerEvents = 'auto'; s.opacity = a ? .9 : 1; s.filter = a ? 'brightness(.82)' : 'none'; s.zIndex = 10 - a;
      s.transform = 'translateX(' + (d * STEP) + '%) translateZ(' + (-a * 90) + 'px) rotateY(' + (-d * 26) + 'deg) scale(' + (1 - a * .08) + ')';
    });
    $('#counter').textContent = (active + 1) + ' / ' + N;
  }
  function go(i) { active = (i + N) % N; layout(); }
  function restartAuto() { clearInterval(auto); if (!reduce) auto = setInterval(function () { go(active + 1); }, 4200); }
  layout(); restartAuto();
  window.addEventListener('resize', layout);
  stage.addEventListener('pointerdown', function (e) { dragX = e.clientX; moved = false; });
  stage.addEventListener('pointermove', function (e) { if (dragX !== null && Math.abs(e.clientX - dragX) > 8) moved = true; });
  function endDrag(e) {
    if (dragX === null) return;
    var dx = e.clientX - dragX; dragX = null;
    if (Math.abs(dx) > 40) { go(active + (dx < 0 ? 1 : -1)); restartAuto(); }
    setTimeout(function () { moved = false; }, 0);
  }
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) restartAuto(); else clearInterval(auto);
    }).observe(stage);
    /* chỉ tải ảnh album khi người xem cuộn tới gần */
    var an = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { albumNear = true; layout(); an.disconnect(); }
    }, { rootMargin: '500px 0px' });
    an.observe(stage);
  } else { albumNear = true; layout(); }

  /* lightbox */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbIdx = 0, lbX = null;
  function showLb(i) { lbIdx = (i + N) % N; lbImg.src = 'images/' + ids[lbIdx] + '.webp'; }
  function openLb(i) { showLb(i); lb.hidden = false; document.body.style.overflow = 'hidden'; }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; go(lbIdx); }
  $('#lbClose').onclick = closeLb; $('#lbPrev').onclick = function () { showLb(lbIdx - 1); }; $('#lbNext').onclick = function () { showLb(lbIdx + 1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  lb.addEventListener('pointerdown', function (e) { lbX = e.clientX; });
  lb.addEventListener('pointerup', function (e) {
    if (lbX === null) return; var dx = e.clientX - lbX; lbX = null;
    if (Math.abs(dx) > 50) showLb(lbIdx + (dx < 0 ? 1 : -1));
  });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') showLb(lbIdx + 1); if (e.key === 'ArrowLeft') showLb(lbIdx - 1);
  });

  /* ---------- đếm ngược ---------- */
  var target = new Date(C.event.start).getTime(), cd = $('#countdown');
  function tick() {
    var ms = target - Date.now();
    if (ms <= 0) { cd.textContent = 'Đã diễn ra'; return; }
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    cd.textContent = d + ' ngày ' + h + ' giờ ' + m + ' phút ' + (s % 60) + ' giây';
  }
  tick(); setInterval(tick, 1000);

  /* ---------- lịch tháng 1/2027 ---------- */
  (function () {
    var ev = new Date(C.event.start), y = 2027, mo = 0, day = 17;
    var first = (new Date(Date.UTC(y, mo, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    var h = '<div class="cal-title">Tháng 01 / 2027</div><div class="cal-grid">';
    ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(function (t) { h += '<div class="h">' + t + '</div>'; });
    for (var i = 0; i < first; i++) h += '<div></div>';
    for (var d = 1; d <= days; d++) h += d === day ? '<div class="d on"><b>' + d + '</b></div>' : '<div class="d">' + d + '</div>';
    $('#calendar').innerHTML = h + '</div>';
  })();

  /* thêm vào lịch */
  function ics(dt) { return dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  $('#addCal').addEventListener('click', function (e) {
    e.preventDefault();
    var s = new Date(C.event.start), en = new Date(C.event.end);
    var ios = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document;
    if (ios) {
      var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//wedding//VN', 'BEGIN:VEVENT', 'UID:' + ics(s) + '@wedding',
        'DTSTAMP:' + ics(new Date()), 'DTSTART:' + ics(s), 'DTEND:' + ics(en), 'SUMMARY:' + C.event.title,
        'LOCATION:' + C.event.location, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Ngày mai là lễ cưới', 'END:VALARM',
        'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = 'le-cuoi.ics';
      document.body.appendChild(a); a.click(); a.remove();
    } else {
      window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(C.event.title) +
        '&dates=' + ics(s) + '/' + ics(en) + '&location=' + encodeURIComponent(C.event.location), '_blank', 'noopener');
    }
  });

  /* ---------- gọi API ---------- */
  var LS = 'wedding_wishes_v1', last = { rsvp: 0, wish: 0 };
  function post(payload) {
    if (!C.api.saveUrl) return Promise.resolve({ ok: true, mock: true });
    return fetch(C.api.saveUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json().catch(function () { return { ok: true }; }); })
      .then(function (j) { if (j && j.ok === false) throw new Error('api'); return j; });
  }
  function throttled(k) {
    if (Date.now() - last[k] < 15000) { toast('Bạn thao tác hơi nhanh, đợi chút nhé'); return true; }
    last[k] = Date.now(); return false;
  }

  /* ---------- RSVP ---------- */
  var rsvpName = $('#rsvpName'), rsvpBtn = $('#rsvpBtn'), rsvpMsg = $('#rsvpMsg'), guestsWrap = $('#guestsWrap');
  function rsvpState() {
    var a = $('input[name=attend]:checked');
    guestsWrap.hidden = !(a && a.value === 'yes');
    rsvpBtn.disabled = !(rsvpName.value.trim() && a);
  }
  rsvpName.addEventListener('input', rsvpState);
  $$('input[name=attend]').forEach(function (r) { r.addEventListener('change', rsvpState); });
  $('#rsvpForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = $('input[name=attend]:checked'); if (!a || !rsvpName.value.trim() || throttled('rsvp')) return;
    var yes = a.value === 'yes', g = Math.max(1, Math.min(10, parseInt($('#rsvpGuests').value, 10) || 1));
    rsvpBtn.disabled = true; rsvpBtn.textContent = 'Đang gửi...'; rsvpMsg.textContent = '';
    post({ type: 'rsvp', name: rsvpName.value.trim().slice(0, 60), attending: yes, guests: yes ? g : 0, time: new Date().toISOString() })
      .then(function () {
        var f = $('#rsvpForm');
        f.innerHTML = '<h3>Cảm ơn bạn!</h3><p class="sub">Chúng tôi đã nhận được xác nhận của bạn.<br>Rất mong được gặp bạn trong ngày trọng đại!</p>';
      })
      .catch(function () {
        rsvpBtn.textContent = 'Gửi xác nhận'; rsvpState();
        rsvpMsg.className = 'form-msg err'; rsvpMsg.textContent = 'Chưa gửi được, bạn thử lại nhé.'; last.rsvp = 0;
      });
  });

  /* ---------- Sổ lưu bút ---------- */
  var wishes = $('#wishes'), gbEmpty = $('#gbEmpty'), wishCount = 0, wm = $('#wishModal'), sentWishes = [];
  function setCount() {
    var b = $('#wishBadge'); b.hidden = !wishCount; b.textContent = wishCount > 99 ? '99+' : wishCount;
    $('#wishCount').textContent = wishCount ? wishCount + ' lời chúc' : '';
  }
  function ago(t) {
    var d = new Date(t); if (isNaN(d)) return '';
    var m = Math.round((Date.now() - d) / 60000);
    if (m < 1) return 'vừa xong'; if (m < 60) return m + ' phút trước'; if (m < 1440) return Math.floor(m / 60) + ' giờ trước';
    return d.toLocaleDateString('vi-VN');
  }
  function addWish(w, atTop) {
    var li = document.createElement('li'), n = document.createElement('span'), t = document.createElement('span'), m = document.createElement('p');
    n.className = 'w-n'; n.textContent = String(w.name || 'Ẩn danh').slice(0, 60);
    t.className = 'w-t'; t.textContent = ago(w.time);
    m.className = 'w-m'; m.textContent = String(w.message || '').slice(0, 300);
    var head = document.createElement('div'); head.appendChild(n); head.appendChild(t);
    li.appendChild(head); li.appendChild(m);
    atTop ? wishes.insertBefore(li, wishes.firstChild) : wishes.appendChild(li);
    gbEmpty.hidden = true; wishCount++; setCount();
  }
  function loadWishes() {
    if (C.api.listUrl) {
      fetch(C.api.listUrl, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) {
          var arr = Array.isArray(j) ? j : (j.data || j.items || []);
          /* API có cache ~15 giây: giữ lại lời chúc khách vừa gửi cho tới khi server trả về chính nó */
          var cut = Date.now() - 5 * 60000;
          sentWishes = sentWishes.filter(function (m) { return new Date(m.time).getTime() > cut; });
          var pending = sentWishes.filter(function (m) { return !arr.some(function (x) { return x.name === m.name && x.message === m.message; }); });
          arr = pending.slice().reverse().concat(arr);
          wishes.innerHTML = ''; wishCount = 0; gbEmpty.hidden = !!arr.length; arr.forEach(function (w) { addWish(w); });
        })
        .catch(function () { gbEmpty.textContent = 'Chưa tải được lời chúc.'; });
    } else {
      try { var a = JSON.parse(localStorage.getItem(LS) || '[]'); a.forEach(function (w) { addWish(w); }); } catch (e) {}
    }
  }
  loadWishes();
  function openWishes() { wm.hidden = false; document.body.style.overflow = 'hidden'; if (C.api.listUrl) loadWishes(); }
  function closeWishes() { wm.hidden = true; document.body.style.overflow = ''; }
  $('#wishListBtn').addEventListener('click', openWishes);
  $('#wishModalClose').addEventListener('click', closeWishes);
  wm.addEventListener('click', function (e) { if (e.target === wm) closeWishes(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !wm.hidden) closeWishes(); });
  $('#wishForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var nm = $('#wishName').value.trim(), msg = $('#wishMsg').value.trim(), out = $('#wishFormMsg'), btn = $('#wishBtn');
    if (!nm || !msg) { out.className = 'form-msg err'; out.textContent = 'Bạn nhập đủ tên và lời chúc nhé.'; return; }
    if (throttled('wish')) return;
    btn.disabled = true; out.textContent = '';
    var w = { name: nm.slice(0, 60), message: msg.slice(0, 300), time: new Date().toISOString() };
    post({ type: 'wish', name: w.name, message: w.message, time: w.time })
      .then(function (res) {
        addWish(w, true); $('#wishMsg').value = '';
        if (!res.mock) sentWishes.push(w);
        if (res.mock) { try { var a = JSON.parse(localStorage.getItem(LS) || '[]'); a.unshift(w); localStorage.setItem(LS, JSON.stringify(a.slice(0, 50))); } catch (e) {} }
        out.className = 'form-msg ok'; out.textContent = 'Cảm ơn lời chúc của bạn!';
      })
      .catch(function () { last.wish = 0; out.className = 'form-msg err'; out.textContent = 'Chưa gửi được, bạn thử lại nhé.'; })
      .then(function () { btn.disabled = false; });
  });

  /* ---------- Hộp quà mừng (popup) ---------- */
  var tabs = $('#giftTabs'), body = $('#giftBody'), gm = $('#giftModal');
  function showGift(i) {
    var g = C.gifts[i];
    $$('.tab', tabs).forEach(function (t, k) { t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i); });
    body.innerHTML = '';
    var img = new Image(); img.className = 'qr'; img.alt = 'Mã QR chuyển khoản ' + g.who;
    var vietqr = 'https://img.vietqr.io/image/' + g.bankCode + '-' + g.account + '-compact2.png?accountName=' + encodeURIComponent(g.name);
    img.src = g.qr || vietqr;
    img.onerror = function () { if (g.qr && img.src.indexOf('vietqr.io') < 0) { img.src = vietqr; } else { img.remove(); } };   /* ảnh QR thiếu -> dùng VietQR */
    var b = document.createElement('p'); b.className = 'bank'; b.textContent = g.bankName;
    var n = document.createElement('p'); n.className = 'accno'; n.textContent = g.account;
    var h = document.createElement('p'); h.className = 'accname'; h.textContent = g.name;
    var cp = document.createElement('button'); cp.className = 'copy'; cp.type = 'button'; cp.textContent = 'Sao chép số tài khoản';
    cp.onclick = function () {
      var done = function () { toast('Đã sao chép số tài khoản'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(g.account).then(done, fallback); else fallback();
      function fallback() { var t = document.createElement('textarea'); t.value = g.account; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
    };
    [img, b, n, h, cp].forEach(function (x) { body.appendChild(x); });
  }
  C.gifts.forEach(function (g, i) {
    var t = document.createElement('button'); t.className = 'tab'; t.type = 'button'; t.setAttribute('role', 'tab'); t.textContent = g.who;
    t.onclick = function () { showGift(i); }; tabs.appendChild(t);
  });
  function openGift() { gm.hidden = false; document.body.style.overflow = 'hidden'; showGift(0); }
  function closeGift() { gm.hidden = true; document.body.style.overflow = ''; }
  $('#giftEnv').addEventListener('click', openGift);
  $('#giftModalClose').addEventListener('click', closeGift);
  gm.addEventListener('click', function (e) { if (e.target === gm) closeGift(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gm.hidden) closeGift(); });
})();
