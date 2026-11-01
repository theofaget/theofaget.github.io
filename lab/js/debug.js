// ?debug : panneau de réglages lil-gui. ?act=N saute à un acte (0 à 4). ?q=0..3 fixe la qualité. ?calm simule moins de mouvement.
export async function debugPanel({ engine, director }) {
  const { GUI } = await import('lil-gui');
  const gui = new GUI({ title: 'Z = 90' });
  const f = engine.fx;
  const add = (folder, key, min, max) => folder.add(f, key, min, max).listen();

  const part = gui.addFolder('Particules');
  add(part, 'alpha', 0, 2); add(part, 'hold', 0, 1); add(part, 'curl', 0, 3); add(part, 'swirl', 0, 3); add(part, 'damp', 0.85, 1);
  add(part, 'pointerForce', -10, 12); add(part, 'pointerRadius', 0.3, 4); add(part, 'explode', 0, 5); add(part, 'morph', 0, 1);

  const nucl = gui.addFolder('Noyau');
  add(nucl, 'build', 0, 1); add(nucl, 'cap', 0, 1); add(nucl, 'vibe', 0, 3); add(nucl, 'quad', 0, 3); add(nucl, 'neck', 0, 1); add(nucl, 'split', 0, 1);

  const post = gui.addFolder('Image');
  add(post, 'bloom', 0, 3); add(post, 'exposure', 0.2, 4); add(post, 'ca', 0, 0.06); add(post, 'white', 0, 1); add(post, 'flash', 0, 1); add(post, 'camPull', 0, 4);

  const q = { qualiteAuto: !engine.lockQuality, particules: engine.visibleParticles, dpr: engine.dpr };
  const qual = gui.addFolder('Qualité');
  qual.add(q, 'qualiteAuto').onChange((v) => { engine.lockQuality = !v; });
  qual.add(q, 'particules', 5000, engine.count, 1000).onChange((v) => engine.setDrawCount(v));
  qual.add(q, 'dpr', 0.5, 2, 0.25).onChange((v) => engine.setDpr(v));

  const acts = { 'Acte 1': () => go(1), 'Acte 2': () => go(2), 'Acte 3': () => go(3), 'Révélation': () => director.skip(), Rejouer: () => director.replay() };
  const go = (n) => { const u = new URL(location.href); u.searchParams.set('act', n); location.href = u.href; };
  const nav = gui.addFolder('Actes');
  Object.keys(acts).forEach((k) => nav.add(acts, k));
  gui.close();
}
