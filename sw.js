/* Mỗi lần sửa bất kỳ file nào: TĂNG số VERSION để máy người dùng tải bản mới */
const VERSION='2.0.4-pwa1';
const CACHE='scantn-'+VERSION;
const FILES=["./", "assets/qr-chuyen-khoan.png", "css/style.css", "data/seed-imgs.js", "data/seed-meta.js", "data/templates.js", "icon.ico", "icon.png", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "js/answers-qr.js", "js/assets.js", "js/camera.js", "js/config.js", "js/core.js", "js/custom.js", "js/donate.js", "js/goc.js", "js/hoist.js", "js/i18n-en.js", "js/i18n.js", "js/layout-pdf.js", "js/license.js", "js/papers-lock.js", "js/pwa.js", "js/qr-tools.js", "js/scan-room.js", "js/settings.js", "js/share-data.js", "js/stats.js", "js/students.js", "js/theme-init.js", "js/ui.js", "js/update.js", "libs/jsQR.min.js", "libs/jspdf.umd.min.js", "libs/pdf.min.js", "libs/pdf.worker.min.js", "libs/qrcode.min.js", "libs/xlsx.full.min.js", "manifest.json"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k.startsWith('scantn-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
