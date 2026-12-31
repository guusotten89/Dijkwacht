/* Dijkwacht webapp: bewaart het spel op het toestel, zodat het snel start en ook zonder internet werkt. LIJST wordt door bouw.js ingevuld (pad: vingerafdruk). */
const LIJST = /*LIJST*/{};
const KERN = /*KERN*/[];
const DOOS = 'dijkwacht', basis = new URL('./', self.location).href, sleutel = p => basis + p + '?v=' + LIJST[p];
async function haal(p) { const d = await caches.open(DOOS), k = sleutel(p), al = await d.match(k); if (al) return al; const r = await fetch(basis + p, { cache: 'no-cache' }); if (r.ok) await d.put(k, r.clone()); return r; }
self.addEventListener('install', e => { e.waitUntil(Promise.all(KERN.map(haal)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil((async () => { const d = await caches.open(DOOS), goed = new Set(Object.keys(LIJST).map(sleutel)); for (const r of await d.keys()) if (r.url.startsWith(basis) && !goed.has(r.url)) await d.delete(r); await self.clients.claim(); })()); });
self.addEventListener('fetch', e => {
  const u = e.request.url.split('#')[0].split('?')[0]; if (e.request.method !== 'GET') return;
  if (u.startsWith(basis)) { const p = u.slice(basis.length) || 'index.html'; if (LIJST[p]) e.respondWith(haal(p).catch(() => fetch(e.request))); return; }
  if (/fonts\.(googleapis|gstatic)\.com/.test(u)) e.respondWith(caches.open(DOOS + '-letters').then(async d => (await d.match(e.request)) || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') d.put(e.request, r.clone()); return r; })));
});
self.addEventListener('message', e => {      // alles binnenhalen voor onderweg, met voortgang
  if (e.data !== 'alles') return; const bron = e.source;
  e.waitUntil((async () => { const l = Object.keys(LIJST); let n = 0, mis = 0; const werk = async () => { while (l.length) { const p = l.pop(); try { await haal(p); } catch (x) { mis++; } n++; bron.postMessage({ klaar: n, totaal: Object.keys(LIJST).length, mis }); } }; await Promise.all([werk(), werk(), werk(), werk()]); })());
});
