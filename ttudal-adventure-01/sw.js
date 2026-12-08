// 웹책 오프라인 저장. 판 번호는 assemble.py가 index.html·version.json과 함께 찍는다.
// 책 본문은 늘 인터넷에서 새로 받고, 인터넷이 없을 때만 저장본을 연다.
const VERSION = 'ttudal-adventure-vol1-v8';
const FONTS = 'ttudal-adventure-vol1-fonts';
const CORE = ["./", "index.html", "manifest.json", "vendor/page-flip.browser.js", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "img/ch01-close.jpg", "img/ch01-open.jpg", "img/ch02-close.jpg", "img/ch02-open.jpg", "img/ch03-close.jpg", "img/ch03-open.jpg", "img/ch04-close.jpg", "img/ch04-open.jpg", "img/ch05-close.jpg", "img/ch05-open.jpg", "img/ch06-close.jpg", "img/ch06-open.jpg", "img/ch07-close.jpg", "img/ch07-open.jpg", "img/ch08-close.jpg", "img/ch08-open.jpg", "img/ch09-close.jpg", "img/ch09-open.jpg", "img/ch10-close.jpg", "img/ch10-open.jpg", "img/ch11-close.jpg", "img/ch11-open.jpg", "img/ch12-close.jpg", "img/ch12-open.jpg", "img/cover-vol1.jpg", "img/departure.jpg", "img/fire-dragon.jpg", "img/hyunttudal-animation.jpg", "img/ice-battle.jpg", "img/jittudal-animation.jpg", "img/moonlight-spear.jpg", "img/ottudal-animation.jpg", "img/shadow-battle.jpg", "img/star-horizon.jpg", "img/star-village.jpg", "img/thunder-dragon.jpg", "img/ttucan-animation.jpg", "img/ttudolphin-animation.jpg", "img/white-dragon-home.jpg", "img/white-dragon.jpg"];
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
