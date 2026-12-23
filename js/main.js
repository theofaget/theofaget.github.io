/* =====================================================================
   PORTFOLIO THÉO FAGET — interactions
   GSAP, ScrollTrigger et Lenis arrivent par CDN : s'ils manquent, tout
   reste lisible et le défilement redevient celui du navigateur.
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
  var heroLetters = $$('.hero-name .l');
  heroLetters.forEach(function (el, i) { el.style.setProperty('--i', i); });

  // Titre de page projet : découpé en lettres, comme FAGET. Le texte reste lu d'un bloc.
  var caseTitle = $('.case-title');
  var caseLetters = [];
  if (caseTitle) {
    var words = caseTitle.textContent.trim().split(/\s+/);
    caseTitle.setAttribute('aria-label', words.join(' '));
    caseTitle.textContent = '';
    words.forEach(function (word, w) {
      if (w) {
        var sp = document.createElement('span');
        sp.className = 'sp'; sp.setAttribute('aria-hidden', 'true');
        caseTitle.appendChild(sp);
      }
      var wrap = document.createElement('span');
      wrap.className = 'w'; wrap.setAttribute('aria-hidden', 'true');
      word.split('').forEach(function (ch) {
        var l = document.createElement('span');
        l.className = 'l'; l.textContent = ch;
        l.style.setProperty('--i', caseLetters.length);
        caseLetters.push(l);
        wrap.appendChild(l);
      });
      caseTitle.appendChild(wrap);
    });
  }

  function fitAll() { fitName(); fitCaseTitle(); }

  function ready() {
    fitAll();
    requestAnimationFrame(function () { root.classList.add('is-ready'); });
  }
  if (reduced) {
    root.classList.add('is-ready');
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll); else fitAll();
  }
  else if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1200); })]).then(ready);
  } else { ready(); }

  /* ------------------------------ 2. THÉO / FAGET : ajustement + lentille */
  var nameEl = $('.hero-name');
  var W_MIN = 260, W_MAX = 880;

  // Le mot le plus long prend la largeur de sa colonne (jusqu'au portrait), même à graisse maximale.
  // Les deux lignes restent dans la place laissée entre la phrase d'accroche et le cartouche.
  function fitName() {
    if (!nameEl) return;
    var saved = heroLetters.map(function (l) { return l.style.getPropertyValue('--w'); });
    heroLetters.forEach(function (l) { l.style.setProperty('--w', W_MAX); });
    nameEl.style.fontSize = '100px';
    var widest = 0;
    $$('.hero-word', nameEl).forEach(function (w) { widest = Math.max(widest, w.getBoundingClientRect().width); });
    var size = 100 * nameEl.clientWidth * 0.985 / widest;
    var cap;
    if (mobile.matches) {
      cap = window.innerHeight * 0.14;
    } else {
      var hero = nameEl.parentNode, intro = $('.hero-intro', hero), cart = $('.cartouche--hero', hero);
      var top = intro.getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
      var free = window.innerHeight - top - cart.getBoundingClientRect().height - parseFloat(getComputedStyle(hero).paddingBottom);
      // 1.75 em : deux lignes de .74 em, l'écart de .07 em et l'accent du É au-dessus
      cap = (free - window.innerHeight * 0.05) / 1.75;
    }
    nameEl.style.fontSize = Math.max(Math.min(size, cap), 48) + 'px';
    heroLetters.forEach(function (l, i) { l.style.setProperty('--w', saved[i] || ''); });
  }

  // Le titre de page projet prend la largeur de la planche, sans dépasser une hauteur raisonnable.
  function fitCaseTitle() {
    if (!caseTitle) return;
    var stacked = mobile.matches;
    var saved = caseLetters.map(function (l) { return l.style.getPropertyValue('--w'); });
    caseLetters.forEach(function (l) { if (stacked) l.style.removeProperty('--w'); else l.style.setProperty('--w', W_MAX); });
    caseTitle.style.fontSize = '100px';
    var width = 0;
    if (stacked) {
      $$('.w', caseTitle).forEach(function (w) { width = Math.max(width, w.getBoundingClientRect().width); });
    } else {
      $$('.l, .sp', caseTitle).forEach(function (el) { width += el.getBoundingClientRect().width; });
    }
    var size = 100 * caseTitle.clientWidth * 0.985 / width;
    var cap = window.innerHeight * (stacked ? 0.22 : 0.42);
    caseTitle.style.fontSize = Math.min(size, cap) + 'px';
    caseTitle.classList.toggle('is-capped', size > cap);
    if (!stacked) caseLetters.forEach(function (l, i) { l.style.setProperty('--w', saved[i] || ''); });
  }

  window.addEventListener('resize', debounce(fitAll, 150));
  mobile.addEventListener && mobile.addEventListener('change', fitAll);

  if (nameEl && !reduced) lens(nameEl, heroLetters, 560, true);
  if (caseTitle && !reduced) lens(caseTitle, caseLetters, 620, false);

  // Lentille : les lettres s'épaississent sous le curseur, ou dérivent très lentement.
  // driftOnMobile : au téléphone, la dérive continue (le nom) ; sinon la graisse reste fixe (titre de page projet).
  function lens(el, letters, base, driftOnMobile) {
    var weights = letters.map(function () { return base; });
    var pointer = null;           // position du curseur, null = dérive lente
    var visible = true, running = false;
    var start = performance.now();

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY };
    }, { passive: true });
    document.addEventListener('pointerleave', function () { pointer = null; });

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !running) { running = true; requestAnimationFrame(tick); }
    }).observe(el);

    function tick(now) {
      if (!visible) { running = false; return; }
      if (mobile.matches && !driftOnMobile) {
        // titre sur deux lignes : la graisse reste fixe
        letters.forEach(function (l) { l.style.removeProperty('--w'); });
        requestAnimationFrame(tick);
        return;
      }
      var rects = letters.map(function (l) { return l.getBoundingClientRect(); });
      // le nom tient sur deux lignes : on prend toute sa largeur, de la lettre la plus à gauche à la plus à droite
      var left = Math.min.apply(null, rects.map(function (r) { return r.left; }));
      var right = Math.max.apply(null, rects.map(function (r) { return r.right; }));
      var span = right - left;
      var focus;
      if (pointer) {
        focus = pointer.x;
      } else {
        // dérive extrêmement lente : un aller-retour toutes les 28 s
        var t = (now - start) / 1000;
        var p = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 28);
        focus = left + p * span;
      }
      letters.forEach(function (l, i) {
        var r = rects[i];
        var c = r.left + r.width / 2;
        var d = (c - focus) / (span * 0.28);
        var target = W_MIN + (W_MAX - W_MIN) * Math.exp(-d * d);
        weights[i] += (target - weights[i]) * 0.045;
        l.style.setProperty('--w', weights[i].toFixed(1));
      });
      requestAnimationFrame(tick);
    }
  }

  /* --------------------------------- 3. Section courante : navigation, thème */
  var sections = $$('[data-label]');
  var navLinks = $$('.header-links a[href^="#"]');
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
      navLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + active.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
  }
  var scrollQueued = false;
  window.addEventListener('scroll', function () {
    if (scrollQueued) return; scrollQueued = true;
    requestAnimationFrame(function () { scrollQueued = false; onScroll(); parallax(); scrub(); beams(); });
  }, { passive: true });
  onScroll();

  /* ---------------------------------------- 4. Tally : la quantité dessinée */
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

  /* ------------------------------------------------- 5. Révélations au scroll */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
    });
  }, { threshold: 0.25 });
  $$('.planche-num').forEach(function (el) { el.setAttribute('data-reveal', ''); });
  $$('[data-reveal]').forEach(function (el) {
    if (reduced) el.classList.add('is-in'); else revealIO.observe(el);
  });

  /* --------------------------------------------- 6. Parallaxe très subtile */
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

  /* ---------------------------------------------- 7. Curseur de dessinateur */
  var cursor = $('.cursor');
  if (cursor && finePointer && !reduced) {
    root.classList.add('has-cursor');
    cursor.innerHTML = '<span class="cursor-x"></span><span class="cursor-y"></span><span class="cursor-xy"></span>';
    var cursorXY = $('.cursor-xy', cursor);
    var pad = function (n) { return ('0000' + Math.round(n)).slice(-4); };
    window.addEventListener('pointermove', function (e) {
      cursor.style.setProperty('--x', e.clientX + 'px');
      cursor.style.setProperty('--y', e.clientY + 'px');
      cursorXY.textContent = 'X ' + pad(e.pageX) + '  Y ' + pad(e.pageY);
      // les coordonnées passent de l'autre côté près des bords de la fenêtre
      cursorXY.style.left = e.clientX > window.innerWidth - 150 ? '-118px' : '';
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      cursor.classList.toggle('is-link', !!e.target.closest('a, button, summary, [role="button"]'));
    });
    document.addEventListener('pointerleave', function () {
      cursor.style.setProperty('--x', '-100px'); cursor.style.setProperty('--y', '-100px');
    });
  }

  /* -------------------------------------------------- 7b. FR | EN : l'autre langue s'ouvre au même endroit */
  var syncLang = function () {
    $$('.lang a').forEach(function (a) { a.href = a.href.split('#')[0] + location.hash; });
  };
  syncLang();
  window.addEventListener('hashchange', syncLang);

  /* -------------------------------------------------- 8. Copier l'adresse */
  var EN = document.documentElement.lang === 'en';
  $$('[data-copy]').forEach(function (btn) {
    var label = btn.textContent;
    var status = $('.copy-status');
    btn.addEventListener('click', function () {
      var text = btn.dataset.copy;
      var done = function () {
        btn.textContent = EN ? 'Address copied' : 'Adresse copiée';
        if (status) status.textContent = text + (EN ? ' is on the clipboard.' : ' est dans le presse-papiers.');
        setTimeout(function () { btn.textContent = label; if (status) status.textContent = ''; }, 2600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { window.location.href = 'mailto:' + text; });
      else window.location.href = 'mailto:' + text;
    });
  });

  /* ------------------------------------- 9. Texte : les mots montent */
  if (!reduced) {
    $$('.case-lead, .brief-lines dd, .planche-title, .contact-lead, .hero-statement, .action-text h3, .section-title').forEach(function (el) {
      if (el.children.length) return;
      var parts = el.textContent.split(/( +)/), n = 0;
      el.textContent = '';
      parts.forEach(function (part) {
        if (!part.trim()) { el.appendChild(document.createTextNode(part)); return; }
        var mask = document.createElement('span'), word = document.createElement('span');
        mask.className = 'wm'; word.className = 'wi'; word.textContent = part;
        word.style.setProperty('--i', n++);
        mask.appendChild(word); el.appendChild(mask);
      });
      el.classList.add('split');
      revealIO.observe(el);
    });
  }

  /* --------------------------------- 10. La phrase à retenir s'écrit au défilement */
  var scrubEl = reduced ? null : $('.takeaway p');
  var scrubWords = [];
  if (scrubEl) {
    var scrubParts = scrubEl.textContent.split(/( +)/);
    scrubEl.textContent = '';
    scrubParts.forEach(function (part) {
      if (!part.trim()) { scrubEl.appendChild(document.createTextNode(part)); return; }
      var w = document.createElement('span');
      w.className = 'sw'; w.textContent = part;
      scrubWords.push(w); scrubEl.appendChild(w);
    });
  }
  function scrub() {
    if (!scrubEl) return;
    var vh = window.innerHeight;
    var p = (vh * 0.92 - scrubEl.getBoundingClientRect().top) / (vh * 0.5);
    scrubWords.forEach(function (w, i) { w.style.opacity = (i + 1) / scrubWords.length <= p ? 1 : ''; });
  }
  scrub();

  /* ---------------------------------------------- 11. Chiffres qui se comptent */
  $$('[data-count]').forEach(function (el) {
    if (reduced) return;
    var end = parseInt(el.dataset.count, 10);
    new IntersectionObserver(function (entries, io) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      var start = performance.now();
      (function step(now) {
        var t = Math.min((now - start) / 1400, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - t, 4)));
        if (t < 1) requestAnimationFrame(step);
      })(start);
    }, { threshold: 0.4 }).observe(el);
  });

  /* ------------------------------------------------- 12. Action en cours de lecture */
  var actions = $$('.action');
  if (actions.length) {
    var actionIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('is-active'); });
    }, { rootMargin: '-25% 0px -25% 0px' });
    actions.forEach(function (a) { actionIO.observe(a); });
  }

  /* ------------------------------------------------ 13. Gantt : aujourd'hui
     Chaque frise donne sa première année et sa durée (data-from, data-years) ; par défaut 2022, 6 ans. */
  $$('.gantt--annees').forEach(function (gantt) {
    var ganttScale = $('.gantt-scale ol', gantt);
    if (!ganttScale) return;
    var from = parseInt(gantt.dataset.from || 2022, 10), years = parseInt(gantt.dataset.years || 6, 10);
    var today = new Date();
    var yearAt = today.getFullYear() - from + (today - new Date(today.getFullYear(), 0, 1)) / 31536e6;
    if (yearAt >= 0 && yearAt <= years) {
      var nowPos = (yearAt / years * 100).toFixed(2) + '%';
      var nowLabel = document.createElement('li');
      nowLabel.className = 'g-now-label'; nowLabel.textContent = EN ? 'Today' : "Aujourd'hui";
      nowLabel.style.setProperty('--now', nowPos);
      ganttScale.appendChild(nowLabel);
      $$('.g-track', gantt).forEach(function (track) {
        var line = document.createElement('span');
        line.className = 'g-now'; line.setAttribute('aria-hidden', 'true');
        line.style.setProperty('--now', nowPos);
        track.appendChild(line);
      });
    }
  });

  /* ------------------------------------- 14. Faisceaux qui convergent sur la cible */
  var beamSets = $$('[data-beams]').map(function (svg) {
    var ns = 'http://www.w3.org/2000/svg', lines = [];
    var cx = parseFloat(svg.dataset.cx || 690), cy = parseFloat(svg.dataset.cy || 200);
    for (var i = 0; i < 44; i++) {
      var left = i % 2 === 0;
      var k = Math.floor(i / 2) / 21;
      var l = document.createElementNS(ns, 'line');
      l.setAttribute('x1', left ? -20 : 1020);
      l.setAttribute('y1', (k * 620 - 60).toFixed(1));
      l.setAttribute('x2', cx); l.setAttribute('y2', cy);
      l.setAttribute('pathLength', '1');
      svg.appendChild(l); lines.push(l);
    }
    var core = document.createElementNS(ns, 'rect');
    core.setAttribute('x', cx - 5); core.setAttribute('y', cy - 5);
    core.setAttribute('width', 10); core.setAttribute('height', 10);
    core.setAttribute('class', 'beam-target');
    svg.appendChild(core);
    return { svg: svg, lines: lines };
  });
  function beams() {
    var vh = window.innerHeight;
    beamSets.forEach(function (set) {
      var r = set.svg.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = reduced ? 1 : Math.max(0, Math.min(1, (vh * 0.95 - r.top) / (vh * 0.62)));
      set.lines.forEach(function (l, i) {
        var q = Math.max(0, Math.min(1, p * 1.25 - (i % 7) * 0.035));
        l.style.strokeDashoffset = (1 - q).toFixed(3);
      });
      set.svg.classList.toggle('is-hit', p >= 0.98);
    });
  }
  beams();

  /* -------------------------------------------------- 15. Boutons magnétiques */
  if (finePointer && !reduced) {
    $$('.btn').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* ----------------------------------------- 16. Répartition : survol d'un poste */
  $$('.breakdown').forEach(function (fig) {
    var parts = $$('[data-part]', fig);
    parts.forEach(function (part) {
      part.addEventListener('pointerenter', function () {
        fig.classList.add('is-hover');
        parts.forEach(function (o) { o.classList.toggle('is-on', o.dataset.part === part.dataset.part); });
      });
      part.addEventListener('pointerleave', function () {
        fig.classList.remove('is-hover');
        parts.forEach(function (o) { o.classList.remove('is-on'); });
      });
    });
  });

  /* ---------------------------------------- 17. Rideau entre deux pages */
  if (!reduced) {
    var curtain = document.createElement('div');
    curtain.className = 'curtain'; curtain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(curtain);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(mailto|tel):/.test(href) || a.target === '_blank' || a.hasAttribute('download')) return;
      if (a.host !== location.host || a.pathname === location.pathname) return;
      e.preventDefault();
      var title = $('strong, .pj-title', a);
      curtain.textContent = title ? title.textContent : '';
      curtain.classList.add('is-on');
      setTimeout(function () { location.href = a.href; }, 480);
    });
    // retour arrière : la page revient du cache avec son rideau encore fermé
    window.addEventListener('pageshow', function (e) { if (e.persisted) curtain.classList.remove('is-on'); });
  }

  /* ------------------------------------------------- 18. Défilement avec Lenis */
  var lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11 });
    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })(performance.now());
    }
    // Les ancres de la page passent par Lenis, sous l'en-tête fixe
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]:not(.skip)');
      if (!a || a.getAttribute('href').length < 2) return;
      var target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      var header = $('.site-header');
      lenis.scrollTo(target, { offset: header ? -header.offsetHeight : 0 });
      history.pushState(null, '', a.getAttribute('href'));
    });
  }

  /* --------------------------------------------- 19. La roue des logiciels
     La souris fait tourner la roue, sans clic. Au doigt : on la fait glisser.
     Clic ou Tab sur un logo : il vient se placer sous le repère jaune.
     Sans script, les logos restent une simple liste. */
  var wheel = $('[data-wheel]');
  if (wheel) {
    var wheelItems = $$('.wheel-item', wheel);
    var wheelName = $('[data-wheel-name]', wheel), wheelUse = $('[data-wheel-use]', wheel);
    var step = 360 / wheelItems.length;
    var lastMove = 0, angle = 0, spin = 0, aim = null, hovered = null, overWheel = false, lastPointer = null, wheelVisible = false, wheelLoop = false, activeItem = null;
    wheel.classList.add('wheel--on');

    var setActive = function (item) {
      if (item === activeItem) return;
      if (activeItem) activeItem.classList.remove('is-active');
      activeItem = item; item.classList.add('is-active');
      wheelName.textContent = item.dataset.name;
      wheelUse.textContent = item.dataset.use;
    };
    var placeWheel = function () {
      var size = wheel.clientWidth, tile = wheelItems[0].offsetWidth;
      var radius = size / 2 - tile * .72, nearest = wheelItems[0], best = 999;
      wheelItems.forEach(function (item, i) {
        var a = (angle + i * step) % 360; if (a < 0) a += 360;
        var rad = (a - 90) * Math.PI / 180;
        item.style.transform = 'translate(-50%,-50%) translate(' + (Math.cos(rad) * radius).toFixed(1) + 'px,' + (Math.sin(rad) * radius).toFixed(1) + 'px)';
        var off = Math.min(a, 360 - a);
        if (off < best) { best = off; nearest = item; }
      });
      wheel.style.setProperty('--a', angle.toFixed(2) + 'deg');
      setActive(hovered || nearest);
    };
    var pointerAngle = function (e) {
      var r = wheel.getBoundingClientRect();
      var dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      return { a: Math.atan2(dy, dx) * 180 / Math.PI, d: Math.hypot(dx, dy) };
    };
    var bringToTop = function (item) {
      var i = wheelItems.indexOf(item);
      var target = -i * step, delta = ((target - angle) % 360 + 540) % 360 - 180;
      aim = angle + delta; spin = 0;
      if (reduced) { angle = aim; aim = null; placeWheel(); }
    };
    wheel.addEventListener('pointermove', function (e) {
      var p = pointerAngle(e);
      if (e.pointerType === 'mouse' || e.buttons) {
        if (lastPointer !== null && p.d > 30) {
          // La roue suit la main au degré près ; l'inertie ne prend le relais qu'à l'arrêt
          var d = Math.max(-25, Math.min(25, ((p.a - lastPointer) + 540) % 360 - 180));
          angle += d; spin = spin * .7 + d * .3; aim = null; lastMove = performance.now();
          if (reduced) { spin = 0; placeWheel(); }
        }
        lastPointer = p.a;
      }
    });
    wheel.addEventListener('pointerenter', function () { overWheel = true; });
    wheel.addEventListener('pointerleave', function () { overWheel = false; lastPointer = null; hovered = null; });
    wheel.addEventListener('pointerup', function () { lastPointer = null; });
    wheel.addEventListener('pointercancel', function () { lastPointer = null; });
    wheelItems.forEach(function (item) {
      item.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hovered = item; if (reduced) placeWheel(); });
      item.addEventListener('pointerleave', function () { hovered = null; if (reduced) placeWheel(); });
      item.addEventListener('click', function () { bringToTop(item); });
      item.addEventListener('focus', function () { if (item.matches(':focus-visible')) bringToTop(item); });
    });

    var runWheel = function () {
      if (!wheelVisible) { wheelLoop = false; return; }
      if (aim !== null) {
        angle += (aim - angle) * .12;
        if (Math.abs(aim - angle) < .05) { angle = aim; aim = null; }
      } else if (performance.now() - lastMove < 60) {
        // la main bouge encore : rien à ajouter
      } else if (hovered) {
        spin = 0;                             // un logo sous le curseur reste sous le curseur
      } else if (Math.abs(spin) > .02) {
        spin = Math.max(-3, Math.min(3, spin));
        angle += spin; spin *= .92;
      } else if (!overWheel && !reduced) {
        angle += .05;                         // au repos, elle tourne très lentement
      }
      placeWheel();
      requestAnimationFrame(runWheel);
    };
    new IntersectionObserver(function (entries) {
      wheelVisible = entries[0].isIntersecting && !reduced;
      if (wheelVisible && !wheelLoop) { wheelLoop = true; requestAnimationFrame(runWheel); }
    }).observe(wheel);
    placeWheel();
    window.addEventListener('resize', debounce(placeWheel, 150));
  }

  /* ------------------------------------- 20. Bandeaux de captures, en sens contraire */
  var shots = $('.shots');
  if (shots && !reduced && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    shots.classList.add('shots--on');
    $$('.shots-row', shots).forEach(function (row, i) {
      var travel = function () { return -Math.max(0, row.scrollWidth - shots.clientWidth); };
      window.gsap.fromTo(row, { x: i % 2 ? travel : 0 }, {
        x: i % 2 ? 0 : travel, ease: 'none',
        scrollTrigger: { trigger: shots, start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true }
      });
    });
  }

  /* ------------------------------------------------------------ 21. Divers */
  $$('[data-year]').forEach(function (y) { y.textContent = new Date().getFullYear(); });

  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
})();
