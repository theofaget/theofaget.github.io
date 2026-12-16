/* ==========================================================================
   MAIN.JS — interactions du portfolio, sans framework.
   Chaque bloc ne s'active que si son élément existe sur la page.
   1 Réglages  2 Mur de projets  3 Nom réactif  4 Savoir-faire  5 Logiciels
   6 Compte rendu PDF et maquette 3D  7 Apparitions  8 Horloge et progression
   9 Curseur en croix  10 Boucle d'animation  11 Défilement fluide
   ========================================================================== */
(() => {
  "use strict";

  /* 1. Réglages ------------------------------------------------------------ */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  let mx = innerWidth / 2, my = innerHeight / 2;
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  /* 2. Mur de projets : réduit et incurvé à l'arrivée, à plat ensuite ------ */
  const stage = $(".stage"), wall = $(".wall");
  const rows = wall ? [...wall.children] : [], tiles = wall ? $$(".p", wall) : [];
  function wallFrame() {
    if (!wall || innerWidth <= 760) return;
    const r = stage.getBoundingClientRect(), H = innerHeight, W = innerWidth;
    const p = reduce ? 1 : ease(clamp((H - r.top) / (H * 0.9), 0, 1)), c = 1 - p;
    wall.style.transform = `scale(${0.82 + 0.18 * p})`;
    rows[0].style.transform = `translate3d(${c * -5 - 4}vw,0,0)`;
    if (rows[1]) rows[1].style.transform = `translate3d(${c * 5 + 6}vw,0,0)`;   // lignes décalées
    tiles.forEach(t => {
      const b = t.getBoundingClientRect();
      const u = clamp((b.left + b.width / 2 - W / 2) / (W / 2), -1.3, 1.3);
      t.style.transform = `translate3d(0,0,${-u * u * 260 * c}px) rotateY(${-u * 30 * c}deg)`;
    });
  }

  /* 3. Nom : les lettres s'élargissent à l'approche de la souris ---------- */
  const hero = $(".hero");
  const letters = $$(".hero h1 .l").map(el => ({ el, f: 0 }));
  let inHero = false;
  if (hero) {
    hero.addEventListener("pointerenter", () => inHero = true);
    hero.addEventListener("pointerleave", () => inHero = false);
  }
  function nameFrame() {
    if (!letters.length || !fine || reduce) return;
    letters.forEach(L => {
      let t = 0;
      if (inHero) {
        const b = L.el.getBoundingClientRect();
        const dx = mx - (b.left + b.width / 2), dy = my - (b.top + b.height / 2);
        const R = Math.max(160, b.height * 1.25);
        t = Math.exp(-(dx * dx + dy * dy) / (R * R));
      }
      L.f += (t - L.f) * 0.12;
      if (L.f > 0.001 || t > 0) {
        L.el.style.fontVariationSettings = `"wdth" ${(112 + 13 * L.f).toFixed(1)}, "wght" ${(680 + 220 * L.f).toFixed(0)}`;
        L.el.style.transform = `scaleY(${(1 + 0.2 * L.f).toFixed(3)})`;
      }
    });
  }

  /* 4. Savoir-faire : la ligne au centre de l'écran s'allume --------------- */
  const io2 = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("on", e.isIntersecting)), { rootMargin: "-46% 0px -46% 0px" });
  $$(".rows > *").forEach(el => io2.observe(el));

  /* 5. Logiciels : index typographique ------------------------------------ */
  const idx = $("#idx");
  if (idx) {
    const tls = $$(".tl", idx), cbs = $$("#cats button"), ru = $("#ru"), rw = $("#rw");
    const hint = fine ? "Survolez un logiciel" : "Touchez un logiciel";
    ru.textContent = hint;
    let cat = "all";
    const setCat = c => {
      cat = c;
      cbs.forEach(b => b.classList.toggle("on", b.dataset.c === c));
      tls.forEach(t => t.classList.toggle("lit", c !== "all" && t.dataset.c === c));
    };
    cbs.forEach(b => b.addEventListener("click", () => setCat(b.dataset.c)));
    const show = t => {
      ru.textContent = t.firstChild.textContent + " — " + t.dataset.u;
      rw.textContent = t.dataset.w;
      idx.classList.add("hl");
      tls.forEach(x => x.classList.toggle("on", x === t));
    };
    const clear = () => { idx.classList.remove("hl"); tls.forEach(x => x.classList.remove("on")); ru.textContent = hint; rw.textContent = ""; };
    tls.forEach(t => ["pointerenter", "focus", "click"].forEach(ev => t.addEventListener(ev, () => show(t))));
    idx.addEventListener("pointerleave", clear);
    // au premier passage, les noms s'allument un par un
    const io3 = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io3.disconnect();
      tls.forEach((t, i) => setTimeout(() => {
        t.classList.add("lit");
        setTimeout(() => { if (cat === "all") t.classList.remove("lit"); }, 700);
      }, reduce ? 0 : i * 70));
    }), { threshold: .4 });
    io3.observe(idx);
  }

  /* 6. Compte rendu PDF et maquette 3D : affichés seulement si le fichier existe */
  $$("[data-file]").forEach(async box => {
    const url = box.dataset.file;
    try {
      const res = await fetch(url, { method: "HEAD" });
      if (!res.ok) return;
    } catch { return; }
    box.classList.add("ready");
    if (box.classList.contains("doc")) {
      $("iframe", box).src = url;
      $("a", box).href = url;
    } else if (box.classList.contains("model")) {
      const s = document.createElement("script");
      s.type = "module";
      s.src = "https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
      document.head.appendChild(s);
      $("model-viewer", box).setAttribute("src", url);
      const fallback = $(".model-fallback");
      if (fallback) fallback.hidden = true;
    }
  });

  /* 7. Apparitions -------------------------------------------------------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$(".rv, .bar").forEach(el => io.observe(el));

  /* 8. Horloge et progression --------------------------------------------- */
  const clock = $("#clock"), prog = $("#prog");
  if (clock) {
    const tick = () => clock.textContent = "46°09′N 1°09′W — La Rochelle " +
      new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
    tick(); setInterval(tick, 15000);
  }

  /* 9. Curseur en croix : coordonnées en pixels, comme une cote ------------ */
  const xh = $("#xh");
  const xH = xh && $(".h", xh), xV = xh && $(".v", xh), xC = xh && $(".c", xh), xT = xh && $(".t", xh);
  let cx = mx, cy = my, label = "";
  document.addEventListener("pointerover", e => { label = e.target.closest("[data-cursor]")?.dataset.cursor || ""; });
  function cursorFrame() {
    if (!xh || !fine) return;
    cx += (mx - cx) * .25; cy += (my - cy) * .25;
    xH.style.transform = `translate3d(0,${cy}px,0)`;
    xV.style.transform = `translate3d(${cx}px,0,0)`;
    xC.style.left = xT.style.left = cx + "px";
    xC.style.top = xT.style.top = cy + "px";
    xT.textContent = label || `X ${String(Math.round(cx)).padStart(4, "0")}  Y ${String(Math.round(cy + scrollY)).padStart(5, "0")}`;
  }

  /* 10. Boucle d'animation ------------------------------------------------ */
  function loop() {
    wallFrame(); nameFrame(); cursorFrame();
    if (prog) prog.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* 11. Défilement fluide -------------------------------------------------- */
  if (!reduce && window.Lenis) {
    const lenis = new Lenis({ lerp: .085 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
      const id = a.getAttribute("href");
      if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id); }
    }));
  }
})();
