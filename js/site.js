/* =====================================================================
   SITE — commun à toutes les pages
   En-tête, menu Projets, apparitions, carrés, copie de l'adresse,
   session de l'agent. Sans bibliothèque.
   ===================================================================== */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const watch = 'IntersectionObserver' in window && !calm;

  /* ---- En-tête : fond flouté dès qu'on quitte le haut de page,
          version sombre au-dessus des sections noires ([data-dark]) */
  const top = document.querySelector('[data-top]');
  const darks = [...document.querySelectorAll('[data-dark]')];
  if (top) {
    const onScroll = () => {
      top.classList.toggle('is-scrolled', scrollY > 20);
      const y = top.offsetHeight / 2;
      top.classList.toggle('is-dark', darks.some(d => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }));
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
  }

  /* ---- Menu Projets : se ferme au clic à côté, avec Échap, ou en choisissant */
  const menu = document.querySelector('[data-menu]');
  if (menu) {
    document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.open = false; }));
  }

  /* ---- Année du pied de page */
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---- Les carrés : un par poste source */
  document.querySelectorAll('[data-tally]').forEach(el => {
    let html = '';
    for (let k = 0; k < +el.dataset.tally; k++) html += `<i style="--k:${k}"></i>`;
    el.innerHTML = html;
  });

  /* ---- Apparition au défilement */
  const reveals = document.querySelectorAll('[data-reveal]');
  if (watch) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-shown'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-shown'));
  }

  /* ---- La session de l'agent : les lignes arrivent une par une */
  document.querySelectorAll('[data-term]').forEach(term => {
    const lines = [...term.querySelectorAll('.term-line')];
    const play = () => lines.forEach((l, i) => setTimeout(() => l.classList.add('is-on'), 300 + i * 480));
    if (watch) {
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { play(); io.disconnect(); }
      }, { threshold: .3 });
      io.observe(term);
    } else {
      lines.forEach(l => l.classList.add('is-on'));
    }
  });

  /* ---- Copier l'adresse e-mail */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    const status = document.querySelector('.copy-status');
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
