// Le moteur : Three.js, GPGPU, nucléons, éclats, post-traitement, qualité adaptative.
import * as THREE from 'three';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { velocityFrag, positionFrag } from '../shaders/simulation.js';
import { particleVert, particleFrag, nucleonVert, nucleonFrag, spriteVert, spriteFrag, finalFrag, fullscreenVert } from '../shaders/render.js';
import { COLORS, STAGES } from './config.js';

const NUCLEONS = 233;      // 232 + le neutron capturé
export const NUCLEUS_R = 1.15;
const col = (hex) => new THREE.Color(hex);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export class Engine {
  constructor(canvas, { reduced = false, mobile = false, tier = 1 }) {
    this.reduced = reduced;
    this.mobile = mobile;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: true });
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.info.autoReset = false;      // on veut le compte d'une image entière, pas de la dernière passe
    this.maxDpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    this.dpr = this.maxDpr;
    this.renderer.setPixelRatio(this.dpr);

    this.scene = new THREE.Scene();
    this.scene.background = col(COLORS.background);
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
    this.nucleus = new THREE.Vector3();
    this.pointer = new THREE.Vector3(99, 99, 0);

    // Valeurs animées par GSAP : le directeur écrit ici, la boucle recopie dans les shaders.
    this.fx = {
      alpha: 0, hold: 0, shell: NUCLEUS_R * (mobile ? 1.75 : 1.4), swirl: 0.6, curl: reduced ? 0.12 : 0.55, damp: 0.965,
      pointerForce: 0, pointerRadius: 1.5, explode: 0, morph: 0, heat: 0,
      shockR: 99, shockAmp: 0, screenShockR: 9, screenShockAmp: 0,
      white: 0, flash: 0, ca: reduced ? 0 : 0.003, bloom: 0.5, exposure: 1.15,
      camPull: 0, shake: 0,
      build: 0, cap: 0, vibe: 0, quad: 0, neck: 0, split: 0, nucleonAlpha: 1,
    };
    this.tint = col(STAGES.th232.tint);
    this.tierIndex = tier;
    this.frames = 0;
    this.fps = 60;
    this.running = false;
    this.onFrame = null;
    this.parallax = new THREE.Vector2();
    this._timeline = [];

    this._initSim(tier);
    this._initParticles();
    this._initNucleons();
    this._initSprites();
    this._initAim();
    this._initPost();
    this.resize();
  }

  /* ---------------------------------------------------------------- GPGPU */
  _initSim(tier) {
    const side = this.side = tier.side;
    const gpu = this.gpu = new GPUComputationRenderer(side, side, this.renderer);
    // Certains téléphones n'écrivent pas dans des textures flottantes 32 bits : on teste vraiment
    gpu.setDataType(this._canRenderFloat() ? THREE.FloatType : THREE.HalfFloatType);

    this.initPos = gpu.createTexture();
    this.initVel = gpu.createTexture();
    this._fillInitial();

    const seed = new Float32Array(side * side * 4);
    for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    this.seedTex = new THREE.DataTexture(seed, side, side, THREE.RGBAFormat, THREE.FloatType);
    this.seedTex.needsUpdate = true;
    this.targetData = new Float32Array(side * side * 4);
    this.targetTex = new THREE.DataTexture(this.targetData, side, side, THREE.RGBAFormat, THREE.FloatType);
    this.targetTex.needsUpdate = true;

    this.posVar = gpu.addVariable('texturePosition', positionFrag, this.initPos);
    this.velVar = gpu.addVariable('textureVelocity', velocityFrag, this.initVel);
    gpu.setVariableDependencies(this.posVar, [this.posVar, this.velVar]);
    gpu.setVariableDependencies(this.velVar, [this.posVar, this.velVar]);

    const u = this.velVar.material.uniforms;
    Object.assign(u, {
      tSeed: { value: this.seedTex }, tTarget: { value: this.targetTex },
      uNucleus: { value: this.nucleus }, uPointer: { value: this.pointer },
      uTime: { value: 0 }, uDt: { value: 0.016 }, uHold: { value: 0 }, uShell: { value: 1 }, uSwirl: { value: 0 },
      uCurl: { value: 0 }, uDamp: { value: 0.97 }, uBound: { value: 4 }, uAspect: { value: 1 },
      uPointerForce: { value: 0 }, uPointerRadius: { value: 1 }, uShockR: { value: 99 }, uShockAmp: { value: 0 },
      uExplode: { value: 0 }, uMorph: { value: 0 },
    });
    Object.assign(this.posVar.material.uniforms, { uDt: { value: 0.016 }, uMorph: { value: 0 }, tTarget: { value: this.targetTex } });

    const err = gpu.init();
    if (err) throw new Error(err);
  }

  _canRenderFloat() {
    const gl = this.renderer.getContext();
    if (!gl.getExtension('EXT_color_buffer_float')) return false;
    const tex = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 1, 1, 0, gl.RGBA, gl.FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.deleteFramebuffer(fb); gl.deleteTexture(tex);
    return ok;
  }

  _fillInitial() {
    // Le grain de lumière de l'intro : toute la matière part d'un même point.
    const p = this.initPos.image.data, v = this.initVel.image.data;
    for (let i = 0; i < p.length; i += 4) {
      const r = 0.02 + Math.random() * 0.1;
      const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
      const dx = Math.sin(b) * Math.cos(a), dy = Math.sin(b) * Math.sin(a), dz = Math.cos(b);
      p[i] = dx * r; p[i + 1] = dy * r; p[i + 2] = dz * r; p[i + 3] = 1;
      const s = 2 + Math.pow(Math.random(), 2) * 9;
      v[i] = dx * s; v[i + 1] = dy * s; v[i + 2] = dz * s; v[i + 3] = 1;
    }
    this.initPos.needsUpdate = true;
    this.initVel.needsUpdate = true;
  }

  /** Remet la matière au point de départ, sans rien réallouer : rejouer ne fuit pas. */
  resetParticles() {
    this._fillInitial();
    for (const rt of this.posVar.renderTargets) this.gpu.renderTexture(this.initPos, rt);
    for (const rt of this.velVar.renderTargets) this.gpu.renderTexture(this.initVel, rt);
    this.targetData.fill(0);
    this.targetTex.needsUpdate = true;
  }

  /* -------------------------------------------------------- Rendu particules */
  _initParticles() {
    const side = this.side, n = side * side;
    const ref = new Float32Array(n * 2);
    for (let i = 0, j = 0; j < side; j++) for (let k = 0; k < side; k++) { ref[i++] = (k + 0.5) / side; ref[i++] = (j + 0.5) / side; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute('aRef', new THREE.BufferAttribute(ref, 2));
    this.count = n;
    this.pMat = new THREE.ShaderMaterial({
      vertexShader: particleVert, fragmentShader: particleFrag,
      transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      uniforms: {
        tPos: { value: null }, tVel: { value: null }, tSeed: { value: this.seedTex }, tTarget: { value: this.targetTex },
        uPx: { value: 1 }, uSize: { value: 1 }, uAlpha: { value: 0 }, uHold: { value: 0 }, uMorph: { value: 0 }, uHeat: { value: 0 },
        uDust: { value: col(COLORS.dust) }, uTint: { value: this.tint }, uHot: { value: col(COLORS.hot) },
        uPaper: { value: col(COLORS.paper) }, uSignal: { value: col(COLORS.signal) },
      },
    });
    this.points = new THREE.Points(geo, this.pMat);
    this.points.frustumCulled = false;
    this.scene.add(this.points);
  }

  /* ------------------------------------------------------------ Les nucléons */
  _initNucleons() {
    // Place de chaque nucléon dans une boule, mélangés pour que protons et neutrons alternent
    const slots = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < NUCLEONS; i++) {
      const y = 1 - (2 * (i + 0.5)) / NUCLEONS;
      const r = Math.sqrt(1 - y * y), a = golden * i;
      const k = NUCLEUS_R * Math.cbrt((i + 0.5) / NUCLEONS);
      slots.push(new THREE.Vector3(Math.cos(a) * r * k, y * k, Math.sin(a) * r * k));
    }
    for (let i = slots.length - 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
    this.slots = slots;
    this.jitter = slots.map(() => new THREE.Vector3(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28));
    // Chaque nucléon arrive d'ailleurs, et part d'un côté ou de l'autre à la fission
    this.from = slots.map((s) => s.clone().normalize().multiplyScalar(5 + Math.random() * 4));
    const side = slots.map((s, i) => ({ i, v: s.x + (Math.random() - 0.5) * 0.3 })).sort((a, b) => a.v - b.v);
    this.group = new Int8Array(NUCLEONS);
    // Fission asymétrique, et un bilan juste : 233 + le neutron incident = 95 + 136 + 3 neutrons libres
    side.forEach((o, idx) => { this.group[o.i] = idx < 95 ? -1 : idx < 231 ? 1 : 0; });

    const geo = new THREE.IcosahedronGeometry(1, this.mobile ? 1 : 2);
    this.kind = new Float32Array(NUCLEONS);
    this.glow = new Float32Array(NUCLEONS);
    this.nMat = new THREE.ShaderMaterial({
      vertexShader: nucleonVert, fragmentShader: nucleonFrag,
      uniforms: { uProton: { value: col(COLORS.proton) }, uNeutron: { value: col(COLORS.neutron) }, uTint: { value: this.tint }, uHeat: { value: 0 } },
    });
    this.nMesh = new THREE.InstancedMesh(geo, this.nMat, NUCLEONS);
    this.nMesh.geometry.setAttribute('aKind', new THREE.InstancedBufferAttribute(this.kind, 1));
    this.nMesh.geometry.setAttribute('aGlow', new THREE.InstancedBufferAttribute(this.glow, 1));
    this.nMesh.frustumCulled = false;
    this.nMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(this.nMesh);
    this.resetNucleons();
  }

  resetNucleons() {
    for (let i = 0; i < NUCLEONS; i++) { this.kind[i] = i < 90 ? 0 : 1; this.glow[i] = 0; }
    this.flips = [];
  }

  /** Bêta moins : un neutron devient proton. Renvoie sa position pour y faire partir l'électron. */
  flipNeutron() {
    let i = 90 + Math.floor(Math.random() * 142);
    while (this.kind[i] === 0) i = 90 + Math.floor(Math.random() * 142);   // jamais deux fois le même
    this.kind[i] = 0;
    this.glow[i] = 1.6;
    return this.slots[i].clone().add(this.nucleus);
  }

  _updateNucleons(t, dt) {
    const f = this.fx, m = this._m || (this._m = new THREE.Matrix4()), pos = this._v || (this._v = new THREE.Vector3());
    const qI = this._q || (this._q = new THREE.Quaternion()), sc = this._s || (this._s = new THREE.Vector3());
    const radius = NUCLEUS_R * 0.138;
    const count = f.build * 237;     // 5 de marge : le dernier nucléon arrive bien à sa place
    const visible = f.nucleonAlpha > 0.001;
    this.nMesh.visible = visible;
    if (!visible) return;
    const q = f.quad * Math.sin(t * 2.3);       // mode d'oscillation collectif : le noyau respire
    for (let i = 0; i < NUCLEONS; i++) {
      let a = i < 232 ? clamp01((count - i) / 5) : f.cap;
      const s = this.slots[i], j = this.jitter[i], o = this.from[i];
      const e = easeOut(a);
      const vib = f.vibe * 0.035;
      let x = s.x + Math.sin(t * 7.1 + j.x) * vib;
      let y = s.y + Math.sin(t * 8.3 + j.y) * vib;
      let z = s.z + Math.sin(t * 6.7 + j.z) * vib;
      // Déformation : ellipsoïde, puis col de fission, puis deux fragments
      x *= 1 + q * 0.09 + f.neck * 0.5;
      y *= 1 - q * 0.05 - f.neck * 0.22;
      z *= 1 - q * 0.05 - f.neck * 0.22;
      const g = this.group[i];
      x += g * (f.neck * 0.3 + f.split * 5.5);
      y += g * f.split * 1.2;
      x = o.x + (x - o.x) * e; y = o.y + (y - o.y) * e; z = o.z + (z - o.z) * e;
      pos.set(x + this.nucleus.x, y + this.nucleus.y, z + this.nucleus.z);
      // Les neutrons libres quittent le noyau à la scission : les éclats prennent le relais
      const free = g === 0 && f.split > 0.02 ? 0 : 1;
      const size = radius * e * (1 - clamp01(f.split * 0.7)) * f.nucleonAlpha * (a > 0 ? 1 : 0) * free;
      sc.setScalar(size);
      m.compose(pos, qI, sc);
      this.nMesh.setMatrixAt(i, m);
      if (a > 0 && a < 1) this.glow[i] = Math.max(this.glow[i], (1 - a) * 0.9);
      this.glow[i] *= Math.pow(0.04, dt);
    }
    this.nMesh.instanceMatrix.needsUpdate = true;
    this.nMesh.geometry.attributes.aKind.needsUpdate = true;
    this.nMesh.geometry.attributes.aGlow.needsUpdate = true;
  }

  /* ---------------------------------------------------- Éclats et neutrons */
  _initSprites() {
    const cap = this.spriteCap = 1600;
    this.sp = { pos: new Float32Array(cap * 3), col: new Float32Array(cap * 4), size: new Float32Array(cap), vel: new Float32Array(cap * 3), life: new Float32Array(cap), max: new Float32Array(cap), grow: new Float32Array(cap), base: new Float32Array(cap * 3), trail: new Uint8Array(cap), head: 0 };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.sp.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.sp.col, 4).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.sp.size, 1).setUsage(THREE.DynamicDrawUsage));
    this.sMat = new THREE.ShaderMaterial({ vertexShader: spriteVert, fragmentShader: spriteFrag, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 1 } } });
    this.sprites = new THREE.Points(geo, this.sMat);
    this.sprites.frustumCulled = false;
    this.scene.add(this.sprites);
    this.heroPos = new THREE.Vector3();
    this.tmpCol = new THREE.Color();
  }

  spawn({ x, y, z = 0, vx = 0, vy = 0, vz = 0, life = 1, size = 8, grow = 0, color = '#ffffff', trail = 0 }) {
    const s = this.sp, i = s.head; s.head = (i + 1) % this.spriteCap;
    this.tmpCol.set(color);
    s.pos[i * 3] = x; s.pos[i * 3 + 1] = y; s.pos[i * 3 + 2] = z;
    s.vel[i * 3] = vx; s.vel[i * 3 + 1] = vy; s.vel[i * 3 + 2] = vz;
    s.base[i * 3] = this.tmpCol.r; s.base[i * 3 + 1] = this.tmpCol.g; s.base[i * 3 + 2] = this.tmpCol.b;
    s.life[i] = life; s.max[i] = life; s.size[i] = size; s.grow[i] = grow; s.trail[i] = trail;
    return i;
  }

  clearSprites() { this.sp.life.fill(0); this.sp.col.fill(0); this.sp.head = 0; }

  _updateSprites(dt) {
    const s = this.sp;
    for (let i = 0; i < this.spriteCap; i++) {
      if (s.life[i] <= 0) { s.col[i * 4 + 3] = 0; continue; }
      s.life[i] -= dt;
      const k = Math.max(s.life[i] / s.max[i], 0);
      s.pos[i * 3] += s.vel[i * 3] * dt; s.pos[i * 3 + 1] += s.vel[i * 3 + 1] * dt; s.pos[i * 3 + 2] += s.vel[i * 3 + 2] * dt;
      s.size[i] += s.grow[i] * dt;
      s.col[i * 4] = s.base[i * 3]; s.col[i * 4 + 1] = s.base[i * 3 + 1]; s.col[i * 4 + 2] = s.base[i * 3 + 2];
      s.col[i * 4 + 3] = k;
      if (s.trail[i] && s.life[i] > 0) {
        const j = s.head; // sillage : un éclat plus petit laissé sur place
        if (j !== i) {
          s.head = (j + 1) % this.spriteCap;
          s.pos[j * 3] = s.pos[i * 3]; s.pos[j * 3 + 1] = s.pos[i * 3 + 1]; s.pos[j * 3 + 2] = s.pos[i * 3 + 2];
          s.vel[j * 3] = 0; s.vel[j * 3 + 1] = 0; s.vel[j * 3 + 2] = 0;
          s.base[j * 3] = s.base[i * 3]; s.base[j * 3 + 1] = s.base[i * 3 + 1]; s.base[j * 3 + 2] = s.base[i * 3 + 2];
          s.life[j] = 0.35; s.max[j] = 0.35; s.size[j] = s.size[i] * 0.55; s.grow[j] = 0; s.trail[j] = 0;
        }
      }
    }
    const g = this.sprites.geometry.attributes;
    g.position.needsUpdate = true; g.aColor.needsUpdate = true; g.aSize.needsUpdate = true;
  }

  /* ----------------------------------------------------------- Lance-pierre */
  _initAim() {
    const group = this.aim = new THREE.Group();
    group.visible = false;
    const bandGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3).setUsage(THREE.DynamicDrawUsage));
    this.band = new THREE.Line(bandGeo, new THREE.LineBasicMaterial({ color: col(COLORS.paper), transparent: true, opacity: 0.8 }));
    this.band.frustumCulled = false;
    const n = 26;
    const dotGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    this.dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: col(COLORS.signal), size: 3, sizeAttenuation: false, transparent: true, opacity: 0.85, depthTest: false }));
    this.dots.frustumCulled = false;
    this.hero = new THREE.Mesh(new THREE.IcosahedronGeometry(NUCLEUS_R * 0.14, 2), this.nMat.clone());
    this.hero.material.uniforms.uProton.value = col('#DDE4F0');
    this.hero.material.uniforms.uNeutron.value = col('#DDE4F0');
    this.hero.material.uniforms.uTint.value = col(COLORS.signal);
    // Le neutron n'est pas instancié : on lui donne des attributs constants
    this.hero.geometry.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(this.hero.geometry.attributes.position.count), 1));
    this.hero.geometry.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(this.hero.geometry.attributes.position.count).fill(0.5), 1));
    this.hero.material.vertexShader = this.hero.material.vertexShader.replace(/instanceMatrix \* /g, '').replace('mat3(instanceMatrix) * ', '');
    this.hero.frustumCulled = false;
    this.hero.visible = false;
    group.add(this.band, this.dots);
    this.scene.add(group, this.hero);
  }

  setAim(dock, neutron, target, show) {
    this.aim.visible = show;
    if (!show) return;
    const b = this.band.geometry.attributes.position.array;
    const w = NUCLEUS_R * 0.55;
    b[0] = dock.x - w; b[1] = dock.y - w * 0.35; b[2] = 0;
    b[3] = neutron.x; b[4] = neutron.y; b[5] = 0;
    b[6] = dock.x + w; b[7] = dock.y + w * 0.35; b[8] = 0;
    this.band.geometry.attributes.position.needsUpdate = true;
    const d = this.dots.geometry.attributes.position.array, n = d.length / 3;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) / n;
      d[i * 3] = neutron.x + (target.x - neutron.x) * k;
      d[i * 3 + 1] = neutron.y + (target.y - neutron.y) * k;
      d[i * 3 + 2] = 0;
    }
    this.dots.geometry.attributes.position.needsUpdate = true;
  }

  /* -------------------------------------------------------- Post-traitement */
  _initPost() {
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.setPixelRatio(this.dpr);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.62, 0.62);
    this.composer.addPass(this.bloom);
    this.finalPass = new ShaderPass(new THREE.ShaderMaterial({
      vertexShader: fullscreenVert, fragmentShader: finalFrag,
      uniforms: {
        tDiffuse: { value: null }, uTime: { value: 0 }, uCA: { value: 0 }, uGrain: { value: this.reduced ? 0.006 : 0.012 }, uVignette: { value: 1.15 },
        uWhite: { value: 0 }, uFlash: { value: 0 }, uExposure: { value: 1.35 }, uAspect: { value: 1 }, uCenter: { value: new THREE.Vector2(0.5, 0.5) }, uShockR: { value: 9 }, uShockAmp: { value: 0 },
      },
    }));
    this.composer.addPass(this.finalPass);
    this.composer.addPass(new OutputPass());
  }

  /* ----------------------------------------------------------------- Taille */
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.w = w; this.h = h;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloom.resolution.set(Math.round(w * this.dpr * 0.5), Math.round(h * this.dpr * 0.5));
    const aspect = w / h;
    this.camera.aspect = aspect;
    // En portrait, on recule pour garder le noyau et le lance-pierre dans le cadre
    this.camZ = 12 * Math.max(1, 1.12 / aspect);
    this.camera.updateProjectionMatrix();
    this.viewH = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camZ;
    this.viewW = this.viewH * aspect;
    this.nucleus.set(0, aspect < 1 ? this.viewH * 0.07 : 0, 0);
    const px = (h * this.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
    this.pMat.uniforms.uPx.value = px;
    this.sMat.uniforms.uPx.value = px;
    this.pMat.uniforms.uSize.value = (this.mobile ? 0.016 : 0.0125) * (this.camZ / 12);
    this.dots.material.size = 2.6 * this.dpr;
    this.finalPass.uniforms.uAspect.value = aspect;
    const u = this.velVar.material.uniforms;
    u.uAspect.value = aspect;
    u.uBound.value = this.viewH * 0.52;
  }

  /** Coordonnées écran (px) vers le plan z = 0. */
  toWorld(px, py, out = new THREE.Vector3()) {
    return out.set((px / this.w - 0.5) * this.viewW, (0.5 - py / this.h) * this.viewH, 0);
  }

  /* ---------------------------------------------------------------- Boucle */
  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.acc = 0;
    this.accN = 0;
    this.raf = requestAnimationFrame((t) => this._loop(t));
  }

  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  _loop(now) {
    if (!this.running) return;
    this.raf = requestAnimationFrame((t) => this._loop(t));
    // La date de la première image peut précéder start() : sans ce plancher, le temps recule
    const raw = Math.max(0, (now - this.last) / 1000);
    this.last = now;
    const dt = Math.min(raw, 1 / 24);
    this.time = now / 1000;
    this._measure(raw);
    if (this.onFrame) this.onFrame(dt, this.time);
    this.renderFrame(dt, this.time);
  }

  renderFrame(dt, t) {
    const f = this.fx, u = this.velVar.material.uniforms;
    this.renderer.info.reset();
    u.uTime.value = t; u.uDt.value = dt; u.uHold.value = f.hold; u.uShell.value = f.shell; u.uSwirl.value = f.swirl;
    u.uCurl.value = f.curl; u.uDamp.value = f.damp; u.uPointerForce.value = f.pointerForce; u.uPointerRadius.value = f.pointerRadius;
    u.uShockR.value = f.shockR; u.uShockAmp.value = f.shockAmp; u.uExplode.value = f.explode; u.uMorph.value = f.morph;
    this.posVar.material.uniforms.uDt.value = dt;
    this.posVar.material.uniforms.uMorph.value = f.morph;
    this.gpu.compute();

    const p = this.pMat.uniforms;
    p.tPos.value = this.gpu.getCurrentRenderTarget(this.posVar).texture;
    p.tVel.value = this.gpu.getCurrentRenderTarget(this.velVar).texture;
    p.uAlpha.value = f.alpha * this._alphaScale();
    p.uHold.value = f.hold; p.uMorph.value = f.morph; p.uHeat.value = f.heat;
    this.nMat.uniforms.uHeat.value = f.heat * 0.5;

    this._updateNucleons(t, dt);
    this._updateSprites(dt);

    // Caméra : un léger parallaxe, le recul de la montée, les secousses
    const shake = this.reduced ? 0 : f.shake;
    this.camera.position.set(
      this.parallax.x * 0.35 + Math.sin(t * 37) * shake * 0.1,
      this.parallax.y * 0.25 + Math.cos(t * 41) * shake * 0.1,
      this.camZ - f.camPull * (this.camZ / 12));
    this.camera.lookAt(this.parallax.x * 0.05, this.parallax.y * 0.05, 0);

    const fp = this.finalPass.uniforms;
    fp.uTime.value = t; fp.uCA.value = f.ca; fp.uWhite.value = f.white; fp.uFlash.value = f.flash; fp.uExposure.value = f.exposure;
    fp.uShockR.value = f.screenShockR; fp.uShockAmp.value = this.reduced ? 0 : f.screenShockAmp;
    const c = this._proj || (this._proj = new THREE.Vector3());
    c.copy(this.nucleus).project(this.camera);
    fp.uCenter.value.set(c.x * 0.5 + 0.5, c.y * 0.5 + 0.5);
    this.bloom.strength = f.bloom;

    this.composer.render(dt);
  }

  // Moins il y a de particules, plus chacune doit porter de lumière
  _alphaScale() {
    const n = this.points.geometry.drawRange.count === Infinity ? this.count : this.points.geometry.drawRange.count;
    return Math.min(1.25, Math.pow(120000 / n, 0.55)) * 0.3;
  }

  /* --------------------------------------------------- Qualité adaptative */
  _measure(raw) {
    this.acc += raw; this.accN++;
    if (this.acc < 1) return;
    this.fps = this.accN / this.acc;
    this.acc = 0; this.accN = 0;
    if (this.lockQuality) return;
    this.slow = this.fps < 45 ? (this.slow || 0) + 1 : 0;
    this.fast = this.fps > 57 ? (this.fast || 0) + 1 : 0;
    if (this.slow >= 2) { this.slow = 0; this._scale(-1); }
    else if (this.fast >= 6) { this.fast = 0; this._scale(1); }
  }

  _scale(dir) {
    const cur = this.points.geometry.drawRange.count === Infinity ? this.count : this.points.geometry.drawRange.count;
    if (dir < 0) {
      if (cur > 20000) this.setDrawCount(Math.round(cur * 0.72));
      else if (this.dpr > 1) this.setDpr(Math.max(1, this.dpr - 0.25));
      else if (this.dpr > 0.75) this.setDpr(this.dpr - 0.125);
    } else {
      if (this.dpr < this.maxDpr) this.setDpr(Math.min(this.maxDpr, this.dpr + 0.25));
      else if (cur < this.count) this.setDrawCount(Math.min(this.count, Math.round(cur * 1.2)));
    }
  }

  setDrawCount(n) { this.points.geometry.setDrawRange(0, n); }

  setDpr(v) {
    this.dpr = v;
    this.renderer.setPixelRatio(v);
    this.composer.setPixelRatio(v);
    this.resize();
  }

  get visibleParticles() {
    const c = this.points.geometry.drawRange.count;
    return c === Infinity ? this.count : c;
  }

  setStageTint(hex) { this.tint.set(hex); }
}
