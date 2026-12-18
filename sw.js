/* Service worker شبكة فقط: يخلّي التطبيق قابل للتثبيت، لكنه ما بيخزّن أي شي
   ولا بيشتغل بدون نت (حسب الطلب: دربك أونلاين فقط). */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request));   /* دايماً من الشبكة */
});

/* ===== إشعارات التحديث (Web Push) ===== */
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'دربك', {
    body: d.body || 'في تحديث جديد لدربك. اضغط للتحديث.',
    icon: 'icon-192.png', badge: 'icon-192.png', lang: 'ar', dir: 'rtl',
    tag: 'darbak-update', renotify: true, data: { url: d.url || './?upd=1' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || './?upd=1', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if (cs[i].url.indexOf(self.registration.scope) === 0 && 'navigate' in cs[i]) { return cs[i].navigate(url).then(function (c) { return c && c.focus(); }); } }
    return self.clients.openWindow(url);
  }));
});
