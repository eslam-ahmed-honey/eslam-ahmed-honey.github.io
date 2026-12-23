/* Manahel Azzat al-Islam - products & prices from the Products sheet (CSV) */
(function () {
  var CSV = 'https://docs.google.com/spreadsheets/d/1g_oTwB_b6Vu65NVAdBjUTzW3Lex7gCenbZ6ozKcwin8/gviz/tq?tqx=out:csv&sheet=Products';
  var PS = { byId: {}, list: [], ready: null, ok: false };
  window.PS = PS;

  function parseCSV(text) {
    var rows = [], row = [], cur = '', q = false, i;
    for (i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else { q = false; } }
        else { cur += c; }
      } else if (c === '"') { q = true; }
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c === '\r') { }
      else { cur += c; }
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  function num(v) { var n = parseInt(String(v || '').replace(/[^\d]/g, ''), 10); return isNaN(n) ? null : n; }

  function apply() {
    if (!PS.ok) return;
    var ids = Object.keys(PS.byId);

    /* product pages: price rows + order labels + availability */
    document.querySelectorAll('.order[data-product]').forEach(function (box) {
      var r = PS.byId[box.getAttribute('data-product')];
      if (!r) return;
      var rows = box.querySelectorAll('.ord-row');
      var w = ['half', 'kilo'];
      rows.forEach(function (row, idx) {
        var price = r[w[idx]];
        var small = row.querySelector('.lbl small');
        if (price && small) small.textContent = price + ' جنيه';
        if (!price) { var q = row.querySelector('.qty'); if (q) q.style.display = 'none'; }
      });
      if (!r.available) markUnavailable(box.closest('.p-info') || box.parentNode);
    });

    document.querySelectorAll('.spec li').forEach(function (li) {
      var span = li.querySelector('span'), b = li.querySelector('b');
      if (!span || !b) return;
      var info = pageProduct();
      if (!info) return;
      var t = span.textContent.trim();
      if (t === 'نص كيلو' && info.half) b.textContent = info.half + ' جنيه';
      if (t === 'كيلو' && info.kilo) b.textContent = info.kilo + ' جنيه';
    });

    function pageProduct() {
      var box = document.querySelector('.order[data-product]');
      return box ? PS.byId[box.getAttribute('data-product')] : null;
    }

    /* blend price text: sections by id + cards by data-pid */
    ids.forEach(function (id) {
      var r = PS.byId[id];
      if (!r.priceText) return;
      var sec = document.getElementById(id);
      if (sec) {
        sec.querySelectorAll('.price-slot, .p-note.price-slot').forEach(function (el) { el.textContent = r.priceText; });
        var nm = sec.querySelector('h2'); if (nm && r.name) nm.textContent = r.name;
        var dsc = sec.querySelector('.lead2'); if (dsc && r.desc) dsc.textContent = r.desc;
        if (!r.available) markUnavailable(sec.querySelector('.p-info') || sec);
      }
      var card = document.querySelector('.card[data-pid="' + id + '"]');
      if (card) {
        var h = card.querySelector('h3 a, h3'); if (h && r.name) h.textContent = r.name;
        var p = card.querySelector('.cb p'); if (p && r.desc) p.textContent = r.desc;
        var ps = card.querySelector('.price-slot'); if (ps) ps.textContent = r.priceText;
        if (!r.available) {
          var ph = card.querySelector('.ph');
          if (ph && !ph.querySelector('.tag-off')) {
            var t = document.createElement('span'); t.className = 'tag tag-off'; t.textContent = 'غير متوفر';
            ph.appendChild(t);
          }
          card.style.opacity = '.72';
        }
      }
    });

    /* new products from the sheet that have no card yet */
    var grid = document.querySelector('#products .cards');
    if (grid) {
      PS.list.slice().sort(function (a, b) { return (a.order || 99) - (b.order || 99); }).forEach(function (r) {
        if (!r.id || !r.name || !r.href) return;
        if (document.querySelector('.card[data-pid="' + r.id + '"]')) return;
        if (!(r.half || r.kilo || r.priceText)) return;
        var a = document.createElement('article');
        a.className = 'card';
        a.setAttribute('data-pid', r.id);
        var priceLine = r.priceText || ((r.half ? 'نص كيلو ' + r.half + ' جنيه' : '') + (r.kilo ? ' · كيلو ' + r.kilo + ' جنيه' : ''));
        a.innerHTML =
          '<div class="ph">' + (r.img ? '<img decoding="async" loading="lazy" src="' + r.img + '" alt="' + r.name + '">' : '') +
          (r.available ? '' : '<span class="tag tag-off">غير متوفر</span>') + '</div>' +
          '<div class="cb"><h3><a href="' + r.href + '">' + r.name + '</a></h3>' +
          '<p>' + (r.desc || '') + '</p>' +
          '<p class="price-slot">' + priceLine + '</p>' +
          '<a class="btn btn-sm" href="https://wa.me/201066247193?text=' + encodeURIComponent('السلام عليكم، عايز أستفسر عن ' + r.name + ' — السعر والتفاصيل') + '" target="_blank" rel="noopener">اطلب على واتساب</a></div>';
        grid.appendChild(a);
      });
    }

    document.dispatchEvent(new CustomEvent('ps:ready'));
  }

  function markUnavailable(host) {
    if (!host || host.querySelector('.ps-off')) return;
    var p = document.createElement('p');
    p.className = 'p-note ps-off';
    p.style.color = '#a33';
    p.textContent = 'غير متوفر حاليًا — كلّمنا على واتساب ونقولك إمتى يرجع.';
    host.appendChild(p);
    host.querySelectorAll('input[data-weight], .qty button').forEach(function (el) { el.disabled = true; });
  }

  PS.ready = fetch(CSV, { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.text() : ''; })
    .then(function (t) {
      if (!t) return;
      var rows = parseCSV(t);
      if (!rows.length) return;
      var head = rows.shift().map(function (h) { return h.trim(); });
      rows.forEach(function (cells) {
        if (!cells.length || !cells[0]) return;
        var o = {};
        head.forEach(function (h, i) { o[h] = (cells[i] || '').trim(); });
        var r = {
          id: o['id'],
          name: o['الاسم'],
          desc: o['الوصف'],
          half: num(o['سعر نص كيلو']),
          kilo: num(o['سعر كيلو']),
          priceText: o['السعر نص'],
          available: (o['متوفر'] || 'نعم').trim() !== 'لا',
          order: num(o['الترتيب']) || 99,
          href: o['الرابط'],
          img: o['الصورة']
        };
        PS.byId[r.id] = r; PS.list.push(r);
      });
      PS.ok = true;
      apply();
    })
    .catch(function () { });
})();
