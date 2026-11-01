// Souris, doigt et clavier, ramenés à une seule interface.
// Espace ou clic : maintenir. Flèches : viser. Entrée : tirer.

export class Input {
  constructor(surface) {
    this.surface = surface;
    this.x = -999; this.y = -999;
    this.seen = false;
    this.down = false;       // geste en cours, doigt ou souris
    this.key = false;        // Espace maintenu
    this.grab = null;        // point de départ du geste de visée
    this.aimKeys = { x: 0, y: 0 };
    this.onRelease = null;
    this.onFire = null;

    const ignored = (e) => e.target.closest && e.target.closest('button, a, dialog, input, summary, [data-noinput]');

    surface.addEventListener('pointerdown', (e) => {
      if (ignored(e) || e.button > 0) return;
      this.x = e.clientX; this.y = e.clientY; this.seen = true;
      this.down = true;
      this.grab = { x: e.clientX, y: e.clientY };
      try { surface.setPointerCapture(e.pointerId); } catch { /* sans effet sur certains navigateurs */ }
      e.preventDefault();
    });
    surface.addEventListener('pointermove', (e) => { this.x = e.clientX; this.y = e.clientY; this.seen = true; });
    const up = () => {
      if (!this.down) return;
      this.down = false;
      if (this.onRelease) this.onRelease();
      this.grab = null;
    };
    surface.addEventListener('pointerup', up);
    surface.addEventListener('pointercancel', () => { this.down = false; this.grab = null; });
    surface.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('keydown', (e) => {
      if (ignored(e) && e.code !== 'Space') return;
      if (document.querySelector('dialog[open]')) return;
      this.usedKeys = true;
      if (e.code === 'Space') {
        if (e.target.closest && e.target.closest('button, a')) return;
        this.key = true; e.preventDefault();
      }
      if (e.code === 'ArrowLeft') { this.aimKeys.x = -1; e.preventDefault(); }
      if (e.code === 'ArrowRight') { this.aimKeys.x = 1; e.preventDefault(); }
      if (e.code === 'ArrowUp') { this.aimKeys.y = 1; e.preventDefault(); }
      if (e.code === 'ArrowDown') { this.aimKeys.y = -1; e.preventDefault(); }
      if (e.code === 'Enter' && !ignored(e) && this.onFire) { e.preventDefault(); this.onFire(); }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') this.key = false;
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') this.aimKeys.x = 0;
      if (e.code === 'ArrowUp' || e.code === 'ArrowDown') this.aimKeys.y = 0;
    });
    window.addEventListener('blur', () => { this.key = false; this.aimKeys.x = 0; this.aimKeys.y = 0; });
  }

  get held() { return this.down || this.key; }
}
