/* ===== 3 PHIẾU MẪU CÀI SẴN (cập nhật thêm bằng file .json) (không sửa / không xoá / không đổi tên) ===== */
SEEDM=window.SEED_META;FIXP=new Set(SEEDM.fixed);
const FIXMSG='🔒 Phiếu cố định: không sửa, không xoá, không đổi tên.';


/* ===== KHOÁ / MỞ KHOÁ PHIẾU (mật khẩu mặc định 123; để trống = không khoá) ===== */
const LOCKMSG_='🔒 Phiếu đã khoá: không sửa, không xoá, không đổi tên. Bấm ổ khoá bên dưới để mở khoá.';
function plkLoad(){let o=null;try{o=JSON.parse(localStorage.getItem('tncham_plock')||'null')}catch(x){}
 if(!o||typeof o!='object')o={};
 const P={pw:typeof o.pw=='string'?o.pw:pwHash('plock','123'),lk:new Set(Array.isArray(o.lk)?o.lk:[...FIXP]),rel:new Set(Array.isArray(o.rel)?o.rel:[])};
 if(P.pw==='')FIXP.forEach(id=>P.rel.add(id));
 return P}
function plkSave(){try{localStorage.setItem('tncham_plock',JSON.stringify({pw:PLK.pw,lk:[...PLK.lk],rel:[...PLK.rel]}))}catch(x){}}
PLK=plkLoad();if(!localStorage.getItem('tncham_plock'))plkSave();
const plkOn=()=>PLK.pw!=='';
const plkOk=p=>pwHash('plock',p)===PLK.pw;

/* hộp nhập mật khẩu (nút xác nhận do mình đặt tên: Khoá / Mở khoá) */
function plkAsk(title,sub,okLab){return new Promise(res=>{const m=$('#md');
 m.innerHTML=`<div class="mb"><h3 style="margin:0 0 4px">${title}</h3>${sub?'<div class="mu" style="margin-bottom:8px">'+sub+'</div>':''}<input id="lkpw" type="password" placeholder="Mật khẩu" autocomplete="off"><div class="row" style="margin-top:14px"><button class="btn g" id="lkx" style="margin:0">Huỷ</button><button class="btn" id="lko" style="margin:0">${okLab}</button></div></div>`;
 m.hidden=false;const done=v=>{m.hidden=true;m.innerHTML='';m.onclick=null;res(v)};
 $('#lkx').onclick=()=>done(null);$('#lko').onclick=()=>done($('#lkpw').value);$('#lkpw').onkeydown=ev=>{if(ev.key=='Enter')done($('#lkpw').value)};m.onclick=ev=>{if(ev.target==m)done(null)};setTimeout(()=>{try{$('#lkpw').focus()}catch(x){}},60)})}
/* khoá / mở khoá 1 phiếu (có hỏi mật khẩu) */

