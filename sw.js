const C='benteng-v21';
const CDN=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
const FILES=['./','index.html','ui.css','themes.js','chess.js','math.js','pola.js','tower3d.js','three-ui.js','english.js','analysis.js','games.js','ui.js','extra.js','extra2.js','extra3.js','soal.js','suara.js','app.js','app.css','mobile.css','puzzles.js','stockfish.js','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES).then(()=>Promise.allSettled(CDN.map(u=>c.add(u))))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
/* jaringan dulu supaya pembaruan langsung terpakai, cache saat offline */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:e.request.mode==='navigate'})))});
