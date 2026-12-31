/* ===== v4: CHẤM BÀI bằng camera (có 4 ô sáng định vị) – dùng chung chụp từng bài và chụp tự động ===== */
let CAMBUSY=false;
const toast=t=>{if(window.appToast)return window.appToast(t,4000);let d=$('#toast');if(!d){d=document.createElement('div');d.id='toast';document.body.appendChild(d)}d.textContent=t;d.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>d.className='',4000)};
const vib=()=>{if(!S.vib)return;try{if(navigator.vibrate){navigator.vibrate(150);return}const H=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Haptics;if(H&&H.vibrate)H.vibrate({duration:150})}catch(e){}};
const camMsg=(t,bad)=>{if($('#camov').hidden){toast(t);return}const s=$('#camst');s.hidden=false;s.textContent=t;s.style.color=bad?'#fa0':'#fff'};
const AUTOUI=()=>{};
const secLab=s=>s?(+s).toFixed(1)+'s':'Tắt';
/* vị trí 4 ô sáng: theo tỉ lệ 4 ô vuông đen của phiếu (đầy đủ = MKF, cắt phách = MK) và vừa khít khung hình camera */
function gRatio(){const m=exMode(ex()),A=m=='full'?MKF:MK,d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),r=d(A[2],A[0])/d(A[1],A[0]);return r>0.3&&r<3?r:1.2}

$('#camv').addEventListener('loadedmetadata',camGuide);addEventListener('resize',camGuide);
function camIntro(){const m=exMode(ex()),n=m=='cut'?'phần cắt phách':'phiếu';camMsg((S.autoSec||0)>0?`Đưa ${n} vào khung. Khung cam = đang nhận diện, khung xanh = đủ 4 góc, máy tự chụp và chấm. Nhấn Back để dừng.`:`Đưa ${n} vào khung. Khung xanh = đủ 4 góc, máy tự chụp và chấm 1 phiếu rồi hiện kết quả. Nhấn Back để thoát.`)}

/* chấm 1 ảnh từ camera (không theo "chế độ quét mã đề") và báo kết quả ngay trên màn camera */
async function camGrade(fs,auto){const e=ex();if(!e)return '';const l0=e.res[e.res.length-1];await doScan(fs,false);let s;
 if(e.res.length&&e.res[e.res.length-1]!==l0){const r=e.res[e.res.length-1],g=grade(e,r),wn=warns(e,r);window.LASTREC=r;
  s=`✅ Đã chấm: ${dn(e,r)||(r.sbd?'SBD '+r.sbd:'phiếu')} · ${g?fmt(g.t)+' điểm':'chưa có điểm'}${wn.length?' · ⚠ '+wn.length+' cảnh báo':''} · tổng ${e.res.length} bài${window.LASTOW?' · đã ghi đè bài cũ':''}`;if(!auto)camMsg(s)}
 else{s='❌ Không đọc được phiếu (chưa thấy đủ 4 ô vuông đen)'+(S.cs=='vhi'?' — hãy chụp lại':'');if(!auto)camMsg(s,1)}
 return s}


