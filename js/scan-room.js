/* ===== quét theo số phòng: nhập tay tên phòng trước khi quét, phiếu tự gán r.room ===== */
function RM(){return S.rm&&typeof S.rm=='object'?S.rm:(S.rm={on:false,name:''})}
function rmOn(){return !!RM().on}
/* phòng trong danh sách lớp của bài + phòng đã gán cho phiếu đã quét */
function rmList(e){if(!e)return[];const c=e.cls&&cls(e.cls),m=new Set(rmNames(e));if(c)c.students.forEach(s=>{const k=rmFmt(s.room);if(k)m.add(k)});return [...m].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}))}
const rmFmt=t=>{t=String(t==null?'':t).trim();if(!t)return'';const x=t.replace(/^ph[òo]ng(\s*thi)?\s*[:.\-]?\s*/i,'').trim();return x?'Phòng '+x:''};
const stuRoom=(e,sbd)=>{const c=e&&e.cls&&cls(e.cls),k=nsb(sbd);if(!c||!k)return'';const x=c.students.find(y=>nsb(y.sbd)==k);return x&&x.room?rmFmt(x.room):''};
function curRoom(){if(!rmOn())return'';const ks=rmList(ex()),n=rmFmt(S.rm.name);return ks.includes(n)?n:(ks[0]||'')}
function rmNames(e){const m=new Set();e.res.forEach(r=>{const k=rmFmt(r.room);if(k)m.add(k)});return [...m].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}))}
function rmCnt(e,k){return e.res.filter(r=>rmFmt(r.room)==k).length}
function rmRender(e){const nm=curRoom(),ks=rmList(e),st=$('#rmst');
 $('#rmch').innerHTML=ks.length?ks.map(k=>`<span class="chip${k==nm?' on':''}" data-k="${esc(k)}">${esc(k)} · ${rmCnt(e,k)} bài</span>`).join(''):'<p class="mu er">Danh sách lớp chưa có số phòng. Hãy nhập cột Phòng thi trong danh sách lớp trước.</p>';
 const no=e.res.filter(r=>!String(r.room||'').trim()).length;
 st.className='mu';st.textContent='Tổng đã quét: '+e.res.length+' bài'+(no?' · chưa có phòng: '+no:'')}

