(function(){
  function cleanUrl(){ return location.origin + location.pathname; }
  function copyText(text, ok, fail){
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function(){ fallback(); });
    } else { fallback(); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly','');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch(e) { if (fail) fail(); }
      document.body.removeChild(ta);
    }
  }
  document.querySelectorAll('[data-share]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var msg = document.title + '\n' + cleanUrl();
      window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  });
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    var label = btn.textContent;
    btn.addEventListener('click', function(){
      copyText(cleanUrl(), function(){
        btn.textContent = 'اتنسخ اللينك ✓';
        btn.classList.add('is-copied');
        setTimeout(function(){ btn.textContent = label; btn.classList.remove('is-copied'); }, 2200);
      }, function(){
        btn.textContent = 'انسخ من فوق';
        setTimeout(function(){ btn.textContent = label; }, 2200);
      });
    });
  });
})();
