/* =====================================================================
   VITRINE — la scène de l'accueil
   Le clavier, l'entrée des fenêtres, la profondeur à la souris et au
   défilement. Le reste (en-tête, menu, apparitions) : js/site.js.
   ===================================================================== */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- Le clavier du portable : 5 rangées de 14 touches, puis la barre d'espace */
  const keys = document.querySelector('[data-keys]');
  if (keys) keys.innerHTML = '<i></i>'.repeat(14 * 5) + '<i></i>'.repeat(4) + '<i class="k6"></i>' + '<i></i>'.repeat(4);

  const stage = document.querySelector('[data-stage]');
  if (!stage) return;
  const wins = [...stage.querySelectorAll('.win')];

  /* ---- Entrée de la scène (une seule fois par visite : voir le <head>) */
  const start = () => requestAnimationFrame(() => {
    stage.classList.add('is-in');
    setTimeout(() => stage.classList.add('is-ready'), document.documentElement.classList.contains('no-intro') ? 0 : 1400);
  });
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  setTimeout(start, 1800); // au cas où une image tarde

  if (calm) return;

  /* ---- Profondeur : la souris décale les fenêtres, le défilement les écarte */
  let mx = 0, my = 0, ticking = false;
  const side = w => w.matches('.win--tl, .win--bl') ? -1 : w.matches('.win--tr, .win--br') ? 1 : 0;

  const apply = () => {
    ticking = false;
    if (!stage.classList.contains('is-ready')) return;
    const u = stage.offsetWidth / 100;
    const s = Math.min(Math.max(scrollY / innerHeight, 0), 1.2); // 0 en haut, 1 après un écran
    wins.forEach(w => {
      const d = +w.dataset.depth || 1;
      const x = mx * d * u * .6 + side(w) * s * u * 9;
      const y = my * d * u * .45 - s * d * u * 6;
      w.style.setProperty('--px', x.toFixed(1) + 'px');
      w.style.setProperty('--py', y.toFixed(1) + 'px');
    });
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } };

  if (fine) {
    addEventListener('pointermove', e => {
      mx = e.clientX / innerWidth * 2 - 1;
      my = e.clientY / innerHeight * 2 - 1;
      ask();
    }, { passive: true });
  }
  addEventListener('scroll', ask, { passive: true });
  stage.addEventListener('transitionend', ask);
})();