document.querySelectorAll('input[name=sb]').forEach(i=>i.onchange=()=>{S.sb=Object.assign({on:false,code:''},S.sb,{on:i.value=='code'});RM().on=i.value=='room';save();bmRender();});
$('#rmin').oninput=ev=>{RM().name=ev.target.value;rmRender(ex())};
$('#rmin').onchange=()=>{RM().name=String(RM().name||'').trim();save();rmRender(ex())};
$('#rmin').onkeydown=ev=>{if(ev.key=='Enter'){ev.preventDefault();$('#rmin').blur()}};
$('#rmch').onclick=ev=>{const c=ev.target.closest('.chip');if(!c)return;RM().name=c.dataset.k;save();rmRender(ex())};
$('#rmnx').onclick=()=>{const e=ex(),nm=curRoom();if(!nm){sm('Hãy nhập số phòng trước.',1);$('#rmin').focus();return}RM().name='';save();$('#rmin').value='';rmRender(e);sm('Đã xong '+nm+' ('+rmCnt(e,nm)+' bài). Hãy nhập số phòng tiếp theo rồi quét.');};
$('#ff').addEventListener('click',ev=>{if(rmOn()&&!(S.sb&&S.sb.on)&&!curRoom()){ev.preventDefault();sm('Chưa có phòng để quét. Hãy nhập số phòng trong danh sách lớp.',1);}});
$('#bdir').addEventListener('click',ev=>{if(rmOn()&&!(S.sb&&S.sb.on)&&!curRoom()){ev.stopImmediatePropagation();sm('Chưa có phòng để quét. Hãy nhập số phòng trong danh sách lớp.',1);}},true);
$('#bmch').onclick=ev=>{const c=ev.target.closest('.chip');if(!c)return;S.sb.code=c.dataset.k;save();bmRender()};
$('#bmnx').onclick=()=>{const ks=bmCodes(ex()),i=ks.indexOf(S.sb.code);S.sb.code=ks[(i+1)%ks.length];save();bmRender();sm('Đã chuyển sang mã đề '+S.sb.code+'. Quét chồng bài của mã đề này.')};
let LASTSZ='';
function scanCanvas(c,fn,i,skipAlt){const e=ex(),pre=prep(c);let r=proc(c,pre);if(!r)return null;
 let hint='',hintId='';if(!skipAlt&&r.fit<45){const cur=S.papers.find(x=>x.id==e.type);try{let best=null;for(const q of S.papers){if(!cur||q===cur||!q.lay||q.md!=cur.md)continue;setLayout(layOf(q,modeOf(q,e)));const r2=proc(c,pre);if(r2&&r2.fit>=38&&r2.fit>=r.fit+12&&(!best||r2.fit>best.f))best={n:q.name,f:r2.fit,id:q.id}}if(best){hint=best.n;hintId=best.id}}catch(x){}finally{setLayout(cur&&cur.lay?layOf(cur,modeOf(cur,e)):null)}}
 const full=r.full,res=Object.assign({id:Date.now().toString(36)+i+Math.random().toString(36).slice(2,5),pid:e.type,sbd:'',made:'',fn,ts:Date.now()+i},decode(r.vals,NDP().t));
 if(full){res.full=1;Object.assign(res,hdRes(e,decHd(r.vals.hd,NDP().t)))}
 if(hintId)res.sg=hintId;return{res,base:r.base,full,hint,auto:''}}
async function scanFile(f,i){const im=await loadImg(f),k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k|0;c.height=im.height*k|0;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);
 LASTSZ=im.width+'×'+im.height;const o=scanCanvas(c,f.name,i,false);if(!o)return null;
 const url=o.base.toDataURL('image/jpeg',.7);idbSet(o.res.id,url);return{res:o.res,url,full:o.full,hint:o.hint,auto:o.auto}}
