const V = 'azkari-v14';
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
  // لا نخزّن روابط الدخول/الاستعادة الحاملة لرموز في الكاش أبداً
  if (u.searchParams.has('code') || u.searchParams.has('token') || u.searchParams.has('access_token')) return;
  if ((!same && !HOSTS.includes(u.hostname)) || (same && u.pathname === '/adhan.mp3')) return;
  const save = (res) => { if (res.status === 200) { const c = res.clone(); caches.open(V).then((x) => x.put(r, c)); } return res; };
  // خطوط وصفحات المصحف (نسخة مثبّتة) وملفات البناء: من الكاش أولاً
  const cacheFirst = !same || u.pathname.startsWith('/assets/') || u.pathname.startsWith('/img/');
  e.respondWith(cacheFirst
    ? caches.match(r).then((hit) => hit || fetch(r).then(save))
    : fetch(r).then(save).catch(() => caches.match(r).then((hit) => hit || caches.match('/')))
  );
});

// نبضات اليوم: إشعار Push من الخادم حتى والموقع مغلق
self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch { data = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(data.title || 'أذكاري — نبضة اليوم', {
    body: data.body || 'سبحان الله وبحمده',
    icon: '/icon-192.png', badge: '/icon-192.png',
    tag: 'azkari-pulse', renotify: true, requireInteraction: true,
    dir: 'rtl', lang: 'ar',
    actions: [{ action: 'read', title: 'قرأته' }],
    // رابط الإشعار داخل الموقع فقط، لا وجهات خارجية
    data: { url: typeof data.url === 'string' && data.url.startsWith('/') && !data.url.startsWith('//') ? data.url : '/' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const win = wins.find((w) => new URL(w.url).origin === location.origin);
    if (e.action === 'read' && win) win.postMessage({ type: 'pulse-read' });
    if (win) { await win.focus(); if (e.action !== 'read') win.navigate(url); }
    else await self.clients.openWindow(url);
  })());
});
