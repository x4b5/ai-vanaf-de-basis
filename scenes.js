/* De scènes van AI vanaf de basis. Elk deeltje is een knop met een streepje dat zijn stand aangeeft.
   Nummers: 0 wit, rust · 1 kobalt · 2 roze, waar het om gaat · 3 een rood kruisje, fout. Tekenvlak: 100 bij 100. */
(function () {
  'use strict';
  const { scene } = window.TONEEL, TAU = Math.PI * 2;

  /* zo ziet één deeltje eruit, en zo reageert het op de muis: de knoppen draaien naar je toe */
  window.DEELTJE = {
    teken(g, d, kleur, grond, inkt) {
      const c = Math.cos(d.h), s = Math.sin(d.h);
      if (d.c === 3) {
        const k = Math.max(d.s, 1.6); g.strokeStyle = kleur; g.lineWidth = Math.max(1, k * 0.4); g.lineCap = 'round';
        g.beginPath(); g.moveTo(d.x - k, d.y - k); g.lineTo(d.x + k, d.y + k); g.moveTo(d.x + k, d.y - k); g.lineTo(d.x - k, d.y + k); g.stroke(); return;
      }
      g.beginPath(); g.arc(d.x, d.y, d.s, 0, TAU);
      const open = !d.c && d.s >= 3;
      g.fillStyle = open ? '#fff' : kleur; g.fill();
      if (d.s < 5 && !open) return;
      if (d.s >= 4) { g.strokeStyle = inkt; g.lineWidth = Math.min(1.4, d.s * 0.2); g.stroke(); } else { g.strokeStyle = kleur; g.lineWidth = 1.1; g.stroke(); }
      if (d.s < 5) return;
      g.strokeStyle = open ? inkt : '#fff'; g.lineWidth = Math.max(1.4, d.s * 0.22); g.lineCap = 'round';
      g.beginPath(); g.moveTo(d.x + c * d.s * 0.2, d.y + s * d.s * 0.2); g.lineTo(d.x + c * d.s * 0.72, d.y + s * d.s * 0.72); g.stroke();
    },
    muis(d, m, u) {
      const dx = m.x - d.x, dy = m.y - d.y, a = Math.hypot(dx, dy), R = 30 * u;
      if (a > R) return;
      const k = Math.pow(1 - a / R, 0.7) * m.k, naar = Math.atan2(dy, dx);
      d.h += Math.atan2(Math.sin(naar - d.h), Math.cos(naar - d.h)) * Math.min(1, k * 1.4);
      d.s *= 1 + k * 0.35;
    }
  };

  /* start: een veld van knoppen dat zichzelf steeds opnieuw afstelt */
  scene('knoppen', (K, r) => ({
    begin: 0, rust: 5,
    p: K.raster(3, 3, 97, 97, 18, 18).map(([x, y]) => {
      const doel = Math.sin(x / 17) * 1.5 + Math.cos(y / 21) * 1.7;
      return { x, y, s: 2.05, doel, mis: (r() - 0.5) * 9, traag: 0.35 + r() * 0.5 + (x + y) / 320 };
    }),
    mv(d, p, t) {
      const T = t % 11, fout = p.mis * (T < 9.6 ? Math.exp(-T * p.traag) : K.zacht((T - 9.6) / 1.4));
      d.h = p.doel + fout;
      const raak = 1 - K.klem(Math.abs(fout) / 0.6, 0, 1);
      d.c = raak > 0.9 ? 2 : raak > 0 ? 1 : 0;
      d.s = 1.75 + raak * 0.45;
    }
  }));

  /* echte kleinste-kwadratenlijn door de twaalf huizen uit hoofdstuk 2 */
  scene('lijn', K => {
    const H = [[45, 170], [55, 215], [62, 190], [70, 245], [78, 230], [85, 290], [95, 275], [104, 330], [112, 300], [120, 365], [135, 370], [148, 430]];
    const p = H.map(([a, b]) => [(a - 35) / 125 * 100, 96 - (b - 120) / 340 * 92]);
    const mx = p.reduce((s, q) => s + q[0], 0) / 12, my = p.reduce((s, q) => s + q[1], 0) / 12;
    const w = p.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / p.reduce((s, q) => s + (q[0] - mx) ** 2, 0);
    const stand = t => w + (0.55 - w) * Math.exp(-Math.min(t % 9, 8.2) * 0.75);
    return {
      begin: 0, rust: 8,
      p: p.map(([x, y]) => ({ x, y, s: 2.6, c: 1 }))
        .concat(Array.from({ length: 170 }, (_, i) => ({ x: i / 169 * 100, y: 0, s: 0.75, c: 2, lijn: true })))
        .concat(p.flatMap(q => Array.from({ length: 13 }, (_, i) => ({ x: q[0], y: q[1], s: 0.5, c: 3, f: i / 12 })))),
      mv(d, q, t) {
        const op = x => my + stand(t) * (x - mx);
        if (q.lijn) { d.y = op(q.x); if (d.y < -6 || d.y > 106) d.o = 0; } else if (q.f != null) d.y = K.mix(q.y, op(q.x), q.f);
      }
    };
  });

  /* 1 · twee soorten voorbeelden, en de grens die het model zelf vindt */
  scene('regels-of-leren', (K, r) => {
    const grens = (y, t, v) => 50 + Math.pow(1 - v, 2) * 34 * Math.cos(y / 19 + 1) + 13 * Math.sin(y / 17 + 0.5) + 9 * Math.exp(-(t % 10) * 0.6) * Math.sin(y / 9 + t * 1.6);
    const p = [];
    while (p.length < 230) { const x = r() * 100, y = r() * 100, g = grens(y, 9.99, 1); if (Math.abs(x - g) > 6) p.push({ k: p.length / 230, x, y, s: 1.25 + r() * 0.7, c: x < g ? 1 : 2, h: r() * 6, f: r() * 6 }); }
    return {
      knop: { proef: ['Haal voorbeelden weg tot de grens een gok is.', /gok/,
        'Met een handvol voorbeelden past bijna elke grens. Pas met veel voorbeelden blijft er één over.'],
        l: 'Aantal voorbeelden', v: 1, lees: v => Math.round(4 + v * 226) + ' voorbeelden: ' + (v < 0.35 ? 'de grens is een gok' : v < 0.8 ? 'de grens wordt beter' : 'de grens klopt') },
      p: p.concat(Array.from({ length: 130 }, (_, i) => ({ y: i / 129 * 100, x: 50, s: 0.6, c: 0, g: true }))),
      mv(d, q, t, v) { if (q.g) d.x = grens(q.y, t, v); else { d.o = K.klem((v * 226 + 4) - q.k * 230, 0, 1); d.x += Math.sin(t * 0.6 + q.f) * 0.9; d.y += Math.cos(t * 0.5 + q.f) * 0.9; } }
    };
  });

  /* 2 · het mengpaneel */
  scene('model', (K, r) => {
    const p = []; let f0;
    for (let k = 0; k < 9; k++) {
      const x = 6 + k * 11, f = r() * 6, v = 0.35 + r() * 0.3; if (!k) f0 = f;
      for (let i = 0; i < 26; i++) p.push({ x, y: 4 + i / 25 * 92, s: 0.6, c: 0 });
      K.raster(-2.8, -2.4, 2.8, 2.4, 4, 3).forEach(([a, b]) => p.push({ x: x + a, y: 50 + b, b, s: 1.15, c: 2, f, v, schuif: true }));
    }
    return { knop: { proef: ['Zet de eerste knop bijna helemaal bovenaan.', /op (9[5-9]|100) van/,
        'Eén knop goed zetten lukt je wel, maar de andere acht schoven mee. Een groot model heeft er miljarden. Daarom draait een computer eraan.'],
        l: 'Draai aan de knoppen', v: 0.5, lees: v => 'De eerste van de negen knoppen staat op ' + Math.round(50 - 50 * Math.sin(f0 + (v - 0.5) * 9)) + ' van 100' }, p, mv(d, q, t, v) { if (q.schuif) d.y = 50 + q.b + 36 * Math.sin(q.f + (v - 0.5) * 9 + 0.12 * Math.sin(t * q.v * 0.6)); } };
  });

  /* 3 · de berg af in de mist: elke stap de kant op waar het daalt */
  scene('leren', (K, r) => {
    const dal = x => 88 - 74 * Math.pow((x - 60) / 60, 2) * (x < 60 ? 1 : 1.7);
    const stap = [4]; for (let i = 0; i < 14; i++) { const x = stap[i]; stap.push(x + (60 - x) * 0.27); }
    const p = [];
    for (let k = 0; k < 270; k++) { const x = r() * 100, y0 = dal(x), y = y0 + 3.5 + Math.pow(r(), 1.7) * (98 - y0); if (y < 100) p.push({ x, y, s: 0.75 + r() * 0.5, c: 0 }); }
    K.langs(80, Array.from({ length: 50 }, (_, i) => [i / 49 * 100, dal(i / 49 * 100)])).forEach(([x, y]) => p.push({ x, y, s: 0.8, c: 1 }));
    p.unshift({ x: 0, y: 0, s: 4.6, c: 2, bal: true });
    for (let i = 1; i < 10; i++) p.unshift({ x: stap[i], y: dal(stap[i]) - 4.6, s: 1.1, c: 2, spoor: i });
    return {
      begin: 0, rust: 6,
      knop: { proef: ['Breng de fout bijna zo laag als hij kan.', /bijna/,
        'Hoe vlakker de helling, hoe kleiner de stap. Dicht bij het laagste punt worden de stappen dus vanzelf klein, zolang het leertempo niet te groot is.'],
        l: 'Aantal stappen', tijd: [0, 8.2], per: 11, lees: (v, t) => 'Stap ' + Math.floor(t / 0.75) + ': de fout is ' + (v < 0.12 ? 'nog groot' : v < 0.7 ? 'al kleiner' : 'bijna zo klein als hij kan') },
      p, mv(d, q, t) {
        const T = (t % 11) / 0.75, i = Math.min(13, Math.floor(T));
        if (q.bal) { d.x = K.mix(stap[i], stap[i + 1], K.zacht((T - i) * 1.6)); d.y = dal(d.x) - 5; d.h = d.x / 4.6; }
        else if (q.spoor) d.o = T > q.spoor + 0.6 ? 0.75 : 0;
      }
    };
  });

  /* 4 · één neuron: vier signalen, elk met een eigen gewicht */
  scene('neuron', K => {
    const G = [[14, 0.9], [38, 0.35], [62, 0.65], [86, 0.15]], p = [];
    G.forEach(([y, g]) => {
      K.schijf(9, y, 6, 14).forEach(([x, yy]) => p.push({ x, y: yy, s: 1.15, c: 1 }));
      for (let i = 0; i < 12 + g * 44; i++) p.push({ u: i / (12 + g * 44), y, s: 0.5 + g * 0.75, g, c: 0, in: true, k: i / (12 + g * 44), j: ((i * 7) % 5 - 2) * g });
    });
    K.schijf(62, 50, 15, 110).forEach(([x, y]) => p.push({ x, y, s: 1.2, c: 2, kern: Math.hypot(x - 62, y - 50) }));
    for (let i = 0; i < 26; i++) p.push({ u: i / 26, s: 1.1, c: 2, uit: true });
    return {
      knop: { proef: ['Laat het neuron het bovenste signaal bijna negeren.', /nauwelijks/,
        'Een laag gewicht dempt een signaal. Leren is precies dit: gewichten bijstellen.'],
        l: 'Gewicht van het bovenste signaal', v: 0.9, lees: v => 'Gewicht ' + v.toFixed(2).replace('.', ',') + (v < 0.2 ? ': het telt nauwelijks mee' : v > 0.7 ? ': het telt zwaar mee' : ': het telt half mee') },
      p, mv(d, q, t, v) {
        if (q.in) { const u = (q.u + t * 0.16) % 1; const [x, y] = K.bocht([15, q.y], [38, q.y], [48, 50 + (q.y - 50) * 0.18], u); d.x = x; d.y = y + q.j; d.o = Math.min(1, u * 8); if (q.y === 14) { d.s = 0.35 + v; if (q.k > 0.12 + v) d.o = 0; } }
        else if (q.uit) { const u = (q.u + t * 0.2) % 1; d.x = 78 + u * 22; d.y = 50; d.s = 0.5 + v * 0.8; d.o = 1 - u * u; }
        else if (q.kern != null) { const k = 0.78 + 0.25 * v + 0.05 * Math.sin(t * 2.4 - q.kern / 5); d.x = 62 + (q.x - 62) * k; d.y = 50 + (q.y - 50) * k; }
      }
    };
  });

  /* 5 en 6 · hetzelfde netwerk: eerst loopt het signaal vooruit, daarna de fout terug */
  function net(terug) {
    return (K, r) => {
      const L = [4, 6, 6, 3].map((n, l) => Array.from({ length: n }, (_, i) => [6 + l * 29.3, 50 + (i - (n - 1) / 2) * (l === 0 ? 20 : l === 3 ? 22 : 16.5)]));
      const E = []; for (let l = 0; l < 3; l++) L[l].forEach(a => L[l + 1].forEach(b => E.push([a, b, l, r()])));
      const p = L.flatMap((rij, l) => rij.map(([x, y]) => ({ x, y, s: 4.1, c: terug && l === 3 ? 3 : 1, l, h: r() * 6, w: r() })));
      while (p.length < 350) { const e = E[p.length % E.length]; p.push({ e, u: r(), s: 0.45 + e[3] * 0.75, c: terug ? 3 : 2, puls: true }); }
      const rang = new Map(E.slice().sort((a, b) => b[3] - a[3]).map((e, i) => [e, i / E.length]));
      return {
        knop: terug ? { proef: ['Bij welke fout valt er niets te leren?', /^Geen/,
        'Zonder fout stroomt er niets terug en blijft elk gewicht staan. Een model leert van wat het fout doet.'],
        l: 'Grootte van de fout', v: 0.7, lees: v => v < 0.05 ? 'Geen fout: niets bij te stellen' : v < 0.4 ? 'Kleine fout: kleine bijstelling' : 'Grote fout: grote bijstelling' }
          : { proef: ['Laat ongeveer de helft van de verbindingen meetellen.', /^(3[5-9]|4[0-3]) van/,
        'De zwakste verbindingen vallen hier het eerst weg. De sterkste blijven het signaal dragen.'],
        l: 'Verbindingen die meetellen', v: 1, lees: v => Math.round(v * 78) + ' van de 78 verbindingen dragen iets over' },
        p, mv(d, q, t, v) {
          const T = t * 0.42;
          if (q.puls) {
            const u = (T + q.u * 0.5 + q.e[2] * (terug ? 0.34 : -0.34) + 9) % 1, w = terug ? 1 - u : u, [a, b] = q.e;
            d.x = K.mix(a[0], b[0], w); d.y = K.mix(a[1], b[1], w); d.o = Math.min(1, Math.min(u, 1 - u) * 7);
            if (terug) d.s *= v * 1.5; else if (rang.get(q.e) >= v) d.o = 0;
          } else { const g = Math.max(0, Math.sin((T + q.l * (terug ? 0.34 : -0.34)) * 6.28)); d.s = 3.8 + g * (terug ? q.w * 2.3 * v : 0.8); d.h = q.h + (terug ? Math.sin(t * 0.9 + q.w * 9) * 1.3 * v : 0); }
        },
        lijn(pen, t, dek) { dek(0.28); E.forEach(([a, b]) => pen.lijn([a, b], 0.28, 0)); dek(1); }
      };
    };
  }
  scene('netwerk', net(false));
  scene('backpropagation', net(true));

  /* 7 · de ene lijn snapt het patroon, de andere stampt alle punten */
  scene('generaliseren', (K, r) => {
    const goed = x => 52 - 26 * Math.sin(x / 17 + 0.3), pt = Array.from({ length: 13 }, (_, i) => [4 + i * 7.7, goed(4 + i * 7.7) + (r() - 0.5) * 24]);
    const wild = [];
    for (let i = 0; i < 12; i++) for (let u = 0; u < 1; u += 0.05) wild.push([K.mix(pt[i][0], pt[i + 1][0], u), K.mix(pt[i][1], pt[i + 1][1], u) + Math.sin(u * Math.PI) * (i % 2 ? 21 : -21)]);
    wild.push(pt[12]);
    return {
      knop: { proef: ['Laat het model het patroon volgen in plaats van de ruis.', /volgt/,
        'Het model raakt nu niet elk punt, en juist daardoor werkt het beter op punten die het nog nooit zag.'],
        l: 'Hoe ingewikkeld mag het model zijn?', v: 0.95, lees: v => v < 0.2 ? 'De stippellijn volgt het patroon' : v < 0.65 ? 'De lijn buigt al mee met toevallige afwijkingen' : 'De lijn volgt elk punt: uit het hoofd geleerd' },
      p: pt.map(([x, y]) => ({ x, y, s: 2.5, c: 1 }))
        .concat(K.langs(215, wild).map(([x, y], i) => ({ x, y, s: 0.65, c: 0, i })))
        .concat(Array.from({ length: 130 }, (_, i) => ({ x: i / 129 * 100, y: goed(i / 129 * 100), s: 0.95, c: 2 }))),
      mv(d, q, t, v) { if (q.i != null) d.y = K.mix(goed(q.x), q.y, v) + Math.sin(t * 1.7 + q.i * 0.2) * 0.8; }
    };
  });

  /* 8 · woorden die in stukjes breken */
  scene('tokens', K => {
    const W = [['on', 'betaal', 'baar'], ['ver', 'zeker', 'ing'], ['fiets', 'en', 'maker'], ['woord', 'en', 'boek'], ['huis', 'baas', 'je']], B = [];
    W.forEach((w, j) => {
      const b = w.map(s => s.length * 4.4 + 5), tot = b.reduce((a, c) => a + c, 0); let x = 50 - tot / 2;
      w.forEach((s, i) => { B.push({ s, x, w: b[i], y: 10 + j * 20, i: i - 1, j }); x += b[i]; });
    });
    const uiteen = (b, t, v) => b.i * v * (7 + 1.2 * Math.sin(t * 0.8 - b.j * 0.55));
    const p = B.flatMap(b => K.langs(24, [[b.x + 1, b.y - 6.5], [b.x + b.w - 1, b.y - 6.5], [b.x + b.w - 1, b.y + 6.5], [b.x + 1, b.y + 6.5], [b.x + 1, b.y - 6.5]]).map(([x, y]) => ({ x, y, s: 0.8, c: b.i === 0 ? 2 : b.i < 0 ? 1 : 0, b })));
    return { knop: { proef: ['Schuif de tokens terug tot vijf gewone woorden.', /^Jij/,
        'Zo zie jij ze. Het model krijgt alleen de losse stukken, en daarom kan letters tellen misgaan.'],
        l: 'Trek de woorden uit elkaar', v: 0.8, lees: v => v < 0.15 ? 'Jij leest vijf woorden' : 'Het model leest vijftien tokens' }, p, mv(d, q, t, v) { d.x += uiteen(q.b, t, v); }, lijn(pen, t, dek, v) { B.forEach(b => pen.tekst(b.s, b.x + b.w / 2 + uiteen(b, t, v), b.y + 0.4, 7)); } };
  });

  /* 9 · woorden met een plek op de kaart */
  scene('embeddings', (K, r) => {
    const G = [[24, 21, ['koning', 'koningin', 'prins']], [77, 27, ['appel', 'peer', 'kers']], [26, 76, ['fiets', 'trein', 'auto']], [76, 79, ['blij', 'vrolijk', 'trots']]], W = [], p = [];
    G.forEach(([x, y, ws], g) => {
      ws.forEach((w, i) => { const q = { w, rx: 10 + r() * 66, ry: 6 + r() * 88, x: x + [-7, 5, -3][i], y: y + (i - 1) * 9.5, f: g + i * 2 }; W.push(q); p.push({ rx: q.rx, ry: q.ry, x: q.x, y: q.y, s: 1.9, c: 2, f: q.f, h: r() * 6 }); });
      for (let i = 0; i < 78; i++) { const a = r() * 6.28, d = (r() + r()) * 13.5; p.push({ rx: r() * 100, ry: r() * 100, x: x + Math.cos(a) * d * 1.15, y: y + Math.sin(a) * d, s: 0.4 + r() * 0.4, c: 0, f: r() * 6 }); }
    });
    const zweef = (f, t) => [Math.sin(t * 0.5 + f) * 0.8, Math.cos(t * 0.42 + f) * 0.8];
    return {
      knop: { proef: ['Laat het model alles vergeten wat het gelezen heeft.', /^Nog niets/,
        'Zonder tekst weet het model niet dat koning en koningin bij elkaar horen. Die plek komt uit de zinnen waarin een woord staat.'],
        l: 'Hoeveel tekst heeft het model gelezen?', v: 1, lees: v => v < 0.15 ? 'Nog niets: elk woord staat zomaar ergens' : v < 0.8 ? 'Woorden schuiven naar hun buren toe' : 'Veel: wat op elkaar lijkt, ligt bij elkaar' },
      p, mv(d, q, t, v) { const z = zweef(q.f, t); d.x = K.mix(q.rx, q.x, v) + z[0]; d.y = K.mix(q.ry, q.y, v) + z[1]; },
      lijn(pen, t, dek, v) { W.forEach(w => { const z = zweef(w.f, t); pen.tekst(w.w, K.mix(w.rx, w.x, v) + 3.4 + z[0], K.mix(w.ry, w.y, v) + 0.3 + z[1], 4.6, { lijn: 'left' }); }); }
    };
  });

  /* 10 · de lijst met kansen op het volgende woord */
  scene('volgend-woord', K => {
    const W = [['bank', 40], ['mat', 27], ['stoel', 15], ['vensterbank', 9], ['maan', 2]];
    // echte temperatuur: elke kans tot de macht 1/T, daarna weer optellen tot 100%
    const temp = v => 0.2 + v * 1.8, kans = (j, v) => { const m = W.map(([, k]) => Math.pow(k / 40, 1 / temp(v))); return m[j] / m.reduce((a, b) => a + b, 0); };
    const p = W.flatMap((w, j) => K.raster(0, -3.6, 1, 3.6, 18, 4).map(([x, y]) => ({ x: 38, y: 34 + j * 15 + y, s: 0.95, c: j ? 0 : 2, j, dx: x })));
    return {
      knop: { proef: ['Geef «maan» minstens 5% kans.', /«maan» ([5-9]|\d\d)%/,
        'Bij een hoge temperatuur komen de kansen dichter bij elkaar. Dat geeft meer verrassing, en ook meer onzin.'],
        l: 'Temperatuur', v: 0.445, lees: v => temp(v).toFixed(1).replace('.', ',') + ': «bank» krijgt ' + Math.round(kans(0, v) * 100) + '%, «maan» ' + Math.round(kans(4, v) * 100) + '%' },
      p, mv(d, q, t, v) { d.x = 38 + q.dx * kans(q.j, v) * 64; },
      lijn(pen, t) {
        pen.tekst('De kat ligt op de', 0, 9, 8, { lijn: 'left' });
        const na = pen.g.measureText('De kat ligt op de').width + 3;
        if (t % 1.2 < 0.75) pen.lijn([[na, 5], [na, 13]], 1, 2);
        W.forEach(([w], j) => pen.tekst(w, 34, 34.4 + j * 15, 5.2, { lijn: 'right', kleur: j ? null : 2 }));
      }
    };
  });

  /* 11 · «hij» kijkt terug: hoe dikker de stroom, hoe meer aandacht */
  scene('attention', (K, r) => {
    const W = ['De', 'hond', 'sliep', 'want', 'hij', 'was', 'moe'], y = i => 6 + i * 14.6, A = [[0, 0.1], [1, 1], [2, 0.42], [3, 0.12]], p = [];
    const kracht = v => { const m = A.map(([, g]) => Math.pow(g, v * 2)), som = m.reduce((a, b) => a + b, 0); return m.map(x => x / som); };
    A.forEach(([i]) => { for (let k = 0; k < 82; k++) p.push({ i, k: k / 82, u: r(), j: r() - 0.5, s: 1, c: i === 1 ? 2 : 0 }); });
    K.schijf(27, y(4), 2.6, 7).forEach(([x, yy]) => p.push({ x, y: yy, s: 1.1, c: 1, vast: true }));
    A.forEach(([i, g]) => p.push({ x: 27, y: y(i), s: 1.2 + g * 2.2, c: g === 1 ? 2 : 0, vast: true }));
    let vv = -1, G = null;
    return {
      knop: { proef: ['Geef «hond» minstens driekwart van de aandacht.', /^(7[5-9]|[89]\d)%/,
        'Nu weet het model vrijwel zeker wie «hij» is. De andere woorden tellen nog mee, maar nauwelijks.'],
        l: 'Hoe scherp kijkt «hij»?', v: 0.5, lees: v => Math.round(kracht(v)[1] * 100) + '% van de aandacht gaat naar «hond»' },
      p, mv(d, q, t, v) { if (q.vast) return; if (v !== vv) { G = kracht(v); vv = v; } const g = G[q.i]; const u = (q.u + t * 0.13) % 1, a = y(q.i), b = y(4), [x, yy] = K.bocht([30, a], [30 + (b - a) * 1.55, (a + b) / 2], [30, b], u); d.x = x + q.j * g * 13; d.y = yy; d.s = 0.5 + g * 1.1; d.o = q.k > g * 1.65 ? 0 : Math.min(1, Math.min(u, 1 - u) * 9); },
      lijn(pen, t, dek) { W.forEach((w, i) => { dek(i > 4 ? 0.45 : 1); pen.tekst(w, 21, y(i) + 0.3, 7, { lijn: 'right', kleur: i === 1 ? 2 : null }); }); dek(1); }
    };
  });

  /* 12 · ruis wordt een antwoord */
  scene('training', (K, r) => {
    const doel = K.langs(110, [[8, 14], [92, 14], [92, 74], [42, 74], [24, 92], [24, 74], [8, 74], [8, 14]]).map(q => [q, 1]);
    [[18, 82, 26], [18, 74, 36], [18, 80, 46], [18, 55, 56]].forEach(([a, b, y]) => K.raster(a, y - 1.3, b, y + 1.3, Math.round((b - a) / 2.1), 2).forEach(q => doel.push([q, 2])));
    return {
      begin: 0, rust: 7,
      knop: { proef: ['Stop ergens halverwege de training.', /^(4[5-9]|5[0-5])%/,
        'Er staan al flarden, maar nog geen antwoord. In elke ronde worden de gewichten een beetje beter afgesteld.'],
        l: 'Training', tijd: [0, 6.2], per: 12, lees: v => v < 0.05 ? 'Alleen ruis' : v < 0.95 ? Math.round(v * 100) + '% van de training' : 'Klaar: uit ruis komt een antwoord' },
      p: doel.map(([[x, y], c]) => ({ x, y, s: 1.05, c, rx: r() * 100, ry: r() * 100, f: r() * 6 })),
      mv(d, q, t) {
        const T = t % 12, k = T < 10.5 ? K.zacht((T * 26 - q.x * 0.75 - q.y * 0.4) / 45) : 1 - K.zacht((T - 10.5) / 1.5);
        d.x = K.mix(q.rx + Math.sin(t * 2 + q.f) * 3, q.x, k); d.y = K.mix(q.ry + Math.cos(t * 1.7 + q.f) * 3, q.y, k); if (k < 0.6) d.c = 0;
      }
    };
  });

  /* 13 · het venster schuift: wat er boven uitvalt, is het model kwijt */
  scene('context', (K, r) => {
    const p = [], R = 14, rand = v => 84 - v * 69;
    for (let j = 0; j < R; j++) { const n = 14 + Math.floor(r() * 9), geel = j % 5 === 0; for (let i = 0; i < n; i++) p.push({ x: 22 + i * 2.6, j, s: 1, c: geel ? 2 : 1 }); }
    return {
      knop: { proef: ['Maak het venster zo klein dat er hooguit drie regels in passen.', /past 1|passen [23] /,
        'Wat boven het venster staat, krijgt het model niet meer te lezen. De app stuurt die regels niet meer mee.'],
        l: 'Grootte van het venster', v: 0.85, lees: v => { const n = Math.round((94 - rand(v)) / 7.6); return n === 1 ? 'Er past 1 regel in' : 'Er passen ' + n + ' regels in'; } },
      p, mv(d, q, t, v) { const R0 = rand(v); const y = 100 - ((q.j * 7.6 + t * 4) % (R * 7.6)); d.y = y; if (y < R0 - 1) { d.o = K.klem((y + 6) / 30, 0, 1) * 0.5; d.c = 0; } else if (y > 92) d.o = (100 - y) / 8; },
      lijn(pen, t, dek, v) { const R0 = rand(v); pen.lijn([[14, R0], [86, R0], [86, 94], [14, 94], [14, R0]], 1.1, null); }
    };
  });

  /* 14 · uit een kast vol stukken komen er drie naar voren */
  scene('rag', K => {
    const KEUS = [3, 11, 17], p = [];
    for (let k = 0; k < 24; k++) {
      const x = 9 + (k % 6) * 16.4, y = 11 + Math.floor(k / 6) * 18, w = KEUS.indexOf(k);
      K.raster(-4, -5, 4, 5, 3, 5).forEach(([a, b], i) => { if (i !== 14) p.push({ x: x + a, y: y + b, s: 0.95, c: 0, w, a, b }); });
    }
    return {
      knop: { proef: ['Schuif tot er precies twee fragmenten zijn opgehaald.', /^2 van/,
        'Het model leest alleen de opgehaalde fragmenten, niet alle documenten. Zit het goede fragment er niet bij, dan kan het model de vraag niet goed beantwoorden.'],
        l: 'Zoek op', tijd: [0.4, 3.4], per: 9, lees: (v, t) => [0, 1, 2].filter(w => t > 1.8 + w * 0.5).length + ' van 3 fragmenten in de context' },
      p, mv(d, q, t) {
        if (q.w < 0) return;
        const k = K.zacht(((t % 9) - 1.2 - q.w * 0.5) / 1) * (1 - K.zacht(((t % 9) - 7.8) / 1));
        d.c = (t % 9) > 0.6 ? 2 : 0; d.x = K.mix(q.x, 26 + q.w * 24 + q.a * 1.35, k); d.y = K.mix(q.y, 90 + q.b * 1.25, k); d.s = 0.95 + 0.35 * k;
      }
    };
  });

  /* 15 · de lus: denken, doen, kijken */
  scene('agents', (K, r) => {
    const S = ['denken', 'doen', 'kijken'].map((w, i) => { const a = -1.5708 + i * TAU / 3; return { w, a, x: 50 + 35 * Math.cos(a), y: 54 + 35 * Math.sin(a) }; });
    const p = S.flatMap((s, i) => K.schijf(s.x, s.y, 14, 84).map(([x, y]) => ({ x, y, s: 1.05, c: 0, i, d: Math.hypot(x - s.x, y - s.y) })));
    for (let i = 0; i < 100; i++) p.push({ u: r(), j: (r() - 0.5) * 3.4, s: 0.5 + r() * 0.5, c: 1, baan: true });
    p.push({ kop: true, s: 3.2, c: 2 });
    return {
      begin: 0, rust: 2,
      knop: { proef: ['Zoek het moment waarop de agent kijkt wat er gebeurde.', /kijken/,
        'Zonder deze stap werkt een agent blind. Door te kijken merkt hij dat iets mislukte en kan hij het anders proberen.'],
        l: 'Eén ronde', tijd: [0, 5.7], per: 5.882, lees: (v, t) => 'De agent is aan het ' + S[Math.round(t * 0.17 * 3) % 3].w },
      p, mv(d, q, t) {
        const kop = t * 0.17 % 1;
        if (q.baan || q.kop) { const a = -1.5708 + TAU * (q.kop ? kop : (q.u + t * 0.045) % 1), R = 35 + (q.j || 0); d.x = 50 + R * Math.cos(a); d.y = 54 + R * Math.sin(a); if (S.some(s => Math.hypot(d.x - s.x, d.y - s.y) < 14.5)) d.o = 0; return; }
        let v = Math.abs(kop - q.i / 3); v = Math.min(v, 1 - v); const aan = K.zacht(1 - (v - 0.05) / 0.07);
        if (aan > 0.5) d.c = 2; const k = 1 + aan * 0.1, s = S[q.i]; d.x = s.x + (q.x - s.x) * k; d.y = s.y + (q.y - s.y) * k; if (Math.abs(q.y - s.y) < 4.2) d.o = 0;
      },
      lijn(pen) { S.forEach(s => pen.tekst(s.w, s.x, s.y + 0.3, 5.4)); }
    };
  });

  /* 16 · alle vijftien ideeën op één route */
  scene('overzicht', K => {
    const pad = u => [50 + 40 * Math.sin(u * 9.2 + 0.4) * (0.75 + 0.25 * u), 96 - u * 92];
    const p = Array.from({ length: 15 }, (_, i) => { const [x, y] = pad(i / 14); return { x, y, s: 3.4, c: 1, i, h: i }; });
    for (let i = 0; i < 300; i++) p.push({ u: i / 300, j: ((i * 7) % 11 / 11 - 0.5) * 2, s: 0.7, c: 0 });
    return { p, mv(d, q, t) { const T = t * 0.09 % 1.15, zelf = window.TONEEL.af(-1); if (zelf) { if (q.i != null) { if (window.TONEEL.af(q.i)) { d.c = 2; d.s = 4.2 + 0.3 * Math.sin(t * 2 + q.i); } else { d.c = 0; d.s = 2.6; } } else { const [x, y] = pad(q.u); d.x = x + q.j; d.y = y; if (window.TONEEL.af(Math.floor(q.u * 14)) && window.TONEEL.af(Math.ceil(q.u * 14))) d.c = 2; } return; } if (q.i != null) { if (q.i / 14 <= T) { d.c = 2; d.s = 3.4 + 1.6 * Math.exp(-(T - q.i / 14) * 22); } } else { const [x, y] = pad(q.u); d.x = x + q.j; d.y = y; if (q.u <= T) d.c = 2; } } };
  });
})();
