/* ===== Bản web (GitHub Pages): service worker + nút "Cài ứng dụng" ===== */
(()=>{
 if(!/^https?:$/.test(location.protocol)||(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()))return;
 if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
 let ev=null,btn=null;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});
 addEventListener('appinstalled',()=>{ev=null;if(btn)btn.remove()});
 addEventListener('DOMContentLoaded',()=>{
  btn=document.createElement('button');btn.id='pwaBtn';btn.type='button';btn.textContent='⬇ Cài ứng dụng';
  btn.onclick=async()=>{
   if(ev){const e=ev;ev=null;e.prompt();return}
   const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   alert(ios?'Trên iPhone/iPad: bấm nút Chia sẻ của trình duyệt, rồi chọn "Thêm vào MH chính".'
    :'Mở menu của trình duyệt, rồi chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính". Nếu đã cài rồi, hãy mở ScanTN từ biểu tượng trên máy.')};
  document.body.appendChild(btn)});
})();
