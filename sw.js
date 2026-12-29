// Офлайн: сначала сеть, чтобы обновления приходили сразу; без сети — сохранённая копия.
const CACHE = 'study-planner-v1', FILES = ['./', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  if (e.request.url.includes('version.json')) return; // только из сети
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  // Страницу всегда сверяем с сервером: иначе браузер мог бы показать прежнюю версию из своего кэша
  e.respondWith((page ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy))); }
    return r;
  }).catch(() => caches.open(CACHE).then((c) => c.match(key)).then((r) => r || Response.error())));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((w) => (w[0] ? w[0].focus() : self.clients.openWindow('./'))));
});
