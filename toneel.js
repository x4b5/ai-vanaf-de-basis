/* Het toneel: één tekenvel met een vaste groep deeltjes dat door de hele site meereist.
   Elke scène (scenes.js) geeft de deeltjes een andere plek. Ga je naar een ander hoofdstuk, dan verbouwen
   dezelfde deeltjes zich tot het volgende idee. Op de startpagina stuurt het scrollen de verbouwing aan.

   Een plek voor het toneel is een element met data-toneel="scène". Daarbinnen wijst een leeg vak
   (.toneel-vak) aan waar getekend wordt. Scènes rekenen in een vierkant van 100 bij 100. */
(function () {
  'use strict';
  const N = 360, TAU = Math.PI * 2, DUUR = 1700;
  const SCENES = {}, klaar = {};
  const klem = (x, a, b) => Math.min(b, Math.max(a, x));
  const zacht = x => { x = klem(x, 0, 1); return x * x * (3 - 2 * x); };
  const uit = x => 1 - Math.pow(1 - klem(x, 0, 1), 4);
  const mix = (a, b, k) => a + (b - a) * k;
  function rng(z) { return () => { z = (z * 16807) % 2147483647; return (z - 1) / 2147483646; }; }

  /* ------- gereedschap voor de scènes ------- */
  // n punten gelijk verdeeld langs een gebroken lijn
  function langs(n, pad) {
    const l = [0];
    for (let i = 1; i < pad.length; i++) l.push(l[i - 1] + Math.hypot(pad[i][0] - pad[i - 1][0], pad[i][1] - pad[i - 1][1]));
    return Array.from({ length: n }, (_, k) => {
      const d = l[l.length - 1] * (n > 1 ? k / (n - 1) : 0);
      let i = 1; while (i < l.length - 1 && l[i] < d) i++;
      const f = (d - l[i - 1]) / ((l[i] - l[i - 1]) || 1);
      return [mix(pad[i - 1][0], pad[i][0], f), mix(pad[i - 1][1], pad[i][1], f)];
    });
  }
  // punt op een kwadratische bocht
  const bocht = (a, m, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * m[0] + u * u * b[0], v * v * a[1] + 2 * v * u * m[1] + u * u * b[1]]; };
  // gevulde schijf, als de pitten in een zonnebloem
  const schijf = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996, d = r * Math.sqrt((i + 0.5) / n); return [cx + d * Math.cos(a), cy + d * Math.sin(a)]; });
  const raster = (x0, y0, x1, y1, k, r) => { const p = []; for (let j = 0; j < r; j++) for (let i = 0; i < k; i++) p.push([k > 1 ? mix(x0, x1, i / (k - 1)) : (x0 + x1) / 2, r > 1 ? mix(y0, y1, j / (r - 1)) : (y0 + y1) / 2]); return p; };
  // punten binnen een letterteken
  function glief(t, n, maat) {
    const c = document.createElement('canvas'); c.width = c.height = 200;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = '700 ' + (maat || 190) + 'px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 100, 108);
    const d = g.getImageData(0, 0, 200, 200).data;
    for (let st = 3; st < 40; st += 0.25) {
      const p = [];
      for (let y = st / 2, r = 0; y < 200; y += st * 0.87, r++) for (let x = st / 2 + (r % 2) * st / 2; x < 200; x += st) if (d[((y | 0) * 200 + (x | 0)) * 4 + 3] > 128) p.push([x / 2, y / 2]);
      if (p.length <= n) return p;
    }
    return [];
  }
  const kit = { N, TAU, klem, zacht, uit, mix, rng, langs, bocht, schijf, raster, glief };

  /* een scène levert deeltjes { x, y, s: straal, c: kleurnummer, h: draaiing, o: dekking }.
     Wat er te weinig is, ligt onzichtbaar achter de andere en komt pas bij een volgende scène tevoorschijn. */
  function haal(id) {
    if (klaar[id]) return klaar[id];
    const s = (SCENES[id] || SCENES[Object.keys(SCENES)[0]])(kit, rng(11));
    const r = rng(5), p = s.p.slice(0, N).map(q => Object.assign({ s: 1.2, c: 0, h: 0, o: 1 }, q));
    const echt = p.length;
    while (p.length < N) p.push(Object.assign({}, p[Math.floor(r() * echt)], { o: 0, los: true }));
    // vaste, geschudde volgorde: zo vliegen de deeltjes bij een wisseling door elkaar
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
    // begin: vanaf welk moment de scène loopt als hij verschijnt; rust: het moment dat stilstaand het meest vertelt
    const begin = s.begin == null ? 3 : s.begin;
    return (klaar[id] = { p, mv: s.mv, lijn: s.lijn, knop: s.knop, v: s.knop && s.knop.v != null ? s.knop.v : 0, doel: null, begin, rust: s.rust == null ? begin : s.rust, nul: 0, beurt: -9, t: begin });
  }

  /* ------- het tekenvel ------- */
  const doek = document.createElement('canvas'), g = doek.getContext('2d');
  doek.className = 'toneel-doek'; doek.setAttribute('aria-hidden', 'true');
  const knop = document.createElement('button');
  knop.type = 'button'; knop.className = 'toneel-knop';
  const rustig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BEWAAR = 'vanaf-de-basis-beweging';
  let stil = false; try { stil = localStorage.getItem(BEWAAR) === 'uit'; } catch (e) { /* geen opslag */ }

  let view = null, plek = null, reis = null, stappen = [], B = 0, H = 0, dpr = 1, vak = { x: 0, y: 0, u: 1 };
  let kleur = [], tekst = '#000', grond = '#fff', letter = 'sans-serif';
  let t = 6, vorig = 0, raf = null, wissel = 1, van = null;
  const beeld = Array.from({ length: N }, () => ({ x: 0, y: 0, s: 0, c: 0, h: 0, o: 0 }));
  const vertraag = (() => { const r = rng(3); return Array.from({ length: N }, () => r() * 0.45); })();
  const muis = { x: 0, y: 0, k: 0, aan: false };

  function kleuren() {
    const s = getComputedStyle(plek || document.documentElement), v = n => s.getPropertyValue(n).trim();
    kleur = [v('--d0'), v('--d1'), v('--d2'), v('--d3')]; tekst = v('--on-band'); grond = v('--band'); letter = v('--body') || 'sans-serif';
  }
  function meet() {
    if (!plek) return;
    const r = plek.getBoundingClientRect(), v = plek.querySelector('.toneel-vak').getBoundingClientRect();
    if (!r.width) return;
    B = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(B * dpr), h = Math.round(H * dpr);
    if (doek.width !== w || doek.height !== h) { doek.width = w; doek.height = h; }
    const u = Math.min(v.width, v.height) / 100;
    vak = { u, x: v.left - r.left + (v.width - 100 * u) / 2, y: v.top - r.top + (v.height - 100 * u) / 2 };
  }

  /* elke scène heeft een eigen klok, die opnieuw begint als hij een tijdje niet te zien was */
  let beurt = 0;
  function klok(S) {
    if (beurt - S.beurt > 1) S.nul = t - S.begin;
    S.beurt = beurt; S.t = rustig() ? S.rust : t - S.nul;
    if (S.doel != null && plek.contains(regel) && S.knop.tijd) S.t = mix(S.knop.tijd[0], S.knop.tijd[1], S.v);
    return S;
  }
  const q = { x: 0, y: 0, s: 0, c: 0, h: 0, o: 0 }, q2 = { x: 0, y: 0, s: 0, c: 0, h: 0, o: 0 };
  function zet(doel, S, i) {
    const p = S.p[i];
    doel.x = p.x; doel.y = p.y; doel.s = p.s; doel.c = p.c; doel.h = p.h; doel.o = p.o;
    if (S.mv) S.mv(doel, p, S.t, S.v);
    if (p.los) doel.o = 0;
    doel.x = vak.x + doel.x * vak.u; doel.y = vak.y + doel.y * vak.u; doel.s *= vak.u;
  }
  function meng(a, b, k) {
    a.x = mix(a.x, b.x, k); a.y = mix(a.y, b.y, k); a.s = mix(a.s, b.s, k); a.h = mix(a.h, b.h, k); a.o = mix(a.o, b.o, k);
    if (k > 0.5) a.c = b.c;
  }
  const pen = {
    // tekst in een scène: nooit kleiner dan 12 punten op het scherm
    tekst(s, x, y, maat, o) {
      o = o || {};
      g.font = (o.dik || 600) + ' ' + Math.max(maat, 12 / vak.u) + 'px ' + letter;
      g.textAlign = o.lijn || 'center'; g.textBaseline = 'middle'; g.fillStyle = o.kleur == null ? tekst : kleur[o.kleur];
      g.fillText(s, x, y);
    },
    lijn(pad, dik, c, streep) {
      g.beginPath(); pad.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
      g.lineWidth = dik; g.strokeStyle = c == null ? tekst : kleur[c]; g.lineJoin = g.lineCap = 'round'; g.setLineDash(streep || []); g.stroke(); g.setLineDash([]);
    },
    g
  };
  function lijnen(S, o) {
    if (!S.lijn || o <= 0.01) return;
    g.save(); g.translate(vak.x, vak.y); g.scale(vak.u, vak.u); g.globalAlpha = o; S.lijn(pen, S.t, a => { g.globalAlpha = o * a; }, S.v); g.restore();
  }

  function scrollStand() {
    const boven = -reis.getBoundingClientRect().top;
    let i = 0; while (i < stappen.length - 1 && stappen[i + 1].offsetTop <= boven) i++;
    const f = i < stappen.length - 1 ? klem((boven - stappen[i].offsetTop) / stappen[i].offsetHeight, 0, 1) : 0;
    stappen.forEach((s, j) => {
      const o = j < i ? 0 : j === i ? 1 - zacht((f - 0.14) / 0.26) : j === i + 1 ? zacht((f - 0.55) / 0.25) : 0;
      s.style.setProperty('--zicht', o.toFixed(3));
    });
    return { a: stappen[i].dataset.scene, b: (stappen[i + 1] || stappen[i]).dataset.scene, k: rustig() ? (f > 0.5 ? 1 : 0) : klem((f - 0.15) / 0.7, 0, 1) };
  }

  /* ------- de schuif onder een scène -------
     knop: { l: opschrift, lees: tekst bij de stand }, met v (beginstand, 0 tot 1) of tijd: [van, tot] en per (duur van een ronde).
     Met tijd loopt de schuif uit zichzelf mee, als bij een filmpje, tot je hem vastpakt. */
  const regel = document.createElement('div'), schuif = document.createElement('input'), stand = document.createElement('output'), opschrift = document.createElement('label');
  regel.className = 'toneel-regel'; schuif.type = 'range'; schuif.min = 0; schuif.max = 1000; schuif.id = 'toneel-schuif'; opschrift.htmlFor = 'toneel-schuif'; stand.htmlFor = 'toneel-schuif';
  stand.setAttribute('aria-live', 'off');
  /* De opdracht: knop.proef = [vraag, patroon, uitleg]. Gelukt zodra de tekst bij de stand aan het patroon voldoet
     en je de schuif even laat staan; erlangs schuiven telt niet. */
  const proef = document.createElement('p'); let proefKlok = 0;
  proef.className = 'toneel-proef'; proef.setAttribute('role', 'status');
  regel.append(opschrift, schuif, stand, proef);
  function toonProef(S, af) {
    const [vraag, , uitleg] = S.knop.proef, kop = document.createElement('strong');
    kop.textContent = af ? 'Gelukt. ' : 'Opdracht: '; proef.classList.toggle('af', af);
    proef.replaceChildren(kop, af ? uitleg : vraag);
  }
  function kijkNa(S) {
    clearTimeout(proefKlok); const id = plek.dataset.toneel;
    if (window.TONEEL.proef(id)) return;
    proefKlok = setTimeout(() => {
      if (!plek || plek.dataset.toneel !== id || !S.knop.proef[1].test(stand.textContent)) return;
      window.TONEEL.proef(id, true); toonProef(S, true); feest(schuif, proef, 16);
    }, 450);
  }
  schuif.addEventListener('input', () => {
    const S = haal(plek.dataset.toneel); S.doel = schuif.value / 1000;
    if (!raf) S.v = S.doel;
    toonStand(S, S.doel); kijkNa(S); if (!raf) teken();
  });
  // pijltjes: stappen van 5%; bladeren door de hoofdstukken doen ze hier niet (core.js slaat invoervelden over)
  schuif.addEventListener('keydown', e => {
    const n = { ArrowRight: 50, ArrowUp: 50, ArrowLeft: -50, ArrowDown: -50 }[e.key];
    if (!n || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); schuif.value = +schuif.value + n; schuif.dispatchEvent(new Event('input'));
  });
  function toonStand(S, v) {
    const x = S.knop.lees(v, S.knop.tijd ? mix(S.knop.tijd[0], S.knop.tijd[1], v) : 0);
    if (stand.textContent !== x) { stand.textContent = x; schuif.setAttribute('aria-valuetext', x); }
    schuif.style.setProperty('--vol', (v * 100).toFixed(1) + '%');
  }
  function zetSchuif() {
    const S = plek.classList.contains('ch-head') && haal(plek.dataset.toneel);
    if (!S || !S.knop) { regel.remove(); return; }
    if (regel.parentNode !== plek) plek.insertBefore(regel, plek.querySelector('.toneel-vak').nextSibling);
    S.doel = null; if (S.knop.v != null) S.v = S.knop.v;
    opschrift.textContent = S.knop.l;
    const v = S.knop.tijd ? klem((S.rust - S.knop.tijd[0]) / (S.knop.tijd[1] - S.knop.tijd[0]), 0, 1) : S.v;
    schuif.value = v * 1000; toonStand(S, v);
    clearTimeout(proefKlok); toonProef(S, window.TONEEL.proef(plek.dataset.toneel));
  }
  function volgSchuif(S, dt) {
    if (!S.knop || regel.parentNode !== plek) return;
    if (S.doel != null) { S.v += (S.doel - S.v) * Math.min(1, dt * 14); return; }
    if (S.knop.tijd) { const [a, b] = S.knop.tijd, v = klem(((t - S.nul) % S.knop.per - a) / (b - a), 0, 1); S.v = v; schuif.value = v * 1000; toonStand(S, v); }
  }

  /* ------- afgerond: een handvol deeltjes vliegt naar je voortgang ------- */
  function feest(van, doelwit, n) {
    if (rustig() || stil) return;
    const vel = document.createElement('canvas'), k = vel.getContext('2d'), W = window.innerWidth, h = window.innerHeight, r = rng(Math.floor(performance.now()) + 1);
    vel.className = 'feest-doek'; vel.width = W * dpr; vel.height = h * dpr; vel.setAttribute('aria-hidden', 'true'); document.body.appendChild(vel);
    const a = van.getBoundingClientRect(), bar = (doelwit || document.querySelector('.voortgang-bar')).getBoundingClientRect();
    const naar = bar.width ? [bar.left + (doelwit ? 24 : bar.width / 2), bar.top + (doelwit ? 12 : 4)] : [W / 2, -30], s = getComputedStyle(document.documentElement);
    const kl = [s.getPropertyValue('--feest').trim(), s.getPropertyValue('--accent').trim()], grond = s.getPropertyValue('--page').trim(), inkt = s.getPropertyValue('--ink').trim();
    const stuk = Array.from({ length: n || 44 }, () => ({ x: a.left + a.width * r(), y: a.top + a.height * r(), hx: (r() - 0.5) * 320, hy: -90 - r() * 200, s: 6 + r() * 7, w: r() * 0.35, h: r() * 6, c: r() < 0.7 ? 0 : 1 }));
    let t0 = null;
    (function beeldje(nu) {
      if (t0 === null) t0 = nu; const T = (nu - t0) / 1500;
      k.setTransform(dpr, 0, 0, dpr, 0, 0); k.clearRect(0, 0, W, h);
      stuk.forEach(d => { const u = klem((T - d.w) / 0.65, 0, 1); if (u >= 1) return; const [x, y] = bocht([d.x, d.y], [d.x + d.hx, d.y + d.hy], naar, u * u * (3 - 2 * u)); window.DEELTJE.teken(k, { x, y, s: d.s * (1 - u * 0.6), h: d.h + u * 9 }, kl[d.c], grond, inkt); });
      if (T < 1.02) requestAnimationFrame(beeldje); else vel.remove();
    })(performance.now());
  }

  function teken() {
    if (!plek) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, B, H);
    const st = reis && plek.closest('.reis') ? scrollStand() : { a: plek.dataset.toneel, b: null, k: 0 };
    beurt++;
    const A = klok(haal(st.a)), Z = st.b && st.b !== st.a && st.k > 0 ? klok(haal(st.b)) : null;
    const zicht = zacht((wissel - 0.72) / 0.28);
    lijnen(A, zicht * (Z ? 1 - zacht(st.k * 3.5) : 1));
    if (Z) lijnen(Z, zicht * zacht((st.k - 0.72) * 3.6));
    for (let i = 0; i < N; i++) {
      zet(q, A, i);
      if (Z) { zet(q2, Z, i); meng(q, q2, zacht(st.k * 1.45 - vertraag[i])); }
      if (wissel < 1 && van) { const v = van[i]; q2.x = q.x; q2.y = q.y; q2.s = q.s; q2.c = q.c; q2.h = q.h; q2.o = q.o; q.x = v.x; q.y = v.y; q.s = v.s; q.c = v.c; q.h = v.h; q.o = v.o; meng(q, q2, zacht(wissel * 1.45 - vertraag[i])); }
      const b = beeld[i];
      b.x = q.x; b.y = q.y; b.s = q.s; b.c = q.c; b.h = q.h; b.o = q.o;
      if (q.o < 0.02 || q.s < 0.2) continue;
      if (muis.k > 0.01) window.DEELTJE.muis(q, muis, vak.u);
      g.globalAlpha = q.o;
      window.DEELTJE.teken(g, q, kleur[q.c], grond, tekst);
    }
    g.globalAlpha = 1;
  }

  /* ------- lopen en stilstaan ------- */
  const inBeeld = el => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 60 && r.top < window.innerHeight - 60; };
  function lus(nu) {
    raf = null;
    const dt = Math.min(0.05, (nu - vorig) / 1000 || 0.016); vorig = nu;
    if (!stil) t += dt;
    if (wissel < 1) wissel = Math.min(1, wissel + dt * 1000 / DUUR);
    if (plek) volgSchuif(haal(plek.dataset.toneel), dt);
    muis.k += ((muis.aan && !stil ? 1 : 0) - muis.k) * Math.min(1, dt * 7);
    teken();
    plan();
  }
  function plan() {
    const lopen = plek && !document.hidden && inBeeld(plek) && !rustig() && (!stil || wissel < 1);
    if (lopen && !raf) raf = requestAnimationFrame(lus);
  }
  function kies() {
    if (!view) return;
    const plekken = Array.from(view.querySelectorAll('[data-toneel]'));
    document.documentElement.classList.toggle('toneel-in-beeld', plekken.some(inBeeld));
    const doel = plekken.find(inBeeld) || (plekken.includes(plek) ? plek : plekken[0]);
    if (!doel) { plek = null; return; }
    if (doel !== plek) {
      const oud = H;
      van = plek ? beeld.map(b => Object.assign({}, b)) : null;
      wissel = van && !rustig() ? 0 : 1;
      plek = doel; plek.insertBefore(doek, plek.firstChild); plek.appendChild(knop); zetSchuif();
      meet(); kleuren();
      if (van && oud) van.forEach(b => { b.y *= H / oud; });
    }
    plan();
  }
  let wacht = false;
  function bijScroll() {
    if (wacht) return; wacht = true;
    requestAnimationFrame(() => { wacht = false; kies(); if (!raf && plek && inBeeld(plek)) teken(); });
  }
  function toonKnop() {
    knop.hidden = rustig();
    knop.setAttribute('aria-pressed', stil ? 'true' : 'false');
    knop.setAttribute('aria-label', 'Beweging stilzetten');
    knop.title = stil ? 'Laat het beeld weer bewegen' : 'Zet het beeld stil';
    knop.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">' + (stil ? '<path d="M8 5.5v13l10.5-6.5z"/>' : '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>') + '</svg>';
  }
  knop.addEventListener('click', () => {
    stil = !stil; try { localStorage.setItem(BEWAAR, stil ? 'uit' : 'aan'); } catch (e) { /* geen opslag */ }
    toonKnop(); vorig = performance.now(); plan();
  });

  function start() {
    const main = document.getElementById('main');
    const breedte = () => { main.style.setProperty('--breed', main.clientWidth + 'px'); meet(); if (!raf) teken(); };
    new ResizeObserver(breedte).observe(main); breedte();
    window.addEventListener('scroll', bijScroll, { passive: true });
    window.addEventListener('resize', () => { meet(); bijScroll(); });
    document.addEventListener('visibilitychange', () => { vorig = performance.now(); plan(); });
    window.addEventListener('pointermove', e => {
      if (!plek || e.pointerType === 'touch') return;
      const r = plek.getBoundingClientRect();
      muis.x = e.clientX - r.left; muis.y = e.clientY - r.top;
      muis.aan = muis.x > 0 && muis.y > 0 && muis.x < r.width && muis.y < r.height;
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { muis.aan = false; });
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)'), licht = window.matchMedia('(prefers-color-scheme: dark)');
    const her = () => { kleuren(); toonKnop(); plan(); if (!raf) teken(); };
    mq.addEventListener('change', her); licht.addEventListener('change', her);
    new MutationObserver(her).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { meet(); if (!raf) teken(); });
    toonKnop();
  }
  // core.js meldt welk hoofdstuk in beeld is
  function toon(v) {
    view = v; reis = v.querySelector('.reis'); stappen = reis ? Array.from(reis.querySelectorAll('.reis-stap')) : [];
    vorig = performance.now();
    kies(); meet(); if (!raf) teken();
  }

  window.TONEEL = { scene: (id, f) => { SCENES[id] = f; }, start, toon, feest, af: () => false, proef: () => false, patroon: id => haal(id).knop.proef[1], ververs: () => { if (plek) zetSchuif(); } };
})();
