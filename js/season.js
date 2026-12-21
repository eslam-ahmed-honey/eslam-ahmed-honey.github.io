/* ==========================================================
   إعداد الموسم — عدّل سطر واحد بس اللي تحت ده
   الاختيارات: "barsim" | "mawalih" | "habbat"
   ========================================================== */
window.SEASON = "mawalih";

(function () {
  var NAMES = {
    barsim:  "عسل برسيم",
    mawalih: "عسل موالح",
    habbat:  "عسل حبة البركة"
  };
  var key = String(window.SEASON || "").toLowerCase();
  var name = NAMES[key] || NAMES.mawalih;
  var nodes = document.querySelectorAll("[data-season-badge] b");
  for (var i = 0; i < nodes.length; i++) nodes[i].textContent = name;
})();
