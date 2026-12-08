// 카나리 책 오프라인 캐시. 판 번호는 release.py가 index.html·version.json과 함께 찍는다.
// 책 본문은 늘 인터넷에서 새로 받고(CDN 캐시도 건너뜀), 인터넷이 없을 때만 저장본을 연다.
const VERSION = 'canary-book-202612081809';
const FONTS = 'canary-book-fonts';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'vendor/page-flip.browser.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
    "img/adm-annual.png",  "img/adm-value.png",  "img/baa_aggressive-annual.png",  "img/baa_aggressive-value.png",  "img/baa_balanced-annual.png",  "img/baa_balanced-value.png",  "img/cdm-annual.png",  "img/cdm-value.png",  "img/daa-annual.png",  "img/daa-value.png",  "img/gtaa-annual.png",  "img/gtaa-value.png",  "img/haa-annual.png",  "img/haa-value.png",  "img/laa-annual.png",  "img/laa-value.png",  "img/modified_dm-annual.png",  "img/modified_dm-value.png",  "img/nlx_haa-annual.png",  "img/nlx_haa-value.png",  "img/novell_bond-annual.png",  "img/novell_bond-value.png",  "img/original_dm-annual.png",  "img/original_dm-value.png",  "img/paa-annual.png",  "img/paa-value.png",  "img/raa-annual.png",  "img/raa-value.png",  "img/vaa-annual.png",  "img/vaa-value.png"];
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
  if (url.pathname.endsWith('/version.json')) return; // 판 확인 파일은 늘 인터넷에서
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
    const fresh = new URL('index.html', self.registration.scope); fresh.searchParams.set('t', Date.now());
    e.respondWith(fetch(fresh, { cache: 'no-store' }).then(r => { if (!r.ok) throw r; const copy = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })));
});
