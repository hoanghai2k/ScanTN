/* ===== Giải mã chuỗi QR -> đáp án (cùng cấu trúc như khi nhập từ Excel) =====
   Chuỗi QR (JSON): {"1201":{"tracNghiem":["B","D",...],"dungSai":["SSĐS","SSĐS",...]}, "1202":{...}}
   Chấp nhận thêm: khoá p1/p2/p3, traLoiNgan, mảng hoặc chuỗi liền, bọc trong {dapAn:{...}}, JSON dạng base64 */
function docTuQR(txt){
 let o=null;const t=String(txt||'').trim();
 const tryJ=x=>{try{return JSON.parse(x)}catch(_){return null}};
 o=tryJ(t);
 if(!o){try{o=tryJ(decodeURIComponent(t))}catch(_){}}
 if(!o){try{o=tryJ(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))}catch(_){}}
 if(!o||typeof o!='object')throw new Error('Nội dung QR không phải dữ liệu đáp án (JSON).');
 if(o.dapAn&&typeof o.dapAn=='object')o=o.dapAn;else if(o.data&&typeof o.data=='object')o=o.data;else if(o.codes&&typeof o.codes=='object')o=o.codes;
 if(Array.isArray(o)){const m={};o.forEach(it=>{const c=it&&(it.maDe||it.made||it.code||it.ma);if(c!=null)m[c]=it});o=m}
 const lst=(v,sep)=>Array.isArray(v)?v:typeof v=='string'?(sep?v.split(/[\s,;|]+/):v.split('')):[];
 const out={};
 const fix1=c=>{c=D2(c);return /^[ABCDE]$/.test(c)?c:'-'},fix2=c=>{c=D2(c);return /^[DS]{4}$/.test(c)?c:'----'},fix3=c=>String(c).trim().replace(/\./g,',');
 for(const code of Object.keys(o)){let v=o[code];
  /* dạng chuỗi: "DDDC...#ĐĐSĐ_ĐSĐĐ_...#4_24,3_5_..."  (phần 1 = TN, phần 2 = Đ/S, phần 3 = trả lời ngắn; "success", "type" bị bỏ qua) */
  if(typeof v=='string'&&v.includes('#')){const pt=v.split('#');
   out[String(code).trim()]={p1:(pt[0]||'').replace(/\s/g,'').split('').map(fix1),p2:(pt[1]||'').split(/[_\s]+/).filter(Boolean).map(fix2),p3:(pt[2]||'').split('_').map(x=>x.trim()).filter(x=>x!=='').map(fix3)};continue}
  if(!v||typeof v!='object')continue;
  const g=(...ks)=>{for(const k of ks)if(v[k]!=null)return v[k];return[]};
  const p1=lst(g('tracNghiem','trac_nghiem','tn','p1'),false).map(c=>{c=D2(c);return /^[ABCDE]$/.test(c)?c:'-'});
  const p2=lst(g('dungSai','dung_sai','ds','p2'),true).map(c=>{c=D2(c);return /^[DS]{4}$/.test(c)?c:'----'});
  const p3=lst(g('traLoiNgan','tra_loi_ngan','tln','p3'),true).map(c=>String(c).trim().replace(/\./g,','));
  out[String(code).trim()]={p1,p2,p3}}
 if(!Object.keys(out).length)throw new Error('Không tìm thấy mã đề nào trong QR.');
 return out}
function nhapTuQR(txt){const e=ex(),d=docTuQR(txt),got=[];
 /* số câu 3 phần trong QR phải khớp đúng cấu trúc bài đang chọn (e.n1 / e.n2 / e.n3) — sai 1 mã đề là không nhập gì cả */
 const bad=Object.keys(d).filter(c=>d[c].p1.length!=e.n1||d[c].p2.length!=e.n2||d[c].p3.length!=e.n3).map(c=>'Mã '+c+': QR có '+d[c].p1.length+' TN / '+d[c].p2.length+' Đ-S / '+d[c].p3.length+' TLN');
 if(bad.length)throw new Error('QR không khớp cấu trúc bài (bài đang chọn: '+e.n1+' TN / '+e.n2+' Đ-S / '+e.n3+' TLN) nên không nhập.\n'+bad.join('\n'));
 for(const c of Object.keys(d)){const k=d[c];addKey(e,c,k.p1,k.p2,k.p3);got.push(c);
  console.log('✅ Đọc được mã đề '+c+': '+k.p1.length+' câu TN, '+k.p2.length+' câu Đ/S, '+k.p3.length+' câu TLN')}
 console.log('📊 Tổng cộng: '+got.length+' mã đề từ QR');
 save();KC=got[0];R.vKey();return got}
