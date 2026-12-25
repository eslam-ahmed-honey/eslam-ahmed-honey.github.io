/* Manahel Azzat al-Islam - cart: badges, add-to-cart, link to the order page */
(function () {
  var KEY = 'manahil_cart_v1';
  var P = { barsim: 1, mawalih: 1, habbat: 1, nuts: 1, wax: 1 };
  var CART_PAGE = 'cart.html';

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function save(items) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} }
  function count(items) { return items.reduce(function (s, it) { return s + (it.q || 1); }, 0); }

  var items = read().filter(function (it) {
    if (it.p === 'custom') return it.kg > 0;
    return P[it.p] && it.q > 0;
  });

  /* floating button -> order page */
  var fab = document.createElement('a');
  fab.className = 'cart-fab';
  fab.href = CART_PAGE;
  fab.setAttribute('aria-label', 'سلة الطلب');
  fab.innerHTML = '<span class="cart-ico" aria-hidden="true">🛒</span><span class="cart-txt">السلة</span><span class="cart-badge" hidden>0</span>';
  document.body.appendChild(fab);

  /* toast after adding */
  var toast = document.createElement('div');
  toast.className = 'cart-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.hidden = true;
  document.body.appendChild(toast);
  var toastTimer = null;
  function showToast(text, ms) {
    toast.innerHTML = '<span>' + text + '</span><a href="' + CART_PAGE + '">شوف الطلب</a>';
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, ms || 5000);
  }

  function render() {
    var n = count(items);
    [fab.querySelector('.cart-badge'), document.querySelector('.mbar-badge'), document.querySelector('.nav-cart-count')].forEach(function (b) {
      if (!b) return;
      if (n > 0) { b.hidden = false; b.textContent = n; } else { b.hidden = true; }
    });
  }

  /* mobile bar cart button -> order page */
  var mcart = document.querySelector('.mbar-cart');
  if (mcart) mcart.addEventListener('click', function () { window.location.href = CART_PAGE; });

  /* quantity controls on product pages: the stepper IS the cart */
  function findItem(pid, w) {
    for (var i = 0; i < items.length; i++) { if (items[i].p === pid && items[i].w === w) return items[i]; }
    return null;
  }
  function qtyOf(pid, w) { var it = findItem(pid, w); return it ? it.q : 0; }
  function setQty(pid, w, q) {
    q = parseInt(q, 10);
    if (isNaN(q) || q < 0) q = 0;
    if (q > 99) q = 99;
    var it = findItem(pid, w);
    if (q === 0) { if (it) items.splice(items.indexOf(it), 1); }
    else if (it) { it.q = q; }
    else { items.push({ p: pid, w: w, q: q }); }
    save(items); render();
    return q;
  }

  document.querySelectorAll('.order').forEach(function (box) {
    var pid = box.getAttribute('data-product');
    if (!P[pid]) return;
    box.querySelectorAll('input[data-weight]').forEach(function (inp) {
      var w = inp.getAttribute('data-weight');
      inp.value = qtyOf(pid, w);
      inp.addEventListener('input', function () {
        var v = parseInt(inp.value, 10);
        if (isNaN(v) || v < 0) v = 0;
        var before = qtyOf(pid, w);
        var now = setQty(pid, w, v);
        if (now !== v) inp.value = now;
        if (now > before) showToast('اتضاف للطلب', 2200);
      });
      inp.addEventListener('blur', function () { inp.value = qtyOf(pid, w); });
    });
    box.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        var w = b.getAttribute('data-w');
        var cur = qtyOf(pid, w);
        var next = cur + parseInt(b.getAttribute('data-step'), 10);
        next = setQty(pid, w, next);
        var inp = box.querySelector('input[data-weight="' + w + '"]');
        if (inp) inp.value = next;
        if (next > cur) showToast('اتضاف للطلب', 2200);
      });
    });
  });

  render();
})();
