// Haelt die App auf dem Geraet, damit sie auch ohne Internet startet. Neue Fassungen kommen im Hintergrund und gelten ab dem naechsten Start.
const C = 'eisenbahn';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.add(new Request('./', { cache: 'no-cache' })))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
async function auffrischen(alt) { const r = await fetch('./', { cache: 'no-cache' }); if (!r.ok) return; const t = r.headers.get('etag'); if (alt && t && t === alt.headers.get('etag')) { r.body?.cancel(); return; } await (await caches.open(C)).put('./', r); }
self.addEventListener('fetch', (e) => { if (e.request.mode !== 'navigate' || new URL(e.request.url).pathname.replace(/index\.html$/, '') !== new URL('./', self.location).pathname) return; e.respondWith((async () => { const c = await caches.open(C), alt = await c.match('./'); if (!alt) return fetch(e.request); e.waitUntil(auffrischen(alt.clone()).catch(() => { })); return alt; })()); });