async function doScan(fs,noSb,room){const newR=[];let ow=0;if(!fs.length||LOCK())return;await LICREADY;{const rm=licRemain();if(rm<=0){licBlock();return}if(fs.length>rm){fs=Array.from(fs).slice(0,rm);toast('Bản dùng thử: chỉ còn '+rm+' bài nên chỉ chấm '+rm+' ảnh đầu.')}}let am=()=>autos.size?' ✔ Tự nhận ra phiếu "'+[...autos].join('", "')+'" (khác mẫu đã chọn cho bài) nên đã chấm theo đúng mẫu đó.':'';
 const e=ex(),one=fs.length==1;let ok=0,nf=0,last=null;const bad=[],hints=new Set(),autos=new Set(),diff=[];
 const sbOn=!noSb&&S.sb&&S.sb.on,sb=sbOn?S.sb.code:'';if(sbOn&&(!sb||!e.codes[sb])){sm('Chưa chọn mã đề để quét. Hãy chọn một mã đề ở trên (hoặc chuyển về "Tất cả").',1);return}
 const rmv=room===undefined?(sbOn?'':curRoom()):rmFmt(room);if(room===undefined&&!sbOn&&rmOn()&&!rmv){sm('Chưa có phòng để quét. Hãy nhập số phòng trong danh sách lớp (hoặc chuyển về "Tất cả").',1);return}
 const bmMsg=()=>(rmv?` Đã gán "${rmv}" cho phiếu vừa quét (${rmv} hiện có ${rmCnt(e,rmv)} bài).`:'')+(sb?` Đã gán mã đề ${sb} cho phiếu vừa quét (mã đề ${sb} hiện có ${bmCnt(e,sb)} bài).`+(diff.length?` ⚠ ${diff.length} phiếu đầy đủ có mã đề tô trên phiếu khác ${sb}: ${diff.join(', ')}. Hãy kiểm tra xem có để nhầm phiếu vào chồng này không.`:''):'');$('#last').hidden=true;$('#lg').innerHTML='';
 for(let i=0;i<fs.length;i++){sm(`Đang xử lý ${i+1}/${fs.length}...`);await new Promise(r=>setTimeout(r,30));
  try{const o=await scanFile(fs[i],i);if(!o){bad.push(fs[i].name+' ('+LASTSZ+')');continue}if(o.full)nf++;if(o.hint)hints.add(o.hint);if(o.auto)autos.add(o.auto);
   if(sb){const rd=o.res.made;if(rd&&rd!=sb)diff.push(o.res.fn+' (phiếu tô '+rd+')');o.res.made=sb}
   if(rmv)o.res.room=rmv;
   {const k=nsb(o.res.sbd||'');if(S.over&&/^\d+$/.test(k)){const od=e.res.filter(x=>nsb(x.sbd)==k);if(od.length){od.forEach(x=>idbDel(x.id));e.res=e.res.filter(x=>nsb(x.sbd)!=k);ow+=od.length}}}e.res.push(o.res);newR.push(o.res);last=o;ok++;licCount(1);vib()}catch(x){bad.push(fs[i].name+' [lỗi: '+(x&&x.message||x)+']')}}
 save();if(sb||rmv)bmRender();window.LASTOW=ow;scanAlert(e,newR);
 if(one&&last){const res=last.res,g=grade(e,res),wn=warns(e,res);$('#last').hidden=false;$('#lsc').textContent=g?fmt(g.t)+' điểm':'Chưa có điểm (thiếu mã đề hoặc đáp án)';
  $('#lin').textContent=`Họ tên ${dn(e,res)||'—'} · Số báo danh ${res.sbd||'—'} · Mã đề ${res.made||'—'} · ${res.fn}`;$('#lim').src=last.url;
  $('#lw').innerHTML=wl(wn.slice(0,8))+(wn.length>8?'<div>… và '+(wn.length-8)+' cảnh báo khác</div>':'');
  $('#lop').onclick=()=>{ORD=srt(e,LS).map(x=>x.r.id);DET=res.id;go('vDet')};
  sm((wn.length?'Đã lưu phiếu, có '+wn.length+' cảnh báo.':'Đã lưu phiếu. Chọn phiếu tiếp theo.')+(last.full?(sb?' Phiếu đầy đủ: đã đọc Số báo danh từ phiếu.':' Phiếu đầy đủ: đã đọc Số báo danh và mã đề từ phiếu.'):(sb?' Phiếu cắt phách: nhập Số báo danh ở mục Xem lại.':' Phiếu cắt phách: nhập Số báo danh và mã đề ở mục Xem lại.'))+bmMsg()+am()+(hints.size?` ⚠ Ảnh có vẻ thuộc mẫu phiếu "${[...hints].join('", "')}" chứ không phải mẫu đã chọn cho bài này, kết quả có thể sai. Hãy chọn lại phiếu mẫu ở mục Xem lại từng phiếu (hoặc đổi loại phiếu của bài).`:''),wn.length||hints.size>0||diff.length>0)}
 else{sm(`Đã nhận ${ok}/${fs.length} phiếu.`+(bad.length?' Không thấy đủ 4 ô vuông đen: '+bad.join(', ')+((S.cs=='vhi')?' (độ nhạy góc "Rất cao": nếu nhận nhầm góc thì hãy chụp lại)':''):'')+(nf?(sb?` ${nf} phiếu đầy đủ: Số báo danh đã đọc từ phiếu, hãy kiểm tra ở mục Xem lại.`:` ${nf} phiếu đầy đủ: Số báo danh và mã đề đã đọc từ phiếu, hãy kiểm tra ở mục Xem lại.`):'')+(ok-nf?(sb?` ${ok-nf} phiếu cắt phách: vào Xem lại để nhập Số báo danh.`:` ${ok-nf} phiếu cắt phách: vào Xem lại để nhập Số báo danh và mã đề.`):'')+bmMsg()+am()+(hints.size?` ⚠ Ảnh có vẻ thuộc mẫu phiếu "${[...hints].join('", "')}" chứ không phải mẫu đã chọn cho bài này, kết quả có thể sai. Hãy chọn lại phiếu mẫu ở mục Xem lại từng phiếu (hoặc đổi loại phiếu của bài).`:''),bad.length||hints.size>0||diff.length>0);
  if(ok)$('#lg').innerHTML='<button class="btn" id="gl">Xem lại kết quả</button>',$('#gl').onclick=()=>go('vList')}}
