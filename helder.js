/* Hulpjes voor de heldere stijl. Hoe je ze gebruikt staat in README.md in deze map. */
(function () {
  'use strict';
  const f1 = n => Number(n.toFixed(1));
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  // breedte van een tekst bij lettergrootte 1, in de letter van de pagina
  const meter = document.createElement('canvas').getContext('2d');
  const wijd = (tekst, vet = 400) => { meter.font = `${vet} 16px ${getComputedStyle(document.body).fontFamily}`; return meter.measureText(tekst).width / 16; };

  /* Een label in de tekening: cijfer, naam en zo nodig een getal, met een lijntje naar het onderdeel.
     Het rondje staat op (x, y). links: de tekst komt links van het rondje. Laat naam weg op een telefoon. */
  function bordje({ x, y, n, naam = '', tekst = '', naar, maat, aan, links }) {
    const r = maat * 0.92, b = (naam ? wijd(naam, 600) * maat : 0) + (tekst ? wijd(tekst, 700) * maat : 0) + (naam && tekst ? maat * 0.45 : 0);
    const l = links ? x - r - b - maat * 0.95 : x - r, tx = links ? x - r - maat * 0.35 : x + r + maat * 0.35, stijl = `dy=".35em" style="font-size:${f1(maat)}px"`;
    return `<g class="bordje${aan ? ' aan' : ''}" data-cijfer="${n}">` +
      (naar ? `<path class="lijntje" d="M${f1(x)} ${f1(y)}L${naar.map(f1).join(' ')}"/><circle class="stip" cx="${f1(naar[0])}" cy="${f1(naar[1])}" r="4.5"/>` : '') +
      (b ? `<rect class="strook" x="${f1(l)}" y="${f1(y - r)}" width="${f1(2 * r + b + maat * 0.95)}" height="${f1(2 * r)}" rx="${f1(r)}"/>` +
        `<text x="${f1(tx)}" y="${f1(y)}" ${links ? 'text-anchor="end" ' : ''}${stijl}>${naam}${tekst ? `<tspan class="waarde"${naam ? ` dx="${f1(maat * 0.45)}"` : ''}>${tekst}</tspan>` : ''}</text>` : '') +
      `<circle class="knop" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/><text class="nr" x="${f1(x)}" y="${f1(y)}" text-anchor="middle" ${stijl}>${n}</text></g>`;
  }

  // Is de letter pas na de eerste tekening binnen, dan past het strookje nog niet: vraag de pagina opnieuw te tekenen.
  document.fonts?.ready.then(() => window.dispatchEvent(new Event('resize')));

  window.Helder = { bordje, wijd, reeks, f1 };
})();
