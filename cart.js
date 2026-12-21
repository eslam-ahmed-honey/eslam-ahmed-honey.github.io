/* Manahel Azzat al-Islam - cart: badges, add-to-cart, link to the order page */
(function () {
  var KEY = 'manahil_cart_v1';
  var P = { barsim: 1, mawalih: 1, habbat: 1, nuts: 1 };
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
  function showToast(text) {
    toast.innerHTML = '<span>' + text + '</span><a href="' + CART_PAGE + '">شوف السلة</a>';
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 5000);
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

  /* quantity controls on product pages */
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
        var found = null;
        for (var i = 0; i < items.length; i++) { if (items[i].p === pid && items[i].w === w) { found = items[i]; break; } }
        if (found) found.q += q; else items.push({ p: pid, w: w, q: q });
        added += q;
        inp.value = 0;
      });
      if (added) {
        save(items); render();
        showToast('اتضاف للسلة');
        addBtn.textContent = 'تمت الإضافة ✓';
        setTimeout(function () { addBtn.textContent = 'ضيف للطلب'; }, 1600);
      }
    });
  });

  render();
})();