$('#ff').onchange=ev=>{const fs=[...ev.target.files];ev.target.value='';doScan(fs)};
let CAMS=null,CAMCB=null;
/* âm thanh chụp (tạo bằng WebAudio, không cần file ngoài) */
let AC=null;
const audioInit=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume()}catch(e){}};
const shutter=()=>{try{audioInit();if(!AC)return;const t=AC.currentTime;[0,.11].forEach((d,k)=>{const n=AC.sampleRate*.06|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.5);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=k?1600:2600;f.Q.value=.8;g.gain.value=1.4;s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t+d)})}catch(e){}};

$('#fc').onchange=async ev=>{const fs=[...ev.target.files];ev.target.value='';const cb=CAMCB||doScan;CAMCB=null;
 if(fs.length==1&&/^image/.test(fs[0].type)){try{const bm=await createImageBitmap(fs[0]),k=frameOK(bm);if(bm.close)bm.close();if(!k.ok&&!(await appConfirm('⚠ '+k.why+'\nVẫn chấm ảnh này? (Bấm Hủy để chụp lại)')))return}catch(e){}}
 cb(fs)};
/* camera: điện thoại mở app chụp ảnh của máy, máy tính mở camera trực tiếp */
const closeCam=()=>{clearInterval(window.LIVE);camWakeDrop();_camTorch=false;{const fl=$('#camfl');if(fl)fl.classList.remove('on')}{const lv=$('#camlv');if(lv){lv.textContent='';lv.hidden=true}}if(CAMS){CAMS.getTracks().forEach(t=>t.stop());CAMS=null}$('#camv').srcObject=null;$('#camov').hidden=true;{const t=$('#camtop');if(t)t.hidden=true}{const g=$('#camg');g&&g.classList.remove('ok')}try{if(view=='vMenu'&&R.vMenu)R.vMenu()}catch(x){}};
async function camera(cb){CAMCB=cb;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return $('#fc').click();
 try{CAMS=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:2560},height:{ideal:1920}}});$('#camv').srcObject=CAMS;camFocus(0);camWakeLock();camToolsInit();$('#camov').hidden=false;camLive()}catch(x){$('#fc').click()}}

/* camsnap: xem khối v4 bên dưới */


