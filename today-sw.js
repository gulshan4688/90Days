// Lets today.html open without internet. It is registered for today.html only, so it never affects index.html.
const CACHE = 'today-v1';
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.3/dist/umd/supabase.js';
const FILES = ['today.html', 'today-manifest.json', 'today-192.png', 'today-512.png'].map(f => new URL(f, self.location).href);

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([...FILES, LIB])));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith('today-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url.split(/[?#]/)[0];
  if (url === LIB) {            // fixed version, so the saved copy is always right
    e.respondWith(caches.match(LIB).then(r => r || fetch(e.request)));
  } else if (FILES.includes(url)) {   // newest from the internet, saved copy if offline
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(url, copy))); }
      return r;
    }).catch(() => caches.match(url)));
  }
});
