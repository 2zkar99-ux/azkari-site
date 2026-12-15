const V = 'azkari-v12';
const HOSTS = ['cdn.jsdelivr.net', 'api.alquran.cloud', 'www.hisnmuslim.com', 'cdn.islamic.network'];
self.addEventListener('install', (e) => e.waitUntil(
  caches.open(V).then((c) => c.addAll(['/', '/manifest.json', '/icon-192.png', '/icon-512.png', '/icon.svg'])).then(() => self.skipWaiting())
));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const same = u.origin === location.origin;
  if ((!same && !HOSTS.includes(u.hostname)) || (same && u.pathname === '/adhan.mp3')) return;
  const save = (res) => { if (res.status === 200) { const c = res.clone(); caches.open(V).then((x) => x.put(r, c)); } return res; };
  // خطوط وصفحات المصحف (نسخة مثبّتة) وملفات البناء: من الكاش أولاً
  const cacheFirst = !same || u.pathname.startsWith('/assets/') || u.pathname.startsWith('/img/');
  e.respondWith(cacheFirst
    ? caches.match(r).then((hit) => hit || fetch(r).then(save))
    : fetch(r).then(save).catch(() => caches.match(r).then((hit) => hit || caches.match('/')))
  );
});
