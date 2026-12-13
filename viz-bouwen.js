/* Labs van deel 3: contextvenster, RAG, agents. */
(function () {
  'use strict';
  const { $, $$, svg, h, lab } = AI;

  /* ---------- 13: contextvenster ---------- */
  lab('context', () => {
    const B = [
      ['u', 'Hoi! Ik ben Sam. Belangrijk: ik ben allergisch voor noten.'],
      ['a', 'Hoi Sam, genoteerd: geen noten. Waar kan ik je mee helpen?'],
      ['u', 'Ik geef zaterdag een etentje voor zes vrienden. Heb je een idee voor een voorgerecht?'],
      ['a', 'Een pompoensoep met gember. Die kun je een dag eerder maken.'],
      ['u', 'Lekker. En als hoofdgerecht? Twee gasten eten vegetarisch.'],
      ['a', 'Een ovenschotel met geroosterde groenten en feta past dan voor iedereen.'],
      ['u', 'Welke wijn schenk ik daarbij?'],
      ['a', 'Een frisse witte wijn, bijvoorbeeld een sauvignon blanc.'],
      ['u', 'Top. Welk toetje raad je aan?']
    ].map(b => ({ wie: b[0], t: b[1], n: Math.round(b[1].split(' ').length * 1.4) + 3 }));
    const smax = $('#ctx-max'), volgende = $('#ctx-volgende');
    let getoond;
    function render() {
      const max = +smax.value; let som = 0, eerste = getoond;
      for (let i = getoond - 1; i >= 0; i--) { if (som + B[i].n > max) break; som += B[i].n; eerste = i; }
      const box = $('#ctx-gesprek'); box.textContent = '';
      B.slice(0, getoond).forEach((b, i) => {
        const buiten = i < eerste;
        box.appendChild(h('div', { class: 'bericht ' + b.wie + (buiten ? ' buiten' : '') }, [
          h('span', { text: b.t }), h('small', { text: (b.wie === 'u' ? 'Sam' : 'Assistent') + ' · ' + b.n + ' tokens' + (buiten ? ' · buiten het venster' : '') })]));
      });
      $('#ctx-max-out').textContent = max + ' tokens';
      $('#ctx-vol').textContent = som + ' van ' + max + ' tokens';
      $('#ctx-meter span').style.width = (som / max * 100) + '%';
      volgende.disabled = getoond >= B.length;
      const st = $('#ctx-status'), ziet = eerste === 0, eind = getoond >= B.length;
      st.className = 'melding ' + (ziet ? 'goed' : 'fout');
      st.textContent = ziet
        ? 'Het bericht over de notenallergie zit in het venster. Het model leest het bij elk antwoord opnieuw mee' + (eind ? ' en kan een toetje zonder noten voorstellen.' : '.')
        : 'Het bericht over de notenallergie is uit het venster gevallen. Het model krijgt het niet meer te lezen' + (eind ? ' en kan nu zomaar een notentaart aanraden. Het weet niet eens dat het iets mist.' : '.');
    }
    volgende.addEventListener('click', () => { if (getoond < B.length) { getoond++; render(); } });
    $('#ctx-reset').addEventListener('click', () => { getoond = 3; render(); });
    smax.addEventListener('input', render);
    getoond = 3; render();
  });

  /* ---------- 14: RAG ---------- */
  lab('rag', () => {
    const DOCS = [
      ['Vakantie', 'Medewerkers met een volledig dienstverband hebben recht op 25 vakantiedagen per jaar. Vakantie vraag je minimaal vier weken vooraf aan bij je leidinggevende.'],
      ['Ziekmelden', 'Ben je ziek? Bel vóór 6.30 uur naar de winkel waar je werkt. Een appje is niet genoeg. Meld je ook weer beter zodra je kunt werken.'],
      ['Openingstijden', 'De winkels zijn open van maandag tot en met zaterdag van 7.00 tot 18.00 uur. Op zondag zijn alle winkels gesloten.'],
      ['Reiskosten', 'Woon je verder dan tien kilometer van je werk, dan krijg je een reiskostenvergoeding van 23 cent per kilometer.'],
      ['Allergenen', 'Al onze broden kunnen sporen van noten en sesam bevatten. Vraagt een klant naar allergenen, pak dan altijd de allergenenkaart erbij.'],
      ['Personeelskorting', 'Medewerkers krijgen 30 procent korting op brood en gebak. De korting geldt niet voor bestellingen van taarten.']
    ];
    const STOP = new Set('de het een ik je jij we op in van is wat hoe heb moet mag als en of te dan bij voor naar aan ben doen krijg gaat laat hoeveel er zijn dat die met om ook nog kan mijn me u uw wij ze hij zij niet wel al tot per'.split(' '));
    const stam = w => w.length > 5 ? w.slice(0, 5) : w;
    const woorden = t => (t.toLowerCase().match(/[a-zà-ÿ]+/g) || []).filter(w => !STOP.has(w)).map(stam);
    const sets = DOCS.map(d => new Set(woorden(d[0] + ' ' + d[1])));
    const df = {}; sets.forEach(s => s.forEach(w => { df[w] = (df[w] || 0) + 1; }));
    const idf = w => Math.log(1 + DOCS.length / (df[w] || 0.5));
    const inp = $('#rag-in');
    function render() {
      const vraag = inp.value.trim(), q = Array.from(new Set(woorden(vraag)));
      const tot = q.reduce((s, w) => s + idf(w), 0) || 1;
      const scores = sets.map((s, i) => ({ i, s: q.reduce((a, w) => a + (s.has(w) ? idf(w) : 0), 0) / tot }));
      const gesorteerd = scores.slice().sort((a, b) => b.s - a.s);
      const top = gesorteerd[0].s, gekozen = top > 0 ? gesorteerd.filter(o => o.s >= 0.4 * top).slice(0, 2).map(o => o.i) : [];
      const box = $('#rag-bronnen'); box.textContent = '';
      DOCS.forEach((d, i) => {
        const balk = document.createElement('i'); balk.style.width = Math.round(scores[i].s * 100) + '%';
        box.appendChild(h('div', { class: 'bron' + (gekozen.indexOf(i) >= 0 ? ' gekozen' : '') }, [
          h('b', { text: d[0] + (gekozen.indexOf(i) >= 0 ? ' · gekozen' : '') }), h('span', { text: d[1] }),
          h('span', { class: 'score' }, [h('span', null, [balk]), h('span', { text: Math.round(scores[i].s * 100) + '%' })])]));
      });
      const bronnen = gekozen.map((i, k) => '[Bron ' + (k + 1) + ' · ' + DOCS[i][0] + ']\n' + DOCS[i][1]).join('\n\n');
      $('#rag-prompt').textContent = 'Beantwoord de vraag alleen met de bronnen hieronder.\nStaat het antwoord er niet in, zeg dat dan eerlijk.\n\n' + (bronnen || '(geen passende bron gevonden)') + '\n\nVraag: ' + (vraag || '…');
      const msg = $('#rag-msg');
      if (!vraag) { msg.className = 'melding'; msg.textContent = 'Typ een vraag om te zoeken.'; }
      else if (!gekozen.length) { msg.className = 'melding fout'; msg.textContent = 'Geen enkel fragment past bij deze vraag. Dankzij de instructie bovenaan de prompt hoort het model nu te zeggen dat het handboek hier niets over vermeldt. Zonder die instructie zou het iets aannemelijks kunnen verzinnen.'; }
      else { msg.className = 'melding goed'; msg.textContent = 'Stap 4 · Genereren: het model leest deze prompt en schrijft een antwoord op basis van ' + (gekozen.length === 1 ? 'dit fragment' : 'deze fragmenten') + '. Het kan erbij vermelden waar het antwoord vandaan komt: ' + gekozen.map(i => DOCS[i][0]).join(' en ') + '.'; }
    }
    inp.addEventListener('input', render);
    $$('[data-rag]').forEach(b => b.addEventListener('click', () => { inp.value = b.getAttribute('data-rag'); render(); }));
    render();
  });

  /* ---------- 15: agent ---------- */
  lab('agents', () => {
    const STAPPEN = [
      ['denk', 'Denken', 'Ik ken de prijs van een treinkaartje niet uit mijn hoofd. Die moet ik opzoeken.'],
      ['doe', 'Doen', 'zoek_prijs(van: "Maastricht", naar: "Amsterdam")'],
      ['kijk', 'Kijken', 'Resultaat van de tool: € 29,40 per persoon, enkele reis.'],
      ['denk', 'Denken', 'Het gaat om drie personen, dus 3 × 29,40. Rekenen laat ik aan de rekenmachine over.'],
      ['doe', 'Doen', 'rekenmachine("3 * 29.40")'],
      ['kijk', 'Kijken', 'Resultaat van de tool: 88,20'],
      ['denk', 'Denken', '88,20 is minder dan 100. Ik heb nu alles om te antwoorden.'],
      ['klaar', 'Antwoord', 'Drie enkele reizen kosten samen € 88,20. Dat past binnen het budget van € 100; er blijft € 11,80 over.']
    ];
    const s = svg('svg', { viewBox: '0 0 300 226', class: 'diagram', role: 'img', 'aria-label': 'De lus van een agent: denken, doen, kijken, en weer terug naar denken.' }, $('#ag-diagram'));
    const defs = svg('defs', {}, s), mk = svg('marker', { id: 'pijl-ag', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
    svg('path', { d: 'M0 0 L10 5 L0 10 z', class: 'f-ink' }, mk);
    [['M206 62 Q270 96 248 156'], ['M162 183 H140'], ['M52 156 Q30 96 94 62']].forEach(p => svg('path', { d: p[0], class: 's-ink f-none', 'stroke-width': 2, 'marker-end': 'url(#pijl-ag)' }, s));
    const blok = {};
    [['denk', 85, 14, 'Denken', 'model schrijft'], ['doe', 164, 160, 'Doen', 'model vraagt tool'], ['kijk', 6, 160, 'Kijken', 'software antwoordt']].forEach(b => {
      const r = svg('rect', { x: b[1], y: b[2], width: 130, height: 46, rx: 8, 'stroke-width': 2 }, s);
      const t1 = svg('text', { x: b[1] + 65, y: b[2] + 21, 'text-anchor': 'middle', class: 'big', text: b[3] }, s);
      const t2 = svg('text', { x: b[1] + 65, y: b[2] + 37, 'text-anchor': 'middle', text: b[4] }, s);
      blok[b[0]] = { r, t1, t2 };
    });
    svg('text', { x: 150, y: 112, 'text-anchor': 'middle', text: 'herhaal tot' }, s); svg('text', { x: 150, y: 127, 'text-anchor': 'middle', text: 'de taak af is' }, s);
    let n;
    function render() {
      const fase = STAPPEN[n - 1][0];
      Object.keys(blok).forEach(k => {
        const aan = k === fase;
        blok[k].r.setAttribute('class', aan ? 'f-ink s-ink' : 'f-surface s-ink');
        blok[k].t1.style.fill = aan ? 'var(--paper)' : ''; blok[k].t2.style.fill = aan ? 'var(--paper)' : '';
      });
      const log = $('#ag-log'); log.textContent = '';
      log.appendChild(h('li', { class: 'vraag' }, [h('span', { class: 'fase', text: 'Vraag' }), h('span', { text: 'Wat kosten treinkaartjes van Maastricht naar Amsterdam voor 3 personen, en past dat binnen € 100?' })]));
      STAPPEN.slice(0, n).forEach(st => log.appendChild(h('li', { class: st[0] }, [h('span', { class: 'fase', text: st[1] }), h('span', { class: st[0] === 'doe' ? 'mono' : '', text: st[2] })])));
      $('#ag-n').textContent = n;
      $('#ag-volgende').disabled = n >= STAPPEN.length;
    }
    $('#ag-volgende').addEventListener('click', () => { if (n < STAPPEN.length) { n++; render(); } });
    $('#ag-reset').addEventListener('click', () => { n = 1; render(); });
    n = 1; render();
  });
})();