/* nút ổ khoá chung: mở khoá / khoá tất cả phiếu, đổi mật khẩu (để trống = không khoá) */
function plkPanel(){const m=$('#md'),on=plkOn(),cl=()=>{m.hidden=true;m.innerHTML='';m.onclick=null};
 m.innerHTML=`<div class="mb"><h3 style="margin:0 0 4px">🔒 Khoá phiếu</h3><div class="mu" style="margin-bottom:8px">${on?'Phiếu đã khoá không sửa / xoá / đổi tên được (chỉ Xem và Tải về). Nhập mật khẩu hiện tại để khoá, mở khoá hoặc đổi mật khẩu.':'Hiện <b>chưa đặt mật khẩu</b> nên phiếu không bị khoá. Nhập mật khẩu mới bên dưới để bật lại chức năng khoá.'}</div>${on?'<label class="f">Mật khẩu hiện tại</label><input id="lkcur" type="password" autocomplete="off" placeholder="Mặc định: 123"><div class="row" style="margin-top:10px"><button class="btn g" id="lkun" style="margin:0">🔓 Mở khoá tất cả</button><button class="btn" id="lkall" style="margin:0">🔒 Khoá tất cả</button></div>':''}<label class="f" style="margin-top:12px">Đổi mật khẩu</label><input id="lknew" type="password" autocomplete="new-password" placeholder="Mật khẩu mới (để trống = không khoá)"><input id="lknew2" type="password" autocomplete="new-password" placeholder="Nhập lại mật khẩu mới" style="margin-top:6px"><button class="btn g" id="lkchg" style="margin:8px 0 0">Đổi mật khẩu</button><div class="row" style="margin-top:14px"><button class="btn g" id="lkcl" style="margin:0">Đóng</button></div></div>`;
 m.hidden=false;m.onclick=ev=>{if(ev.target==m)cl()};$('#lkcl').onclick=cl;
 const chk=()=>{if(!on)return true;const p=$('#lkcur').value;if(!p){alert('Hãy nhập mật khẩu hiện tại.');return false}if(!plkOk(p)){alert('Sai mật khẩu.');return false}return true};
 if(on){
  $('#lkun').onclick=async()=>{if(!chk())return;if(!(await appConfirm('Mở khoá tất cả phiếu?')))return;PLK.lk.clear();FIXP.forEach(id=>PLK.rel.add(id));plkSave();R.vPapers();cl();msg2('Đã mở khoá tất cả phiếu.')};
  $('#lkall').onclick=async()=>{if(!chk())return;if(!(await appConfirm('Khoá tất cả phiếu?')))return;S.papers.forEach(q=>PLK.lk.add(q.id));plkSave();R.vPapers();cl();msg2('Đã khoá tất cả phiếu.')}}
 $('#lkchg').onclick=async()=>{if(!chk())return;const a=$('#lknew').value,b=$('#lknew2').value;if(a!==b)return alert('Hai lần nhập mật khẩu mới chưa khớp.');
  if(!a){if(!(await appConfirm('Để trống mật khẩu = KHÔNG KHOÁ: tất cả phiếu sẽ sửa / xoá được.\nTiếp tục?')))return;PLK.pw='';FIXP.forEach(id=>PLK.rel.add(id))}
  else PLK.pw=pwHash('plock',a);
  plkSave();R.vPapers();cl();msg2(a?'Đã đổi mật khẩu.':'Đã tắt khoá (mật khẩu để trống).')};
 setTimeout(()=>{try{($('#lkcur')||$('#lknew')).focus()}catch(x){}},60)}
$('#glock').onclick=plkPanel;
let SEEDI=null;const FIXJ={};
const seedImgs=()=>SEEDI||(SEEDI=window.SEED_IMGS);
/* bản cập nhật phiếu cố định do Admin gửi (lưu lại để chốt chặn không trả về bản gốc cũ) */
function fxLoad(){try{return JSON.parse(localStorage.getItem('tncham_fixov')||'{}')}catch(x){return{}}}
function fxSave(o){try{localStorage.setItem('tncham_fixov',JSON.stringify(o))}catch(x){}}

function fixRef(id){if(FIXJ[id])return FIXJ[id];const o=fxLoad()[id],sp=o?o.meta:SEEDM.papers.find(p=>p.id==id);return FIXJ[id]=JSON.stringify(sp)}
/* chốt chặn: 4 phiếu cố định luôn được khôi phục đúng bản chuẩn (kể cả khi bị xoá hoặc bị sửa) */

/* áp dụng bản cập nhật phiếu cố định lấy từ file nhập */

/* ghi ảnh/dữ liệu phiếu vào IndexedDB (chỉ ghi phần còn thiếu) */
async function seedWrite(ids){await DB;const need=[],ov=fxLoad();let ch=false;
 for(const id of ids){if(PLK&&PLK.rel.has(id))continue;const o=ov[id],want=o?o.keys:(SEEDM.keys[id]||[]),miss=[];
  for(const k of want)if((await idbGet(k))===undefined)miss.push(k);
  if(!miss.length)continue;
  if(o){delete ov[id];delete FIXJ[id];ch=true;need.push(...(SEEDM.keys[id]||[]))}  /* mất ảnh bản cập nhật → quay về bản gốc cài sẵn */
  else need.push(...miss)}
 if(ch)fxSave(ov);
 if(!need.length)return false;const I=seedImgs();for(const k of need)if(I[k]!==undefined)await idbSet(k,I[k]);return true}

