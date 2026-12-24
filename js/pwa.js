/* PWA: đăng ký service worker; bản web tự cập nhật qua sw.js thay cho update.json/MSI */
if('serviceWorker' in navigator&&!window.__TAURI__&&!window.Capacitor){
 const reg=navigator.serviceWorker.register('sw.js');reg.catch(()=>{});
 window.updCheck=async manual=>{try{const r=await reg;await r.update();
   if(manual)updMsg(r.installing||r.waiting?'Đã có bản mới. Đóng hết cửa sổ ScanTN rồi mở lại.':'✅ Bạn đang dùng phiên bản mới nhất ('+VER+').','#2e7d32')}
  catch(e){if(manual)updMsg('Không kiểm tra được cập nhật, hãy kiểm tra mạng.','#d32f2f')}};
}
