/* =====================================================================
   LE TIR DU LASER MÉGAJOULE — dessiné au défilement, sur un <canvas>
   Schéma de principe, échelle libre. Les chiffres viennent de la description
   publique de l'installation par le CEA : https://www-lmj.cea.fr/lmj-description.html
   Pour modifier les textes : dossiers/cea-lmj.html.
   Pour modifier le rythme : le tableau T ci-dessous (de 0 à 1 sur la séquence).
   Sans JavaScript : le texte des six étapes, sans animation.
   Si le visiteur préfère moins de mouvement : une image fixe et le même texte.
   Page anglaise (<html lang="en">) : libellés et nombres en anglais, tableau EN ci-dessous.
   ===================================================================== */
(function () {
  'use strict';

  var run = document.querySelector('.laser-run');
  var canvas = run && run.querySelector('.laser-canvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');

  var T = { src: [0, .12], chain: [.12, .34], split: [.34, .5], route: [.5, .66], uv: [.66, .8], shot: [.8, .92], after: [.92, 1] };
  var IR = '255,74,42', UV = '167,139,255', SIGNAL = '255,194,14', PAPER = '228,229,224';
  var N = 176, SAMPLES = 20;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isEN = document.documentElement.lang === 'en';
  var EN = {
    'Pré.': 'Pre.', 'Préamplificateur': 'Preamplifier', 'Amplificateur': 'Amplifier', 'Filtre spatial': 'Spatial filter',
    'Source': 'Source', 'Chaîne amplificatrice, 100 m': 'Amplifier chain, 100 m', 'Chambre, 10 m': 'Chamber, 10 m',
    'À 8 m de la cible': '8 m from the target', 'Diagnostics de mesure': 'Measurement diagnostics',
    'Énergie du faisceau, infrarouge': 'Beam energy, infrared', 'faisceaux': 'beams', '22 lignes de 8': '22 rows of 8',
    'groupes de 4': 'groups of 4', 'Vers la chambre d\'expériences': 'To the target chamber',
    'Par faisceau, de l\'infrarouge à l\'ultraviolet': 'Per beam, from infrared to ultraviolet',
    'Sur la cible, en ultraviolet': 'On the target, in ultraviolet'
  };
  function tr(t) { return isEN && EN[t] ? EN[t] : t; }
  var steps = [].slice.call(run.querySelectorAll('.laser-step'));
  var ticks = [].slice.call(run.querySelectorAll('.laser-rail i'));
  var readV = run.querySelector('[data-read-v]'), readU = run.querySelector('[data-read-u]'), readL = run.querySelector('[data-read-l]');

  var w = 0, h = 0, dpr = 1, small = false, cx = 0, cy = 0, R = 0, Rs = 0, lines = [];

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, s) { return clamp((p - s[0]) / (s[1] - s[0])); }
  function sub(q, a, b) { return clamp((q - a) / (b - a)); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rgba(c, a) { return 'rgba(' + c + ',' + a + ')'; }

  /* ------------------------------------------------ Géométrie des 176 lignes */
  function layout() {
    var rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height;
    small = w <= 700;
    dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);

    cx = small ? w * .5 : w * .6;
    cy = small ? h * .4 : h * .48;
    R = Math.min(w, h) * (small ? .15 : .17);
    Rs = R * 1.6;                                       // sphère de 10 m, fin de chaîne à 8 m de la cible

    var top = h * .13, bottom = small ? h * .68 : h * .71;
    var gap = small ? 1.1 : 2;
    lines = [];
    for (var i = 0; i < N; i++) {
      var row = Math.floor(i / 8);                      // 22 lignes de 8
      var y = top + (row + .2 + (i % 8) / 8 * .68) / 22 * (bottom - top);
      var group = Math.floor(i / 4);                    // transport par groupes de 4
      var side = group % 2;                             // arrivée par la gauche ou par la droite
      var k = Math.floor(group / 2) / 21;
      var a = (-58 + 116 * k) * Math.PI / 180;
      var dirX = side ? Math.cos(a) : -Math.cos(a), dirY = Math.sin(a);
      var off = (i % 4 - 1.5) * gap;
      var px = cx + dirX * Rs - dirY * off, py = cy + dirY * Rs + dirX * off;
      var mx = cx + dirX * Rs * 1.32 - dirY * off, my = cy + dirY * Rs * 1.32 + dirX * off;
      var sx = side ? w + 4 : -4;
      var kx = mx + (side ? 1 : -1) * Math.max(20, Math.abs(sx - mx) * .35);

      var route = sample([[sx, y], [kx, y], [mx, my], [px, py]]);
      var flat = new Float32Array(SAMPLES * 2);
      for (var s = 0; s < SAMPLES; s++) {
        flat[s * 2] = sx + (side ? -1 : 1) * (w + 8) * s / (SAMPLES - 1);
        flat[s * 2 + 1] = y;
      }
      lines.push({ y: y, k: k, flat: flat, route: route, px: px, py: py });
    }
  }

  // Répartit SAMPLES points à intervalles réguliers sur une ligne brisée
  function sample(pts) {
    var lens = [0], total = 0, out = new Float32Array(SAMPLES * 2);
    for (var i = 1; i < pts.length; i++) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(total); }
    for (var s = 0, j = 1; s < SAMPLES; s++) {
      var d = total * s / (SAMPLES - 1);
      while (j < pts.length - 1 && lens[j] < d) j++;
      var f = (d - lens[j - 1]) / (lens[j] - lens[j - 1] || 1);
      out[s * 2] = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f;
      out[s * 2 + 1] = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f;
    }
    return out;
  }

  /* ----------------------------------------------------- Outils de dessin */
  function label(text, x, y, alpha, align, color) {
    if (alpha <= 0) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = rgba(color || PAPER, alpha);
    ctx.textAlign = align || 'left';
    ctx.font = '500 ' + (small ? 10.5 : 12) + 'px Archivo, Helvetica, sans-serif';
    ctx.fillText(tr(text), x, y);
  }

  function beam(points, reveal, color, width, alpha) {
    if (reveal <= 0 || alpha <= 0) return;
    var total = 0, i;
    for (i = 1; i < points.length; i++) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    var left = total * reveal, hx = points[0][0], hy = points[0][1];
    ctx.beginPath(); ctx.moveTo(hx, hy);
    for (i = 1; i < points.length && left > 0; i++) {
      var d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      var f = Math.min(1, left / d);
      hx = points[i - 1][0] + (points[i][0] - points[i - 1][0]) * f;
      hy = points[i - 1][1] + (points[i][1] - points[i - 1][1]) * f;
      ctx.lineTo(hx, hy); left -= d;
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = rgba(color, .18 * alpha); ctx.lineWidth = width * 6; ctx.stroke();
    ctx.strokeStyle = rgba(color, alpha); ctx.lineWidth = width; ctx.stroke();
    if (reveal < 1) {
      ctx.fillStyle = rgba('255,255,255', alpha);
      ctx.beginPath(); ctx.arc(hx, hy, width + 1.5, 0, 7); ctx.fill();
    }
  }

  function block(x0, x1, text, alpha, lit) {
    if (alpha <= 0) return;
    var bh = small ? 54 : 78;
    ctx.globalCompositeOperation = 'source-over';
    if (lit > 0) { ctx.fillStyle = rgba(IR, .14 * lit * alpha); ctx.fillRect(x0, cy - bh / 2, x1 - x0, bh); }
    ctx.strokeStyle = rgba(PAPER, .7 * alpha); ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x0) + .5, Math.round(cy - bh / 2) + .5, Math.round(x1 - x0), bh);
    if (text) label(text, x0, cy - bh / 2 - 9, .85 * alpha);
  }

  /* --------------------------------------- Étapes 1 et 2 : source et chaîne */
  function drawChain(p, t) {
    var qs = seg(p, T.src), qc = seg(p, T.chain), fade = 1 - sub(seg(p, T.split), 0, .3);
    if (fade <= 0) return;
    var x0 = w * .05, x1 = w * .95, L = x1 - x0;
    var at = function (f) { return x0 + L * f; };
    var seen = sub(qs, .25, .7) * fade, chainSeen = sub(qc, 0, .2) * fade;
    var name = small ? ['Pré.', 'A', 'F', 'A', 'F'] : ['Préamplificateur', 'Amplificateur', 'Filtre spatial', 'Amplificateur', 'Filtre spatial'];

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = rgba(SIGNAL, fade);
    var pulse = 1 + .35 * Math.sin(t / 240);
    ctx.fillRect(x0 - 4 * pulse, cy - 4 * pulse, 8 * pulse, 8 * pulse);
    label('Source', x0 - 4, cy + 26, fade);

    block(at(.03), at(.12), name[0], seen, sub(qs, .5, 1));
    block(at(.24), at(.36), name[1], chainSeen, sub(qc, .1, .5));
    block(at(.42), at(.5), name[2], chainSeen, 0);
    block(at(.6), at(.72), name[3], chainSeen, sub(qc, .2, .7));
    block(at(.78), at(.86), name[4], chainSeen, 0);

    // Miroir de fond de chaîne et cote des 100 m
    ctx.strokeStyle = rgba(PAPER, .8 * chainSeen); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, cy - 34); ctx.lineTo(x1, cy + 34); ctx.stroke();
    var dy = cy + (small ? 56 : 74);
    ctx.lineWidth = 1; ctx.strokeStyle = rgba(PAPER, .5 * chainSeen);
    ctx.beginPath(); ctx.moveTo(at(.18), dy); ctx.lineTo(x1, dy);
    ctx.moveTo(at(.18), dy - 6); ctx.lineTo(at(.18), dy + 6); ctx.moveTo(x1, dy - 6); ctx.lineTo(x1, dy + 6); ctx.stroke();
    label('Chaîne amplificatrice, 100 m', at(.18), dy + 20, .85 * chainSeen);

    beam([[x0, cy], [at(.15), cy]], qs, IR, 1 + qs, fade);
    // Deux allers-retours : quatre passages, de plus en plus épais
    var sp = small ? 5 : 9, xa = at(.17);
    var passes = [[at(.15), cy], [xa, cy - 3 * sp], [x1, cy - 3 * sp], [x1, cy - sp], [xa, cy - sp], [xa, cy + sp], [x1, cy + sp], [x1, cy + 3 * sp], [xa, cy + 3 * sp]];
    beam(passes, ease(qc), IR, 1.1 + 1.5 * qc, fade);
    // Les allers-retours laissent une trace qui s'épaissit
    if (qc > .95) beam([[0, cy], [w, cy]], 1, IR, 3.5, sub(qc, .95, 1) * fade);
  }

  /* ----------------------------------------------- Étapes 3 à 6 : les faisceaux */
  function drawLines(p) {
    var qp = seg(p, T.split), qr = seg(p, T.route), qs = seg(p, T.shot);
    var alpha = sub(qp, .1, .35) * (1 - sub(qs, .55, .9));
    if (alpha <= 0) return;
    var fan = ease(qp);
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    for (var i = 0; i < N; i++) {
      var l = lines[i];
      var m = ease(clamp((qr - .3 * l.k) / .7));
      for (var s = 0; s < SAMPLES; s++) {
        var fx = l.flat[s * 2], fy = cy + (l.flat[s * 2 + 1] - cy) * fan;
        var x = fx + (l.route[s * 2] - fx) * m, y = fy + (l.route[s * 2 + 1] - fy) * m;
        if (s) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
    }
    ctx.lineJoin = 'round';
    // Le halo n'arrive qu'au transport : avant, les 176 traits doivent rester distincts
    ctx.strokeStyle = rgba(IR, .1 * alpha * sub(qr, 0, .5)); ctx.lineWidth = small ? 2.5 : 4; ctx.stroke();
    ctx.strokeStyle = rgba(IR, (.5 + .3 * (1 - sub(qr, 0, .5))) * alpha); ctx.lineWidth = small ? .6 : .9; ctx.stroke();
  }

  function drawChamber(p, t) {
    var qr = seg(p, T.route), qu = seg(p, T.uv), qs = seg(p, T.shot), qa = seg(p, T.after);
    var show = sub(qr, .15, .7);
    if (show <= 0) return;

    // Sphère : elle se trace, puis masque les faisceaux qui passent derrière
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(16,23,34,' + (.92 * show) + ')';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.strokeStyle = rgba(PAPER, .85); ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ease(show)); ctx.stroke();

    // Cote du diamètre
    var dy = cy + R + (small ? 16 : 22), da = sub(qr, .5, 1) * (1 - sub(qs, .4, .7));
    ctx.strokeStyle = rgba(PAPER, .6 * da); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - R, dy); ctx.lineTo(cx + R, dy);
    ctx.moveTo(cx - R, dy - 5); ctx.lineTo(cx - R, dy + 5); ctx.moveTo(cx + R, dy - 5); ctx.lineTo(cx + R, dy + 5); ctx.stroke();
    label('Chambre, 10 m', cx, dy + 17, .9 * da, 'center');

    // Faisceaux ultraviolets : ils s'arrêtent en route, puis frappent ensemble au tir
    var reach = .62 * ease(qu) + .38 * ease(sub(qs, 0, .5));
    var alpha = sub(qu, 0, .2) * (1 - sub(qs, .55, .9));
    if (alpha > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      for (var i = 0; i < N; i++) {
        var l = lines[i];
        ctx.moveTo(l.px, l.py);
        ctx.lineTo(l.px + (cx - l.px) * reach, l.py + (cy - l.py) * reach);
      }
      ctx.strokeStyle = rgba(UV, .14 * alpha); ctx.lineWidth = small ? 2.5 : 4; ctx.stroke();
      ctx.strokeStyle = rgba(UV, .8 * alpha); ctx.lineWidth = small ? .7 : 1; ctx.stroke();
    }

    // Les 44 fins de chaîne : elles virent à l'ultraviolet
    var ports = sub(qr, .55, 1) * (1 - sub(qs, .6, .95));
    if (ports > 0) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = qu > 0 ? rgba(UV, ports) : rgba(PAPER, ports);
      for (var g = 0; g < 44; g++) {
        var c = lines[g * 4 + 1], d = lines[g * 4 + 2];
        var mx = (c.px + d.px) / 2, my = (c.py + d.py) / 2;
        ctx.fillRect(mx - 2.5, my - 2.5, 5, 5);
      }
    }
    label('À 8 m de la cible', cx, small ? cy - Rs - 10 : cy - R * .22, .9 * sub(qu, .1, .4) * (1 - sub(qs, 0, .3)), 'center', UV);

    // La cible
    ctx.globalCompositeOperation = 'source-over';
    var size = 3 + Math.sin(t / 300) * .6;
    ctx.fillStyle = rgba(SIGNAL, show);
    ctx.fillRect(cx - size, cy - size, size * 2, size * 2);

    // Après l'impact : les diagnostics recueillent les données
    if (qa > 0) {
      ctx.strokeStyle = rgba(SIGNAL, .9 * (1 - sub(qa, .75, 1) * .4)); ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (var n = 0; n < 12; n++) {
        var ang = n / 12 * Math.PI * 2 + .26, r0 = R * 1.08, r1 = r0 + R * .36 * ease(sub(qa, n * .03, .5 + n * .03));
        ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
        ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      }
      ctx.stroke();
      label('Diagnostics de mesure', cx, cy + R * 1.6 + 16, sub(qa, .3, .7), 'center', SIGNAL);
    }
  }

  function drawFlash(p) {
    var qs = seg(p, T.shot);
    var f = sub(qs, .46, .86);
    if (f <= 0) return;
    ctx.globalCompositeOperation = 'source-over';
    if (f < 1) {
      var peak = Math.sin(f * Math.PI);
      var rad = Math.max(w, h) * (.12 + 1.15 * f);
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, 'rgba(255,255,255,' + peak + ')');
      g.addColorStop(.28, rgba(SIGNAL, .92 * peak));
      g.addColorStop(1, rgba(SIGNAL, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    var ring = sub(qs, .5, 1);
    if (ring > 0 && ring < 1) {
      ctx.strokeStyle = rgba(PAPER, .8 * (1 - ring)); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, R * (.2 + 3.8 * ease(ring)), 0, 7); ctx.stroke();
    }
  }

  /* ------------------------------------------------------- Valeurs affichées */
  function formatEnergy(j) {
    var v, u;
    if (j < 1e-6) { v = j * 1e9; u = 'nJ'; }
    else if (j < 1e-3) { v = j * 1e6; u = 'µJ'; }
    else if (j < 1) { v = j * 1e3; u = 'mJ'; }
    else { v = j; u = 'J'; }
    var s = v >= 100 ? String(Math.round(v / 10) * 10) : v >= 10 ? String(Math.round(v)) : v.toFixed(1).replace('.0', '');
    return isEN ? [s.replace(/\B(?=(\d{3})+$)/g, ','), u] : [s.replace(/\B(?=(\d{3})+$)/g, ' ').replace('.', ','), u];
  }
  function logLerp(a, b, q) { return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * q); }

  var lastRead = '', lastStep = -1;
  function readout(p) {
    var r;
    if (p < T.src[1]) { var e = formatEnergy(logLerp(1e-9, .5, ease(seg(p, T.src)))); r = [e[0], e[1], 'Énergie du faisceau, infrarouge']; }
    else if (p < T.chain[1]) { var e2 = formatEnergy(logLerp(.5, 15000, ease(seg(p, T.chain)))); r = [e2[0], e2[1], 'Énergie du faisceau, infrarouge']; }
    else if (p < T.split[1]) { r = [String(Math.max(1, Math.round(176 * ease(seg(p, T.split))))), 'faisceaux', '22 lignes de 8']; }
    else if (p < T.route[1]) { r = ['44', 'groupes de 4', 'Vers la chambre d\'expériences']; }
    else if (p < T.uv[1]) { var e3 = formatEnergy(15000 - 7500 * ease(sub(seg(p, T.uv), .1, .8))); r = [e3[0], e3[1], 'Par faisceau, de l\'infrarouge à l\'ultraviolet']; }
    else { r = ['> 1', 'MJ', 'Sur la cible, en ultraviolet']; }
    var key = r.join('|');
    if (key !== lastRead) {
      lastRead = key;
      readV.textContent = r[0]; readU.textContent = tr(r[1]); readL.textContent = tr(r[2]);
    }
    var ends = [T.src[1], T.chain[1], T.split[1], T.route[1], T.uv[1], 2], step = 0;
    while (p >= ends[step]) step++;
    if (step !== lastStep) {
      lastStep = step;
      steps.forEach(function (el, i) { el.classList.toggle('is-on', i === step); });
      ticks.forEach(function (el, i) { el.classList.toggle('is-on', i <= step); });
    }
  }

  function draw(p, t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawChain(p, t);
    drawLines(p);
    drawChamber(p, t);
    drawFlash(p);
  }

  /* --------------------------------------------------------------- Lancement */
  function still() {
    run.classList.add('laser-still');
    layout();
    draw(.76, 0);
    window.addEventListener('resize', function () { layout(); draw(.76, 0); });
  }

  function animate() {
    run.classList.add('laser-on');
    layout();
    var target = 0, shown = 0, visible = false, looping = false;

    function progress() {
      var r = run.getBoundingClientRect();
      target = clamp(-r.top / (r.height - window.innerHeight));
    }
    function loop(t) {
      if (!visible) { looping = false; return; }
      progress();
      shown += (target - shown) * .14;
      if (Math.abs(target - shown) < .0002) shown = target;
      readout(shown);
      draw(shown, t);
      requestAnimationFrame(loop);
    }
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !looping) { looping = true; requestAnimationFrame(loop); }
    }).observe(run);
    window.addEventListener('resize', layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lastRead = ''; });
    progress(); shown = target; readout(shown);
  }

  if (reduced) still(); else animate();
})();
