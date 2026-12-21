/* =====================================================================
   MAQUETTE 3D : l'EIGSI, reprise d'AdviCEMS Studio
   Un petit moteur WebGL2, sans bibliothèque : faces blanches éclairées,
   arêtes vives en trait fin, vitrages translucides, ombre et trame au sol.
   Données (images/advicems/eigsi.json, .bin, -ombre.png) tirées de la
   maquette GLB du Studio. Sans WebGL2, l'image fixe reste à sa place.
   Glisser pour tourner ; flèches du clavier quand la maquette a le focus.
   ===================================================================== */
(() => {
  const figs = document.querySelectorAll('[data-maquette]');
  if (!figs.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------- shaders */
  const VS = `#version 300 es
  in vec3 aPos; uniform vec3 uMin, uSize; uniform mat4 uVP; out vec3 vW;
  void main() { vW = uMin + aPos * uSize; gl_Position = uVP * vec4(vW, 1.0); }`;

  // Normale de face par dérivées : l'architecture reste nette, sans normales à stocker
  const FS_FACE = `#version 300 es
  precision highp float; in vec3 vW; uniform vec4 uColor; uniform vec3 uEye, uLight; out vec4 o;
  void main() {
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    if (dot(n, uEye - vW) < 0.0) n = -n;
    float l = 0.58 + 0.17 * (0.5 + 0.5 * n.y) + 0.30 * max(dot(n, uLight), 0.0);
    o = vec4(uColor.rgb * l * uColor.a, uColor.a);
  }`;

  const FS_LINE = `#version 300 es
  precision highp float; uniform vec4 uColor; out vec4 o;
  void main() { o = vec4(uColor.rgb * uColor.a, uColor.a); }`;

  const VS_GROUND = `#version 300 es
  in vec2 aXZ; uniform mat4 uVP; uniform float uY; uniform vec3 uShadow; uniform vec2 uOff; out vec2 vXZ; out vec2 vUV;
  void main() { vXZ = aXZ; vUV = (aXZ - uShadow.xy - uOff) / uShadow.z; gl_Position = uVP * vec4(aXZ.x, uY, aXZ.y, 1.0); }`;

  const FS_GROUND = `#version 300 es
  precision highp float; in vec2 vXZ; in vec2 vUV; uniform sampler2D uTex; uniform vec2 uC; uniform float uR; out vec4 o;
  void main() {
    float s = texture(uTex, clamp(vUV, 0.0, 1.0)).r;
    vec2 q = vXZ / 8.0;
    vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
    float grid = 1.0 - min(min(g.x, g.y), 1.0);
    float fade = 1.0 - smoothstep(0.25, 1.0, length(vXZ - uC) / uR);
    float a = (s * 0.4 + grid * 0.07) * fade;
    o = vec4(vec3(0.11, 0.105, 0.1) * a, a);
  }`;

  /* ---------------------------------------------------------- matrices */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const persp = (fov, asp, n, f) => {
    const t = 1 / Math.tan(fov / 2), d = 1 / (n - f);
    return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * d, -1, 0, 0, 2 * f * n * d, 0];
  };
  const look = (e, c, u) => {
    const z = norm(sub(e, c)), x = norm(cross(u, z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
  };
  const mul = (a, b) => {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0; for (let k = 0; k < 4; k++) s += a[r + 4 * k] * b[k + 4 * c]; o[r + 4 * c] = s;
    }
    return o;
  };

  const WHITE = [0.97, 0.965, 0.955, 1], DARK = [0.25, 0.245, 0.25, 1];
  const GLASS = [0.6, 0.7, 0.8, 0.42], INK = [0.11, 0.105, 0.1, 0.42];
  const LIGHT = norm([-0.55, 0.78, 0.32]);
  const FOV = 28 * Math.PI / 180;

  figs.forEach(fig => {
    const canvas = fig.querySelector('canvas');
    const gl = canvas && canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return;

    const labels = [...fig.querySelectorAll('[data-bat]')];
    let meta, pg, vao, uni, ready = false, loading = false, visible = false, raf = 0, last = 0;
    let target = [0, 0, 0], radius = 1, groundY = 0;
    const st = { yaw: 0.9, pitch: 0.58, v: 0 };
    let drag = null, idleUntil = 0, touched = false;

    /* ---- chargement, seulement quand la maquette approche de l'écran */
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !ready && !loading) load(); else if (visible) kick();
    }, { rootMargin: '250px' });
    io.observe(fig);

    async function load() {
      loading = true;
      const base = fig.dataset.maquette;
      try {
        const [m, buf, img] = await Promise.all([
          fetch(base + '.json').then(r => r.json()),
          fetch(base + '.bin').then(r => r.arrayBuffer()),
          new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = base + '-ombre.png'; })
        ]);
        setup(m, buf, img);
        ready = true;
        fig.classList.add('is-ready');
        kick();
      } catch (err) { /* l'image fixe reste affichée */ }
    }

    function program(vs, fs) {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      }
      gl.bindAttribLocation(p, 0, 'aPos'); gl.bindAttribLocation(p, 0, 'aXZ');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return p;
    }

    function setup(m, buf, img) {
      meta = m;
      const P = new Uint16Array(buf, 0, m.verts * 3);
      const I = new Uint16Array(buf, m.verts * 6, m.tris * 3);
      const E = new Uint16Array(buf, m.verts * 6 + m.tris * 6, m.edges * 2);
      pg = { face: program(VS, FS_FACE), line: program(VS, FS_LINE), ground: program(VS_GROUND, FS_GROUND) };

      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW);
      const mk = (data) => {
        const a = gl.createVertexArray(); gl.bindVertexArray(a);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 0, 0);
        const ebo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.bindVertexArray(null);
        return a;
      };
      vao = { faces: mk(I), edges: mk(E) };

      // Sol : un carré autour de la maquette, avec l'ombre précalculée
      const [sx, sz, span] = m.shadow;
      const c = [sx + span / 2, sz + span / 2], r = span * 0.95;
      const g = gl.createVertexArray(); gl.bindVertexArray(g);
      const gb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([c[0] - r, c[1] - r, c[0] + r, c[1] - r, c[0] - r, c[1] + r, c[0] + r, c[1] + r]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      vao.ground = g;
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const U = (p, n) => gl.getUniformLocation(p, n);
      uni = {
        face: { min: U(pg.face, 'uMin'), size: U(pg.face, 'uSize'), vp: U(pg.face, 'uVP'), color: U(pg.face, 'uColor'), eye: U(pg.face, 'uEye'), light: U(pg.face, 'uLight') },
        line: { min: U(pg.line, 'uMin'), size: U(pg.line, 'uSize'), vp: U(pg.line, 'uVP'), color: U(pg.line, 'uColor') },
        ground: { vp: U(pg.ground, 'uVP'), y: U(pg.ground, 'uY'), off: U(pg.ground, 'uOff'), shadow: U(pg.ground, 'uShadow'), c: U(pg.ground, 'uC'), r: U(pg.ground, 'uR'), tex: U(pg.ground, 'uTex') },
        groundC: c, groundR: r
      };

      const mn = m.min, mx = m.max;
      target = [(mn[0] + mx[0]) / 2, 2.5, (mn[2] + mx[2]) / 2];
      radius = 0.5 * Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
      groundY = 0;
    }

    /* ---- caméra */
    function camera() {
      const w = canvas.width, h = canvas.height, asp = w / h;
      const hf = 2 * Math.atan(Math.tan(FOV / 2) * asp);
      const R = Math.max(radius * 0.56 / Math.sin(FOV / 2), radius * 0.64 / Math.sin(hf / 2));
      const cp = Math.cos(st.pitch);
      const eye = [target[0] + R * cp * Math.sin(st.yaw), target[1] + R * Math.sin(st.pitch), target[2] + R * cp * Math.cos(st.yaw)];
      return { eye, vp: mul(persp(FOV, asp, R * 0.05, R * 4), look(eye, target, [0, 1, 0])) };
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }

    function draw() {
      resize();
      const { eye, vp } = camera(), m = meta;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      // sol
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(pg.ground);
      gl.uniformMatrix4fv(uni.ground.vp, false, vp); gl.uniform1f(uni.ground.y, groundY);
      gl.uniform3f(uni.ground.shadow, m.shadow[0], m.shadow[1], m.shadow[2]);
      gl.uniform2f(uni.ground.c, uni.groundC[0], uni.groundC[1]); gl.uniform1f(uni.ground.r, uni.groundR);
      gl.uniform1i(uni.ground.tex, 0);
      // l'ombre part du côté opposé à la lumière, comme une ombre portée
      gl.uniform2f(uni.ground.off, -LIGHT[0] / LIGHT[1] * 5, -LIGHT[2] / LIGHT[1] * 5);
      gl.bindVertexArray(vao.ground); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // volumes opaques, poussés un peu en arrière pour laisser passer le trait
      const size = [m.max[0] - m.min[0], m.max[1] - m.min[1], m.max[2] - m.min[2]];
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      gl.useProgram(pg.face);
      gl.uniform3fv(uni.face.min, m.min); gl.uniform3fv(uni.face.size, size);
      gl.uniformMatrix4fv(uni.face.vp, false, vp); gl.uniform3fv(uni.face.eye, eye); gl.uniform3fv(uni.face.light, LIGHT);
      gl.bindVertexArray(vao.faces);
      for (const r of m.ranges) if (r.cls !== 2) {
        gl.uniform4fv(uni.face.color, r.cls === 1 ? DARK : WHITE);
        gl.drawElements(gl.TRIANGLES, r.count * 3, gl.UNSIGNED_SHORT, r.start * 6);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);

      // arêtes vives
      gl.useProgram(pg.line);
      gl.uniform3fv(uni.line.min, m.min); gl.uniform3fv(uni.line.size, size);
      gl.uniformMatrix4fv(uni.line.vp, false, vp); gl.uniform4fv(uni.line.color, INK);
      gl.bindVertexArray(vao.edges); gl.drawElements(gl.LINES, m.edges * 2, gl.UNSIGNED_SHORT, 0);

      // vitrages, après le reste, sans écrire la profondeur
      gl.depthMask(false);
      gl.useProgram(pg.face); gl.bindVertexArray(vao.faces); gl.uniform4fv(uni.face.color, GLASS);
      for (const r of m.ranges) if (r.cls === 2) gl.drawElements(gl.TRIANGLES, r.count * 3, gl.UNSIGNED_SHORT, r.start * 6);
      gl.depthMask(true);
      gl.bindVertexArray(null);

      // étiquettes des bâtiments
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      labels.forEach(el => {
        const p = m.labels[el.dataset.bat]; if (!p) return;
        const x = p[0], y = p[1] + 3, z = p[2];
        const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12], cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13], cw4 = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
        if (cw4 <= 0) { el.style.opacity = 0; return; }
        el.style.opacity = '';
        el.style.transform = `translate(${((cx / cw4) * 0.5 + 0.5) * cw}px, ${(0.5 - (cy / cw4) * 0.5) * ch}px)`;
      });
    }

    /* ---- boucle : ne tourne que si la maquette est à l'écran et bouge */
    function frame(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      let moving = !!drag;
      if (!drag) {
        if (Math.abs(st.v) > 1e-4) { st.yaw += st.v; st.v *= 0.92; moving = true; }
        else if (!calm && now > idleUntil) { st.yaw += dt * 0.11; moving = true; }
      }
      draw();
      if (visible && moving) raf = requestAnimationFrame(frame);
    }
    function kick() { if (ready && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    new ResizeObserver(() => kick()).observe(canvas);

    /* ---- glisser pour tourner */
    canvas.addEventListener('pointerdown', e => {
      if (!ready) return;
      drag = { x: e.clientX, y: e.clientY }; st.v = 0;
      canvas.setPointerCapture(e.pointerId);
      if (!touched) { touched = true; fig.classList.add('is-touched'); }
      kick();
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag = { x: e.clientX, y: e.clientY };
      st.yaw -= dx * 0.008; st.v = -dx * 0.008;
      st.pitch = Math.min(1.35, Math.max(0.12, st.pitch + dy * 0.006));
    });
    const up = () => { if (drag) { drag = null; idleUntil = performance.now() + 2500; kick(); } };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('keydown', e => {
      const k = { ArrowLeft: [0.18, 0], ArrowRight: [-0.18, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      if (!k || !ready) return;
      e.preventDefault();
      st.yaw += k[0]; st.pitch = Math.min(1.35, Math.max(0.12, st.pitch + k[1]));
      idleUntil = performance.now() + 4000; kick();
    });
  });
})();