/* chụp tự động: mỗi lần chụp đều lấy nét xong mới chụp */
/* ===== Màn hình sau chụp: ảnh 1 (phiếu + điểm), cửa sổ "Chú ý !!!" (ảnh 2), SỬA -> Xem lại ===== */
/* ===== Tự động quét TẮT: camera tự chụp khi đủ 4 góc, chấm ngay 1 phiếu, hiện màn hình tĩnh, CHƯA lưu vào bài ===== */
async function camOne(a,c){
 if(licRemain()<=0){try{closeCam()}catch(x){}licBlock();return}
 const e=ex(),tok={};
 capPending(a,c);$('#capEd').hidden=true;$('#capSv').hidden=true;CAPV={a,r:null,base:null,imgDone:null,sec:0,cont:false,full:exMode(e)=='full',t:null,pre:true,tok,wait:true};
 $('#capB').hidden=true;
 await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
 if(!CAPV||CAPV.tok!==tok)return;
 try{
  const o=scanCanvas(c,'camera_'+Date.now()+'.jpg',0,true);
  if(!CAPV||CAPV.tok!==tok)return; /* đã bấm Back khi đang xử lý */
  if(!o){CAPV.wait=false;capFail();return}
  if(S.sb&&S.sb.on&&S.sb.code)o.res.made=S.sb.code;if(!(S.sb&&S.sb.on)&&curRoom())o.res.room=curRoom();
  CAPV.r=o.res;CAPV.base=o.base;CAPV.wait=false;capShowScreen();
  CAPV.imgDone=new Promise(res=>{setTimeout(()=>{const cv=CAPV&&CAPV.tok===tok?CAPV.base:null;if(!cv)return res();idbSet(o.res.id,cv.toDataURL('image/jpeg',.7)).then(res)},10)});
 }catch(x){if(CAPV&&CAPV.tok===tok){CAPV.wait=false;capFail(x&&x.message)}}
}
function capFail(m){const md=$('#capMd');md.textContent='Không đọc được phiếu';md.style.color='#d32f2f';$('#capSbd').hidden=true;
 $('#capSc').innerHTML='Chưa thấy đủ 4 ô vuông đen'+(m?' ('+esc(m)+')':'')+'. Bấm quay lại để chụp lại.';$('#capEd').hidden=true;$('#capSv').hidden=true;$('#capB').hidden=false}
/* nút Sửa: lưu phiếu vào bài kiểm tra (có ghi đè nếu đang bật) và mở Xem chi tiết; Quay lại sẽ về camera */
async function capSave(open=true){if(!CAPV||!CAPV.pre||!CAPV.r||CAPV.wait)return;const e=ex(),r=CAPV.r,imgD=CAPV.imgDone;
 const k=nsb(r.sbd||'');let ow=0;
 if(S.over&&/^\d+$/.test(k)){const od=e.res.filter(x=>nsb(x.sbd)==k);if(od.length){od.forEach(x=>idbDel(x.id));e.res=e.res.filter(x=>nsb(x.sbd)!=k);ow=od.length}}
 e.res.push(r);licCount(1);save();window.LASTOW=ow;CAPV.pre=false;
 if(!open){toast('Đã lưu phiếu'+(dn(e,r)?' · '+dn(e,r):'')+' · tổng '+e.res.length+' bài');capDone();return}
 if(imgD)await imgD;
 $('#capS').hidden=true;ORD=[r.id];DET=r.id;go('vDet')}
$('#capEd').onclick=()=>capSave(true);$('#capSv').onclick=()=>capSave(false);
let CAPV=null;
/* chữ điểm giống màn hình gốc: P1, P2 theo từng câu, P3, tổng */
function capScoreLine(e,r,g){if(!g)return 'Chưa có điểm (thiếu mã đề hoặc đáp án)';
 const c1=g.o1.filter(Boolean).length,c3=g.o3.filter(Boolean).length,p2=[];
 for(let q=0;q<e.n2;q++)p2.push(`${g.o2[q].filter(Boolean).length}/4`);
 return `P1: ${c1}/${e.n1} = ${fmt(g.s1)}<br>P2: ${p2.join('; ')} = ${fmt(g.s2)}<br>P3: ${c3}/${e.n3} = ${fmt(g.s3)}<br><b>Tổng điểm: ${fmt(g.t)}</b>`}
