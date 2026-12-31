/* Offline gebruik: eerst het netwerk proberen (zodat je altijd de nieuwste versie krijgt),
   en alleen als dat niet lukt de bewaarde kopie gebruiken. */
const CACHE = 'ai-vanaf-de-basis-v16';
const BESTANDEN = ['./', 'index.html', 'plaat.css', 'helder.css', 'style.css', 'eindtoets.css', 'helder.js', 'platen.js', 'core.js', 'quiz.js', 'datum.js', 'datums.json', 'eindtoets.js', 'toneel.js', 'scenes.js', 'meester.js', 'viz-fundament.js', 'viz-taal.js', 'viz-bouwen.js', 'proeven.js', 'verdieping.js',
  'favicon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BESTANDEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(namen => Promise.all(namen.filter(n => n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const eigen = url.origin === self.location.origin;
  const letters = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!eigen && !letters) return;
  e.respondWith(
    fetch(req).then(antwoord => {
      if (antwoord && (antwoord.ok || antwoord.type === 'opaque')) {
        const kopie = antwoord.clone();
        caches.open(CACHE).then(c => c.put(req, kopie));
      }
      return antwoord;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});
