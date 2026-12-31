/* De toets onder aan een hoofdstuk. Bijna hetzelfde als stijl/eindtoets.js in vanaf-de-basis, maar dan voor meer toetsen op één pagina.
   core.js roept window.EINDTOETS(vak, T) aan; de vragen komen uit quiz.js. T: pagina (naam in de opslag), vragen, ga (naar een kop) en na (na elk antwoord).
   Wat je fout hebt, komt aan het eind van de ronde terug tot het goed is. De uitslag blijft in deze browser bewaard,
   met een datum waarop herhalen zin heeft: na 2 dagen, en gaat het goed dan na 7, 21 en 60. */
window.EINDTOETS = function (vak, T) {
  'use strict';
  const OPSLAG = 'toetsen-vanaf-de-basis-v1', STAPPEN = [2, 7, 21, 60], DAG = 864e5;
  const maak = (soort, klas, tekst) => { const e = document.createElement(soort); if (klas) e.className = klas; if (tekst) e.textContent = tekst; if (soort === 'button') e.type = 'button'; return e; };
  const hussel = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  // staat opslag uit, dan werkt de toets gewoon, alleen zonder geheugen
  const lees = () => { try { return JSON.parse(localStorage.getItem(OPSLAG)) || {}; } catch { return {}; } };
  const bewaar = s => { try { localStorage.setItem(OPSLAG, JSON.stringify({ ...lees(), [T.pagina]: s })); return true; } catch { return false; } };
  const nacht = t => new Date(t).setHours(0, 0, 0, 0), dagen = (a, b) => Math.round((nacht(b) - nacht(a)) / DAG);
  const datum = t => new Date(t).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
  const link = (v, voor) => { const a = maak('a', '', voor + v.naar); a.href = '#' + T.pagina.split('/').pop(); a.addEventListener('click', e => { e.preventDefault(); T.ga(v.naar); }); return a; };

  const inh = maak('div', 'eindtoets-in'), intro = maak('p'), kaart = maak('div', 'eindtoets-kaart'); inh.append(intro, kaart); vak.append(inh);
  const N = T.vragen.length; let rij, mis, nr;

  function vertelVooraf() {
    const s = lees()[T.pagina], basis = 'Probeer het eerst zonder terug te kijken. Juist het zoeken in je geheugen zorgt dat het blijft hangen.';
    if (!s) { intro.textContent = `${N} vragen over dit hoofdstuk. ${basis}`; return; }
    const d = dagen(s.laatst, Date.now()), toen = d < 1 ? 'Vandaag' : d === 1 ? 'Gisteren' : `${d} dagen geleden`;
    intro.textContent = `${toen} had je er ${s.goed} van de ${s.van} in één keer goed. ` + (Date.now() >= nacht(s.terug) ? 'Een goed moment om te kijken wat er is blijven hangen.' : `Herhalen helpt het meest vanaf ${datum(s.terug)}, maar eerder mag ook.`);
  }
  function begin(gehusseld, focus) { rij = gehusseld ? hussel(T.vragen) : [...T.vragen]; mis = new Set(); nr = 0; vraag(focus); }

  function vraag(focus) {
    const v = rij[nr], terug = nr >= N, stand = maak('div', 'eindtoets-stand'), stippen = maak('span', 'eindtoets-stippen'); stippen.setAttribute('aria-hidden', 'true');
    if (!terug) for (let i = 0; i < N; i++) stippen.append(maak('i', i <= nr ? 'vol' : ''));
    stand.append(maak('span', '', terug ? 'Nog een keer: deze had je fout' : `Vraag ${nr + 1} van ${N}`)); if (!terug) stand.append(stippen);
    const kop = maak('p', 'eindtoets-vraag', v.vraag), keus = maak('div', 'eindtoets-keus'), uitleg = maak('div', 'eindtoets-uitleg'), verder = maak('div', 'eindtoets-verder');
    kop.id = 'eindtoets-vraag-' + T.pagina.replace('/', '-'); kop.tabIndex = -1; keus.setAttribute('role', 'group'); keus.setAttribute('aria-labelledby', kop.id); uitleg.setAttribute('aria-live', 'polite'); verder.hidden = true;
    const kan = hussel([v.goed, ...v.fout]);
    kan.forEach((k, i) => {
      const b = maak('button'); b.append(maak('b', '', 'ABCD'[i]), maak('span', '', k[0])); keus.append(b);
      b.addEventListener('click', () => {
        if (b.dataset.uit) return; const raak = k === v.goed; T.na(T.vragen.indexOf(v), raak, !terug, b);
        [...keus.children].forEach((x, j) => { const g = kan[j] === v.goed; x.dataset.uit = g ? 'goed' : x === b ? 'fout' : 'niet'; if (x === b) x.setAttribute('aria-disabled', 'true'); else x.disabled = true; if (g || x === b) x.firstChild.textContent = g ? '✓' : '✕'; });
        const p = maak('p'); p.append(maak('strong', '', raak ? 'Goed. ' : 'Dat klopt niet. '), k[1]); uitleg.append(p);
        if (!raak) { const q = maak('p'); q.append(maak('strong', '', `Het goede antwoord: ${v.goed[0].replace(/[.]$/, "")}. `), v.goed[1]); uitleg.append(q); mis.add(v); rij.push(v); }
        nr++; const door = maak('button', '', nr < rij.length ? (nr >= N ? 'Nog eens wat je fout had' : 'Volgende vraag') : 'Bekijk je uitslag');
        door.addEventListener('click', () => nr < rij.length ? vraag(true) : uitslag()); verder.append(door, link(v, 'Lees het na: ')); verder.hidden = false;
      });
    });
    kaart.replaceChildren(stand, kop, keus, uitleg, verder); if (focus) naar(kop);
  }

  function uitslag() {
    const goed = N - mis.size, oud = lees()[T.pagina], nu = Date.now();
    // te vroeg herhalen schuift de datum niet verder op; ging het minder goed, dan begint de reeks opnieuw
    const opTijd = !oud || nu >= nacht(oud.terug), stap = goed < N * 0.8 ? 0 : !oud ? 0 : opTijd ? Math.min(oud.stap + 1, STAPPEN.length - 1) : oud.stap;
    const terug = opTijd || goed < N * 0.8 ? nu + STAPPEN[stap] * DAG : oud.terug, vast = bewaar({ goed, van: N, laatst: nu, stap, terug });
    const kop = maak('p', 'eindtoets-vraag', `${goed} van de ${N} in één keer goed`), zin = maak('p', '', mis.size ? 'Wat je fout had, heb je daarna alsnog goed beantwoord. Dit zijn de stukken om nog eens te lezen.' : 'Alles in één keer goed.'), lijst = maak('ul', 'eindtoets-lijst'); kop.tabIndex = -1;
    T.vragen.filter(v => mis.has(v)).forEach(v => { const li = maak('li', 'eindtoets-mis'), t = maak('span'), b = maak('b', '', '✕'); b.setAttribute('aria-hidden', 'true'); t.append(v.vraag, maak('br'), link(v, 'Lees het na: ')); li.append(b, t); lijst.append(li); });
    const later = maak('p', '', vast ? `Kom vanaf ${datum(terug)} terug en doe de toets opnieuw. Dan ben je een deel vergeten, en juist dan helpt herhalen het meest. Je uitslag blijft in deze browser bewaard.` : 'Doe de toets over een paar dagen opnieuw. Dan helpt herhalen het meest.');
    later.style.marginTop = '18px'; const verder = maak('div', 'eindtoets-verder'), weer = maak('button', '', 'Doe de toets opnieuw'); weer.addEventListener('click', () => { vertelVooraf(); begin(true, true); }); verder.append(weer);
    kaart.replaceChildren(kop, zin, ...(mis.size ? [lijst] : []), later, verder); naar(kop);
  }
  // naar de nieuwe vraag, maar alleen schuiven als die niet goed in beeld staat
  function naar(e) { e.focus({ preventScroll: true }); const r = e.getBoundingClientRect(); if (r.top < 120 || r.top > innerHeight * 0.5) e.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }

  vertelVooraf(); begin(!!lees()[T.pagina], false);
};
