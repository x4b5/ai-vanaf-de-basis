/* De meesterproef: een echt, heel klein taalmodel. Het telt welke woorden op elkaar volgen in de tekst die je kiest,
   en voorspelt daarmee het volgende woord. Niets is voorgekookt: elke zin en elk percentage wordt hier berekend. */
(function () {
  'use strict';
  const { $, svg, h, rng, nl, lab, smal } = AI;
  const HAVEN = ['het schip ligt aan de nieuwe kade', 'het schip wacht op de loods', 'de loods stapt aan boord van het schip', 'de loods vaart mee naar de haven',
    'de kraan lost de lading van het schip', 'de kraan staat op de nieuwe kade', 'de sleepboot trekt het schip naar de kade', 'de sleepboot wacht bij de ingang van de haven',
    'de kapitein belt met de loods', 'de kapitein wacht op de sleepboot', 'de sluis gaat open voor het schip', 'de sluis blijft dicht tot het water zakt',
    'het water stijgt in de oude haven', 'het water zakt aan het eind van de middag', 'de vrachtwagen rijdt naar de kade', 'de vrachtwagen brengt de lading naar het pakhuis',
    'het pakhuis staat in de oude haven', 'het pakhuis ligt vol met koffie', 'de douane controleert de lading in het pakhuis', 'de douane wacht op de kapitein',
    'de brug gaat open voor de sleepboot', 'de brug blijft dicht in de middag', 'de matroos gooit een touw naar de kade', 'de matroos brengt koffie naar de kapitein'];
  const WEER = ['de zon schijnt in het hele land', 'de zon schijnt in het zuiden', 'de wind waait uit het westen', 'de wind waait over de zee',
    'de regen trekt over het hele land', 'de regen valt in het noorden', 'het regent in het oosten van het land', 'het regent in de middag',
    'het waait hard op de wadden', 'het waait hard aan de kust', 'in de ochtend is er mist in het oosten', 'in de ochtend schijnt de zon',
    'in de middag valt er regen', 'in de middag waait het hard aan de kust', 'in de avond is het droog', 'in de avond trekt de regen weg',
    'in de nacht vriest het in het noorden', 'in de nacht is het helder', 'aan de kust waait de wind uit het westen', 'aan zee is het morgen droog',
    'morgen is het droog en helder', 'morgen valt er sneeuw in het oosten', 'de sneeuw blijft liggen in het noorden', 'de mist blijft hangen in het zuiden'];
  const DATA = [HAVEN, WEER, HAVEN.concat(WEER)], TEMP = [0.4, 1, 1.8], AANTAL = 200, EIND = '.', MIN = 0.0005;

  function bouw(d, orde) {
    const tel = new Map(), drie = new Set(), woorden = new Set([EIND]);
    DATA[d].forEach(z => {
      const w = ['', '', ''].concat(z.split(' '), EIND);
      for (let i = 3; i < w.length; i++) {
        const s = w.slice(i - orde, i).join(' '), m = tel.get(s) || new Map();
        m.set(w[i], (m.get(w[i]) || 0) + 1); tel.set(s, m); woorden.add(w[i]); drie.add(w.slice(i - 2, i + 1).join(' '));
      }
    });
    return { tel, drie, woorden: [...woorden], orde, zinnen: new Set(DATA[d]) };
  }
  // kans op elk volgend woord; ook een nooit gezien woord houdt een heel kleine kans, net als bij een echt model
  function kansen(M, vorig, T) {
    const m = M.tel.get(vorig.slice(-M.orde).join(' ')) || new Map(), g = M.woorden.map(w => Math.pow((m.get(w) || 0) + MIN, 1 / T)), s = g.reduce((a, b) => a + b, 0);
    return g.map(x => x / s);
  }
  function zin(M, T, r) {
    const w = ['', '', '']; let drieGezien = true;
    while (w.length < 17) {
      const p = kansen(M, w, T); let x = r(), i = 0; while (i < p.length - 1 && (x -= p[i]) > 0) i++;
      w.push(M.woorden[i]); if (!M.drie.has(w.slice(-3).join(' '))) drieGezien = false;
      if (M.woorden[i] === EIND) break;
    }
    const af = w[w.length - 1] === EIND, t = w.slice(3, af ? -1 : undefined).join(' ');
    return { t: t || '(niets)', c: M.zinnen.has(t) ? 0 : drieGezien && af ? 1 : 2 };
  }
  function maak(k) { const M = bouw(k[0], k[1] + 1), r = rng(12); return Array.from({ length: AANTAL }, () => zin(M, TEMP[k[2]], r)); }
  const deel = L => [0, 1, 2].map(c => L.filter(x => x.c === c).length / AANTAL);

  const SOORT = ['overgeschreven', 'nieuw', 'wankel'];
  const RONDE = [
    { t: 'Waar leert je model van?', kort: 'Tekst', o: [['24 zinnen over een haven', 'Haven'], ['24 zinnen uit het weerbericht', 'Weer'], ['Allebei door elkaar', 'Allebei']], les: 'Een model kan alleen praten over wat in zijn tekst stond.', hfst: ['training', 12] },
    { t: 'Hoeveel woorden mag het model terugkijken om het volgende te kiezen?', kort: 'Terugkijken', o: [['Eén woord', '1 woord'], ['Twee woorden', '2 woorden'], ['Drie woorden', '3 woorden']], les: 'Met één woord terug weet het model te weinig om een lopende zin te maken. Bij drie woorden is er in zo weinig tekst meestal nog maar één vervolg, en herhaalt het model vooral de zinnen die het kent.', hfst: ['generaliseren', 7] },
    { t: 'Hoe gewaagd mag het kiezen?', kort: 'Temperatuur', o: [['Voorzichtig: temperatuur 0,4', '0,4'], ['Gewoon: temperatuur 1', '1'], ['Wild: temperatuur 1,8', '1,8']], les: 'Hoe hoger de temperatuur, hoe vaker een woord gekozen wordt dat er bijna nooit past.', hfst: ['volgend-woord', 10] }
  ];
  const FOLDER = ['Het zwembad gaat elke dag om 7 uur open.', 'Een kaartje voor een kind kost 4 euro.', 'Op zondag is het golfslagbad dicht.', 'Honden mogen niet mee naar binnen.'];
  const VRAAG = ['Hoe laat gaat het zwembad open?', 'Wat kost een kaartje voor een kind?', 'Is er een sauna?'];
  const LEEG = new Set('hoe laat het de een er is wat voor om op naar mee elke dag niet'.split(' '));
  const kern = s => s.toLowerCase().replace(/[^a-z ]/g, '').split(' ').filter(w => w && !LEEG.has(w));
  function zoek(v) { const q = kern(v); const b = FOLDER.map(f => [f, kern(f).filter(w => q.includes(w)).length]).sort((a, c) => c[1] - a[1])[0]; return b[1] ? b[0] : null; }

  lab('overzicht', () => {
    const doos = $('#mp'); let k = [], op = 0, vraag = 0, rag = false;
    const regel = z => h('li', { class: 'mp-z' + z.c }, [h('span', { text: z.t }), h('small', { text: SOORT[z.c] })]);
    function speel() {
      const n = k.length, R = RONDE[n]; doos.textContent = '';
      const kop = h('p', { class: 'mp-vraag', tabindex: '-1', text: R.t });
      doos.append(h('p', { class: 'sub', text: 'Stap ' + (n + 1) + ' van 3' }));
      if (n) {
        // voorproefje: met wat er al gekozen is, en verder één woord terug en een gewone temperatuur
        const L = maak([k[0], n > 1 ? k[1] : 0, 1]);
        doos.append(h('p', { text: n === 1 ? 'Je model heeft de tekst gelezen en kijkt nu één woord terug. Hieronder staan vier zinnen die het schrijft. Een zin heet wankel als er drie woorden achter elkaar staan die zo nooit in de tekst stonden, als hij begint of eindigt zoals geen enkele zin uit de tekst, of als hij niet wordt afgemaakt.' : 'Met ' + RONDE[1].o[k[1]][1] + ' terugkijken zegt het:' }), h('ul', { class: 'mp-zinnen' }, L.slice(0, 4).map(regel)));
      } else doos.append(h('p', { text: 'Je bouwt in drie stappen een taalmodel. Het is klein, maar elke kans wordt echt berekend: het telt welke woorden op elkaar volgen en voorspelt zo het volgende woord.' }));
      doos.append(kop, h('div', { class: 'mp-keuzes' }, R.o.map(([t], i) => { const b = h('button', { type: 'button', class: 'keus-knop', text: t }); b.addEventListener('click', () => { k = k.concat(i); (k.length < 3 ? speel() : slot()).focus({ preventScroll: true }); }); return b; })));
      return kop;
    }
    function slot() {
      doos.textContent = '';
      const kop = h('h3', { class: 'mp-vraag', tabindex: '-1', text: 'Je model schrijft 200 zinnen' }), veld = h('div'), tekst = h('p', { 'aria-live': 'polite' }), een = h('ul', { class: 'mp-zinnen' }), doel = h('p', { class: 'mp-doel', role: 'status' }), rijen = h('div', { class: 'mp-rijen' });
      const ander = h('button', { type: 'button', class: 'btn', text: 'Toon een andere zin' }), opnieuw = h('button', { type: 'button', class: 'btn', text: 'Begin opnieuw' });
      ander.addEventListener('click', () => { op = (op + 37) % AANTAL; teken(); });
      opnieuw.addEventListener('click', () => { k = []; speel().focus({ preventScroll: true }); });
      const vr = h('div', { class: 'mp-rijen' });
      doos.append(kop, h('p', { text: 'Elke knop is één zin. Klik op een knop om de zin te lezen.' }), veld, een, tekst, h('div', { class: 'row' }, [ander, opnieuw]), doel, h('h3', { text: 'Stel je model bij' }), rijen, h('h3', { text: 'Stel het model een vraag' }), h('p', { text: 'Een bezoeker van zwembad De Plons stelt je model een vraag. De folder van het zwembad zat niet in de tekst waarvan het leerde.' }), vr);
      const seg = (naam, o, aan, doe) => h('div', { class: 'seg', role: 'group', 'aria-label': naam }, o.map((t, c) => { const b = h('button', { type: 'button', 'aria-pressed': String(aan === c) }, [].concat(t).map((x, i) => h(i ? 'small' : 'span', { text: x }))); b.addEventListener('click', () => doe(c)); return b; }));
      const pct = x => Math.round(x * 100) + '%', aantal = x => Math.round(x * AANTAL);
      function teken() {
        const L = maak(k), d = deel(L), W = smal() ? 340 : 620, V = smal() ? 20 : 25, D = W / V;
        veld.textContent = '';
        const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + Math.ceil(AANTAL / V) * D, class: 'plot', role: 'img', 'aria-label': d.map((x, i) => pct(x) + ' ' + SOORT[i]).join(', ') }, veld);
        L.map((z, i) => ({ z, i })).sort((a, b) => a.z.c - b.z.c).forEach(({ z, i }, q) => {
          const x = (q % V + 0.5) * D, y = (Math.floor(q / V) + 0.5) * D, g = svg('g', { class: 'mp-knop z' + z.c + (i === op ? ' jij' : '') }, s);
          svg('circle', { cx: x, cy: y, r: D * (i === op ? 0.46 : 0.34) }, g);
          svg('line', { x1: x, y1: y, x2: x + Math.cos(i * 2.4) * D * 0.28, y2: y + Math.sin(i * 2.4) * D * 0.28 }, g);
          g.addEventListener('click', () => { op = i; teken(); });
        });
        een.textContent = ''; een.append(regel(L[op]));
        tekst.textContent = 'Letterlijk overgeschreven: ' + aantal(d[0]) + '. Nieuw: ' + aantal(d[1]) + '. Die zinnen stonden niet in de tekst, maar elke drie woorden achter elkaar wel. Wankel: ' + aantal(d[2]) + '. Daarin staan drie woorden achter elkaar die zo nooit in de tekst stonden, of het begin of het eind klopt niet.';
        const raak = d[1] >= 0.4 && d[2] <= 0.1;
        doel.classList.toggle('af', raak); doel.textContent = '';
        doel.append(h('strong', { text: raak ? 'Gehaald. ' : 'Opdracht: ' }), raak ? 'Je model maakt veel nieuwe zinnen, en bijna allemaal lopen ze goed. Makers van echte modellen zoeken dezelfde balans: het model moet meer doen dan herhalen, maar geen onzin schrijven.' : 'maak een model met minstens 40% nieuwe zinnen en hooguit 10% wankele.');
        rijen.textContent = '';
        RONDE.forEach((R, i) => rijen.append(h('div', { class: 'mp-rij' }, [h('b', { text: R.kort }), seg(R.kort, R.o.map(([, t], c) => [t, pct(deel(maak(k.map((x, q) => q === i ? c : x)))[1]) + ' nieuw']), k[i], c => { k = k.map((x, q) => q === i ? c : x); teken(); rijen.children[i].querySelectorAll('button')[c].focus({ preventScroll: true }); }), h('p', { html: R.les + ' <a href="#' + R.hfst[0] + '">Hoofdstuk ' + R.hfst[1] + '</a>' })])));
        antwoord();
      }
      function antwoord(fok) {
        const f = rag ? zoek(VRAAG[vraag]) : null, uit = rag ? f || 'Dat staat niet in de folder.' : zin(bouw(k[0], k[1] + 1), TEMP[k[2]], rng(40 + vraag)).t + '.';
        vr.textContent = '';
        vr.append(h('div', { class: 'mp-rij' }, [h('b', { text: 'De vraag' }), seg('De vraag', VRAAG, vraag, c => { vraag = c; antwoord([0, c]); })]),
          h('div', { class: 'mp-rij' }, [h('b', { text: 'Eerst opzoeken in de folder' }), seg('Eerst opzoeken', ['Nee', 'Ja'], +rag, c => { rag = !!c; antwoord([1, c]); })]),
          h('div', { class: 'mp-antwoord', role: 'status' }, [h('span', { class: 'sub', text: 'Antwoord' }), h('p', { text: uit })]),
          h('p', { html: (rag ? (f ? 'Het antwoord komt nu uit de folder, niet uit wat het model geleerd heeft. Aan het model zelf is niets veranderd.' : 'Er is niets gevonden, en dat zeggen is hier het goede antwoord.') : 'Dit kleine model schrijft gewoon een zin die lijkt op de tekst waarvan het leerde. Het kent de folder niet en doet niets met de vraag.') + ' <a href="#rag">Hoofdstuk 14</a>' }));
        if (fok) vr.children[fok[0]].querySelectorAll('button')[fok[1]].focus({ preventScroll: true });
      }
      teken(); return kop;
    }
    speel();
    window.MEESTER = { maak, deel };
  });
})();
