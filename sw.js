const C = 'benteng-v33';
const FILES = [
  './',
  'index.html',
  'ui.css',
  'themes.js',
  'chess.js',
  'math.js',
  'pola.js',
  'tower3d.js',
  'three-ui.js',
  'english.js',
  'analysis.js',
  'openings.js',
  'review.js',
  'games.js',
  'ui.js',
  'extra.js',
  'progres.js',
  'extra2.js',
  'extra3.js',
  'soal.js',
  'soal2.js',
  'soal3.js',
  'latihan.js',
  'belajar.js',
  'suara.js',
  'app.js',
  'app.css',
  'mobile.css',
  'puzzles.js',
  'stockfish.js',
  'manifest.webmanifest',
  'icon.svg',
  'a_2D.png',
  'a_3D.png',
  'fonts.css',
  'vendor/three.min.js',
  'vendor/fonts/sora-latin-700-normal.woff2',
  'vendor/fonts/sora-latin-800-normal.woff2',
  'vendor/fonts/bricolage-grotesque-latin-600-normal.woff2',
  'vendor/fonts/bricolage-grotesque-latin-800-normal.woff2',
  'vendor/fonts/figtree-latin-400-normal.woff2',
  'vendor/fonts/figtree-latin-600-normal.woff2',
  'vendor/fonts/figtree-latin-700-normal.woff2',
];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(C)
      .then((c) => c.addAll(FILES))
      .then(() => skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x))))
      .then(() => clients.claim()),
  ),
);
/* jaringan dulu supaya pembaruan langsung terpakai, cache saat offline */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok || r.type === 'opaque') {
          const x = r.clone();
          caches.open(C).then((c) => c.put(e.request, x));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' })),
  );
});
