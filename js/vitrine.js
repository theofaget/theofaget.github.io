/* =====================================================================
   VITRINE — interactions de l'accueil
   Sans bibliothèque. Tout s'arrête si le visiteur préfère moins de mouvement.
   ===================================================================== */
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- Le clavier du portable : 5 rangées de 14 touches, puis la barre d'espace */
  const keys = document.querySelector('[data-keys]');
  if (keys) {
    let html = '<i></i>'.repeat(14 * 5);
    html += '<i></i>'.repeat(4) + '<i class="k6"></i>' + '<i></i>'.repeat(4);
    keys.innerHTML = html;
  }

  /* ---- 73 carrés, un par poste source (fenêtre Enedis) */
  document.querySelectorAll('[data-tally]').forEach(el => {
    el.innerHTML = '<i></i>'.repeat(+el.dataset.tally);
  });

  /* ---- Année du pied de page */
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---- En-tête : fond flouté dès qu'on quitte le haut de page */
  const top = document.querySelector('[data-top]');
  const onScrollTop = () => top && top.classList.toggle('is-scrolled', scrollY > 20);
  onScrollTop();
  addEventListener('scroll', onScrollTop, { passive: true });

  /* ---- Entrée de la scène */
  const stage = document.querySelector('[data-stage]');
  const wins = stage ? [...stage.querySelectorAll('.win')] : [];
  if (stage) {
    const start = () => requestAnimationFrame(() => {
      stage.classList.add('is-in');
      setTimeout(() => stage.classList.add('is-ready'), 1400);
    });
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
    setTimeout(start, 1800); // au cas où une image tarde
  }

  /* ---- Profondeur : la souris décale les fenêtres, le défilement les écarte */
  if (stage && !calm) {
    let mx = 0, my = 0, ticking = false;
    const side = w => w.classList.contains('win--tl') || w.classList.contains('win--bl') ? -1
                    : w.classList.contains('win--tr') || w.classList.contains('win--br') ? 1 : 0;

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
  }

  /* ---- Apparition au défilement */
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-shown'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-shown'));
  }

  /* ---- La session de l'agent : les lignes arrivent une par une */
  const term = document.querySelector('[data-term]');
  if (term) {
    const lines = [...term.querySelectorAll('.term-line')];
    const play = () => lines.forEach((l, i) => setTimeout(() => l.classList.add('is-on'), 350 + i * (i === 0 ? 0 : 520)));
    if ('IntersectionObserver' in window && !calm) {
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { play(); io.disconnect(); }
      }, { threshold: .35 });
      io.observe(term);
    } else {
      lines.forEach(l => l.classList.add('is-on'));
    }
  }

  /* ---- Copier l'adresse e-mail */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    const status = btn.closest('.contact-body')?.querySelector('.copy-status');
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        if (status) status.textContent = 'Adresse copiée.';
      } catch {
        if (status) status.textContent = btn.dataset.copy;
      }
      setTimeout(() => { if (status) status.textContent = ''; }, 3000);
    });
  });
})();
