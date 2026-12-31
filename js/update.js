/* Tự động cập nhật
   - Máy tính (Tauri/.msi): plugin updater đọc latest.json theo endpoint trong tauri.conf.json (GitHub release)
   - Điện thoại (Capacitor/APK) và trình duyệt: đọc update.json (có chữ ký số) tại APP_CONFIG.updateJsonUrl (js/config.js)
   Xem UPDATE.md */
/* ===== KIỂM TRA CẬP NHẬT: tải update.json (có chữ ký số) từ GitHub, báo bản mới khi có mạng ===== */
const UPD_URL=(window.APP_CONFIG&&APP_CONFIG.updateJsonUrl)||'';
const UPD_KEY='tncham_upd',UPD_TTL=3600*1000,UPD_SKIP=3*86400000;
const verCmp=(a,b)=>{const x=String(a).split('.').map(n=>parseInt(n)||0),y=String(b).split('.').map(n=>parseInt(n)||0);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0?1:-1}return 0};
const updSt=()=>{try{return JSON.parse(localStorage.getItem(UPD_KEY)||'{}')}catch(x){return{}}};
const updSave=o=>{try{localStorage.setItem(UPD_KEY,JSON.stringify(Object.assign(updSt(),o)))}catch(x){}};
async function updFetch(){
 if(!UPD_URL||/TEN_GITHUB|TEN_REPO/.test(UPD_URL))throw new Error('Chưa cấu hình địa chỉ cập nhật trong app');
 let j;
 const CH=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.CapacitorHttp;
 const native=!!(CH&&window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
 if(native){
  /* App APK: dùng HTTP gốc của Capacitor (theo được chuyển hướng GitHub, không bị CORS) */
  try{const r=await CH.get({url:UPD_URL+'?t='+Date.now(),responseType:'json',connectTimeout:9000,readTimeout:9000});
   if(r.status!=200)throw new Error('Máy chủ trả về lỗi '+r.status);
   j=typeof r.data==='string'?JSON.parse(r.data):r.data}
  catch(x){throw new Error(x&&x.message&&/^Máy chủ/.test(x.message)?x.message:'Không kết nối được tới máy chủ cập nhật (hãy kiểm tra mạng)')}
 }else{
  const c=new AbortController(),tm=setTimeout(()=>c.abort(),9000);
  try{const r=await fetch(UPD_URL+'?t='+Date.now(),{cache:'no-store',signal:c.signal});if(!r.ok)throw new Error('Máy chủ trả về lỗi '+r.status);j=await r.json()}
  catch(x){throw new Error(x&&x.name=='AbortError'?'Hết thời gian chờ mạng':(x instanceof TypeError?'Không kết nối được tới máy chủ cập nhật (trình duyệt có thể chặn link GitHub Release, hãy dùng app APK)':(x.message||'Không tải được')))}finally{clearTimeout(tm)}
 }
 /* Định dạng đơn giản: {"version":"2.0.3","notes":"...","url":"link APK"} (không cần chữ ký) */
 if(j&&j.version&&!j.payload){
  const v=String(j.version);if(!/^\d+(\.\d+){1,3}$/.test(v))throw new Error('File cập nhật có số phiên bản không hợp lệ');
  const n=Array.isArray(j.notes)?j.notes:(j.notes?[String(j.notes)]:[]);
  const u=String(j.url||j.apk||'');
  return {ver:v,notes:n,apk:j.apk||u,msi:j.msi||u,page:u,date:j.date||'',min:j.min||''}}
 const m=String(j&&j.payload||''),sg=String(j&&j.sig||'');if(!m||!sg)throw new Error('File cập nhật không đúng định dạng');
 let ok=false;try{const pk=await crypto.subtle.importKey('jwk',LICPUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pk,licUnb(sg),new TextEncoder().encode('VJ1.'+m))}catch(x){}
 if(!ok)throw new Error('Chữ ký file cập nhật không hợp lệ (bị sửa hoặc không phải của Admin)');
 const p=JSON.parse(new TextDecoder().decode(licUnb(m)));if(!p||!/^\d+(\.\d+){1,3}$/.test(String(p.ver||'')))throw new Error('File cập nhật thiếu số phiên bản');return p}
/* mở link APK bằng trình duyệt/trình tải của điện thoại (dự phòng khi không tự cài được) */
function updMoLink(url){try{const B=capPlug('Browser');if(B&&B.open){B.open({url:url});return true}}catch(x){}
 try{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();return true}catch(x){}return false}
async function taiVaCaiApk(url,btn,ver){
 const MT='application/vnd.android.package-archive';
 const path='ScanTN-'+String(ver||'moi')+'.apk';
 const setB=t=>{if(btn)btn.textContent=t};
 const hint=h=>{const e=document.getElementById('updhint');if(e){e.style.display='block';e.innerHTML=h}};
 const linkBtn='<button class="btn b2" id="updweb" type="button" style="margin-top:8px">Tải bằng trình duyệt</button>';
 const bindWeb=()=>{const w=document.getElementById('updweb');if(w)w.onclick=()=>updMoLink(url)};
 let lis=null;
 try{
  if(!url)throw new Error('Không có link APK');
  const FS=capPlug('Filesystem'),FO=capPlug('FileOpener');
  if(!FS||!FO)throw new Error('App chưa có plugin tải/cài đặt tự động');
  if(btn)btn.disabled=true;
  /* 1. Tải file (bỏ qua nếu đã tải đủ ở lần bấm trước → không tải lại nữa) */
  let have=false;
  try{const st=await FS.stat({path:path,directory:'CACHE'});have=!!(st&&st.size>1000000&&updSt().apkOk===path)}catch(x){}
  if(!have){
   updSave({apkOk:''});
   try{await FS.deleteFile({path:path,directory:'CACHE'})}catch(x){}
   setB('Đang tải…');
   try{if(FS.addListener)lis=await FS.addListener('progress',e=>{if(e&&e.contentLength>0)setB('Đang tải… '+Math.min(99,Math.round(e.bytes/e.contentLength*100))+'%')})}catch(x){}
   const tm=new Promise((_,no)=>setTimeout(()=>no(new Error('Tải quá lâu, hãy kiểm tra mạng')),300000));
   await Promise.race([FS.downloadFile({url:url,path:path,directory:'CACHE',progress:true}),tm]);
   const st=await FS.stat({path:path,directory:'CACHE'});
   if(!st||!(st.size>1000000))throw new Error('File tải về bị lỗi hoặc không đầy đủ');
   updSave({apkOk:path});
  }
  /* 2. Mở trình cài đặt của Android */
  setB('Đang mở trình cài đặt…');
  const u=await FS.getUri({path:path,directory:'CACHE'});
  if(FO.open)await FO.open({filePath:u.uri,contentType:MT,openWithDefault:true});
  else if(FO.openFile)await FO.openFile({path:u.uri,mimeType:MT});
  else throw new Error('Plugin FileOpener không hợp lệ');
  /* Đã gọi mở xong. Không quay về nút "Tải về" (sẽ tải lại), mà cho bấm "Cài đặt" để mở lại file đã tải */
  if(btn){btn.disabled=false;btn.textContent='Cài đặt'}
  hint('Đã tải xong. Nếu chưa thấy màn hình cài đặt: bấm <b>Cài đặt</b> lần nữa; nếu máy hỏi, hãy bật <b>Cho phép cài ứng dụng từ nguồn này</b> (Cài đặt › Ứng dụng › ScanTN › Cài ứng dụng không rõ nguồn gốc), rồi quay lại bấm Cài đặt.'+linkBtn);bindWeb();
 }catch(x){
  const m=String(x&&x.message||x||'');
  if(btn){btn.disabled=false;btn.textContent=updSt().apkOk===path?'Cài đặt':'Tải về'}
  hint('<span style="color:#d32f2f">Không tự cài được: '+esc(m)+'</span><br>Bạn có thể tải file bằng trình duyệt, tải xong mở file ScanTN.apk để cài.'+linkBtn);bindWeb();
 }finally{try{lis&&lis.remove&&lis.remove()}catch(x){}}
}
function updModal(p){
 const old=document.getElementById('updm');if(old)old.remove();
 const and=/android/i.test(navigator.userAgent)||!!(window.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform()=='android');
 const link=(and?p.apk:p.msi)||p.page||'';const can=!!(link||p.onGo);const force=p.min&&verCmp(VER,p.min)<0;
 const notes=(Array.isArray(p.notes)?p.notes:[]).map(t=>'<li>'+esc(t)+'</li>').join('');
 const d=document.createElement('div');d.id='updm';d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:95;display:flex;align-items:center;justify-content:center;padding:16px';
 d.innerHTML='<div class="cd" style="max-width:430px;width:100%;margin:0;max-height:90vh;overflow:auto"><div class="lt">🆕 Có bản mới '+esc(p.ver)+'</div><div class="mu">Bạn đang dùng bản '+esc(VER)+(p.date?' · Bản mới phát hành '+esc(p.date):'')+'</div>'
 +(force?'<div style="color:#d32f2f;font-weight:600;margin:8px 0">Bản bạn đang dùng đã cũ, hãy cập nhật để tiếp tục dùng ổn định.</div>':'')
 +(notes?'<div style="margin-top:10px;font-weight:600">Có gì mới:</div><ul style="margin:6px 0 0 18px;padding:0">'+notes+'</ul>':'')
 +(can?'':'<div class="mu" style="margin-top:8px">Chưa có link tải cho thiết bị này, hãy liên hệ Admin.</div>')
 +'<div id="updhint" class="mu" style="display:none;margin-top:10px"></div><div class="licbt" style="margin-top:14px">'+(can?'<button class="btn" id="updgo" type="button">Tải về</button>':'')+(force?'':'<button class="btn b2" id="updlater" type="button">Để sau</button>')+'</div></div>';
 document.body.appendChild(d);
 const go1=document.getElementById('updgo'),lt=document.getElementById('updlater');
 if(go1)go1.onclick=()=>{if(p.onGo){d.remove();p.onGo();return}if(and&&window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()){taiVaCaiApk(p.apk||link,go1,p.ver);return}const a=document.createElement('a');a.href=link;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();toast('Đang mở link tải… Tải xong hãy mở file để cài đặt.')};
 if(lt)lt.onclick=()=>{updSave({skip:p.ver,skipT:Date.now()});d.remove()}}
async function dtInstall(u){
  const pr = window.__TAURI__ && window.__TAURI__.process;
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:9999';
  box.innerHTML = '<div style="background:#fff;padding:24px;border-radius:16px;width:320px;text-align:center;font:14px system-ui"><div id="pgt">Đang tải bản '+u.version+'…</div><div style="height:10px;background:#eee;border-radius:6px;margin-top:14px;overflow:hidden"><div id="pgb" style="height:100%;width:0;background:#ff6a10;transition:width .2s"></div></div></div>';
  document.body.appendChild(box);
  let total = 0, got = 0;
  try{
    await u.downloadAndInstall(e => {
      if(e.event === 'Started') total = (e.data && e.data.contentLength) || 0;
      if(e.event === 'Progress'){
        got += e.data.chunkLength;
        if(total){ const pb=document.getElementById('pgb'); if(pb) pb.style.width = Math.min(100, got/total*100)+'%'; }
      }
      if(e.event === 'Finished'){ const pt=document.getElementById('pgt'); if(pt) pt.textContent='Đang cài đặt…'; }
    });
    await pr.relaunch();
  }catch(x){
    box.remove();
    alert('Cập nhật thất bại: '+(x.message||x));
  }
}
/* trạng thái kiểm tra hiện ngay trong mục Cài đặt › Cập nhật (không dùng alert/toast) */
function updMsg(h,c){const e=document.getElementById('updst');if(!e)return;if(!h){e.style.display='none';e.innerHTML='';return}e.style.display='block';e.style.color=c||'';e.innerHTML=h}
function updBusy(b){const bt=document.getElementById('updbtn');if(bt){bt.disabled=!!b;bt.style.opacity=b?'.6':''}}
async function capNhatDesktop(manual){
  const up = window.__TAURI__ && window.__TAURI__.updater;
  const pr = window.__TAURI__ && window.__TAURI__.process;
  if(!up||!pr){ if(manual) updMsg('Chỉ dùng trên máy tính','#d32f2f'); return; }
  if(manual){ if(navigator.onLine===false) return updMsg('Không có kết nối mạng. Hãy bật Wi-Fi/4G rồi thử lại.','#d32f2f'); updBusy(true); updMsg('Đang kiểm tra…'); }
  let u;
  try{ u = await up.check(); updSave({last:Date.now()}); }
  catch(x){ if(manual) updMsg('Không kiểm tra được cập nhật: '+esc(x.message||x),'#d32f2f'); return; }
  finally{ if(manual) updBusy(false); }
  if(!u){ if(manual) updMsg('✅ Bạn đang dùng phiên bản mới nhất ('+VER+').','#2e7d32'); return; }
  /* tự động: nếu người dùng đã chọn "Để sau" cho đúng bản này thì chưa nhắc lại */
  const st=updSt();
  if(!manual&&st.skip==u.version&&Date.now()-(st.skipT||0)<UPD_SKIP) return;
  updMsg('');
  updModal({ver:u.version,date:u.date?String(u.date).slice(0,10):'',notes:u.body?String(u.body).split(/\r?\n/).filter(Boolean):[],onGo:()=>dtInstall(u)});
}
async function updCheck(manual){
 if(window.__TAURI__){ return capNhatDesktop(manual); }
 if(manual){ if(navigator.onLine===false) return updMsg('Không có kết nối mạng. Hãy bật Wi-Fi/4G rồi thử lại.','#d32f2f'); updBusy(true); updMsg('Đang kiểm tra…'); }
 try{const p=await updFetch();updSave({last:Date.now()});
  if(verCmp(p.ver,VER)>0){const st=updSt();if(manual||!(st.skip==p.ver&&Date.now()-(st.skipT||0)<UPD_SKIP)){updMsg('');updModal(p)}}
  else if(manual)updMsg('✅ Bạn đang dùng phiên bản mới nhất ('+VER+').','#2e7d32')}
 catch(x){if(manual)updMsg('Không kiểm tra được cập nhật: '+esc(x.message||x),'#d32f2f')}
 finally{if(manual)updBusy(false)}}
/* bản PWA tự cập nhật qua service worker: ẩn mục Cập nhật, không tự kiểm tra */
{const it=$('#sti-upd');if(it){it.style.setProperty('display','none','important');const h=it.previousElementSibling;if(h&&h.classList.contains('sgh'))h.style.setProperty('display','none','important')}}
{const vb=$('#updbtn');if(vb)vb.onclick=()=>updCheck(true);}
{const f=R.vSettings;R.vSettings=function(){f.apply(this,arguments);const v=$('#upv');if(v)v.textContent='Đang dùng phiên bản '+VER+' · Kiểm tra phiên bản mới của phần mềm'}}
