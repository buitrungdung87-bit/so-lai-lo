// Cho phép mở phần mềm khi không có mạng (trên iPhone/iPad và trình duyệt khi mở qua địa chỉ web).
// Phần mềm: lấy bản mới nhất khi có mạng, mất mạng thì dùng bản đã lưu.
// Bộ đọc số (tải từ Internet lần đầu): lưu lại để lần sau dùng không cần mạng.
const CACHE = 'so-lai-lo-v34';
const FILES = ['./', 'index.html', 'css/style.css', 'js/db.js', 'js/ocr.js', 'js/config.js', 'js/app.js', 'js/xs.js', 'js/lt.js', 'js/cau.js', 'js/tudinh.js', 'js/bosung.js', 'js/phantich.js', 'js/dobao.js', 'js/tonghop.js', 'js/nhap.js', 'js/sync.js', 'lib/tesseract.min.js', 'lib/exceljs.min.js', 'lib/mammoth.browser.min.js',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
  } else if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});