/* ===== Nhận ảnh phiếu từ máy tính qua WiFi (quét QR do Gui_anh_qua_wifi.py hiển thị) ===== */
const WIFI={
 check(t){const m=/^TNWIFI\|(https?:\/\/[^|\s]+)\|([A-Za-z0-9]+)$/.exec(String(t).trim());
  if(!m)throw new Error('Đây không phải mã QR gửi ảnh từ máy tính. Hãy quét mã trên trang của chương trình "Gui_anh_qua_wifi" (nút ở mục Quét phiếu chỉ dùng cho mã này).');
  return{base:m[1],tk:m[2]}},
 async run(p){const e=ex(),fs=[];let skip=0;
  try{
   sm('Đang kết nối máy tính '+p.base+' …');
   const ct=new AbortController(),to=setTimeout(()=>ct.abort(),8000);
   let r;try{r=await fetch(p.base+'/list?t='+p.tk,{signal:ct.signal})}finally{clearTimeout(to)}
   if(!r.ok)throw new Error('Máy tính từ chối (mã '+r.status+'). Hãy tắt chương trình trên máy tính, chạy lại và quét mã QR mới.');
   const L=(await r.json()).files||[],have=new Set(e.res.map(x=>x.fn)),nm=n=>n.replace(/\//g,':'),todo=L.filter(f=>!have.has(nm(f.name)));
   skip=L.length-todo.length;
   if(!todo.length){sm(L.length?'Cả '+L.length+' ảnh trong thư mục đã được nhập trước đó, không có ảnh mới.':'Thư mục trên máy tính chưa có ảnh nào.',1);return}
   for(let i=0;i<todo.length;i++){sm('Đang tải ảnh '+(i+1)+'/'+todo.length+' từ máy tính…');
    const x=await fetch(p.base+'/f?t='+p.tk+'&p='+encodeURIComponent(todo[i].p));
    if(!x.ok)throw new Error('Không tải được ảnh "'+todo[i].name+'" (mã '+x.status+').');
    const b=await x.blob();fs.push(new File([b],nm(todo[i].name),{type:b.type||'image/jpeg'}))}
  }catch(x){
   sm('❌ '+(x&&x.name=='TypeError'||x&&x.name=='AbortError'?'Không kết nối được máy tính ('+p.base+'). Kiểm tra: điện thoại và máy tính cùng WiFi; chương trình Gui_anh_qua_wifi đang chạy; Windows đã cho phép tường lửa (Mạng riêng). Nếu dùng app APK cần bật cho phép kết nối http (xem hướng dẫn).':(x&&x.message||x)),1);return}
  await doScan(fs);
  if(skip)$('#sm').textContent+=' (Bỏ qua '+skip+' ảnh đã nhập trước đó.)'}};
/* ===== Đọc / quét mã QR (jsQR) ===== */
const JQ='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js';
const QR={stream:null,timer:null,last:null};
(function(){
 const ov=document.createElement('div');ov.id='qrov';ov.hidden=true;
 ov.style.cssText='position:fixed;inset:0;z-index:60;background:var(--bg,#f2f1ee);overflow:auto;padding:12px;padding-top:calc(12px + env(safe-area-inset-top,0px));padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))';
 ov.innerHTML='<div class="cd"><div id="qrst" style="display:none;padding:10px;border-radius:8px;margin-bottom:10px;font-size:14px"></div>'
 +'<div style="background:#000;border-radius:10px;overflow:hidden;min-height:120px;display:flex;align-items:center;justify-content:center"><video id="qrvid" playsinline muted style="display:none;width:100%"></video><img id="qrimg" alt="" style="display:none;max-width:100%;max-height:300px;object-fit:contain"></div>'
 +'<pre id="qrres" style="display:none;white-space:pre-wrap;word-break:break-all;font:13px monospace;margin:10px 0;padding:10px;border:1px solid #ddd;border-radius:8px"></pre>'
 +'<div class="row" style="margin-top:10px"><button class="btn g" id="qrcp" style="display:none">📋 Sao chép</button><button class="btn g" id="qrcl">Đóng</button></div></div>';
 document.body.appendChild(ov);
 const fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.id='qrfile';document.body.appendChild(fi);
 const vid=$('#qrvid'),img=$('#qrimg'),res=$('#qrres'),st=$('#qrst'),cp=$('#qrcp');
 /* khung ngắm: chỉ vùng trong khung xanh được quét (nhanh + dễ biết đặt mã ở đâu) */
 const FR=.7,fr=document.createElement('div');fr.id='qrfr';
 fr.style.cssText='display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:70%;aspect-ratio:1;border:3px solid #22c55e;border-radius:14px;box-shadow:0 0 0 9999px rgba(0,0,0,.55);pointer-events:none';
 vid.parentNode.style.position='relative';vid.parentNode.appendChild(fr);
 const say=(t,ok)=>{st.textContent=t;st.style.display='block';st.style.background=ok?'#d4edda':'#f8d7da';st.style.color=ok?'#155724':'#721c24'};
 const show=t=>{QR.last=t;res.textContent=t;res.style.display='block';cp.style.display=''};
 const reset=()=>{stopCam();QR.last=null;QR.ld=null;QR.lt=0;st.style.display='none';res.style.display='none';cp.style.display='none';img.style.display='none';img.removeAttribute('src')};
 function stopCam(){clearInterval(QR.timer);QR.timer=null;if(QR.stream){QR.stream.getTracks().forEach(t=>t.stop());QR.stream=null}vid.srcObject=null;vid.style.display='none';fr.style.display='none'}
 async function lib(){if(window.jsQR)return true;try{await loadJs(JQ);return !!window.jsQR}catch(x){say('❌ Chưa tải được thư viện jsQR (thiếu file libs/jsQR.min.js hoặc chưa có mạng).');return false}}
 function dec(d,w,h,inv){return jsQR(d,w,h,{inversionAttempts:inv||'attemptBoth'})}
 QR.close=()=>{reset();ov.hidden=true;QR.cb=null};
 const onQR=t=>{const cb=QR.cb;
  if(cb){try{const p=cb.check(t);QR.close();cb.run(p)}catch(x){say('❌ '+(x&&x.message||x));show(t)}return}
  if(/^\s*AX2~/.test(String(t))){Promise.resolve(ax2Ingest(String(t).trim())).then(r=>{if(r.done){QR.close();if(r.msg)alert(r.msg)}else{say(r.msg,!/đã quét rồi/.test(r.msg))}}).catch(x=>{say('❌ '+(x&&x.message||x));show(t)});return}
  try{const got=nhapTuQR(t);QR.close();alert('Đã nhập đáp án từ QR cho mã đề: '+got.join(', '))}catch(x){say('❌ '+(x&&x.message||x));show(t)}};
 QR.scan=async(note)=>{QR.mode='cam';reset();ov.hidden=false;if(!await lib())return;
  try{QR.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}}});vid.srcObject=QR.stream;vid.style.display='block';await vid.play();
   try{QR.stream.getVideoTracks()[0].applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(function(){})}catch(e){}
   fr.style.width=(FR*Math.min(vid.videoWidth,vid.videoHeight)/vid.videoWidth*100)+'%';fr.style.display='block';
   say(note||'Đưa mã QR vào trong KHUNG XANH, giữ yên máy (cách ~20–30 cm)...',true);
   const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
   let n=0;QR.timer=setInterval(()=>{if(!QR.stream||vid.readyState!==vid.HAVE_ENOUGH_DATA)return;const W=vid.videoWidth,H=vid.videoHeight;if(!W)return;n++;
    const m=Math.min(W,H),s=Math.round(m*FR),sx=Math.round((W-s)/2),sy=Math.round((H-s)/2),t=Math.min(s,800);
    cv.width=t;cv.height=t;cx.drawImage(vid,sx,sy,s,s,0,0,t,t);
    let c=dec(cx.getImageData(0,0,t,t).data,t,t,'dontInvert');
    if(!c&&n%4==0){const k=Math.min(1,1000/Math.max(W,H));cv.width=Math.round(W*k);cv.height=Math.round(H*k);cx.drawImage(vid,0,0,cv.width,cv.height);c=dec(cx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height)}
    if(c){const d=String(c.data||''),ax=!QR.cb&&/^\s*AX2~/.test(d);
      if(ax){ /* đáp án nhiều ảnh QR: giữ camera, quét liên tục; cùng 1 mã còn nằm trong khung thì bỏ qua, mã khác thì nhận ngay */
       const now=Date.now();if(d===QR.ld&&now-QR.lt<1500){QR.lt=now;return}
       QR.ld=d;QR.lt=now;try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}onQR(d);return}
      stopCam();try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}say('✅ Đọc thành công!',true);onQR(c.data)}},120)}
  catch(e){say('❌ Không truy cập được camera: '+(e&&e.message||e))}};
 QR.pick=()=>{fi.click()};
 fi.onchange=async()=>{QR.mode='img';const f=fi.files[0];fi.value='';if(!f)return;if(!/^image\//.test(f.type)){alert('Vui lòng chọn file ảnh!');return}
  reset();ov.hidden=false;if(!await lib())return;
  const u=URL.createObjectURL(f);img.onload=()=>{img.style.display='block';const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);
   let r=dec(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);
   if(!r){for(const M of [1600,1100,800,550]){const mx=Math.max(c.width,c.height);if(mx<=M)continue;const k=M/mx,c2=document.createElement('canvas');c2.width=Math.round(c.width*k);c2.height=Math.round(c.height*k);const x2=c2.getContext('2d',{willReadFrequently:true});x2.drawImage(img,0,0,c2.width,c2.height);r=dec(x2.getImageData(0,0,c2.width,c2.height).data,c2.width,c2.height);if(r)break}}
   if(r){say('✅ Đọc thành công từ ảnh!',true);onQR(r.data)}else say('❌ Không tìm thấy mã QR trong ảnh')};
  img.onerror=()=>say('❌ Không mở được ảnh');img.src=u};
 cp.onclick=()=>{if(QR.last)navigator.clipboard.writeText(QR.last).then(()=>{cp.textContent='✅ Đã sao chép';setTimeout(()=>cp.textContent='📋 Sao chép',2000)})};
 $('#qrcl').onclick=QR.close;
 $('#qimg').onclick=()=>{if(LOCK())return;QR.cb=null;QR.pick()};$('#qscan').onclick=()=>{if(LOCK())return;QR.cb=null;QR.scan()};
})();

