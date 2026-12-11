// 웹책 오프라인 저장. 판 번호는 assemble.py가 index.html·version.json과 함께 찍는다.
// 책 본문은 늘 인터넷에서 새로 받고, 인터넷이 없을 때만 저장본을 연다.
const VERSION = 'first-edition-202612111748';
const FONTS = 'capital-for-the-future-fonts';
const CORE = ["./", "index.html", "manifest.json", "vendor/page-flip.browser.js", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "img/fig-6-1.png", "img/fig-6-2.png", "img/fig-7-1.png", "img/fig-7-2.png", "img/fig-7-3.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('/version.json')) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
    const fresh = new URL('index.html', self.registration.scope); fresh.searchParams.set('t', Date.now());
    e.respondWith(fetch(fresh, { cache: 'no-store' }).then(r => { if (!r.ok) throw r; const copy = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })));
});
