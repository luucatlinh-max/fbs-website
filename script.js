(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  document.documentElement.classList.add('js');

  /* ---- Menu điện thoại ---- */
  var menu = $('menu'), menuBtn = document.querySelector('.menu-btn');
  function setMenu(open) {
    menu.classList.toggle('show', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Đóng' : 'Menu';
  }
  menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('show')); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('show')) { setMenu(false); menuBtn.focus(); }
  });

  /* Đánh dấu mục đang xem */
  var links = all('.menu a');
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var waiting = false;
  function mark() {
    waiting = false;
    var current = 0;
    sections.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    links.forEach(function (a, i) {
      a.classList.toggle('on', i === current);
      if (i === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', function () { if (!waiting) { waiting = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();

  /* ---- Cánh cửa ở trang chủ ---- */
  var door = $('door'), doorBtn = $('door-btn'), touched = false;
  function setDoor(open) {
    door.classList.toggle('open', open);
    doorBtn.textContent = open ? 'Đóng cửa' : 'Mở cửa';
  }
  function toggleDoor() { touched = true; setDoor(!door.classList.contains('open')); }
  doorBtn.removeAttribute('aria-pressed');
  doorBtn.hidden = false;
  doorBtn.addEventListener('click', toggleDoor);
  door.querySelector('.opening').addEventListener('click', toggleDoor);
  addEventListener('load', function () {
    setTimeout(function () { if (!touched) setDoor(true); }, 900);
  });

  /* ---- Báo giá: chỉ soạn tin nhắn trên máy người xem ---- */
  var form = $('form'), chips = $('chips'), msg = $('msg'), status = $('status'), err = $('sp-err');
  var products = all('[data-sp]');
  products.forEach(function (a) {
    var label = document.createElement('label');
    var input = document.createElement('input');
    var span = document.createElement('span');
    input.type = 'checkbox'; input.name = 'sp'; input.value = a.dataset.sp;
    span.textContent = a.dataset.sp;
    label.append(input, span);
    chips.append(label);
    a.addEventListener('click', function () { input.checked = true; compose(); });
  });

  function picked() { return all('#chips input:checked').map(function (i) { return i.value; }); }
  function compose() {
    var list = picked(), lines = ['Chào FBS, tôi muốn xin báo giá:'];
    if (list.length) list.forEach(function (n) { lines.push('- ' + n); });
    else lines.push('- (chọn sản phẩm)');
    [['Kích thước, số lượng', 'size'], ['Nơi lắp đặt', 'place'], ['Ghi chú', 'note'], ['Tên', 'name'], ['Điện thoại', 'phone']]
      .forEach(function (f) {
        var v = form.elements[f[1]].value.trim();
        if (v) lines.push(f[0] + ': ' + v);
      });
    msg.textContent = lines.join('\n');
    status.textContent = '';
    if (list.length) err.textContent = '';
    return msg.textContent;
  }
  function ready() {
    if (picked().length) return true;
    err.textContent = 'Hãy chọn ít nhất một sản phẩm.';
    chips.querySelector('input').focus({ preventScroll: true });
    $('sp-set').scrollIntoView({ block: 'center' });
    return false;
  }
  function copyOld(text) {
    var t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', '');
    t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.append(t); t.select(); t.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { /* trình duyệt chặn */ }
    t.remove();
    return ok;
  }
  function copy(done) {
    var text = compose();
    if (copyOld(text)) return done(true);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else done(false);
  }
  function selectMsg() {
    var r = document.createRange(); r.selectNodeContents(msg);
    var s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  function report(okText) {
    return function (ok) {
      status.textContent = ok ? okText : 'Trình duyệt không cho chép tự động. Tin nhắn đã được bôi đen, bạn chép thủ công nhé.';
      if (!ok) selectMsg();
    };
  }
  form.addEventListener('input', compose);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('zalo').addEventListener('click', function (e) {
    if (!ready()) { e.preventDefault(); return; }
    copy(report('Đã chép tin nhắn. Dán vào khung chat Zalo rồi bấm gửi.'));
  });
  $('copy').addEventListener('click', function () {
    if (ready()) copy(report('Đã chép tin nhắn.'));
  });
  compose();

  /* ---- Xem ảnh lớn ---- */
  var box = $('box'), boxImg = $('box-img'), boxCap = $('box-cap'), photos = all('.photos a'), at = 0;
  function show(i) {
    at = (i + photos.length) % photos.length;
    var a = photos[at], img = a.querySelector('img'), alt = img.alt;
    /* Bản một file: href là neo, ảnh lớn dùng chung với ảnh trong lưới */
    boxImg.src = a.getAttribute('href').charAt(0) === '#' ? img.src : a.href; boxImg.alt = alt;
    boxCap.textContent = (a.dataset.cap || alt) + (a.hasAttribute('data-3d') ? ' (Phối cảnh 3D)' : '');
  }
  if (box.showModal) {
    photos.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault(); show(i); box.showModal();
      });
    });
    $('prev').addEventListener('click', function () { show(at - 1); });
    $('next').addEventListener('click', function () { show(at + 1); });
    $('close').addEventListener('click', function () { box.close(); });
    box.addEventListener('close', function () { photos[at].focus(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    var startX = null;
    boxImg.addEventListener('touchstart', function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    boxImg.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var d = e.changedTouches[0].clientX - startX; startX = null;
      if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1));
    });
  }
})();
