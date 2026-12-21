(function(){
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-full]'));
  if (!items.length) return;
  var ov = document.createElement('div');
  ov.className = 'lbx';
  ov.hidden = true;
  ov.innerHTML = '<button class="lbx-x" aria-label="إغلاق">\u00d7</button>' +
                 '<button class="lbx-prev" aria-label="السابق">\u2039</button>' +
                 '<button class="lbx-next" aria-label="التالي">\u203a</button>' +
                 '<figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(ov);
  var img = ov.querySelector('img'), cap = ov.querySelector('figcaption'), idx = 0, cur = [];
  function group(el){
    var box = el.closest('.masonry, .api-grid, .api-hero, .gal, .apiary') || document.body;
    return Array.prototype.slice.call(box.querySelectorAll('[data-full]'));
  }
  function show(i){
    if (!cur.length) return;
    idx = (i + cur.length) % cur.length;
    var el = cur[idx];
    var inner = el.querySelector('img');
    img.src = el.getAttribute('data-full');
    img.alt = inner ? inner.alt : '';
    var fig = el.closest('figure');
    var c = fig ? fig.querySelector('figcaption') : null;
    if (c && c.textContent.trim()) { cap.textContent = c.textContent.trim(); cap.hidden = false; }
    else { cap.textContent = ''; cap.hidden = true; }
    ov.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function close(){ ov.hidden = true; img.src = ''; document.body.style.overflow = ''; }
  items.forEach(function(el){
    el.addEventListener('click', function(e){ e.preventDefault(); cur = group(el); show(cur.indexOf(el)); });
  });
  ov.querySelector('.lbx-x').addEventListener('click', close);
  ov.querySelector('.lbx-prev').addEventListener('click', function(e){ e.stopPropagation(); show(idx - 1); });
  ov.querySelector('.lbx-next').addEventListener('click', function(e){ e.stopPropagation(); show(idx + 1); });
  ov.addEventListener('click', function(e){ if (e.target === ov) close(); });
  document.addEventListener('keydown', function(e){
    if (ov.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx + 1);
    if (e.key === 'ArrowRight') show(idx - 1);
  });
})();