function capShowScreen(){const e=ex(),r=CAPV.r,g=grade(e,r),wn=warns(e,r);
 $('#capS').hidden=false;
 const md=$('#capMd');md.textContent='Mã đề '+(r.made||'----');md.style.color=r.made?'#111':'#d32f2f';
 const sb=$('#capSbd');sb.hidden=!CAPV.full;sb.innerHTML=CAPV.full?`Số báo danh <span style="color:${r.sbd?'#111':'#d32f2f'}">${esc(r.sbd||'----')}</span>`:'';
 $('#capSc').innerHTML=capScoreLine(e,r,g);
 $('#capB').hidden=true;$('#capEd').hidden=!CAPV.pre;$('#capSv').hidden=!CAPV.pre;
 const cv=$('#capCv'),no=$('#capNo');no.hidden=true;
 if(CAPV.base){paint(cv,CAPV.base,e,r,g,wn)}
 else idbGet(r.id).then(u=>{if(!u){no.textContent='Không có ảnh phiếu';no.hidden=false;return}
   const im=new Image();im.onload=()=>paint(cv,im,e,r,g,wn);im.src=u});
 window.scrollTo(0,0)}
function capAfter(a,r){const e=ex();if(!e||!r)return;
 const cont=(a.sec||0)>0;
 a.hold=true;CAPV={a,r,sec:a.sec||0,cont,full:exMode(e)=='full',t:null};
 /* chụp xong: chuyển thẳng sang Xem chi tiết của phiếu vừa chấm; bấm Quay lại để về camera */
 $('#capS').hidden=true;$('#camov').hidden=true;ORD=[r.id];DET=r.id;go('vDet');
 if(cont)CAPV.t=setTimeout(capDone,CAPV.sec*1000)}
/* Quay lại màn hình quét (nút ← hoặc Back của điện thoại) */

/* vừa chụp xong: hiện ngay ảnh vừa chụp kèm thông báo đang chấm, rời màn camera ngay (không chờ đọc xong) */
function capPending(a,c){a.hold=true;$('#camov').hidden=true;
 const s=$('#capS'),cv=$('#capCv'),md=$('#capMd');s.hidden=false;
 cv.width=c.width;cv.height=c.height;cv.getContext('2d').drawImage(c,0,0);
 md.textContent='Đang chấm…';md.style.color='#111';
 $('#capSbd').hidden=true;$('#capSc').innerHTML='⏳ Đang đọc phiếu, vui lòng đợi…';
 $('#capB').hidden=true;$('#capNo').hidden=true;window.scrollTo(0,0)}
/* đọc không thành công (hoặc đã dừng chụp tự động): ẩn màn chờ và trả lại camera nếu còn đang chụp */
function capHide(a){$('#capS').hidden=true;a.hold=false;a.busy=0;if(AUTO===a)$('#camov').hidden=false}
/* màn Xem lại: ẩn nút chuyển bài khi đang ở chế độ chụp */
function capSync(){const on=!!CAPV;const pv=$('#pv'),sb=$('#dsbd'),bar=$('#capbar');
 if(pv)pv.parentElement.hidden=on;
 if(bar)bar.hidden=true}
function camMode(e){return (S.sb&&S.sb.on)?'code':rmOn()?'room':'all'}
function camSbRender(){const e=ex(),sel=$('#camsb');if(!sel||!e)return;const ks=bmCodes(e);
 if(S.sb&&S.sb.on&&!ks.includes(S.sb.code)){S.sb.code=ks[0]||'';if(!ks.length)S.sb.on=false}
 const m=camMode(e);
 document.querySelectorAll('#camseg button').forEach(b=>{b.classList.toggle('on',b.dataset.m==m);b.hidden=false});
 sel.hidden=m=='all';sel.title=m=='room'?'Chọn phòng':'Chọn mã đề';
 sel.innerHTML=m=='room'?rmList(e).map(k=>`<option value="${esc(k)}">${esc(k)} · ${rmCnt(e,k)} bài</option>`).join(''):ks.map(k=>`<option value="${esc(k)}">Mã đề ${esc(k)} · ${bmCnt(e,k)} bài</option>`).join('');
 sel.value=m=='room'?curRoom():(S.sb&&ks.includes(S.sb.code))?S.sb.code:(ks[0]||'');
 const rm=$('#camrm');rm.hidden=m!='room';
 if(m=='room'){const inp=$('#camrin'),nm=curRoom();if(document.activeElement!==inp&&inp.value!==(S.rm.name||''))inp.value=S.rm.name||'';
  const nx=nm.replace(/(\d+)(?!.*\d)/,n=>String(+n+1));inp.placeholder=nm&&nx!==nm?'Phòng tiếp theo, VD: '+nx:'VD: Phòng 1'}}
