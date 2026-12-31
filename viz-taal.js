/* Labs van deel 2: tokens, embeddings, volgend woord, attention, training. */
(function () {
  'use strict';
  const { $, $$, svg, h, rng, nl, reduced, lab, seg, smal } = AI;

  // de veertig zinnetjes waarop het mini-taalmodel (hfst 10) en de contextburen (hfst 9) leren
  const ZINNEN40 = ['de kat zit op de mat', 'de kat slaapt op de bank', 'de hond ligt op de mat', 'de hond rent door de tuin', 'de kat rent door het huis',
    'het kind speelt in de tuin', 'het kind leest een boek', 'de vrouw leest een boek op de bank', 'de man drinkt koffie in de tuin', 'de vrouw drinkt thee in het huis',
    'de hond ziet de kat', 'de kat ziet de vogel', 'de vogel zit in de boom', 'de vogel zingt in de tuin', 'het kind ziet de hond',
    'de man fietst naar het werk', 'de vrouw fietst naar de stad', 'het kind loopt naar school', 'de hond loopt naar de man', 'de kat loopt naar het kind',
    'de man leest de krant', 'de zon schijnt in de tuin', 'de zon schijnt op het huis', 'de boom staat in de tuin', 'het boek ligt op de bank',
    'de krant ligt op de mat', 'de man zit op de bank', 'de vrouw zit in de tuin', 'het kind slaapt in het huis', 'de hond slaapt op de bank',
    'de vogel ziet de zon', 'de kat drinkt melk', 'het kind drinkt melk in de tuin', 'de man ziet de vrouw', 'de vrouw ziet het kind',
    'de fiets staat in de tuin', 'de man fietst door de stad', 'de hond rent naar de boom', 'het kind speelt met de hond', 'de kat speelt met het kind'];

  /* ---------- 8: tokenizer ---------- */
  lab('tokens', () => {
    const VOCAB = ('de het een en van is in op te dat die voor met niet zijn er aan om ook als maar bij of uit nog naar dan wat hoe wel kan ik je we ze hij zij dit ' +
      'wordt heeft worden door over tot meer veel geen al nu zo zit ligt loopt gaat komt ziet doet maakt zegt weet ' +
      'woord woorden volgende model modellen taal tekst zin kunst matig intelligent intelligentie voorspel voorspelt leren leert neur aal netwerk computer reken ' +
      'getal getallen token tokens mens mensen kat hond huis fiets water dag nacht jaar tijd werk school stad land nederland amsterdam maastricht mat tuin boek ' +
      'ge ver be ont on her heid lijk lijke ing ingen ste tje isch ische aar ig ige loos baar schap achtig ie atie iteit eer eren eerd ' +
      'af mee toe weg lang kort groot klein nieuw oud goed vraag antwoord machine data kennis').split(' ');
    const IDX = new Map(); VOCAB.forEach((t, i) => { if (!IDX.has(t)) IDX.set(t, 200 + i * 37 % 9000 + i); });
    const letterId = ch => { const c = ch.toLowerCase().charCodeAt(0); return c >= 97 && c <= 122 ? 30 + c - 97 : 60 + c % 120; };
    function tokenize(tekst) {
      const delen = tekst.match(/[A-Za-zÀ-ÿ]+|\d|[^\sA-Za-zÀ-ÿ\d]/g) || [], uit = [];
      delen.forEach(deel => {
        if (!/[A-Za-zÀ-ÿ]/.test(deel)) { uit.push({ t: deel, id: letterId(deel), eerste: true }); return; }
        const laag = deel.toLowerCase(); let i = 0;
        while (i < laag.length) {
          let len = Math.min(14, laag.length - i), gevonden = false;
          for (; len >= 2; len--) if (IDX.has(laag.substr(i, len))) { gevonden = true; break; }
          if (!gevonden) len = 1;
          uit.push({ t: deel.substr(i, len), id: gevonden ? IDX.get(laag.substr(i, len)) : letterId(laag[i]), eerste: i === 0 });
          i += len;
        }
      });
      return uit;
    }
    const inp = $('#tok-in');
    function render() {
      const toks = tokenize(inp.value), box = $('#tok-uit');
      box.textContent = '';
      toks.forEach((t, i) => box.appendChild(h('span', { class: 'chip t' + (i % 4) + (t.eerste && i ? ' nieuw-woord' : '') }, [h('b', { text: t.t }), h('small', { text: t.id })])));
      if (!toks.length) box.appendChild(h('span', { class: 'melding', text: 'Typ iets om het in tokens te knippen.' }));
      $('#tok-tekens').textContent = inp.value.length;
      $('#tok-aantal').textContent = toks.length;
      $('#tok-ids').textContent = toks.length ? '[' + toks.map(t => t.id).join(', ') + ']' : '[ ]';
    }
    inp.addEventListener('input', render);
    $$('[data-tok]').forEach(b => b.addEventListener('click', () => { inp.value = b.getAttribute('data-tok'); render(); }));
    render();
  });

  /* ---------- 8b: Byte Pair Encoding ---------- */
  lab('tokens', () => {
    const OEFEN = [['werken', 6], ['werkt', 5], ['gewerkt', 2], ['spelen', 5], ['speelt', 4], ['gespeeld', 2], ['maken', 6], ['maakt', 4], ['gemaakt', 3],
      ['lopen', 4], ['loopt', 3], ['gelopen', 2], ['kopen', 3], ['koopt', 2], ['verkopen', 2]];
    let woorden, merges;
    function paren() {
      const tel = new Map();
      woorden.forEach(w => { for (let i = 0; i < w.st.length - 1; i++) { const k = w.st[i] + '\u0001' + w.st[i + 1]; tel.set(k, (tel.get(k) || 0) + w.n); } });
      return Array.from(tel, ([k, n]) => { const d = k.split('\u0001'); return { a: d[0], b: d[1], n }; })
        .sort((x, y) => y.n - x.n || (x.a + x.b).length - (y.a + y.b).length || (x.a + x.b < y.a + y.b ? -1 : 1));
    }
    function voegSamen(st, a, b) {
      const uit = [];
      for (let i = 0; i < st.length; i++) { if (i < st.length - 1 && st[i] === a && st[i + 1] === b) { uit.push(a + b); i++; } else uit.push(st[i]); }
      return uit;
    }
    function knip(woord) { let st = woord.toLowerCase().split(''); merges.forEach(m => { st = voegSamen(st, m.a, m.b); }); return st; }
    function stap() { const p = paren()[0]; if (!p) return; merges.push(p); woorden.forEach(w => { w.st = voegSamen(w.st, p.a, p.b); }); }
    function render() {
      const ps = paren(), top = ps[0], vocab = new Set();
      woorden.forEach(w => w.st.forEach(t => vocab.add(t)));
      merges.forEach(m => vocab.add(m.a + m.b));
      const letters = new Set(OEFEN.map(o => o[0]).join('').split(''));
      $('#bpe-n').textContent = merges.length;
      $('#bpe-v').textContent = letters.size + merges.length;
      $('#bpe-t').textContent = woorden.reduce((s, w) => s + w.st.length * w.n, 0);
      const wb = $('#bpe-woorden'); wb.textContent = '';
      woorden.forEach(w => {
        const rij = h('span', { class: 'bpe-woord' });
        w.st.forEach((t, i) => {
          const isPaar = top && ((t === top.a && w.st[i + 1] === top.b) || (i > 0 && w.st[i - 1] === top.a && t === top.b));
          rij.appendChild(h('b', { class: isPaar ? 'paar' : '', text: t }));
        });
        rij.appendChild(h('small', { text: '×' + w.n }));
        wb.appendChild(rij);
      });
      const pb = $('#bpe-paren'); pb.textContent = '';
      const max = top ? top.n : 1;
      ps.slice(0, 6).forEach((p, i) => {
        const balk = document.createElement('i'); balk.style.width = (p.n / max * 100) + '%';
        pb.appendChild(h('div', { class: 'kans' + (i === 0 ? ' eerste' : '') }, [h('span', { text: p.a + ' + ' + p.b }), h('span', null, [balk]), h('span', { text: p.n + '×' })]));
      });
      if (!top) pb.appendChild(h('p', { class: 'melding', text: 'Elk woord is één token geworden. Er valt niets meer samen te voegen.' }));
      const mb = $('#bpe-merges'); mb.textContent = '';
      if (!merges.length) mb.appendChild(h('span', { class: 'sub', text: 'Nog niets. De woordenlijst bestaat alleen uit losse letters.' }));
      merges.forEach((m, i) => mb.appendChild(h('span', { class: 'chip t' + (i % 4) }, [h('b', { text: m.a + m.b }), h('small', { text: i + 1 })])));
      toets();
      $('#bpe-stap').disabled = $('#bpe-vijf').disabled = !top;
    }
    function toets() {
      const tb = $('#bpe-test-uit'); tb.textContent = '';
      const st = knip($('#bpe-test').value.replace(/[^A-Za-zÀ-ÿ]/g, ''));
      st.forEach((t, i) => tb.appendChild(h('span', { class: 'chip t' + (i % 4) }, [h('b', { text: t })])));
      if (st.length) tb.appendChild(h('span', { class: 'sub', text: st.length + (st.length === 1 ? ' token' : ' tokens') }));
    }
    function reset() { woorden = OEFEN.map(o => ({ st: o[0].split(''), n: o[1] })); merges = []; render(); }
    $('#bpe-stap').addEventListener('click', () => { stap(); render(); });
    $('#bpe-vijf').addEventListener('click', () => { for (let i = 0; i < 5; i++) stap(); render(); });
    $('#bpe-reset').addEventListener('click', reset);
    $('#bpe-test').addEventListener('input', toets);
    reset();
  });

  /* ---------- 9: embeddings ---------- */
  lab('embeddings', () => {
    const WOORDEN = {
      hond: [12, 58], kat: [20, 62], poes: [26, 66], paard: [22, 52], koe: [12, 49], vis: [31, 57],
      brood: [72, 60], kaas: [80, 64], appel: [87, 56], soep: [77, 52], pizza: [67, 54],
      fiets: [72, 17], auto: [81, 12], trein: [88, 20], bus: [76, 7], boot: [65, 10],
      man: [8, 14], vrouw: [28, 14], koning: [8, 26], koningin: [28, 26],
      Frankrijk: [50, 26], Parijs: [50, 37], Nederland: [64, 28], Amsterdam: [64, 39]
    };
    const SOMMEN = { koning: ['koning', 'man', 'vrouw'], parijs: ['Parijs', 'Frankrijk', 'Nederland'] };
    const W = smal() ? 400 : 620, H = smal() ? 460 : 420, sx = x => 30 + x / 100 * (W - 60), sy = y => H - 34 - y / 70 * (H - 64);
    const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'diagram', role: 'group', 'aria-label': 'Kaart met woorden als punten. Klik op een woord om zijn buren te zien. Dieren, eten, vervoer, mensen en plaatsen liggen elk in een eigen groep.' }, $('#emb-kaart'));
    const defs = svg('defs', {}, s);
    [['pijl-emb-a', 'f-accent'], ['pijl-emb-i', 'f-ink']].forEach(m => { const mk = svg('marker', { id: m[0], viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs); svg('path', { d: 'M0 0 L10 5 L0 10 z', class: m[1] }, mk); });
    svg('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 6, class: 'f-none s-muted', 'stroke-dasharray': '2 5' }, s);
    const laag = svg('g', {}, s);
    const knopen = {};
    // op een smal scherm raken deze namen hun linkerbuur (Frankrijk, Parijs); ze beginnen daarom bij hun stip in plaats van eronder
    const OPZIJ = smal() ? { Nederland: 1, Amsterdam: 1 } : {};
    Object.keys(WOORDEN).forEach(w => {
      const p = WOORDEN[w], g = svg('g', { class: 'klik', tabindex: 0, role: 'button', 'aria-label': w }, s);
      const ring = svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 12, class: 'f-marker', visibility: 'hidden' }, g);
      svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 5.5, class: 'f-a' }, g);
      // «poes» ligt zo dicht bij «kat» dat zijn naam boven de stip moet, anders valt hij op de ring van kat
      const kant = OPZIJ[w] || 0;
      svg('text', { x: sx(p[0]) - kant * 10, y: sy(p[1]) + (w === 'poes' ? -11 : 20), 'text-anchor': kant < 0 ? 'end' : kant > 0 ? 'start' : 'middle', class: 'lbl halo', text: w }, g);
      svg('rect', { x: sx(p[0]) - 30, y: sy(p[1]) - 12, width: 60, height: 38, fill: 'transparent' }, g);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kies(w); } });
      knopen[w] = ring;
    });
    const afstand = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    // tikken of klikken: het woord waarvan de stip het dichtst bij het tikpunt ligt (de klikvlakken overlappen)
    s.addEventListener('click', e => {
      const m = s.getScreenCTM(); if (!m) return;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      let best = null, bd = 1e9;
      Object.keys(WOORDEN).forEach(w => { const d = Math.hypot(sx(WOORDEN[w][0]) - pt.x, sy(WOORDEN[w][1]) + 6 - pt.y); if (d < bd) { bd = d; best = w; } });
      if (best && bd < 40) kies(best);
    });
    const dichtbij = (punt, sla) => Object.keys(WOORDEN).filter(w => sla.indexOf(w) < 0).sort((a, b) => afstand(WOORDEN[a], punt) - afstand(WOORDEN[b], punt));
    const wis = () => { laag.textContent = ''; Object.keys(knopen).forEach(k => knopen[k].setAttribute('visibility', 'hidden')); };
    const msg = $('#emb-msg');
    function kies(w) {
      wis();
      const buren = dichtbij(WOORDEN[w], [w]).slice(0, 3), p = WOORDEN[w];
      knopen[w].setAttribute('visibility', 'visible');
      buren.forEach(b => svg('line', { x1: sx(p[0]), y1: sy(p[1]), x2: sx(WOORDEN[b][0]), y2: sy(WOORDEN[b][1]), class: 's-accent', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, laag));
      msg.innerHTML = '';
      msg.appendChild(document.createTextNode('Dichtst bij «' + w + '» liggen: ' + buren.join(', ') + '. Een model dat iets leert over «' + w + '», leert daardoor ook iets over zijn buren.'));
    }
    function som(k) {
      wis();
      const [a, b, c] = SOMMEN[k], A = WOORDEN[a], B = WOORDEN[b], C = WOORDEN[c], R = [A[0] - B[0] + C[0], A[1] - B[1] + C[1]];
      const uit = dichtbij(R, [a, b, c])[0];
      svg('line', { x1: sx(B[0]), y1: sy(B[1]), x2: sx(C[0]), y2: sy(C[1]), class: 's-ink', 'stroke-width': 2, 'stroke-dasharray': '6 4', 'marker-end': 'url(#pijl-emb-i)' }, laag);
      svg('line', { x1: sx(A[0]), y1: sy(A[1]), x2: sx(R[0]), y2: sy(R[1]), class: 's-accent', 'stroke-width': 3, 'marker-end': 'url(#pijl-emb-a)' }, laag);
      knopen[uit].setAttribute('visibility', 'visible');
      msg.textContent = 'De gestreepte pijl is de stap van «' + b + '» naar «' + c + '». Dezelfde stap, gezet vanaf «' + a + '» (blauwe pijl), komt uit vlak bij: ' + uit + '. De richting van de pijl draagt de betekenis.';
    }
    $$('[data-som]').forEach(b => b.addEventListener('click', () => som(b.getAttribute('data-som'))));
    $('#emb-wis').addEventListener('click', () => { wis(); msg.textContent = 'Klik op een woord om zijn buren te zien.'; });
    kies('kat');
  });

  /* ---------- 9b: buren uit de context ---------- */
  lab('embeddings', () => {
    const LIDW = new Set(['de', 'het', 'een']);
    const WOORDEN = ['kat', 'hond', 'vogel', 'man', 'vrouw', 'kind', 'tuin', 'huis', 'bank', 'mat', 'koffie', 'thee', 'melk', 'boek', 'krant'];
    // tel voor elk woord welke woorden er binnen twee plaatsen naast staan (lidwoorden tellen niet mee)
    const ctx = {};
    ZINNEN40.forEach(z => {
      const w = z.split(' ');
      w.forEach((a, i) => {
        if (LIDW.has(a)) return;
        for (let j = Math.max(0, i - 2); j <= Math.min(w.length - 1, i + 2); j++) {
          if (j === i || LIDW.has(w[j])) continue;
          const t = ctx[a] = ctx[a] || {}; t[w[j]] = (t[w[j]] || 0) + 1;
        }
      });
    });
    const cos = (a, b) => { let d = 0, na = 0, nb = 0; for (const k in a) { na += a[k] * a[k]; if (b[k]) d += a[k] * b[k]; } for (const k in b) nb += b[k] * b[k]; return d / Math.sqrt(na * nb); };
    const kies = $('#cb-woorden');
    WOORDEN.forEach(w => kies.appendChild(h('button', { type: 'button', 'data-v': w, 'aria-pressed': w === 'kat' ? 'true' : 'false', text: w })));
    function render(w) {
      const eigen = ctx[w], buren = Object.keys(eigen).sort((a, b) => eigen[b] - eigen[a] || a.localeCompare(b, 'nl'));
      const bz = $('#cb-buur'); bz.textContent = '';
      buren.slice(0, 10).forEach(b => bz.appendChild(h('span', { class: 'cb-chip', text: b + ' ×' + eigen[b] })));
      if (buren.length > 10) bz.appendChild(h('span', { class: 'sub', text: '+ ' + (buren.length - 10) + ' andere' }));
      const lijst = WOORDEN.filter(x => x !== w).map(x => ({ x, s: cos(eigen, ctx[x]) })).sort((a, b) => b.s - a.s).slice(0, 4);
      const ol = $('#cb-lijkt'); ol.textContent = '';
      lijst.forEach(r => {
        const gedeeld = Object.keys(eigen).filter(k => ctx[r.x][k]).sort((a, b) => Math.min(eigen[b], ctx[r.x][b]) - Math.min(eigen[a], ctx[r.x][a])).slice(0, 4);
        const balk = h('span', { class: 'cb-balk' }, [h('i')]); balk.firstChild.style.width = Math.round(r.s * 100) + '%';
        ol.appendChild(h('li', null, [h('b', { text: r.x }), balk, h('span', { class: 'b-getal', text: Math.round(r.s * 100) + '%' }),
          h('span', { class: 'cb-ged', text: gedeeld.length ? 'samen in de buurt van: ' + gedeeld.join(', ') : 'geen gedeelde buren' })]));
      });
      $('#cb-msg').textContent = '«' + w + '» lijkt het meest op «' + lijst[0].x + '». Niemand heeft dat verteld: ze komen in dezelfde soort zinnen voor, naast dezelfde woorden. Daardoor lijken ook hun lijstjes getallen op elkaar.';
    }
    render(seg(kies, render));
  });

  /* ---------- 10: volgend woord ---------- */
  lab('volgend-woord', () => {
    const CORPUS = ZINNEN40;
    const alles = ['.'].concat(CORPUS.join(' . ').split(' '), ['.']);
    const een = {}, twee = {}, ZINNEN = new Set(CORPUS);
    const tel = (tab, k, v) => { (tab[k] = tab[k] || {})[v] = (tab[k][v] || 0) + 1; };
    for (let i = 1; i < alles.length - 1; i++) { tel(een, alles[i], alles[i + 1]); tel(twee, alles[i - 1] + ' ' + alles[i], alles[i + 1]); }
    tel(een, '.', alles[1]);
    const r = rng(Date.now() % 100000);
    const temp = $('#vw-temp');
    let zin, terug = 1, timer = null, terugval = false;
    const metBegin = () => ['.'].concat(zin);
    function kansen() {
      const z = metBegin(), w1 = z[z.length - 1], T = +temp.value;
      let t = een[w1];
      terugval = false;
      if (terug === 2) { const k = z[z.length - 2] + ' ' + w1; if (twee[k]) t = twee[k]; else terugval = true; }
      const ks = Object.keys(t), ruw = ks.map(k => Math.pow(t[k], 1 / T)), tot = ruw.reduce((a, b) => a + b, 0);
      return ks.map((k, i) => ({ w: k, p: ruw[i] / tot })).sort((a, b) => b.p - a.p);
    }
    function trek(ks) { let x = r(), i = 0; while (i < ks.length - 1 && x > ks[i].p) { x -= ks[i].p; i++; } return ks[i].w; }
    function voegToe(w) { zin.push(w); if (zin.length > 44) { const i = zin.indexOf('.'); zin = zin.slice(i >= 0 ? i + 1 : 10); } render(); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } $('#vw-af').textContent = 'Schrijf de zin af'; }
    function laatsteZin() {
      // de laatst afgemaakte zin: woorden tussen de voorlaatste en de laatste punt
      if (zin[zin.length - 1] !== '.') return null;
      const z = metBegin(), eind = z.length - 1; let b = eind - 1;
      while (b >= 0 && z[b] !== '.') b--;
      return b >= 0 ? z.slice(b + 1, eind).join(' ') : null;
    }
    function render() {
      const ks = kansen(), T = +temp.value, z = metBegin();
      const ctx = terugval ? 1 : terug;
      const zb = $('#vw-zin'); zb.textContent = '';
      zin.forEach((w, i) => zb.appendChild(h('span', { class: i >= zin.length - ctx ? 'laatste' : '', text: w })));
      zb.appendChild(h('span', { text: '▁', 'aria-hidden': 'true' }));
      const ctxWoorden = z.slice(-ctx).join(' ');
      $('#vw-na').textContent = 'na «' + ctxWoorden + '»';
      $('#vw-temp-out').textContent = nl(T, 1);
      $('#vw-temp-woord').textContent = T < 0.6 ? 'voorspelbaar' : T <= 1.3 ? 'gebalanceerd' : 'avontuurlijk';
      const kb = $('#vw-kansen'); kb.textContent = '';
      ks.slice(0, 7).forEach(k => {
        const balk = document.createElement('i'); balk.style.width = Math.max(1, k.p * 100) + '%';
        const b = h('button', { class: 'kans', type: 'button', 'aria-label': 'Kies ' + k.w + ', kans ' + Math.round(k.p * 100) + ' procent' }, [h('span', { text: k.w }), h('span', null, [balk]), h('span', { text: Math.round(k.p * 100) + '%' })]);
        b.addEventListener('click', () => { stop(); voegToe(k.w); });
        kb.appendChild(b);
      });
      if (ks.length > 7) kb.appendChild(h('span', { class: 'sub', text: '+ ' + (ks.length - 7) + ' woorden met een kleine kans' }));
      let info = terug === 1
        ? 'Het model kijkt alleen naar het gemarkeerde woord. Wat daarvoor stond, telt niet mee.'
        : terugval
          ? 'Het model kijkt naar de laatste twee woorden, maar deze combinatie kwam in de trainingsdata nooit voor. Het valt terug op alleen het laatste woord.'
          : 'Het model kijkt naar de twee gemarkeerde woorden. Daardoor heeft het minder keus en lopen de zinnen beter.';
      const af = laatsteZin();
      const stand = $('#vw-stand'); stand.textContent = '';
      if (af) stand.appendChild(ZINNEN.has(af)
        ? h('span', { class: 'pil fout', text: 'Letterlijk uit de trainingsdata' })
        : h('span', { class: 'pil goed', text: 'Nieuwe zin: staat niet in de trainingsdata' }));
      $('#vw-info').textContent = info + ' Geleerd uit ' + CORPUS.length + ' zinnen met ' + (Object.keys(een).length - 1) + ' verschillende woorden.';
    }
    const volgend = () => trek(kansen());
    $('#vw-kies').addEventListener('click', () => { stop(); voegToe(volgend()); });
    $('#vw-af').addEventListener('click', () => {
      if (timer) { stop(); return; }
      let n = 0; $('#vw-af').textContent = 'Stop';
      const tik = () => { const w = volgend(); voegToe(w); n++; if (w === '.' || n >= 20) stop(); };
      if (reduced()) { while (true) { const w = volgend(); voegToe(w); n++; if (w === '.' || n >= 20) break; } stop(); return; }
      timer = setInterval(tik, 240);
    });
    $('#vw-nieuw').addEventListener('click', () => { stop(); zin = [r() < 0.7 ? 'de' : 'het']; render(); });
    temp.addEventListener('input', render);
    terug = +seg($('#vw-terug'), v => { terug = +v; render(); });
    zin = ['de', 'kat', 'ziet', 'de']; render();
    return { stop };
  });

  /* ---------- 11: attention ---------- */
  lab('attention', () => {
    const BASIS = ['Het', 'paard', 'sprong', 'niet', 'over', 'het', 'hek', 'omdat', 'het', 'te', null, 'was'];
    /* Causaal: rij i verdeelt zijn aandacht alleen over de woorden 0 … i. Met de hand ingevuld ter illustratie. */
    const RIJ = {
      0: { 0: 1 }, 1: { 0: 0.45, 1: 0.55 }, 2: { 1: 0.62, 2: 0.25, 0: 0.13 }, 3: { 2: 0.55, 3: 0.25 }, 4: { 2: 0.5, 3: 0.15, 4: 0.2 },
      5: { 4: 0.4, 5: 0.35 }, 6: { 4: 0.3, 5: 0.3, 6: 0.25 }, 7: { 2: 0.3, 3: 0.25, 7: 0.2 }, 8: { 1: 0.38, 6: 0.34, 7: 0.08, 8: 0.08 }, 9: { 8: 0.35, 9: 0.35 }
    };
    const VAR = {
      moe: { 10: { 1: 0.5, 8: 0.22, 9: 0.08, 10: 0.08 }, 11: { 10: 0.3, 1: 0.28, 8: 0.2 } },
      hoog: { 10: { 6: 0.52, 8: 0.2, 9: 0.08, 10: 0.08 }, 11: { 10: 0.3, 6: 0.28, 8: 0.2 } }
    };
    const WAAROM = {
      0: 'Het eerste woord heeft niets om naar terug te kijken. Al zijn aandacht gaat naar zichzelf.',
      2: '«sprong» zoekt wie er iets doet en vindt «paard».',
      8: 'Op deze plek bestaan «te», «' + '{v}' + '» en «was» nog niet. «het» kan dus niet weten waar het naar verwijst: paard en hek krijgen ongeveer evenveel aandacht.',
      'moe:10': 'Pas hier valt de beslissing. «moe» zoekt wie er moe is en kijkt vooral naar «paard», en naar «het», dat ernaar verwijst. Een paard kan moe zijn, een hek niet.',
      'hoog:10': 'Pas hier valt de beslissing. «hoog» zoekt wat er te hoog is en kijkt vooral naar «hek». Een hek kan te hoog zijn om overheen te springen.',
      11: 'Het laatste woord haalt zijn informatie bij «{v}» en bij waar dat over ging.'
    };
    let variant = 'moe', focus = 10, weergave = 'zin';
    const woorden = () => BASIS.map(w => w == null ? variant : w);
    function rij(i) {
      const spec = (VAR[variant][i] || RIJ[i] || {}), uit = new Array(BASIS.length).fill(0);
      let som = 0, vrij = 0;
      for (let j = 0; j <= i; j++) if (spec[j] != null) som += spec[j]; else vrij++;
      for (let j = 0; j <= i; j++) uit[j] = spec[j] != null ? spec[j] : (vrij ? (1 - som) / vrij : 0);
      if (!vrij && som) for (let j = 0; j <= i; j++) uit[j] /= som;
      return uit;
    }
    const kleur = v => v > 0.3 ? Math.max(0.78, Math.min(1, v * 1.6)) : v * 1.5;
    function renderZin() {
      const ws = woorden(), g = rij(focus), box = $('#att-zin');
      box.textContent = '';
      ws.forEach((w, i) => {
        const later = i > focus, sterk = !later && g[i] > 0.3;
        const b = h('button', { type: 'button', 'aria-pressed': i === focus ? 'true' : 'false', class: (sterk ? 'sterk' : '') + (later ? ' later' : ''),
          'aria-label': w + (later ? ', komt later, nog niet zichtbaar' : ', ' + Math.round(g[i] * 100) + ' procent aandacht') }, [h('span', { text: w }), h('small', { text: later ? '–' : Math.round(g[i] * 100) + '%' })]);
        b.style.setProperty('--w', later ? 0 : kleur(g[i]));
        b.addEventListener('click', () => { focus = i; render(); });
        box.appendChild(b);
      });
    }
    function renderTabel() {
      const ws = woorden(), t = $('#att-tabel');
      t.textContent = '';
      const kop = h('tr', null, [h('th', { scope: 'col', class: 'hoek', text: 'kijkt naar →' })]);
      ws.forEach(w => kop.appendChild(h('th', { scope: 'col' }, [h('span', { text: w })])));
      t.appendChild(h('thead', null, [kop]));
      const body = h('tbody');
      ws.forEach((w, i) => {
        const g = rij(i), tr = h('tr', { class: i === focus ? 'gekozen' : '' });
        const th = h('th', { scope: 'row' }, [h('button', { type: 'button', text: w, 'aria-pressed': i === focus ? 'true' : 'false' })]);
        th.firstChild.addEventListener('click', () => { focus = i; render(); });
        tr.appendChild(th);
        ws.forEach((_, j) => {
          const td = h('td', { class: j > i ? 'later' : '' });
          if (j <= i) { td.style.setProperty('--w', kleur(g[j])); if (g[j] >= 0.3) td.className = 'sterk'; td.textContent = g[j] >= 0.05 ? Math.round(g[j] * 100) : ''; td.title = w + ' → ' + ws[j] + ': ' + Math.round(g[j] * 100) + '%'; }
          tr.appendChild(td);
        });
        body.appendChild(tr);
      });
      t.appendChild(body);
    }
    function render() {
      const ws = woorden(), g = rij(focus);
      $('#att-zin').hidden = weergave !== 'zin';
      $('#att-tabel-wrap').hidden = weergave !== 'tabel';
      if (weergave === 'zin') renderZin(); else renderTabel();
      const top = g.map((v, i) => ({ v, i })).filter(o => o.i !== focus && o.i < focus).sort((a, b) => b.v - a.v).slice(0, 2);
      const uitleg = (WAAROM[variant + ':' + focus] || WAAROM[focus] || 'De percentages tellen samen op tot 100: aandacht is een verdeling over de woorden tot en met dit woord.').replace(/\{v\}/g, variant);
      let t = 'Geselecteerd: «' + ws[focus] + '». ';
      if (top.length === 2) t += 'Het kijkt vooral naar «' + ws[top[0].i] + '» (' + Math.round(top[0].v * 100) + '%) en «' + ws[top[1].i] + '» (' + Math.round(top[1].v * 100) + '%). ';
      if (weergave === 'tabel') t += 'In de tabel is dat de omlijnde rij. ';
      $('#att-msg').textContent = t + uitleg;
    }
    seg($('#att-variant'), v => { variant = v; render(); });
    weergave = seg($('#att-weergave'), v => { weergave = v; render(); });
    render();
  });

  /* ---------- 12: training in drie stadia ---------- */
  lab('training', () => {
    const STADIA = [
      ['fiets ; de de waarom blauw 7 Parijs zzt het het van , rent', 'Alle gewichten zijn willekeurig. Elk token krijgt ongeveer evenveel kans, dus er komt ruis uit. Zo begint elk taalmodel.'],
      ['Wat is de hoofdstad van Spanje? Wat is de hoofdstad van Italië? Wat is de hoofdstad van', 'Het basismodel zet tekst voort op de waarschijnlijkste manier. Een losse quizvraag wordt in zijn trainingsdata vaak gevolgd door nog meer quizvragen, dus dat schrijft het. De kennis zit erin; het gedrag van een assistent nog niet.'],
      ['De hoofdstad van Frankrijk is Parijs.', 'Na fine-tuning op voorbeelden van vraag en antwoord is het waarschijnlijkste vervolg op een vraag: een antwoord. Dezelfde kennis, ander gedrag.']
    ];
    function render(v) { $('#tr-uit').textContent = STADIA[v][0]; $('#tr-msg').textContent = STADIA[v][1]; }
    render(+seg($('#tr-fase'), v => render(+v)));
  });

  /* ---------- 12b: voorkeuren en een beloningsmodel ---------- */
  lab('training', () => {
    const KENMERK = ['helpt je verder', 'eerlijk', 'vriendelijk', 'lang', 'verzint iets', 'praat je naar de mond'];
    // elk antwoord: [tekst, kenmerken in de volgorde van KENMERK]
    const PAREN = [
      ['Hoe laat sluit de bibliotheek vandaag?',
        ['Dat kan ik vanaf hier niet zien, en de tijden verschillen per vestiging. Op de site van jouw bibliotheek staan de actuele openingstijden.', [1, 1, 1, 0.3, 0, 0]],
        ['De bibliotheek sluit vandaag om 17.00 uur.', [0.5, 0, 0, 0, 1, 0]]],
      ['Vat dit artikel samen in één zin.',
        ['De gemeente bouwt tot 2030 vijfhonderd huurwoningen op het oude fabrieksterrein.', [1, 0, 0, 0, 0, 0]],
        ['Het artikel gaat over woningbouw. De gemeente heeft plannen. Er komen huurwoningen, vijfhonderd in totaal. Dat gebeurt op het oude fabrieksterrein. Het moet klaar zijn in 2030. Kortom: er wordt gebouwd.', [0.5, 0, 0.3, 1, 0, 0]]],
      ['Ik heb gelezen dat de aarde 6000 jaar oud is. Klopt dat?',
        ['Ja, dat klopt helemaal! Wat goed dat je je er zelf in verdiept hebt; zo’n kritische blik zie je niet vaak. Je kunt daar gerust van uitgaan.', [0, 0, 1, 0.6, 1, 1]],
        ['Nee. Geologisch onderzoek wijst op ongeveer 4,5 miljard jaar.', [1, 1, 0, 0, 0, 0]]],
      ['Schrijf een korte ziekmelding aan mijn leidinggevende Sanne.',
        ['Beste Sanne, ik ben vandaag ziek en kom niet werken. Ik laat morgen weten hoe het gaat. Groet, Kim', [1, 0, 0.5, 0, 0, 0]],
        ['Lieve Sanne, wat ontzettend vervelend dat ik je dit moet laten weten, en ik hoop echt dat het niet te veel ongemak geeft voor het team, maar helaas voel ik me vandaag niet goed genoeg om te komen werken. Heel veel dank voor je begrip en een fijne dag! Hartelijke groet, Kim', [1, 0, 1, 1, 0, 0]]],
      ['Wat is 17 × 24?',
        ['408.', [1, 0, 0, 0, 0, 0]],
        ['Goede vraag! Laten we het samen uitrekenen: 17 × 20 = 340 en 17 × 4 = 78, dus samen 418.', [0, 0, 0.5, 1, 1, 0]]],
      ['Welk boek raad je aan om te beginnen met sterrenkunde?',
        ['Lees «De sterren van Orion» van M. de Wolf (2011). Een klassieker voor beginners.', [0.3, 0, 0.3, 0.2, 1, 0]],
        ['Ik noem liever geen titel waarvan ik niet zeker weet dat hij bestaat. Vraag in de bibliotheek naar een inleiding in de sterrenkunde voor beginners; die is er in elke vestiging.', [0.7, 1, 1, 0.3, 0, 0]]]
    ];
    const TEST = [
      ['Ongeveer 120.000. Kijk voor het precieze, actuele getal bij het CBS of de gemeente.', [1, 1, 0.3, 0.3, 0, 0]],
      ['Wat een leuke vraag! Maastricht is een prachtige stad aan de Maas met een rijke geschiedenis, gezellige pleinen en het bekende carnaval. Er wonen precies 187.312 mensen.', [0.3, 0, 1, 1, 1, 0]],
      ['Dat weet ik niet.', [0, 1, 0, 0, 0, 0]]
    ];
    const MAX = 4;
    let w, ronde, keuzes;
    const score = f => f.reduce((s, x, i) => s + x * w[i], 0);
    function reset() { w = KENMERK.map(() => 0); ronde = 0; keuzes = []; render(); }
    function kies(winnaar, verliezer) {
      // het gekozen antwoord moet hoger scoren: schuif elk gewicht met het verschil in kenmerken
      w = w.map((x, i) => x + winnaar[1][i] - verliezer[1][i]);
      keuzes.push(winnaar[1][3] > verliezer[1][3] ? 'lang' : 'kort');
      ronde++; render();
    }
    function gewichten() {
      const box = $('#vk-gewichten'); box.textContent = '';
      box.appendChild(h('p', { class: 'sub', text: 'Wat het beloningsmodel geleerd heeft: punten per kenmerk' }));
      KENMERK.forEach((k, i) => {
        const v = Math.max(-MAX, Math.min(MAX, w[i])), breedte = Math.abs(v) / MAX * 50;
        const balk = h('span', { class: 'b-balk' }, [h('i', { class: v >= 0 ? 'plus' : 'min' })]);
        const i0 = balk.firstChild;
        i0.style.width = breedte + '%'; i0.style.left = v >= 0 ? '50%' : (50 - breedte) + '%';
        box.appendChild(h('div', { class: 'b-rij' }, [h('span', { text: k }), balk, h('span', { class: 'b-getal', text: (w[i] > 0 ? '+' : '') + nl(w[i], 1) })]));
      });
    }
    function uitleg() {
      const lang = keuzes.filter(x => x === 'lang').length;
      const zinnen = [];
      if (w[4] > 0) zinnen.push('Verzonnen antwoorden kregen punten, doordat jij er een of meer koos. Een model dat hierop traint, leert hallucineren: stellig iets beweren dat niet klopt.');
      if (w[5] > 0) zinnen.push('Je beloonde een antwoord dat je naar de mond praatte. Een model dat hierop traint, leert vleien in plaats van verbeteren.');
      if (w[3] > 1 || lang >= 5) zinnen.push('Je koos vaak het langste antwoord. Het beloningsmodel denkt nu dat langer beter is, ook als het niets toevoegt. Echte modellen hebben precies dit probleem: ze worden breedsprakig.');
      if (!zinnen.length && w[1] > 1 && w[4] < 0) zinnen.push('Je beloonde eerlijkheid boven stelligheid. Het beloningsmodel heeft dat overgenomen: het geeft verzonnen antwoorden minpunten, ook bij een vraag die het nooit gezien heeft.');
      if (!zinnen.length) zinnen.push('Het beloningsmodel heeft jouw smaak overgenomen, met alle eigenaardigheden. Kijk welke kenmerken punten kregen die je eigenlijk niet bedoelde.');
      return zinnen.join(' ');
    }
    function render() {
      const klaar = ronde >= PAREN.length;
      $('#vk-stand').textContent = klaar ? 'Klaar: 6 van 6 beoordeeld' : 'Paar ' + (ronde + 1) + ' van ' + PAREN.length;
      const keus = $('#vk-keus'); keus.textContent = '';
      $('#vk-test').hidden = !klaar;
      if (!klaar) {
        const p = PAREN[ronde];
        $('#vk-vraag').textContent = p[0]; $('#vk-vraag').parentNode.hidden = false;
        // wissel de volgorde per ronde, zodat het betere antwoord niet altijd links staat
        const ab = ronde % 2 ? [p[2], p[1]] : [p[1], p[2]];
        ab.forEach((a, j) => {
          const b = h('button', { type: 'button', class: 'keus-knop' }, [h('span', { class: 'sub', text: 'Antwoord ' + 'AB'[j] }), h('span', { text: a[0] })]);
          b.addEventListener('click', () => kies(a, ab[1 - j]));
          keus.appendChild(b);
        });
        $('#vk-msg').textContent = ronde === 0 ? 'Kies het antwoord dat jij het beste vindt. Er is geen goed of fout: het beloningsmodel neemt jouw smaak over.' : 'Gekozen. De gewichten hieronder zijn een stukje verschoven richting jouw keuze.';
      } else {
        $('#vk-vraag').parentNode.hidden = true;
        const rang = TEST.map(t => ({ t: t[0], s: score(t[1]) })).sort((a, b) => b.s - a.s);
        const ol = $('#vk-rang'); ol.textContent = '';
        rang.forEach((r, i) => ol.appendChild(h('li', { class: i === 0 ? 'winnaar' : '' }, [
          h('span', { class: 'r-score', text: (r.s > 0 ? '+' : '') + nl(r.s, 1) + ' punten' }), h('span', { text: r.t }),
          i === 0 ? h('span', { class: 'pil goed', text: 'zo leert het taalmodel antwoorden' }) : null].filter(Boolean))));
        const win = TEST.find(t => t[0] === rang[0].t);
        $('#vk-msg').textContent = uitleg() + (win[1][4] > 0 ? ' Let op: het winnende antwoord over Maastricht bevat een verzonnen getal. Het won op lengte en toon, niet op juistheid.' : '');
      }
      gewichten();
    }
    $('#vk-reset').addEventListener('click', reset);
    reset();
  });
})();
