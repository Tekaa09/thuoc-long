/* Thuộc Lòng VAIO: cất toàn bộ ứng dụng vào bộ nhớ của trình duyệt để mở được khi không có mạng.
   Mỗi lần build có một mã phiên bản mới, nên bản cũ tự được thay ở lần mở kế tiếp. */
const CACHE = 'thuoc-long-f033b4bed4';
const ASSETS = ["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('thuoc-long-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const cached = caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }));
  const fresh = fetch(req).then((res) => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  });
  e.respondWith(cached.then((hit) => hit || fresh).catch(() => fresh));   // có sẵn thì trả ngay, đồng thời làm mới ngầm
  e.waitUntil(fresh.catch(() => {}));
});
