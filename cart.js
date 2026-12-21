/* Manahel Azzat al-Islam - order cart (localStorage + WhatsApp checkout) */
(function () {
  var WA = '201066247193';
  var KEY = 'manahil_cart_v1';
  var P = {
    barsim:  { name: 'عسل برسيم',        prices: { half: 100, kilo: 200 } },
    mawalih: { name: 'عسل موالح',        prices: { half: 150, kilo: 300 } },
    habbat:  { name: 'عسل حبة البركة',   prices: { half: 125, kilo: 250 } },
    nuts:    { name: 'عسل بالمكسرات',    prices: { half: 125, kilo: 250 } }
  };
  var W = { half: 'نص كيلو', kilo: 'كيلو' };

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
  }
  function keyOf(p, w) { return p + '|' + w; }
  function isCustom(it) { return it.p === 'custom'; }
  function lineTotal(it) {
    if (isCustom(it)) return null;
    return P[it.p].prices[it.w] * it.q;
  }
  function total(items) {
    var t = 0;
    items.forEach(function (it) { var l = lineTotal(it); if (l !== null) t += l; });
    return t;
  }
  function hasCustom(items) { return items.some(isCustom); }

  var items = read().filter(function (it) {
    if (isCustom(it)) return it.kg > 0;
    return P[it.p] && P[it.p].prices[it.w] && it.q > 0;
  });

  /* ---------- floating button + panel ---------- */
  var fab = document.createElement('button');
  fab.className = 'cart-fab';
  fab.type = 'button';
  fab.setAttribute('aria-label', 'سلة الطلب');
  fab.innerHTML = '<span class="cart-ico">🛒</span><span class="cart-txt">السلة</span><span class="cart-badge" hidden>0</span>';
  document.body.appendChild(fab);

  var panel = document.createElement('div');
  panel.className = 'cart-panel';
  panel.hidden = true;
  panel.innerHTML =
    '<div class="cart-head"><b>سلة الطلب</b><button class="cart-x" type="button" aria-label="إغلاق">✕</button></div>' +
    '<div class="cart-custom"><b>كمية مخصصة</b><div class="cc-row"><input type="number" min="1" max="500" step="1" value="" placeholder="الوزن بالكيلو" class="cc-in"><button type="button" class="cc-add">ضيف</button></div><small>مثال: 5 كيلو أو 10 كيلو. السعر بيتحدد على واتساب.</small></div>' +
    '<div class="cart-body"></div>' +
    '<div class="cart-foot"></div>';
  document.body.appendChild(panel);

  var body = panel.querySelector('.cart-body');
  var foot = panel.querySelector('.cart-foot');

  function render() {
    var n = items.reduce(function (s, it) { return s + it.q; }, 0);
    var badge = fab.querySelector('.cart-badge');
    if (n > 0) { badge.hidden = false; badge.textContent = n; } else { badge.hidden = true; }
    var mbadge = document.querySelector('.mbar-badge');
    if (mbadge) { if (n > 0) { mbadge.hidden = false; mbadge.textContent = n; } else { mbadge.hidden = true; } }

    if (!items.length) {
      body.innerHTML = '<p class="cart-empty">السلة فاضية. اختار الكمية من أي نوع وضيفها للطلب.</p>';
      foot.innerHTML = '<div class="cart-pay"><b>طرق الدفع</b><span>فودافون كاش · إنستاباي · كاش عند الاستلام</span><small>تفاصيل الدفع بتتبعت على واتساب بعد تأكيد الطلب.</small></div>';
      return;
    }

    var html = '';
    items.forEach(function (it, i) {
      if (isCustom(it)) {
        html += '<div class="cart-item" data-i="' + i + '">' +
          '<div class="ci-name">كمية مخصصة <small>' + it.kg + ' كيلو</small></div>' +
          '<div class="ci-qty"><span>—</span></div>' +
          '<div class="ci-price">عرض سعر</div>' +
          '<button class="ci-del" type="button" data-del aria-label="حذف">✕</button>' +
        '</div>';
        return;
      }
      var price = P[it.p].prices[it.w];
      html += '<div class="cart-item" data-i="' + i + '">' +
        '<div class="ci-name">' + P[it.p].name + ' <small>' + W[it.w] + '</small></div>' +
        '<div class="ci-qty">' +
          '<button type="button" data-dec aria-label="تقليل">−</button>' +
          '<span>' + it.q + '</span>' +
          '<button type="button" data-inc aria-label="زيادة">+</button>' +
        '</div>' +
        '<div class="ci-price">' + (price * it.q) + ' جنيه</div>' +
        '<button class="ci-del" type="button" data-del aria-label="حذف">✕</button>' +
      '</div>';
    });
    body.innerHTML = html;

    var t = total(items);
    var lbl = hasCustom(items) ? 'الإجمالي (للأصناف المسعّرة)' : 'الإجمالي';
    foot.innerHTML =
      '<div class="cart-total"><span>' + lbl + '</span><b>' + t + ' جنيه</b></div>' +
      (hasCustom(items) ? '<p class="cart-note">الكميات المخصصة سعرها بيتحدد على واتساب.</p>' : '') +
      '<div class="cart-pay"><b>طرق الدفع</b><span>فودافون كاش · إنستاباي · كاش عند الاستلام</span><small>تفاصيل الدفع بتتبعت على واتساب بعد تأكيد الطلب.</small></div>' +
      '<button class="btn cart-send" type="button">ابعت الطلب على واتساب</button>' +
      '<p class="cart-note">السعر النهائي والتوصيل بيتأكدوا على واتساب.</p>';
    foot.querySelector('.cart-send').addEventListener('click', sendOrder);
  }

  function sendOrder() {
    if (!items.length) return;
    var lines = items.map(function (it) {
      if (isCustom(it)) return 'كمية مخصصة ' + it.kg + ' كيلو = عرض سعر';
      var price = P[it.p].prices[it.w];
      return P[it.p].name + ' ' + W[it.w] + ' ×' + it.q + ' = ' + (price * it.q) + ' جنيه';
    });
    var msg = 'السلام عليكم، عايز أطلب:\n' + lines.join('\n') + '\nالإجمالي: ' + total(items) + ' جنيه';
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }

  body.addEventListener('click', function (e) {
    var row = e.target.closest('.cart-item');
    if (!row) return;
    var i = +row.getAttribute('data-i');
    if (e.target.hasAttribute('data-inc')) { items[i].q += 1; }
    else if (e.target.hasAttribute('data-dec')) { items[i].q -= 1; if (items[i].q < 1) items.splice(i, 1); }
    else if (e.target.hasAttribute('data-del')) { items.splice(i, 1); }
    else return;
    save(items); render();
  });

  var ccIn = panel.querySelector('.cc-in');
  var ccAdd = panel.querySelector('.cc-add');
  if (ccAdd) ccAdd.addEventListener('click', function () {
    var kg = parseInt(ccIn.value, 10);
    if (!kg || kg < 1) { ccIn.focus(); return; }
    items.push({ p: 'custom', kg: kg, q: 1 });
    save(items); render();
    ccIn.value = '';
    ccAdd.textContent = 'تمت الإضافة ✓';
    setTimeout(function () { ccAdd.textContent = 'ضيف'; }, 1500);
  });

  fab.addEventListener('click', function () { panel.hidden = false; document.body.classList.add('cart-open'); });
  var mcart = document.querySelector('.mbar-cart');
  if (mcart) mcart.addEventListener('click', function () { panel.hidden = false; document.body.classList.add('cart-open'); });
  panel.querySelector('.cart-x').addEventListener('click', function () { panel.hidden = true; document.body.classList.remove('cart-open'); });

  /* ---------- quantity controls ---------- */
  document.querySelectorAll('.order').forEach(function (box) {
    var pid = box.getAttribute('data-product');
    if (!P[pid]) return;
    box.querySelectorAll('input[data-weight]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var v = parseInt(inp.value, 10);
        if (isNaN(v) || v < 0) v = 0;
        inp.value = v;
      });
    });
    box.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        var inp = box.querySelector('input[data-weight="' + b.getAttribute('data-w') + '"]');
        if (!inp) return;
        var v = parseInt(inp.value, 10) || 0;
        v += parseInt(b.getAttribute('data-step'), 10);
        if (v < 0) v = 0;
        if (v > 99) v = 99;
        inp.value = v;
      });
    });
    var addBtn = box.querySelector('[data-add]');
    if (addBtn) addBtn.addEventListener('click', function () {
      var added = 0;
      box.querySelectorAll('input[data-weight]').forEach(function (inp) {
        var w = inp.getAttribute('data-weight');
        var q = parseInt(inp.value, 10) || 0;
        if (q < 1) return;
        var k = keyOf(pid, w);
        var found = null;
        for (var i = 0; i < items.length; i++) { if (keyOf(items[i].p, items[i].w) === k) { found = items[i]; break; } }
        if (found) found.q += q; else items.push({ p: pid, w: w, q: q });
        added += q;
        inp.value = 0;
      });
      if (added) {
        save(items); render();
        panel.hidden = false; document.body.classList.add('cart-open');
        addBtn.textContent = 'تمت الإضافة ✓';
        setTimeout(function () { addBtn.textContent = 'ضيف للطلب'; }, 1600);
      }
    });
  });

  render();
})();
