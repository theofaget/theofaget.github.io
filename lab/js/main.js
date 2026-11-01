// Point d'entrée : charge tout avec une vraie progression, puis lance l'expérience.
// Sans WebGL 2, ou si un CDN ne répond pas : la version CSS/SVG de la révélation.
import { TIERS } from './config.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('calm');
const mobile = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;

const bar = $('[data-load]');
const pct = $('[data-pct]');
let done = 0;
function progress(total) {
  done++;
  const p = Math.round((done / total) * 100);
  bar.style.setProperty('--p', p / 100);
  pct.textContent = p + ' %';
}

function supportsWebGL2() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

function fallback(reason) {
  document.documentElement.classList.add('no-webgl');
  $('.loader')?.remove();
  $('.intro')?.classList.add('is-gone');
  $('.fallback').hidden = false;
  if (params.has('debug')) console.info('Version sans WebGL :', reason);
}

function chooseTier() {
  if (params.has('q')) return TIERS[Math.min(TIERS.length - 1, parseInt(params.get('q'), 10) || 0)];
  if (mobile) return TIERS[3];
  if (reduced) return TIERS[2];
  return (navigator.hardwareConcurrency || 4) >= 8 ? TIERS[0] : TIERS[1];
}

async function boot() {
  if (!supportsWebGL2() || params.has('nowebgl')) return fallback('WebGL 2 indisponible');
  const STEPS = 7;

  const [gsapMod] = await Promise.all([import('gsap').then((m) => { progress(STEPS); return m; })]);
  const { SplitText } = await import('gsap/SplitText.js'); progress(STEPS);
  const gsap = gsapMod.gsap;
  gsap.registerPlugin(SplitText);

  await import('three'); progress(STEPS);
  const { Engine } = await import('./engine.js'); progress(STEPS);
  const { Director } = await import('./director.js');
  const { Hud } = await import('./hud.js');
  const { Input } = await import('./input.js');
  const { Sound } = await import('./audio.js');
  progress(STEPS);

  await Promise.all([
    document.fonts.load('300 178px "Newsreader"', 'Th'),
    document.fonts.load('400 40px "Newsreader"', 'Thorium'),
    document.fonts.load('500 34px "JetBrains Mono"', '90'),
    document.fonts.load('400 27px "JetBrains Mono"', '232,04'),
  ]);
  progress(STEPS);

  const engine = new Engine($('#scene'), { reduced, mobile, tier: chooseTier() });
  const hud = new Hud();
  const sound = new Sound();
  const input = new Input($('.stage'));
  const cursor = matchMedia('(hover: hover) and (pointer: fine)').matches ? $('.cur') : null;
  if (cursor) document.documentElement.classList.add('has-cur');
  const director = new Director({ engine, input, sound, hud, gsap, SplitText, reduced, cursor });

  // Première image : compile les shaders maintenant plutôt qu'au premier geste
  engine.renderFrame(0.016, 0);
  progress(STEPS);

  $('.loader').classList.add('is-gone');
  $('.intro').classList.add('is-ready');
  engine.start();

  wireControls({ director, sound, engine });
  hideOnHidden({ engine, sound });

  const act = params.get('act');
  director.run(act === null ? 0 : parseInt(act, 10));

  if (params.has('debug') || act !== null) window.__lab = { engine, director, hud, sound, input, gsap };
  if (params.has('debug')) {
    const { debugPanel } = await import('./debug.js');
    debugPanel({ engine, director });
  }
  document.documentElement.classList.add('is-loaded');
}

function wireControls({ director, sound, engine }) {
  const btnSound = $('[data-sound]');
  btnSound.addEventListener('click', () => {
    const on = sound.toggle();
    btnSound.setAttribute('aria-pressed', on);
    btnSound.querySelector('span').textContent = on ? 'Son activé' : 'Son coupé';
  });
  $('[data-skip]').addEventListener('click', () => director.skip());
  $('[data-replay]').addEventListener('click', () => director.replay());

  // Le panneau « Comment j'ai fait ça ? », avec ses chiffres en direct
  const panel = $('.how');
  const live = {
    n: panel.querySelector('[data-live-n]'), fps: panel.querySelector('[data-live-fps]'),
    dpr: panel.querySelector('[data-live-dpr]'), tex: panel.querySelector('[data-live-tex]'),
    calls: panel.querySelector('[data-live-calls]'),
  };
  let timer = 0;
  const refresh = () => {
    live.n.textContent = engine.visibleParticles.toLocaleString('fr-FR');
    live.fps.textContent = Math.round(engine.fps);
    live.dpr.textContent = engine.dpr.toFixed(2).replace('.', ',');
    live.tex.textContent = `${engine.side} × ${engine.side}`;
    live.calls.textContent = engine.renderer.info.render.calls;
  };
  document.querySelectorAll('[data-how]').forEach((b) => b.addEventListener('click', () => {
    refresh();
    panel.showModal();
    timer = setInterval(refresh, 500);
  }));
  panel.addEventListener('close', () => clearInterval(timer));
  panel.querySelector('[data-close]').addEventListener('click', () => panel.close());
}

// Onglet caché : plus de rendu ni de son. GSAP suit le même rythme d'images, il attend donc tout seul.
function hideOnHidden({ engine, sound }) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { engine.stop(); sound.suspend(); }
    else { engine.start(); sound.resume(); }
  });
}

boot().catch((e) => { console.warn('Lab :', e); fallback(e.message); });
