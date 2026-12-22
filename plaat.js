/* De tekenstijl: fijne lijnen, arcering en genummerde labels, zoals in een oude encyclopedie.
   Staat los van het onderwerp. De kleuren komen uit plaat.css: papier, inkt en één accent.
   Laad dit bestand vóór het script dat tekent. */
(function () {
  'use strict';
  const tegel = (id, b, h, lijnen, draai = 0, grond = 'var(--papier)') =>
    `<pattern id="${id}" width="${b}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="rotate(${draai})"><rect width="${b}" height="${h}" fill="${grond}"/>${lijnen}</pattern>`;
  const streep = (h, dik, kleur = 'var(--inkt)') => `<path d="M0 ${h / 2}H20" stroke="${kleur}" stroke-width="${dik}"/>`;

  // Van licht naar donker: hoe dichter de lijnen, hoe dieper de schaduw.
  const arcering =
    tegel('ets-licht', 20, 6.5, streep(6.5, 0.7), -45) +
    tegel('ets-half', 20, 4.2, streep(4.2, 1), -45) +
    tegel('ets-diep', 4, 4, '<path d="M0 2H4M2 0V4" stroke="var(--inkt)" stroke-width="1.25"/>', -45) +
    tegel('ets-vlak', 20, 5, streep(5, 0.7)) +
    tegel('ets-accent', 20, 4, streep(4, 2.1, 'var(--accent)'), -45) +
    tegel('ets-accent-diep', 20, 4, streep(4, 3.2, 'var(--accent)'), 45) +
    tegel('ets-steen', 16, 12, '<path d="M0 .5H16M0 6.5H16M4 .5V6.5M12 6.5V12" stroke="var(--inkt)" stroke-width="1"/>') +
    tegel('ets-aarde', 34, 22, '<path d="M2 5l6-2M14 9l7-1M25 4l5 2M6 15l5 1M19 18l7-2M30 14l3-1" stroke="var(--inkt)" stroke-width="1.1" stroke-linecap="round"/><circle cx="12" cy="3" r=".8" fill="var(--inkt)"/><circle cx="28" cy="19" r=".8" fill="var(--inkt)"/>') +
    tegel('ets-zand', 18, 14, '<circle cx="3" cy="3" r=".9" fill="var(--inkt)"/><circle cx="11" cy="6" r=".7" fill="var(--inkt)"/><circle cx="6" cy="11" r=".8" fill="var(--inkt)"/><circle cx="15" cy="12" r=".7" fill="var(--inkt)"/>');
  const doek = document.createElement('div');
  doek.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${arcering}</defs></svg>`;
  document.body.prepend(doek.firstChild);

  const pad = (d, vul = 'none', dik = 1.4, extra = '') => `<path d="${d}" fill="${vul}" stroke="var(--inkt)" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const vak = (x, y, b, h, vul = 'var(--papier)', dik = 1.4, rond = 0) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${rond}" fill="${vul}" stroke="var(--inkt)" stroke-width="${dik}"/>`;
  const rond = (x, y, r, vul = 'var(--papier)', dik = 1.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vul}" stroke="var(--inkt)" stroke-width="${dik}"/>`;
  /* Een doos schuin van voren: licht van linksboven, dus de rechterkant ligt in de schaduw. */
  const doos = (x, y, b, h, d, vul = 'var(--papier)') =>
    pad(`M${x} ${y}l${d * 0.7} ${-d * 0.45}h${b}l${-d * 0.7} ${d * 0.45}Z`, 'var(--papier)') +
    pad(`M${x + b} ${y}l${d * 0.7} ${-d * 0.45}v${h}l${-d * 0.7} ${d * 0.45}Z`, 'url(#ets-half)') + vak(x, y, b, h, vul);

  /* Een genummerd label, zo nodig met een getal erachter en een lijntje naar het onderdeel. */
  function label({ x, y, n, tekst = '', naar, maat, aan, links }) {
    const r = maat * 0.82, b = tekst ? tekst.length * maat * 0.53 + maat * 0.9 : 0, rx = links ? x - b : x;
    return `<g class="cijfer${aan ? ' aan' : ''}" data-cijfer="${n}">` +
      (naar ? `<path class="wijzer" d="M${x} ${y}L${naar[0]} ${naar[1]}"/><circle class="wijzer-punt" cx="${naar[0]}" cy="${naar[1]}" r="3.2"/>` : '') +
      (tekst ? `<rect class="strook" x="${rx}" y="${y - r}" width="${b + (links ? 0 : r * 0.4)}" height="${2 * r}" rx="${r}"/><text class="waarde" x="${links ? x - r - maat * 0.3 : x + r + maat * 0.3}" y="${y}" dy=".34em" text-anchor="${links ? 'end' : 'start'}" style="font-size:${maat}px">${tekst}</text>` : '') +
      `<circle class="rondje" cx="${x}" cy="${y}" r="${r}"/><text class="nr" x="${x}" y="${y}" dy=".35em" text-anchor="middle" style="font-size:${maat * 1.08}px">${n}</text></g>`;
  }

  /* Vast toeval: elke keer dezelfde tekening. */
  const dobbel = zaad => () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
  const donker = () => getComputedStyle(document.documentElement).getPropertyValue('--nacht').trim() === '1';

  window.Plaat = { pad, vak, rond, doos, label, dobbel, donker };
})();
