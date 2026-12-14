// 이닝로그 타격 분석 · 오프라인 캐시
// 앱 파일은 새 버전을 먼저 받고(인터넷 없으면 저장본), 분석 모델 파일은 저장본을 먼저 써요.
const C = 'inninglog-app-v2';
const CORE = ['./', 'engine.js', 'items.js', 'video.js', 'mark.js', 'sxscene.js', 'sxfly.js', 'manifest.webmanifest', 'privacy.html', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'pro.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => {})); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('inninglog-app-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (!u.pathname.startsWith('/swing/')) return;
  if (/\/(wasm\/|vision_bundle\.mjs|pose_landmarker)/.test(u.pathname)) {
    e.respondWith(caches.open(C).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
    return;
  }
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: r.mode === 'navigate' })));
});
