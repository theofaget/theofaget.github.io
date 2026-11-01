// Le metteur en scène : enchaîne les actes, écoute le visiteur, pilote le moteur par GSAP.
// Chaque acte attend un geste réel ; une session annulée (Passer, Rejouer) s'arrête net.
import { STAGES, TEXT, TIME, COLORS, SCIENCE } from './config.js';
import { nuc } from './hud.js';
import { buildTargets, boltPath } from './target.js';
import { NUCLEUS_R } from './engine.js';

const CANCEL = Symbol('annulé');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export class Director {
  constructor({ engine, input, sound, hud, gsap, SplitText, reduced, cursor }) {
    Object.assign(this, { engine, input, sound, hud, gsap, SplitText, reduced, cursor });
    this.fx0 = { ...engine.fx };
    this.session = 0;
    this.live = new Set();
    this.waiters = [];
    this.mode = 'idle';
    this.act = -1;
    this.P = 0;
    this.lastN = 0;
    this.hero = { pos: engine.hero.position, vel: { x: 0, y: 0 }, flying: false, t: 0 };
    this.dock = { x: 0, y: 0 };
    this.kbAngle = 0;
    this.aimTarget = { x: 0, y: 0 };
    this.world = { a: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }, b: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } } };
    this.chain = null;
    this.reveal = document.querySelector('.reveal');
    this.revealSvg = document.querySelector('.reveal-case');
    this.bolt = document.querySelector('.bolt');
    this.lines = [...document.querySelectorAll('[data-line]')];
    this.actions = document.querySelector('.reveal-actions');
    this.intro = document.querySelector('.intro');
    this.ring = document.querySelector('.intro-ring');
    this.splits = [];

    engine.onFrame = (dt, t) => this.frame(dt, t);
    input.onRelease = () => this.release();
    input.onFire = () => this.fireKeyboard();
    window.addEventListener('resize', () => this.onResize());
  }

  /* --------------------------------------------------------- Outils de scène */
  guard(s) { if (s !== this.session) throw CANCEL; }

  to(target, vars) {
    return new Promise((resolve) => {
      const tw = this.gsap.to(target, { ...vars, onComplete: () => { this.live.delete(tw); resolve(); } });
      this.live.add(tw);
    });
  }

  fromTo(target, a, b) {
    const tw = this.gsap.fromTo(target, a, b);
    this.live.add(tw);
    return tw;
  }

  fire(target, vars) { const tw = this.gsap.to(target, vars); this.live.add(tw); return tw; }

  wait(seconds) {
    return new Promise((resolve) => {
      const c = this.gsap.delayedCall(seconds, () => { this.live.delete(c); resolve(); });
      this.live.add(c);
    });
  }

  until(fn) { return new Promise((resolve) => this.waiters.push({ fn, resolve })); }

  killAll() {
    this.live.forEach((t) => t.kill());
    this.live.clear();
    this.waiters = [];
  }

  setStage(key, instant = false) {
    const s = STAGES[key];
    this.stageKey = key;
    this.hud.stage(s);
    const c = this.gsap.getProperty ? new this.engine.tint.constructor(s.tint) : null;
    if (instant || this.reduced) this.engine.setStageTint(s.tint);
    else this.fire(this.engine.tint, { r: c.r, g: c.g, b: c.b, duration: 0.9, ease: 'power2.out' });
  }

  /* ------------------------------------------------------------------ Actes */
  async run(start = 0) {
    const s = ++this.session;
    try {
      if (start <= 0) await this.actIntro(s); else this.setupFor(start);
      if (start <= 1) await this.actNucleus(s);
      if (start <= 2) await this.actCapture(s);
      if (start <= 3) await this.actFission(s);
      await this.actReveal(s);
    } catch (e) {
      if (e !== CANCEL) throw e;
    }
  }

  // Pour ?act=N : pose le décor de l'acte sans y jouer les précédents
  setupFor(act) {
    const f = this.engine.fx;
    this.intro.classList.add('is-gone');
    this.engine.resetParticles();
    f.alpha = 1;
    this.hud.show(act < 4);
    if (act >= 2 && act < 4) {
      this.P = 1; f.build = 1; f.hold = 0.55; f.camPull = 1.6; f.vibe = 1; f.quad = 0.6;
    }
    if (act === 2) this.setStage('th232', true);
    if (act === 3) { f.cap = 1; this.engine.flipNeutron(); this.engine.flipNeutron(); this.setStage('u233', true); }
  }

  async actIntro(s) {
    this.act = 0; this.mode = 'intro';
    this.setCursor('wait');
    let held = 0;
    this.introTick = (dt) => {
      held = this.input.held ? held + dt : Math.max(0, held - dt * 1.5);
      const p = clamp(held / TIME.holdToStart);
      this.ring.style.setProperty('--p', p.toFixed(3));
      this.setCursor(this.input.held ? 'attract' : 'wait', p);
      return p >= 1;
    };
    await this.until(() => this.introTick(this.lastDt || 0.016));
    this.guard(s);
    this.intro.classList.add('is-gone');
    this.engine.resetParticles();
    this.sound.drone(0.12, 2.5);
    this.fire(this.engine.fx, { alpha: 1, duration: 1.6, ease: 'power2.out' });
    this.hud.show(true);
    await this.wait(1.1);
    this.guard(s);
  }

  async actNucleus(s) {
    this.act = 1; this.mode = 'build';
    this.hud.counts(0, 0);
    this.P = 0;
    this.hud.hint(TEXT.build); this.hud.say(TEXT.build);
    await this.until(() => this.P >= 1);
    this.guard(s);
    this.mode = 'idle';
    this.setStage('th232');
    this.hud.hint('');
    this.hud.say(TEXT.built);
    this.hud.setEq(`<span class="eq-note">${TEXT.built}</span>`);
    this.sound.drone(0.2, 1.5); this.sound.droneColor(240);
    const f = this.engine.fx;
    this.fire(f, { vibe: 1, quad: 0.6, duration: 1.4, ease: 'power2.out' });
    this.pulse(0.9);
    await this.wait(this.reduced ? 2.4 : 3.2);
    this.guard(s);
  }

  async actCapture(s) {
    this.act = 2;
    this.hud.setEq(`${nuc(232, 90, '??')} <i>+</i> n <i>→</i> <span class="eq-dim">?</span>`);
    this.hud.hint(TEXT.aim); this.hud.say(TEXT.aim + ' ' + TEXT.aimKeys);
    await this.shoot(s);
    this.guard(s);

    // Capture : le 233e nucléon entre dans le noyau
    this.hud.hint('');
    this.sound.capture();
    this.engine.fx.cap = 1;
    this.setStage('th233');
    this.pulse(1.2);
    this.kick(0.6);
    this.spawnRing(this.engine.nucleus, STAGES.th233.tint, 26);
    this.hud.setEq(`${nuc(232, 90, '??')} <i>+</i> n <i>→</i> ${nuc(233, 90, '??')}`);
    this.hud.say(TEXT.capture);
    await this.wait(1.7);
    this.guard(s);

    // Première désintégration bêta : 22 minutes de nature, en accéléré
    this.hud.setEq(`${nuc(233, 90, '??')} <i>→</i> ${nuc(233, 91, 'Pa')} <i>+</i> <span>e<sup>−</sup></span> <i>+</i> <span class="nu">ν̄<sub>e</sub></span>`);
    await this.decay(s, {
      duration: TIME.betaOne, until: SCIENCE.th233Minutes, factor: '× 10<sup>3</sup>', half: `Demi-vie ${SCIENCE.halfLifeTh233}`,
      label: (v) => `t = ${Math.round(v)} min`, stage: 'pa233', say: TEXT.betaOne,
    });
    await this.wait(1.0);
    this.guard(s);

    // Deuxième : 27 jours
    this.hud.setEq(`${nuc(233, 91, 'Pa')} <i>→</i> ${nuc(233, 92, 'U')} <i>+</i> <span>e<sup>−</sup></span> <i>+</i> <span class="nu">ν̄<sub>e</sub></span>`);
    await this.decay(s, {
      duration: TIME.betaTwo, until: SCIENCE.pa233Days, factor: '× 10<sup>6</sup>', half: `Demi-vie ${SCIENCE.halfLifePa233}`,
      label: (v) => `t = ${Math.round(v)} j`, stage: 'u233', say: TEXT.betaTwo,
    });
    this.sound.droneColor(420);
    await this.wait(1.1);
    this.guard(s);
    this.hud.showTime(false);
  }

  async decay(s, o) {
    const h = this.hud;
    h.showTime(true);
    h.setTime(o.label(0), o.factor, o.half);
    const v = { t: 0 };
    let nextTick = 0;
    this.fire(v, {
      t: o.until, duration: o.duration, ease: 'none',
      onUpdate: () => {
        h.setTime(o.label(v.t));
        if (v.t >= nextTick) { nextTick += o.until / 9; this.sound.geiger(); }
      },
    });
    await this.wait(o.duration);
    this.guard(s);
    // Un neutron devient proton ; l'électron et l'antineutrino partent à l'opposé l'un de l'autre
    const e = this.engine, at = e.flipNeutron();
    const a = Math.random() * Math.PI * 2, sp = 7 * this.scale();
    this.sound.beta();
    e.spawn({ x: at.x, y: at.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.4, size: 0.11 * this.scale(), color: COLORS.electron, trail: 1 });
    e.spawn({ x: at.x, y: at.y, vx: -Math.cos(a) * sp * 1.2, vy: -Math.sin(a) * sp * 1.2, life: 1.2, size: 0.05 * this.scale(), color: '#9CA6B8', trail: 1 });
    this.setStage(o.stage);
    this.pulse(0.8);
    h.say(o.say);
  }

  async actFission(s) {
    this.act = 3;
    const f = this.engine.fx;
    this.hud.setEq(`${nuc(233, 92, 'U')} <i>+</i> n <i>→</i> <span class="eq-dim">?</span>`);
    this.hud.hint(TEXT.fissile); this.hud.say(TEXT.fissile);
    this.fire(f, { quad: 1.2, vibe: 1.6, duration: 1, ease: 'power2.out' });
    await this.shoot(s);
    this.guard(s);
    this.hud.hint('');

    // Le neutron est absorbé : noyau composé excité, qui s'allonge, forme un col, puis se scinde
    f.cap = 1;
    this.hud.counts(92, 234);
    this.hud.state.innerHTML = nuc(234, 92, 'U*');
    this.hud.setEq(`${nuc(233, 92, 'U')} <i>+</i> n <i>→</i> ${nuc(234, 92, 'U*')}`);
    this.sound.capture();
    this.pulse(1);
    await this.to(f, { neck: 1, duration: this.reduced ? 0.5 : TIME.fissionNeck, ease: 'power2.in' });
    this.guard(s);
    this.sound.fission();
    this.sound.rise(TIME.chain);
    this.hud.setEq(`${nuc(234, 92, 'U*')} <i>→</i> <span>PF<sub>1</sub></span> <i>+</i> <span>PF<sub>2</sub></span> <i>+</i> <span>2 à 3 n</span> <i>+</i> <span>≈ 200 MeV</span>`);
    this.hud.say(TEXT.fission);
    this.hud.showEnergy(true);
    this.hud.setEnergy(SCIENCE.mevPerFission, 1);
    this.detonate();
    await this.wait(0.9);
    this.guard(s);
    this.hud.say(TEXT.chain);
    await this.wait(TIME.chain - 0.9);
    this.guard(s);
  }

  detonate() {
    const f = this.engine.fx, e = this.engine, soft = this.reduced;
    const flash = { v: soft ? 0.12 : 0.9 };
    f.flash = flash.v;
    this.fire(f, { flash: 0, duration: soft ? 1.2 : 0.55, ease: 'power3.out' });
    this.fire(f, { split: 1, duration: 1.1, ease: 'power2.out' });
    this.fire(f, { nucleonAlpha: 0, duration: 1.1, delay: 0.7 });
    f.shockR = 0.2; f.shockAmp = soft ? 6 : 70;
    this.fire(f, { shockR: 16 * this.scale(), duration: 1.5, ease: 'power2.out' });
    this.fire(f, { shockAmp: 0, duration: 1.5, ease: 'power2.in' });
    f.screenShockR = 0; f.screenShockAmp = 0.05;
    this.fire(f, { screenShockR: 1.3, screenShockAmp: 0, duration: 1.1, ease: 'power2.out' });
    this.kick(1.4);
    this.fire(f, { hold: 0, swirl: 0, duration: 0.6 });
    this.fire(f, { curl: 2.2, damp: 0.985, duration: 1 });
    this.fire(f, { explode: soft ? 0.5 : 2.6, duration: TIME.chain, ease: 'power2.in' });
    this.fire(f, { heat: soft ? 0.5 : 1.6, duration: TIME.chain, ease: 'power2.in' });
    this.fire(f, { bloom: soft ? 0.7 : 1.5, ca: soft ? 0 : 0.011, exposure: 2.2, duration: TIME.chain, ease: 'power2.in' });
    this.fire(f, { white: 1, duration: TIME.chain, ease: 'expo.in' });
    // L'instrument s'efface dans la lumière, au lieu de flotter sur le blanc
    this.fire(this.hud.root, { opacity: 0, duration: 0.8, delay: TIME.chain - 1.2 });

    // Les 2 à 3 neutrons de la première fission, et le début de la chaîne
    const n = e.nucleus;
    for (let i = 0; i < 3; i++) this.spawnNeutron(n.x, n.y, i / 3 * Math.PI * 2 + Math.random());
    this.chain = { g: 0, next: 0.55, period: 0.55, total: 1 };
  }

  spawnNeutron(x, y, a) {
    const sp = 6.5 * this.scale();
    this.engine.spawn({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.8, size: 0.09 * this.scale(), color: COLORS.neutron, trail: 1 });
  }

  chainStep(dt) {
    const c = this.chain;
    if (!c) return;
    c.next -= dt;
    if (c.next > 0) return;
    c.g++;
    c.period = Math.max(0.22, c.period * 0.9);
    c.next = c.period;
    // Le décompte suit ν ≈ 2,5 ; l'écran n'en montre qu'une partie
    const born = Math.pow(SCIENCE.neutronsPerFission, c.g);
    c.total += born;
    this.hud.setEnergy(c.total * SCIENCE.mevPerFission, Math.round(c.total));
    const e = this.engine, shown = Math.min(Math.round(born), this.reduced ? 3 : (this.engine.mobile ? 9 : 16));
    const spread = 1 + c.g * 0.75;
    for (let i = 0; i < shown; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * spread;
      const x = e.nucleus.x + Math.cos(a) * r * Math.max(1, e.viewW / e.viewH), y = e.nucleus.y + Math.sin(a) * r;
      e.spawn({ x, y, life: 0.5, size: 0.3 * this.scale(), grow: this.reduced ? 0.3 : 2.4 * this.scale(), color: i % 3 ? STAGES.u233.tint : COLORS.hot });
      this.spawnNeutron(x, y, Math.random() * 6.28);
    }
    this.sound.chainTick();
    this.kick(0.25);
  }

  /* --------------------------------------------------------------- Révélation */
  async actReveal(s) {
    this.act = 4; this.mode = 'idle';
    const e = this.engine, f = e.fx;
    this.setCursor('wait');
    if (f.white < 1) {
      this.intro.classList.add('is-gone');
      await this.to(f, { white: 1, duration: 0.45, ease: 'power1.in' });
      this.guard(s);
    }
    this.gsap.killTweensOf(f);
    this.chain = null;
    this.hud.show(false);
    document.body.classList.add('is-final');
    this.sound.silence();
    e.clearSprites();
    Object.assign(f, { nucleonAlpha: 0, neck: 0, split: 0, cap: 0, explode: 0, heat: 0, flash: 0, hold: 0, swirl: 0, curl: 0.12, camPull: 0, shake: 0, shockAmp: 0, screenShockAmp: 0, damp: 0.93, ca: this.reduced ? 0 : 0.003, bloom: 0.2, exposure: 1.05, alpha: 1, pointerForce: 0, morph: 0, white: 1 });
    e.parallax.set(0, 0);
    e.setStageTint(COLORS.paper);
    this.hud.say('');

    // Silence, tout le monde retient son souffle
    await this.wait(this.reduced ? 0.6 : TIME.silence);
    this.guard(s);
    this.reveal.classList.add('is-laid');
    buildTargets(e, this.revealSvg.getBoundingClientRect());
    this.fire(f, { white: 0, duration: this.reduced ? 1.2 : 2.6, ease: 'power2.inOut' });
    const morph = this.reduced ? 3 : TIME.morph;
    this.fire(f, { morph: 1, duration: morph, ease: 'power2.inOut' });
    await this.wait(morph * 0.95);
    this.guard(s);

    // Thor, dieu du tonnerre : un seul éclair, discret, quand la case se fige
    this.strike();
    this.sound.thunder();
    // Le SVG net ne remplace pas les particules : il leur donne juste la netteté des petits textes
    this.fire(this.revealSvg, { opacity: this.engine.mobile ? 0.8 : 0.62, duration: 1.6, ease: 'power1.inOut' });
    await this.wait(1.0);
    this.guard(s);

    this.splits.forEach((x) => x.revert());
    this.splits = [];
    for (const line of this.lines) {
      this.gsap.set(line, { opacity: 1 });
      const sp = this.SplitText.create(line, { type: 'words', mask: 'words' });
      this.splits.push(sp);
      this.fromTo(sp.words, { yPercent: 110 }, { yPercent: 0, duration: this.reduced ? 0.01 : 1, stagger: 0.05, ease: 'power4.out' });
      this.hud.say(line.textContent);
      await this.wait(this.reduced ? 0.8 : 1.5);
      this.guard(s);
    }
    this.reveal.classList.add('is-done');
    if (this.input.usedKeys) this.actions.querySelector('a').focus({ preventScroll: true });
    this.done = true;
  }

  strike() {
    const r = this.revealSvg.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    const x1 = r.left + r.width * 0.74, y1 = r.top + r.height * 0.02;
    const x0 = x1 + r.width * 0.28, y0 = -10;
    const path = this.bolt.querySelector('path');
    this.bolt.setAttribute('viewBox', `0 0 ${W} ${H}`);
    path.setAttribute('d', boltPath(x0, y0, x1, y1));
    if (this.reduced) {
      this.fromTo(this.bolt, { opacity: 0 }, { opacity: 0.5, duration: 0.5, yoyo: true, repeat: 1 });
      return;
    }
    const f = this.engine.fx;
    this.gsap.set(this.bolt, { opacity: 1 });
    f.flash = 0.16;
    this.fire(f, { flash: 0, duration: 0.5, ease: 'power3.out' });
    this.fire(this.bolt, { opacity: 0, duration: 0.55, delay: 0.1, ease: 'power2.in' });
    this.fire(f, { bloom: 0.55, duration: 0.15, yoyo: true, repeat: 1 });
  }

  /* ------------------------------------------------------- Le lance-pierre */
  scale() { return this.engine.viewH / 7.56; }

  placeDock() {
    const e = this.engine, port = e.w < e.h;
    this.dock.x = e.nucleus.x + (port ? 0 : e.viewW * 0.27);
    this.dock.y = e.nucleus.y - e.viewH * (port ? 0.2 : 0.24);
    this.maxPull = e.viewH * (port ? 0.075 : 0.16);
  }

  async shoot(s) {
    const h = this.hero, e = this.engine;
    this.placeDock();
    h.flying = false; h.vel.x = 0; h.vel.y = 0;
    h.pos.set(this.dock.x, this.dock.y, 0);
    e.hero.visible = true;
    e.hero.scale.setScalar(this.reduced ? 1 : 0.01);
    if (!this.reduced) this.fire(e.hero.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'back.out(2)' });
    this.kbAngle = 0;
    this.hit = false;
    this.mode = 'aim';
    await this.until(() => this.hit);
    this.guard(s);
    this.mode = 'idle';
    e.setAim(this.dock, h.pos, this.aimTarget, false);
    e.hero.visible = false;
  }

  // Vecteur de tension : doigt ou souris s'il y a un geste, flèches sinon
  pullVector() {
    const e = this.engine, i = this.input, a = this.world.a, b = this.world.b;
    const nx = e.nucleus.x - this.dock.x, ny = e.nucleus.y - this.dock.y;
    const base = Math.atan2(ny, nx) + this.kbAngle;
    if (i.grab) {
      e.toWorld(i.grab.x, i.grab.y, a); e.toWorld(i.x, i.y, b);
      let x = b.x - a.x, y = b.y - a.y;
      const len = Math.hypot(x, y) || 1, k = Math.min(1, this.maxPull / len);
      x *= k; y *= k;
      return { x, y, len: Math.hypot(x, y) };
    }
    const rest = this.maxPull * 0.45;
    return { x: -Math.cos(base) * rest, y: -Math.sin(base) * rest, len: rest };
  }

  aimStep(dt, t) {
    const h = this.hero, e = this.engine, i = this.input;
    if (h.flying) {
      h.pos.x += h.vel.x * dt; h.pos.y += h.vel.y * dt; h.t += dt;
      e.spawn({ x: h.pos.x, y: h.pos.y, life: 0.32, size: 0.09 * this.scale(), color: COLORS.signal });
      const d = Math.hypot(h.pos.x - e.nucleus.x, h.pos.y - e.nucleus.y);
      if (d < NUCLEUS_R * 1.08) { h.flying = false; this.hit = true; return; }
      const out = Math.abs(h.pos.x) > e.viewW * 0.62 || Math.abs(h.pos.y) > e.viewH * 0.62 || h.t > 2.4;
      if (out) {
        h.flying = false;
        this.sound.miss();
        this.hud.hint(TEXT.miss); this.hud.say(TEXT.miss);
        h.pos.set(this.dock.x, this.dock.y, 0);
      }
      return;
    }
    if (i.aimKeys.x || i.aimKeys.y) this.kbAngle += (i.aimKeys.x || i.aimKeys.y) * dt * 0.8;
    const p = this.pullVector();
    const breath = i.grab ? 0 : Math.sin(t * 2) * 0.03;
    h.pos.set(this.dock.x + p.x * (1 + breath), this.dock.y + p.y * (1 + breath), 0);
    const dir = this.fireDir(p);
    const dist = Math.hypot(e.nucleus.x - h.pos.x, e.nucleus.y - h.pos.y) * 1.08;
    this.aimTarget.x = h.pos.x + dir.x * dist;
    this.aimTarget.y = h.pos.y + dir.y * dist;
    e.setAim(this.dock, h.pos, this.aimTarget, true);
    if (i.grab) this.setCursor('aim', p.len / this.maxPull); else this.setCursor('aim', 0);
  }

  fireDir(p) {
    const e = this.engine, h = this.hero;
    const len = p.len || 1;
    let x = -p.x / len, y = -p.y / len;
    // Tolérance de visée : à moins de 11°, le tir part droit sur le noyau
    const cx = e.nucleus.x - h.pos.x, cy = e.nucleus.y - h.pos.y, cl = Math.hypot(cx, cy) || 1;
    if ((x * cx + y * cy) / cl > Math.cos(11 * Math.PI / 180)) { x = cx / cl; y = cy / cl; }
    return { x, y };
  }

  launch(p) {
    const h = this.hero;
    const power = clamp(p.len / this.maxPull, 0.45, 1);
    const dir = this.fireDir(p);
    const sp = (7 + power * 13) * this.scale();
    h.vel.x = dir.x * sp; h.vel.y = dir.y * sp;
    h.flying = true; h.t = 0;
    this.engine.setAim(this.dock, h.pos, this.aimTarget, false);
    this.sound.shoot();
    this.setCursor('wait');
  }

  release() {
    if (this.mode !== 'aim' || this.hero.flying || !this.input.grab) return;
    const p = this.pullVector();
    if (p.len < this.maxPull * 0.14) return;
    this.launch(p);
  }

  fireKeyboard() {
    if (this.mode === 'aim' && !this.hero.flying) this.launch(this.pullVector());
  }

  /* ---------------------------------------------------------- Effets courts */
  pulse(power) {
    if (this.reduced) return;
    const f = this.engine.fx, base = this.fx0.bloom;
    f.bloom = base + power * 0.8;
    this.fire(f, { bloom: base, duration: 1.1, ease: 'power2.out' });
  }

  kick(power) {
    if (this.reduced) return;
    const f = this.engine.fx;
    f.shake = Math.max(f.shake, power);
    this.fire(f, { shake: 0, duration: 0.5, ease: 'power2.out' });
  }

  spawnRing(c, color, n) {
    const sp = 3.2 * this.scale();
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      this.engine.spawn({ x: c.x + Math.cos(a) * NUCLEUS_R, y: c.y + Math.sin(a) * NUCLEUS_R, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.7, size: 0.07 * this.scale(), color });
    }
  }

  setCursor(state, p = 0) {
    if (!this.cursor) return;
    if (this.cursor.dataset.state !== state) this.cursor.dataset.state = state;
    this.cursor.style.setProperty('--p', p.toFixed(3));
  }

  /* -------------------------------------------------------------- À chaque image */
  frame(dt, t) {
    this.lastDt = dt;
    const e = this.engine, i = this.input, f = e.fx;

    if (this.cursor && i.seen) this.cursor.style.transform = `translate3d(${i.x}px,${i.y}px,0)`;

    // Champ de force du curseur, tant que le noyau n'est pas formé
    const free = this.act >= 0 && this.act <= 3 && this.mode !== 'aim' && !this.chain;
    if (free && i.seen) e.toWorld(i.x, i.y, e.pointer); else e.pointer.set(99, 99, 0);
    const want = this.mode === 'build' && i.held ? -2.2 : (free ? (this.reduced ? 2 : 7) : 0);
    f.pointerForce += (want - f.pointerForce) * Math.min(1, dt * 5);
    if (!this.reduced && i.seen && this.act < 4) {
      e.parallax.x += ((i.x / e.w - 0.5) - e.parallax.x) * Math.min(1, dt * 2);
      e.parallax.y += ((0.5 - i.y / e.h) - e.parallax.y) * Math.min(1, dt * 2);
    }

    if (this.mode === 'build') {
      if (i.held) this.P = Math.min(1, this.P + dt / TIME.holdToBuild);
      f.build = this.P;
      const target = this.P * 0.62;
      f.hold += (target - f.hold) * Math.min(1, dt * 3);
      f.camPull += (this.P * 1.6 - f.camPull) * Math.min(1, dt * 2);
      f.vibe = this.P * 0.6;
      const n = Math.floor(this.P * SCIENCE.A);
      if (n !== this.lastN) {
        if (n > this.lastN) this.sound.nucleon(n <= SCIENCE.Z);
        this.lastN = n;
        this.hud.counts(Math.min(n, SCIENCE.Z), n);
        if (this.P > 0) e.setStageTint(STAGES.th232.tint);
      }
      this.sound.drone(0.06 + this.P * 0.14, 0.2);
      this.setCursor(i.held ? 'attract' : 'wait', this.P);
      this.hud.hint(i.held ? TEXT.buildGo : TEXT.build);
    }

    if (this.mode === 'aim') this.aimStep(dt, t);
    if (this.chain) this.chainStep(dt);

    if (this.waiters.length) {
      const ready = this.waiters.filter((w) => w.fn());
      if (ready.length) {
        this.waiters = this.waiters.filter((w) => !ready.includes(w));
        ready.forEach((w) => w.resolve());
      }
    }
  }

  onResize() {
    this.engine.resize();
    if (this.mode === 'aim') this.placeDock();
    if (this.act === 4 && this.reveal.classList.contains('is-laid')) {
      clearTimeout(this.rz);
      this.rz = setTimeout(() => buildTargets(this.engine, this.revealSvg.getBoundingClientRect()), 150);
    }
  }

  /* --------------------------------------------------------- Passer, rejouer */
  skip() {
    if (this.act >= 4) return;
    const s = ++this.session;
    this.killAll();
    this.mode = 'idle';
    this.chain = null;
    this.engine.hero.visible = false;
    this.engine.setAim(this.dock, this.hero.pos, this.aimTarget, false);
    this.intro.classList.add('is-gone');
    if (this.engine.fx.alpha < 1) this.engine.fx.alpha = 1;
    this.actReveal(s).catch((e) => { if (e !== CANCEL) throw e; });
  }

  replay() {
    this.session++;
    this.killAll();
    this.gsap.killTweensOf(this.engine.fx);
    this.gsap.killTweensOf(this.engine.tint);
    this.splits.forEach((x) => x.revert());
    this.splits = [];
    Object.assign(this.engine.fx, this.fx0, { alpha: 0 });
    const e = this.engine;
    e.resetNucleons();
    e.clearSprites();
    e.setStageTint(STAGES.th232.tint);
    e.hero.visible = false;
    e.hero.scale.setScalar(1);
    e.setAim(this.dock, this.hero.pos, this.aimTarget, false);
    this.chain = null; this.P = 0; this.lastN = 0; this.act = -1; this.done = false;
    this.reveal.classList.remove('is-laid', 'is-done');
    document.body.classList.remove('is-final');
    this.gsap.set(this.hud.root, { clearProps: 'opacity' });
    this.gsap.set(this.revealSvg, { opacity: 0 });
    this.lines.forEach((l) => this.gsap.set(l, { opacity: 0 }));
    this.gsap.set(this.bolt, { opacity: 0 });
    this.hud.reset();
    this.sound.reset();
    this.engine.resetParticles();
    this.fire(e.fx, { alpha: 1, duration: 1.4, ease: 'power2.out' });
    this.sound.drone(0.12, 2);
    this.hud.show(true);
    this.run(1);
  }
}
