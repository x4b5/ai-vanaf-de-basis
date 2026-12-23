/* De proefjes waarmee een hoofdstuk opent: eerst zelf vastlopen, dan pas de uitleg.
   Elk proefje bouwt zijn eigen inhoud in een lege <div id="px-…"> in index.html. */
(function () {
  'use strict';
  const { $, svg, h, rng, nl, lab } = AI;
  const knop = (tekst, doe, primair) => { const b = h('button', { type: 'button', class: 'btn' + (primair ? ' primair' : ''), text: tekst }); b.addEventListener('click', doe); return b; };
  const melding = () => h('p', { class: 'melding', 'aria-live': 'polite' });
  const zeg = (el, tekst, soort) => { el.className = 'melding' + (soort ? ' ' + soort : ''); el.textContent = tekst; };
  const leeg = el => { el.textContent = ''; return el; };
  let nr = 0;
  function schuif(naam, min, max, stap, waarde, toon, doe) {
    const id = 'px-r' + (++nr), uit = h('output', { for: id }), inp = h('input', { type: 'range', id, min, max, step: stap, value: waarde });
    const zet = () => { uit.textContent = toon(+inp.value); if (doe) doe(); };
    inp.addEventListener('input', zet);
    uit.textContent = toon(+waarde);
    return { el: h('label', { class: 'ctl', for: id }, [h('span', { class: 'ctl-l' }, [h('span', { text: naam }), uit]), inp]), v: () => +inp.value };
  }

  /* ---------- 1: jij bent het spamfilter ---------- */
  lab('regels-of-leren', () => {
    const DAGEN = [
      [['GRATIS telefoon voor jou', 1], ['Notulen van dinsdag', 0], ['Win een GRATIS reis', 1], ['Kom je zaterdag eten?', 0], ['Je pakket is bezorgd', 0], ['Je hebt een prijs gewonnen', 1]],
      [['Gratis parkeren bij de sporthal', 0], ['GR4TIS telefoon voor jou', 1], ['Foto’s van zaterdag', 0], ['W1n een gr@tis reis', 1], ['De prijs van de taart', 0], ['Je pr1js ligt klaar', 1]],
      [['G R A T I S voor jou', 1], ['Mijn nieuwe telefoon, zelfde nummer', 0], ['Op reis naar Texel, wie rijdt?', 0], ['Laatste kans: pr!js ophalen', 1], ['We gaan zaterdag winnen', 0], ['Uw telef00n wacht', 1]]
    ];
    const kaal = w => w.toLowerCase().replace(/[?,.:]/g, '');
    const box = $('#px-spam');
    let dag, lijst, scores;
    function begin() { dag = 0; lijst = []; scores = []; teken(); }
    const vangt = zin => zin.split(' ').some(w => lijst.includes(kaal(w)));
    function teken(focus) {
      leeg(box);
      const mails = DAGEN[dag], goed = mails.filter(([z, s]) => vangt(z) === !!s).length;
      box.appendChild(h('p', { class: 'px-dag', text: 'Dag ' + (dag + 1) + ' van 3' }));
      box.appendChild(h('p', { text: dag === 0 ? 'Tik op een woord om het te verbieden. Elke mail met zo’n woord gaat de spambak in.' : dag === 1 ? 'De spammer heeft je lijst door. Werkt hij nog? Voeg toe wat je nodig hebt.' : 'Weer iets nieuws. Houd je het bij?' }));
      const ul = h('ul', { class: 'px-mails' });
      mails.forEach(([zin, spam]) => {
        const weg = vangt(zin), ok = weg === !!spam;
        const p = h('p');
        zin.split(' ').forEach((w, i) => {
          const k = kaal(w), aan = lijst.includes(k);
          const b = h('button', { type: 'button', class: 'px-woord', 'aria-pressed': aan ? 'true' : 'false', 'data-w': k, text: w });
          b.addEventListener('click', () => { if (aan) lijst = lijst.filter(x => x !== k); else lijst.push(k); teken(k); });
          p.appendChild(b); p.appendChild(document.createTextNode(' '));
        });
        ul.appendChild(h('li', { class: weg ? 'weg' : '' }, [p, h('span', { class: 'px-lot ' + (ok ? 'goed' : 'fout'), text: weg ? (spam ? '✓ spambak' : '✗ gewone mail weg') : (spam ? '✗ spam in je inbox' : '✓ inbox') })]));
      });
      box.appendChild(ul);
      box.appendChild(h('p', { class: 'px-lijst' }, [h('b', { text: 'Jouw lijst: ' }), document.createTextNode(lijst.length ? lijst.join(', ') : 'nog leeg')]));
      const m = melding();
      zeg(m, goed + ' van de 6 mails staan goed.' + (goed === 6 && dag < 2 ? ' Op naar morgen.' : ''), goed === 6 ? 'goed' : '');
      box.appendChild(m);
      const rij = h('div', { class: 'row' });
      if (dag < 2) rij.appendChild(knop('Naar dag ' + (dag + 2), () => {
        scores.push(lijst.length); dag++;
        teken(); $('.px-dag', box).setAttribute('tabindex', '-1'); $('.px-dag', box).focus({ preventScroll: true });
      }, true));
      else if (lijst.length) {
        const oud = lijst.slice(); lijst = oud.slice(0, scores[1]);
        const zonder = mails.filter(([z, s]) => vangt(z) === !!s).length; lijst = oud;
        box.appendChild(h('p', { text: 'Je lijst van gisteren had vandaag ' + zonder + ' van de 6 goed. Nu staan er ' + lijst.length + ' woorden op, en morgen begint het opnieuw.' }));
      }
      if (dag || lijst.length) rij.appendChild(knop('Opnieuw', begin));
      box.appendChild(rij);
      if (focus) { const b = [...box.querySelectorAll('.px-woord')].find(x => x.dataset.w === focus); if (b) b.focus({ preventScroll: true }); }
    }
    begin();
    return {};
  });

  /* ---------- 2: schat de ritprijs ---------- */
  lab('model', () => {
    const box = $('#px-taxi'), ECHT = 54.2;
    const geld = x => '€ ' + nl(x, 2);
    box.appendChild(h('ul', { class: 'px-bonnen' }, [[3, 11.7], [8, 24.2], [12, 34.2]].map(([km, p]) => h('li', {}, [h('span', { text: km + ' km' }), h('b', { text: geld(p) })]))));
    box.appendChild(h('p', { text: 'Je wilt nu 20 kilometer ver. Wat denk je dat de meter aangeeft?' }));
    const m = melding(); m.hidden = true;
    const s = schuif('Jouw schatting', 20, 90, 0.2, 40, geld, () => { m.hidden = true; });
    box.appendChild(s.el);
    box.appendChild(h('div', { class: 'row' }, [knop('Rij de 20 kilometer', () => {
      const d = s.v() - ECHT, a = Math.abs(d); m.hidden = false;
      zeg(m, 'De meter staat op ' + geld(ECHT) + '. ' + (a < 0.6 ? 'Precies raak. Jij hebt het verband gevonden.' : 'Je zat er ' + geld(a) + (d > 0 ? ' boven. ' : ' onder. ') + (a < 4 ? 'Dichtbij, dus je voelde het verband al aan.' : 'Tip: van 8 naar 12 kilometer kostte € 10 extra.')), a < 4 ? 'goed' : '');
    }, true)]));
    box.appendChild(m);
    return {};
  });

  /* ---------- 3: zoek het dal in de mist ---------- */
  lab('leren', () => {
    const box = $('#px-mist'), W = 600, H = 260;
    let zaad = Math.floor(Math.random() * 1e6), dal, x, stap = 6, stappen, spoor, klaar;
    // een berg met één dal; links en rechts niet even steil
    const hoogte = p => { const d = p - dal; return d * d / 1e4 * (d < 0 ? 480 : 400); };
    const helling = p => hoogte(p + 0.5) - hoogte(p - 0.5);
    const sx = p => 20 + p / 100 * (W - 40), sy = p => H - 24 - hoogte(p) * 0.62;
    const s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'px-berg', role: 'img', 'aria-label': 'Een berghelling in de mist. Je ziet alleen de grond vlak bij je voeten.' }, box);
    const m = melding(), rij = h('div', { class: 'row' }), rij2 = h('div', { class: 'row' });
    box.appendChild(m); box.appendChild(rij); box.appendChild(rij2);
    const links = knop('← Stap naar links', () => zet(-1)), rechts = knop('Stap naar rechts →', () => zet(1));
    const maat = knop('', () => { stap = stap === 6 ? 2 : 6; maat.textContent = stap === 6 ? 'Neem kleine stappen' : 'Neem grote stappen'; });
    maat.textContent = 'Neem kleine stappen';
    const hier = knop('Dit is het dal', () => { klaar = true; teken(); }, true);
    [links, rechts, maat].forEach(b => rij.appendChild(b));
    rij2.appendChild(hier); rij2.appendChild(knop('Nieuwe berg', begin));
    function begin() {
      const r = rng(++zaad); dal = 28 + r() * 44; x = r() < 0.5 ? 4 + r() * 8 : 88 + r() * 8;
      stappen = 0; spoor = [x]; klaar = false; teken();
    }
    function zet(k) { x = Math.max(0, Math.min(100, x + k * stap)); stappen++; spoor.push(x); teken(); }
    function teken() {
      leeg(s);
      const id = 'px-m' + zaad, d = svg('defs', {}, s), g = svg('radialGradient', { id }, d);
      svg('stop', { offset: '0.35', 'stop-color': '#fff' }, g); svg('stop', { offset: '1', 'stop-color': '#000' }, g);
      const mask = svg('mask', { id: id + 'k' }, d);
      svg('rect', { width: W, height: H, fill: klaar ? '#fff' : '#000' }, mask);
      if (!klaar) svg('circle', { cx: sx(x), cy: sy(x), r: 46, fill: 'url(#' + id + ')' }, mask);
      svg('rect', { width: W, height: H, fill: klaar ? '#dff3ff' : '#dfe4f2' }, s);
      const land = svg('g', { mask: 'url(#' + id + 'k)' }, s);
      let pad = 'M0 ' + H; for (let p = -4; p <= 104; p++) pad += ' L' + sx(p).toFixed(1) + ' ' + Math.max(-20, sy(p)).toFixed(1); pad += ' L' + W + ' ' + H + ' Z';
      svg('path', { d: pad, fill: '#8ad6a4', stroke: '#14133d', 'stroke-width': 3, 'stroke-linejoin': 'round' }, land);
      if (klaar) {
        spoor.forEach(p => svg('circle', { cx: sx(p), cy: sy(p) - 5, r: 4, fill: '#ff9dc7', stroke: '#14133d', 'stroke-width': 1.5 }, s));
        svg('path', { d: 'M' + sx(dal) + ' ' + (sy(dal) - 4) + ' v-44 l26 9 l-26 9', fill: '#ffd84a', stroke: '#14133d', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, s);
      }
      const wx = sx(x), wy = sy(x);
      svg('path', { d: 'M' + wx + ' ' + (wy - 26) + ' V' + (wy - 12) + ' M' + (wx - 7) + ' ' + (wy - 1) + ' L' + wx + ' ' + (wy - 12) + ' L' + (wx + 7) + ' ' + (wy - 1) + ' M' + (wx - 8) + ' ' + (wy - 19) + ' H' + (wx + 8), fill: 'none', stroke: '#1d2bd8', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s);
      svg('circle', { cx: wx, cy: wy - 33, r: 7, fill: '#ffd84a', stroke: '#1d2bd8', 'stroke-width': 3 }, s);
      const k = helling(x), a = Math.abs(k), keer = stappen + (stappen === 1 ? ' stap' : ' stappen');
      [links, rechts, maat, hier].forEach(b => { b.disabled = klaar; });
      if (klaar) {
        const ver = Math.abs(x - dal);
        zeg(m, ver < 2.5 ? 'Je staat in het dal, na ' + keer + '. Zonder kaart, alleen op gevoel.' : 'De mist trekt op: het dal ligt nog een stukje naar ' + (x < dal ? 'rechts' : 'links') + '. Je zette ' + keer + '. Probeer het met kleinere stappen aan het eind.', ver < 2.5 ? 'goed' : 'fout');
      } else zeg(m, (a < 0.22 ? 'De grond voelt hier bijna vlak' : 'De grond loopt ' + (a > 3.2 ? 'steil' : a > 1.3 ? 'flink' : 'licht') + ' af naar ' + (k < 0 ? 'rechts' : 'links')) + '. ' + (stappen ? 'Je zette ' + keer + '.' : 'Welke kant ga je op?'));
    }
    begin();
    return {};
  });

  /* ---------- 5: één rechte streep door een cirkel ---------- */
  lab('netwerk', () => {
    const box = $('#px-streep'), r = rng(12), P = [];
    while (P.length < 40) {
      const x = r() * 2 - 1, y = r() * 2 - 1, d = Math.hypot(x, y), blauw = P.filter(p => p.c).length;
      if (P.some(p => Math.hypot(p.x - x, p.y - y) < 0.13)) continue;
      if (d < 0.5 && blauw < 18) P.push({ x, y, c: 1 }); else if (d > 0.66 && P.length - blauw < 22) P.push({ x, y, c: 0 });
    }
    const S = 340, sx = v => S / 2 + v * 155;
    const s = svg('svg', { viewBox: '0 0 ' + S + ' ' + S, class: 'px-vlak', role: 'img', 'aria-label': 'Blauwe rondjes in het midden, oranje vierkantjes eromheen, met een verschuifbare rechte streep.' });
    const m = melding(); let beste = 0, geraakt = false;
    const a = schuif('Richting van de streep', 0, 180, 3, 60, v => v + '°', () => { geraakt = true; teken(); });
    const p = schuif('Plek van de streep', -1, 1, 0.05, 0.6, v => v < -0.02 ? 'links van het midden' : v > 0.02 ? 'rechts van het midden' : 'door het midden', () => { geraakt = true; teken(); });
    box.appendChild(h('div', { class: 'cols' }, [s, h('div', { class: 'stack' }, [h('p', { text: 'Leg de streep zo dat blauw aan de ene kant ligt en oranje aan de andere.' }), a.el, p.el, m])]));
    function teken() {
      leeg(s);
      const t = a.v() * Math.PI / 180, nx = Math.cos(t), ny = Math.sin(t), c = p.v();
      const kant = q => q.x * nx + q.y * ny > c;
      let n = P.filter(q => kant(q) === !!q.c).length; const om = n < 20; if (om) n = 40 - n;
      const px = nx * c, py = ny * c, L = 4, veel = [[px - ny * L, py + nx * L], [px + ny * L, py - nx * L]], z = om ? -1 : 1;
      svg('rect', { width: S, height: S, fill: '#ffe3cf' }, s);
      svg('path', { d: 'M' + [veel[0], veel[1], [veel[1][0] + nx * L * z, veel[1][1] + ny * L * z], [veel[0][0] + nx * L * z, veel[0][1] + ny * L * z]].map(q => sx(q[0]).toFixed(1) + ' ' + sx(q[1]).toFixed(1)).join(' L') + ' Z', fill: '#d5dcff' }, s);
      svg('line', { x1: sx(veel[0][0]), y1: sx(veel[0][1]), x2: sx(veel[1][0]), y2: sx(veel[1][1]), stroke: '#14133d', 'stroke-width': 4 }, s);
      P.forEach(q => {
        const fout = (kant(q) !== om) !== !!q.c, X = sx(q.x), Y = sx(q.y);
        if (q.c) svg('circle', { cx: X, cy: Y, r: 6.5, fill: '#2f49e8' }, s); else svg('rect', { x: X - 6, y: Y - 6, width: 12, height: 12, rx: 2, fill: '#d9560b' }, s);
        if (fout) svg('circle', { cx: X, cy: Y, r: 11, fill: 'none', stroke: '#d02f2f', 'stroke-width': 2.5 }, s);
      });
      if (geraakt) beste = Math.max(beste, n);
      zeg(m, n + ' van de 40 staan goed. Wat fout staat, heeft een rode ring.' + (beste ? ' Jouw beste stand tot nu toe: ' + beste + '.' : ''));
    }
    teken();
    return {};
  });

  /* ---------- 6: zoek de zoute kok ---------- */
  lab('backpropagation', () => {
    const KOKS = [['de groentesnijder', 0.1], ['de kruidenkok', 0.6], ['de bouillonkok', 3.8]], BASIS = 9;
    const box = $('#px-soep');
    let pannen = [];
    function teken() {
      leeg(box);
      box.appendChild(h('p', { text: 'De soep scoort zoutheid ' + BASIS + ', een 5 is lekker. Laat één kok een snuf minder zout gebruiken en kook een nieuwe pan.' }));
      const ul = h('ul', { class: 'px-koks' });
      KOKS.forEach(([naam, d], i) => {
        const gedaan = pannen.includes(i), b = knop(gedaan ? 'Gekookt' : 'Kook een pan', () => { pannen.push(i); teken(); });
        b.disabled = gedaan; b.setAttribute('aria-label', 'Kook een pan waarin ' + naam + ' minder zout gebruikt');
        ul.appendChild(h('li', {}, [h('b', { text: naam.charAt(0).toUpperCase() + naam.slice(1) }),
          h('span', { class: 'px-zout', 'aria-hidden': 'true' }, [h('i', { style: 'width:' + (gedaan ? BASIS - d : BASIS) * 10 + '%' })]),
          h('span', { class: 'num', text: gedaan ? 'zoutheid ' + nl(BASIS - d) : 'zoutheid ' + nl(BASIS) }), b]));
      });
      box.appendChild(ul);
      const m = melding(); box.appendChild(m);
      if (pannen.length === 3) {
        zeg(m, 'Gevonden: de bouillonkok maakt het verschil, hij moet het meest veranderen. Het kostte je drie pannen soep, één per kok.', 'goed');
        box.appendChild(h('div', { class: 'row' }, [knop('Opnieuw', () => { pannen = []; teken(); })]));
      } else zeg(m, pannen.length ? 'Pannen gekookt: ' + pannen.length + '. Weet je nu al genoeg?' : 'Pannen gekookt: 0.');
    }
    teken();
    return {};
  });

  /* ---------- 7: Kluge Hans op de proef ---------- */
  lab('generaliseren', () => {
    const box = $('#px-hans'), r = rng(1907);
    let weet = true, ziet = true, log = [];
    const vink = (tekst, get, zet) => { const id = 'px-r' + (++nr), i = h('input', { type: 'checkbox', id }); i.checked = get; i.addEventListener('change', () => zet(i.checked)); return h('label', { class: 'row schakel', for: id }, [i, document.createTextNode(' ' + tekst)]); };
    box.appendChild(h('p', { text: 'Je mag de proef zo inrichten als je wilt. Stel tien sommen, verander iets, en stel er weer tien.' }));
    box.appendChild(vink('De vraagsteller kent het antwoord zelf', true, v => { weet = v; }));
    box.appendChild(vink('Hans kan de vraagsteller zien', true, v => { ziet = v; }));
    const uit = h('ol', { class: 'px-hans', 'aria-live': 'polite' }), m = melding();
    box.appendChild(h('div', { class: 'row' }, [knop('Stel tien sommen', () => {
      const goed = weet && ziet ? 9 : r() < 0.5 ? 1 : 0;
      const rij = Array.from({ length: 10 }, (_, i) => i < goed); for (let i = 9; i; i--) { const j = Math.floor(r() * (i + 1)); [rij[i], rij[j]] = [rij[j], rij[i]]; }
      log.push(weet + '|' + ziet);
      uit.insertBefore(h('li', {}, [h('span', { text: (weet ? 'kent het antwoord' : 'kent het antwoord niet') + ', ' + (ziet ? 'in beeld' : 'uit beeld') }),
        h('span', { class: 'px-tikken', 'aria-hidden': 'true' }, rij.map(g => h('i', { class: g ? 'goed' : 'fout', text: g ? '✓' : '✗' }))), h('b', { text: goed + ' van 10' })]), uit.firstChild);
      while (uit.children.length > 4) uit.lastChild.remove();
      const s = new Set(log);
      if (s.size === 1 && weet && ziet) zeg(m, 'Indrukwekkend. Kan dit paard rekenen? Zet eens een vinkje uit.');
      else if (!(s.has('true|false') && s.has('false|true'))) zeg(m, weet && ziet ? 'Nu gaat het weer goed.' : 'Opeens gaat het mis, terwijl de sommen even moeilijk zijn. Probeer ook het andere vinkje.', '');
      else zeg(m, 'Hans heeft allebei nodig: iemand die het antwoord weet, en iemand om naar te kijken. Met rekenen had het niets te maken.', 'goed');
    }, true)]));
    box.appendChild(m); box.appendChild(uit); zeg(m, 'Nog geen sommen gesteld.');
    return {};
  });

  /* ---------- 9: wat is een tazel? ---------- */
  lab('embeddings', () => {
    const ZIN = ['Ik vul de tazel met water.', 'Zet de tazel maar op het vuur.', 'Als de tazel fluit, is de thee bijna klaar.'];
    const WOORD = [['emmer', [1, 0, 0]], ['fluitketel', [1, 1, 1]], ['trein', [0, 0, 1]], ['soeppan', [1, 1, 0]]];
    const box = $('#px-tazel'); let n = 1;
    function teken() {
      leeg(box);
      box.appendChild(h('ol', { class: 'px-zinnen' }, ZIN.slice(0, n).map(z => h('li', { text: z }))));
      const kop = h('tr', {}, [h('th', { scope: 'col', text: 'Past het?' })].concat(ZIN.map((z, i) => h('th', { scope: 'col', text: 'zin ' + (i + 1) }))));
      const rijen = WOORD.map(([w, v]) => h('tr', { class: v.slice(0, n).every(Boolean) ? 'kan' : '' }, [h('th', { scope: 'row', text: w })].concat(v.map((k, i) => h('td', { class: i < n ? (k ? 'ja' : 'nee') : '', text: i < n ? (k ? 'past' : '–') : '?' })))));
      box.appendChild(h('table', { class: 'px-tabel' }, [h('thead', {}, [kop]), h('tbody', {}, rijen)]));
      const over = WOORD.filter(([, v]) => v.slice(0, n).every(Boolean)).map(x => x[0]), m = melding();
      zeg(m, n < 3 ? 'Na ' + (n === 1 ? 'één zin' : 'twee zinnen') + ' kan het nog zijn: ' + over.join(', ') + '.' : 'Een tazel is zoiets als een fluitketel. Niemand gaf je een definitie; je had genoeg aan de woorden eromheen.', n < 3 ? '' : 'goed');
      box.appendChild(m);
      box.appendChild(h('div', { class: 'row' }, [n < 3 ? knop('Nog een zin', () => { n++; teken(); const b = $('button', box); if (b) b.focus({ preventScroll: true }); }, true) : knop('Opnieuw', () => { n = 1; teken(); })]));
    }
    teken();
    return {};
  });

  /* ---------- 10: raad wat er komt ---------- */
  lab('volgend-woord', () => {
    // [stukje tekst, goede woord, andere keuzes, weetbaar?]
    const RONDE = [['Er was', 'eens', ['paars', 'omdat'], 1], ['een koning die drie', 'dochters', ['snel', 'regen'], 1], ['had. De oudste twee waren al', 'getrouwd', ['appel', 'onder'], 1], [', maar de jongste wilde niet met een prins', 'trouwen', ['fluiten', 'tafel'], 1], [', want ze was verliefd op de', 'tuinman', ['smid', 'molenaar'], 0]];
    const box = $('#px-raad'); let i, goed, tekst, laatste;
    function begin() { i = 0; goed = 0; tekst = ''; laatste = ''; teken(); }
    function teken(focus) {
      leeg(box);
      const p = h('p', { class: 'px-verhaal', 'aria-live': 'polite' }); box.appendChild(p);
      if (i >= RONDE.length) {
        p.textContent = tekst + '.';
        const m = melding();
        zeg(m, 'Je raadde ' + goed + ' van de 5 woorden. De eerste vier kon je weten. Bij het laatste kon het elk van de drie zijn: ' + (laatste ? 'jij had geluk.' : 'het was toevallig de tuinman.') + ' Een taalmodel weet dat ook niet, en verdeelt daar zijn kansen.', 'goed');
        box.appendChild(m); box.appendChild(h('div', { class: 'row' }, [knop('Opnieuw', begin)])); return;
      }
      const [stuk, woord, anders] = RONDE[i], vooraf = tekst + (tekst && !/^[,.]/.test(stuk) ? ' ' : '') + stuk + ' ';
      p.appendChild(document.createTextNode(vooraf)); p.appendChild(h('span', { class: 'px-gat', text: '…' }));
      const r = rng(i + 3), keuzes = [woord].concat(anders).map(w => [r(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]), m = melding();
      const rij = h('div', { class: 'row' }, keuzes.map(w => knop(w, () => {
        const ok = w === woord; if (ok) goed++; laatste = ok;
        tekst = vooraf + woord; i++; teken(true);
        if (i < RONDE.length) zeg($('.melding', box), ok ? 'Goed: «' + woord + '».' : 'Er stond «' + woord + '». Verder met het volgende woord.', ok ? 'goed' : '');
      })));
      box.appendChild(rij); zeg(m, 'Woord ' + (i + 1) + ' van 5.'); box.appendChild(m);
      if (focus) $('button', box).focus({ preventScroll: true });
    }
    begin();
    return {};
  });
})();
