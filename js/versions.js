/* =====================================================================
   SÉLECTEUR DE VERSION : « Ancienne | Nouvelle ». En haut au centre sur
   ordinateur (dans l'en-tête), en bas à gauche sur téléphone.
   La nouvelle version est à la racine, l'ancienne (avant la refonte de
   décembre 2026) dans v1/. Le même fichier sert aux deux : il repère la
   version de la page, puis envoie vers la page équivalente de l'autre.
   À retirer, avec le dossier v1/, une fois la version choisie.
   ===================================================================== */
(() => {
  const me = document.currentScript;
  if (!me) return;
  const root = me.src.replace(/js\/versions\.js(\?.*)?$/, '');
  let path = location.href.split('#')[0].split('?')[0];
  if (!path.startsWith(root)) return;
  path = path.slice(root.length).replace(/(^|\/)index\.html$/, '$1');
  const hash = location.hash.slice(1);

  const old = path.startsWith('v1/');
  const en = path.startsWith('en/');
  let other;
  if (old) {
    const p = path.slice(3);
    const stage = { 'dossiers/cea-lmj.html': 'cea', 'dossiers/g2e.html': 'g2e', 'dossiers/enedis.html': 'enedis' }[p];
    other = stage ? 'dossiers/experiences.html#' + stage : p;
  } else {
    const p = en ? path.slice(3) : path;
    if (p === 'dossiers/experiences.html') {
      other = 'v1/dossiers/' + ({ g2e: 'g2e', enedis: 'enedis' }[hash] || 'cea-lmj') + '.html';
    } else if (['dossiers/advicems.html', 'dossiers/formula-student.html', 'dossiers/startpage.html', 'dossiers/ce-site.html'].includes(p)) {
      other = 'v1/' + p;
    } else {
      other = 'v1/';
    }
  }

  const t = en ? { label: 'Site version', old: 'Previous', now: 'New' } : { label: 'Version du site', old: 'Ancienne', now: 'Nouvelle' };
  const css = document.createElement('style');
  css.textContent = `
.vsw { position: fixed; z-index: 2147483000; left: max(14px, env(safe-area-inset-left)); bottom: max(14px, env(safe-area-inset-bottom));
  display: flex; gap: 3px; padding: 4px; border-radius: 999px; background: rgba(28, 27, 26, .92); color: #fff;
  box-shadow: 0 10px 30px -10px rgba(0, 0, 0, .45); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
  font: 600 12px/1 Archivo, system-ui, -apple-system, "Segoe UI", sans-serif; letter-spacing: .02em; }
.vsw a { display: block; padding: 8px 13px; border-radius: 999px; color: inherit; text-decoration: none; transition: background .2s; }
.vsw a:hover { background: rgba(255, 255, 255, .12); }
.vsw a[aria-current] { background: #fff; color: #1C1B1A; }
.vsw a:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
@media (min-width: 900px) { .vsw { left: 50%; bottom: auto; top: 14px; transform: translateX(-50%); } }
@media print { .vsw { display: none; } }`;
  const nav = document.createElement('nav');
  nav.className = 'vsw';
  nav.setAttribute('aria-label', t.label);
  const link = (label, href, here) => `<a href="${here ? '#' : root + href}"${here ? ' aria-current="page"' : ''}>${label}</a>`;
  nav.innerHTML = link(t.old, other, old) + link(t.now, other, !old);
  nav.querySelector('[aria-current]').addEventListener('click', e => e.preventDefault());
  document.head.append(css);
  document.body.append(nav);

  // Sur téléphone, le sélecteur se pose au-dessus des barres fixées en bas d'écran
  // (l'ancienne version en a une : e-mail, appeler)
  const wide = matchMedia('(min-width: 900px)');
  const lift = () => {
    nav.style.bottom = '';
    if (wide.matches) return;
    let top = innerHeight;
    const hits = [4, 14, 24].flatMap(dy => document.elementsFromPoint(24, innerHeight - dy));
    for (const el of new Set(hits)) {
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        if (e === nav) break;
        const pos = getComputedStyle(e).position;
        if (pos !== 'fixed' && pos !== 'sticky') continue;
        const r = e.getBoundingClientRect();
        if (r.height < innerHeight / 2 && r.bottom >= innerHeight - 30) top = Math.min(top, r.top);
      }
    }
    if (top < innerHeight) nav.style.bottom = `${Math.round(innerHeight - top + 10)}px`;
  };
  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; lift(); }); } };
  addEventListener('resize', later);
  addEventListener('scroll', later, { passive: true });
  addEventListener('load', lift);
  lift();
  // Pas de transition animée d'une version à l'autre : l'ancienne n'en déclare pas
  addEventListener('pageswap', e => {
    const to = e.activation && e.activation.entry && e.activation.entry.url;
    if (e.viewTransition && to && to.startsWith(root) && to.slice(root.length).startsWith('v1/') !== old) e.viewTransition.skipTransition();
  });
})();