/* ===== Chia sẻ ảnh phiếu giữa 2 điện thoại (WebRTC, trao đổi bằng 2 lần quét QR, không cần máy tính / không cần server) ===== */
(function(){
 const PFX='TNRTC1|',PFA='TNRTC1A|',EXT=/\.(jpe?g|png|webp|bmp)$/i;
 const FAILMSG='Không kết nối được. Kiểm tra 2 điện thoại cùng WiFi. WiFi của trường có thể chặn các máy nói chuyện với nhau: khi đó hãy bật điểm phát WiFi trên 1 điện thoại và cho máy kia vào mạng đó.';
 const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const slim=s=>{const a=s.split(/\r?\n/).filter(l=>l&&!/^a=(extmap-allow-mixed|msid-semantic|ice-options|max-message-size)/.test(l)),
  b=a.filter(l=>!(/^a=candidate/.test(l)&&(/ tcp /i.test(l)||/^a=candidate:\S+ \d+ \S+ \d+ \S*:\S* \d+ typ/.test(l))));
  return (b.some(l=>/^a=candidate/.test(l))?b:a).join('\r\n')+'\r\n'};
 const pack=async s=>b64(new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()));
 const unpack=t=>new Response(new Blob([unb(t)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
 const gather=pc=>new Promise(r=>{const t=setTimeout(r,5000),ok=()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);r()}};pc.onicegatheringstatechange=ok;ok()});
 const ov=document.createElement('div');ov.hidden=true;
 ov.style.cssText='position:fixed;inset:0;z-index:61;background:var(--bg,#f2f1ee);overflow:auto;padding:12px;padding-top:calc(12px + env(safe-area-inset-top,0px));padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))';
 ov.innerHTML='<div class="cd" style="text-align:center"><div id="p2t" style="font-weight:600;margin-bottom:8px"></div><canvas id="p2q" width="10" height="10" style="max-width:360px;margin:0 auto"></canvas><div id="p2s" class="mu" style="margin:10px 0"></div><button class="btn" id="p2n" hidden></button><button class="btn g" id="p2x">Đóng</button></div>';
 document.body.appendChild(ov);
 const say=t=>{$('#p2s').textContent=t};
 let pc=null;
 const stop=()=>{try{pc&&pc.close()}catch(e){}pc=null};
 $('#p2x').onclick=()=>{stop();ov.hidden=true};
 const mk=()=>{stop();pc=new RTCPeerConnection({iceServers:[]});return pc};
 const can=()=>!!(window.RTCPeerConnection&&window.CompressionStream);
 function draw(str){const q=qrMake(str),n=q.getModuleCount(),qz=4,z=Math.max(2,Math.floor(360/(n+2*qz))),c=$('#p2q');c.width=c.height=(n+2*qz)*z;
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+qz)*z,(r+qz)*z,z,z)}
 /* ---- máy GỬI ---- */
 let FILES=[];const fname=f=>(f.webkitRelativePath?f.webkitRelativePath.split('/').slice(1).join(' - '):'')||f.name;
 const fi=document.createElement('input');fi.type='file';fi.id='pfi';fi.multiple=true;fi.accept='image/*';fi.setAttribute('webkitdirectory','');document.body.appendChild(fi);
 fi.onchange=()=>{FILES=[...fi.files].filter(f=>EXT.test(f.name)||/^image\//.test(f.type));fi.value='';
  if(!FILES.length)return alert('Không thấy ảnh nào trong thư mục / lựa chọn vừa rồi.');offer()};
 function sendAll(ch){ch.send(JSON.stringify({t:'meta',files:FILES.map(f=>fname(f))}));ch.bufferedAmountLowThreshold=262144;
  ch.onmessage=async ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
   if(m.t=='want'){let i=0;
    for(const k of m.i){const f=FILES[k];say('Đang gửi ảnh '+(++i)+'/'+m.i.length+'…');
     ch.send(JSON.stringify({t:'f',n:fname(f),y:f.type||'image/jpeg'}));
     const buf=await f.arrayBuffer();
     for(let o=0;o<buf.byteLength;o+=16384){if(ch.bufferedAmount>1048576)await new Promise(r=>ch.addEventListener('bufferedamountlow',r,{once:true}));ch.send(buf.slice(o,o+16384))}
     ch.send('{"t":"e"}')}}
   else if(m.t=='done')say('✅ Máy nhận đã nhận xong '+(m.n||0)+' ảnh mới (ảnh trùng được bỏ qua).')}}
 async function offer(){
  if(!can())return alert('Trình duyệt này chưa hỗ trợ gửi ảnh giữa 2 điện thoại (cần Chrome / WebView bản mới).');
  ov.hidden=false;$('#p2t').textContent='Chia sẻ '+FILES.length+' ảnh';$('#p2n').hidden=true;say('Đang tạo mã QR…');
  try{const p=mk(),ch=p.createDataChannel('f');ch.binaryType='arraybuffer';ch.onopen=()=>sendAll(ch);
   p.onconnectionstatechange=()=>{if(p.connectionState=='failed')say(FAILMSG)};
   await p.setLocalDescription(await p.createOffer());await gather(p);
   draw(PFX+await pack(slim(p.localDescription.sdp)));
   say('Bước 1: máy nhận mở app > Chia sẻ ảnh phiếu > Quét QR - nhận ảnh, rồi quét mã này.');
   const b=$('#p2n');b.hidden=false;b.textContent='Bước 2: quét mã trả lời trên máy nhận';
   b.onclick=()=>{ov.hidden=true;QR.cb={check:t=>{t=String(t).trim();if(!t.startsWith(PFA))throw new Error('Đây không phải mã trả lời của máy nhận.');return t.slice(PFA.length)},
    run:async a=>{ov.hidden=false;$('#p2n').hidden=true;say('Đang kết nối…');try{await p.setRemoteDescription({type:'answer',sdp:await unpack(a)})}catch(e){say('❌ '+(e.message||e))}}};QR.scan()}
  }catch(e){say('❌ '+(e.message||e))}}
 /* ---- máy NHẬN ---- */
 async function recv(t){
  if(!can())return sm('❌ Trình duyệt này chưa hỗ trợ nhận ảnh giữa 2 điện thoại (cần Chrome / WebView bản mới).',1);
  ov.hidden=false;$('#p2t').textContent='Nhận ảnh từ điện thoại khác';$('#p2n').hidden=true;say('Đang tạo mã trả lời…');
  try{const have=new Set(ex().res.map(x=>x.fn));let skip=0,want=[],cur=null,chunks=[],got=[];
   const p=mk();
   p.onconnectionstatechange=()=>{if(p.connectionState=='failed'){say(FAILMSG);sm('❌ '+FAILMSG,1)}};
   p.ondatachannel=ev=>{const ch=ev.channel;ch.binaryType='arraybuffer';
    ch.onopen=()=>{ov.hidden=true;sm('Đã kết nối, đang nhận danh sách ảnh…')};
    ch.onmessage=m=>{
     if(typeof m.data!='string'){chunks.push(m.data);return}
     const j=JSON.parse(m.data);
     if(j.t=='meta'){want=j.files.map((n,i)=>i).filter(i=>!have.has(j.files[i]));skip=j.files.length-want.length;
      if(!want.length){sm(j.files.length?'Cả '+j.files.length+' ảnh đã được nhập trước đó, không có ảnh mới.':'Máy gửi chưa có ảnh nào.',1);ch.send('{"t":"done","n":0}');setTimeout(stop,800);return}
      ch.send(JSON.stringify({t:'want',i:want}))}
     else if(j.t=='f'){cur=j;chunks=[]}
     else if(j.t=='e'){got.push(new File(chunks,cur.n,{type:cur.y}));chunks=[];sm('Đang nhận ảnh '+got.length+'/'+want.length+' từ điện thoại…');
      if(got.length==want.length){ch.send(JSON.stringify({t:'done',n:got.length}));setTimeout(stop,800);
       Promise.resolve(doScan(got)).then(()=>{if(skip)$('#sm').textContent+=' (Bỏ qua '+skip+' ảnh đã nhập trước đó.)'})}}}};
   await p.setRemoteDescription({type:'offer',sdp:await unpack(t)});
   await p.setLocalDescription(await p.createAnswer());await gather(p);
   draw(PFA+await pack(slim(p.localDescription.sdp)));$('#p2t').textContent='Mã trả lời';
   say('Bước 2: đưa mã này cho máy gửi quét (nút "Bước 2" trên máy gửi). Giữ màn hình này đến khi báo đã kết nối.')
  }catch(e){say('❌ '+(e.message||e));sm('❌ '+(e.message||e),1)}}
 /* ---- 2 nút ở mục "Chia sẻ ảnh phiếu" ---- */
 const CB={check(t){t=String(t).trim();return t.startsWith(PFX)?{rtc:t.slice(PFX.length)}:WIFI.check(t)},run(p){return p.rtc?recv(p.rtc):WIFI.run(p)}};
 $('#psh').onclick=()=>fi.click();
 const esc2=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const showCur=()=>{const e=S.cur&&ex();$('#pcn').textContent=e?e.name:'Chưa chọn bài — bấm "Đổi bài"';$('#pcn').style.color=e?'':'var(--bad)'};
 R.vPhoto=showCur;
 const pl=document.createElement('div');
 pl.style.cssText='position:fixed;inset:0;z-index:62;background:rgba(0,0,0,.5);display:none;align-items:center;justify-content:center;padding:16px';
 pl.innerHTML='<div class="cd" style="width:100%;max-width:420px;max-height:80vh;overflow:auto;margin:0"><div style="font-weight:600;margin-bottom:8px">Chọn bài nhận ảnh</div><div id="plx"></div><button class="btn g" id="plc" type="button" style="margin:8px 0 0">Đóng</button></div>';
 document.body.appendChild(pl);
 const plShow=v=>{pl.style.display=v?'flex':'none'};
 $('#plc').onclick=()=>plShow(0);pl.onclick=ev=>{if(ev.target==pl)plShow(0)};
 $('#pchg').onclick=()=>{if(!S.exams.length)return alert('Chưa có bài kiểm tra nào. Hãy tạo bài ở mục Kiểm tra.');
  $('#plx').innerHTML=S.exams.map(x=>`<div class="chip${x.id==S.cur?' on':''}" data-id="${esc2(x.id)}" style="display:block;margin:0 0 6px;word-break:break-word">${esc2(x.name)}</div>`).join('');plShow(1)};
 $('#plx').onclick=ev=>{const c=ev.target.closest('.chip');if(!c)return;const x=S.exams.find(e=>String(e.id)==c.dataset.id);if(x){S.cur=x.id;showCur()}plShow(0)};
 $('#pqr').onclick=async()=>{if(!S.cur||!ex())return alert('Hãy bấm "Đổi bài" để chọn bài thi cần nhận ảnh.');
  if(!(await appConfirm('Nhận ảnh vào bài:\n"'+ex().name+'" ?')))return;
  go('vScan');if(view!='vScan')return;QR.cb=CB;QR.scan()};
})();
