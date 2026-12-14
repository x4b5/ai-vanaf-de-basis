/* Labs van deel 1: spamfilter, lijn, gradient descent, neuron, netwerk, backpropagation, generaliseren. */
(function () {
  'use strict';
  const { $, $$, svg, h, rng, nl, euro, cssv, reduced, plot, lab, seg, smal } = AI;

  /* Twaalf verzonnen huizen: [m², prijs in € 1.000] */
  const HUIZEN = [[45, 170], [55, 215], [62, 190], [70, 245], [78, 230], [85, 290], [95, 275], [104, 330], [112, 300], [120, 365], [135, 370], [148, 430]];
  const X = HUIZEN.map(d => d[0] / 100), Y = HUIZEN.map(d => d[1] / 100); // eenheden: 100 m² en € 100.000
  const N = X.length;
  const loss = (w, b) => X.reduce((s, x, i) => s + Math.pow(w * x + b - Y[i], 2), 0) / N;
  const mae = (w, b) => X.reduce((s, x, i) => s + Math.abs(w * x + b - Y[i]), 0) / N;
  const sig = z => 1 / (1 + Math.exp(-z));
  let clipNr = 0;

  function huisPlot(root, o) {
    const p = plot(root, {
      W: o.W || (smal() ? 400 : 560), H: o.H || 340, xmin: 30, xmax: 160, ymin: 100, ymax: 500,
      xt: [40, 60, 80, 100, 120, 140, 160], yt: [100, 200, 300, 400, 500],
      xl: 'oppervlakte (m²)', yl: 'prijs (× € 1.000)', label: o.label, m: { l: 58 }
    });
    const id = 'clip-h' + (++clipNr);
    const cp = svg('clipPath', { id }, p.s);
    svg('rect', { x: p.sx(30), y: p.sy(500), width: p.sx(160) - p.sx(30), height: p.sy(100) - p.sy(500) }, cp);
    const g = svg('g', { 'clip-path': 'url(#' + id + ')' }, p.s);
    const res = svg('g', { class: 's-loss', 'stroke-width': 2.5 }, g);
    const lijn = svg('line', { class: 's-ink', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    HUIZEN.forEach(d => svg('circle', { cx: p.sx(d[0]), cy: p.sy(d[1]), r: 5.5, class: 'f-a' }, p.s));
    const pred = (w, b, m2) => (w * m2 / 100 + b) * 100;
    return {
      update(w, b, toonMissers) {
        lijn.setAttribute('x1', p.sx(30)); lijn.setAttribute('y1', p.sy(pred(w, b, 30)));
        lijn.setAttribute('x2', p.sx(160)); lijn.setAttribute('y2', p.sy(pred(w, b, 160)));
        res.textContent = '';
        if (toonMissers) HUIZEN.forEach(d => svg('line', { x1: p.sx(d[0]), x2: p.sx(d[0]), y1: p.sy(d[1]), y2: p.sy(pred(w, b, d[0])) }, res));
      }
    };
  }

  /* ---------- start: lijn die zichzelf legt ---------- */
  lab('start', () => {
    const hp = huisPlot($('#hero-viz'), { W: 440, H: 300, label: 'Twaalf huizen als stippen; een lijn draait stap voor stap naar de best passende stand.' });
    const mx = X.reduce((a, b) => a + b, 0) / N;
    const starts = [[0.2, 3.9], [4.6, 2.2], [0.6, 1.7], [3.9, 4.1]];
    let k = 0, w, c, stap, timer = null;
    const teken = () => hp.update(w, c - w * mx, true);
    function begin() { w = starts[k % starts.length][0]; c = starts[k % starts.length][1]; k++; stap = 0; teken(); }
    function tik() {
      if (stap > 26) { begin(); return; }
      if (stap < 18) {
        let gw = 0, gc = 0;
        X.forEach((x, i) => { const e = w * (x - mx) + c - Y[i]; gw += 2 * e * (x - mx) / N; gc += 2 * e / N; });
        w -= 2.0 * gw; c -= 0.2 * gc; teken();
      }
      stap++;
    }
    function start() { if (reduced()) { for (let i = 0; i < 40; i++) tik(), stap = 1; teken(); return; } if (!timer) timer = setInterval(tik, 260); }
    function stop() { clearInterval(timer); timer = null; }
    begin(); start();
    return { start, stop };
  });

  /* ---------- 1: spamfilter ---------- */
  lab('regels-of-leren', () => {
    const GEWOON = [0, 0, 1, 1, 1, 2, 2, 3, 4, 6], SPAM = [2, 4, 5, 5, 6, 7, 7, 8, 9, 10];
    const W = smal() ? 400 : 560, H = 262, x0 = smal() ? 72 : 96, x1 = W - 24;
    const sx = v => x0 + v / 10 * (x1 - x0);
    const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Twintig mails op een getallenlijn van 0 tot 10 uitroeptekens, met een verschuifbare drempel.' }, $('#spam-plot'));
    const zone = svg('rect', { y: 12, height: 152, class: 'f-b', opacity: 0.12 }, s);
    svg('line', { x1: x0 - 22, x2: x1 + 22, y1: 164, y2: 164, class: 'ax' }, s);
    for (let v = 0; v <= 10; v++) svg('text', { x: sx(v), y: 180, 'text-anchor': 'middle', text: v }, s);
    svg('text', { x: (x0 + x1) / 2, y: 198, 'text-anchor': 'middle', class: 'axl', text: 'aantal uitroeptekens in de mail' }, s);
    svg('text', { x: 6, y: 72, class: 'axl', text: 'gewoon' }, s);
    svg('text', { x: 6, y: 146, class: 'axl', text: 'spam' }, s);
    const zoneTekst = svg('text', { y: 26, class: 'axl', text: 'model zegt: spam' }, s);
    const drempel = svg('line', { y1: 8, y2: 164, class: 's-ink', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, s);
    const punten = [];
    function leg(lijst, spam, basis) {
      const teller = {};
      lijst.forEach(v => {
        const k = teller[v] = (teller[v] || 0) + 1, cx = sx(v), cy = basis - (k - 1) * 16;
        if (spam) svg('rect', { x: cx - 6, y: cy - 6, width: 12, height: 12, rx: 1.5, class: 'f-b' }, s);
        else svg('circle', { cx, cy, r: 6.5, class: 'f-a' }, s);
        const kruis = svg('g', { class: 's-ink', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, s);
        svg('circle', { cx, cy, r: 10.5, class: 'f-none' }, kruis);
        svg('path', { d: 'M' + (cx - 5) + ' ' + (cy - 5) + ' L' + (cx + 5) + ' ' + (cy + 5) + ' M' + (cx + 5) + ' ' + (cy - 5) + ' L' + (cx - 5) + ' ' + (cy + 5), class: 'f-none', stroke: 'var(--surface)' }, kruis);
        punten.push({ v, spam, kruis });
      });
    }
    leg(GEWOON, false, 84); leg(SPAM, true, 150);
    if (smal()) svg('text', { x: 6, y: 240, class: 'axl', text: 'score' }, s);
    else { svg('text', { x: 6, y: 232, class: 'axl', text: 'score per' }, s); svg('text', { x: 6, y: 246, class: 'axl', text: 'stand' }, s); }
    svg('line', { x1: x0 - 22, x2: x1 + 22, y1: 252, y2: 252, class: 'gr' }, s);
    const staven = [];
    for (let v = 0; v <= 10; v++) {
      const g = svg('g', { visibility: 'hidden' }, s);
      const r = svg('rect', { x: sx(v) - 11, width: 22, class: 'f-muted' }, g);
      const t = svg('text', { x: sx(v), 'text-anchor': 'middle', class: 'axl' }, g);
      staven.push({ g, r, t });
    }
    const score = t => GEWOON.filter(v => v <= t).length + SPAM.filter(v => v > t).length;
    const slider = $('#spam-t'), knop = $('#spam-zoek');
    const gezien = {};
    let timer = null;
    function render() {
      const t = +slider.value, sc = score(t), xd = sx(t + 0.5);
      gezien[t] = true;
      $('#spam-t-out').textContent = t;
      $('#spam-t-mv').textContent = t === 1 ? 'uitroepteken' : 'uitroeptekens';
      $('#spam-score').textContent = sc + ' van 20';
      drempel.setAttribute('x1', xd); drempel.setAttribute('x2', xd);
      zone.setAttribute('x', xd); zone.setAttribute('width', Math.max(0, x1 + 22 - xd));
      // past de hele tekst niet meer rechts van de lijn, dan alleen «spam», zodat de lijn er nooit doorheen loopt
      const ruim = xd + 8 + 112 <= W - 4;
      zoneTekst.textContent = ruim ? 'model zegt: spam' : 'spam';
      zoneTekst.setAttribute('x', xd + 8);
      zoneTekst.setAttribute('visibility', t >= 10 ? 'hidden' : 'visible');
      punten.forEach(p => p.kruis.setAttribute('visibility', ((p.v > t) !== p.spam) ? 'visible' : 'hidden'));
      const best = Math.max.apply(null, Object.keys(gezien).map(k => score(+k)));
      staven.forEach((b, v) => {
        if (!gezien[v]) return;
        const sc2 = score(v), hgt = 6 + (sc2 - 9) * 3.6;
        b.g.setAttribute('visibility', 'visible');
        b.r.setAttribute('y', 252 - hgt); b.r.setAttribute('height', hgt);
        b.r.setAttribute('class', sc2 === best ? 'f-good' : 'f-muted');
        b.r.setAttribute('opacity', v === t ? 1 : 0.6);
        b.t.setAttribute('y', 252 - hgt - 4); b.t.textContent = sc2;
      });
    }
    slider.addEventListener('input', render);
    function klaarZoeken() {
      let best = 0; for (let v = 1; v <= 10; v++) if (score(v) > score(best)) best = v;
      slider.value = best; render(); knop.disabled = false; knop.textContent = 'Laat de computer zoeken';
    }
    knop.addEventListener('click', () => {
      if (reduced()) { for (let v = 0; v <= 10; v++) gezien[v] = true; klaarZoeken(); return; }
      knop.disabled = true; knop.textContent = 'Bezig met proberen…';
      let v = 0; slider.value = 0; render();
      timer = setInterval(() => { v++; if (v > 10) { clearInterval(timer); timer = null; klaarZoeken(); return; } slider.value = v; render(); }, 300);
    });
    render();
    return { stop() { if (timer) { clearInterval(timer); timer = null; klaarZoeken(); } } };
  });

  /* ---------- 1b: twee kenmerken ---------- */
  lab('regels-of-leren', () => {
    // [uitroeptekens, links] per mail; dezelfde uitroeptekens als hierboven
    const GEWOON = [[0, 1], [0, 0], [1, 2], [1, 0], [1, 1], [2, 1], [2, 0], [3, 1], [4, 0], [6, 1]];
    const SPAM = [[2, 6], [4, 5], [5, 4], [5, 6], [6, 3], [7, 4], [7, 5], [8, 3], [9, 2], [10, 1]];
    const X0 = -0.6, X1 = 10.6, Y0 = -0.6, Y1 = 7.6;
    const p = plot($('#spam2-plot'), { W: smal() ? 400 : 560, H: 330, xmin: X0, xmax: X1, ymin: Y0, ymax: Y1, xt: [0, 2, 4, 6, 8, 10], yt: [0, 2, 4, 6],
      xl: 'aantal uitroeptekens', yl: 'aantal links', label: 'Twintig mails als punten: naar rechts meer uitroeptekens, naar boven meer links. Een schuine lijn scheidt spam van gewone mail.', m: { l: 46 } });
    const zone = svg('path', { class: 'f-b', opacity: 0.12 }, p.s);
    const lijn = svg('line', { class: 's-ink', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, p.s);
    const zoneTekst = svg('text', { class: 'axl', 'text-anchor': 'end', x: p.sx(X1) - 6, y: p.sy(Y1) + 16, text: 'model zegt: spam' }, p.s);
    const punten = [];
    [[GEWOON, false], [SPAM, true]].forEach(([lijst, spam]) => lijst.forEach(([e, l]) => {
      const cx = p.sx(e), cy = p.sy(l);
      if (spam) svg('rect', { x: cx - 6, y: cy - 6, width: 12, height: 12, rx: 1.5, class: 'f-b' }, p.s);
      else svg('circle', { cx, cy, r: 6.5, class: 'f-a' }, p.s);
      const kruis = svg('g', { class: 's-ink', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, p.s);
      svg('circle', { cx, cy, r: 10.5, class: 'f-none' }, kruis);
      punten.push({ som: e + l, spam, kruis });
    }));
    // het deel van het vlak waar uitroeptekens + links > c (half vlak geknipt op de rechthoek)
    function halfvlak(c) {
      const hoek = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], uit = [];
      const f = q => q[0] + q[1] - c;
      hoek.forEach((a, i) => {
        const b = hoek[(i + 1) % 4], fa = f(a), fb = f(b);
        if (fa > 0) uit.push(a);
        if ((fa > 0) !== (fb > 0)) { const t = fa / (fa - fb); uit.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
      });
      return uit;
    }
    const slider = $('#spam2-t'), knop = $('#spam2-zoek');
    const score = t => punten.filter(q => (q.som > t) === q.spam).length;
    let timer = null;
    function render() {
      const t = +slider.value, c = t + 0.5, sc = score(t);
      $('#spam2-t-out').textContent = t;
      $('#spam2-score').textContent = sc + ' van 20';
      const poly = halfvlak(c);
      zone.setAttribute('d', poly.length ? 'M' + poly.map(q => p.sx(q[0]) + ' ' + p.sy(q[1])).join(' L') + ' Z' : '');
      const a = [Math.max(X0, c - Y1), Math.min(Y1, c - X0)], b = [Math.min(X1, c - Y0), Math.max(Y0, c - X1)];
      lijn.setAttribute('x1', p.sx(a[0])); lijn.setAttribute('y1', p.sy(c - a[0]));
      lijn.setAttribute('x2', p.sx(b[0])); lijn.setAttribute('y2', p.sy(c - b[0]));
      zoneTekst.setAttribute('visibility', poly.length ? 'visible' : 'hidden');
      punten.forEach(q => q.kruis.setAttribute('visibility', (q.som > t) !== q.spam ? 'visible' : 'hidden'));
      const msg = $('#spam2-msg');
      msg.className = 'melding' + (sc === 20 ? ' goed' : '');
      msg.textContent = sc === 20 ? 'Alle twintig goed. Met twee kenmerken past er een rechte lijn tussen spam en gewone mail. De enthousiaste gewone mail heeft veel uitroeptekens, maar bijna geen links.'
        : 'De schuine lijn hoort bij de regel: uitroeptekens + links meer dan ' + t + '. Alles rechtsboven de lijn noemt het model spam.';
    }
    slider.addEventListener('input', render);
    function klaarZoeken() {
      let best = 0; for (let v = 1; v <= 17; v++) if (score(v) > score(best)) best = v;
      slider.value = best; render(); knop.disabled = false; knop.textContent = 'Laat de computer zoeken';
    }
    knop.addEventListener('click', () => {
      if (reduced()) { klaarZoeken(); return; }
      knop.disabled = true; knop.textContent = 'Bezig met proberen…';
      let v = 0; slider.value = 0; render();
      timer = setInterval(() => { v++; if (v > 17) { clearInterval(timer); timer = null; klaarZoeken(); return; } slider.value = v; render(); }, 220);
    });
    render();
    return { stop() { if (timer) { clearInterval(timer); timer = null; klaarZoeken(); } } };
  });

  /* ---------- 2: lijn leggen ---------- */
  lab('model', () => {
    const hp = huisPlot($('#model-plot'), { label: 'Huizen als stippen met een instelbare lijn en de afstanden tot die lijn.' });
    const sw = $('#model-w'), sb = $('#model-b');
    function render() {
      const w = +sw.value / 1000, b = +sb.value / 100000;
      hp.update(w, b, true);
      $('#model-w-out').textContent = euro(+sw.value) + ' per m²';
      $('#model-b-out').textContent = euro(+sb.value);
      const L = loss(w, b), m = mae(w, b) * 100000;
      $('#model-meter span').style.transform = 'scaleX(' + Math.min(1, Math.sqrt(L) / 2) + ')';
      $('#model-mae').textContent = euro(m);
      $('#model-pred').textContent = euro((w + b) * 100000);
      const ok = $('#model-ok'); ok.textContent = '';
      if (m < 20000) ok.appendChild(h('span', { class: 'pil goed', text: 'Gelukt: onder de € 20.000' }));
    }
    sw.addEventListener('input', render); sb.addEventListener('input', render);
    render();
  });

  /* ---------- 3: gradient descent ---------- */
  lab('leren', () => {
    const B = 0.65;
    const L = w => loss(w, B);
    const grad = w => 2 * X.reduce((s, x, i) => s + (w * x + B - Y[i]) * x, 0) / N;
    const p = plot($('#leren-curve'), { W: 380, H: 300, xmin: 0, xmax: 5, ymin: 0, ymax: 7, xt: [0, 1, 2, 3, 4, 5], yt: [0, 2, 4, 6], fx: t => (t * 1000).toLocaleString('nl-NL'), xl: 'helling (€ per m²)', yl: 'loss', label: 'De loss als dalvormige kromme met een bal op de huidige helling.', m: { l: 44, r: 24 } });
    const cp = svg('clipPath', { id: 'clip-leren' }, p.s);
    svg('rect', { x: p.sx(0), y: p.sy(7), width: p.sx(5) - p.sx(0), height: p.sy(0) - p.sy(7) }, cp);
    const g = svg('g', { 'clip-path': 'url(#clip-leren)' }, p.s);
    let d = '';
    for (let i = 0; i <= 100; i++) { const w = i / 20; d += (i ? 'L' : 'M') + p.sx(w).toFixed(1) + ' ' + p.sy(L(w)).toFixed(1); }
    svg('path', { d, class: 's-ink f-none', 'stroke-width': 2.5 }, g);
    const spoor = svg('polyline', { class: 's-loss f-none', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, g);
    const raak = svg('line', { class: 's-ink', 'stroke-width': 1.5 }, g);
    const bal = svg('circle', { r: 8, class: 'f-loss s-ink', 'stroke-width': 1.5 }, g);
    const hp = huisPlot($('#leren-plot'), { W: 380, H: 300, label: 'De lijn door de huizen bij de huidige helling.' });
    const slr = $('#leren-lr'), run = $('#leren-run'), msg = $('#leren-msg');
    let w, n, hist, timer = null;
    const ontspoord = () => w < -1 || w > 6;
    function reset() { stop(); w = 0.4; n = 0; hist = [w]; render(); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } run.textContent = 'Laat leren'; }
    function stap() { if (ontspoord()) return; w -= +slr.value * grad(w); n++; hist.push(w); render(); }
    function render() {
      const lr = +slr.value, wc = Math.max(-0.1, Math.min(5.1, w)), gr = grad(w);
      $('#leren-lr-out').textContent = nl(lr, 2);
      $('#leren-lr-woord').textContent = lr < 0.15 ? 'voorzichtig' : lr < 0.7 ? 'vlot' : lr <= 1.05 ? 'wild' : 'te groot';
      bal.setAttribute('cx', p.sx(wc)); bal.setAttribute('cy', p.sy(Math.min(L(wc), 7)));
      raak.setAttribute('x1', p.sx(w - 0.6)); raak.setAttribute('y1', p.sy(L(w) - 0.6 * gr));
      raak.setAttribute('x2', p.sx(w + 0.6)); raak.setAttribute('y2', p.sy(L(w) + 0.6 * gr));
      spoor.setAttribute('points', hist.map(v => p.sx(v).toFixed(1) + ',' + p.sy(Math.min(L(v), 9)).toFixed(1)).join(' '));
      hp.update(wc, B, true);
      $('#leren-n').textContent = n;
      $('#leren-w').textContent = euro(w * 1000) + ' per m²';
      $('#leren-l').textContent = nl(L(w), 2);
      let tekst, soort = '';
      if (ontspoord()) { tekst = 'Ontspoord. De stappen zijn zo groot dat het model steeds verder over het dal heen springt en de loss stijgt. Verlaag het leertempo en druk op Opnieuw.'; soort = ' fout'; }
      else if (n > 0 && Math.abs(gr) < 0.02) { tekst = 'Aangekomen in het dal na ' + n + ' stappen. De grond is hier vlak, dus de stappen zijn bijna nul geworden. Kleiner wordt de loss met deze ene knop niet.'; soort = ' goed'; }
      else if (n > 1 && (hist[n] - hist[n - 1]) * (hist[n - 1] - hist[n - 2]) < 0) tekst = 'De bal springt over het laagste punt heen en weer terug. De richting klopt steeds, maar de stappen zijn aan de grote kant.';
      else if (n === 0) tekst = 'De bal ligt hoog op de linkerhelling: de lijn is veel te vlak. De grond loopt naar rechts af, dus daar gaat de eerste stap heen.';
      else tekst = 'Elke stap is het leertempo maal de steilheid. Op een steil stuk zijn de stappen groot, bij het dal worden ze vanzelf kleiner.';
      msg.className = 'melding' + soort; msg.textContent = tekst;
    }
    $('#leren-stap').addEventListener('click', () => { stop(); stap(); });
    $('#leren-reset').addEventListener('click', reset);
    slr.addEventListener('input', render);
    run.addEventListener('click', () => {
      if (timer) { stop(); return; }
      run.textContent = 'Pauze';
      timer = setInterval(() => { stap(); if (ontspoord() || Math.abs(grad(w)) < 0.02 || n >= 80) stop(); }, reduced() ? 60 : 330);
    });
    reset();
    return { stop };
  });

  /* ---------- 3b: hoogtekaart met twee knoppen ---------- */
  lab('leren', () => {
    const cv = $('#kaart-canvas'), ctx = cv.getContext('2d'), CW = cv.width, CH = cv.height;
    const M = { l: 100, r: 16, t: 14, b: 64 }, W0 = -0.5, W1 = 5, B0 = -1.5, B1 = 4;
    const px = w => M.l + (w - W0) / (W1 - W0) * (CW - M.l - M.r), py = b => CH - M.b - (b - B0) / (B1 - B0) * (CH - M.t - M.b);
    const vw = x => W0 + (x - M.l) / (CW - M.l - M.r) * (W1 - W0), vb = y => B0 + (CH - M.b - y) / (CH - M.t - M.b) * (B1 - B0);
    const mx = X.reduce((a, c) => a + c, 0) / N, my = Y.reduce((a, c) => a + c, 0) / N;
    let sxy = 0, sxx = 0; X.forEach((x, i) => { sxy += (x - mx) * (Y[i] - my); sxx += (x - mx) * (x - mx); });
    const WOPT = sxy / sxx, BOPT = my - WOPT * mx, LOPT = loss(WOPT, BOPT);
    const STARTS = [[0.3, 3.5], [4.6, -1.1], [0.2, 0.1], [4.6, 3.6]];
    const hp = huisPlot($('#kaart-plot'), { W: 380, H: 300, label: 'De lijn door de huizen bij de huidige stand van beide knoppen.' });
    const slr = $('#kaart-lr'), run = $('#kaart-run'), msg = $('#kaart-msg');
    let kaart = null, w, b, n, pad, timer = null, k = 0;
    const grad = (w, b) => { let gw = 0, gb = 0; X.forEach((x, i) => { const e = w * x + b - Y[i]; gw += 2 * e * x / N; gb += 2 * e / N; }); return [gw, gb]; };
    const weg = () => !isFinite(w) || Math.abs(w) > 40 || Math.abs(b) > 40;
    // de loss is een kwadratische vorm in w en b: met zes sommen vooraf kost elke pixel maar een paar vermenigvuldigingen
    const SXX = X.reduce((t, x) => t + x * x, 0) / N, SX = mx, SXY = X.reduce((t, x, i) => t + x * Y[i], 0) / N, SY = my, SYY = Y.reduce((t, y) => t + y * y, 0) / N;
    const snel = (w, b) => w * w * SXX + b * b + 2 * w * b * SX - 2 * w * SXY - 2 * b * SY + SYY;
    function bouwKaart() {
      const A = hex(cssv('--accent')), P = hex(cssv('--surface')), I = hex(cssv('--ink')), img = ctx.createImageData(CW, CH), BANDEN = 14;
      const lmin = Math.log(LOPT), lmax = Math.log(Math.max(loss(W0, B0), loss(W0, B1), loss(W1, B0), loss(W1, B1))), band = new Int16Array(CW * CH).fill(-1);
      for (let y = M.t; y < CH - M.b; y++) for (let x = M.l; x < CW - M.r; x++) {
        const t = Math.min(1, Math.max(0, (Math.log(snel(vw(x), vb(y))) - lmin) / (lmax - lmin)));
        band[y * CW + x] = Math.floor(Math.pow(t, 0.8) * BANDEN);
      }
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        const i = y * CW + x, o = i * 4, bd = band[i];
        let c = P;
        if (bd >= 0) {
          const mix = 0.92 - 0.88 * bd / BANDEN;
          c = P.map((v, j) => v + (A[j] - v) * mix);
          const rand = (x + 1 < CW && band[i + 1] >= 0 && band[i + 1] !== bd) || (y + 1 < CH && band[i + CW] >= 0 && band[i + CW] !== bd);
          if (rand) c = c.map((v, j) => v + (I[j] - v) * 0.35);
        }
        img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
      }
      kaart = img;
    }
    function teken() {
      if (!kaart) bouwKaart();
      ctx.putImageData(kaart, 0, 0);
      const I = cssv('--ink'), Mu = cssv('--muted'), font = cssv('--mono') || 'monospace';
      ctx.strokeStyle = I; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M.l, M.t); ctx.lineTo(M.l, CH - M.b); ctx.lineTo(CW - M.r, CH - M.b); ctx.stroke();
      ctx.fillStyle = Mu; ctx.font = '21px ' + font; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      [0, 1, 2, 3, 4].forEach(t => ctx.fillText((t * 1000).toLocaleString('nl-NL'), px(t), CH - M.b + 8));
      ctx.fillStyle = I; ctx.fillText('helling (€ per m²)', (M.l + CW - M.r) / 2, CH - 28);
      ctx.fillStyle = Mu; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      [-1, 0, 1, 2, 3].forEach(t => ctx.fillText(t === 0 ? '0' : (t * 100) + 'k', M.l - 8, py(t)));
      ctx.save(); ctx.translate(15, (M.t + CH - M.b) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillStyle = I; ctx.fillText('startpunt (€)', 0, 0); ctx.restore();
      // optimum
      ctx.strokeStyle = I; ctx.lineWidth = 3; const ox = px(WOPT), oy = py(BOPT);
      ctx.beginPath(); ctx.moveTo(ox - 8, oy - 8); ctx.lineTo(ox + 8, oy + 8); ctx.moveTo(ox + 8, oy - 8); ctx.lineTo(ox - 8, oy + 8); ctx.stroke();
      // pad
      ctx.save(); ctx.beginPath(); ctx.rect(M.l, M.t, CW - M.l - M.r, CH - M.t - M.b); ctx.clip();
      const L = cssv('--loss');
      ctx.strokeStyle = L; ctx.lineWidth = 2.5; ctx.beginPath();
      pad.forEach((q, i) => { if (i) ctx.lineTo(px(q[0]), py(q[1])); else ctx.moveTo(px(q[0]), py(q[1])); }); ctx.stroke();
      ctx.fillStyle = L; pad.forEach(q => { ctx.beginPath(); ctx.arc(px(q[0]), py(q[1]), 3, 0, 7); ctx.fill(); });
      if (!weg()) { ctx.beginPath(); ctx.arc(px(w), py(b), 11, 0, 7); ctx.fillStyle = L; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = cssv('--surface'); ctx.stroke(); }
      ctx.restore();
    }
    function render() {
      teken();
      if (!weg()) hp.update(w, b, true);
      $('#kaart-lr-out').textContent = nl(+slr.value, 2);
      $('#kaart-n').textContent = n;
      $('#kaart-w').textContent = weg() ? '–' : euro(w * 1000) + '/m²';
      $('#kaart-b').textContent = weg() ? '–' : euro(b * 100000);
      $('#kaart-l').textContent = weg() ? 'onbegrensd' : nl(loss(w, b), 2);
      let t, soort = '';
      if (weg()) { t = 'Ontspoord. Dwars op het smalle dal is de grond zo steil dat elke stap verder over het dal heen schiet dan de vorige. Verlaag het leertempo en kies een ander startpunt.'; soort = ' fout'; }
      else if (loss(w, b) < LOPT + 0.0015) { t = 'In het dal na ' + n + ' stappen. Kijk naar het pad: eerst een paar grote stappen de steile wand af, daarna een lange, trage tocht over de bijna vlakke bodem van het dal.'; soort = ' goed'; }
      else if (n === 0) t = 'De bal ligt op een helling van de kaart. Elke stap gaat recht naar beneden, loodrecht op de hoogtelijnen. Dat is niet altijd recht op het laagste punt af.';
      else if (n > 6 && Math.hypot(pad[n][0] - pad[n - 1][0], pad[n][1] - pad[n - 1][1]) < 0.03) t = 'Nu kruipt de bal over de vlakke bodem van het dal. De helling is daar klein, dus de stappen ook.';
      else t = 'De bal daalt de steile wand van het dal af. Daar is de helling groot, dus zijn de stappen groot.';
      msg.className = 'melding' + soort; msg.textContent = t;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } run.textContent = 'Laat afdalen'; }
    function zet(nw, nb) { stop(); w = nw; b = nb; n = 0; pad = [[w, b]]; render(); }
    function stap() { const g = grad(w, b), lr = +slr.value; w -= lr * g[0]; b -= lr * g[1]; n++; pad.push([w, b]); }
    run.addEventListener('click', () => {
      if (timer) { stop(); return; }
      if (weg() || loss(w, b) < LOPT + 0.0015) zet(STARTS[k % STARTS.length][0], STARTS[k % STARTS.length][1]);
      run.textContent = 'Pauze';
      timer = setInterval(() => { stap(); render(); if (weg() || loss(w, b) < LOPT + 0.0015 || n >= 400) stop(); }, reduced() ? 10 : 45);
    });
    $('#kaart-start').addEventListener('click', () => { k++; const s0 = STARTS[k % STARTS.length]; zet(s0[0], s0[1]); });
    slr.addEventListener('input', () => { $('#kaart-lr-out').textContent = nl(+slr.value, 2); });
    cv.addEventListener('click', e => {
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * CW, y = (e.clientY - r.top) / r.height * CH;
      if (x < M.l || x > CW - M.r || y < M.t || y > CH - M.b) return;
      zet(vw(x), vb(y));
    });
    zet(STARTS[0][0], STARTS[0][1]);
    return { stop, redraw() { kaart = null; render(); } };
  });

  /* ---------- 3c: lepel of hele pan (batches bij gelijk rekenwerk) ---------- */
  lab('leren', () => {
    const root = $('#batch-plot');
    if (!root) return null;
    // 240 verzonnen huizen rond dezelfde lijn; het startpunt ligt vast, alleen de helling leert
    const r0 = rng(7), gauss = () => { let u = 0; while (!u) u = r0(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r0()); };
    const B = 0.65, NB = 240, BX = [], BY = [];
    for (let i = 0; i < NB; i++) { const x = 0.4 + r0() * 1.2; BX.push(x); BY.push(2.45 * x + B + gauss() * 0.35); }
    let sxy = 0, sxx = 0; BX.forEach((x, i) => { sxy += x * (BY[i] - B); sxx += x * x; });
    const WOPT = sxy / sxx, BUDGET = 480, LR = 0.1, START = 0.4;
    const RUNS = [{ bs: 1, kl: 's-b', naam: 'batch van 1' }, { bs: 8, kl: 's-a', naam: 'batch van 8' }, { bs: NB, kl: 's-loss', naam: 'alle 240' }];
    const S = smal();
    const p = plot(root, { W: S ? 360 : 560, H: S ? 280 : 300, xmin: 0, xmax: BUDGET, ymin: 0, ymax: 3.5, xt: S ? [0, 240, 480] : [0, 120, 240, 360, 480], yt: [0, 1, 2, 3],
      fy: t => (t * 1000).toLocaleString('nl-NL'), xl: S ? 'voorbeelden bekeken' : 'voorbeelden bekeken (het rekenwerk)', yl: 'helling (€ per m²)', m: { l: S ? 70 : 58, r: 16 },
      label: 'Drie trainingen met hetzelfde rekenwerk. Horizontaal het aantal bekeken voorbeelden, verticaal de helling. Een gestippelde lijn toont de beste helling.' });
    svg('line', { x1: p.sx(0), x2: p.sx(BUDGET), y1: p.sy(WOPT), y2: p.sy(WOPT), class: 's-good', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, p.s);
    const lijnen = RUNS.map(R => svg('polyline', { class: R.kl + ' f-none', 'stroke-width': R.bs === 1 ? 1.4 : 2.5, 'stroke-linejoin': 'round' }, p.s));
    const stippen = svg('g', { class: 'f-loss' }, p.s);
    const uitleg = RUNS.map(R => $('#batch-' + R.bs));
    const knop = $('#batch-start'), msg = $('#batch-msg');
    let paden, t, timer = null, ronde = 0;
    function bereken() {
      const r = rng(11 + ronde * 101);
      paden = RUNS.map(R => {
        let w = START, gezien = 0; const pad = [[0, w]];
        while (gezien + R.bs <= BUDGET) {
          let g = 0;
          for (let k = 0; k < R.bs; k++) { const i = R.bs === NB ? k : Math.floor(r() * NB); g += 2 * (w * BX[i] + B - BY[i]) * BX[i]; }
          w -= LR * g / R.bs; gezien += R.bs; pad.push([gezien, w]);
        }
        return pad;
      });
    }
    function teken() {
      paden.forEach((pad, j) => {
        const zicht = pad.filter(q => q[0] <= t);
        lijnen[j].setAttribute('points', zicht.map(q => p.sx(q[0]).toFixed(1) + ',' + p.sy(Math.max(0, Math.min(3.5, q[1]))).toFixed(1)).join(' '));
        const laatst = zicht[zicht.length - 1];
        uitleg[j].textContent = (zicht.length - 1) + ' stappen · ' + euro(laatst[1] * 1000);
      });
      stippen.textContent = '';
      paden[2].filter(q => q[0] <= t).forEach(q => svg('circle', { cx: p.sx(q[0]), cy: p.sy(q[1]), r: 4.5 }, stippen));
      let tekst, soort = '';
      if (t === 0) tekst = 'Alle drie beginnen met dezelfde, veel te vlakke helling en mogen 480 keer een voorbeeld bekijken. Wie komt het dichtst bij de beste helling?';
      else if (t < BUDGET) tekst = 'Alle 240 voorbeelden per stap kost veel rekenwerk: na 240 keer kijken heeft die training pas één stap gezet. Kleine batches zetten met hetzelfde rekenwerk tientallen tot honderden stappen.';
      else { tekst = 'Rekenwerk op. Met alle 240 per stap zijn er maar 2 nauwkeurige stappen gezet, en die helling is nog veel te vlak. Een batch van 8 zit netjes bij de beste helling. Een batch van 1 komt er ook, maar blijft zenuwachtig heen en weer springen: één voorbeeld is een grove schatting.'; soort = ' goed'; }
      msg.className = 'melding' + soort; msg.textContent = tekst;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } knop.textContent = t >= BUDGET ? 'Nog een keer, met andere batches' : 'Start de race'; }
    function begin() {
      stop();
      if (t >= BUDGET) { ronde++; bereken(); }
      t = 0; teken();
      if (reduced()) { t = BUDGET; teken(); stop(); return; }
      knop.textContent = 'Bezig…';
      timer = setInterval(() => { t = Math.min(BUDGET, t + 6); teken(); if (t >= BUDGET) stop(); }, 40);
    }
    knop.addEventListener('click', () => { if (!timer) begin(); });
    bereken(); t = 0; teken(); stop();
    return { stop };
  });

  /* ---------- 4: neuron ---------- */
  lab('neuron', () => {
    // twee indelingen: breed (naast elkaar) en smal (compacter, namen boven de bolletjes)
    const L = smal()
      ? { W: 400, H: 290, ys: [64, 152, 240], cy: 152, xi: 50, ri: 22, xs: 190, rs: 28, bx: 236, bw: 86, xo: 366, ro: 26 }
      : { W: 640, H: 280, ys: [50, 140, 230], cy: 140, xi: 110, ri: 26, xs: 332, rs: 32, bx: 410, bw: 120, xo: 598, ro: 31 };
    const cy = L.cy, by = cy - 48, bh = 96, smalle = L.W < 500;
    const s = svg('svg', { viewBox: '0 0 ' + L.W + ' ' + L.H, class: 'diagram', role: 'img', 'aria-label': 'Een neuron met drie invoeren, een optelknoop, een activatiefunctie en een uitvoer.' }, $('#neuron-diagram'));
    const ys = L.ys, namen = ['warmte', 'regen', 'vrienden'];
    const ex0 = L.xi + L.ri, ex1 = L.xs - L.rs + 2;
    const randen = ys.map(y => svg('line', { x1: ex0, y1: y, x2: ex1, y2: cy, 'stroke-linecap': 'round' }, s));
    const wl = ys.map((y, i) => svg('text', { x: ex0 + 0.42 * (ex1 - ex0), y: y + 0.42 * (cy - y) - 7, 'text-anchor': 'middle', class: 'lbl halo' }, s));
    const xv = ys.map((y, i) => {
      svg('circle', { cx: L.xi, cy: y, r: L.ri, class: 'f-surface s-ink', 'stroke-width': 2 }, s);
      if (smalle) svg('text', { x: L.xi, y: y - L.ri - 7, 'text-anchor': 'middle', class: 'lbl', text: namen[i] }, s);
      else svg('text', { x: L.xi - 34, y: y + 4, 'text-anchor': 'end', class: 'lbl', text: namen[i] }, s);
      return svg('text', { x: L.xi, y: y + 5, 'text-anchor': 'middle', class: 'big' }, s);
    });
    svg('line', { x1: L.xs, y1: cy - L.rs - 30, x2: L.xs, y2: cy - L.rs, class: 's-ink', 'stroke-width': 2 }, s);
    const bl = svg('text', { x: L.xs, y: cy - L.rs - 38, 'text-anchor': 'middle', class: 'lbl' }, s);
    svg('circle', { cx: L.xs, cy, r: L.rs, class: 'f-surface s-ink', 'stroke-width': 2 }, s);
    svg('text', { x: L.xs, y: cy - 6, 'text-anchor': 'middle', text: 'som' }, s);
    const zl = svg('text', { x: L.xs, y: cy + 13, 'text-anchor': 'middle', class: 'big' }, s);
    svg('line', { x1: L.xs + L.rs, y1: cy, x2: L.bx, y2: cy, class: 's-ink', 'stroke-width': 2 }, s);
    svg('rect', { x: L.bx, y: by, width: L.bw, height: bh, rx: 5, class: 'f-surface s-ink', 'stroke-width': 2 }, s);
    svg('text', { x: L.bx + L.bw / 2, y: by - 8, 'text-anchor': 'middle', text: 'activatie' }, s);
    svg('line', { x1: L.bx + L.bw / 2, y1: by + 6, x2: L.bx + L.bw / 2, y2: by + bh - 6, class: 'gr' }, s);
    const kx = z => L.bx + 8 + (z + 6) / 12 * (L.bw - 16), ky = z => by + 88 - sig(z) * 80;
    let d = '';
    for (let i = 0; i <= 48; i++) { const z = -6 + i / 4; d += (i ? 'L' : 'M') + kx(z).toFixed(1) + ' ' + ky(z).toFixed(1); }
    svg('path', { d, class: 's-ink f-none', 'stroke-width': 2 }, s);
    const stip = svg('circle', { r: 6, class: 'f-loss' }, s);
    svg('line', { x1: L.bx + L.bw, y1: cy, x2: L.xo - L.ro, y2: cy, class: 's-ink', 'stroke-width': 2 }, s);
    svg('circle', { cx: L.xo, cy, r: L.ro, class: 'f-surface' }, s);
    const uit = svg('circle', { cx: L.xo, cy, r: L.ro, class: 'f-accent' }, s);
    svg('circle', { cx: L.xo, cy, r: L.ro, class: 'f-none s-ink', 'stroke-width': 2 }, s);
    const ul = svg('text', { x: L.xo, y: cy + 5, 'text-anchor': 'middle', class: 'big halo' }, s);
    if (smalle) { svg('text', { x: L.xo, y: cy - L.ro - 24, 'text-anchor': 'middle', text: 'zin om' }, s); svg('text', { x: L.xo, y: cy - L.ro - 10, 'text-anchor': 'middle', text: 'te gaan' }, s); }
    else svg('text', { x: L.W - 4, y: cy - 42, 'text-anchor': 'end', text: 'zin om te gaan' }, s);
    const ids = ['x1', 'x2', 'x3', 'w1', 'w2', 'w3', 'b'].map(k => $('#neuron-' + k));
    const haak = v => v < 0 ? '(' + nl(v, 1) + ')' : nl(v, 1);
    function render() {
      const v = ids.map(e => +e.value), x = v.slice(0, 3), w = v.slice(3, 6), b = v[6];
      const z = x[0] * w[0] + x[1] * w[1] + x[2] * w[2] + b, o = sig(z);
      $('#neuron-x1-out').textContent = nl(x[0], 2); $('#neuron-x2-out').textContent = nl(x[1], 2); $('#neuron-x3-out').textContent = x[2] ? 'ja (1)' : 'nee (0)';
      ['w1', 'w2', 'w3'].forEach((k, i) => { $('#neuron-' + k + '-out').textContent = nl(w[i], 1); });
      $('#neuron-b-out').textContent = nl(b, 1);
      randen.forEach((r, i) => {
        r.setAttribute('class', w[i] >= 0 ? 's-a' : 's-b');
        r.setAttribute('stroke-width', 1 + Math.abs(w[i]) * 2.4);
        r.setAttribute('opacity', w[i] === 0 ? 0.3 : 0.9);
        wl[i].textContent = '× ' + nl(w[i], 1);
        // label boven de lijn houden, ook als die dik is of schuin loopt
        const helling = Math.abs((cy - ys[i]) / (ex1 - ex0));
        const opLijn = ys[i] + 0.42 * (cy - ys[i]), dik = (1 + Math.abs(w[i]) * 2.4) / 2;
        wl[i].setAttribute('y', (ys[i] > cy ? opLijn + 18 + dik + helling * 22 : opLijn - 8 - dik - helling * 22).toFixed(1));
        xv[i].textContent = i === 2 ? x[i] : nl(x[i], 2);
      });
      bl.textContent = 'bias ' + nl(b, 1);
      zl.textContent = nl(z, 2);
      const zc = Math.max(-6, Math.min(6, z));
      stip.setAttribute('cx', kx(zc)); stip.setAttribute('cy', ky(zc));
      uit.setAttribute('opacity', o); ul.textContent = Math.round(o * 100) + '%';
      $('#neuron-som').textContent = nl(x[0], 2) + ' × ' + haak(w[0]) + '  +  ' + nl(x[1], 2) + ' × ' + haak(w[1]) + '  +  ' + x[2] + ' × ' + haak(w[2]) + '  +  ' + haak(b) + '  =  ' + nl(z, 2) + '   →   ' + Math.round(o * 100) + '% zin om te gaan';
    }
    ids.forEach(e => e.addEventListener('input', render));
    render();
  });

  /* ---------- 5: netwerk trainen ---------- */
  function Net(H, r, lin) {
    this.H = H; this.lin = !!lin; // lin: verborgen laag zonder activatiefunctie (geen knik)
    this.n = H ? 4 * H + 1 : 3;
    this.p = new Float64Array(this.n); this.m = new Float64Array(this.n); this.v = new Float64Array(this.n); this.t = 0;
    for (let i = 0; i < this.n; i++) this.p[i] = (r() * 2 - 1) * (H ? 1.2 : 0.4);
    this.hid = new Float64Array(Math.max(1, H));
  }
  Net.prototype.fwd = function (x, y) {
    const p = this.p, H = this.H;
    if (!H) return sig(p[0] * x + p[1] * y + p[2]);
    let z = p[4 * H];
    for (let j = 0; j < H; j++) { const zh = p[2 * j] * x + p[2 * j + 1] * y + p[2 * H + j], a = this.lin ? zh : Math.tanh(zh); this.hid[j] = a; z += p[3 * H + j] * a; }
    return sig(z);
  };
  Net.prototype.meet = function (data) {
    let l = 0, ok = 0;
    data.forEach(d => { const o = this.fwd(d.x, d.y); l -= d.c ? Math.log(o + 1e-9) : Math.log(1 - o + 1e-9); if ((o > 0.5) === (d.c === 1)) ok++; });
    return { loss: l / data.length, acc: ok / data.length };
  };
  Net.prototype.stap = function (data, lr) {
    const p = this.p, H = this.H, g = new Float64Array(this.n), M = data.length;
    data.forEach(d => {
      const dz = this.fwd(d.x, d.y) - d.c;
      if (!H) { g[0] += dz * d.x; g[1] += dz * d.y; g[2] += dz; return; }
      g[4 * H] += dz;
      for (let j = 0; j < H; j++) {
        const a = this.hid[j]; g[3 * H + j] += dz * a;
        const dh = dz * p[3 * H + j] * (this.lin ? 1 : 1 - a * a);
        g[2 * j] += dh * d.x; g[2 * j + 1] += dh * d.y; g[2 * H + j] += dh;
      }
    });
    this.t++;
    const b1 = 0.9, b2 = 0.999;
    for (let i = 0; i < this.n; i++) {
      const gi = g[i] / M;
      this.m[i] = b1 * this.m[i] + (1 - b1) * gi; this.v[i] = b2 * this.v[i] + (1 - b2) * gi * gi;
      p[i] -= lr * (this.m[i] / (1 - Math.pow(b1, this.t))) / (Math.sqrt(this.v[i] / (1 - Math.pow(b2, this.t))) + 1e-8);
    }
  };
  function maakData(soort) {
    const r = rng(soort === 'cirkel' ? 5 : soort === 'vlakken' ? 9 : 3), uit = [];
    const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
    let pog = 0;
    while (uit.length < 140 && pog++ < 5000) {
      if (soort === 'groepen') {
        const c = uit.length % 2, x = (c ? 0.42 : -0.42) + gauss() * 0.24, y = (c ? 0.38 : -0.38) + gauss() * 0.24;
        if (Math.abs(x) < 0.95 && Math.abs(y) < 0.95) uit.push({ x, y, c });
      } else {
        const x = r() * 1.9 - 0.95, y = r() * 1.9 - 0.95;
        if (soort === 'cirkel') { const d = Math.hypot(x, y); if (d < 0.5 || d > 0.64) uit.push({ x, y, c: d < 0.5 ? 1 : 0 }); }
        else if (Math.abs(x) > 0.09 && Math.abs(y) > 0.09) uit.push({ x, y, c: x * y > 0 ? 1 : 0 });
      }
    }
    return uit;
  }
  const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };

  lab('netwerk', () => {
    const cv = $('#net-canvas'), ctx = cv.getContext('2d'), S = cv.width;
    const run = $('#net-run'), strepen = $('#net-strepen'), knik = $('#net-knik');
    let zichtbaar = 0, soort, H, data, net, n = 0, max = 1200, raf = null, zaad = 21, randen = [];
    function diagram() {
      const box = $('#net-diagram'); box.textContent = ''; randen = [];
      const s = svg('svg', { viewBox: '0 0 320 150', class: 'diagram', role: 'img', 'aria-label': 'Schema van het netwerk: twee invoeren, ' + (H || 'geen') + ' verborgen neuronen, één uitvoer.' }, box);
      const iy = [50, 100], hy = []; for (let j = 0; j < H; j++) hy.push(H === 1 ? 75 : 12 + j * (126 / (H - 1)));
      const rand = (x1, y1, x2, y2, idx) => randen.push({ e: svg('line', { x1, y1, x2, y2, 'stroke-linecap': 'round' }, s), idx });
      if (!H) { rand(52, 50, 258, 75, 0); rand(52, 100, 258, 75, 1); }
      else hy.forEach((y, j) => { rand(52, 50, 152, y, 2 * j); rand(52, 100, 152, y, 2 * j + 1); rand(168, y, 258, 75, 3 * H + j); });
      iy.forEach((y, i) => { svg('circle', { cx: 40, cy: y, r: 12, class: 'f-surface s-ink', 'stroke-width': 1.5 }, s); svg('text', { x: 40, y: y + 4, 'text-anchor': 'middle', text: i ? 'y' : 'x' }, s); });
      hy.forEach((y, j) => {
        svg('circle', { cx: 160, cy: y, r: H > 4 ? 8 : 10, class: 'f-surface s-ink', 'stroke-width': 1.5 }, s);
        svg('text', { x: 160, y: y + 3.5, 'text-anchor': 'middle', text: j + 1, style: '--fs:' + (H > 4 ? 9.5 : 11) + 'px;fill:var(--ink)' }, s);
      });
      svg('circle', { cx: 270, cy: 75, r: 12, class: 'f-ink' }, s);
      svg('text', { x: 40, y: 146, 'text-anchor': 'middle', text: 'invoer' }, s);
      svg('text', { x: 296, y: 79, text: 'uit' }, s);
    }
    function teken() {
      const A = hex(cssv('--a')), Bk = hex(cssv('--b')), P = hex(cssv('--surface')), G = 48, cel = S / G;
      for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
        const o = net.fwd(-1 + (i + 0.5) * 2 / G, 1 - (j + 0.5) * 2 / G), C = o > 0.5 ? A : Bk, mix = 0.1 + 0.55 * Math.abs(o - 0.5) * 2;
        ctx.fillStyle = 'rgb(' + P.map((v, k) => Math.round(v + (C[k] - v) * mix)).join(',') + ')';
        ctx.fillRect(i * cel, j * cel, cel + 1, cel + 1);
      }
      if (strepen.checked) tekenStrepen(A, Bk);
      uitleg();
      ctx.setLineDash([]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgb(' + P.join(',') + ')';
      data.forEach(d => {
        const px = (d.x + 1) / 2 * S, py = (1 - d.y) / 2 * S;
        ctx.fillStyle = 'rgb(' + (d.c ? A : Bk).join(',') + ')';
        ctx.beginPath(); if (d.c) ctx.arc(px, py, 10, 0, 7); else ctx.rect(px - 9, py - 9, 18, 18);
        ctx.fill(); ctx.stroke();
      });
      if (strepen.checked) tekenLabels();
      randen.forEach(r => { const w = net.p[r.idx]; r.e.setAttribute('class', w >= 0 ? 's-a' : 's-b'); r.e.setAttribute('stroke-width', Math.min(7, 0.6 + Math.abs(w) * 1.1)); });
      const m = net.meet(data);
      $('#net-acc').textContent = Math.round(m.acc * 100) + '%';
      $('#net-n').textContent = n; $('#net-l').textContent = nl(m.loss, 2); $('#net-p').textContent = net.n;
      return m;
    }
    /* De grens van een neuron: w1·x + w2·y + b = 0, geknipt op het vierkant van -1 tot 1. */
    function grens(w1, w2, b) {
      const pts = [];
      if (Math.abs(w2) > 1e-9) [-1, 1].forEach(x => { const y = -(w1 * x + b) / w2; if (y >= -1 && y <= 1) pts.push([x, y]); });
      if (Math.abs(w1) > 1e-9) [-1, 1].forEach(y => { const x = -(w2 * y + b) / w1; if (x > -1 && x < 1) pts.push([x, y]); });
      return pts.length >= 2 ? [pts[0], pts[1]] : null;
    }
    const naarCanvas = q => [(q[0] + 1) / 2 * S, (1 - q[1]) / 2 * S];
    let labels = [];
    function tekenLabels() {
      const I = hex(cssv('--ink')), P = hex(cssv('--surface'));
      ctx.setLineDash([]);
      labels.forEach(l => {
        ctx.fillStyle = 'rgb(' + P.join(',') + ')'; ctx.strokeStyle = 'rgb(' + l.kleur.join(',') + ')'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(l.mx, l.my, 19, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgb(' + I.join(',') + ')'; ctx.font = '600 22px ' + (cssv('--mono') || 'monospace');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(l.nr, l.mx, l.my + 1);
      });
    }
    function tekenStrepen(A, Bk) {
      const I = hex(cssv('--ink')), P = hex(cssv('--surface')), p = net.p, lijst = [];
      labels = [];
      if (!H) lijst.push({ w1: p[0], w2: p[1], b: p[2], kleur: I, dikte: 5, nr: '' });
      else if (net.lin) {
        // zonder knik is alles samen één gewogen som: tel de strepen op tot één grens
        let w1 = 0, w2 = 0, b = p[4 * H];
        for (let j = 0; j < H; j++) { const v = p[3 * H + j]; w1 += v * p[2 * j]; w2 += v * p[2 * j + 1]; b += v * p[2 * H + j]; }
        lijst.push({ w1, w2, b, kleur: I, dikte: 5, nr: '' });
      } else for (let j = 0; j < H; j++) {
        const v = p[3 * H + j];
        lijst.push({ w1: p[2 * j], w2: p[2 * j + 1], b: p[2 * H + j], kleur: v >= 0 ? A : Bk, dikte: Math.min(9, 2.5 + Math.abs(v) * 1.3), nr: String(j + 1) });
      }
      ctx.setLineDash([16, 10]);
      const geplaatst = [];
      zichtbaar = 0;
      lijst.forEach(l => {
        const g = grens(l.w1, l.w2, l.b); if (!g) return;
        zichtbaar++;
        const a = naarCanvas(g[0]), c = naarCanvas(g[1]);
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(' + P.join(',') + ',0.85)'; ctx.lineWidth = l.dikte + 5;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
        ctx.strokeStyle = 'rgb(' + l.kleur.join(',') + ')'; ctx.lineWidth = l.dikte;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
        if (l.nr) {
          let mx = 0, my = 0, beste = -1;
          for (let t = 0.12; t <= 0.89; t += 0.0385) {
            const qx = a[0] + (c[0] - a[0]) * t, qy = a[1] + (c[1] - a[1]) * t;
            if (qx < 30 || qy < 30 || qx > S - 30 || qy > S - 30) continue;
            const d = geplaatst.reduce((m, q) => Math.min(m, Math.hypot(q[0] - qx, q[1] - qy)), 1e9);
            if (d > beste) { beste = d; mx = qx; my = qy; }
          }
          if (beste < 0) { mx = (a[0] + c[0]) / 2; my = (a[1] + c[1]) / 2; }
          geplaatst.push([mx, my]);
          labels.push({ mx, my, nr: l.nr, kleur: l.kleur });
        }
      });
      ctx.setLineDash([]);
    }
    function uitleg() {
      const u = $('#net-uitleg');
      if (!strepen.checked) { u.textContent = 'Zet de strepen aan om te zien welke grens elk neuron trekt.'; return; }
      if (!H && !zichtbaar) { u.textContent = 'De streep van het ene neuron ligt nu buiten het vierkant, dus het neuron zegt overal hetzelfde.' + (n && soort !== 'groepen' ? ' Een rechte streep die deze punten scheidt bestaat niet; daarom komt de training niet verder.' : ''); return; }
      if (H && net.lin) { u.textContent = 'Zonder activatiefunctie is elk verborgen neuron gewoon een gewogen som. Sommen van sommen blijven een som, dus alle strepen tellen samen op tot één rechte grens' + (zichtbaar ? ': de zwarte gestreepte lijn.' : '. Die ligt nu zelfs buiten het vierkant, dus het netwerk zegt overal hetzelfde.') + ' Hoeveel neuronen je ook neemt: dit netwerk kan niet meer dan één neuron.'; return; }
      u.textContent = H
        ? 'Elke gestreepte lijn is de grens van één verborgen neuron, genummerd zoals in het schema. Aan de ene kant van zijn streep is het neuron actief, aan de andere kant niet. De uitvoer weegt die ' + H + ' ja/nee-signalen tegen elkaar af. Blauwe strepen duwen richting blauw, oranje richting oranje; dikker betekent zwaarder.'
        : 'De gestreepte lijn is de grens van het ene neuron: aan de ene kant zegt het blauw, aan de andere oranje. Meer dan één rechte streep heeft dit model niet.';
    }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } run.textContent = n ? 'Train verder' : 'Start training'; }
    function reset(nieuw) {
      stop(); if (nieuw) zaad += 7;
      net = new Net(H, rng(zaad), !knik.checked); knik.disabled = !H; n = 0; max = 1200; diagram(); teken(); run.textContent = 'Start training';
    }
    function lus() {
      for (let k = 0; k < 4; k++) { net.stap(data, 0.05); n++; }
      const m = teken();
      if (n >= max || (m.acc === 1 && m.loss < 0.04)) { max = n + 1200; raf = null; stop(); return; }
      raf = requestAnimationFrame(lus);
    }
    soort = seg($('#net-data'), v => { soort = v; data = maakData(v); reset(false); });
    H = +seg($('#net-h'), v => { H = +v; reset(false); });
    data = maakData(soort);
    run.addEventListener('click', () => { if (raf) { stop(); return; } run.textContent = 'Pauze'; raf = requestAnimationFrame(lus); });
    $('#net-reset').addEventListener('click', () => reset(true));
    strepen.addEventListener('change', teken);
    knik.addEventListener('change', () => reset(false));
    reset(false);
    return { stop, redraw: teken };
  });

  /* ---------- 6: backpropagation ---------- */
  lab('backpropagation', () => {
    const X0 = [1, 0.5], DOEL = 1, LR = 2;
    const BEGIN = [0.4, -0.6, 0.7, 0.2, -0.5, 0.3]; // x1→h1, x2→h1, x1→h2, x2→h2, h1→o, h2→o
    const SM = smal(), BW = SM ? 400 : 640, BH = SM ? 332 : 300;
    const s = svg('svg', { viewBox: '0 0 ' + BW + ' ' + BH, class: 'diagram', role: 'img', 'aria-label': 'Netwerk met twee invoeren, twee verborgen neuronen en één uitvoer; op de lijnen staan de gewichten.' }, $('#bp-diagram'));
    const K = SM ? { x1: [46, 80], x2: [46, 220], h1: [196, 80], h2: [196, 220], o: [330, 150] }
      : { x1: [90, 80], x2: [90, 220], h1: [290, 80], h2: [290, 220], o: [480, 150] };
    const E = [['x1', 'h1', 0.5, -9, 0], ['x2', 'h1', 0.3, 14, 34], ['x1', 'h2', 0.3, -4, 34], ['x2', 'h2', 0.5, 19, 0], ['h1', 'o', 0.5, -9, 0], ['h2', 'o', 0.5, 19, 0]];
    const lijnen = E.map(e => svg('line', { x1: K[e[0]][0], y1: K[e[0]][1], x2: K[e[1]][0], y2: K[e[1]][1], 'stroke-linecap': 'round' }, s));
    const labels = E.map(e => { const a = K[e[0]], b = K[e[1]]; return svg('text', { x: a[0] + (b[0] - a[0]) * e[2] + e[4], y: a[1] + (b[1] - a[1]) * e[2] + e[3], 'text-anchor': 'middle', class: 'lbl halo' }, s); });
    const knoop = {};
    Object.keys(K).forEach(k => {
      svg('circle', { cx: K[k][0], cy: K[k][1], r: 27, class: 'f-surface s-ink', 'stroke-width': 2 }, s);
      knoop[k] = svg('text', { x: K[k][0], y: K[k][1] + 5, 'text-anchor': 'middle', class: 'big' }, s);
    });
    svg('text', { x: K.x1[0], y: 38, 'text-anchor': 'middle', text: 'invoer' }, s); svg('text', { x: K.h1[0], y: 38, 'text-anchor': 'middle', text: 'verborgen laag' }, s); svg('text', { x: K.o[0], y: 108, 'text-anchor': 'middle', text: 'uitvoer' }, s);
    // het gewenste antwoord: rechts van de uitvoer (breed) of eronder (smal)
    const G = SM ? [330, 290] : [596, 150];
    const fout = svg('g', {}, s);
    let foutTekst;
    if (SM) {
      svg('line', { x1: 330, y1: 182, x2: 330, y2: 258, class: 's-loss', 'stroke-width': 3, 'stroke-dasharray': '4 3' }, fout);
      foutTekst = svg('text', { x: 322, y: 226, 'text-anchor': 'end', class: 'lbl', style: 'fill:var(--loss);font-weight:600' }, fout);
    } else {
      svg('line', { x1: 512, y1: 150, x2: 560, y2: 150, class: 's-loss', 'stroke-width': 3, 'stroke-dasharray': '4 3' }, fout);
      foutTekst = svg('text', { x: 536, y: 138, 'text-anchor': 'middle', class: 'lbl', style: 'fill:var(--loss);font-weight:600' }, fout);
    }
    svg('circle', { cx: G[0], cy: G[1], r: 27, class: 'f-none s-good', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, s);
    svg('text', { x: G[0], y: G[1] + 5, 'text-anchor': 'middle', class: 'big', text: '1,00' }, s);
    if (SM) svg('text', { x: G[0] - 36, y: G[1] + 4, 'text-anchor': 'end', text: 'gewenst' }, s);
    else svg('text', { x: G[0], y: 108, 'text-anchor': 'middle', text: 'gewenst' }, s);
    const richting = svg('text', SM ? { x: 150, y: 324, 'text-anchor': 'middle', class: 'lbl' } : { x: 290, y: 284, 'text-anchor': 'middle', class: 'lbl' }, s);

    let W, fase, ronde, hist, R, oud;
    function reken() {
      const h1 = sig(W[0] * X0[0] + W[1] * X0[1]), h2 = sig(W[2] * X0[0] + W[3] * X0[1]), o = sig(W[4] * h1 + W[5] * h2);
      const dO = (o - DOEL) * o * (1 - o), d1 = dO * W[4] * h1 * (1 - h1), d2 = dO * W[5] * h2 * (1 - h2);
      return { h1, h2, o, g: [d1 * X0[0], d1 * X0[1], d2 * X0[0], d2 * X0[1], dO * h1, dO * h2] };
    }
    const UITLEG = [
      'Het netwerk begint met willekeurige gewichten. We stoppen er één voorbeeld in: invoer 1 en 0,5. Het gewenste antwoord is 1.',
      'Vooruit: elk neuron weegt zijn invoeren, telt op en geeft een waarde door. De waarden stromen van links naar rechts tot er een uitvoer is.',
      'Fout meten: de uitvoer wordt vergeleken met het gewenste antwoord. Het verschil is de fout die verdeeld moet worden.',
      'Terug: de fout reist van rechts naar links. Elke verbinding krijgt schuld naar rato van haar bijdrage. Dikke rode lijnen dragen de meeste schuld. De twee verbindingen naar de uitvoer krijgen het meest; die werken er rechtstreeks op.',
      'Bijstellen: elk gewicht schuift een stukje in de richting die de fout verkleint. Gewichten met veel schuld veranderen het meest. De waarden in de bolletjes zijn opnieuw uitgerekend: de uitvoer is al iets naar 1 opgeschoven.'
    ];
    const KNOP = ['Stap 1: vooruit rekenen', 'Stap 2: fout meten', 'Stap 3: schuld terugsturen', 'Stap 4: gewichten bijstellen', 'Volgende ronde: weer vooruit'];
    function render() {
      R = reken();
      const gmax = Math.max.apply(null, R.g.map(Math.abs));
      knoop.x1.textContent = '1,00'; knoop.x2.textContent = '0,50';
      knoop.h1.textContent = fase >= 1 ? nl(R.h1, 2) : '?'; knoop.h2.textContent = fase >= 1 ? nl(R.h2, 2) : '?'; knoop.o.textContent = fase >= 1 ? nl(R.o, 2) : '?';
      fout.setAttribute('visibility', fase >= 2 ? 'visible' : 'hidden');
      foutTekst.textContent = 'fout ' + nl(DOEL - R.o, 2);
      lijnen.forEach((l, i) => {
        if (fase === 3) { l.setAttribute('class', 's-loss'); l.setAttribute('stroke-width', 1.5 + Math.abs(R.g[i]) / gmax * 9); labels[i].textContent = 'schuld ' + nl(Math.abs(R.g[i]), 3); }
        else { l.setAttribute('class', W[i] >= 0 ? 's-a' : 's-b'); l.setAttribute('stroke-width', 1 + Math.abs(W[i]) * 4); labels[i].textContent = fase === 4 && oud ? nl(oud[i], 2) + ' → ' + nl(W[i], 2) : nl(W[i], 2); }
      });
      richting.textContent = fase === 1 ? 'rekenrichting: van links naar rechts →' : fase === 3 ? '← de schuld reist van rechts naar links' : '';
      $$('#bp-stappen li').forEach((li, i) => { li.className = fase === i + 1 ? 'actief' : fase > i + 1 ? 'gedaan' : ''; });
      $('#bp-uitleg').textContent = UITLEG[fase];
      $('#bp-volgende').textContent = KNOP[fase];
      $('#bp-ronde').textContent = ronde;
      $('#bp-o').textContent = fase >= 1 ? nl(R.o, 2) : '–';
      const box = $('#bp-rondes'); box.textContent = '';
      hist.slice(-40).forEach(e => { const b = document.createElement('i'); b.style.height = Math.max(3, e / 0.55 * 100) + '%'; b.title = 'fout ' + nl(e, 2); box.appendChild(b); });
    }
    const werkBij = () => { const g = reken().g; oud = W.slice(); W = W.map((w, i) => w - LR * g[i]); };
    function reset() { W = BEGIN.slice(); fase = 0; ronde = 1; hist = []; oud = null; render(); }
    $('#bp-volgende').addEventListener('click', () => {
      if (fase === 4) { ronde++; fase = 1; }
      else { fase++; if (fase === 2) hist.push(DOEL - reken().o); if (fase === 4) werkBij(); }
      render();
    });
    $('#bp-snel').addEventListener('click', () => {
      if (fase < 2) hist.push(DOEL - reken().o);
      if (fase < 4) werkBij();
      for (let i = 0; i < 20; i++) { ronde++; hist.push(DOEL - reken().o); werkBij(); }
      fase = 4; render();
    });
    $('#bp-reset').addEventListener('click', reset);
    reset();
  });

  /* ---------- 7: generaliseren ---------- */
  lab('generaliseren', () => {
    const r = rng(194), f = x => 0.55 * Math.sin(2.8 * x) + 0.25 * x;
    const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
    const weinig = [], test = [];
    for (let i = 0; i < 10; i++) { const x = -0.92 + i * 1.84 / 9 + (r() - 0.5) * 0.08; weinig.push([x, f(x) + 0.13 * gauss()]); }
    for (let i = 0; i < 10; i++) { const x = -0.86 + r() * 1.72; test.push([x, f(x) + 0.13 * gauss()]); }
    // dezelfde tien plus dertig extra oefenpunten uit dezelfde bron, met dezelfde ruis
    const veel = weinig.slice();
    for (let i = 0; i < 30; i++) { const x = -0.95 + r() * 1.9; veel.push([x, f(x) + 0.13 * gauss()]); }
    let train = weinig;
    function fit(d) {
      const n = d + 1, A = [];
      for (let j = 0; j < n; j++) { A.push(new Array(n + 1).fill(0)); for (let k = 0; k < n; k++) A[j][k] = train.reduce((s, p) => s + Math.pow(p[0], j + k), 0); A[j][n] = train.reduce((s, p) => s + p[1] * Math.pow(p[0], j), 0); }
      for (let c = 0; c < n; c++) {
        let piv = c; for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[piv][c])) piv = i;
        const tmp = A[c]; A[c] = A[piv]; A[piv] = tmp;
        for (let i = c + 1; i < n; i++) { const m = A[i][c] / A[c][c]; for (let k = c; k <= n; k++) A[i][k] -= m * A[c][k]; }
      }
      const co = new Array(n).fill(0);
      for (let i = n - 1; i >= 0; i--) { let v = A[i][n]; for (let k = i + 1; k < n; k++) v -= A[i][k] * co[k]; co[i] = v / A[i][i]; }
      return co;
    }
    const evalp = (co, x) => co.reduce((s, c, i) => s + c * Math.pow(x, i), 0);
    const rmse = (co, set) => Math.sqrt(set.reduce((s, p) => s + Math.pow(evalp(co, p[0]) - p[1], 2), 0) / set.length);
    let alle, best;
    function bereken() {
      alle = []; for (let d = 1; d <= 9; d++) { const co = fit(d); alle[d] = { co, tr: rmse(co, train), te: rmse(co, test) }; }
      best = 1; for (let d = 2; d <= 9; d++) if (alle[d].te < alle[best].te) best = d;
    }
    bereken();

    const p = plot($('#gen-plot'), { W: smal() ? 400 : 560, H: smal() ? 340 : 320, xmin: -1.05, xmax: 1.05, ymin: -1.3, ymax: 1.3, xt: [-1, -0.5, 0, 0.5, 1], yt: [-1, -0.5, 0, 0.5, 1], fx: t => nl(t, 1), fy: t => nl(t, 1), xl: 'invoer', yl: 'uitkomst', label: 'Oefenpunten, tien tentamenpunten en de kromme van het model.', m: { l: 50 } });
    const cp = svg('clipPath', { id: 'clip-gen' }, p.s);
    svg('rect', { x: p.sx(-1.05), y: p.sy(1.3), width: p.sx(1.05) - p.sx(-1.05), height: p.sy(-1.3) - p.sy(1.3) }, cp);
    const kromme = svg('path', { class: 's-ink f-none', 'stroke-width': 2.5, 'clip-path': 'url(#clip-gen)' }, p.s);
    const gTest = svg('g', {}, p.s);
    test.forEach(q => svg('rect', { x: p.sx(q[0]) - 5.5, y: p.sy(q[1]) - 5.5, width: 11, height: 11, rx: 1.5, class: 'f-b' }, gTest));
    const gTrain = svg('g', {}, p.s);
    const tekenTrain = () => { gTrain.textContent = ''; train.forEach(q => svg('circle', { cx: p.sx(q[0]), cy: p.sy(q[1]), r: train.length > 10 ? 5 : 6, class: 'f-a' }, gTrain)); };
    tekenTrain();
    const sd = $('#gen-d'), cb = $('#gen-test');
    function render() {
      const d = +sd.value, a = alle[d];
      $('#gen-d-out').textContent = d + (d === 1 ? ' · rechte lijn' : ' · tot ' + (d - 1) + (d === 2 ? ' bocht' : ' bochten'));
      let pad = '';
      for (let i = 0; i <= 200; i++) { const x = -1.05 + i * 2.1 / 200, y = Math.max(-4, Math.min(4, evalp(a.co, x))); pad += (i ? 'L' : 'M') + p.sx(x).toFixed(1) + ' ' + p.sy(y).toFixed(1); }
      kromme.setAttribute('d', pad);
      gTest.setAttribute('visibility', cb.checked ? 'visible' : 'hidden');
      $('#gen-tr').textContent = nl(a.tr, 2); $('#gen-tr-m span').style.transform = 'scaleX(' + Math.min(1, a.tr / 0.5) + ')';
      $('#gen-te').textContent = cb.checked ? nl(a.te, 2) : 'verborgen'; $('#gen-te-m span').style.transform = 'scaleX(' + (cb.checked ? Math.min(1, a.te / 0.5) : 0) + ')';
      const msg = $('#gen-msg'); let t, soort = '';
      if (!cb.checked) t = 'Zonder tentamen zie je alleen de oefenfout. Die daalt bij elke stap, dus het lijkt alsof buigzamer altijd beter is.';
      else if (d === best) { t = 'Hier is de fout op het tentamen het kleinst. Het model volgt het patroon en negeert de toevallige afwijkingen.'; soort = ' goed'; }
      else if (a.te <= alle[best].te * 1.2) t = 'De tentamenfout ligt hier vrijwel even laag als bij de beste stand. Het model volgt het patroon.';
      else if (d < best) t = 'Underfitting: het model is te stijf en mist de golf in de data. Het scoort matig op oefenvragen én tentamen.';
      else if (a.te > alle[best].te * 1.4) { t = 'Overfitting: de kromme raakt bijna elk oefenpunt, maar slingert ertussen alle kanten op. Op het tentamen gaat het mis.'; soort = ' fout'; }
      else t = 'De oefenfout daalt nog, maar de tentamenfout begint op te lopen. Het model gaat toevalligheden volgen.';
      if (cb.checked && train.length > 10 && d >= 7) t += ' Met veertig oefenpunten kan zelfs dit buigzame model ze niet meer allemaal raken. Het wordt gedwongen het patroon te volgen, en de tentamenfout blijft laag.';
      msg.className = 'melding' + soort; msg.textContent = t;
    }
    sd.addEventListener('input', render); cb.addEventListener('change', render);
    seg($('#gen-n'), v => { train = v === '40' ? veel : weinig; bereken(); tekenTrain(); render(); });
    render();
  });
})();
