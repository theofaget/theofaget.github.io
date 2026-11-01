// Morphing final : la case est dessinée dans un canvas 2D, puis échantillonnée.
// Chaque particule reçoit une place. Le même plan sert au SVG net, posé par-dessus :
// particules et SVG tombent donc exactement au même endroit.

export const CASE = { w: 300, h: 370, stroke: 3 };

// Plan de la case, dans le repère du viewBox du SVG de lab.html (garder les deux identiques)
const TEXTS = [
  { text: '90',      x: 24,  y: 54,  font: '500 34px "JetBrains Mono", monospace', channel: 'b', align: 'left' },
  { text: 'Th',      x: 150, y: 222, font: '300 178px "Newsreader", Georgia, serif', channel: 'g', align: 'center' },
  { text: 'Thorium', x: 150, y: 288, font: '400 40px "Newsreader", Georgia, serif', channel: 'b', align: 'center' },
  { text: '232,04',  x: 150, y: 336, font: '400 27px "JetBrains Mono", monospace', channel: 'b', align: 'center' },
];

const CHANNEL = { r: '#ff0000', g: '#00ff00', b: '#0000ff' };

function draw(scale) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(CASE.w * scale);
  c.height = Math.ceil(CASE.h * scale);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.scale(scale, scale);
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = CHANNEL.r;
  ctx.lineWidth = CASE.stroke;
  ctx.strokeRect(CASE.stroke, CASE.stroke, CASE.w - CASE.stroke * 2, CASE.h - CASE.stroke * 2);
  ctx.textBaseline = 'alphabetic';
  for (const t of TEXTS) {
    ctx.font = t.font;
    ctx.textAlign = t.align;
    ctx.fillStyle = CHANNEL[t.channel];
    ctx.fillText(t.text, t.x, t.y);
  }
  return ctx.getImageData(0, 0, c.width, c.height);
}

/**
 * Remplit la texture des cibles. `rect` : place du SVG à l'écran, en pixels.
 * w = 0 : la particule reste de la poussière ; 1 : cadre et texte ; 2 : le symbole Th.
 */
export function buildTargets(engine, rect) {
  const scale = 3;
  const img = draw(scale);
  const lists = { r: [], g: [], b: [] };
  const d = img.data;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      if (d[i + 1] > 128) lists.g.push(x, y);
      else if (d[i + 2] > 128) lists.b.push(x, y);
      else if (d[i] > 128) lists.r.push(x, y);
    }
  }
  const data = engine.targetData;
  const n = data.length / 4;
  const pxW = rect.width / img.width, pxH = rect.height / img.height;
  const place = engine._p || (engine._p = { x: 0, y: 0 });
  const toWorld = (ix, iy) => {
    const sx = rect.left + (ix + Math.random()) * pxW;
    const sy = rect.top + (iy + Math.random()) * pxH;
    place.x = (sx / engine.w - 0.5) * engine.viewW;
    place.y = (0.5 - sy / engine.h) * engine.viewH;
    return place;
  };
  for (let i = 0; i < n; i++) {
    const k = i * 4, r = Math.random();
    let list = null, tag = 1;
    if (r < 0.5) { list = lists.g; tag = 2; }
    else if (r < 0.8) list = lists.b;
    else if (r < 0.94) list = lists.r;
    if (!list || !list.length) { data[k + 3] = 0; continue; }
    const j = Math.floor(Math.random() * (list.length / 2)) * 2;
    const p = toWorld(list[j], list[j + 1]);
    data[k] = p.x; data[k + 1] = p.y; data[k + 2] = (Math.random() - 0.5) * 0.02; data[k + 3] = tag;
  }
  engine.targetTex.needsUpdate = true;
}

/** Un éclair plié à la main : le thorium tient son nom de Thor. */
export function boltPath(x0, y0, x1, y1, seed = Math.random()) {
  let pts = [[x0, y0], [x1, y1]];
  let spread = Math.hypot(x1 - x0, y1 - y0) * 0.18;
  let s = seed * 1000;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 - 0.5; };
  for (let g = 0; g < 5; g++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      next.push([(ax + bx) / 2 + rnd() * spread, (ay + by) / 2 + rnd() * spread * 0.25], [bx, by]);
    }
    pts = next;
    spread *= 0.55;
  }
  return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
}
