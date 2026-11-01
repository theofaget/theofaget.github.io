// L'instrument : compteurs, équations, narration. Tout le texte passe aussi par la zone aria-live.
const $ = (s) => document.querySelector(s);

export const nuc = (a, z, s) => `<span class="nuc"><span class="nuc-n"><span>${a}</span><span>${z}</span></span>${s}</span>`;

export class Hud {
  constructor() {
    this.root = $('.hud');
    this.z = $('[data-z]'); this.a = $('[data-a]'); this.n = $('[data-n]');
    this.name = $('[data-element]');
    this.state = $('[data-state]');
    this.eq = $('[data-eq]');
    this.hintEl = $('[data-hint]');
    this.live = $('[data-live]');
    this.time = $('.hud-time');
    this.clock = $('[data-clock]'); this.factor = $('[data-factor]'); this.half = $('[data-half]');
    this.energy = $('.hud-energy');
    this.mev = $('[data-mev]'); this.fissions = $('[data-fissions]');
    this._last = {};
  }

  show(on) { this.root.classList.toggle('is-on', on); }

  counts(z, a) {
    if (this._last.z !== z) { this.z.textContent = z; this._last.z = z; }
    if (this._last.a !== a) { this.a.textContent = a; this.n.textContent = a - z; this._last.a = a; }
  }

  stage(s) {
    this.counts(s.Z, s.A);
    this.state.innerHTML = s.symbol === '??' ? nuc(s.A, s.Z, '??') : nuc(s.A, s.Z, s.symbol);
    this.root.style.setProperty('--stage', s.tint);
  }

  setEq(html) { this.eq.innerHTML = html; this.eq.classList.remove('is-new'); void this.eq.offsetWidth; if (html) this.eq.classList.add('is-new'); }

  hint(text) {
    if (this._last.hint === text) return;
    this._last.hint = text;
    this.hintEl.textContent = text;
    this.hintEl.classList.remove('is-new'); void this.hintEl.offsetWidth;
    if (text) this.hintEl.classList.add('is-new');
  }

  say(text) { this.live.textContent = text; }

  showTime(on) { this.time.classList.toggle('is-on', on); }
  setTime(clock, factorHtml, half) {
    this.clock.textContent = clock;
    if (factorHtml !== undefined) this.factor.innerHTML = factorHtml;
    if (half !== undefined) this.half.textContent = half;
  }

  showEnergy(on) { this.energy.classList.toggle('is-on', on); }
  setEnergy(mevTotal, fissions) {
    const units = [['MeV', 1], ['GeV', 1e3], ['TeV', 1e6], ['PeV', 1e9], ['EeV', 1e12]];
    let u = units[0];
    for (const x of units) if (mevTotal >= x[1]) u = x;
    const v = mevTotal / u[1];
    this.mev.textContent = (v >= 100 ? Math.round(v).toString() : v.toFixed(1).replace('.', ',')) + ' ' + u[0];
    this.fissions.textContent = fissions.toLocaleString('fr-FR');
  }

  reset() {
    this._last = {};
    this.counts(0, 0);
    this.state.innerHTML = '';
    this.setEq(''); this.hint('');
    this.showTime(false); this.showEnergy(false);
    this.root.style.removeProperty('--stage');
  }
}
