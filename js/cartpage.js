/* Manahel Azzat al-Islam - order flow page (3 steps: choose, review, send) */
(function () {
  var WA = '201066247193';
  var KEY = 'manahil_cart_v1';
  var NKEY = 'manahil_cart_note';
  var P = {
    barsim:  { name: 'عسل برسيم',      prices: { half: 100, kilo: 200 }, href: 'asal-barsim.html' },
    mawalih: { name: 'عسل موالح',      prices: { half: 150, kilo: 300 }, href: 'asal-mawalih.html' },
    habbat:  { name: 'عسل حبة البركة', prices: { half: 125, kilo: 250 }, href: 'asal-habbat-al-baraka.html' },
    nuts:    { name: 'عسل بالمكسرات',  prices: { half: 125, kilo: 250 }, href: 'asal-bil-mokassarat.html' },
    wax:     { name: 'عسل بالشمع',    prices: { half: 125, kilo: 250 }, href: 'asal-bil-shama.html' }
  };
  var W = { half: 'نص كيلو', kilo: 'كيلو' };
  var ORDER = ['barsim', 'mawalih', 'habbat', 'nuts', 'wax'];
  var items = load();
  var step = 1;

  function $(s) { return document.querySelector(s); }
  function isCustom(it) { return it.p === 'custom'; }
  function lineTotal(it) { return isCustom(it) ? null : P[it.p].prices[it.w] * it.q; }
  function sum(items) { var t = 0; items.forEach(function (it) { var l = lineTotal(it); if (l !== null) t += l; }); return t; }
  function hasCustom(items) { return items.some(isCustom); }
  function count(items) { return items.reduce(function (s, it) { return s + (it.q || 1); }, 0); }
  function money(n) { return n + ' جنيه'; }

  function valid(it) {
    if (!it) return false;
    if (isCustom(it)) return it.kg > 0;
    return !!(P[it.p] && P[it.p].prices[it.w] && it.q > 0);
  }
  function load() {
    try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter(valid); } catch (e) { return []; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} }

  function addItem(pid, w) {
    var found = null;
    items.forEach(function (it) { if (it.p === pid && it.w === w) found = it; });
    if (found) found.q += 1; else items.push({ p: pid, w: w, q: 1 });
    save(); render();
  }

  /* ---------- step 1: items ---------- */
  function renderItems() {
    var box = $('#itemsBox');
    if (!items.length) {
      box.innerHTML = '<div class="flow-empty"><p class="empty-ico" aria-hidden="true">🛒</p>' +
        '<p><b>السلة فاضية لحد دلوقتي</b></p>' +
        '<p class="small-muted">اختار نوع من تحت، أو شوف صفحة المنتجات عشان تعرف الفرق بين الأنواع.</p>' +
        '<p><a class="btn btn-sm" href="index.html#products">شوف الأنواع الأربعة</a></p></div>';
      return;
    }
    var html = '<ul class="flow-list">';
    items.forEach(function (it, i) {
      if (isCustom(it)) {
        html += '<li class="flow-item"><div class="fi-name"><b>كمية مخصصة</b><small>' + it.kg + ' كيلو · السعر على واتساب</small></div>' +
          '<div class="fi-price">—</div>' +
          '<button class="fi-del" type="button" data-del="' + i + '" aria-label="حذف الكمية المخصصة ' + it.kg + ' كيلو">✕</button></li>';
        return;
      }
      html += '<li class="flow-item">' +
        '<div class="fi-name"><b>' + P[it.p].name + '</b><small>' + W[it.w] + ' · ' + money(P[it.p].prices[it.w]) + ' للواحدة</small></div>' +
        '<div class="qty">' +
          '<button type="button" data-dec="' + i + '" aria-label="تقليل كمية ' + P[it.p].name + ' ' + W[it.w] + '">−</button>' +
          '<span aria-hidden="true">' + it.q + '</span><span class="sr-only">الكمية ' + it.q + '</span>' +
          '<button type="button" data-inc="' + i + '" aria-label="زيادة كمية ' + P[it.p].name + ' ' + W[it.w] + '">+</button>' +
        '</div>' +
        '<div class="fi-price">' + money(lineTotal(it)) + '</div>' +
        '<button class="fi-del" type="button" data-del="' + i + '" aria-label="حذف ' + P[it.p].name + ' ' + W[it.w] + '">✕</button>' +
      '</li>';
    });
    html += '</ul>';
    if (hasCustom(items)) html += '<p class="small-muted">الكميات المخصصة سعرها بيتحدد على واتساب.</p>';
    html += '<p class="flow-clear"><button class="linkish" type="button" id="clearAll">فضّي السلة</button></p>';
    box.innerHTML = html;
  }

  /* ---------- step 1: quick add ---------- */
  function renderAdd() {
    var g = $('#addGrid');
    var html = '';
    ORDER.forEach(function (pid) {
      var p = P[pid];
      html += '<div class="add-card"><b>' + p.name + '</b>' +
        '<div class="add-btns">' +
        '<button class="btn btn-sm" type="button" data-add="' + pid + '|half">نص كيلو · ' + p.prices.half + '</button>' +
        '<button class="btn btn-sm btn-ghost" type="button" data-add="' + pid + '|kilo">كيلو · ' + p.prices.kilo + '</button>' +
        '</div>' +
        '<a class="add-link" href="' + p.href + '">تفاصيل النوع</a></div>';
    });
    g.innerHTML = html;
  }

  /* ---------- step 2: review ---------- */
  function renderReview() {
    var box = $('#revBox');
    if (!items.length) { box.innerHTML = '<p class="small-muted">مفيش أصناف في الطلب.</p>'; return; }
    var html = '<ul class="rev-list">';
    items.forEach(function (it) {
      if (isCustom(it)) {
        html += '<li><span>كمية مخصصة</span><span>' + it.kg + ' كيلو</span><span>السعر على واتساب</span></li>';
        return;
      }
      html += '<li><span>' + P[it.p].name + '<small> ' + W[it.w] + '</small></span><span>×' + it.q + '</span><span>' + money(lineTotal(it)) + '</span></li>';
    });
    html += '</ul>';
    box.innerHTML = html;
  }

  function renderTotals() {
    var t = money(sum(items));
    ['#total1', '#total2', '#total3'].forEach(function (s) { var el = $(s); if (el) el.textContent = t; });
    var rev = $('#toReview');
    if (rev) rev.disabled = !items.length;
  }

  function render() {
    renderItems(); renderTotals(); renderReview();
    /* with items in the cart, keep the total and the next button right under the list */
    var bar = document.querySelector('#panel1 .flow-bar');
    var box = $('#itemsBox');
    if (bar && box) {
      if (items.length) { if (bar.previousElementSibling !== box) box.after(bar); }
      else { if (bar !== document.querySelector('#panel1').lastElementChild) document.querySelector('#panel1').appendChild(bar); }
    }
  }

  /* ---------- step navigation ---------- */
  function goStep(n) {
    step = n;
    [1, 2, 3].forEach(function (i) {
      $('#panel' + i).hidden = i !== n;
      var s = document.querySelector('.step[data-s="' + i + '"]');
      s.classList.toggle('is-current', i === n);
      s.classList.toggle('is-done', i < n);
      if (i === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
    });
    var h = $('#panel' + n + ' h2');
    if (h) h.focus();
    window.scrollTo({ top: Math.max(0, document.querySelector('.steps').getBoundingClientRect().top + window.scrollY - 70), behavior: 'smooth' });
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    var inc = t.getAttribute('data-inc'), dec = t.getAttribute('data-dec'), del = t.getAttribute('data-del'), add = t.getAttribute('data-add');
    if (inc !== null && inc !== undefined && inc !== '') { items[+inc].q += 1; save(); render(); return; }
    if (dec !== null && dec !== undefined && dec !== '') {
      var i = +dec; items[i].q -= 1; if (items[i].q < 1) items.splice(i, 1); save(); render(); return;
    }
    if (del !== null && del !== undefined && del !== '') { items.splice(+del, 1); save(); render(); return; }
    if (add) { var parts = add.split('|'); addItem(parts[0], parts[1]); return; }
    if (t.id === 'clearAll' || t.id === 'clearCart') {
      items = []; save(); render(); goStep(1); return;
    }
  });

  $('#ccAdd').addEventListener('click', function () {
    var inp = $('#ccKg'), kg = parseInt(inp.value, 10);
    if (!kg || kg < 1) { inp.focus(); return; }
    items.push({ p: 'custom', kg: kg, q: 1 }); save(); render();
    inp.value = ''; inp.focus();
  });

  $('#toReview').addEventListener('click', function () { if (items.length) goStep(2); });
  $('#backToEdit').addEventListener('click', function () { goStep(1); });
  $('#backToEdit2').addEventListener('click', function () { goStep(1); });

  var notes = $('#notes');
  try { notes.value = localStorage.getItem(NKEY) || ''; } catch (e) {}
  notes.addEventListener('input', function () { try { localStorage.setItem(NKEY, notes.value); } catch (e) {} });

  function buildMessage() {
    var lines = items.map(function (it) {
      if (isCustom(it)) return '• كمية مخصصة ' + it.kg + ' كيلو = عرض سعر';
      return '• ' + P[it.p].name + ' ' + W[it.w] + ' ×' + it.q + ' = ' + money(lineTotal(it));
    });
    var msg = 'السلام عليكم، عايز أطلب:\n' + lines.join('\n') + '\nالإجمالي: ' + money(sum(items));
    if (hasCustom(items)) msg += '\n(الكميات المخصصة سعرها بيتحدد على واتساب)';
    var n = notes.value.trim();
    if (n) msg += '\nملاحظات: ' + n;
    return msg;
  }
  function waLink() { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(buildMessage()); }

  $('#sendOrder').addEventListener('click', function () {
    if (!items.length) { goStep(1); return; }
    try { if (window.MZ && window.MZ.bump) window.MZ.bump('orders'); } catch (e) {}
    var url = waLink();
    $('#waAgain').href = url;
    window.open(url, '_blank', 'noopener');
    goStep(3);
  });


  /* prices from the Products sheet (js/products-sheet.js) */
  document.addEventListener('ps:ready', function () {
    if (!window.PS) return;
    Object.keys(P).forEach(function (k) {
      var r = window.PS.byId[k];
      if (!r) return;
      if (r.half) P[k].prices.half = r.half;
      if (r.kilo) P[k].prices.kilo = r.kilo;
      if (r.name) P[k].name = r.name;
      if (!r.available) P[k].off = true;
    });
    items = load(); renderAdd(); render();
  });

  renderAdd();
  render();
  $('#notes').addEventListener('focus', function () {}, { once: true });
})();
