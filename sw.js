// 인터넷이 없어도 앱이 열리게 합니다. 메모와 사진은 여기 저장되지 않습니다.
const NAME = 'memo-app-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('memo-app-') && k !== NAME).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const keep = res => { if (res.ok) { const c = res.clone(); e.waitUntil(caches.open(NAME).then(x => x.put(r.mode === 'navigate' ? './' : r, c))); } return res; };
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(caches.open(NAME).then(c => c.match(r)).then(h => h || fetch(r).then(keep)));
  else if (u.origin === location.origin && u.href.startsWith(self.registration.scope))
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(keep).catch(() => caches.open(NAME).then(c => c.match(r.mode === 'navigate' ? './' : r)).then(h => h || Response.error())));
});