document.querySelectorAll('#camseg button').forEach(b=>b.onclick=()=>{const v=b.dataset.m;
 S.sb=Object.assign({on:false,code:''},S.sb,{on:v=='code'});RM().on=v=='room';
 if(v=='code'){const ks=bmCodes(ex());if(!ks.includes(S.sb.code))S.sb.code=ks[0]||'';if(!ks.length){S.sb.on=false;toast('Bài này chưa có mã đề nào. Hãy thêm đáp án ở mục Đáp án trước.')}}
 save();camSbRender();try{bmRender()}catch(x){}
 if(v=='room'&&!curRoom())toast('Danh sách lớp chưa có số phòng.')});
$('#camsb').onchange=ev=>{if(rmOn()&&!(S.sb&&S.sb.on)){RM().name=ev.target.value;save();camSbRender();try{bmRender()}catch(x){}return}S.sb=Object.assign({on:true,code:''},S.sb,{on:true,code:ev.target.value});RM().on=false;save();camSbRender();try{bmRender()}catch(x){}};
$('#camrin').oninput=ev=>{RM().name=ev.target.value;try{bmRender()}catch(x){}};
$('#camrin').onchange=()=>{RM().name=String(RM().name||'').trim();save();camSbRender();try{bmRender()}catch(x){}};
$('#camrin').onkeydown=ev=>{if(ev.key=='Enter'){ev.preventDefault();$('#camrin').blur()}};
$('#camrnx').onclick=()=>{const e=ex(),nm=curRoom();if(!nm){toast('Hãy nhập số phòng trước.');$('#camrin').focus();return}
 RM().name='';save();$('#camrin').value='';camSbRender();try{bmRender()}catch(x){}toast('Đã xong '+nm+' ('+rmCnt(e,nm)+' bài). Hãy nhập số phòng tiếp theo rồi quét.');$('#camrin').focus()};
