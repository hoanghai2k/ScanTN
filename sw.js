/* Service worker: ưu tiên bản mới trên mạng, mất mạng thì dùng bản đã lưu */
const CACHE='scantn-4.0.6';
const FILES=["./", "assets/qr-chuyen-khoan.png", "css/style.css", "data/seed-imgs.js", "data/seed-meta.js", "data/templates.js", "icons/icon-192.png", "icons/icon-512.png", "js/answers-qr.js", "js/assets.js", "js/camera.js", "js/config.js", "js/core.js", "js/custom.js", "js/donate.js", "js/goc.js", "js/hoist.js", "js/i18n-en.js", "js/i18n.js", "js/layout-pdf.js", "js/license.js", "js/papers-lock.js", "js/pwa.js", "js/qr-tools.js", "js/scan-room.js", "js/settings.js", "js/share-data.js", "js/stats.js", "js/students.js", "js/theme-init.js", "js/ui.js", "js/update.js", "libs/jsQR.min.js", "libs/jspdf.umd.min.js", "libs/pdf.min.js", "libs/pdf.worker.min.js", "libs/qrcode.min.js", "libs/xlsx.full.min.js", "index.html", "manifest.webmanifest", "icon.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('scantn-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r.url,{cache:'no-cache'}).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error()))))});
