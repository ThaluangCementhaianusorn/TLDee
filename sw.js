/* =====================================================================
 * Service Worker: ทำให้ติดตั้งเป็นแอปบนมือถือได้ + เปิดหน้าเว็บได้แม้เน็ตช้า/หลุด
 * - ไฟล์ของเว็บ (HTML/CSS/JS/รูป): ดึงจากเน็ตก่อน (ได้เวอร์ชันล่าสุดเสมอ) ถ้าเน็ตล่มใช้ของที่เก็บไว้
 * - ข้อมูลจาก Google Apps Script / ไฟล์ภายนอก: ไม่ยุ่ง ส่งตรงตามปกติ
 * ===================================================================== */
var CACHE = 'tldee-v2';
var CORE = [
  './', './index.html', './manifest.webmanifest',
  './css/style.css',
  './js/config.js', './js/core.js', './js/ui.js', './js/art.js', './js/api.js', './js/app.js',
  './assets/logo-192.png', './assets/logo-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // API / CDN / ฟอนต์ → ไม่แตะ
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error());
      });
    })
  );
});
