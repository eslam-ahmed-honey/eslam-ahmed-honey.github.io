/* Manahel Azzat al-Islam - visit counter (abacus, no cookies, no account) */
(function () {
  var BASE = 'https://abacus.jasoncameron.dev';
  var NS = 'eslam-honey-site';

  function bump(name) {
    try {
      return fetch(BASE + '/hit/' + NS + '/' + encodeURIComponent(name), { cache: 'no-store' });
    } catch (e) { return null; }
  }

  function get(name) {
    return fetch(BASE + '/get/' + NS + '/' + encodeURIComponent(name), { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) return 0;
        return r.json().then(function (j) {
          return (j && typeof j.value === 'number') ? j.value : 0;
        });
      })
      .catch(function () { return 0; });
  }

  window.MZ = { get: get, bump: bump };

  var skip = /(stats|messages|admin)\.html$/.test(location.pathname);
  var counted = false;
  try { counted = sessionStorage.getItem('mz_visit') === '1'; } catch (e) {}
  if (skip) counted = true;
  if (!counted) {
    try { sessionStorage.setItem('mz_visit', '1'); } catch (e) {}
    bump('visits');
  }
})();
