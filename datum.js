/* Zet boven de titel van elk hoofdstuk wanneer het gemaakt en gewijzigd is. De datums staan in datums.json, dat GitHub zelf bijwerkt. */
(function () {
  'use strict';
  const dag = d => `<time datetime="${d}">${new Date(d + 'T12:00:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '')}</time>`;
  const regels = [...document.querySelectorAll('.view')].flatMap(v => {
    const h = v.querySelector('h1'); if (!h) return [];
    // in de regel met het hoofdstuknummer, en anders vlak boven de titel
    const regel = v.querySelector('.kicker'), p = document.createElement(regel ? 'span' : 'p');
    p.style.cssText = regel ? 'display: block; margin-top: 2px' : 'min-height: 1.5rem; margin: 0 0 8px; font-size: .9375rem; line-height: 1.5';
    if (regel) regel.append(p); else h.before(p);
    return [[v.getAttribute('data-view'), p]];
  });
  fetch(new URL('datums.json', document.currentScript.src), { cache: 'no-cache' }).then(r => r.json()).then(alle => regels.forEach(([naam, p]) => {
    const d = alle['#' + naam]; if (!d) return p.remove();
    p.innerHTML = 'Gemaakt ' + dag(d[0]) + (d[1] !== d[0] ? ', gewijzigd ' + dag(d[1]) : '');
  })).catch(() => regels.forEach(([, p]) => p.remove()));
})();
