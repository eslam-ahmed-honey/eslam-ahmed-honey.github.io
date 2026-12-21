/* ==========================================================
   إعداد الشارة اللي تحت زرار الهيرو — كل اللي تغيّره هنا
   (مفيش أي كلام عن الموسم أو التوفر — الشارة محايدة)
   ========================================================== */
window.HERO_BADGE = {
  label: "من المنحل مباشرة",      // النص اللي بيظهر
  linkText: "شوف كل الأنواع",      // نص اللينك (سيبه فاضي "" لو مش عايز لينك)
  linkHref: "#products"            // مكان اللينك
};

(function () {
  var cfg = window.HERO_BADGE || {};
  var nodes = document.querySelectorAll("[data-hero-badge]");
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    var txt = el.querySelector(".btxt");
    if (txt && cfg.label) txt.textContent = cfg.label;
    var a = el.querySelector("a");
    if (a) {
      if (cfg.linkText) { a.textContent = cfg.linkText; a.href = cfg.linkHref || "#products"; }
      else { a.parentNode.removeChild(a); }
    }
  }
})();
