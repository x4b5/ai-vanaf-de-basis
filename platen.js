/* De opengewerkte platen: per hoofdstuk één machine in doorsnede, met genummerde onderdelen.
   In index.html wijst <figure data-plaat="naam"> aan waar een plaat komt. De labels komen uit helder.js.

   De tekenstijl is een werkplaats: witte panelen, kobalt frames, gekleurde knoppen. Kleur betekent overal hetzelfde:
   oranje gaat erin, roze is een knop of gewicht, blauw is de machine, groen komt eruit, rood is fout.

   Een plaat: { b, h: maat, alt, kleur: { onderdeel: kleur }, delen: [[naam, uitleg, [x, y] van het onderdeel, [x, y] van het cijfer]],
   teken(stand): de tekening, knoppen: [{ l: opschrift, v: beginstand, min, max, stap, lees }] }.
   Alles van onderdeel n staat in deel(n, …) en krijgt de kleur van dat onderdeel: V is de lichte tint, S de schaduw, F de felle. */
(function () {
  'use strict';
  const { bordje, wijd, reeks } = window.Helder;
  // een tekening ligt altijd op een licht vel, dus deze kleuren draaien niet om in het donker
  const KLEUR = {
    in: ['#ffd595', '#f5a742', '#ff9a1f'], knop: ['#ffb8d6', '#ee6aa5', '#f0388a'], uit: ['#aeeccd', '#4cc48f', '#14a86b'],
    machine: ['#bccaff', '#7489f5', '#3148ea'], wit: ['#ffffff', '#cfd8fb', '#3148ea'], metaal: ['#dde4fc', '#a9b6e8', '#3148ea'], fout: ['#ffc6bc', '#f0705c', '#e5391f']
  };
  const P = '#fff', V = 'var(--v)', S = 'var(--s)', F = 'var(--f)', INKT = 'var(--ti)', FRAME = '#5b70f5', GROND = '#c5d0f8', ACHTER = '#e4eaff', BLEEK = '#96a3d8', KOBALT = '#1d2bd8', ROZE = '#f0388a', ROOD = '#f0705c', GROEN = '#4cc48f';

  const pad = (d, vul = 'none', dik = 1.4, extra = '') => `<path d="${d}" fill="${vul}" stroke="${dik < 1.1 ? BLEEK : INKT}" stroke-width="${dik < 1.1 ? 1.2 : dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const vak = (x, y, b, h, vul = P, dik = 1.4, r = Math.min(4, b / 4, h / 4)) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${vul}" stroke="${dik < 1 ? BLEEK : INKT}" stroke-width="${Math.max(1.2, dik)}"/>`;
  const rond = (x, y, r, vul = P, dik = 1.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vul}" stroke="${INKT}" stroke-width="${dik}"/>`;
  // een doos schuin van voren: het licht komt van linksboven
  const doos = (x, y, b, h, d, vul = P, zij = S) =>
    pad(`M${x} ${y}l${d * 0.7} ${-d * 0.45}h${b}l${-d * 0.7} ${d * 0.45}Z`, P, 1.6) + pad(`M${x + b} ${y}l${d * 0.7} ${-d * 0.45}v${h}l${-d * 0.7} ${d * 0.45}Z`, zij, 1.6) + vak(x, y, b, h, vul, 1.6, 0);
  // vast toeval: elke keer dezelfde tekening
  const dobbel = zaad => () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;

  let kleuren = {};
  const deel = (n, s) => { const [v, d, f] = KLEUR[kleuren[n] || 'metaal']; return `<g class="deel" data-deel="${n}" style="--v:${v};--s:${d};--f:${f}">${s}</g>`; };
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" style="font-size:${o.m || 17}px;${o.t ? 'font-family:var(--titel);' : ''}${o.vet ? 'font-weight:700;' : ''}${o.k ? `fill:${o.k};` : ''}paint-order:stroke;stroke:${o.rand || P};stroke-width:${o.dik == null ? 5 : o.dik}px;stroke-linejoin:round"${o.x || ''}>${s}</text>`;
  const pijl = (d, x, y, hoek, dik = 2.4, kleur = KOBALT) => `<path d="${d}" fill="none" stroke="${P}" stroke-width="${dik + 5}"/><path d="${d}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-dasharray="9 5"/><path d="M0 0l-13 -6.5v13Z" fill="${kleur}" stroke="${P}" stroke-width="1" transform="translate(${x} ${y}) rotate(${hoek})"/>`;
  const brief = (x, y, b = 40, h = 26, draai = 0, vul = P) => `<g transform="rotate(${draai} ${x + b / 2} ${y + h / 2})">${vak(x, y, b, h, vul, 1.4)}${pad(`M${x} ${y}l${b / 2} ${h * 0.58}l${b / 2} ${-h * 0.58}`, 'none', 1.1)}</g>`;
  const blad = (x, y, b, h, regels = 4, vul = P) => vak(x, y, b, h, vul, 1.3) + reeks(regels, i => pad(`M${x + b * 0.14} ${(y + h * (i + 1) / (regels + 1)).toFixed(1)}h${(b * (i % 3 === 2 ? 0.45 : 0.72)).toFixed(1)}`, 'none', 0.9));
  const bout = (x, y, r = 4) => rond(x, y, r, P, 1.1) + pad(`M${x - r * 0.6} ${y + r * 0.6}l${r * 1.2} ${-r * 1.2}`, 'none', 1);
  // een draaiknop met een streepje; hoek in graden, 0 is omhoog
  const knop = (x, y, r, hoek, vul = P) => rond(x, y, r, vul, 1.4) + pad(`M${x} ${y}L${(x + Math.sin(hoek * Math.PI / 180) * r * 0.82).toFixed(1)} ${(y - Math.cos(hoek * Math.PI / 180) * r * 0.82).toFixed(1)}`, 'none', Math.max(1.4, r * 0.18));
  // het model is op elke plaat dezelfde kast vol knoppen
  function model(x, y, b, h, k, r, vul = P, knopkleur = '#ff86bb') {
    const rnd = dobbel(29); let s = doos(x, y, b, h, 26, vul, FRAME);
    for (let j = 0; j < r; j++) for (let i = 0; i < k; i++) s += knop(x + b * (i + 0.5) / k, y + h * (j + 0.5) / r, Math.min(b / k, h / r) * 0.36, rnd() * 300 - 150, knopkleur);
    return s;
  }
  function tandwiel(x, y, r, n, hoek, vul = P, naaf = 0.3) {
    const u = r + 4.6, i = r - 5.4, st = Math.PI * 2 / n, h0 = hoek * Math.PI / 180, q = (a, l) => `${(x + Math.cos(a) * l).toFixed(1)} ${(y + Math.sin(a) * l).toFixed(1)}`;
    let d = '';
    for (let k = 0; k < n; k++) { const a = h0 + k * st; d += `${k ? 'L' : 'M'}${q(a - st * 0.29, i)}L${q(a - st * 0.15, u)}L${q(a + st * 0.15, u)}L${q(a + st * 0.29, i)}`; }
    let s = pad(d + 'Z', vul, 1.5);
    if (r > 45) for (let k = 0; k < 5; k++) { const a = h0 + k * Math.PI * 0.4, b = a + 0.42, c = a + 0.84; s += pad(`M${q(a, r * 0.42)}L${q(a, r * 0.74)}A${r * 0.74} ${r * 0.74} 0 0 1 ${q(c, r * 0.74)}L${q(c, r * 0.42)}A${r * 0.42} ${r * 0.42} 0 0 0 ${q(a, r * 0.42)}Z`, S, 1.1) + (b ? '' : ''); }
    return s + rond(x, y, Math.max(9, r * naaf), P, 1.4) + pad(`M${q(h0, 0)}L${q(h0, Math.max(9, r * naaf))}`, 'none', 2);
  }
  // een muur of plaat in doorsnede
  const wand = (x, y, b, h) => vak(x, y, b, h, FRAME, 1.4);
  const lees = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const euro = n => '€ ' + lees(n);

  const PLATEN = {
    'regels-of-leren': {
      b: 640, h: 440, kleur: { 1: 'in', 2: 'knop', 3: 'knop', 4: 'fout', 5: 'uit', 6: 'machine' }, alt: 'Doorsnede van een sorteermachine. Brieven vallen door een trechter op een lopende band, gaan onder een meetwiel door en komen bij een klep. Daarachter staan twee bakken. Een stang loopt van de bakken terug naar de klep.',
      delen: [
        ['Voorbeelden', 'De trechter zit vol mails waarvan je het goede antwoord al weet: spam of gewoon. Zonder voorbeelden heeft de machine niets om van te leren.', [204, 74], [140, 40]],
        ['Meetwiel', 'Telt per mail een kenmerk, zoals het aantal uitroeptekens. De machine leest dus geen mail zoals jij, maar een getal.', [318, 176], [400, 92]],
        ['Klep', 'Dit is de regel. Komt het getal boven een bepaalde waarde, de drempel, dan klapt de klep open naar spam. Bij gewone software kiest een mens die drempel, hier zoekt de machine hem zelf.', [470, 238], [566, 176]],
        ['Bak met spam', 'De voorspelling van de machine. Na het sorteren kijk je of elke mail hier terecht ligt.', [556, 350], [604, 268], 0],
        ['Bak met gewone mail', 'Alles onder de drempel. Ligt hier een spammail tussen, dan stond de klep verkeerd.', [366, 356], [300, 300]],
        ['Terugkoppeling', 'Hier leert de machine. Ligt er een mail in de verkeerde bak, dan verandert dat de drempel een beetje. In de tekening doet de stang dat, die van de bakken naar de klep loopt. Zo zoekt de machine zelf de beste drempel.', [120, 330], [48, 262]]
      ],
      teken() {
        const kist = (x, y, b, h, vul) => pad(`M${x} ${y}V${y + h}H${x + b}V${y}h-9V${y + h - 9}H${x + 9}V${y}Z`, vul, 1.5);
        return vak(70, 128, 420, 12, FRAME) + vak(70, 128, 12, 180, FRAME) + vak(82, 140, 396, 168, ACHTER, 1) + vak(70, 298, 180, 12, FRAME) +
          pad('M84 310V424M236 310V424', 'none', 6) + pad('M30 424H626', 'none', 2.4) + vak(30, 425, 596, 12, GROND, 0.8) +
          pijl('M120 190V112H448Q470 112 470 196', 470, 200, 90, 2.4) +
          deel(1, pad('M176 22H352L300 128V158H228V128Z', V, 1.8) + pad('M352 22L300 128V158h-14V124L330 22Z', S, 1) + brief(196, 30, 46, 28, -14) + brief(250, 26, 46, 28, 9) + brief(292, 38, 40, 26, -22, ROOD) + brief(222, 62, 46, 28, 18, ROOD) + brief(264, 70, 40, 26, -8) + brief(243, 100, 42, 26, 26)) +
          brief(243, 166, 42, 26, -10) +
          deel(2, tandwiel(338, 186, 46, 22, 5, V) + pad('M338 140V84', 'none', 5) + vak(316, 66, 46, 28, P, 1.5) + T(339, 86, '7 !', { vet: 1, t: 1, m: 19, dik: 0 })) +
          pad('M150 238H440a14 14 0 0 1 0 28H150a14 14 0 0 1 0 -28Z', P, 2) + reeks(6, i => rond(152 + i * 57, 252, 10, S, 1.2)) + reeks(14, i => pad(`M${156 + i * 20} 238v-4`, 'none', 1)) +
          brief(168, 208, 42, 26) + brief(394, 208, 42, 26, 0, ROOD) +
          deel(3, rond(470, 252, 9, V, 1.8) + pad('M470 252L520 318L512 324L462 258Z', F, 1.6) + pad('M470 243V214', 'none', 3) + pad('M446 206a40 40 0 0 1 50 0', 'none', 1.4) + reeks(5, i => pad(`M${446 + i * 12.5} ${206 - Math.sin(i / 4 * Math.PI) * 9}v-7`, 'none', 1.2)) + rond(470, 212, 6, KOBALT, 1.2)) +
          deel(5, kist(300, 322, 158, 102, V) + brief(318, 382, 44, 28) + brief(368, 384, 44, 28, 6) + brief(338, 352, 44, 28, -12) + brief(396, 356, 42, 26, 14, ROOD)) +
          deel(4, kist(492, 322, 130, 102, V) + brief(510, 384, 44, 28, -4, S) + brief(558, 382, 44, 28, 7, S) + brief(530, 352, 44, 28, 14, S)) +
          deel(6, pad('M300 400H120V196', 'none', 11) + `<path d="M300 400H120V196" fill="none" stroke="${P}" stroke-width="7.5"/>` + rond(120, 400, 9, V, 1.6) + rond(120, 196, 9, V, 1.6));
      }
    },

    model: {
      b: 640, h: 400, kleur: { 1: 'in', 2: 'knop', 3: 'knop', 4: 'wit', 5: 'uit' }, alt: 'Doorsnede van een kast met links een gleuf voor de oppervlakte, binnenin een tandwielkast met de knop helling, een cilinder met de knop startpunt en een optelwerk, en rechts een strook papier met de prijs.',
      delen: [
        ['Invoer', 'Hier stop je het getal in dat je kent: hoeveel vierkante meter het huis is.', [36, 222], [36, 150]],
        ['Knop voor de helling', 'Zegt hoeveel de prijs stijgt per vierkante meter. Binnenin vermenigvuldigt dit deel de invoer.', [214, 78], [128, 46], 0],
        ['Knop voor het startpunt', 'De basisprijs die er altijd bij komt, hoe klein het huis ook is.', [394, 78], [482, 46], 0],
        ['Optelwerk', 'Telt de twee uitkomsten bij elkaar op. Meer gebeurt er niet: vermenigvuldigen en optellen.', [306, 324], [306, 372]],
        ['Uitvoer', 'De voorspelling. Verdraai een knop en hij verandert, terwijl de invoer gelijk blijft.', [606, 234], [606, 160]]
      ],
      knoppen: [{ l: 'Helling', v: 2500, min: 1000, max: 5000, stap: 100, lees: v => euro(v) + ' per m²' }, { l: 'Startpunt', v: 50000, min: 0, max: 100000, stap: 5000, lees: v => euro(v) }],
      teken([w, b]) {
        const a = (w - 3000) / 2000 * 130, c = (b - 50000) / 50000 * 130;
        return pad('M96 350v34M516 350v34', 'none', 7) + pad('M30 386H616', 'none', 2.4) + vak(110, 110, 392, 236, ACHTER, 1) + wand(96, 98, 420, 12) + wand(96, 340, 420, 12) + wand(96, 98, 14, 130) + wand(96, 262, 14, 90) + wand(502, 98, 14, 130) + wand(502, 276, 14, 76) +
          deel(1, pad('M20 214H118V274H20Z', V, 1.6) + T(68, 251, '100 m²', { vet: 1, m: 21, t: 1, dik: 0 }) + pad('M118 228l16 16l-16 16', V, 1.4)) +
          pad('M134 244H160', 'none', 5) +
          deel(2, pad('M214 98V170', 'none', 9) + tandwiel(214, 226, 58, 28, a, V) + tandwiel(166, 170 - 10, 20, 10, -a * 2.9 + 12, V) + knop(214, 66, 30, a, V) + reeks(9, i => { const h = (-130 + i * 32.5) * Math.PI / 180; return pad(`M${(214 + Math.sin(h) * 35).toFixed(1)} ${(66 - Math.cos(h) * 35).toFixed(1)}l${(Math.sin(h) * 7).toFixed(1)} ${(-Math.cos(h) * 7).toFixed(1)}`, 'none', 1.2); })) +
          deel(3, pad('M394 98V140', 'none', 9) + vak(356, 140, 76, 142, V, 1.8) + pad('M432 140v142h-22V140Z', S, 0.8) + vak(360, 276 - (b / 100000) * 118, 68, 4 + (b / 100000) * 118, F, 1.2) + vak(350, 272 - (b / 100000) * 118, 88, 8, P, 1.4) + knop(394, 66, 30, c, V) + reeks(9, i => { const h = (-130 + i * 32.5) * Math.PI / 180; return pad(`M${(394 + Math.sin(h) * 35).toFixed(1)} ${(66 - Math.cos(h) * 35).toFixed(1)}l${(Math.sin(h) * 7).toFixed(1)} ${(-Math.cos(h) * 7).toFixed(1)}`, 'none', 1.2); })) +
          pad('M272 226H290V280M394 282V306H330', 'none', 5) +
          deel(4, rond(306, 304, 26, V, 1.8) + pad('M306 290v28M292 304h28', 'none', 4)) +
          pad('M332 316H470V252H502', 'none', 5) + T(214, 330, euro(w * 100), { m: 17 }) + T(394, 330, euro(b), { m: 17 }) +
          deel(5, pad('M502 226H630l-6 9l6 9l-6 9l6 9l-6 9l6 7H502Z', V, 1.6) + T(566, 258, euro(w * 100 + b), { vet: 1, m: 21, t: 1, k: KOBALT, dik: 0 }));
      }
    },

    leren: {
      b: 640, h: 400, kleur: { 1: 'in', 2: 'knop', 3: 'machine', 4: 'fout', 5: 'uit', 6: 'wit' }, alt: 'Doorsnede van een berglandschap in de mist. Een punt ligt op een helling en zet een stap omlaag. Het dal is vanaf daar niet te zien.',
      delen: [
        ['Waar je nu staat', 'De stand van de knoppen op dit moment. De hoogte is de loss: hoe hoger, hoe groter de fout.', [140, 130], [78, 76]],
        ['Helling ter plaatse', 'De gradiënt. Je hoeft het landschap niet te overzien: weten welke kant het omlaag gaat is genoeg.', [166, 176], [96, 236]],
        ['Eén stap', 'Het leertempo bepaalt hoe groot. Een te kleine stap duurt eindeloos, met een te grote spring je over het dal heen.', [222, 208], [262, 142]],
        ['Ondiepe kuil', 'Ook hier is de helling nul, maar er is een dieper punt. Bij modellen met miljoenen knoppen lukt het meestal toch om verder te dalen.', [330, 274], [330, 200]],
        ['Het dal', 'De laagste loss. Hier staan de knoppen op hun beste stand voor deze voorbeelden.', [482, 340], [482, 262]],
        ['Mist', 'Je kunt het landschap niet overzien. Alle standen uitrekenen kost te veel tijd, dus je weet niet van tevoren waar het dal ligt.', [556, 116], [596, 52]]
      ],
      teken() {
        const lijn = 'M0 62C50 70 96 118 140 156C190 200 226 236 270 262C300 282 340 286 366 268C392 250 412 262 428 296C444 330 462 342 486 342C526 342 552 288 580 236C602 198 622 176 640 166';
        const punt = rond(140, 154, 15, V, 2.4);
        return deel(6, reeks(7, i => pad(`M${330 + (i % 3) * 34} ${40 + i * 22}q20 -12 40 0t40 0t40 0t40 0t40 0${i % 2 ? '' : 't40 0'}`, 'none', 1.1)) + `<rect x="330" y="26" width="300" height="160" fill="transparent"/>`) +
          pad(lijn + 'V400H0Z', GROND, 0.1) + pad('M0 150C60 170 110 214 160 250C220 294 280 336 360 340C400 344 420 372 486 378C560 380 600 300 640 262V400H0Z', GROND, 1) + pad('M0 250C80 276 150 330 230 366C280 388 330 396 380 400H0Z', GROND, 1) + pad('M640 340C610 356 590 380 570 400H640Z', GROND, 1) +
          reeks(16, i => { const x = [18, 40, 62, 84, 232, 250, 292, 342, 398, 540, 560, 574, 596, 612, 622, 634][i], y = [64, 70, 82, 100, 238, 250, 276, 282, 258, 312, 274, 246, 206, 184, 176, 168][i]; return pad(`M${x} ${y}l-3 -9M${x + 3} ${y}l1 -11M${x + 6} ${y + 1}l5 -8`, 'none', 0.9); }) +
          deel(4, `<path d="M292 272q30 22 76 -6" fill="none" stroke="${V}" stroke-width="10"/>` + pad('M292 275q36 20 74 -8', 'none', 3)) +
          deel(5, `<path d="M440 324q40 34 90 0" fill="none" stroke="${V}" stroke-width="10"/>` + pad('M486 342V306', 'none', 2.4) + pad('M486 306h30l-8 8l8 8h-30Z', F, 1.4)) +
          pad(lijn, 'none', 3) + deel(2, `<path d="M108 128L204 212" stroke="${KOBALT}" stroke-width="6" stroke-linecap="round"/>`) +
          deel(3, pijl('M150 152Q196 138 222 202', 224, 208, 74, 2.6)) + deel(1, punt);
      }
    },

    neuron: {
      b: 640, h: 440, kleur: { 1: 'in', 2: 'knop', 3: 'knop', 4: 'wit', 5: 'knop', 6: 'metaal', 7: 'uit' }, alt: 'Doorsnede van een waterwerk. Drie buizen met kranen komen uit in een vat. Eén buis zuigt water weg. Een vernauwing knijpt de stroom, en een wijzerplaat geeft een percentage.',
      delen: [
        ['Invoer', 'Drie getallen komen binnen: warm weer 0,8, regen 0,4 en vrienden 1.', [34, 66], [50, 26]],
        ['Kraan: het gewicht', 'Bepaalt hoe zwaar een signaal telt. Ver open is belangrijk, dicht telt niet mee. Het leren draait aan deze kranen.', [196, 62], [150, 24], 0],
        ['Kraan die tegenwerkt', 'Een negatief gewicht: regen haalt juist water uit het vat. Dat telt tegen.', [200, 206], [92, 246]],
        ['Optelvat', 'Hier komt alles samen tot één som. Zit het vat vol, dan is er veel reden om ja te zeggen.', [420, 180], [478, 62]],
        ['Bias', 'Een vast getal dat er altijd bij komt, los van de invoer. Hier is dat min 1. De signalen moeten samen dus meer dan 1 opleveren om boven de 50 procent te komen.', [326, 350], [226, 372]],
        ['Knijper', 'De activatiefunctie perst elke som in een bereik van 0 tot 1. Heel veel water geeft dus nooit meer dan 100 procent.', [470, 330], [470, 402]],
        ['Uitkomst', 'Lees het als een mate van ja. Boven de 50 procent ga je naar buiten.', [568, 250], [600, 162]]
      ],
      knoppen: [{ l: 'Gewicht van warm weer', v: 2, min: 0, max: 4, stap: 0.1, lees: v => lees(v, 1) }],
      teken([w]) {
        const som = 0.8 * w - 1 + 1.5 - 1, kans = 1 / (1 + Math.exp(-som)), peil = 262 - Math.max(0, Math.min(1, (som + 0.6) / 3.8)) * 150, h = -90 + kans * 180;
        const buis = (y, dik) => vak(20, y - 15, 310, 30, V, 1.6) + (dik ? `<rect x="22" y="${y + 13 - dik}" width="306" height="${dik}" fill="${F}"/>` : '') + pad(`M20 ${y + 15}H330`, 'none', 1.6);
        const kraan = (x, y, open) => vak(x - 20, y - 21, 40, 42, V, 1.6) + rond(x, y, 14, S, 1.4) + `<g transform="rotate(${90 - open * 90} ${x} ${y})">${vak(x - 14, y - 5, 28, 10, P, 1.2)}</g>` + pad(`M${x} ${y - 21}V${y - 36}M${x - 15} ${y - 37}H${x + 15}`, 'none', 4);
        return deel(1, buis(78, 24 * w / 4) + buis(134, 14) + T(52, 84, '0,8', { t: 1, vet: 1, m: 20 }) + T(52, 140, '1', { t: 1, vet: 1, m: 20 }) + buis(190, 9) + T(52, 196, '0,4', { t: 1, vet: 1, m: 20 })) +
          deel(4, pad('M318 40V284H402V340H440V284H452V40h-10V274H328V40Z', FRAME, 1.4) + `<rect x="328" y="40" width="114" height="234" fill="${V}"/>` + pad(`M328 ${peil}q14 -7 28 0t28 0t29 0t29 0V274H328Z`, F, 1.2) + `<rect x="402" y="272" width="38" height="70" fill="${F}"/>` + pad('M402 284V342M440 284V342', 'none', 1.6)) +
          deel(2, kraan(214, 78, w / 4) + kraan(262, 134, 0.38)) + deel(3, kraan(214, 190, 0.6) + pad('M296 178l-14 12l14 12M280 178l-14 12l14 12', 'none', 2.2)) +
          [78, 134].map(y => `<rect x="316" y="${y - 13}" width="14" height="26" fill="${F}"/>` + pad(`M300 ${y - 8}l12 8l-12 8`, 'none', 2)).join('') + `<rect x="316" y="177" width="14" height="26" fill="${P}"/>` +
          deel(5, pad('M346 284V330', 'none', 3) + pad('M326 330h40l8 48h-56Z', S, 1.6) + T(346, 366, '−1', { t: 1, vet: 1, m: 22 })) +
          deel(6, pad('M402 340Q402 366 430 366H446Q462 366 470 350Q478 366 494 366H556V330H494Q478 330 470 340Q462 330 446 330H440Z', V, 1.8) + pad('M452 318L470 338L488 318M452 378L470 354L488 378', S, 1.4)) +
          deel(7, pad('M556 330V300H578V366H556', V, 1.6) + rond(568, 250, 54, V, 2) + reeks(11, i => { const a = (-90 + i * 18) * Math.PI / 180; return pad(`M${(568 + Math.sin(a) * 47).toFixed(1)} ${(250 - Math.cos(a) * 47).toFixed(1)}L${(568 + Math.sin(a) * 39).toFixed(1)} ${(250 - Math.cos(a) * 39).toFixed(1)}`, 'none', i % 5 ? 1 : 2.2); }) + `<g transform="rotate(${h.toFixed(1)} 568 250)"><path d="M564 252L568 212L572 252Z" fill="${ROZE}"/></g>` + rond(568, 250, 6, P, 1.4) + T(568, 286, Math.round(kans * 100) + '%', { t: 1, vet: 1, m: 24, dik: 0 }));
      }
    },

    netwerk: {
      b: 640, h: 430, kleur: { 1: 'in', 2: 'machine', 3: 'machine', 4: 'machine', 5: 'uit', 6: 'knop' }, alt: 'Een netwerk uit elkaar getrokken als vijf glasplaten achter elkaar: pixels, randen, vormen, een hele kattenkop en een plaat met de kansen. Draden verbinden elke plaat met de volgende.',
      delen: [
        ['Invoerlaag', 'De losse pixels van de foto. Elk hokje is één getal: hoe donker is het hier?', [66, 150], [66, 62]],
        ['Eerste verborgen laag', 'Zoekt naar randen: een streep die schuin loopt, een streep die plat ligt.', [186, 144], [186, 50]],
        ['Tweede verborgen laag', 'Kijkt niet meer naar pixels maar naar de randen van de plaat ervoor. Samen vormen die een oog, een oor of een snuit.', [308, 138], [308, 42]],
        ['Derde verborgen laag', 'Combineert oren, ogen en snuit tot een hele kop.', [430, 132], [430, 34]],
        ['Uitvoerlaag', 'Eén getal per antwoord. Het hoogste wint, en dat is hier de kat.', [556, 150], [576, 40]],
        ['Verbindingen', 'Elke draad heeft een eigen gewicht. Hier zitten bijna alle knoppen. Alleen de biassen, een vast getal per neuron, horen bij de platen zelf. Grote taalmodellen hebben miljarden gewichten.', [238, 262], [246, 398]]
      ],
      teken() {
        // vlak dat schuin naar rechts wegloopt; (u, v) van 0 tot 100
        const D = [14, 134, 256, 378, 500], q = (i, u, v) => [D[i] + u * 0.92, 96 - i * 6 + v * 2.15 + u * 0.42], c = (i, u, v) => q(i, u, v).map(n => n.toFixed(1)).join(' ');
        const plaat = (i, vul = V) => pad(`M${c(i, 100, 0)}l9 -5L${q(i, 100, 100)[0] + 9} ${q(i, 100, 100)[1] - 5}L${c(i, 100, 100)}Z`, S, 1.2) + pad(`M${c(i, 0, 0)}l9 -5L${q(i, 100, 0)[0] + 9} ${q(i, 100, 0)[1] - 5}L${c(i, 100, 0)}Z`, P, 1.2) + pad(`M${c(i, 0, 0)}L${c(i, 100, 0)}L${c(i, 100, 100)}L${c(i, 0, 100)}Z`, vul, 1.7);
        const lijn = (i, pts, dik = 2.6, vul = 'none') => pad('M' + pts.map(([u, v]) => c(i, u, v)).join('L'), vul, dik);
        const ring = (i, u, v, r, vul = P, dik = 1.5) => { const [x, y] = q(i, u, v); return `<ellipse cx="${x}" cy="${y}" rx="${r * 0.86}" ry="${r}" fill="${vul}" stroke="${INKT}" stroke-width="${dik}"/>`; };
        const draden = i => reeks(4, a => reeks(4, b => { const [x, y] = q(i, 96, 14 + a * 25), [x2, y2] = q(i + 1, 4, 14 + b * 25); return pad(`M${x} ${y}L${x2} ${y2}`, 'none', 0.6 + ((a * 5 + b * 3 + i) % 4) * 0.55); }));
        const kat = ['1000001', '1100011', '1111111', '1011101', '1111111', '1110111', '0111110', '0011100'];
        let s = '';
        s += deel(5, plaat(4) + ring(4, 50, 22, 17, F) + ring(4, 50, 52, 17) + ring(4, 50, 82, 17) + T(546, 172 - 60, 'kat', { m: 17, vet: 1 }) + T(546, 236 - 60 + 1, 'hond', { m: 17 }) + T(546, 300 - 60 + 2, 'vis', { m: 17 }));
        s += deel(6, draden(3)) + deel(4, plaat(3) + lijn(3, [[14, 58], [12, 20], [32, 34], [68, 34], [88, 20], [86, 58], [70, 80], [50, 86], [30, 80], [14, 58]], 2.4, P) + ring(3, 34, 52, 6, FRAME) + ring(3, 66, 52, 6, FRAME) + lijn(3, [[45, 64], [55, 64], [50, 69], [45, 64]], 1.6, FRAME) + lijn(3, [[50, 69], [42, 75]], 1.4) + lijn(3, [[50, 69], [58, 75]], 1.4) + lijn(3, [[40, 67], [16, 64]], 1) + lijn(3, [[40, 69], [18, 72]], 1) + lijn(3, [[60, 67], [84, 64]], 1) + lijn(3, [[60, 69], [82, 72]], 1));
        s += deel(6, draden(2)) + deel(3, plaat(2) + ring(2, 50, 20, 17) + lijn(2, [[38, 26], [50, 11], [62, 26]], 2.4) + ring(2, 50, 50, 17) + lijn(2, [[36, 50], [50, 44], [64, 50], [50, 56], [36, 50]], 1.8) + ring(2, 50, 50, 4, FRAME) + ring(2, 50, 80, 17) + lijn(2, [[43, 76], [57, 76], [50, 82], [43, 76]], 1.6, FRAME) + lijn(2, [[50, 82], [42, 88]], 1.6) + lijn(2, [[50, 82], [58, 88]], 1.6));
        s += deel(6, draden(1)) + deel(2, plaat(1) + ring(1, 28, 20, 14) + lijn(1, [[20, 25], [36, 14]]) + ring(1, 72, 20, 14) + lijn(1, [[64, 14], [80, 25]]) + ring(1, 28, 50, 14) + lijn(1, [[19, 50], [37, 50]]) + ring(1, 72, 50, 14) + lijn(1, [[72, 44], [72, 56]]) + ring(1, 28, 80, 14) + lijn(1, [[20, 77], [28, 83], [36, 77]]) + ring(1, 72, 80, 14) + lijn(1, [[64, 83], [72, 77], [80, 83]]));
        s += deel(6, draden(0)) + deel(1, plaat(0) + kat.map((r, j) => [...r].map((z, i) => { const u = 8 + i * 12, v = 8 + j * 10.6; return z === '1' ? lijn(0, [[u, v], [u + 12, v], [u + 12, v + 10.6], [u, v + 10.6], [u, v]], 0.9, (i + j) % 3 ? S : FRAME) : lijn(0, [[u, v], [u + 12, v], [u + 12, v + 10.6], [u, v + 10.6], [u, v]], 0.6); }).join('')).join(''));
        return s;
      }
    },

    backpropagation: {
      b: 640, h: 420, kleur: { 1: 'knop', 2: 'knop', 3: 'machine', 4: 'machine', 5: 'fout', 6: 'fout' }, alt: 'Doorsnede van een tandwielkast. Het grote wiel w drijft het kleine wiel h drie keer zo snel aan. Ook wiel v grijpt in h. Wiel h drijft wiel o half zo snel aan, en o drijft de wijzer van de foutmeter twee keer zo snel aan. Draai je w een tikje van 0,01, dan beweegt h 0,03, o 0,015 en de fout 0,03.',
      delen: [
        ['Gewicht w', 'Schuld van w: 3 × 0,5 × 2 = 3. Draai je w een tikje van 0,01, dan verandert de fout 0,03. Dit gewicht telt zwaar.', [118, 160], [44, 70]],
        ['Gewicht v', 'Schuld van v: 1 × 0,5 × 2 = 1. Hetzelfde tikje heeft hier een drie keer zo kleine invloed.', [262, 284], [206, 372]],
        ['Neuron h', 'Beweegt 3 keer zo ver als w en 1 keer zo ver als v. Vanaf hier is de weg naar de fout voor beide gewichten dezelfde.', [268, 176], [272, 78]],
        ['Uitvoer o', 'Beweegt half zo ver als h: verhouding 0,5.', [362, 146], [372, 78]],
        ['Foutmeter', 'De loss beweegt 2 keer zo ver als de uitvoer. Backpropagation begint hier.', [540, 120], [600, 44], 0],
        ['De weg terug', 'Van achter naar voren reken je het stuk van fout naar h, 0,5 × 2, één keer uit. Daarna gebruik je het voor w én v.', [420, 330], [560, 330]]
      ],
      knoppen: [{ l: 'Draai aan w', v: 0.01, min: 0, max: 0.05, stap: 0.01, lees: v => `w +${lees(v, 2)} · h +${lees(v * 3, 2)} · o +${lees(v * 1.5, 3)} · fout +${lees(v * 3, 2)}` }],
      teken([w]) {
        const a = w * 700, y = 200; // ver uitvergroot, anders zie je niets bewegen
        return vak(24, 116, 474, 226, ACHTER, 1) + wand(12, 104, 498, 12) + wand(12, 342, 498, 12) + wand(12, 104, 12, 250) + wand(498, 250, 12, 104) + pad('M40 354v44M480 354v44', 'none', 7) + pad('M10 400H626', 'none', 2.4) +
          deel(1, tandwiel(148, y, 90, 36, a, V, 0.2) + T(148, y + 7, 'w', { t: 1, m: 24, vet: 1 })) +
          deel(3, tandwiel(268, y, 30, 12, 15 - a * 3, V, 0.4) + T(268, y + 7, 'h', { t: 1, m: 22, vet: 1 })) + deel(2, tandwiel(268, y + 60, 30, 12, a * 3, V, 0.4) + T(268, y + 67, 'v', { t: 1, m: 22, vet: 1 })) +
          deel(4, tandwiel(358, y, 60, 24, a * 1.5, V, 0.26) + T(358, y + 7, 'o', { t: 1, m: 24, vet: 1 })) +
          deel(5, tandwiel(448, y, 30, 12, 15 - a * 3, V, 0.4) + pad(`M448 ${y}H540V160`, 'none', 5) + rond(448, y, 7, P, 1.4) + rond(540, 118, 60, V, 2) + reeks(9, i => { const h = (-120 + i * 30) * Math.PI / 180; return pad(`M${(540 + Math.sin(h) * 53).toFixed(1)} ${(118 - Math.cos(h) * 53).toFixed(1)}L${(540 + Math.sin(h) * 44).toFixed(1)} ${(118 - Math.cos(h) * 44).toFixed(1)}`, 'none', i % 4 ? 1 : 2.2); }) + `<g transform="rotate(${(-60 + a * 3).toFixed(1)} 540 118)"><path d="M535 120L540 74L545 120Z" fill="${ROZE}"/></g>` + rond(540, 118, 7, P, 1.4) + T(540, 158, 'fout', { t: 1, m: 20 })) +
          deel(6, pijl('M448 246V324H318', 312, 324, 180, 2.8)) + T(238, 138, '× 3', { vet: 1, m: 19 }) + T(318, 288, '× 1', { vet: 1, m: 19 }) + T(306, 138, '× 0,5', { vet: 1, m: 19 }) + T(440, 154, '× 2', { vet: 1, m: 19 });
      }
    },

    generaliseren: {
      b: 640, h: 440, kleur: { 1: 'machine', 2: 'wit', 3: 'knop', 4: 'in', 5: 'in' }, alt: 'Een tekenplank met spijkers. Een buigzame lat ligt langs de spijkers, vastgezet met klemmen. Onder de plank zit een afgesloten la met spijkers die de lat nooit zag.',
      delen: [
        ['Trainingsdata', 'De dichte, blauwe spijkers. Het model mag de lat hierlangs buigen.', [147, 208], [66, 150], 0],
        ['De lat', 'Het model. Met weinig klemmen is hij stijf, met veel klemmen volgt hij elke bocht.', [320, 122], [390, 44]],
        ['Klemmen', 'De knoppen, ofwel parameters. Hoe meer klemmen, hoe meer bochten de lat kan maken.', [486, 150], [580, 110]],
        ['Testdata', 'De open, oranje spijkers. Die sla je pas in de plank als de lat vastzit. Zo merk je of hij het patroon volgt of alleen de spijkers.', [406, 168], [500, 84]],
        ['Afgesloten la', 'Hier bewaar je de testspijkers. Gebruik je ze toch tijdens het buigen, dan weet je niet meer hoe goed de lat past bij punten die hij niet kent.', [560, 372], [604, 296], 0]
      ],
      knoppen: [{ l: 'Aantal klemmen', v: 4, min: 2, max: 8, stap: 1, lees: v => v }],
      teken([n], zet) {
        // punten rond een boog; de lat is de veelterm met n knoppen die er het best bij past
        const TR = [[-.9, -.62], [-.62, .1], [-.3, .42], [-.02, .98], [.28, .6], [.55, .52], [.75, -.12], [.95, -.6]], TE = [[-.75, -.12], [-.45, .44], [.12, .82], [.42, .66], [.66, .2], [.86, -.3]];
        const fit = k => { const A = Array.from({ length: k }, (_, i) => Array.from({ length: k + 1 }, (_, j) => TR.reduce((s, [x, y]) => s + x ** i * (j < k ? x ** j : y), 0))); for (let i = 0; i < k; i++) { let p = i; for (let r = i; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < k; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= k; c++) A[r][c] -= f * A[i][c]; } } return A.map((r, i) => r[k] / r[i]); };
        const c = fit(n), f = x => c.reduce((s, a, i) => s + a * x ** i, 0), X = x => 316 + x * 226, Y = y => 190 - Math.max(-1.25, Math.min(1.35, y)) * 84, fout = L => L.reduce((s, [x, y]) => s + Math.abs(f(x) - y), 0) / L.length;
        zet(`Hoe lager de misser, hoe beter de lat past. Gemiddelde misser op de oefenspijkers: ${lees(fout(TR) * 100)}. Op de testspijkers: ${lees(fout(TE) * 100)}. ` + (n < 3 ? 'De lat is te stijf en mist het patroon.' : n > 7 ? 'De lat raakt nu elke oefenspijker, maar mist de testspijkers. Dat is overfitting: het model kent de voorbeelden uit het hoofd.' : 'De lat volgt het patroon.'));
        const X0 = X(TR[0][0]), kx = X(.96); this.delen[0][2] = [X0 - 6, Y(TR[0][1])]; this.delen[2][2] = [kx, Y(f(.96)) - 14]; this.delen[3][2] = [X(.42) + 4, Y(.66) - 6];
        const baan = d => 'M' + Array.from({ length: 121 }, (_, i) => { const x = -1 + i / 60; return `${X(x).toFixed(1)} ${(Y(f(x)) + d).toFixed(1)}`; }).join('L'), spijker = (x, y, vul) => rond(X(x), Y(y), 8.5, vul, 1.6);
        return pad('M26 60H606L624 48V312L606 326H26Z', S, 1.6) + vak(26, 60, 580, 266, ACHTER, 1.8) + reeks(6, i => pad(`M26 ${98 + i * 38}q150 ${i % 2 ? 9 : -7} 290 0t290 0`, 'none', 0.5)) +
          deel(5, vak(26, 326, 580, 92, V, 1.8) + vak(44, 340, 544, 64, S, 1.2) + vak(56, 350, 520, 44, P, 1) + reeks(TE.length, i => rond(230 + i * 26 + (i > 2 ? 60 : 0), 372, 7, P, 1.5)) + vak(300, 352, 40, 36, F, 1.6) + pad('M308 352v-8a12 12 0 0 1 24 0v8', 'none', 3.4) + rond(320, 367, 4, INKT, 1)) +
          deel(4, TE.map(([x, y]) => pad(`M${X(x)} ${Y(y)}V${Y(f(x))}`, 'none', 1, 'stroke-dasharray="3 3"') + `<circle cx="${X(x)}" cy="${Y(y)}" r="8" fill="${P}" stroke="${F}" stroke-width="4"/>`).join('')) +
          deel(2, `<path d="${baan(0)}" fill="none" stroke="${INKT}" stroke-width="11" stroke-linejoin="round"/><path d="${baan(0)}" fill="none" stroke="${P}" stroke-width="6" stroke-linejoin="round"/>`) +
          deel(1, TR.map(([x, y]) => spijker(x, y, F)).join('')) +
          deel(3, reeks(n, i => { const x = -.96 + i * 1.92 / (n - 1), y = Y(f(x)); return vak(X(x) - 7, y - 17, 14, 34, V, 1.4) + bout(X(x), y, 4.5); }));
      }
    },

    tokens: {
      b: 640, h: 430, kleur: { 1: 'in', 2: 'metaal', 3: 'in', 4: 'machine', 5: 'uit' }, alt: 'Doorsnede van een knipmachine. Een strook met het woord verkeersveiligheidsbeleid loopt onder messen door. De stukjes verkeers, veilig, heids en beleid zoeken hun la in een ladekast. Uit de kast komt een strook met vier nummers.',
      delen: [
        ['Strook tekst', 'Wat jij typt. Dit woord is te zeldzaam om een eigen nummer te krijgen.', [80, 90], [80, 38]],
        ['Messen', 'De tokenizer knipt waar de woordenlijst dat zegt. De grenzen vallen niet altijd waar jij ze zou zetten.', [216, 34], [160, 34]],
        ['Token', 'Een los stukje dat het model wel kent. Veelvoorkomende woorden blijven heel.', [158, 170], [60, 168]],
        ['Ladekast', 'De woordenlijst: elk token heeft een vaste la met een vast nummer. Echte lijsten hebben tienduizenden tot ruim honderdduizend laden.', [560, 250], [604, 176]],
        ['Nummers', 'Dit is alles wat het model krijgt. Het ziet geen letters, en daarom kan letters tellen misgaan.', [34, 390], [52, 326], 0]
      ],
      teken() {
        const STUK = [['verkeers', 154, 92, 15518], ['veilig', 254, 70, 8861], ['heids', 332, 66, 1207], ['beleid', 406, 74, 23940]];
        return deel(1, vak(20, 78, 590, 38, V, 1.6) + STUK.map(([w, x, b]) => T(x + b / 2, 105, w, { t: 1, m: 21, dik: 0 })).join('') + pad('M20 78l8 9l-8 10l8 10l-8 9', P, 1.4)) +
          pad('M112 118H520', 'none', 4) + reeks(8, i => rond(124 + i * 55, 128, 8, S, 1.2)) +
          deel(2, vak(210, 24, 220, 18, FRAME, 1.6) + [250, 328, 402].map(x => vak(x - 7, 42, 14, 22, S, 1.3) + pad(`M${x - 11} 64H${x + 11}V74L${x} 122L${x - 11} 74Z`, V, 1.6) + pad(`M${x} 122L${x + 11} 74V64H${x + 2}Z`, S, 0.8)).join('')) +
          deel(3, STUK.map(([w, x, b]) => vak(x, 152, b, 34, V, 1.6) + T(x + b / 2, 175, w, { t: 1, m: 20, dik: 0 })).join('')) +
          deel(4, doos(124, 216, 420, 136, 40, V) + reeks(4, r => reeks(7, k => { const x = 132 + k * 58.6, y = 223 + r * 32, open = [[1, 0], [2, 1], [4, 2], [5, 0]].some(([a, b]) => a === k && b === r); return vak(x, y, 53, 27, open ? F : P, 1.2) + (open ? '' : rond(x + 26, y + 16, 3, INKT, 1)); }))) +
          STUK.map(([, x, b], i) => { const nx = [217, 275, 392, 451][i], ny = [221, 253, 285, 221][i], a = Math.atan2(ny - 188, nx - x - b / 2); return pijl(`M${x + b / 2} 188L${nx} ${ny}`, nx, ny + 4, a * 180 / Math.PI, 2, INKT); }).join('') +
          pijl('M334 354V374', 334, 380, 90, 2.2) +
          deel(5, vak(20, 384, 600, 38, V, 1.6) + STUK.map(([, , , nr], i) => pad(`M${170 + i * 150} 384v38`, 'none', i < 3 ? 1.2 : 0.01) + T(95 + i * 150, 411, lees(nr), { t: 1, m: 24, vet: 1, dik: 0 })).join(''));
      }
    },

    embeddings: {
      b: 640, h: 440, kleur: { 1: 'machine', 2: 'wit', 3: 'metaal', 4: 'in', 5: 'wit', 6: 'machine' }, alt: 'Een glazen kast met kaartjes aan draden. Kat, poes en hond hangen dicht bij elkaar, belasting hangt ver weg. Tussen man en vrouw loopt dezelfde pijl als tussen koning en koningin.',
      delen: [
        ['Kaartje', 'Eén token. Het woord zelf doet er niet toe, alleen de plek waar het hangt.', [474, 142], [600, 128]],
        ['Draden', 'De coördinaten: hoe ver naar rechts, hoe ver naar achteren, hoe hoog. Die getallen samen heten de embedding.', [128, 96], [60, 60]],
        ['Assen', 'Elke richting kan een stukje betekenis dragen. Deze kast heeft er drie, een echt model honderden tot duizenden.', [300, 404], [196, 408]],
        ['Buren', 'Kat en poes staan in dezelfde soort zinnen en hangen daarom bijna op dezelfde plek. Hond hangt er vlakbij.', [114, 268], [40, 300]],
        ['Ver weg', 'Belasting komt in heel andere zinnen voor, dus het kaartje hangt in een andere hoek.', [546, 318], [604, 270]],
        ['Dezelfde stap', 'Van man naar vrouw is ongeveer dezelfde richting en afstand als van koning naar koningin. Betekenis is hier meetkunde.', [312, 216], [250, 306]]
      ],
      teken() {
        const kaart = (x, y, w, vul = V) => { const b = w.length * 9.6 + 18; return pad(`M${x} ${70 + (x % 40)}V${y - 14}`, 'none', 0.9) + vak(x - b / 2, y - 14, b, 28, vul, 1.5) + T(x, y + 6, w, { m: 18, dik: 0 }); };
        return pad('M90 60L40 110V390H540L590 336V60Z', P, 0.1) + pad('M90 60H590V336H90Z', ACHTER, 1.2) + pad('M40 390L90 336H590L540 390Z', S, 1.2) + pad('M40 110L90 60V336L40 390Z', P, 1.2) +
          deel(2, reeks(11, i => pad(`M${100 + i * 46} 62V${68 + (i % 3) * 6}`, 'none', 1)) + pad('M40 110H540L590 60H90Z', V, 1.8) + reeks(9, i => pad(`M${88 + i * 50} 110L${138 + i * 50} 60`, 'none', 0.6)) + pad('M56 94H556M74 76H574', 'none', 0.6)) +
          deel(3, pad('M40 390H560', 'none', 3) + pad('M40 390V96', 'none', 3) + pad('M40 390L96 330', 'none', 3) + pad('M560 390l-14 -6v12ZM40 92l-6 14h12ZM98 327l-13 6l8 8Z', INKT, 1) + reeks(9, i => pad(`M${90 + i * 50} 390v8`, 'none', 1.4))) +
          deel(4, kaart(122, 206, 'kat', V) + kaart(182, 232, 'poes', V) + kaart(142, 270, 'hond', V)) +
          deel(1, kaart(290, 176, 'man') + kaart(432, 142, 'koning') + kaart(330, 252, 'vrouw') + kaart(472, 218, 'koningin')) +
          deel(6, pijl('M296 192L322 232', 324, 236, 62, 2.6) + pijl('M438 158L464 198', 466, 202, 62, 2.6)) + deel(5, kaart(500, 324, 'belasting', V)) +
          pad('M540 110V390M540 110L590 60', 'none', 1.8) + pad('M526 130L500 172M530 146L512 176', 'none', 0.8);
      }
    },

    'volgend-woord': {
      b: 640, h: 450, kleur: { 1: 'in', 2: 'wit', 3: 'knop', 4: 'uit', 5: 'uit' }, alt: 'Doorsnede van een lottomolen boven een brander. In de molen zitten ballen met mogelijke volgende woorden. Er rolt één bal uit, en dat woord komt achter de zin op de papierstrook.',
      delen: [
        ['De tekst tot nu toe', 'Het model leest alles wat er al staat. Daaruit volgt welke ballen er in de molen komen, en hoeveel van elk.', [40, 392], [40, 330]],
        ['Ballen: de kansen', 'Hoe waarschijnlijker een token, hoe meer ballen het krijgt. Een echt model heeft een kans voor elk token uit de woordenlijst.', [200, 130], [24, 24]],
        ['Brander: de temperatuur', 'Laag: bijna alle ballen zijn van het beste woord. Hoog: ook onwaarschijnlijke woorden krijgen meer ballen.', [246, 334], [80, 300], 0],
        ['Getrokken token', 'Er rolt één bal uit. Daarom krijg je op dezelfde vraag niet steeds hetzelfde antwoord.', [486, 250], [560, 216]],
        ['Achter de tekst geplakt', 'Het nieuwe woord hoort nu bij de tekst, en alles begint opnieuw. Zo groeit een antwoord token voor token.', [554, 392], [604, 336], 0]
      ],
      knoppen: [{ l: 'Temperatuur', v: 1, min: 0.3, max: 2.5, stap: 0.1, lees: v => lees(v, 1) }],
      teken([t], zet) {
        const W = [['Parijs', 0.9], ['een', 0.03], ['de', 0.02], ['nu', 0.02], ['ook', 0.01], ['al', 0.01], ['wel', 0.01]], m = W.map(([, p]) => p ** (1 / t)), som = m.reduce((a, b) => a + b), k = m.map(x => x / som);
        zet(`Kans op «Parijs»: ${lees(k[0] * 100)}%. Kans op «een»: ${lees(k[1] * 100, k[1] < 0.01 ? 1 : 0)}%. De kansen zijn verzonnen.`);
        const N = 46, rnd = dobbel(17), rij = []; W.forEach((_, i) => { for (let j = Math.round(k[i] * N); j > 0; j--) rij.push(i); }); while (rij.length < N) rij.push(0); rij.length = N;
        for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rij[i], rij[j]] = [rij[j], rij[i]]; }
        const ballen = []; for (let r = 0; r < 7 && ballen.length < N; r++) { const y = 248 - r * 25, half = Math.sqrt(Math.max(0, 118 * 118 - (y - 150) ** 2)) - 15, n = Math.floor(half * 2 / 29) + 1; for (let i = 0; i < n && ballen.length < N; i++) ballen.push([280 + (i - (n - 1) / 2) * 29, y]); }
        return deel(3, vak(236, 342, 88, 18, V, 1.6) + vak(262, 322, 36, 20, S, 1.4) + reeks(5, i => { const x = 244 + i * 18, h = 12 + t * 13 * (i % 2 ? 0.75 : 1); return pad(`M${x - 7} 320q-4 ${-h * 0.5} 7 ${-h}q11 ${h * 0.5} 7 ${h}Z`, i % 2 ? V : F, 1.2); })) +
          pad('M150 150L110 360H138L172 190M410 150L450 360H422L388 190', S, 1.6) +
          deel(2, rond(280, 150, 124, V, 2.2) + rond(280, 150, 118, 'none', 1) + ballen.map(([x, y], i) => rond(x, y, 13.4, rij[i] ? P : GROEN, 1.3) + (rij[i] ? T(x, y + 5, W[rij[i]][0], { m: 12.5, dik: 0 }) : '')).join('')) +
          pad('M404 150H440', 'none', 7) + pad('M440 150V104', 'none', 5) + rond(440, 98, 9, S, 1.6) + rond(280, 150, 7, P, 1.5) +
          deel(4, pad('M366 228L452 268H530V384H506V292H446L352 246Z', V, 1.6) + rond(470, 262, 22, F, 1.8) + T(470, 268, 'Parijs', { m: 17, vet: 1 })) +
          deel(1, vak(14, 386, 446, 44, V, 1.6) + T(236, 416, 'De hoofdstad van Frankrijk is', { t: 1, m: 26, dik: 0, x: ' textLength="410"' })) +
          deel(5, vak(466, 386, 96, 44, V, 1.8) + T(514, 416, 'Parijs', { t: 1, m: 26, vet: 1 })) + pad('M562 408h62', 'none', 1.2, 'stroke-dasharray="5 4"');
      }
    },

    attention: {
      b: 640, h: 640, kleur: { 1: 'in', 2: 'wit', 3: 'wit', 4: 'wit', 5: 'machine', 6: 'uit', 7: 'uit' }, alt: 'Doorsnede van een toren. Onderaan komt de zin De kat zit binnen en wordt in tokens geknipt. Op de verdieping erboven krijgt elk token een embedding. Dan volgen een verdieping attention, waar elk token terugkijkt naar de tokens ervoor, en een rekenlaag. Die twee verdiepingen herhalen zich tientallen keren. Bovenin staan de kansen: op krijgt 61 procent. Een stortkoker brengt het gekozen token terug naar beneden.',
      delen: [
        ['Tokens', 'De tekst komt beneden binnen en wordt in stukjes geknipt. Dat ken je uit hoofdstuk 8.', [150, 586], [52, 586], 0],
        ['Embeddings', 'Elk token krijgt zijn plek op de betekeniskaart (hoofdstuk 9), en ook zijn positie: het hoeveelste woord is het?', [140, 498], [52, 488]],
        ['Attention', 'Hier wisselen de tokens informatie uit. Elk token kijkt terug naar alles wat ervoor staat, nooit vooruit.', [150, 388], [52, 372]],
        ['Rekenlaag', 'Een gewoon stukje neuraal netwerk dat elk token apart verder verwerkt.', [150, 290], [52, 276]],
        ['Nog tientallen lagen', 'Attention en rekenlaag herhalen zich verdieping na verdieping. Laag na laag worden de embeddings rijker.', [130, 196], [52, 180]],
        ['Kansen', 'De bovenste verdieping geeft een kans voor elk mogelijk volgend token. Hier wint «op» met 61 procent.', [200, 76], [24, 24]],
        ['Terug naar beneden', 'Het gekozen token valt door de koker, komt achter de tekst te staan, en alles begint opnieuw.', [588, 290], [612, 230], 0]
      ],
      teken() {
        const x = 110, b = 400, W = ['De', 'kat', 'zit'], kx = i => 180 + i * 130, vloer = y => vak(x - 12, y, b + 24, 10, FRAME, 1.4);
        const staaf = (i, w, p) => vak(176 + i * 84, 118 - p * 0.95, 46, p * 0.95, i ? S : F, 1.4) + T(199 + i * 84, 138, w, { m: 18, vet: !i });
        const net = c => [-24, 0, 24].map(a => [-24, 0, 24].map(d => pad(`M${c + a} 304L${c + d} 276M${c + a} 276L${c + d} 250`, 'none', 0.8)).join('')).join('') + [-24, 0, 24].map(a => rond(c + a, 304, 7, V, 1.3) + rond(c + a, 277, 7, S, 1.3) + rond(c + a, 250, 7, V, 1.3)).join('');
        return pad('M20 620H626', 'none', 2.4) + vak(20, 621, 606, 14, GROND, 0.8) + wand(x - 12, 146, 12, 474) + wand(x + b, 146, 12, 474) +
          deel(7, pad('M522 118H590V600H522V572H562V146H522Z', V, 1.7) + pad('M578 130V588H534', 'none', 0.8) + rond(576, 330, 13, F, 1.4) + T(576, 336, 'op', { m: 15, vet: 1 })) + pijl('M576 356V440', 576, 446, 90, 2.2) +
          deel(6, pad('M98 146L98 60L310 14L522 60V146Z', V, 1.8) + pad('M310 14L522 60V74L310 28L98 74V60Z', S, 1.4) + pad('M160 118H470', 'none', 1.6) + staaf(0, 'op', 61) + staaf(1, 'in', 14) + staaf(2, 'nu', 8) + staaf(3, 'stil', 4) + T(262, 72, '61%', { m: 17, vet: 1 })) +
          deel(5, `<rect x="${x}" y="156" width="${b}" height="70" fill="${V}"/>` + reeks(5, i => vak(x + 8, 160 + i * 13, b - 16, 9, i % 2 ? S : ACHTER, 0.9))) + T(310, 200, 'attention + rekenlaag, tientallen keren', { m: 17, dik: 12 }) +
          deel(4, `<rect x="${x}" y="236" width="${b}" height="84" fill="${V}"/>` + W.map((_, i) => net(kx(i))).join('')) +
          deel(3, `<rect x="${x}" y="330" width="${b}" height="112" fill="${V}"/>` + pijl(`M${kx(2)} 396Q${kx(1)} 304 ${kx(0) + 8} 386`, kx(0) + 5, 390, 126, 1.6) + pijl(`M${kx(2)} 396Q${kx(1.5)} 340 ${kx(1) + 6} 388`, kx(1) + 4, 392, 128, 4.4) + pijl(`M${kx(1) - 6} 396Q${kx(0.5)} 356 ${kx(0) + 16} 396`, kx(0) + 12, 400, 142, 2.4, INKT) + W.map((w, i) => vak(kx(i) - 30, 396, 60, 32, i === 2 ? V : P, 1.5) + T(kx(i), 418, w, { m: 19 })).join('')) +
          deel(2, `<rect x="${x}" y="452" width="${b}" height="84" fill="${V}"/>` + W.map((w, i) => reeks(6, r => vak(kx(i) - 34, 458 + r * 12, 68, 12, P, 0.9) + `<rect x="${kx(i) - 33}" y="${459 + r * 12}" width="${12 + ((i * 23 + r * 31) % 52)}" height="10" fill="${S}"/>`) + T(kx(i) + 50, 502, i + 1, { t: 1, m: 20, vet: 1 })).join('')) +
          deel(1, `<rect x="${x}" y="546" width="${b}" height="74" fill="${V}"/>` + W.map((w, i) => vak(kx(i) - 34, 566, 68, 36, P, 1.5) + T(kx(i), 591, w, { t: 1, m: 24, dik: 0 })).join('') + [0.5, 1.5].map(i => pad(`M${kx(i)} 556v56`, 'none', 1.2, 'stroke-dasharray="4 4"')).join('')) +
          [226, 320, 442, 536, 146].map(vloer).join('');
      }
    },

    training: {
      b: 640, h: 430, kleur: { 1: 'in', 2: 'machine', 3: 'wit', 4: 'uit', 5: 'knop', 6: 'wit', 7: 'in' }, alt: 'Doorsnede van een fabriek met drie ruimtes. Links een grote silo met tekst en een pers: de voortraining. In het midden een werkbank waar het model met voorbeelden wordt bijgeschaafd. Rechts staat het model in een afgesloten vitrine, met een briefje ervoor.',
      delen: [
        ['Berg tekst', 'Boeken, artikelen en websites. Hier komt de kennis vandaan, en wat na de kennisgrens verscheen zit er niet in.', [58, 74], [36, 160], 0],
        ['Voortraining', 'Het zware werk: steeds het volgende token voorspellen en de gewichten bijstellen. Dat duurt weken tot maanden op duizenden chips.', [110, 240], [36, 236]],
        ['Basismodel', 'Kan teksten afmaken, maar is nog geen behulpzame assistent.', [120, 344], [36, 340]],
        ['Voorbeelden van goed gedrag', 'Een veel kleinere, zorgvuldig gekozen stapel: een vraag met een goed antwoord, een schadelijk verzoek met een weigering.', [276, 150], [276, 74]],
        ['Fine-tuning', 'Dezelfde gewichten, nu fijner afgesteld. Mensen beoordelen vaak welke antwoorden beter zijn.', [348, 226], [388, 132]],
        ['Vaste gewichten', 'Tijdens gebruik draait niemand meer aan de knoppen. Het model leert dus niets van jouw gesprek.', [530, 250], [596, 140]],
        ['Systeemprompt', 'Een briefje met instructies dat vóór jouw vraag komt. Zo stuurt een aanbieder bij zonder het model te veranderen.', [540, 340], [600, 356]]
      ],
      teken() {
        const boek = (x, y, b, h, d) => `<g transform="rotate(${d} ${x} ${y})">${vak(x, y, b, h, (x + y) % 3 ? P : S, 1.2)}${pad(`M${x + 4} ${y}v${h}`, 'none', 0.9)}</g>`;
        return wand(6, 28, 628, 12) + wand(6, 40, 12, 360) + wand(216, 40, 10, 270) + wand(422, 40, 10, 270) + wand(622, 40, 12, 360) + vak(6, 400, 628, 14, GROND, 1.4) + pad('M18 398H622', 'none', 1) +
          deel(1, pad('M58 46H176V122L138 158H96L58 122Z', V, 1.8) + pad('M176 46V122L138 158H124L156 118V46Z', S, 0.8) + boek(68, 60, 34, 12, 8) + boek(106, 56, 34, 13, -9) + boek(142, 62, 26, 12, 12) + boek(66, 84, 38, 13, -8) + boek(108, 80, 32, 12, 6) + boek(140, 88, 28, 12, -14) + boek(82, 108, 36, 12, 9) + boek(122, 108, 30, 12, -6) + boek(104, 132, 26, 11, 4)) +
          deel(2, vak(62, 172, 14, 128, V, 1.5) + vak(158, 172, 14, 128, V, 1.5) + vak(54, 160, 126, 16, FRAME, 1.5) + pad('M117 176V236', 'none', 9) + reeks(5, i => pad(`M111 ${184 + i * 10}l12 -5`, 'none', 1.4)) + vak(80, 236, 74, 24, S, 1.6) + tandwiel(188, 200, 18, 10, 6, V) + reeks(4, i => pad(`M${88 + i * 20} 266v12`, 'none', 1.6))) +
          deel(3, model(72, 306, 90, 92, 4, 4, V)) +
          pijl('M194 352H246', 250, 352, 0, 2.6) +
          deel(4, blad(236, 104, 62, 78, 5, V) + blad(250, 116, 62, 78, 0, V) + pad('M258 134h40M258 146h30M258 158h36', 'none', 1) + pad('M278 178l7 8l16 -20', 'none', 3)) +
          deel(5, vak(240, 330, 176, 12, V, 1.6) + pad('M256 342V398M400 342V398', 'none', 7) + model(276, 258, 84, 72, 4, 3, V) + '<g transform="rotate(38 372 236)">' + vak(330, 226, 62, 14, F, 1.4) + pad('M392 226h30l10 7l-10 7h-30Z', V, 1.4) + '</g>') +
          pijl('M424 352H450', 456, 352, 0, 2.6) +
          deel(6, vak(462, 312, 146, 86, V, 1.6) + pad('M462 324H608', 'none', 1) + model(488, 226, 80, 86, 4, 4, P, '#c3cbe6') + pad('M470 312V176H606V312', 'none', 2.2) + pad('M470 176l10 -8h134l-8 8M606 312l8 -6V168', 'none', 1.2) + pad('M480 236L506 192M480 254L516 192', 'none', 0.8) + vak(586, 300, 24, 20, F, 1.3) + pad('M591 300v-6a7 7 0 0 1 14 0v6', 'none', 2.4)) +
          deel(7, `<g transform="rotate(-4 510 356)">${blad(474, 330, 70, 56, 4, V)}</g>`) +
          T(120, 24, 'fase 1', { t: 1, m: 20 }) + T(324, 24, 'fase 2', { t: 1, m: 20 }) + T(528, 24, 'gebruik', { t: 1, m: 20 });
      }
    },

    context: {
      b: 640, h: 500, kleur: { 1: 'machine', 2: 'wit', 3: 'metaal', 4: 'metaal', 5: 'in', 6: 'uit', 7: 'metaal', 8: 'fout' }, alt: 'Een hoge bak in doorsnede met bladen papier erin. Van boven naar beneden: de systeemprompt, de eerdere berichten, opgezochte stukken uit documenten, resultaten van tools, jouw nieuwe vraag, en onderaan de ruimte voor het antwoord. De bak is het contextvenster. Wat er niet in past valt eruit.',
      delen: [
        ['Systeemprompt', 'Instructies van de maker van de app. Die gaan bij elk bericht opnieuw mee, bovenaan.', [190, 74], [70, 60]],
        ['Eerdere berichten', 'Alles wat jij en het model eerder schreven. Wordt het te veel, dan vallen hier de oudste bladen af.', [190, 158], [70, 150]],
        ['Opgezochte stukken', 'Fragmenten uit documenten. Daarover gaat hoofdstuk 14.', [190, 296], [70, 262], 0],
        ['Toolresultaten', 'Wat tools teruggaven, zoals de uitkomst van een rekenmachine. Zie hoofdstuk 15.', [190, 332], [70, 336]],
        ['Jouw nieuwe vraag', 'Het bericht dat je net stuurde. Het staat vlak voor het antwoord. Wat daar staat, mist het model minder snel dan iets in het midden.', [190, 370], [70, 400], 0],
        ['Ruimte voor het antwoord', 'Hier schrijft het model, token voor token. Ook het antwoord moet in de bak passen.', [170, 430], [70, 452], 0],
        ['Het contextvenster', 'De bak zelf: een vaste grootte, gemeten in tokens. Wat er niet in past, bestaat voor het model niet.', [482, 200], [592, 160], 0],
        ['Uit het venster', 'Deze berichten zijn het model kwijt. De app bewaart ze misschien nog, maar stuurt ze niet meer mee.', [560, 60], [592, 40]]
      ],
      knoppen: [{ l: 'Berichten in het gesprek', v: 6, min: 1, max: 12, stap: 1, lees: v => v }],
      teken([n], zet) {
        const PAST = 6, uit = Math.max(0, n - PAST), blijft = Math.min(n, PAST), rij = (y, h, t, vul) => pad(`M150 ${y}H462v${h}H150Z`, vul, 1.4) + T(306, y + h / 2 + 7, t, { m: 21 });
        zet(uit ? `${uit === 1 ? 'Het oudste bericht is' : 'De oudste ' + uit + ' berichten zijn'} uit het venster gevallen. Stond daar iets belangrijks in, dan weet het model het niet meer.` : 'Alles past nog. Voeg berichten toe tot er iets uitvalt.');
        return deel(7, pad('M128 34V464H484V34H470V450H142V34Z', FRAME, 1.6) + `<rect x="142" y="34" width="328" height="416" fill="${V}"/>` + reeks(20, i => pad(`M470 ${48 + i * 20}h${i % 5 ? -7 : -13}`, 'none', 1)) + pad('M484 34l20 -12V450l-20 14Z', S, 1.4)) +
          deel(1, rij(54, 38, 'systeemprompt', V)) +
          deel(2, `<rect x="150" y="100" width="312" height="168" fill="${V}"/>` + reeks(blijft, i => { const y = 100 + i * 28, wie = (uit + i) % 2; return pad(`M${wie ? 176 : 150} ${y}H${wie ? 462 : 436}v24H${wie ? 176 : 150}Z`, wie ? S : P, 1.2) + T(306, y + 18, `bericht ${uit + i + 1}`, { m: 19 }); })) +
          deel(3, rij(276, 30, 'opgezochte stukken', V)) + deel(4, rij(312, 30, 'toolresultaten', V)) + deel(5, rij(348, 36, 'jouw nieuwe vraag', V)) +
          deel(6, pad('M150 392H462V444H150Z', V, 1.4, 'stroke-dasharray="6 5"') + T(306, 424, 'ruimte voor het antwoord', { m: 21 })) +
          pad('M150 464v22M462 464v22M20 488H626', 'none', 3) +
          deel(8, reeks(uit, i => `<g transform="rotate(${[14, -18, 8, -10, 20, -6][i]} ${540 + (i % 2) * 14} ${470 - i * 24})">${vak(512, 462 - i * 26, 84, 22, V, 1.3)}${T(554, 478 - i * 26, 'bericht ' + (i + 1), { m: 14, dik: 0 })}</g>`) + (uit ? '' : '<rect x="520" y="60" width="1" height="1" fill="none"/>')) +
          (uit ? pijl('M400 40Q500 -14 556 54', 558, 60, 66, 2.4) : '');
      }
    },

    rag: {
      b: 640, h: 560, kleur: { 1: 'in', 2: 'metaal', 3: 'metaal', 4: 'machine', 5: 'in', 6: 'metaal', 7: 'wit', 8: 'wit', 9: 'uit' }, alt: 'Doorsnede van een archiefgebouw. Boven gebeurt het werk vooraf: documenten worden in fragmenten geknipt, elk fragment krijgt een embedding en gaat in een kaartenbak, de database. Beneden gebeurt het werk bij elke vraag: de vraag krijgt ook een embedding, een zoekarm haalt de best passende fragmenten, die gaan met de vraag in de prompt, en het model schrijft een antwoord met bron.',
      delen: [
        ['Documenten', 'Handboeken, mails en verslagen die het model nooit heeft gezien.', [70, 120], [36, 44]],
        ['Knippen', 'Elk document gaat in fragmenten. Dat gebeurt één keer, vooraf.', [236, 98], [214, 44]],
        ['Embeddings', 'Een apart model geeft elk fragment een lijst getallen: zijn plek op de betekeniskaart.', [336, 108], [342, 44]],
        ['Database', 'De kaartenbak met alle getallen en de bijbehorende tekst.', [530, 120], [600, 44]],
        ['Jouw vraag', '«Hoeveel vrije dagen heb ik?» Ook de vraag krijgt een embedding.', [42, 340], [36, 304]],
        ['Zoeken', 'De arm pakt de fragmenten die op de kaart het dichtst bij de vraag liggen. Zo vindt «vrije dagen» ook een stuk over vakantie.', [523, 288], [600, 296]],
        ['Prompt', 'De gevonden fragmenten en jouw vraag samen. Meer krijgt het model niet te lezen.', [300, 380], [296, 318]],
        ['Model', 'Schrijft een antwoord op basis van wat er in de prompt staat. Aan de gewichten verandert niets.', [424, 412], [404, 330], 0],
        ['Antwoord met bron', 'Omdat het fragment aanwijsbaar is, kun je nakijken waar het antwoord vandaan komt.', [570, 440], [600, 372], 0]
      ],
      teken() {
        return pad('M4 24H636V534H4Z', P, 0.1) + wand(4, 14, 632, 12) + wand(4, 26, 12, 504) + wand(624, 26, 12, 504) + wand(16, 238, 470, 14) + wand(560, 238, 64, 14) + vak(4, 530, 632, 16, GROND, 1.4) +
          T(24, 226, 'vooraf, één keer', { t: 1, m: 20, a: 'start' }) + T(24, 278, 'bij elke vraag', { t: 1, m: 20, a: 'start' }) +
          deel(1, vak(30, 70, 104, 130, V, 1.7) + [112, 156].map(y => vak(30, y, 104, 6, S, 1.1)).join('') + [74, 118, 162].map((y, r) => reeks(7, i => { const h = 28 + ((i * 7 + r * 5) % 10); return vak(35 + i * 13.4, y + 38 - h, 12, h, (i + r) % 3 ? P : S, 1.1); })).join('')) +
          pijl('M138 140H158', 164, 140, 0, 2.2, INKT) +
          deel(2, vak(170, 172, 92, 12, V, 1.5) + pad('M182 184v42M250 184v42', 'none', 5) + blad(178, 136, 44, 34, 3, P) + blad(232, 140, 26, 16, 1, P) + blad(232, 158, 26, 13, 1, P) + pad('M224 176L236 94l12 4L230 176Z', V, 1.5) + pad('M230 176L248 98l-6 -2Z', S, 0.8) + rond(228, 176, 5, P, 1.4)) +
          pijl('M268 140H290', 296, 140, 0, 2.2, INKT) +
          deel(3, doos(302, 106, 78, 76, 18, V) + T(341, 128, '0,2', { m: 17, t: 1, dik: 0 }) + T(341, 149, '0,9', { m: 17, t: 1, dik: 0 }) + T(341, 170, '0,4', { m: 17, t: 1, dik: 0 }) + pad('M314 182v44M368 182v44', 'none', 5)) +
          pijl('M400 140H424', 430, 140, 0, 2.2, INKT) +
          deel(4, doos(438, 78, 146, 122, 30, V) + reeks(4, r => reeks(4, k => vak(445 + k * 34.4, 84 + r * 28.6, 30, 24, [6, 9, 14].includes(r * 4 + k) ? F : P, 1.1) + ([6, 9, 14].includes(r * 4 + k) ? '' : rond(460 + k * 34.4, 98 + r * 28.6, 2.6, INKT, 0.8))))) +
          deel(6, pad('M523 204V320', 'none', 9) + `<path d="M523 204V320" stroke="${P}" stroke-width="5"/>` + reeks(6, i => pad(`M518 ${214 + i * 17}h10`, 'none', 1.2)) + rond(523, 324, 11, V, 1.8) + pad('M523 324L396 366', 'none', 7) + `<path d="M523 324L396 366" stroke="${P}" stroke-width="3.6"/>` + rond(394, 367, 8, V, 1.6) + pad('M388 372l-12 6l4 14M396 375l4 10l-10 8', 'none', 3)) +
          deel(5, blad(34, 336, 78, 92, 0, V) + T(73, 366, 'hoeveel', { m: 16, dik: 0 }) + T(73, 386, 'vrije', { m: 16, dik: 0 }) + T(73, 406, 'dagen?', { m: 16, dik: 0 }) + vak(26, 428, 96, 10, S, 1.3) + pad('M40 438V528M108 438V528', 'none', 5)) +
          pijl('M118 384H196', 204, 384, 0, 2.4) +
          deel(7, vak(196, 462, 170, 12, V, 1.6) + pad('M212 474V528M350 474V528', 'none', 7) + blad(214, 372, 58, 88, 0, V) + pad('M222 390h40M222 402h30M222 414h38', 'none', 1.1) + blad(284, 380, 34, 26, 2, F) + blad(322, 384, 34, 26, 2, F) + blad(300, 416, 40, 28, 2, F)) +
          pijl('M368 440H392', 398, 440, 0, 2.4) +
          deel(8, model(404, 408, 88, 118, 4, 5, V)) + pijl('M516 450H534', 540, 450, 0, 2.4) +
          deel(9, blad(544, 402, 70, 104, 0, V) + pad('M552 420h52M552 432h44M552 444h50M552 456h30', 'none', 1.1) + vak(552, 472, 54, 24, V, 1.2) + T(579, 489, 'bron', { m: 15 }));
      }
    },

    agents: {
      b: 640, h: 470, kleur: { 1: 'wit', 2: 'in', 3: 'machine', 4: 'metaal', 5: 'fout', 6: 'uit' }, alt: 'Doorsnede van een werkplaats met een muur in het midden. Links zit het model in een kamer zonder gereedschap en schrijft een briefje. Door een luik gaat het briefje naar rechts, waar de software het gereedschap bedient: rekenmachine, zoekfunctie, agenda en mail. Onderlangs komt het resultaat terug.',
      delen: [
        ['Het model', 'Kan alleen lezen en schrijven. Het heeft geen handen en kan zelf niets uitvoeren.', [62, 132], [48, 72]],
        ['Briefje: het toolverzoek', 'Het model schrijft op welk gereedschap het wil gebruiken en waarmee, in een afgesproken vorm.', [222, 144], [226, 84]],
        ['Luik: de software', 'Herkent het briefje en voert het echt uit. Zonder deze software gebeurt er niets.', [320, 140], [320, 66]],
        ['Gereedschap', 'De tools: een rekenmachine, een zoekfunctie, een agenda. Het model weet uit de prompt welke er hangen.', [586, 96], [600, 62]],
        ['Slot: eerst vragen', 'Mailen of betalen kun je niet terugdraaien. Een goed systeem vraagt daarvoor eerst jouw toestemming.', [572, 262], [604, 200], 0],
        ['Resultaat terug', 'De uitkomst komt in de context. Het model leest hem en bepaalt de volgende stap. Zo loopt de lus door tot de taak af is.', [406, 398], [480, 406]]
      ],
      teken() {
        return wand(8, 24, 624, 12) + wand(8, 36, 12, 402) + wand(620, 36, 12, 402) + vak(8, 438, 624, 14, GROND, 1.4) + vak(332, 36, 288, 336, ACHTER, 1) + wand(308, 36, 24, 108) + wand(308, 210, 24, 162) + pad('M20 372H308M332 372H620', 'none', 2) + vak(20, 364, 288, 8, S, 1) + vak(332, 364, 288, 8, S, 1) +
          deel(1, vak(40, 288, 206, 12, V, 1.6) + pad('M58 300V364M230 300V364', 'none', 7) + model(50, 130, 116, 158, 5, 6, V)) +
          deel(2, `<g transform="rotate(-3 236 176)">${vak(190, 142, 112, 66, V, 1.6)}${T(246, 169, 'rekenmachine:', { m: 16, dik: 0 })}${T(246, 194, '1.249 × 37', { m: 20, t: 1, vet: 1, dik: 0 })}</g>`) +
          deel(3, vak(302, 136, 36, 10, V, 1.5) + vak(302, 208, 36, 10, V, 1.5) + pad('M308 146h24v62h-24Z', V, 1.2) + pad('M338 146l18 10v64l-18 -10Z', S, 1.3)) + pijl('M304 178H350', 372, 178, 0, 2.8) +
          deel(4, pad('M352 96H608', 'none', 4) + [410, 500, 576].map(x => pad(`M${x} 96v14`, 'none', 2)).join('') +
            doos(378, 118, 64, 90, 14, V) + vak(386, 126, 48, 20, S, 1.2) + T(410, 142, '46.213', { m: 14, dik: 3 }) + reeks(4, r => reeks(3, k => vak(387 + k * 16.4, 152 + r * 13.4, 13, 10, P, 1))) +
            rond(500, 132, 22, V, 3) + pad('M488 128q4 -10 14 -10', 'none', 1.4) + pad('M516 149l24 28', 'none', 7) +
            vak(552, 112, 50, 56, V, 1.6) + vak(552, 112, 50, 14, S, 1.2) + reeks(3, r => reeks(4, k => vak(557 + k * 10.4, 131 + r * 11.6, 8, 8, r === 1 && k === 2 ? F : P, 0.8)))) +
          deel(5, vak(478, 220, 124, 116, V, 1.8) + pad('M602 220l10 -8v116l-10 8Z', S, 1.2) + brief(496, 240, 58, 38) + vak(540, 270, 40, 36, F, 1.6) + pad('M548 270v-9a12 12 0 0 1 24 0v9', 'none', 3.6) + rond(560, 285, 4, INKT, 1) + pad('M560 288v9', 'none', 2.4) + T(516, 326, 'mail', { m: 17 })) +
          pad('M352 336H456V348H352Z', P, 1.5) + pad('M362 348v16M446 348v16', 'none', 4) + tandwiel(404, 306, 26, 14, 8, P) +
          deel(6, pad('M410 372V424H104V372H128V400H386V372Z', V, 1.6) + T(262, 418, '46.213', { m: 21, t: 1, vet: 1, k: KOBALT, dik: 0 })) + pijl('M398 372V412H330', 324, 412, 180, 2.2) + pijl('M200 412H116V388', 116, 380, -90, 2.2);
      }
    }
  };

  /* ---- een plaat neerzetten: tekening, cijferlijst, knoppen en «wijs zelf aan» ---- */
  let teller = 0;
  function zetNeer(fig) {
    const D = PLATEN[fig.dataset.plaat], stand = (D.knoppen || []).map(k => k.v), id = 'plaat-' + (++teller);
    let gekozen = 1, vraag = null, goed = 0, rijtje = [];
    fig.classList.add('plaat', 'opengewerkt');
    fig.innerHTML = `<svg viewBox="0 0 ${D.b} ${D.h}" role="img" aria-label="${D.alt}"></svg><figcaption>` +
      (D.knoppen || []).map((k, i) => `<div class="plaat-draai"><label for="${id}-${i}">${k.l}<output for="${id}-${i}"></output></label><input type="range" id="${id}-${i}" min="${k.min}" max="${k.max}" step="${k.stap}" value="${k.v}"></div>`).join('') + '<p class="plaat-stand" hidden></p>' +
      `<div class="cijferlijst" role="group" aria-label="Kies een onderdeel">${D.delen.map((d, i) => `<button type="button"><b>${i + 1}</b>${d[0]}</button>`).join('')}</div><p class="plaat-tekst" aria-live="polite"></p><div class="plaat-voet"><span class="bij">Klik op een cijfer of een onderdeel.</span><button type="button" class="plaat-vraag">Overhoor mij</button></div></figcaption>`;
    const svg = fig.querySelector('svg'), tekst = fig.querySelector('.plaat-tekst'), uitkomst = fig.querySelector('.plaat-stand'), lijst = [...fig.querySelectorAll('.cijferlijst button')], toets = fig.querySelector('.plaat-vraag');
    const zet = s => { uitkomst.hidden = false; uitkomst.textContent = s; };
    function teken() {
      const breed = svg.clientWidth; if (!breed) return;
      kleuren = D.kleur; const maat = Math.max(17, 14.5 * D.b / breed);
      svg.innerHTML = D.teken(stand, zet) + labels(maat, breed);
      svg.querySelectorAll('.deel').forEach(g => g.classList.toggle('aan', +g.dataset.deel === gekozen));
      lijst.forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === gekozen));
      fig.querySelectorAll('output').forEach((o, i) => { o.textContent = D.knoppen[i].lees(stand[i]); });
    }
    /* De naam staat bij het cijfer als er plek is: eerst rechts, dan links. Een naam mag geen ander label en geen ander
       aangewezen onderdeel bedekken. Op een telefoon en tijdens het overhoren staan er alleen cijfers. */
    function labels(maat, breed) {
      const r = maat * 0.92, bezet = D.delen.flatMap(d => [[d[3][0] - r, d[3][1] - r, d[3][0] + r, d[3][1] + r], [d[2][0] - 6, d[2][1] - 6, d[2][0] + 6, d[2][1] + 6]]);
      return D.delen.map((d, i) => {
        const [x, y] = d[3]; let naam = '', links = false;
        if (breed >= 560 && vraag == null && d[4] !== 0) {
          const b = wijd(d[0], 600) * maat + maat * 0.95, vrij = (x0, x1) => x0 > 2 && x1 < D.b - 2 && !bezet.some((v, k) => k !== 2 * i && x0 < v[2] && x1 > v[0] && y - r < v[3] && y + r > v[1]);
          const rechts = [x - r, x + r + b], naast = [x - r - b, x + r], plek = (d[4] ? [naast, rechts] : [rechts, naast]).find(p => vrij(...p));
          if (plek) { naam = d[0]; links = plek === naast; bezet.push([plek[0], y - r, plek[1], y + r]); }
        }
        return bordje({ x, y, n: i + 1, naam, naar: d[2], maat, aan: i + 1 === gekozen, links });
      }).join('');
    }
    const schrijf = (vet, rest) => { const b = document.createElement('b'); b.textContent = vet; tekst.replaceChildren(b, ' ' + rest); };
    function kies(n) {
      if (vraag == null) { gekozen = n; schrijf(`${n}. ${D.delen[n - 1][0]}.`, D.delen[n - 1][1]); teken(); return; }
      gekozen = n;
      if (n === vraag) {
        goed++; const klaar = D.delen[n - 1]; vraag = rijtje.pop() || null;
        if (vraag) schrijf(`Goed, dat is ${n}.`, `${klaar[1]} Wijs nu aan: ${D.delen[vraag - 1][0].toLowerCase()}.`);
        else { stop(); schrijf('Alles gevonden.', `Je hebt alle ${goed} onderdelen aangewezen.`); }
      } else schrijf('Nog niet.', `Dit is ${D.delen[n - 1][0].toLowerCase()}. ${D.delen[n - 1][1]} Zoek verder naar: ${D.delen[vraag - 1][0].toLowerCase()}.`);
      teken();
    }
    function stop() { vraag = null; fig.classList.remove('vraagt'); toets.textContent = 'Overhoor mij'; }
    toets.addEventListener('click', () => {
      if (vraag != null) { stop(); kies(gekozen || 1); return; }
      rijtje = D.delen.map((_, i) => i + 1); for (let i = rijtje.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rijtje[i], rijtje[j]] = [rijtje[j], rijtje[i]]; }
      goed = 0; vraag = rijtje.pop(); gekozen = 0; fig.classList.add('vraagt'); toets.textContent = 'Stop met overhoren';
      schrijf('Wijs aan in de tekening:', D.delen[vraag - 1][0].toLowerCase() + '.'); teken();
    });
    lijst.forEach((k, i) => k.addEventListener('click', () => kies(i + 1)));
    // cijfers zijn in de tekening ook met de tab-toets te bereiken tijdens het overhoren: de lijst is dan weg
    svg.addEventListener('click', e => { const g = e.target.closest('[data-cijfer], [data-deel]'); if (g) kies(+(g.dataset.cijfer || g.dataset.deel)); });
    fig.querySelectorAll('input').forEach((s, i) => s.addEventListener('input', () => { stand[i] = +s.value; teken(); }));
    kies(1);
    // verborgen hoofdstukken hebben nog geen breedte: teken zodra de plaat in beeld komt
    window.addEventListener('resize', teken); // ook als de letter later binnen is, zie helder.js
    let was = 0; new ResizeObserver(() => { const b = svg.clientWidth; if (b && b !== was) { was = b; teken(); } }).observe(svg);
  }
  document.querySelectorAll('[data-plaat]').forEach(zetNeer);
})();
