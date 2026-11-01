// Son 100 % génératif : aucun fichier audio, tout est calculé par Web Audio.
// Désactivé par défaut. L'AudioContext n'est créé qu'au clic sur le bouton son.

export class Sound {
  constructor() { this.enabled = false; this.ctx = null; this.level = 0.7; }

  /** À appeler depuis un geste de l'utilisateur. */
  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled && !this.ctx) this._build();
    if (this.ctx) {
      if (this.enabled) this.ctx.resume();
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.linearRampToValueAtTime(this.enabled ? this.level : 0, t + 0.25);
    }
    return this.enabled;
  }

  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); }
  resume() { if (this.ctx && this.enabled) this.ctx.resume(); }

  _build() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) { this.enabled = false; return; }
    const ctx = this.ctx = new C();
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22;
    this.master.connect(comp).connect(ctx.destination);

    // Réverbération calculée : une réponse d'une grande salle vide
    this.reverb = ctx.createConvolver();
    const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    this.reverb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.35;
    this.reverb.connect(wet).connect(this.master);

    // Bruit réutilisé, pour ne pas réallouer à chaque événement
    const nlen = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, nlen, ctx.sampleRate);
    const n = this.noiseBuf.getChannelData(0);
    let last = 0;
    this.brownBuf = ctx.createBuffer(1, nlen, ctx.sampleRate);
    const b = this.brownBuf.getChannelData(0);
    for (let i = 0; i < nlen; i++) {
      const w = Math.random() * 2 - 1;
      n[i] = w;
      last = (last + 0.02 * w) / 1.02;
      b[i] = last * 3.5;
    }

    this._buildDrone();
    if (this._droneLevel) this.drone(this._droneLevel, 1);
    if (this._droneColor) this.droneColor(this._droneColor);
  }

  _buildDrone() {
    const ctx = this.ctx;
    this.droneGain = ctx.createGain(); this.droneGain.gain.value = 0;
    this.droneFilter = ctx.createBiquadFilter(); this.droneFilter.type = 'lowpass'; this.droneFilter.frequency.value = 180; this.droneFilter.Q.value = 2;
    this.droneOsc = [41.2, 41.45, 61.8].map((f, i) => {
      const o = ctx.createOscillator(); o.type = i === 2 ? 'sine' : 'sawtooth'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = i === 2 ? 0.5 : 0.28;
      o.connect(g).connect(this.droneFilter); o.start();
      return o;
    });
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 60;
    lfo.connect(lfoGain).connect(this.droneFilter.frequency); lfo.start();
    this.droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.master);
    this.droneGain.connect(this.reverb);
  }

  drone(level, seconds = 2) {
    this._droneLevel = level;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.droneGain.gain.cancelScheduledValues(t);
    this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, t);
    this.droneGain.gain.linearRampToValueAtTime(level, t + seconds);
  }

  // Le timbre monte avec l'énergie du noyau
  droneColor(freq, seconds = 1.2) {
    this._droneColor = freq;
    if (!this.ctx) return;
    this.droneFilter.frequency.linearRampToValueAtTime(freq, this.ctx.currentTime + seconds);
  }

  _burst({ buf = this.noiseBuf, type = 'bandpass', freq = 1000, q = 1, gain = 0.3, attack = 0.002, decay = 0.1, send = 0.3, sweepTo = null }) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + attack + decay);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    s.connect(f).connect(g).connect(this.master);
    if (send) { const w = ctx.createGain(); w.gain.value = send; g.connect(w).connect(this.reverb); }
    s.start(t, Math.random() * 1.5);
    s.stop(t + attack + decay + 0.05);
  }

  _tone({ type = 'sine', from = 440, to = from, gain = 0.3, attack = 0.002, decay = 0.2, send = 0.2 }) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, t);
    if (to !== from) o.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + attack + decay);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    o.connect(g).connect(this.master);
    if (send) { const w = ctx.createGain(); w.gain.value = send; g.connect(w).connect(this.reverb); }
    o.start(t); o.stop(t + attack + decay + 0.05);
  }

  /** Protons un peu plus aigus que les neutrons : on les entend s'accumuler. */
  nucleon(isProton) { this._burst({ freq: isProton ? 2600 : 1500, q: 7, gain: 0.05, decay: 0.035, send: 0.25 }); }
  pull(power) { this._tone({ type: 'triangle', from: 90 + power * 200, gain: 0.015, decay: 0.05, send: 0 }); }
  shoot() { this._tone({ type: 'sine', from: 600, to: 1500, gain: 0.08, decay: 0.16 }); this._burst({ freq: 3200, q: 2, gain: 0.05, decay: 0.08 }); }
  capture() { this._tone({ from: 240, to: 44, gain: 0.5, decay: 0.55, send: 0.5 }); this._burst({ freq: 900, q: 1.5, gain: 0.2, decay: 0.09, send: 0.5 }); }
  geiger() { this._burst({ type: 'highpass', freq: 3400, q: 0.5, gain: 0.12, decay: 0.012, send: 0.1 }); }
  beta() { this._tone({ type: 'sine', from: 900, to: 3600, gain: 0.1, decay: 0.22, send: 0.6 }); }
  miss() { this._tone({ from: 300, to: 120, gain: 0.06, decay: 0.25 }); }

  // La montée dure jusqu'au blanc total
  rise(seconds) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    this._stopRise();
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1;
    f.frequency.setValueAtTime(120, t); f.frequency.exponentialRampToValueAtTime(5400, t + seconds);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + seconds);
    n.connect(f).connect(g).connect(this.master);
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(46, t); o.frequency.exponentialRampToValueAtTime(420, t + seconds);
    const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.26, t + seconds);
    o.connect(og).connect(this.master);
    n.start(); o.start();
    this._rise = { n, o, g, og };
  }

  _stopRise() {
    if (!this._rise) return;
    const t = this.ctx.currentTime, r = this._rise;
    [r.g, r.og].forEach((g) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.04); });
    r.n.stop(t + 0.08); r.o.stop(t + 0.08);
    this._rise = null;
  }

  fission() {
    this._tone({ from: 120, to: 24, gain: 0.9, attack: 0.004, decay: 1.5, send: 0.7 });
    this._burst({ type: 'lowpass', freq: 5200, q: 0.3, gain: 0.55, decay: 0.8, send: 0.8, sweepTo: 160 });
  }

  chainTick() { this._burst({ freq: 700 + Math.random() * 2400, q: 3, gain: 0.05, decay: 0.05, send: 0.3 }); }

  /** Le silence fait partie de la partition. */
  silence(seconds = 0.08) {
    if (!this.ctx) { this._droneLevel = 0; return; }
    this._stopRise();
    this.drone(0, seconds);
  }

  thunder() {
    this._burst({ buf: this.brownBuf, type: 'lowpass', freq: 240, q: 0.4, gain: 0.8, attack: 0.05, decay: 3.2, send: 0.9, sweepTo: 50 });
    this._tone({ from: 58, to: 32, gain: 0.32, attack: 0.08, decay: 2.6, send: 0.6 });
  }

  reset() { if (this.ctx) this._stopRise(); this.drone(0, 0.2); }
}