/* ===== LẤY NÉT, GIỮ SÁNG MÀN HÌNH, ĐÈN FLASH & ĐỔI CAMERA (tham khảo HKN) ===== */
let _camWL=null,_camTorch=false,_camDevs=[],_camDevI=0;
async function camWakeLock(){try{if(!_camWL&&navigator.wakeLock&&navigator.wakeLock.request)_camWL=await navigator.wakeLock.request('screen')}catch(e){}}
function camWakeDrop(){try{if(_camWL){_camWL.release();_camWL=null}}catch(e){}}
async function camToolsInit(){
 const t=camTrack(),fl=$('#camfl'),sw=$('#camsw');_camTorch=false;
 if(fl){fl.classList.remove('on');try{const cp=t&&t.getCapabilities?t.getCapabilities():{};fl.hidden=!cp.torch}catch(e){fl.hidden=true}}
 if(sw){try{const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind=='videoinput');_camDevs=ds.map(d=>d.deviceId);const cur=t&&t.getSettings?t.getSettings().deviceId:'';const idx=_camDevs.indexOf(cur);if(idx>=0)_camDevI=idx;sw.hidden=_camDevs.length<2}catch(e){sw.hidden=true}}
}
const _camFl=$('#camfl');if(_camFl)_camFl.onclick=async()=>{const t=camTrack();if(!t)return;try{_camTorch=!_camTorch;await t.applyConstraints({advanced:[{torch:_camTorch}]});_camFl.classList.toggle('on',_camTorch)}catch(e){_camTorch=false;_camFl.classList.remove('on')}};
const _camSw=$('#camsw');if(_camSw)_camSw.onclick=async()=>{if(_camDevs.length<2)return;_camDevI=(_camDevI+1)%_camDevs.length;const id=_camDevs[_camDevI];
 try{const ns=await navigator.mediaDevices.getUserMedia({video:{deviceId:{exact:id},width:{ideal:1920},height:{ideal:1440}}});if(CAMS)CAMS.getTracks().forEach(x=>x.stop());CAMS=ns;$('#camv').srcObject=ns;camFocus(0);camToolsInit()}catch(e){}};
const camTrack=()=>CAMS&&CAMS.getVideoTracks()[0];
/* single=1: ép lấy nét lại 1 lần (chạm màn hình), xong tự về lấy nét liên tục */
async function camFocus(single){const t=camTrack();if(!t)return;try{const cp=t.getCapabilities?t.getCapabilities():{},fm=cp.focusMode||[];
 if(single&&fm.includes('single-shot')){await t.applyConstraints({advanced:[{focusMode:'single-shot'}]});await new Promise(r=>setTimeout(r,750));setTimeout(()=>camFocus(0),1800)}
 else if(fm.includes('continuous')){await t.applyConstraints({advanced:[{focusMode:'continuous'}]});if(single)await new Promise(r=>setTimeout(r,550))}}catch(e){}}
$('#camv').onclick=()=>camFocus(1);
/* độ nét = phương sai Laplacian trên vùng giữa khung (ảnh thu nhỏ 320x240) */
const sharp=src=>{const W=320,H=240,c=sharp.c||(sharp.c=document.createElement('canvas'));c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});
 const vw=src.videoWidth||src.width,vh=src.videoHeight||src.height,sw=vw*.84,sh=vh*.84;x.drawImage(src,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,W,H);
 const d=x.getImageData(0,0,W,H).data,g=new Float32Array(W*H);for(let i=0;i<W*H;i++)g[i]=d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114;
 let s=0,s2=0,n=0;for(let y=1;y<H-1;y++)for(let q=1;q<W-1;q++){const i=y*W+q,l=4*g[i]-g[i-1]-g[i+1]-g[i-W]-g[i+W];s+=l;s2+=l*l;n++}const m=s/n;return s2/n-m*m};
let SHREF=0;
/* chụp tối đa max khung trong tmo ms, dừng sớm khi đủ nét (>=85% mức nét tốt nhất đã thấy), trả canvas nét nhất */
async function sharpest(v,max=4,tmo=700){let best=null,alt=null,bs=-1,n=0;const t0=Date.now();
 while(n<max&&Date.now()-t0<tmo){const vw=v.videoWidth,vh=v.videoHeight;if(!vw)break;
  const kk=Math.min(1,1400/Math.max(vw,vh)),cw=vw*kk|0,ch=vh*kk|0,c=alt||(alt=document.createElement('canvas'));c.width=cw;c.height=ch;c.getContext('2d').drawImage(v,0,0,cw,ch);
  const s=sharp(c);n++;if(s>bs){bs=s;alt=best;best=c}SHREF=Math.max(SHREF*.97,s);if(bs>=SHREF*.85)break;await new Promise(r=>setTimeout(r,90))}
 return best}

