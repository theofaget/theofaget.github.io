/* =====================================================================
   PAGE « CE PORTFOLIO » : la vue éclatée.
   Les couches s'écartent au défilement, jusqu'à ce que le visiteur prenne
   le curseur. Si l'utilisateur préfère moins de mouvement, rien ne bouge seul.
   ===================================================================== */
(function () {
  'use strict';

  var section = document.querySelector('[data-eclate]');
  if (!section) return;

  var stage = section.querySelector('.eclate-stage');
  var range = section.querySelector('[data-eclate-range]');
  var out = section.querySelector('[data-eclate-out]');
  var rows = Array.prototype.slice.call(section.querySelectorAll('[data-layer]'));
  var plates = Array.prototype.slice.call(section.querySelectorAll('[data-plate]'));
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var manual = reduced;   // true : le défilement ne commande plus l'écartement
  var pinned = null;      // la couche choisie au clic ou au clavier
  var pct = document.documentElement.lang === 'en' ? '%' : '\u00a0%';   // 70 % en français, 70% en anglais
  var queued = false;

  function spread(value) {
    var v = Math.round(value);
    stage.style.setProperty('--x', (v / 100).toFixed(2));
    range.value = v;
    out.textContent = v + pct;
    range.setAttribute('aria-valuetext', v + pct);
  }

  function highlight(layer) {
    stage.classList.toggle('has-on', layer !== null);
    plates.forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-plate') === layer); });
  }

  function select(layer) {
    pinned = layer;
    rows.forEach(function (r) { r.setAttribute('aria-pressed', String(r.getAttribute('data-layer') === layer)); });
    highlight(layer);
    // Une couche choisie doit se voir : on écarte si l'empilement est encore fermé
    if (layer !== null && Number(range.value) < 55) { manual = true; spread(55); }
    // …et à l'écran : la légende est sous l'empilement, qui peut être sorti par le haut
    if (layer !== null) {
      var r = stage.getBoundingClientRect();
      var seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      if (seen < r.height * 0.6) stage.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }
  }

  range.addEventListener('input', function () { manual = true; spread(Number(range.value)); });

  rows.forEach(function (row) {
    var layer = row.getAttribute('data-layer');
    row.addEventListener('click', function () { select(pinned === layer ? null : layer); });
    row.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') highlight(layer); });
    row.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') highlight(pinned); });
  });
  plates.forEach(function (plate) {
    var layer = plate.getAttribute('data-plate');
    plate.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') highlight(layer); });
    plate.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') highlight(pinned); });
  });

  function follow() {
    queued = false;
    if (manual) return;
    var h = window.innerHeight;
    var top = stage.getBoundingClientRect().top;
    // Fermé quand la vue entre par le bas de l'écran, écarté quand elle arrive au milieu
    spread(Math.min(1, Math.max(0, (h * 0.8 - top) / (h * 0.62))) * 100);
  }
  function onScroll() {
    if (manual || queued) return;
    queued = true;
    requestAnimationFrame(follow);
  }

  if (!reduced) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    follow();
  }
})();
