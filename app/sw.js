/* Fluye 7.10.30 · service worker mínimo para notificaciones web (Web Push).
 * Alcance: /app/. No guarda nada en caché: la app siempre carga la versión publicada. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let p = {};
  try { p = event.data ? event.data.json() : {}; } catch { p = { body: event.data ? event.data.text() : '' }; }
  const title = p.title || 'Fluye';
  const opts = {
    body: p.body || '',
    icon: new URL('./assets/brand/logo-192.png', self.registration.scope).href,
    badge: new URL('./assets/brand/logo-192.png', self.registration.scope).href,
    data: p.data || {},
    tag: p.tag || undefined,
  };
  event.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  event.waitUntil((async () => {
    const scope = self.registration.scope;
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = list.find((c) => c.url.startsWith(scope));
    if (open) {
      try { await open.focus(); } catch { /* iOS puede no permitir focus */ }
      open.postMessage({ type: 'fluye:notif', data });
      return;
    }
    const url = new URL('./', scope);
    url.searchParams.set('notif', JSON.stringify(data));
    await self.clients.openWindow(url.href);
  })());
});
