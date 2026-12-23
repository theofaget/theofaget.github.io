/* =====================================================================
   SECTION PROFIL — le courant suit le défilement
   GSAP + ScrollTrigger + SplitText, chargés par CDN dans index.html.
   Si ces bibliothèques manquent, ou si le visiteur préfère moins de
   mouvement, rien n'est masqué : tout reste visible et sous tension.
   ===================================================================== */
(function () {
  'use strict';

  var section = document.querySelector('.pf');
  if (!section || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var lines = section.querySelector('.pf-lines');
  var bus = section.querySelector('.pf-bus-live');
  var head = section.querySelector('.pf-head');
  var feeders = gsap.utils.toArray('.pf-feeder', section);

  // Position de chaque départ sur le jeu de barres, de 0 à 1
  var stops = [];
  function measure() {
    var h = lines.offsetHeight;
    stops = feeders.map(function (f) { return (f.offsetTop + f.offsetHeight / 2) / h; });
  }

  // Les chiffres se comptent une seule fois, quand le courant arrive
  function count(feeder) {
    var el = feeder.querySelector('[data-pf-count]');
    if (!el || el.dataset.done) return;
    el.dataset.done = '1';
    var value = { n: 0 }, end = parseInt(el.dataset.pfCount, 10);
    gsap.to(value, { n: end, duration: 1.1, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(value.n); } });
  }

  function energize(progress, counting) {
    var last = stops[stops.length - 1];
    feeders.forEach(function (f, i) {
      var on = progress >= stops[i] / last - 0.001;
      f.classList.toggle('is-live', on);
      if (on && counting) count(f);
    });
  }

  // Le jeu de barres : partagé entre ordinateur et téléphone
  function wire(counting, withHead) {
    section.classList.add('pf-anim');
    measure();
    var tl = gsap.timeline({
      scrollTrigger: { trigger: lines, start: 'top 72%', end: 'bottom 74%', scrub: 0.5, invalidateOnRefresh: true, onRefresh: measure },
      onUpdate: function () { energize(tl.progress(), counting); }
    });
    // Le courant s'arrête au centre du dernier départ
    tl.fromTo(bus, { scaleY: 0 }, { scaleY: function () { return stops[stops.length - 1]; }, ease: 'none', duration: 1 }, 0);
    if (withHead) {
      gsap.set(head, { opacity: 1 });
      tl.fromTo(head, { y: 0 }, { y: function () { return lines.offsetHeight * stops[stops.length - 1]; }, ease: 'none', duration: 1 }, 0);
    }
    energize(0, counting);
  }

  function intro() {
    var trigger = { trigger: '.pf-who', start: 'top 75%', once: true };

    if (window.SplitText) {
      gsap.registerPlugin(SplitText);
      SplitText.create('.pf-lead', {
        type: 'lines', mask: 'lines', autoSplit: true, aria: 'none',
        onSplit: function (self) {
          return gsap.from(self.lines, { yPercent: 110, duration: 1, stagger: 0.09, ease: 'power4.out', scrollTrigger: trigger });
        }
      });
    }
    gsap.fromTo('.pf-photo-wipe', { scaleX: 1 }, { scaleX: 0, duration: 1.2, ease: 'power3.inOut', scrollTrigger: trigger });
    gsap.from('.pf-facts > div', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: trigger });
  }

  var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  fonts.then(function () {
    var mm = gsap.matchMedia();

    mm.add('(min-width: 701px) and (prefers-reduced-motion: no-preference)', function () {
      wire(true, true);
      intro();
      return function () { section.classList.remove('pf-anim'); };
    });

    // Téléphone : seulement le courant et les départs qui s'allument
    mm.add('(max-width: 700px) and (prefers-reduced-motion: no-preference)', function () {
      wire(false, false);
      return function () { section.classList.remove('pf-anim'); };
    });

    ScrollTrigger.refresh();
  });
})();
