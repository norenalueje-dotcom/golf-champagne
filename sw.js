// Golf Champagne · Avisos al móvil. Solo muestra los avisos: no guarda la web en caché,
// así las actualizaciones siguen llegando como siempre.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Golf Champagne', {
    body: d.body || '', tag: d.tag || undefined, icon: 'icono-192.png', badge: 'icono-aviso.png',
    vibrate: [200, 100, 200], data: { url: './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if ('focus' in w) return w.focus();
    return self.clients.openWindow('./');
  }));
});
