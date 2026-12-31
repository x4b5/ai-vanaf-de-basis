/* De rekenmodellen in de uitklapbare verdieping, en de knop die alle verdieping opent of sluit.
   Elk model vult een lege <div id="vd-…"> in index.html en rekent met de formule die erboven staat. */
(function () {
  'use strict';
  const { $, $$, svg, h, rng, nl, lab, plot, smal } = AI;
  let nr = 0;
  const heel = x => Math.round(x).toLocaleString('nl-NL');
  const cijfers = (x, n) => Number(x.toPrecision(n || 2)).toLocaleString('nl-NL', { maximumFractionDigits: 10 });
  const groot = x => { const s = [[1e15, 'biljard'], [1e12, 'biljoen'], [1e9, 'miljard'], [1e6, 'miljoen']].find(a => x >= a[0] * 0.9995); return s ? cijfers(x / s[0], 3) + ' ' + s[1] : heel(x); };
  const macht = e => '10' + String(e).replace(/./g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || '⁻');
  const gaussVan = r => () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  /* schuiven: [naam, min, max, stap, waarde, tekst bij een stand]; teken krijgt de standen, de lege grafiek en een regel tekst */
  function model(view, id, schuiven, teken) {
    lab(view, () => {
      const box = $('#' + id);
      if (!box) return null;
      const standen = schuiven.map(s => s[4]), veld = h('div', { class: 'vd-plot' }), uit = h('p', { class: 'melding', 'aria-live': 'polite' });
      const ververs = () => { veld.textContent = ''; uit.textContent = teken(standen, veld); };
      const knoppen = schuiven.map(([naam, min, max, stap, waarde, toon], i) => {
        const nm = 'vd-r' + (++nr), out = h('output', { for: nm, text: toon(waarde) }), inp = h('input', { type: 'range', id: nm, min, max, step: stap, value: waarde });
        inp.setAttribute('aria-valuetext', toon(waarde));
        inp.addEventListener('input', () => { standen[i] = +inp.value; out.textContent = toon(standen[i]); inp.setAttribute('aria-valuetext', toon(standen[i])); ververs(); });
        return h('label', { class: 'ctl', for: nm }, [h('span', { class: 'ctl-l' }, [h('span', { text: naam }), out]), inp]);
      });
      knoppen.concat(veld, uit).forEach(e => box.appendChild(e));
      ververs();
      return { redraw: ververs };
    });
  }
  const vlak = (veld, o) => plot(veld, Object.assign({ W: smal() ? 400 : 600, H: smal() ? 300 : 290, m: { l: smal() ? 82 : 72, r: 34 } }, o));
  function lijn(p, punten, klas, streep) {
    const d = punten.map((q, i) => (i ? 'L' : 'M') + p.sx(q[0]).toFixed(1) + ' ' + p.sy(q[1]).toFixed(1)).join(' ');
    return svg('path', Object.assign({ d, class: 'f-none ' + klas, 'stroke-width': 3, 'stroke-linejoin': 'round' }, streep ? { 'stroke-dasharray': streep } : {}), p.s);
  }
  const stip = (p, x, y, kleur) => svg('circle', { cx: p.sx(x), cy: p.sy(y), r: 7, style: 'fill:var(--' + kleur + ');stroke:var(--ink);stroke-width:2' }, p.s);
  const naam = (p, x, y, tekst, anker) => svg('text', { x: p.sx(x), y: p.sy(y), 'text-anchor': anker || 'start', class: 'lbl halo', text: tekst }, p.s);

  /* 1 · grens van Hoeffding met een eindige verzameling regels */
  const grens = (n, H) => Math.sqrt(Math.log(2 * H / 0.05) / (2 * n));
  model('regels-of-leren', 'vd-hoeffding', [
    ['Aantal voorbeelden', 1, 5, 0.05, Math.log10(20), v => heel(10 ** v)],
    ['Aantal regels om uit te kiezen', 0, 9, 0.05, Math.log10(11), v => groot(Math.round(10 ** v))]
  ], ([n, H], veld) => {
    const N = Math.round(10 ** n), K = Math.round(10 ** H), e = grens(N, K);
    const p = vlak(veld, { xmin: 1, xmax: 5, ymin: 0, ymax: 1, xt: [1, 2, 3, 4, 5], yt: [0, 0.25, 0.5, 0.75, 1], fx: t => heel(10 ** t), fy: t => nl(t * 100, 0) + '%', xl: 'aantal voorbeelden', yl: 'grootste verschil', label: 'De bovengrens op het verschil daalt als het aantal voorbeelden stijgt.' });
    lijn(p, reeks(81, i => [1 + i / 20, Math.min(1, grens(10 ** (1 + i / 20), K))]), 's-a');
    stip(p, n, Math.min(1, e), 'marker');
    return e >= 1 ? 'Met zo weinig voorbeelden en zo veel regels zegt de grens niets.' : 'Met 95% zekerheid scheelt het foutpercentage op nieuwe mails hoogstens ' + nl(e * 100, 1) + ' procentpunt met dat op de voorbeelden.';
  });

  /* 3 · convergentie op een kwadratisch dal */
  const stappen = rho => rho < 1e-9 ? 1 : Math.ceil(Math.log(1000) / -Math.log(rho));
  model('leren', 'vd-kappa', [['Conditiegetal κ', 0.05, 4, 0.01, Math.log10(38), v => heel(10 ** v)]], ([k], veld) => {
    const gd = q => stappen((q - 1) / (q + 1)), mo = q => { const w = Math.sqrt(q); return stappen((w - 1) / (w + 1)); }, K = Math.round(10 ** k);
    const p = vlak(veld, { xmin: 0, xmax: 4, ymin: 0, ymax: 5, xt: [0, 1, 2, 3, 4], yt: [0, 1, 2, 3, 4, 5], fx: t => heel(10 ** t), fy: t => heel(10 ** t), xl: 'conditiegetal κ', yl: 'aantal stappen', label: 'Aantal stappen tegen het conditiegetal. Gradient descent stijgt evenredig met kappa, momentum met de wortel ervan.' });
    const pt = f => reeks(80, i => 0.05 + i * 0.05).map(x => [x, Math.log10(Math.max(1, f(10 ** x)))]);
    lijn(p, pt(gd), 's-b'); lijn(p, pt(mo), 's-a', '8 5');
    naam(p, 2.55, 4.05, 'zonder momentum', 'end'); naam(p, 3.9, 1.1, 'met momentum', 'end');
    stip(p, k, Math.log10(gd(K)), 'b'); stip(p, k, Math.log10(mo(K)), 'a');
    return 'Bij κ = ' + heel(K) + ' kost gradient descent ' + heel(gd(K)) + ' stappen, en met momentum ' + heel(mo(K)) + '.';
  });

  /* 5 · lineaire stukken: diep (ondergrens op het maximum, Montúfar e.a.) tegen breed (exact maximum) */
  model('netwerk', 'vd-diepte', [['Aantal lagen van het diepe netwerk', 1, 8, 1, 3, v => String(v)]], ([L], veld) => {
    const par = l => 24 + 72 * (l - 1), breed = l => { const n = par(l) / 3; return 1 + n + n * (n - 1) / 2; }, diep = l => Math.pow(16, l - 1) * 37;
    const p = vlak(veld, { xmin: 1, xmax: 8, ymin: 1, ymax: 11, xt: [1, 2, 3, 4, 5, 6, 7, 8], yt: [1, 3, 5, 7, 9, 11], fy: macht, xl: 'aantal lagen van het diepe netwerk', yl: 'lineaire stukken', label: 'Het haalbare aantal lineaire stukken groeit exponentieel met de diepte en langzaam met de breedte.' });
    lijn(p, reeks(8, i => [i + 1, Math.log10(diep(i + 1))]), 's-a'); lijn(p, reeks(8, i => [i + 1, Math.log10(breed(i + 1))]), 's-b', '8 5');
    naam(p, 5.8, 9, 'diep', 'end'); naam(p, 7.6, 4.8, 'breed', 'end');
    stip(p, L, Math.log10(diep(L)), 'a'); stip(p, L, Math.log10(breed(L)), 'b');
    return L === 1 ? 'Met één laag zijn beide netwerken gelijk: 24 parameters en hoogstens 37 stukken.' : 'Met ' + par(L) + ' parameters in de verborgen lagen haalt één brede laag van ' + par(L) / 3 + ' neuronen hoogstens ' + heel(breed(L)) + ' stukken. Verdeeld over ' + L + ' lagen zijn er minstens ' + groot(diep(L)) + ' haalbaar.';
  });

  /* 6 · product van gelijke factoren */
  model('backpropagation', 'vd-ketting', [['Factor per laag', 0.25, 1.25, 0.01, 0.9, v => nl(v, 2)], ['Aantal lagen', 2, 100, 1, 50, v => String(v)]], ([a, L], veld) => {
    const e = l => l * Math.log10(a), knip = v => Math.max(-10, Math.min(10, v));
    const p = vlak(veld, { xmin: 0, xmax: 100, ymin: -10, ymax: 10, xt: [0, 25, 50, 75, 100], yt: [-10, -5, 0, 5, 10], fy: macht, xl: 'lagen terug vanaf de uitvoer', yl: 'grootte van de gradiënt', label: 'De gradiënt als functie van het aantal lagen terug, op een logaritmische schaal.' });
    lijn(p, [[0, 0], [100, 0]], 's-good', '6 5');
    lijn(p, reeks(101, l => [l, knip(e(l))]).filter((q, i, A) => !i || Math.abs(A[i - 1][1]) < 10), a < 1 ? 's-b' : a > 1 ? 's-loss' : 's-a');
    stip(p, L, knip(e(L)), 'marker');
    const f = Math.pow(a, L);
    return a === 1 ? 'Bij precies 1 komt de gradiënt onveranderd aan.' : 'Na ' + L + ' lagen is de gradiënt ' + (f < 1 ? (f < 1e-6 ? 'kleiner dan een miljoenste van' : cijfers(f) + ' keer') : (f > 1e6 ? 'meer dan een miljoen keer' : cijfers(f) + ' keer')) + ' wat hij bij de uitvoer was. ' + (f < 0.01 ? 'De eerste lagen leren vrijwel niets.' : f > 100 ? 'Eén stap gooit de gewichten vooraan in de war.' : 'Dat is nog werkbaar.');
  });

  /* 7 · bias en variantie, gesimuleerd met dezelfde kromme en ruis als het proefje in viz-fundament.js */
  const waar = x => 0.55 * Math.sin(2.8 * x) + 0.25 * x, RUIS = 0.13;
  function pas(xs, ys, graad) { // kleinste kwadraten via de normaalvergelijkingen
    const n = graad + 1, A = reeks(n, j => reeks(n + 1, k => xs.reduce((s, x, i) => s + (k < n ? Math.pow(x, j + k) : ys[i] * Math.pow(x, j)), 0)));
    for (let c = 0; c < n; c++) {
      let b = c; for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[b][c])) b = i;
      [A[c], A[b]] = [A[b], A[c]];
      for (let i = c + 1; i < n; i++) { const m = A[i][c] / A[c][c]; for (let k = c; k <= n; k++) A[i][k] -= m * A[c][k]; }
    }
    const w = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let v = A[i][n]; for (let k = i + 1; k < n; k++) v -= A[i][k] * w[k]; w[i] = v / A[i][i]; }
    return x => w.reduceRight((s, c) => s * x + c, 0);
  }
  const bvBewaard = {};
  function bv(n) {
    if (bvBewaard[n]) return bvBewaard[n];
    const g = gaussVan(rng(77 + n)), xs = reeks(n, i => -0.92 + i * 1.84 / (n - 1)), proef = reeks(37, i => -0.9 + i * 0.05), som = reeks(9, () => proef.map(() => [0, 0])), M = 200;
    for (let k = 0; k < M; k++) {
      const ys = xs.map(x => waar(x) + RUIS * g());
      for (let d = 1; d <= 9; d++) { const f = pas(xs, ys, d); proef.forEach((x, i) => { const v = f(x); som[d - 1][i][0] += v; som[d - 1][i][1] += v * v; }); }
    }
    return (bvBewaard[n] = som.map(rij => {
      let b = 0, v = 0; rij.forEach(([s, q], i) => { const m = s / M; b += (m - waar(proef[i])) ** 2; v += q / M - m * m; });
      b /= proef.length; v /= proef.length; return { b, v, t: b + v + RUIS * RUIS };
    }));
  }
  model('generaliseren', 'vd-bias', [['Aantal trainingspunten', 10, 60, 5, 10, v => String(v)], ['Buigzaamheid (graad van de kromme)', 1, 9, 1, 3, v => String(v)]], ([n, d], veld) => {
    const R = bv(n), l = v => Math.max(-6, Math.log10(v));
    const p = vlak(veld, { xmin: 1, xmax: 9, ymin: -6, ymax: 1, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9], yt: [-6, -4, -2, 0], fy: macht, xl: 'buigzaamheid', yl: 'kwadratische fout', label: 'Bias daalt en variantie stijgt met de buigzaamheid. De totale fout heeft een minimum daartussen.' });
    lijn(p, R.map((q, i) => [i + 1, l(q.b)]), 's-a', '8 5'); lijn(p, R.map((q, i) => [i + 1, l(q.v)]), 's-b', '3 5'); lijn(p, R.map((q, i) => [i + 1, l(q.t)]), 's-ink');
    naam(p, 4.2, l(R[3].b) + 0.45, 'bias²'); naam(p, 8.8, l(R[6].v) - 0.9, 'variantie', 'end'); naam(p, 8.8, l(R[8].t) + 0.35, 'totaal, met ruis', 'end');
    stip(p, d, l(R[d - 1].t), 'marker');
    const best = R.reduce((a, q, i) => q.t < R[a].t ? i : a, 0) + 1, q = R[d - 1];
    return 'Bij graad ' + d + ': bias² ' + cijfers(q.b) + ', variantie ' + cijfers(q.v) + ', totale fout ' + cijfers(q.t) + '. De laagste totale fout ligt bij ' + n + ' punten op graad ' + best + '. De ruis alleen is al 0,017.';
  });

  /* 9 · hoeken tussen willekeurige vectoren */
  const cosBewaard = {};
  function cosinussen(d) {
    if (cosBewaard[d]) return cosBewaard[d];
    const g = gaussVan(rng(900 + d));
    return (cosBewaard[d] = reeks(600, () => { let ab = 0, a = 0, b = 0; for (let i = 0; i < d; i++) { const x = g(), y = g(); ab += x * y; a += x * x; b += y * y; } return ab / Math.sqrt(a * b); }));
  }
  model('embeddings', 'vd-haaks', [['Aantal dimensies', 1, 10, 1, 1, v => heel(2 ** v)]], ([e], veld) => {
    const d = 2 ** e, C = cosinussen(d), B = 41, tel = new Array(B).fill(0);
    C.forEach(c => { tel[Math.min(B - 1, Math.floor((c + 1) / 2 * B))]++; });
    const top = Math.max(...tel) / 600, ym = Math.ceil(top * 10) / 10 + 0.02;
    const p = vlak(veld, { xmin: -1, xmax: 1, ymin: 0, ymax: ym, xt: [-1, -0.5, 0, 0.5, 1], yt: [0, Math.round(ym * 50) / 100], fx: t => nl(t, 1), fy: t => nl(t * 100, 0) + '%', xl: 'cosinusgelijkenis', yl: 'aandeel van de paren', label: 'Verdeling van de cosinusgelijkenis tussen willekeurige vectoren. Hoe meer dimensies, hoe smaller de piek rond nul.' });
    tel.forEach((t, i) => { if (t) { const x = -1 + 2 * i / B; svg('rect', { x: p.sx(x) + 0.5, width: p.sx(x + 2 / B) - p.sx(x) - 1, y: p.sy(t / 600), height: p.sy(0) - p.sy(t / 600), style: 'fill:var(--a)' }, p.s); } });
    const s = Math.sqrt(C.reduce((a, c) => a + c * c, 0) / 600), ver = C.filter(c => Math.abs(c) > 0.5).length;
    return 'Gemeten spreiding: ' + nl(s, 3) + '. Volgens 1/√d: ' + nl(1 / Math.sqrt(d), 3) + '. Van de 600 paren ' + (ver === 1 ? 'heeft er 1' : 'hebben er ' + ver) + ' een gelijkenis boven 0,5 of onder −0,5.';
  });

  /* 10 · softmax met temperatuur */
  model('volgend-woord', 'vd-temp', [['Temperatuur', 0.1, 3, 0.1, 1, v => nl(v, 1)]], ([T], veld) => {
    const Z = [['lager', 4], ['hoger', 2.8], ['anders', 1.9], ['ijl', 1.4], ['droog', 0.6], ['paars', -1.5]], g = Z.map(z => Math.exp((z[1] - 4) / T)), s = g.reduce((a, b) => a + b, 0), P = g.map(x => x / s);
    const W = smal() ? 400 : 600, H = 236, t = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot', role: 'img', 'aria-label': 'Kansen: ' + Z.map((z, i) => z[0] + ' ' + nl(P[i] * 100, 1) + ' procent').join(', ') }, veld);
    Z.forEach((z, i) => {
      const y = 8 + i * 38, b = P[i] * (W - 210);
      svg('text', { x: 66, y: y + 20, 'text-anchor': 'end', class: 'lbl', text: z[0] }, t);
      svg('rect', { x: 78, y, width: Math.max(1.5, b), height: 28, rx: 4, style: 'fill:var(--a)' }, t);
      svg('text', { x: 86 + b, y: y + 20, text: nl(P[i] * 100, 1) + '%  (score ' + nl(z[1], 1).replace('-', '−') + ')' }, t);
    });
    const E = -P.reduce((a, q) => a + (q > 0 ? q * Math.log2(q) : 0), 0);
    return 'Entropie: ' + nl(E, 2) + ' bit. Dat is evenveel twijfel als tussen ' + nl(2 ** E, 1) + ' even waarschijnlijke woorden. Het maximum bij zes woorden is ' + nl(Math.log2(6), 2) + ' bit.';
  });

  /* 11 · softmax met en zonder deling door de wortel van d */
  let wortel = null;
  function meetWortel() {
    const r = gaussVan(rng(1706)), top = z => { const m = Math.max(...z), g = z.map(x => Math.exp(x - m)); return 1 / g.reduce((a, b) => a + b, 0); };
    return reeks(10, e => {
      const d = 2 ** e; let met = 0, zonder = 0;
      for (let k = 0; k < 150; k++) {
        const q = reeks(d, r), z = reeks(8, () => { let s = 0; for (let i = 0; i < d; i++) s += q[i] * r(); return s; });
        zonder += top(z); met += top(z.map(x => x / Math.sqrt(d)));
      }
      return { met: met / 150, zonder: zonder / 150 };
    });
  }
  model('attention', 'vd-wortel', [['Lengte d van vraag en sleutel', 0, 9, 1, 6, v => heel(2 ** v)]], ([e], veld) => {
    wortel = wortel || meetWortel();
    const p = vlak(veld, { xmin: 0, xmax: 9, ymin: 0, ymax: 1, xt: [0, 3, 6, 9], yt: [0, 0.25, 0.5, 0.75, 1], fx: t => heel(2 ** t), fy: t => nl(t * 100, 0) + '%', xl: 'lengte d', yl: 'grootste gewicht', label: 'Zonder deling loopt het grootste aandachtsgewicht op naar honderd procent. Met deling blijft het ongeveer gelijk.' });
    lijn(p, wortel.map((q, i) => [i, q.zonder]), 's-b'); lijn(p, wortel.map((q, i) => [i, q.met]), 's-a', '8 5');
    naam(p, 4.2, 0.86, 'zonder deling', 'end'); naam(p, 8.8, wortel[8].met + 0.06, 'met deling', 'end');
    stip(p, e, wortel[e].zonder, 'b'); stip(p, e, wortel[e].met, 'a');
    return 'Bij d = ' + heel(2 ** e) + ' krijgt de best passende sleutel gemiddeld ' + nl(wortel[e].zonder * 100, 0) + '% van de aandacht zonder deling, en ' + nl(wortel[e].met * 100, 0) + '% met deling.';
  });

  /* 12 · C = 6ND en D = 20N */
  model('training', 'vd-schaal', [['Rekenbudget in bewerkingen', 21, 27, 0.01, Math.log10(5.88e23), v => { const m = 10 ** (v % 1); return nl(m, 1) + ' × ' + macht(Math.floor(v)); }]], ([c], veld) => {
    const C = 10 ** c, N = Math.sqrt(C / 120), D = 20 * N, lg = Math.log10;
    const p = vlak(veld, { H: smal() ? 340 : 330, xmin: 9, xmax: 13, ymin: 10, ymax: 15, xt: [9, 10, 11, 12, 13], yt: [10, 11, 12, 13, 14, 15], fx: macht, fy: macht, xl: 'parameters N', yl: 'trainingstokens D', label: 'Bij een vast budget kun je kiezen tussen meer parameters en meer tokens. De beste verdeling ligt op de lijn van twintig tokens per parameter.' });
    const lijst = reeks(161, i => 9 + i / 40), binnen = q => q[1] >= 10 && q[1] <= 15;
    lijn(p, lijst.map(x => [x, x + lg(20)]).filter(binnen), 's-good', '8 5'); lijn(p, lijst.map(x => [x, c - lg(6) - x]).filter(binnen), 's-a');
    naam(p, 12.75, 14.45, '20 tokens per parameter', 'end');
    [['Chinchilla', 70e9, 1.4e12], ['GPT-3', 175e9, 3e11]].forEach(([t, x, y]) => { stip(p, lg(x), lg(y), 'draaiknop'); naam(p, lg(x) + 0.12, lg(y) - 0.16, t); });
    svg('circle', { cx: p.sx(lg(N)), cy: p.sy(lg(D)), r: 11, class: 'f-none s-ink', 'stroke-width': 3 }, p.s);
    return 'De beste verdeling volgens de vuistregel: ' + groot(N) + ' parameters en ' + groot(D) + ' tokens. De blauwe lijn toont alle andere verdelingen met hetzelfde rekenwerk.';
  });

  /* 13 · geheugen van de KV-cache */
  model('context', 'vd-kv', [['Tokens in het gesprek', 10, 17, 0.1, 13, v => heel(2 ** v)], ['Stellen sleutels en waarden per laag', 0, 5, 1, 5, v => String(2 ** v)]], ([e, g], veld) => {
    const gb = (n, k) => 2 * 32 * 128 * k * n * 2 / 1e9, n = Math.round(2 ** e), k = 2 ** g, ym = 70;
    const p = vlak(veld, { xmin: 0, xmax: 131072, ymin: 0, ymax: ym, xt: [0, 32768, 65536, 98304, 131072], yt: [0, 14, 35, 70], fx: t => t ? heel(t / 1000) + 'k' : '0', xl: 'tokens in het gesprek', yl: 'gigabyte', label: 'Het geheugen groeit evenredig met de lengte van het gesprek.' });
    lijn(p, [[0, 14], [131072, 14]], 's-b', '8 5'); naam(p, 129000, 16.5, 'het model zelf: 14 GB', 'end');
    lijn(p, [[0, 0], [131072, gb(131072, k)]], 's-a'); stip(p, n, gb(n, k), 'marker');
    const kruis = 14 / gb(1, k);
    return 'Dit gesprek neemt ' + cijfers(gb(n, k), 3) + ' GB in. ' + (kruis > 1e6 ? 'Pas ver voorbij een miljoen tokens' : 'Vanaf ' + heel(Math.round(kruis / 100) * 100) + ' tokens') + ' vraagt het gesprek meer geheugen dan het model zelf.';
  });

  /* 14 · verzadiging in BM25 */
  model('rag', 'vd-bm25', [['Hoe vaak het woord voorkomt', 0, 20, 1, 3, v => v + ' keer'], ['Lengte van het fragment', 0.25, 4, 0.25, 1, v => nl(v, 2) + ' × gemiddeld']], ([f, r], veld) => {
    const w = (x, l) => x * 2.2 / (x + 1.2 * (0.25 + 0.75 * l));
    const p = vlak(veld, { xmin: 0, xmax: 20, ymin: 0, ymax: 2.4, xt: [0, 5, 10, 15, 20], yt: [0, 1, 2], xl: 'aantal keer dat het woord voorkomt', yl: 'bijdrage aan de score', label: 'De bijdrage stijgt eerst snel en vlakt daarna af.' });
    lijn(p, [[0, 2.2], [20, 2.2]], 's-good', '6 5'); lijn(p, reeks(81, i => [i / 4, w(i / 4, r)]), 's-a'); stip(p, f, w(f, r), 'marker');
    return 'Bijdrage: ' + nl(w(f, r), 2) + ' van hoogstens 2,20. Eén keer voorkomen levert hier al ' + nl(w(1, r), 2) + ' op.';
  });

  /* 15 · opstapelende fouten, met en zonder controle */
  model('agents', 'vd-stappen', [['Kans dat één stap goed gaat', 0.8, 0.999, 0.001, 0.95, v => nl(v * 100, 1) + '%'], ['Kans dat een fout wordt opgemerkt', 0, 1, 0.05, 0.8, v => nl(v * 100, 0) + '%'], ['Aantal stappen', 1, 100, 1, 20, v => String(v)]], ([k, c, n], veld) => {
    const q = k + (1 - k) * c * k;
    const p = vlak(veld, { xmin: 0, xmax: 100, ymin: 0, ymax: 1, xt: [0, 20, 40, 60, 80, 100], yt: [0, 0.25, 0.5, 0.75, 1], fy: t => nl(t * 100, 0) + '%', xl: 'aantal stappen', yl: 'kans op succes', label: 'De kans dat een hele taak lukt daalt met het aantal stappen. Met controle daalt hij langzamer.' });
    lijn(p, reeks(101, i => [i, k ** i]), 's-b', '8 5'); lijn(p, reeks(101, i => [i, q ** i]), 's-a');
    stip(p, n, k ** n, 'b'); stip(p, n, q ** n, 'a');
    return 'Na ' + n + (n === 1 ? ' stap' : ' stappen') + ' lukt de taak in ' + nl(k ** n * 100, 0) + '% van de gevallen zonder controle (oranje, gestreept) en in ' + nl(q ** n * 100, 0) + '% met controle (blauw).';
  });

  /* ---------- alle verdieping open of dicht; de keuze geldt voor alle hoofdstukken ---------- */
  function knoppen() {
    const KEY = 'ai-vanaf-de-basis-diep', alle = $$('details.diep'), regels = [];
    let open = false;
    try { open = localStorage.getItem(KEY) === '1'; } catch (e) { /* geen opslag beschikbaar */ }
    const toon = () => regels.forEach(b => { b.textContent = open ? 'Klap alle verdieping dicht' : 'Klap alle verdieping open'; b.setAttribute('aria-pressed', String(open)); });
    $$('.view.chapter').forEach(v => {
      if (!$('details.diep', v)) return;
      const b = h('button', { type: 'button', class: 'btn' });
      b.addEventListener('click', () => {
        const oud = b.getBoundingClientRect().top;
        open = !open; alle.forEach(d => { d.open = open; }); toon();
        window.scrollBy(0, b.getBoundingClientRect().top - oud);
        try { localStorage.setItem(KEY, open ? '1' : '0'); } catch (e) { /* idem */ }
      });
      regels.push(b);
      $('.ch-head', v).insertAdjacentElement('afterend', h('div', { class: 'leeswijzer' }, [h('p', { text: 'De gewone tekst kun je volgen zonder voorkennis. De wiskunde en de vakliteratuur staan ingeklapt.' }), b]));
    });
    if (open) alle.forEach(d => { d.open = true; });
    toon();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', knoppen); else knoppen();
})();