/* ===== KIỂM TRA KHUNG 5 LỚP (tham khảo HKN): đủ 4 góc, không sát mép, không nghiêng (<=9.5°), đủ gần/xa, đúng tỉ lệ ===== */
const DIST_MIN=.48,DIST_MAX=.94;
function frameOK(src){try{const vw=src.videoWidth||src.width,vh=src.videoHeight||src.height,W=Math.min(540,vw),H=Math.round(vh*W/vw),s=frameOK.c||(frameOK.c=document.createElement('canvas'));s.width=W;s.height=H;s.getContext('2d').drawImage(src,0,0,W,H);
 const m=prep(s,true).mk;window.LASTM=m?{pts:m,W,H}:null;if(!m)return{ok:false,why:'chưa thấy đủ 4 ô vuông đen ở 4 góc phiếu'};
 if(m.some(p=>p[0]<W*.012||p[0]>W*.988||p[1]<H*.012||p[1]>H*.988))return{ok:false,why:'phiếu sát mép — đưa trọn 4 góc vào trong khung'};
 const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),T=d(m[0],m[1]),B=d(m[2],m[3]),Lf=d(m[0],m[2]),Rt=d(m[1],m[3]);
 const tilt=(Math.atan2(m[1][1]-m[0][1],m[1][0]-m[0][0])+Math.atan2(m[3][1]-m[2][1],m[3][0]-m[2][0]))*28.64789;
 if(Math.abs(tilt)>9.5)return{ok:false,why:'phiếu đang nghiêng ('+Math.abs(tilt).toFixed(1)+'°) — giữ thẳng song song mặt giấy'};
 if(Math.min(T,B)/Math.max(T,B)<.85||Math.min(Lf,Rt)/Math.max(Lf,Rt)<.85)return{ok:false,why:'phiếu bị chụp xiên — giữ máy song song với mặt phiếu'};
 const wf=(T+B)/2/W;if(wf<DIST_MIN)return{ok:false,why:'đưa điện thoại lại gần hơn một chút (phiếu còn nhỏ)'};if(wf>DIST_MAX)return{ok:false,why:'lùi điện thoại ra xa một chút (phiếu quá sát mép khung)'};
 let okA=true;try{const ar=(Lf+Rt)/(T+B),rt=A=>d(A[2],A[0])/d(A[1],A[0]),cand=[];
  if(FORCE=='cut')cand.push(rt(MK));else if(FORCE=='full')cand.push(rt(MKF));else{cand.push(rt(MK));cand.push(rt(MKF))}
  okA=cand.some(r=>r>0&&Math.abs(ar/r-1)<.16)}catch(e){}
 if(!okA)return{ok:false,why:'chưa thấy trọn phiếu (thiếu góc phiếu) — lùi máy ra xa hơn'};
 return{ok:true,pts:m,W,H,tilt}}catch(e){return{ok:true}}}
/* hiện tình trạng khung ngay trên màn hình camera để căn chỉnh */
function camLive(){clearInterval(window.LIVE);const lv=$('#camlv');lv.hidden=false;
 window.LIVE=setInterval(()=>{const v=$('#camv');if(!CAMS||!v.videoWidth||AUTO)return;
  const k=frameOK(v);window.LASTOK=k.ok;let msg=k.ok?'✅ Đủ 4 góc, đúng tư thế':'⚠ '+k.why,col=k.ok?'#6f6':'#fa0';
  if(k.ok){const sh=sharp(v);SHREF=Math.max(SHREF*.97,sh);if(SHREF>0&&sh<SHREF*.6){msg='📷 Ảnh còn mờ: giữ yên máy hoặc chạm vào màn hình để lấy nét';col='#fa0'}}
  lv.textContent=msg;lv.style.color=col;camGuide()},900)}

/* chấm tự động: chụp liên tục theo chu kỳ, xử lý lần lượt từng ảnh */
let AUTO=null,APRE=false;
