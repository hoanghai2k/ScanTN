/* ===== Bản web (GitHub Pages): service worker + nút "Cài ứng dụng" ===== */
(()=>{
 if(!/^https?:$/.test(location.protocol)||(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()))return;
 if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
 let ev=null,btn=null;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});
 addEventListener('appinstalled',()=>{ev=null;if(btn&&btn.parentNode){const w=btn.parentNode.classList&&btn.parentNode.classList.contains('pwa-wrap')?btn.parentNode:btn;w.remove()}});
 addEventListener('DOMContentLoaded',()=>{
  const wrap=document.createElement('div');wrap.className='pwa-wrap';
  btn=document.createElement('button');btn.id='pwaBtn';btn.type='button';
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg><span>Cài ứng dụng</span>';
  btn.onclick=async()=>{
   if(ev){const e=ev;ev=null;e.prompt();return}
   const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   alert(ios?'Trên iPhone/iPad: bấm nút Chia sẻ của trình duyệt, rồi chọn "Thêm vào MH chính".'
    :'Mở menu của trình duyệt, rồi chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính". Nếu đã cài rồi, hãy mở ScanTN từ biểu tượng trên máy.')};
  wrap.appendChild(btn);
  const mmg=document.getElementById('mmg');
  if(mmg&&mmg.parentNode)mmg.insertAdjacentElement('beforebegin',wrap);
  else document.body.appendChild(wrap)});
})();
