/* Kern: hulpfuncties, navigatie op de hash, voortgang en toetsen. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const NS = 'http://www.w3.org/2000/svg';

  function svg(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) { if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    if (tag === 'svg' && attrs && /\b(plot|diagram)\b/.test(attrs.class || '')) bewaakLetters(e);
    return e;
  }

  /* Letters in een tekening krimpen mee als de tekening smaller wordt getoond dan hij getekend is.
     --min-letter is de lettergrootte die op het scherm precies MIN_LETTER punten toont; de stijl gebruikt hem als ondergrens. */
  const MIN_LETTER = 13, MAX_KRIMP = 1.5;
  function zetMinLetter(s) {
    const vb = s.viewBox && s.viewBox.baseVal, breed = s.getBoundingClientRect().width;
    if (!vb || !vb.width || !breed) return; // verborgen: de wachter meldt zich weer zodra de tekening zichtbaar wordt
    const krimp = Math.min(MAX_KRIMP, Math.max(1, vb.width / breed));
    s.style.setProperty('--min-letter', (MIN_LETTER * krimp).toFixed(2) + 'px');
  }
  const TEKENING = 'svg.plot, svg.diagram';
  const letterWachter = window.ResizeObserver ? new ResizeObserver(lijst => lijst.forEach(x => {
    if (x.target.matches(TEKENING)) zetMinLetter(x.target);
    else Array.from(x.target.children).filter(k => k.matches(TEKENING)).forEach(zetMinLetter);
  })) : null;
  /* Een grafiek wordt bij elke schuifbeweging opnieuw gemaakt. Daarom meten we hem meteen, en bewaakt de wachter
     het vaste vak eromheen: dat blijft bestaan, en twee keer aanmelden telt als één keer. */
  function bewaakLetters(s) {
    zetMinLetter(s);
    if (letterWachter) letterWachter.observe(s.parentElement || s);
  }

  function h(tag, attrs, kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (kids) kids.forEach(c => c && e.appendChild(c));
    return e;
  }
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const nl = (x, d) => Number(x).toLocaleString('nl-NL', { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d });
  const euro = x => '€ ' + Math.round(x).toLocaleString('nl-NL');
  const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* assenstelsel voor grafieken */
  function plot(root, o) {
    const m = Object.assign({ l: 54, r: 14, t: 12, b: 42 }, o.m || {});
    const s = svg('svg', { viewBox: '0 0 ' + o.W + ' ' + o.H, class: 'plot', role: 'img', 'aria-label': o.label || '' }, root);
    const sx = x => m.l + (x - o.xmin) / (o.xmax - o.xmin) * (o.W - m.l - m.r);
    const sy = y => o.H - m.b - (y - o.ymin) / (o.ymax - o.ymin) * (o.H - m.t - m.b);
    (o.xt || []).forEach(t => {
      svg('line', { x1: sx(t), x2: sx(t), y1: m.t, y2: o.H - m.b, class: 'gr' }, s);
      svg('text', { x: sx(t), y: o.H - m.b + 15, 'text-anchor': 'middle', text: o.fx ? o.fx(t) : t }, s);
    });
    (o.yt || []).forEach(t => {
      svg('line', { x1: m.l, x2: o.W - m.r, y1: sy(t), y2: sy(t), class: 'gr' }, s);
      svg('text', { x: m.l - 7, y: sy(t) + 4, 'text-anchor': 'end', text: o.fy ? o.fy(t) : t }, s);
    });
    svg('path', { d: 'M' + m.l + ' ' + m.t + ' V' + (o.H - m.b) + ' H' + (o.W - m.r), class: 'ax f-none' }, s);
    if (o.xl) svg('text', { x: (m.l + o.W - m.r) / 2, y: o.H - 6, 'text-anchor': 'middle', class: 'axl', text: o.xl }, s);
    if (o.yl) { const my = (m.t + o.H - m.b) / 2; svg('text', { x: 12, y: my, class: 'axl', 'text-anchor': 'middle', transform: 'rotate(-90 12 ' + my + ')', text: o.yl }, s); }
    return { s, sx, sy, m };
  }

  /* ------- voortgang ------- */
  const KEY = 'ai-vanaf-de-basis-v1';
  let state = { quiz: {} };
  try { const raw = JSON.parse(localStorage.getItem(KEY)); if (raw && raw.quiz) state = raw; } catch (e) { /* geen opslag beschikbaar */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* idem */ } };
  // de opdrachten bij de schuiven: tellen, met een link naar de eerstvolgende
  function toonProeven() {
    const alle = [...document.querySelectorAll('.view.chapter')].map(v => v.dataset.view).filter(id => id !== 'overzicht');
    const open = alle.filter(id => !(state.proef || {})[id]), n = alle.length - open.length;
    let a = document.querySelector('#proef-tekst');
    if (!n) { if (a) a.remove(); return; }
    if (!a) { a = document.createElement('a'); a.id = 'proef-tekst'; document.querySelector('.voortgang-bar').after(a); }
    a.textContent = open.length ? n + ' van ' + alle.length + ' opdrachten gelukt, naar de volgende' : 'Alle ' + alle.length + ' opdrachten gelukt';
    if (open.length) a.href = '#' + open[0]; else a.removeAttribute('href');
  }
  const klaar = v => { const qs = (window.QUIZ || {})[v] || []; return qs.length > 0 && qs.every((q, i) => state.quiz[v + ':' + i]); };

  /* ------- labs ------- */
  const labs = {};      // view -> [initfuncties]
  const actief = {};    // view -> [{redraw, stop}]
  function lab(view, fn) { (labs[view] = labs[view] || []).push(fn); }

  /* ------- opbouw ------- */
  const DELEN = {
    1: ['Het fundament', 'Hoe leert een machine? Van één knop tot een netwerk dat zichzelf traint.'],
    2: ['Taalmodellen', 'Hoe wordt zo’n netwerk een model dat tekst begrijpt en schrijft, zoals ChatGPT en Claude?'],
    3: ['Erbovenop bouwen', 'Het model is af. Wat kun je eromheen bouwen om het nuttiger te maken?']
  };
  let hoofdstukken = [];
  let views = {};

  /* kleine lijniconen voor de hoofdstukkaarten op de startpagina (24 × 24, lijn in currentColor) */
  const ICOON = {
    'regels-of-leren': '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3.5 7 L12 13 L20.5 7"/>',
    'model': '<circle cx="12" cy="13" r="7"/><path d="M12 13 L16 8.5"/><path d="M4 5 l1.5 1.5 M20 5 l-1.5 1.5 M12 2 v2"/>',
    'leren': '<path d="M2 5 Q12 30 22 5"/><circle cx="7.5" cy="12.5" r="2.2" fill="currentColor"/>',
    'neuron': '<circle cx="16" cy="12" r="4"/><path d="M3 5 L12 12 M3 12 H12 M3 19 L12 12 M20 12 H22"/>',
    'netwerk': '<circle cx="4" cy="8" r="2"/><circle cx="4" cy="16" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="20" cy="12" r="2"/><path d="M6 8 L10 5 M6 8 L10 12 M6 16 L10 12 M6 16 L10 19 M14 5 L18 11 M14 12 H18 M14 19 L18 13"/>',
    'backpropagation': '<path d="M21 8 H5 M9 4 L5 8 L9 12"/><path d="M21 16 H11 M15 12.5 L11 16 L15 19.5" opacity=".55"/>',
    'generaliseren': '<path d="M2 15 C6 1, 9 23, 12 12 S 18 1, 22 13"/><circle cx="5" cy="9" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="7" r="1.4" fill="currentColor"/>',
    'tokens': '<rect x="2" y="8" width="7" height="8" rx="2"/><rect x="11" y="8" width="5" height="8" rx="2"/><rect x="18" y="8" width="4" height="8" rx="1.5"/>',
    'embeddings': '<path d="M3 21 V3 M3 21 H21" opacity=".55"/><circle cx="8" cy="15" r="2" fill="currentColor"/><circle cx="11" cy="13" r="2" fill="currentColor"/><circle cx="18" cy="6" r="2"/>',
    'volgend-woord': '<rect x="2" y="10" width="6" height="4" rx="1" fill="currentColor"/><rect x="10" y="10" width="5" height="4" rx="1" fill="currentColor"/><path d="M19 6 V18"/>',
    'attention': '<circle cx="19" cy="12" r="2.5" fill="currentColor"/><circle cx="4" cy="6" r="1.6"/><circle cx="5" cy="18" r="1.6"/><circle cx="10" cy="10" r="1.6"/><path d="M6 6.5 L16.5 11.3" stroke-width="3"/><path d="M7 17.5 L16.6 13" opacity=".6"/><path d="M11.6 10.4 L16.5 11.6" opacity=".6"/>',
    'training': '<path d="M2 9 L12 4 L22 9 L12 14 Z"/><path d="M6 11 V16 Q12 19.5 18 16 V11"/>',
    'context': '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 7 H17 M7 10.5 H17 M7 14 H13"/>',
    'rag': '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5 L20.5 20.5"/><path d="M7.5 9 H12.5 M7.5 11.5 H11"/>',
    'agents': '<path d="M19 8 A8 8 0 1 0 20 13"/><path d="M19.5 3.5 L19 8 L14.5 7.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
    'overzicht': '<path d="M4 19 C8 4, 15 21, 20 5"/><circle cx="4" cy="19" r="2" fill="currentColor"/><circle cx="20" cy="5" r="2" fill="currentColor"/>'
  };
  const LIJN = ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  const icoon = id => ICOON[id] ? h('span', { class: 'k-icoon', 'aria-hidden': 'true', html: '<svg stroke-width="1.8"' + LIJN + ICOON[id] + '</svg>' }) : null;
  /* lijniconen voor de bediening, in dezelfde stijl. Getekend en geen letterteken, zodat ze op elk toestel hetzelfde tonen. */
  const TEKEN = {
    zon: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    maan: '<path d="M20 14.2A8 8 0 0 1 9.8 4 8 8 0 1 0 20 14.2z"/>',
    vink: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    omhoog: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    groot: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',
    klein: '<path d="M6 6l12 12M18 6L6 18"/>',
    rechts: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  const teken = id => '<svg class="tk" stroke-width="2"' + LIJN + TEKEN[id] + '</svg>';
  function bouwNav() {
    const nav = $('#nav'), route = $('#route');
    nav.textContent = ''; route.textContent = '';
    [1, 2, 3].forEach(d => {
      const lijst = hoofdstukken.filter(c => c.deel === d);
      const ol = h('ol');
      const kaarten = h('div', { class: 'kaarten' });
      lijst.forEach(c => {
        const af = klaar(c.id);
        ol.appendChild(h('li', null, [h('a', { href: '#' + c.id, 'data-nav': c.id }, [
          h('span', { class: 'nr', text: String(c.nr) }), h('span', { text: c.titel }),
          h('span', { class: 'vink', html: af ? teken('vink') : '', 'aria-label': af ? 'afgerond' : '' })])]));
        kaarten.appendChild(h('a', { class: 'kaart', href: '#' + c.id }, [
          h('span', { class: 'k-top' }, [h('span', { text: 'Hoofdstuk ' + c.nr }), h('span', { class: af ? 'k-klaar' : '', html: af ? teken('vink') + ' afgerond' : '' })]),
          h('span', { class: 'k-vraag', text: c.vraag }), h('span', { class: 'k-titel', text: c.titel }), icoon(c.id)]));
      });
      nav.appendChild(h('div', { class: 'nav-part' }, [h('h2', { text: 'Deel ' + d + ' · ' + DELEN[d][0] }), ol]));
      route.appendChild(h('div', { class: 'route-deel' }, [
        h('h3', null, [h('span', { text: 'Deel ' + d }), document.createTextNode(DELEN[d][0])]), h('p', { text: DELEN[d][1] + ' Samen ' + duur(hoofdstukken.filter(c => c.deel === d).reduce((t, c) => t + (c.min || 0), 0)) + '.' }), kaarten]));
    });
    const n = hoofdstukken.filter(c => klaar(c.id)).length;
    $('#voortgang-tekst').textContent = n + ' van ' + hoofdstukken.length + ' hoofdstukken afgerond';
    $('#voortgang-bar').style.transform = 'scaleX(' + (n / hoofdstukken.length) + ')';
    toonProeven();
    $('#voortgang-wis').hidden = Object.keys(state.quiz).length === 0 && Object.keys(state.proef || {}).length === 0 && Object.keys(state.eigen || {}).length === 0;
    zetStartKnop();
    markeerNav();
  }
  // de startknop gaat naar het laatst bezochte hoofdstuk, of anders naar het eerste dat nog niet af is
  function zetStartKnop() {
    const n = hoofdstukken.filter(c => klaar(c.id)).length;
    const laatst = hoofdstukken.find(c => c.id === state.laatst);
    const doel = laatst && !klaar(laatst.id) ? laatst : hoofdstukken.find(c => !klaar(c.id));
    const knop = $('#start-knop');
    if (doel && (n > 0 || laatst)) { knop.href = '#' + doel.id; knop.textContent = 'Ga verder bij hoofdstuk ' + doel.nr; }
    else { knop.href = '#' + hoofdstukken[0].id; knop.textContent = 'Begin bij hoofdstuk 1'; }
  }
  function markeerNav() {
    const v = huidige();
    $$('[data-nav]').forEach(a => { if (a.getAttribute('data-nav') === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    opDezePagina(v);
  }

  /* kleine inhoudsopgave onder het actieve hoofdstuk in de navigatie, die meeloopt met het lezen */
  let kopjes = [];
  function opDezePagina(v) {
    $$('.op-pagina').forEach(x => x.parentNode.removeChild(x));
    kopjes = [];
    const link = $('[data-nav="' + v + '"]');
    if (!link) return;
    const doelen = $$(':scope > h2, :scope > figure.lab > .lab-head > h2, :scope > .quiz', views[v]).map(k =>
      k.classList.contains('quiz') ? { el: k, tekst: 'Toets jezelf' }
        : k.closest('.lab-head') ? { el: k.closest('figure'), tekst: k.textContent, lab: true } : { el: k, tekst: k.textContent });
    if (doelen.length < 2) return;
    const ul = h('ul', { class: 'op-pagina', 'aria-label': 'Op deze pagina' });
    doelen.forEach(d => {
      const knop = h('button', { type: 'button', class: d.lab ? 'is-lab' : '' }, [d.lab ? h('span', { class: 'lab-mini', text: 'lab' }) : null, document.createTextNode(d.tekst)]);
      knop.addEventListener('click', () => {
        d.el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
        const kop = d.el.tagName === 'H2' ? d.el : $('h2', d.el);
        if (kop) { kop.setAttribute('tabindex', '-1'); kop.focus({ preventScroll: true }); }
        $('#rail').classList.remove('open');
        $('#nav-toggle').setAttribute('aria-expanded', 'false');
      });
      d.knop = knop;
      ul.appendChild(h('li', null, [knop]));
    });
    link.parentNode.appendChild(ul);
    // houd het actieve hoofdstuk zichtbaar in de (los scrollende) navigatiekolom
    const rail = $('#rail'), r = link.getBoundingClientRect(), rr = rail.getBoundingClientRect();
    if (rail.scrollHeight > rail.clientHeight && (r.top < rr.top || r.bottom + ul.offsetHeight > rr.bottom)) rail.scrollTop += r.top - rr.top - rr.height / 3;
    kopjes = doelen;
    volgKopje();
  }
  function volgKopje() {
    if (!kopjes.length) return;
    let actief = kopjes[0];
    kopjes.forEach(d => { if (d.el.getBoundingClientRect().top < 140) actief = d; });
    kopjes.forEach(d => { if (d === actief) d.knop.setAttribute('aria-current', 'location'); else d.knop.removeAttribute('aria-current'); });
  }
  const huidige = () => { const v = location.hash.slice(1); return views[v] ? v : 'start'; };

  function bouwQuiz(el) {
    const v = el.getAttribute('data-quiz');
    const qs = window.QUIZ[v] || [];
    el.textContent = '';
    el.appendChild(h('h2', { text: 'Toets jezelf' }));
    const slot = h('div');
    qs.forEach((q, i) => {
      const fb = h('p', { class: 'q-fb', 'aria-live': 'polite' });
      const opts = h('div', { class: 'q-opts' });
      // vaste, maar per vraag andere volgorde: de plek van het goede antwoord verraadt niets
      let zaad = 7; for (const ch of v + ':' + i) zaad = (zaad * 31 + ch.charCodeAt(0)) % 2147483647;
      const r = rng(zaad + 1), volgorde = q.a.map((t, j) => j);
      for (let k = volgorde.length - 1; k > 0; k--) { const m = Math.floor(r() * (k + 1)); const t = volgorde[k]; volgorde[k] = volgorde[m]; volgorde[m] = t; }
      const knoppen = [];
      volgorde.forEach(j => {
        const t = q.a[j];
        const b = h('button', { class: 'opt', type: 'button', text: t });
        b.dataset.j = j;
        b.addEventListener('click', () => {
          if (j === q.c) { goed(); const was = klaar(v); state.quiz[v + ':' + i] = true; save(); bouwNav(); eind(); if (!was && klaar(v)) window.TONEEL.feest(b); }
          else { state.zwak = state.zwak || {}; state.zwak[v + ':' + i] = Math.min(3, (state.zwak[v + ':' + i] || 0) + 1); save(); b.classList.add('fout'); b.disabled = true; fb.className = 'q-fb fout'; fb.textContent = 'Nog niet. Kijk nog eens naar de uitleg hierboven en probeer een ander antwoord.'; }
        });
        opts.appendChild(b); knoppen.push(b);
      });
      function goed() {
        knoppen.forEach(b => { b.disabled = true; if (+b.dataset.j === q.c) b.classList.add('goed'); });
        fb.className = 'q-fb goed'; fb.textContent = q.why;
      }
      el.appendChild(h('div', { class: 'q' }, [h('p', { class: 'q-t' }, [h('span', { class: 'q-n', text: (i + 1) + '.' }), h('span', { text: q.q })]), opts, fb]));
      if (state.quiz[v + ':' + i]) goed();
    });
    el.appendChild(slot);
    function eind() {
      slot.textContent = '';
      if (klaar(v)) {
        const idx = hoofdstukken.findIndex(c => c.id === v), nx = hoofdstukken[idx + 1];
        slot.appendChild(h('p', { class: 'klaar', text: nx ? 'Hoofdstuk afgerond. Je bent klaar voor hoofdstuk ' + nx.nr + '.' : 'Hoofdstuk afgerond. Je hebt het hele leerpad doorlopen.' }));
      }
    }
    eind();
  }

  /* ------- herhaaltoets: tien willekeurige vragen uit alle hoofdstukken ------- */
  /* De rode draad: per hoofdstuk het probleem (data-vraag) en de oplossing in één zin. */
  const OPLOSSING = {
    'regels-of-leren': 'Laat de computer de regels zelf uit voorbeelden halen.',
    'model': 'Een rekenrecept met knoppen, de parameters, die je zo instelt dat de fout klein is.',
    'leren': 'Gradient descent: draai elke knop een stapje de kant op waar de fout daalt.',
    'neuron': 'Een neuron: tel de signalen gewogen op, plus de bias, en stuur dat door een activatiefunctie.',
    'netwerk': 'Zet neuronen in lagen. Samen tekenen ze gebogen grenzen.',
    'backpropagation': 'Backpropagation: stuur de fout laag voor laag terug en reken voor elk gewicht zijn aandeel uit.',
    'generaliseren': 'Houd testdata achter en meet daarop, niet op de oefenvoorbeelden.',
    'tokens': 'Knip tekst in tokens en geef elk token een nummer.',
    'embeddings': 'Geef elk token een plek op een kaart van betekenis: een embedding.',
    'volgend-woord': 'Voorspel steeds het volgende token. De tekst zelf bevat het goede antwoord.',
    'attention': 'Attention: elk woord kijkt terug naar de woorden ervoor, weegt hoe relevant ze zijn en haalt bij de belangrijkste informatie op.',
    'training': 'Fine-tuning op voorbeelden van goed gedrag en op de voorkeuren van mensen.',
    'context': 'Het model onthoudt niets; zet in het contextvenster alles wat het nodig heeft.',
    'rag': 'RAG: zoek eerst de relevante fragmenten op en zet die in de context.',
    'agents': 'Geef het model tools en laat het in een lus denken, doen en kijken.'
  };
  const KORT = {
    'regels-of-leren': 'Leren uit voorbeelden', 'model': 'Een model met knoppen', 'leren': 'Gradient descent', 'neuron': 'Een neuron',
    'netwerk': 'Neuronen in lagen', 'backpropagation': 'Backpropagation', 'generaliseren': 'Testdata achterhouden', 'tokens': 'Tokens',
    'embeddings': 'Embeddings', 'volgend-woord': 'Het volgende token voorspellen', 'attention': 'Attention', 'training': 'Fine-tuning en RLHF',
    'context': 'Het contextvenster', 'rag': 'RAG', 'agents': 'Tools en een agent'
  };
  // het beeld uit «Vergelijk het met», kort, als geheugensteun in het spiekbriefje
  const BEELD = {
    'regels-of-leren': 'een kind dat leert wat een hond is door er veel te zien',
    'model': 'een mengpaneel: dezelfde techniek, het gaat om de stand van de schuiven',
    'leren': 'in dichte mist de berg af, voelend met je voeten',
    'neuron': 'twijfelen over het terras: je weegt warmte, regen en vrienden af tegen je drempel',
    'netwerk': 'een lopende band: elke werkplek bouwt voort op de vorige',
    'backpropagation': 'soep die terugkomt: de klacht reist terug, en wie het meest aan de fout bijdroeg, past het meest aan',
    'generaliseren': 'twee studenten: de een stampt antwoorden, de ander snapt de methode',
    'tokens': 'LEGO: met een vaste doos stenen bouw je alles',
    'embeddings': 'een supermarkt: de plek vertelt waar iets bij hoort',
    'volgend-woord': 'de woordsuggesties op je telefoon, maar dan heel groot',
    'attention': 'een markeerstift: je blik springt terug naar wat ertoe doet',
    'training': 'een loopbaan: brede opleiding, vakopleiding, briefje op de eerste werkdag',
    'context': 'een collega zonder geheugen die elke ochtend het hele dossier leest',
    'rag': 'een openboektentamen: de goede bladzijde vinden is het halve werk',
    'agents': 'een opgesloten collega die een telefoon krijgt: nu kan hij ook iets doen'
  };

  /* spiekbriefje: alle «Dit weet je nu»-lijsten per hoofdstuk, opgehaald uit de hoofdstukken zelf */
  function spiekbriefje() {
    const box = $('#spiek');
    if (!box) return;
    const items = [];
    hoofdstukken.forEach(c => {
      const ul = $('.onthoud ul', c.el);
      if (!ul || c.id === 'overzicht') return;
      const det = h('details', { class: 'spiek-hfst' }, [
        h('summary', {}, [h('span', { class: 'nr', text: c.nr }), document.createTextNode(c.titel)]),
        h('p', { class: 'spiek-vraag' }, [h('span', { class: 'k-l', text: 'Het probleem' }), document.createTextNode(c.vraag)]),
        BEELD[c.id] ? h('p', { class: 'spiek-beeld' }, [h('span', { class: 'k-l', text: 'Het beeld' }), document.createTextNode(BEELD[c.id].charAt(0).toUpperCase() + BEELD[c.id].slice(1) + '.')]) : null,
        h('span', { class: 'k-l spiek-ul-l', text: 'Dit weet je nu' }),
        ul.cloneNode(true),
        eigenInSpiek[c.id] = h('p', { class: 'spiek-eigen', hidden: '' }, [h('span', { class: 'k-l', text: 'In je eigen woorden' }), h('span')]),
        h('a', { class: 'spiek-link', href: '#' + c.id, text: 'Naar hoofdstuk ' + c.nr + ' →' })]);
      items.push(det);
      vulEigenInSpiek(c.id);
    });
    const knop = h('button', { type: 'button', class: 'btn', text: 'Alles openklappen' });
    knop.addEventListener('click', () => {
      const open = items.some(d => !d.open);
      items.forEach(d => { d.open = open; });
      knop.textContent = open ? 'Alles dichtklappen' : 'Alles openklappen';
    });
    box.appendChild(h('div', { class: 'row' }, [knop]));
    items.forEach(d => box.appendChild(d));
  }

  /* in je eigen woorden: vóór de samenvatting zelf de kern formuleren (wordt lokaal bewaard) */
  const eigenInSpiek = {};
  function eigenWoorden() {
    state.eigen = state.eigen || {};
    hoofdstukken.forEach(c => {
      const ont = $('.onthoud', c.el);
      if (!ont || !OPLOSSING[c.id]) return;
      const id = 'eigen-' + c.id;
      const ta = h('textarea', { id, rows: '3', placeholder: 'Het probleem was … De oplossing is …' });
      ta.value = state.eigen[c.id] || '';
      const status = h('span', { class: 'eigen-status', 'aria-live': 'polite' });
      const kern = h('div', { class: 'eigen-kern', hidden: '' }, [h('span', { class: 'k-l', text: 'De kern volgens dit hoofdstuk' }),
        h('p', {}, [h('b', { text: 'Probleem: ' }), document.createTextNode(c.vraag)]),
        h('p', {}, [h('b', { text: 'Oplossing: ' }), document.createTextNode(OPLOSSING[c.id])])]);
      const knop = h('button', { type: 'button', class: 'btn', 'aria-expanded': 'false', text: 'Vergelijk met de kern' });
      knop.addEventListener('click', () => {
        const open = kern.hidden;
        kern.hidden = !open;
        knop.setAttribute('aria-expanded', open ? 'true' : 'false');
        knop.textContent = open ? 'Verberg de kern' : 'Vergelijk met de kern';
      });
      let timer = null;
      ta.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const t = ta.value.trim();
          if (t) state.eigen[c.id] = t; else delete state.eigen[c.id];
          save();
          status.textContent = t ? 'Bewaard op dit apparaat.' : '';
          vulEigenInSpiek(c.id);
        }, 400);
      });
      ont.parentNode.insertBefore(h('aside', { class: 'block eigen' }, [
        h('h2', {}, [h('label', { for: id, text: 'In je eigen woorden' })]),
        h('p', { text: 'Leg in één of twee zinnen uit welk probleem de techniek uit dit hoofdstuk oplost, en hoe. Doe alsof je het aan een vriend vertelt: wat je zelf onder woorden brengt, onthoud je beter. Klik daarna op «Vergelijk met de kern» en kijk wat je mist.' }),
        ta,
        h('div', { class: 'row' }, [knop, status]),
        kern]), ont);
    });
  }
  function vulEigenInSpiek(id) {
    const p = eigenInSpiek[id];
    if (!p) return;
    const t = (state.eigen || {})[id] || '';
    p.hidden = !t;
    p.lastChild.textContent = t;
  }

  /* oefening: koppel vijf willekeurige problemen aan hun oplossing */
  function koppel() {
    const box = $('#koppel');
    if (!box) return;
    const schud = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function ronde() {
      box.textContent = '';
      const keuze = schud(hoofdstukken.filter(c => KORT[c.id])).slice(0, 5).sort((a, b) => a.nr - b.nr);
      const opties = schud(keuze.slice());
      const lijst = h('ol', { class: 'koppel-lijst' });
      const selects = keuze.map((c, i) => {
        const id = 'koppel-' + i;
        const sel = h('select', { id }, [h('option', { value: '', text: 'Kies de oplossing…' })].concat(opties.map(o => h('option', { value: o.id, text: KORT[o.id] }))));
        const fb = h('p', { class: 'koppel-fb', 'aria-live': 'polite' });
        lijst.appendChild(h('li', null, [h('label', { for: id, text: c.vraag }), sel, fb]));
        sel.addEventListener('change', () => { fb.textContent = ''; fb.className = 'koppel-fb'; sel.classList.remove('goed', 'fout'); });
        return { c, sel, fb };
      });
      const uitslag = h('p', { class: 'koppel-uitslag', 'aria-live': 'polite' });
      const check = h('button', { class: 'btn primair', type: 'button', text: 'Controleer' });
      const nieuw = h('button', { class: 'btn', type: 'button', text: 'Nieuwe ronde' });
      check.addEventListener('click', () => {
        let goed = 0;
        selects.forEach(({ c, sel, fb }) => {
          const ok = sel.value === c.id;
          if (ok) goed++;
          sel.classList.toggle('goed', ok); sel.classList.toggle('fout', !ok);
          fb.className = 'koppel-fb ' + (ok ? 'goed' : 'fout');
          fb.textContent = '';
          fb.appendChild(h('span', { text: (ok ? 'Goed. ' : (sel.value ? 'Niet deze. ' : 'Nog niet gekozen. ')) + OPLOSSING[c.id] + ' ' }));
          if (!ok) fb.appendChild(h('a', { href: '#' + c.id, text: 'Lees hoofdstuk ' + c.nr + ' terug' }));
        });
        uitslag.textContent = goed + ' van de 5 goed.' + (goed === 5 ? ' Je ziet de rode draad.' : ' Kies een nieuwe ronde voor andere problemen.');
      });
      nieuw.addEventListener('click', () => { ronde(); const s = $('select', box); if (s) s.focus(); });
      box.appendChild(lijst);
      box.appendChild(h('div', { class: 'row' }, [check, nieuw]));
      box.appendChild(uitslag);
    }
    ronde();
  }
  function keten() {
    const ol = $('#keten');
    if (!ol) return;
    hoofdstukken.filter(c => OPLOSSING[c.id]).forEach(c => {
      ol.appendChild(h('li', null, [
        h('a', { class: 'k-nr', href: '#' + c.id, text: 'Hoofdstuk ' + c.nr, 'aria-label': 'Hoofdstuk ' + c.nr + ': ' + c.titel }),
        h('p', { class: 'k-prob' }, [h('span', { class: 'k-l', text: 'Probleem' }), h('span', { text: c.vraag })]),
        h('span', { class: 'k-pijl', 'aria-hidden': 'true', html: teken('rechts') }),
        h('p', { class: 'k-opl' }, [h('span', { class: 'k-l', text: 'Oplossing' }), h('span', { text: OPLOSSING[c.id] })])
      ]));
    });
  }

  // leestijd in woorden: «ongeveer 50 minuten» of «ongeveer 1,5 uur»
  const duur = m => m < 90 ? 'ongeveer ' + (Math.round(m / 5) * 5) + ' minuten' : 'ongeveer ' + nl(Math.round(m / 30) / 2, Math.round(m / 30) % 2 ? 1 : 0) + ' uur';

  /* tussenstop aan het eind van deel 1 en 2: wat je in dit deel hebt opgebouwd, als één keten */
  function tussenstops() {
    [1, 2].forEach(d => {
      const deel = hoofdstukken.filter(c => c.deel === d && KORT[c.id]);
      const laatste = deel[deel.length - 1], volgend = DELEN[d + 1];
      if (!laatste) return;
      const plek = $('.vooruit', laatste.el) || $('.pager', laatste.el);
      const rij = h('ol', { class: 'tussen-rij' });
      deel.forEach(c => rij.appendChild(h('li', null, [h('a', { href: '#' + c.id, text: KORT[c.id] })])));
      laatste.el.insertBefore(h('aside', { class: 'tussenstop', 'aria-labelledby': 'tussen-' + d }, [
        h('span', { class: 'k-l', text: 'Tussenstop' }),
        h('h2', { id: 'tussen-' + d, text: 'Deel ' + d + ' zit erop: ' + DELEN[d][0].toLowerCase() }),
        h('p', { text: d === 1
          ? 'Elk hoofdstuk loste een probleem op dat het vorige liet liggen. Samen vormen ze het recept om een neuraal netwerk te laten leren, en te controleren of dat gelukt is:'
          : 'Met deze bouwstenen wordt een netwerk een taalmodel. Elk hoofdstuk bouwde voort op het vorige:' }),
        rij,
        h('p', { class: 'tussen-verder', text: 'Hierna komt deel ' + (d + 1) + ', ' + volgend[0] + '. ' + volgend[1] })
      ]), plek);
    });
  }

  /* ------- zoeken in alle hoofdstukken ------- */
  function zoeken() {
    const inp = $('#zoek-in'), uit = $('#zoek-uit');
    if (!inp) return;
    const plat = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const blokken = [];
    hoofdstukken.forEach(c => $$('p, li, dd, dt, h1, h2, figcaption', c.el).forEach(el => {
      if (el.closest('.lab-body, .quiz, .pager, .vooruit, .herhaal, .koppel, .spiek, .eigen, .tussenstop')) return;
      const t = el.textContent.replace(/\s+/g, ' ').trim();
      if (t) blokken.push({ c, el, t, p: plat(t) });
    }));
    let timer = null;
    function zoek() {
      const q = plat(inp.value.trim());
      uit.textContent = '';
      if (q.length < 3) return;
      // per hoofdstuk (en de woordenlijst apart) de beste treffer: begin van een woord gaat voor, een kop of term nog meer
      const per = new Map(), letter = /[a-z0-9]/;
      blokken.forEach((b, volg) => {
        let i = b.p.indexOf(q), woord = -1;
        for (let j = i; j >= 0; j = b.p.indexOf(q, j + 1)) if (!j || !letter.test(b.p[j - 1])) { woord = j; break; }
        if (i < 0) return;
        const kop = /^(H1|H2|DT)$/.test(b.el.tagName), lijst = b.c.id === 'overzicht' && !!b.el.closest('dl');
        const rang = woord >= 0 ? (kop ? 0 : 1) : 3, sleutel = lijst ? 'woordenlijst' : b.c.id;
        if (woord >= 0) i = woord;
        const oud = per.get(sleutel);
        if (!oud || rang < oud.rang) per.set(sleutel, { b, i, rang, volg });
      });
      if (!per.size) { uit.appendChild(h('li', { class: 'leeg', text: 'Niets gevonden.' })); return; }
      const alles = [...per.values()], heel = alles.filter(x => x.rang < 3);
      (heel.length ? heel : alles).sort((x, y) => x.rang - y.rang || x.volg - y.volg).slice(0, 10).forEach(({ b, i }) => {
        let van = Math.max(0, i - 40), tot = Math.min(b.t.length, i + q.length + 60);
        if (van > 0) { const sp = b.t.indexOf(' ', van); if (sp >= 0 && sp < i) van = sp + 1; }
        if (tot < b.t.length) { const sp = b.t.lastIndexOf(' ', tot); if (sp > i + q.length) tot = sp; }
        const a = h('a', { href: '#' + b.c.id }, [
          h('b', { text: b.c.id === 'overzicht' && b.el.closest('dl') ? 'Woordenlijst' : 'Hoofdstuk ' + b.c.nr + ' · ' + b.c.titel }),
          document.createTextNode((van ? '… ' : '') + b.t.slice(van, i)), h('mark', { text: b.t.slice(i, i + q.length) }),
          document.createTextNode(b.t.slice(i + q.length, tot) + (tot < b.t.length ? ' …' : ''))]);
        a.addEventListener('click', e => {
          e.preventDefault();
          if (location.hash !== '#' + b.c.id) location.hash = b.c.id;
          setTimeout(() => {
            const det = b.el.closest('details'); if (det) det.open = true;
            b.el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
            b.el.classList.remove('zoek-treffer'); void b.el.offsetWidth; b.el.classList.add('zoek-treffer');
          }, 60);
        });
        uit.appendChild(h('li', null, [a]));
      });
    }
    inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(zoek, 120); });
    inp.addEventListener('keydown', e => { if (e.key === 'Escape') { inp.value = ''; zoek(); } });
  }

  function herhaaltoets() {
    const box = $('#herhaal');
    if (!box) return;
    const schud = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    let reeks, nr, goed, fouten;
    function begin() {
      // gewogen trekken zonder teruglegging: een vraag die je eerder fout had, telt zwaarder mee
      const zwak = state.zwak || {};
      let pot = [];
      hoofdstukken.forEach(c => ((window.QUIZ || {})[c.id] || []).forEach((q, i) => pot.push({ q, c, k: c.id + ':' + i, w: 1 + 3 * (zwak[c.id + ':' + i] || 0) })));
      reeks = [];
      while (reeks.length < 10 && pot.length) {
        let r = Math.random() * pot.reduce((a, x) => a + x.w, 0), j = 0;
        while (j < pot.length - 1 && (r -= pot[j].w) > 0) j++;
        reeks.push(pot[j]); pot = pot.filter((x, k) => k !== j);
      }
      nr = 0; goed = 0; fouten = [];
      vraag();
    }
    function vraag() {
      box.textContent = '';
      const { q, c, k } = reeks[nr];
      const fb = h('p', { class: 'q-fb', 'aria-live': 'polite' }), opts = h('div', { class: 'q-opts' });
      const volgorde = schud(q.a.map((t, j) => j));
      const verder = h('button', { class: 'btn primair', type: 'button', text: nr + 1 < reeks.length ? 'Volgende vraag' : 'Bekijk je score', hidden: true });
      const knoppen = volgorde.map(j => {
        const b = h('button', { class: 'opt', type: 'button', text: q.a[j] });
        b.addEventListener('click', () => {
          knoppen.forEach((x, k) => { x.disabled = true; if (volgorde[k] === q.c) x.classList.add('goed'); });
          state.zwak = state.zwak || {};
          if (j === q.c) { state.zwak[k] = Math.max(0, (state.zwak[k] || 0) - 1); if (!state.zwak[k]) delete state.zwak[k]; }
          else state.zwak[k] = Math.min(3, (state.zwak[k] || 0) + 1);
          save(); toonZwak();
          if (j === q.c) { goed++; fb.className = 'q-fb goed'; fb.textContent = q.why; }
          else { b.classList.add('fout'); fouten.push(c); fb.className = 'q-fb fout'; fb.textContent = 'Niet goed; het juiste antwoord heeft een dikke rand. ' + q.why.replace(/^(Ja|Precies|Klopt|Juist|Goed|Inderdaad|Exact|Correct|Mooi|Zeker)[.!,:]?\s+/, ''); }
          verder.hidden = false; verder.focus();
        });
        opts.appendChild(b); return b;
      });
      verder.addEventListener('click', () => { nr++; if (nr < reeks.length) vraag(); else eind(); });
      box.appendChild(h('div', { class: 'q' }, [
        h('p', { class: 'h-stand', text: 'Vraag ' + (nr + 1) + ' van ' + reeks.length + ' · uit hoofdstuk ' + c.nr + ', ' + c.titel }),
        h('p', { class: 'q-t' }, [h('span', { class: 'q-n', text: (nr + 1) + '.' }), h('span', { text: q.q })]), opts, fb, verder]));
      if (nr > 0) { box.scrollIntoView({ block: 'start' }); knoppen[0].focus({ preventScroll: true }); }
    }
    function eind() {
      box.textContent = '';
      const terug = fouten.filter((c, i) => fouten.indexOf(c) === i);
      const kids = [h('p', { class: 'h-score', text: goed + ' van ' + reeks.length + ' goed' }),
        h('p', { text: goed === reeks.length ? 'Alles goed. De basis zit erin.' : goed >= 7 ? 'Sterk. Lees de hoofdstukken hieronder nog eens door, dan zit het helemaal vast.' : 'Een paar onderwerpen zijn nog niet blijven hangen. Lees deze hoofdstukken nog eens en doe de toets later opnieuw.' })];
      if (terug.length) kids.push(h('ul', { class: 'h-terug' }, terug.map(c => h('li', null, [h('a', { href: '#' + c.id, text: 'Hoofdstuk ' + c.nr + ': ' + c.titel })]))));
      const opnieuw = h('button', { class: 'btn', type: 'button', text: 'Nieuwe tien vragen' });
      opnieuw.addEventListener('click', begin);
      kids.push(opnieuw);
      kids.forEach(k => box.appendChild(k));
    }
    function toonZwak() {
      const n = Object.keys(state.zwak || {}).length, el = $('#herhaal-zwak');
      if (el) el.textContent = n ? 'Je hebt nu ' + n + (n === 1 ? ' vraag' : ' vragen') + ' die je eerder fout had. ' + (n === 1 ? 'Die komt vaker terug, tot je hem een paar keer goed hebt.' : 'Die komen vaker terug, tot je ze een paar keer goed hebt.') : '';
    }
    toonZwak();
    $('#herhaal-start').addEventListener('click', begin);
  }

  /* ------- vaktermen: eerste vermelding per hoofdstuk is aanklikbaar ------- */
  // [patroon, plek in de woordenlijst (dl.woorden in het laatste hoofdstuk)]
  const TERMEN = [
    [/\b(parameters?|gewichten|gewicht)\b/i, 0], [/\b(loss)\b/i, 1], [/\b(gradient descent)\b/i, 2], [/\b(leertempo)\b/i, 3], [/\b(batch|batches|epochs?)\b/i, 4],
    [/\b(neuronen|neuron)\b/i, 5], [/\b(activatiefuncties?)\b/i, 6], [/\b(bias)\b/i, 7], [/\b(deep learning)\b/i, 8], [/\b(backpropagation)\b/i, 9],
    [/\b(overfitting)\b/i, 10], [/\b(trainingsdata|testdata|validatiedata)\b/i, 11], [/\b(tokens?)\b/i, 12], [/\b(embeddings?|vectoren|vector)\b/i, 13], [/\b(temperatuur)\b/i, 14],
    [/\b(hallucinaties|hallucinatie|hallucineren|hallucineert)\b/i, 15], [/\b(attention)\b/i, 16], [/\b(transformers?)\b/i, 19],
    [/\b(LLM's|LLM)\b/, 20], [/\b(voortraining|fine-tuning)\b/i, 21], [/\b(contextvenster)\b/i, 22], [/\b(systeemprompt|prompts?)\b/i, 23],
    [/\b(RAG)\b/, 24], [/\b(agents?|tools?)\b/i, 25], [/\b(MCP)\b/, 26], [/\b(prompt-injectie)\b/i, 27]
  ];
  let uitlegBox = null, uitlegKnop = null;
  function sluitUitleg() {
    if (!uitlegBox) return;
    uitlegBox.parentNode.removeChild(uitlegBox); uitlegBox = null;
    if (uitlegKnop) uitlegKnop.setAttribute('aria-expanded', 'false');
    uitlegKnop = null;
  }
  function toonUitleg(knop, woord) {
    const zelfde = uitlegKnop === knop;
    sluitUitleg();
    if (zelfde) return;
    const link = woord.dd.querySelector('a');
    uitlegBox = h('div', { class: 'term-uitleg', id: 'term-uitleg', role: 'note' }, [
      h('b', { text: woord.dt }), h('p', { text: woord.tekst }),
      link ? h('a', { href: link.getAttribute('href'), text: 'Uitgelegd in ' + link.textContent.toLowerCase() + ' →' }) : null
    ].filter(Boolean));
    document.body.appendChild(uitlegBox);
    const r = knop.getBoundingClientRect(), bw = uitlegBox.offsetWidth;
    const links = Math.max(window.scrollX + 8, Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - bw - 8));
    uitlegBox.style.left = links + 'px';
    // past de uitleg niet meer onder het woord, en wel erboven, dan erboven
    const bh = uitlegBox.offsetHeight, onder = r.bottom + 6 + bh <= window.innerHeight - 8, boven = r.top - 6 - bh >= 8;
    uitlegBox.style.top = ((onder || !boven ? r.bottom + 6 : r.top - 6 - bh) + window.scrollY) + 'px';
    knop.setAttribute('aria-expanded', 'true');
    uitlegKnop = knop;
  }
  function termen() {
    const dl = $('dl.woorden');
    if (!dl) return;
    const woorden = $$('dt', dl).map(dt => {
      const dd = dt.nextElementSibling, kopie = dd.cloneNode(true), a = dd.querySelector('a');
      $$('a', kopie).forEach(x => x.parentNode.removeChild(x));
      return { dt: dt.textContent, dd, tekst: kopie.textContent.trim(), thuis: a ? a.getAttribute('href').slice(1) : '' };
    });
    hoofdstukken.forEach(c => {
      if (c.id === 'overzicht') return;
      const gehad = new Set();
      $$('p, li', c.el).forEach(blok => {
        if (blok.closest('.lab, .quiz, .ch-head, .pager, .vooruit, dl, table, figcaption, .route')) return;
        const loper = document.createTreeWalker(blok, NodeFilter.SHOW_TEXT, {
          acceptNode: n => n.parentElement.closest('a, b, strong, button, code, .term, svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
        });
        const knopen = []; while (loper.nextNode()) knopen.push(loper.currentNode);
        knopen.forEach(node => {
          let rest = node;
          for (let k = 0; k < TERMEN.length && rest; k++) {
            const re = TERMEN[k][0], i = TERMEN[k][1], w = woorden[i];
            if (!w || gehad.has(i) || w.thuis === c.id) continue;
            const m = re.exec(rest.nodeValue);
            if (!m) continue;
            gehad.add(i);
            const na = rest.splitText(m.index); let daarna = na.splitText(m[1].length);
            const knop = h('button', { type: 'button', class: 'term', 'aria-expanded': 'false', 'aria-controls': 'term-uitleg', text: m[1] });
            knop.addEventListener('click', e => { e.stopPropagation(); toonUitleg(knop, w); });
            na.parentNode.replaceChild(knop, na);
            // een knop mag niet los van een openingshaakje of leesteken erna op een nieuwe regel belanden
            const voor = knop.previousSibling, haakje = voor && voor.nodeType === 3 && /[(«]$/.test(voor.nodeValue);
            const leesteken = /^[,.;:)!?»]+/.exec(daarna.nodeValue);
            if (haakje || leesteken) {
              const bijeen = h('span', { class: 'bijeen' });
              knop.parentNode.insertBefore(bijeen, knop);
              if (haakje) {
                bijeen.appendChild(document.createTextNode(voor.nodeValue.slice(-1)));
                voor.nodeValue = voor.nodeValue.slice(0, -1);
              }
              bijeen.appendChild(knop);
              if (leesteken) {
                const na2 = daarna.splitText(leesteken[0].length);
                bijeen.appendChild(daarna);
                daarna = na2;
              }
            }
            // verder zoeken in de tekst na deze term (het stuk ervoor is al doorzocht op deze termen)
            rest = daarna.nodeValue ? daarna : null;
            k = -1;
          }
        });
      });
    });
    document.addEventListener('click', e => { if (uitlegBox && !uitlegBox.contains(e.target)) sluitUitleg(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && uitlegBox) { const k = uitlegKnop; sluitUitleg(); if (k) k.focus(); } });
    window.addEventListener('hashchange', sluitUitleg);
    window.addEventListener('resize', sluitUitleg);
  }

  function toon() {
    const v = huidige();
    Object.keys(actief).forEach(k => { if (k !== v) actief[k].forEach(l => l && l.stop && l.stop()); });
    Object.keys(views).forEach(k => { views[k].hidden = k !== v; });
    if (labs[v] && !actief[v]) {
      actief[v] = labs[v].map(fn => { try { return fn(views[v]) || {}; } catch (e) { console.error('Lab ' + v + ' kon niet starten', e); return {}; } });
    } else if (actief[v]) actief[v].forEach(l => l && l.start && l.start());
    if (hoofdstukken.some(c => c.id === v) && state.laatst !== v) { state.laatst = v; save(); zetStartKnop(); }
    markeerNav();
    $('#rail').classList.remove('open');
    $('#nav-toggle').setAttribute('aria-expanded', 'false');
    // terug in de geschiedenis: naar de plek waar je was; een nieuwe link: naar boven
    const st = history.state, y = st && typeof st.y === 'number' ? st.y : 0;
    window.scrollTo(0, y);
    window.TONEEL.toon(views[v]);
    // voor schermlezers: na het wisselen van hoofdstuk staat de focus op de nieuwe titel
    if (eerderGetoond && !y) { const kop = $('h1', views[v]); if (kop) { kop.setAttribute('tabindex', '-1'); kop.focus({ preventScroll: true }); } }
    eerderGetoond = true;
  }
  let eerderGetoond = false;

  /* leesplek per geschiedenisstap bewaren, zodat 'terug' na een link naar een ander hoofdstuk weer op dezelfde plek uitkomt */
  function onthoudPlek() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    let tik = null;
    window.addEventListener('scroll', () => {
      if (tik) return;
      tik = setTimeout(() => {
        tik = null;
        try { history.replaceState({ y: Math.round(window.scrollY) }, '', location.href); } catch (e) { /* geen geschiedenis */ }
        volgKopje();
      }, 150);
    }, { passive: true });
  }

  // dunne balk bovenin: hoe ver je in dit hoofdstuk bent
  function leesbalk() {
    const balk = h('div', { class: 'leesbalk', 'aria-hidden': 'true' });
    document.body.appendChild(balk);
    let wacht = false;
    let zet = () => {
      wacht = false;
      const v = views[huidige()];
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const f = v && v.classList.contains('chapter') && max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      balk.style.transform = 'scaleX(' + f.toFixed(4) + ')';
    };
    // knop «naar boven» verschijnt pas als je een flink stuk gelezen hebt
    const boven = h('button', { type: 'button', class: 'naar-boven', 'aria-label': 'Naar het begin van dit hoofdstuk', html: teken('omhoog') });
    boven.hidden = true;
    boven.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
      const t = $('h1', views[huidige()]); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    });
    document.body.appendChild(boven);
    const zetBalk = zet;
    // op een smal scherm alleen tijdens terugscrollen, zodat de knop geen tekst afdekt terwijl je leest
    let vorige = window.scrollY;
    zet = () => {
      zetBalk();
      const y = window.scrollY;
      if (y < 1600) boven.hidden = true;
      else if (!window.matchMedia('(max-width: 640px)').matches) boven.hidden = false;
      else if (y < vorige - 2) boven.hidden = false;
      else if (y > vorige + 2 && document.activeElement !== boven) boven.hidden = true;
      vorige = y;
    };
    const plan = () => { if (!wacht) { wacht = true; requestAnimationFrame(zet); } };
    window.addEventListener('scroll', plan, { passive: true });
    window.addEventListener('resize', plan);
    window.addEventListener('hashchange', () => setTimeout(plan, 60));
    plan();
  }

  function start() {
    $$('.view').forEach(s => { views[s.getAttribute('data-view')] = s; });
    hoofdstukken = $$('.view.chapter').map((s, i) => ({
      id: s.getAttribute('data-view'), nr: i + 1, deel: +s.getAttribute('data-part'),
      titel: s.getAttribute('data-title'), vraag: s.getAttribute('data-vraag'), el: s
    }));
    hoofdstukken.forEach((c, i) => {
      // tijd: lopende tekst bij 180 woorden per minuut, drie minuten per opdracht, één per toetsvraag
      // woorden tellen zonder het hoofdstuk te kopiëren: labs, toetsen, uitklapblokken en tekeningen overslaan
      let aantal = 0;
      const loper = document.createTreeWalker(c.el, NodeFilter.SHOW_TEXT, {
        acceptNode: n => n.parentElement.closest('.lab-body, .quiz, details, svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      while (loper.nextNode()) aantal += loper.currentNode.nodeValue.split(/\s+/).filter(Boolean).length;
      const min = Math.max(5, Math.round(aantal / 180 + $$('.opdracht', c.el).length * 3 + ((window.QUIZ || {})[c.id] || []).length));
      c.min = min;
      const kicker = $('.kicker', c.el);
      kicker.textContent = 'Deel ' + c.deel + '\u00a0· ' + DELEN[c.deel][0] + '\u00a0· Hoofdstuk ' + c.nr + ' van ' + hoofdstukken.length + '\u00a0· ± ' + min + '\u00a0minuten';
      const ik = icoon(c.id);
      if (ik) { ik.className = 'kicker-icoon'; kicker.insertBefore(ik, kicker.firstChild); }
      // de opening van het hoofdstuk: titel naast de scène (zie toneel.js)
      const kop = $('.ch-head', c.el);
      kop.setAttribute('data-toneel', c.id);
      kop.appendChild(h('div', { class: 'toneel-vak', 'aria-hidden': 'true' }));
      const vorige = hoofdstukken[i - 1], volgende = hoofdstukken[i + 1];
      if (volgende) c.el.appendChild(h('aside', { class: 'vooruit', 'data-toneel': volgende.id }, [
        h('div', { class: 'toneel-vak', 'aria-hidden': 'true' }),
        h('span', { class: 'k-l', text: 'Het volgende probleem' }),
        h('p', { text: volgende.vraag }),
        h('a', { class: 'btn primair', href: '#' + volgende.id, text: 'Naar hoofdstuk ' + volgende.nr + ': ' + volgende.titel })]));
      c.el.appendChild(h('div', { class: 'pager' }, [
        h('a', { class: 'btn', href: '#' + (vorige ? vorige.id : 'start'), text: vorige ? '← ' + vorige.nr + '. ' + vorige.titel : '← Naar het leerpad' }),
        volgende ? null : h('a', { class: 'btn primair', href: '#start', text: 'Terug naar het leerpad' })]));
    });
    const totaal = hoofdstukken.reduce((t, c) => t + (c.min || 0), 0), sk = $('[data-view="start"] .kicker');
    if (sk) sk.textContent = hoofdstukken.length + ' hoofdstukken · samen ' + duur(totaal) + ' · geen voorkennis nodig';
    $$('.quiz').forEach(bouwQuiz);
    spiekbriefje();
    termen();
    eigenWoorden();
    herhaaltoets();
    keten();
    tussenstops();
    koppel();
    kopieerKnoppen();
    grootLab();
    railKnop();
    // de route in het slothoofdstuk toont wat je zelf hebt afgerond; af(-1): is er al iets af?
    window.TONEEL.af = i => i < 0 ? hoofdstukken.some(c => klaar(c.id)) : !!hoofdstukken[i] && klaar(hoofdstukken[i].id);
    window.TONEEL.proef = (id, zet) => {
      if (zet) { state.proef = state.proef || {}; state.proef[id] = true; save(); toonProeven(); $('#voortgang-wis').hidden = false; }
      return !!(state.proef || {})[id];
    };
    window.TONEEL.start();
    zoeken();
    bouwNav();
    $('#nav-toggle').addEventListener('click', () => {
      const open = $('#rail').classList.toggle('open');
      $('#nav-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $('#naar-leerpad').addEventListener('click', () => {
      const k = $('#leerpad-kop'); k.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); k.focus({ preventScroll: true });
    });
    onthoudPlek();
    leesbalk();
    window.addEventListener('hashchange', toon);
    // overslaan-link: springt naar de inhoud zonder de hash (en dus het hoofdstuk) te veranderen
    $('#overslaan').addEventListener('click', e => { e.preventDefault(); $('#main').focus(); });
    $('#voortgang-wis').addEventListener('click', () => {
      if (!window.confirm('Alle antwoorden, opdrachten, je eigen zinnen en afgeronde hoofdstukken wissen?')) return;
      state = { quiz: {} }; save(); window.TONEEL.ververs();
      $$('.eigen textarea').forEach(t => { t.value = ''; });
      $$('.eigen-status').forEach(t => { t.textContent = ''; });
      Object.keys(eigenInSpiek).forEach(vulEigenInSpiek);
      $$('.quiz').forEach(bouwQuiz); bouwNav();
    });
    // bladeren met de pijltjestoetsen, behalve in invoervelden, schuiven en knoppengroepen
    // «/» springt naar het zoekveld, zoals op veel sites
    document.addEventListener('keydown', e => {
      if ($('dialog[open]')) return;
      if (e.key !== '/' || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      const zi = $('#zoek-in');
      if (!zi || !zi.offsetParent) return;
      e.preventDefault(); zi.focus();
    });
    document.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      if ($('dialog[open]')) return;
      const t = e.target;
      if (t.closest && t.closest('input, textarea, select, [contenteditable], .seg, .att, svg, canvas, .tabel-wrap, [role="radiogroup"]')) return;
      const i = hoofdstukken.findIndex(c => c.id === huidige());
      if (e.key === 'ArrowRight') location.hash = i < 0 ? hoofdstukken[0].id : (hoofdstukken[i + 1] ? hoofdstukken[i + 1].id : 'start');
      else if (i >= 0) location.hash = i > 0 ? hoofdstukken[i - 1].id : 'start';
    });
    // bij printen: formuleblokken openklappen
    window.addEventListener('beforeprint', () => $$('details.formule, details.spiek-hfst').forEach(d => { d.dataset.wasOpen = d.open ? '1' : ''; d.open = true; }));
    window.addEventListener('afterprint', () => $$('details.formule, details.spiek-hfst').forEach(d => { d.open = d.dataset.wasOpen === '1'; }));
    const herteken = () => { const a = actief[huidige()]; if (a) a.forEach(l => l && l.redraw && l.redraw()); };
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) mq.addEventListener('change', herteken);
    }
    new MutationObserver(herteken).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    themaKnop();
    $$('svg.plot, svg.diagram').forEach(bewaakLetters);
    toon();
  }

  /* opdrachten voor een echte chatbot: kopieerknop bij elke prompt (alleen als het klembord beschikbaar is) */
  function kopieerKnoppen() {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    $$('.echt-vraag').forEach(box => {
      const tekst = $('p', box).textContent;
      const knop = h('button', { class: 'kopieer', type: 'button', text: 'Kopieer', 'aria-label': 'Kopieer deze vraag' });
      knop.addEventListener('click', () => {
        navigator.clipboard.writeText(tekst).then(() => {
          knop.textContent = 'Gekopieerd';
          setTimeout(() => { knop.textContent = 'Kopieer'; }, 1600);
        }, () => { knop.textContent = 'Lukt niet'; });
      });
      box.appendChild(knop);
    });
  }

  /* een lab op het hele scherm: de figuur verhuist naar een dialoogvenster op dezelfde plek en weer terug */
  function grootLab() {
    if (!window.HTMLDialogElement) return;
    $$('figure.lab').forEach(fig => {
      const kop = $('.lab-head', fig);
      if (!kop) return;
      const naam = $('h2', kop).textContent;
      const knop = h('button', { type: 'button', class: 'groot-knop', html: teken('groot') + '<span>Groot scherm</span>' });
      let dlg = null;
      function terug() { // ook na Escape
        dlg.parentNode.insertBefore(fig, dlg); dlg.parentNode.removeChild(dlg); dlg = null;
        document.documentElement.classList.remove('lab-open');
        knop.innerHTML = teken('groot') + '<span>Groot scherm</span>';
        window.scrollTo(0, plek); knop.focus({ preventScroll: true });
      }
      let plek = 0;
      knop.addEventListener('click', () => {
        if (dlg) { dlg.close(); return; }
        plek = window.scrollY;
        dlg = h('dialog', { class: 'lab-groot', 'aria-label': naam });
        fig.parentNode.insertBefore(dlg, fig); dlg.appendChild(fig);
        dlg.addEventListener('close', terug);
        document.documentElement.classList.add('lab-open');
        knop.innerHTML = teken('klein') + '<span>Sluiten</span>';
        dlg.showModal(); knop.focus();
      });
      kop.appendChild(knop);
    });
    window.addEventListener('hashchange', () => { const d = $('dialog.lab-groot[open]'); if (d) d.close(); });
  }

  /* het leerpad inklappen, zodat het hoofdstuk het hele scherm krijgt */
  function railKnop() {
    const root = document.documentElement;
    const dicht = h('button', { type: 'button', class: 'rail-dicht', text: 'Leerpad verbergen' });
    const open = h('button', { type: 'button', class: 'btn rail-open', text: 'Leerpad tonen' });
    const zet = v => { root.classList.toggle('rail-weg', v); state.railWeg = v; save(); };
    dicht.addEventListener('click', () => { zet(true); open.focus({ preventScroll: true }); });
    open.addEventListener('click', () => { zet(false); dicht.focus({ preventScroll: true }); });
    $('#rail').insertBefore(dicht, $('#voortgang'));
    document.body.insertBefore(open, $('.shell'));
    if (state.railWeg) root.classList.add('rail-weg');
  }

  /* licht of donker: volgt het systeem tot je zelf kiest; de keuze wordt onthouden */
  const THEMA = 'ai-vanaf-de-basis-thema';
  function themaKnop() {
    const root = document.documentElement;
    const systeemDonker = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    let keuze = null;
    try { keuze = localStorage.getItem(THEMA); } catch (e) { /* geen opslag */ }
    if (keuze === 'light' || keuze === 'dark') root.setAttribute('data-theme', keuze);
    const donker = () => root.getAttribute('data-theme') ? root.getAttribute('data-theme') === 'dark' : systeemDonker();
    const knop = h('button', { class: 'thema-knop', type: 'button' });
    let zet = () => {
      const d = donker();
      knop.setAttribute('aria-pressed', d ? 'true' : 'false');
      knop.setAttribute('aria-label', 'Donkere weergave');
      knop.title = d ? 'Naar lichte weergave' : 'Naar donkere weergave';
      knop.innerHTML = teken(d ? 'zon' : 'maan');
    };
    knop.addEventListener('click', () => {
      const nieuw = donker() ? 'light' : 'dark';
      root.setAttribute('data-theme', nieuw);
      try { localStorage.setItem(THEMA, nieuw); } catch (e) { /* geen opslag */ }
      zet();
    });
    if (window.matchMedia) { const mq = window.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', zet); }
    const top = $('.rail-top');
    top.insertBefore(knop, $('#nav-toggle'));
    zet();
  }

  /* segmentknoppen: geeft gekozen waarde door */
  function seg(el, cb) {
    const knoppen = $$('button', el);
    knoppen.forEach(b => b.addEventListener('click', () => {
      knoppen.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      cb(b.getAttribute('data-v'));
    }));
    const p = knoppen.find(b => b.getAttribute('aria-pressed') === 'true');
    return p ? p.getAttribute('data-v') : null;
  }

  /* smal scherm: diagrammen krijgen een eigen, smallere indeling zodat de letters leesbaar blijven */
  const smal = () => window.matchMedia('(max-width: 640px)').matches;

  // offline gebruik, alleen op de gepubliceerde site (niet vanaf een bestand en niet ingesloten in een andere pagina)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && window.top === window) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* dan maar zonder */ }); });
  }

  window.AI = { $, $$, svg, h, rng, nl, euro, cssv, reduced, plot, lab, seg, start, smal };
})();
