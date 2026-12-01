/* Kora-Kora: simpan game di HP supaya bisa dibuka tanpa internet. Server (/api) selalu lewat jaringan. */
const SIMPAN = 'korakora-v1';
const BERKAS = ['/', '/index.html', '/manifest.webmanifest', '/ikon-192.png', '/ikon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SIMPAN).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== SIMPAN).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  /* jaringan dulu supaya versi terbaru terpakai; kalau offline, pakai simpanan */
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const salin = r.clone(); caches.open(SIMPAN).then(c => c.put(e.request, salin)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('/index.html'))));
});
