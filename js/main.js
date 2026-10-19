/* =====================================================================
   PORTFOLIO THÉO FAGET — interactions
   JavaScript vanilla, uniquement quand il apporte quelque chose.
   Tout est désactivé ou simplifié si l'utilisateur préfère moins d'animations.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var mobile = window.matchMedia('(max-width: 700px)');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ------------------------------------------------ 1. Séquence d'ouverture */
  var heroLetters = $$('.hero-name span');
  heroLetters.forEach(function (el, i) { el.style.setProperty('--i', i); });

  function ready() {
    fitName();
    requestAnimationFrame(function () { root.classList.add('is-ready'); });
  }
  if (reduced) {
    root.classList.add('is-ready');
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName); else fitName();
  }
  else if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1200); })]).then(ready);
  } else { ready(); }

  /* ------------------------------------- 2. FAGET : ajustement + lentille */
  var nameEl = $('.hero-name');
  var W_MIN = 260, W_MAX = 880;

  // Le nom occupe exactement la largeur de la planche, quelle que soit la graisse.
  function fitName() {
    if (!nameEl) return;
    if (mobile.matches) { nameEl.style.fontSize = ''; return; }
    var saved = heroLetters.map(function (l) { return l.style.getPropertyValue('--w'); });
    heroLetters.forEach(function (l) { l.style.setProperty('--w', W_MAX); });
    nameEl.style.fontSize = '';
    var current = parseFloat(getComputedStyle(nameEl).fontSize);
    var total = heroLetters.reduce(function (s, l) { return s + l.getBoundingClientRect().width; }, 0);
    var available = nameEl.clientWidth * 0.965;
    nameEl.style.fontSize = (current * available / total) + 'px';
    heroLetters.forEach(function (l, i) { l.style.setProperty('--w', saved[i] || ''); });
  }
  window.addEventListener('resize', debounce(fitName, 150));
  mobile.addEventListener && mobile.addEventListener('change', fitName);

  if (nameEl && !reduced) {
    var weights = heroLetters.map(function () { return 560; });
    var pointer = null;           // position du curseur, null = dérive lente
    var heroVisible = true;
    var start = performance.now();

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY };
    }, { passive: true });
    document.addEventListener('pointerleave', function () { pointer = null; });

    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      if (heroVisible) requestAnimationFrame(tick);
    }).observe(nameEl);

    function tick(now) {
      if (!heroVisible) return;
      var vertical = mobile.matches;
      var rects = heroLetters.map(function (l) { return l.getBoundingClientRect(); });
      var first = rects[0], last = rects[rects.length - 1];
      var span = vertical ? Math.abs(first.bottom - last.top) : last.right - first.left;
      var focus;
      if (pointer && !vertical) {
        focus = pointer.x;
      } else {
        // dérive extrêmement lente : un aller-retour toutes les 28 s
        var t = (now - start) / 1000;
        var p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 28);
        focus = vertical ? first.bottom - p * span : first.left + p * span;
      }
      heroLetters.forEach(function (l, i) {
        var r = rects[i];
        var c = vertical ? r.top + r.height / 2 : r.left + r.width / 2;
        var d = (c - focus) / (span * 0.28);
        var target = W_MIN + (W_MAX - W_MIN) * Math.exp(-d * d);
        weights[i] += (target - weights[i]) * 0.045;
        l.style.setProperty('--w', weights[i].toFixed(1));
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------------------------- 3. Section courante : en-tête, index, thème */
  var sections = $$('[data-label]');
  var indexLinks = $$('.index a');
  var nowNum = $$('[data-now-num]'), nowLabel = $$('[data-now-label]');
  var headerNow = $('.header-now');
  var currentId = null;

  function onScroll() {
    root.toggleAttribute('data-scrolled', window.scrollY > 40);
    var hdr = $('.site-header');
    var headerLine = hdr ? hdr.getBoundingClientRect().top + hdr.offsetHeight / 2 : 40;
    var middle = window.innerHeight * 0.5;
    var active = null, ui = 'calque';
    sections.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= middle && r.bottom > middle) active = s;
    });
    // le thème de l'interface suit la zone qui passe sous l'en-tête
    $$('[data-theme="encre"]').forEach(function (z) {
      var r = z.getBoundingClientRect();
      if (r.top <= headerLine && r.bottom > headerLine) ui = 'encre';
    });
    if (root.getAttribute('data-ui') !== ui) root.setAttribute('data-ui', ui);

    if (active && active.id !== currentId) {
      currentId = active.id;
      nowNum.forEach(function (n) { n.textContent = active.dataset.num || ''; });
      nowLabel.forEach(function (n) { n.textContent = active.dataset.label; });
      if (headerNow && !reduced) {
        headerNow.classList.remove('is-changing'); void headerNow.offsetWidth; headerNow.classList.add('is-changing');
      }
      indexLinks.forEach(function (a) {
        a.setAttribute('aria-current', a.getAttribute('href') === '#' + active.id ? 'true' : 'false');
      });
    }
  }
  var scrollQueued = false;
  window.addEventListener('scroll', function () {
    if (scrollQueued) return; scrollQueued = true;
    requestAnimationFrame(function () { scrollQueued = false; onScroll(); parallax(); });
  }, { passive: true });
  onScroll();

  /* ------------------------------------------------- 4. Index plein écran */
  var menuBtn = $('.menu-btn'), index = $('#index');
  function setMenu(open) {
    if (!menuBtn || !index) return;
    index.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.textContent = open ? 'Fermer' : 'Index';
    if (open) { var a = $('a', index); a && a.focus(); } else { menuBtn.focus({ preventScroll: true }); }
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!index.classList.contains('is-open')); });
    indexLinks.forEach(function (a) { a.addEventListener('click', function () { if (index.classList.contains('is-open')) setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && index.classList.contains('is-open')) setMenu(false); });
  }

  /* ---------------------------------------- 5. Tally : la quantité dessinée */
  $$('.tally').forEach(function (t) {
    var n = parseInt(t.dataset.n, 10) || 0;
    var key = parseInt(t.dataset.key, 10) || 0;
    if (t.dataset.cols) t.style.setProperty('--tally-cols', t.dataset.cols);
    var frag = document.createDocumentFragment();
    for (var i = 1; i <= n; i++) {
      var s = document.createElement('span');
      s.style.setProperty('--i', i);
      if (i === key) s.className = 'is-key';
      frag.appendChild(s);
    }
    t.appendChild(frag);
    t.setAttribute('data-reveal', '');
  });

  /* ------------------------------------------------- 6. Révélations au scroll */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
    });
  }, { threshold: 0.25 });
  $$('[data-reveal]').forEach(function (el) {
    if (reduced) el.classList.add('is-in'); else revealIO.observe(el);
  });

  /* ------------------------------------- 7. Missions : figure collante liée */
  var figs = $$('.narrative-figs .fig');
  if (figs.length) {
    var missionIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var k = e.target.dataset.figTarget;
        figs.forEach(function (f) {
          var on = f.dataset.fig === k;
          f.classList.toggle('is-active', on);
          if (on) $$('[data-reveal]', f).forEach(function (r) { r.classList.add('is-in'); });
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('.mission').forEach(function (m) { missionIO.observe(m); });
  }

  /* ------------------------------------- 8. Études de cas : étape courante */
  var stepLinks = $$('.case-steps a');
  if (stepLinks.length) {
    var stepIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        stepLinks.forEach(function (a) {
          a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id ? 'true' : 'false');
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    $$('.step').forEach(function (s) { stepIO.observe(s); });
  }

  /* --------------------------------------------- 9. Parallaxe très subtile */
  var parallaxEls = reduced ? [] : $$('[data-parallax] img');
  function parallax() {
    var vh = window.innerHeight;
    parallaxEls.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var offset = (r.top + r.height / 2 - vh / 2) * -0.045;
      img.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    });
  }
  parallax();

  /* --------------------------------------------- 10. Curseur de dessinateur */
  var cursor = $('.cursor');
  if (cursor && finePointer && !reduced) {
    root.classList.add('has-cursor');
    window.addEventListener('pointermove', function (e) {
      cursor.style.setProperty('--x', e.clientX + 'px');
      cursor.style.setProperty('--y', e.clientY + 'px');
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      cursor.classList.toggle('is-link', !!e.target.closest('a, button, [role="button"]'));
    });
    document.addEventListener('pointerleave', function () {
      cursor.style.setProperty('--x', '-100px'); cursor.style.setProperty('--y', '-100px');
    });
  }

  /* -------------------------------------------------- 11. Copier l'adresse */
  $$('[data-copy]').forEach(function (btn) {
    var label = btn.textContent;
    var status = $('.copy-status');
    btn.addEventListener('click', function () {
      var text = btn.dataset.copy;
      var done = function () {
        btn.textContent = 'Adresse copiée';
        if (status) status.textContent = text + ' est dans le presse-papiers.';
        setTimeout(function () { btn.textContent = label; if (status) status.textContent = ''; }, 2600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { window.location.href = 'mailto:' + text; });
      else window.location.href = 'mailto:' + text;
    });
  });

  /* ------------------------------------- 12. Galeries : photos manquantes */
  // En local, un cadre indique quelle photo ajouter. En ligne, la figure disparaît.
  var local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  $$('.gallery img').forEach(function (img) {
    function missing() {
      var fig = img.closest('figure'), gallery = img.closest('.gallery');
      if (local) {
        var ph = document.createElement('div');
        ph.className = 'ph';
        ph.textContent = 'Photo à ajouter : ' + img.getAttribute('src').replace(/^(\.\.\/)+/, '');
        img.replaceWith(ph);
      } else {
        fig && fig.remove();
        if (gallery && !$('figure', gallery)) gallery.remove();
      }
    }
    if (img.complete && img.naturalWidth === 0) missing();
    else img.addEventListener('error', missing, { once: true });
  });

  /* ------------------------------------------------------------ 13. Divers */
  $$('[data-year]').forEach(function (y) { y.textContent = new Date().getFullYear(); });

  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
})();
