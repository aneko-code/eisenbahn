// Startet auch ohne Internet. Neue Fassungen gelten sofort, wenn Netz da ist. Einmal geladene Rennen bleiben auf dem Geraet.
const C = 'apex-2', heim = new URL('./', self.location).href;
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.add(new Request('./', { cache: 'no-cache' })))); });
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('apex-') && k !== C) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(heim)) return;
  if (e.request.mode === 'navigate') e.respondWith((async () => { const c = await caches.open(C), alt = await c.match(heim); try { const r = await Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, x) => alt && setTimeout(() => x(new Error('langsam')), 6000))]); if (r.ok) await c.put(heim, r.clone()); return r; } catch (f) { if (alt) return alt; throw f; } })());
  else if (u.pathname.includes('/daten/')) e.respondWith((async () => { const c = await caches.open(C), a = await c.match(e.request); const netz = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }); if (a) { netz.catch(() => { }); return a; } return netz; })());
});