/* chấm tự động theo 4 góc phiếu: khi thấy đủ 4 góc và phiếu nét thì tự chụp và chấm; phiếu đó chỉ chấm 1 lần, lấy phiếu ra thì mới chấm phiếu tiếp theo */
function autoBegin(){if(AUTO)return;const e=ex();if(!e)return;const on=!!(S.sb&&S.sb.on);
  if(on&&!S.sb.code){camMsg('Chưa chọn mã đề để quét. Hãy chọn mã đề ở ô dưới màn hình hoặc chọn “Tất cả”.',1);return}
 const sec=S.autoSec||0;
 audioInit();ALQ=[];ALHOLD=false;CAMCB=null;
 const a=AUTO={n:0,okn:0,q:Promise.resolve(),start:e.res.length,end:false,busy:0,armed:true,stable:0,lastT:0,openAt:Date.now(),prevPts:null,sec,last:'',t:null};AUTOUI();
 const REQ_ST=sec?2:3;
 const mode=sec?'Chấm liên tục (mỗi '+secLab(sec)+')':'Chấm từng bài';
 const st=()=>{camSbRender();const on=camMode(ex())=='code';camMsg(`⚡ ${mode} · ${on?'Mã đề '+S.sb.code:(curRoom()?'Phòng '+curRoom():'Tất cả')} · ${sec?`đã chụp và lưu ${a.n} phiếu (sẽ chấm khi mở Xem lại)`:'tự chụp khi đủ 4 góc, chấm ngay 1 phiếu'}`+(a.last?'\n'+a.last:''))};st();
 const lv=$('#camlv');if(lv)lv.hidden=false;
 const tick=async()=>{const v=$('#camv');if(a.busy||a.hold||AUTO!==a||a.end)return;
  if(v&&v.paused&&CAMS){try{v.play().catch(()=>{})}catch(x){}}
  if(!v||!v.videoWidth)return;
  {const e2=ex();if(e2&&camMode(e2)=='room'&&!curRoom()){camMsg('🏫 Danh sách lớp chưa có số phòng. Hãy nhập số phòng cho lớp hoặc chọn “Tất cả”.',1);a.stable=0;a.prevPts=null;return}}
  const k=frameOK(v);window.LASTOK=k.ok;
  let sh=0,msg=k.ok?'✅ Đủ 4 góc, đúng tư thế':'⚠ '+k.why,col=k.ok?'#6f6':'#fa0';
  if(k.ok){sh=sharp(v);SHREF=Math.max(SHREF*.97,sh);if(SHREF>0&&sh<SHREF*.6){msg='📷 Ảnh còn mờ: giữ yên máy hoặc chạm vào màn hình để lấy nét';col='#fa0'}}
  camGuide();
  if(!k.ok){a.stable=0;a.prevPts=null;if(!sec)a.armed=true;if(lv){lv.textContent=msg;lv.style.color=col}camMsg('🔍 Đưa phiếu vào khung để nhận diện'+(a.last?'\n'+a.last:''));return}
  if(sec){if(Date.now()-a.lastT<sec*1000){if(lv){lv.textContent=msg;lv.style.color=col}return}}
  else if(!a.armed){if(lv){lv.textContent=msg;lv.style.color=col}return}
  if(SHREF>0&&sh<SHREF*.6){a.stable=0;a.prevPts=null;if(lv){lv.textContent=msg;lv.style.color=col}return}
  const warmed=(Date.now()-a.openAt)>=700;
  let steady=true;
  if(k.pts&&a.prevPts){let md=0;for(let i=0;i<4;i++){const dd=Math.hypot(k.pts[i][0]-a.prevPts[i][0],k.pts[i][1]-a.prevPts[i][1]);if(dd>md)md=dd}steady=md<=18}
  a.prevPts=k.pts?k.pts.map(p=>[p[0],p[1]]):null;
  if(warmed&&steady)a.stable++;else a.stable=warmed?1:0;
  if(a.stable<REQ_ST){if(lv){lv.textContent=`✓ Đạt chuẩn nét! Giữ yên (${a.stable}/${REQ_ST})...`;lv.style.color='#6f6'}return}
  if(lv){lv.textContent='✓ Đã khoá 4/4 góc — Đang chụp & chấm!';lv.style.color='#6f6'}
  a.busy=1;let c=null;
  if(SHREF>0&&sh<SHREF*.85){await camFocus(1);if(AUTO!==a||a.end){a.busy=0;return}c=await sharpest(v,3,450)}
  else{const vw=v.videoWidth,vh=v.videoHeight,kk=Math.min(1,1680/Math.max(vw,vh));c=document.createElement('canvas');c.width=vw*kk|0;c.height=vh*kk|0;c.getContext('2d').drawImage(v,0,0,c.width,c.height)}
  a.busy=0;
  if(AUTO!==a||a.end||!c)return;
  if(!frameOK(c).ok){a.stable=0;a.prevPts=null;return}
  shutter();a.n++;a.lastT=Date.now();if(!sec)a.armed=false;a.stable=0;a.prevPts=null;st();
  if(!sec){a.hold=true;camOne(a,c);return}
  a.q=a.q.then(()=>new Promise(r=>c.toBlob(r,'image/jpeg',.92))).then(async b=>{if(b)await pendAdd(b);if(AUTO===a)st()})};
 a.t=setInterval(tick,130)}