try{const ov=fxLoad();let ch=false;Object.keys(ov).forEach(id=>{if((ov[id].t||0)<(SEEDM.t||0)){delete ov[id];delete FIXJ[id];ch=true}});if(ch)fxSave(ov)}catch(x){}
const SEEDP=(async()=>{try{
  const fresh=!localStorage.getItem('tncham_seed_pp_v1');if(fresh)localStorage.setItem('tncham_seed_pp_v2','1');
  if(!localStorage.getItem('tncham_seed_pp_v2')){ /* cập nhật 11 phiếu mẫu cho máy đã cài bản cũ */
   fixGuard();const I=seedImgs();
   for(const p of SEEDM.papers){const i=S.papers.findIndex(x=>x.id==p.id);if(i<0)continue;
    if(!FIXP.has(p.id))S.papers[i]=JSON.parse(JSON.stringify(p));
    for(const k of(SEEDM.keys[p.id]||[]))if(I[k]!==undefined)await idbSet(k,I[k])}
   save();localStorage.setItem('tncham_seed_pp_v2','1');SEEDI=null}
 const ids=[];
 if(!localStorage.getItem('tncham_seed_pp_v1')){
  SEEDM.papers.forEach(p=>{if(!S.papers.some(x=>x.id==p.id)){S.papers.push(JSON.parse(JSON.stringify(p)));ids.push(p.id)}});
  localStorage.setItem('tncham_seed_pp_v1','1')}
 if(!localStorage.getItem('tncham_seed_add_v3')){SEEDM.papers.forEach(p=>{if(!S.papers.some(x=>x.id==p.id)){S.papers.push(JSON.parse(JSON.stringify(p)));ids.push(p.id)}});localStorage.setItem('tncham_seed_add_v3','1')}
 if(!localStorage.getItem('tncham_seed_add_v5')){const NEW=["my9nuixenbp","my9nx45zgb5","my9nzp5jl6a","my9ovkm83lp"]; /* thêm phiếu mẫu mới cho máy đã cài bản cũ */
  SEEDM.papers.forEach(p=>{if(NEW.includes(p.id)&&!S.papers.some(x=>x.id==p.id)){S.papers.push(JSON.parse(JSON.stringify(p)));ids.push(p.id)}});
  localStorage.setItem('tncham_seed_add_v5','1')}
 if(!localStorage.getItem('tncham_seed_clean_v4')){const used=new Set();S.exams.forEach(e=>{if(e.type)used.add(e.type);(e.res||[]).forEach(r=>{if(r.pid)used.add(r.pid)})});
  for(const id of ["mwm4va7kn2o", "mwm4xr3z89i", "mwm4zefxamj", "mwm5025496o", "mwm50rotop5", "mwtb8fxuxho", "mwtcbsdn5w4", "mwteefxebhk"]){if(used.has(id))continue;const i=S.papers.findIndex(x=>x.id==id);if(i<0)continue;S.papers.splice(i,1);
   for(const k of['pp_'+id,'pz_'+id,'pf_'+id+'_wi','pf_'+id+'_wp','pf_'+id+'_fi','pf_'+id+'_fp']){try{await idbDel(k)}catch(x){}}}
  localStorage.setItem('tncham_seed_clean_v4','1')}
 fixGuard();save();
 const w=await seedWrite([...new Set([...ids,...SEEDM.fixed])]);SEEDI=null;fixGuard();save();
 if(w&&(view=='vPapers'||view=='vPick')){try{R[view]()}catch(x){}}
}catch(x){}})();

R.vHome();$('#bk').style.display='none';syncFabs('vHome'); /* không gọi setFab ở đây: màn hình đầu là vMain (menu), nút + chỉ hiện khi vào Kiểm tra/Lớp học/Phiếu */
