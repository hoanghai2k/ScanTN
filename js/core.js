var SEEDM=null,FIXP=null,PLK=null;
const $=s=>document.querySelector(s),sc=(s,i,c)=>s.slice(0,i)+c+s.slice(i+1);
let VER=(window.APP_CONFIG&&APP_CONFIG.version)||'2.0.4';
let S={exams:[],classes:[],papers:[],cur:null,sens:75,inc:true,au:false,autoSec:0,vib:false,wSbd:false,wMd:false,wAns:false,over:false,mg:0,nd:{a:.10,b:.15,c:.60},cs:'vhi'};let EDIT=null;
try{const r=localStorage.getItem('tncham2');if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
{const sa=+S.autoSec;S.autoSec=[0,.5,1,1.5,2,2.5,3,4,5].includes(sa)?sa:0}if(!S.csv2){S.csv2=1;S.cs='vhi'}S.vib=false;S.wSbd=S.wMd=S.wAns=false; /* đã bỏ các mục cài đặt: tự động quét, rung, hộp thoại cảnh báo */
if(!S.mg){try{if(S.sens&&S.sens!=75)S.nd=Object.assign({a:.10,b:.15,c:.60},S.nd,{b:Math.min(.30,Math.max(.10,Math.round((1-S.sens/100-.10)*100)/100))})}catch(e){}S.mg=1}
let _saveTm=null;
const save=()=>{clearTimeout(_saveTm);try{roGuard();fixGuard();localStorage.setItem('tncham2',JSON.stringify(S))}catch(e){msg2('Bộ nhớ đầy, hãy xoá bớt bài cũ.')}};
const saveSoon=()=>{clearTimeout(_saveTm);_saveTm=setTimeout(save,250)};
/* ===== Hộp thoại thông báo / xác nhận / nhập liệu ở giữa màn hình ===== */
const _dlgQ=[];let _dlgOpen=false;
const _dlgTr=t=>typeof tr==='function'?tr(String(t)):String(t);
function _dlgNext(){
 if(_dlgOpen||!_dlgQ.length)return;
 _dlgOpen=true;
 const it=_dlgQ.shift(),ov=document.createElement('div');
 ov.id='dlgov';ov.setAttribute('role',it.k==='alert'?'alertdialog':'dialog');ov.setAttribute('aria-modal','true');
 const tt=it.title||(it.k==='confirm'?'Xác nhận':it.k==='prompt'?'Nhập thông tin':'Thông báo');
 const escH=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
 ov.innerHTML=`<div class="dlgbox"><div class="dlgti">${escH(_dlgTr(tt))}</div><div class="dlgmsg">${escH(_dlgTr(it.msg))}</div>${it.k==='prompt'?`<input id="dlginp" type="text" value="${escH(it.def||'')}">`:''}<div class="dlgft">${it.k==='alert'?'':`<button type="button" class="btn g" id="dlgno">${escH(_dlgTr('Huỷ'))}</button>`}<button type="button" class="btn${it.danger?' r':''}" id="dlgok">${escH(_dlgTr('OK'))}</button></div></div>`;
 document.body.appendChild(ov);
 const close=val=>{document.removeEventListener('keydown',onKey);ov.remove();_dlgOpen=false;it.res(val);_dlgNext()};
 const okBtn=ov.querySelector('#dlgok'),noBtn=ov.querySelector('#dlgno'),inp=ov.querySelector('#dlginp');
 const okAct=()=>close(it.k==='prompt'?(inp?inp.value:''):true);
 const noAct=()=>close(it.k==='prompt'?null:false);
 const onKey=ev=>{if(ev.key==='Escape'){ev.preventDefault();it.k==='alert'?close(undefined):noAct()}else if(ev.key==='Enter'&&(it.k==='alert'||inp)){ev.preventDefault();okAct()}};
 okBtn.onclick=()=>it.k==='alert'?close(undefined):okAct();
 if(noBtn)noBtn.onclick=noAct;
 ov.onclick=ev=>{if(ev.target===ov)it.k==='alert'?close(undefined):noAct()};
 ov._cancel=()=>it.k==='alert'?close(undefined):noAct();
 document.addEventListener('keydown',onKey);
 setTimeout(()=>{try{if(inp){inp.focus();inp.select()}else okBtn.focus()}catch(e){}},30);
}
function appAlert(msg,title){return new Promise(res=>{_dlgQ.push({k:'alert',msg:msg==null?'':String(msg),title,res});_dlgNext()})}
function appConfirm(msg,opts){const o=opts||{};return new Promise(res=>{_dlgQ.push({k:'confirm',msg:msg==null?'':String(msg),title:o.title,danger:o.danger!==undefined?o.danger:/\bxo[aá]\b|\bxóa\b/i.test(String(msg||'')),res});_dlgNext()})}
function appPrompt(msg,def,title){return new Promise(res=>{_dlgQ.push({k:'prompt',msg:msg==null?'':String(msg),def:def==null?'':String(def),title,res});_dlgNext()})}
window.appAlert=appAlert;window.appConfirm=appConfirm;window.appPrompt=appPrompt;
window.alert=m=>{appAlert(m)};
const msg2=t=>appAlert(t);
const DB=new Promise(r=>{try{const q=indexedDB.open('tn2',1);q.onupgradeneeded=()=>q.result.createObjectStore('img');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
const idbSet=(k,v)=>new Promise(async r=>{try{const db=await DB;if(!db)return r(false);const tx=db.transaction('img','readwrite');tx.oncomplete=()=>r(true);tx.onerror=tx.onabort=()=>r(false);tx.objectStore('img').put(v,k)}catch(e){r(false)}});
const idbDel=k=>new Promise(async r=>{try{const db=await DB;if(!db)return r(false);const tx=db.transaction('img','readwrite');tx.oncomplete=()=>r(true);tx.onerror=tx.onabort=()=>r(false);tx.objectStore('img').delete(k)}catch(e){r(false)}});
/* dọn dữ liệu cũ 1 lần: bài kiểm tra, lớp học, giấy thi (giữ nguyên Mẫu, Giới thiệu, Group) */
(()=>{try{if(localStorage.getItem('tncham_clean_v3'))return;S.exams=[];S.classes=[];S.papers=[];S.cur=null;localStorage.removeItem('tncham_seed');DB.then(db=>{try{db&&db.transaction('img','readwrite').objectStore('img').clear()}catch(e){}});save();localStorage.setItem('tncham_clean_v3','1')}catch(e){}})();
const idbGet=k=>new Promise(async r=>{try{const q=(await DB).transaction('img').objectStore('img').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()}catch(e){r()}});
const ex=()=>S.exams.find(e=>e.id==S.cur);
const fmt=x=>(Math.round(x*100)/100).toString().replace('.',',');

/* điều hướng */
const TTM='ScanTN - Chấm thi Trắc nghiệm<small class="slg">Chấm nhanh · Chính xác · Tiết kiệm thời gian</small><small class="slg verln">Version <span class="ver">'+VER+'</span></small>';
const PAR={vLic:'vMain',vCus:'vSettings',vNew:'vHome',vPick:'vNew',vClasses:'vMain',vHome:'vMain',vSettings:'vMain',vSamples:'vMain',vPapers:'vMain',vShare:'vMain',vPhoto:'vMain',vClass:'vClasses',vMenu:'vHome',vKey:'vMenu',vKeyEd:'vKey',vScan:'vMenu',vList:'vMenu',vDet:'vList',vStat:'vMenu',vStat2:'vStat',vNd:'vSettings',vXemLai:'vSettings'};
const TT={vMain:'Chấm thi trắc nghiệm',vLic:'Kích hoạt',vCus:'Giao diện app',vXemLai:'Mục hiển thị bài kiểm tra',vHome:'Kiểm tra',vClasses:'Lớp học',vSamples:'Mẫu file Excel',vPapers:'Phiếu trả lời',vShare:'Chia sẻ và nhận dữ liệu',vPhoto:'Chia sẻ ảnh phiếu',vKeyEd:'Mã đề',vNew:'Tạo bài mới',vPick:'Chọn phiếu',vKey:'Đáp án',vScan:'Quét ảnh',vSettings:'Cài đặt',vNd:'Nhận dạng ô tô',vList:'Xem lại',vDet:'Chi tiết bài',vStat:'Thống kê',vStat2:'Thống kê'};
let view='vMain',R={};const TOP=['vMain'];
let FAB=null;const setFab=(fn,t)=>{FAB=fn;$('#fab').hidden=!fn;$('#fab').title=t||'Thêm'};$('#fab').onclick=()=>FAB&&FAB();
const MOBILE=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
function go(v){if(v=='vScan'&&isRO(S.cur&&ex())){roMsg();return}if(v=='vNew'&&EDIT&&isRO(S.exams.find(x=>x.id==EDIT))){EDIT=null;roMsg();return}view=v;if(v!='vNew'&&v!='vPick')KEEP=false;try{useLay(S.cur&&ex())}catch(x){}
 document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id==v));
 document.querySelector('main').classList.toggle('wide',v=='vDet');document.querySelector('main').classList.toggle('wp',v=='vPapers');$('#bk').style.display=v=='vMain'?'none':'';
 if(v=='vMenu')$('#ti').innerHTML=exLab(ex());else if(v=='vMain')$('#ti').innerHTML=TTM;else $('#ti').textContent=v=='vClass'?cls(CC).name:TT[v];FAB=null;$('#fab').hidden=true;const fb=FABS[v];if(fb)setFab(fb[0],fb[1]);R[v]&&R[v]();applyRO();syncFabs(v);scrollTo(0,0)}
const goBack=()=>CAPV?capDone():PCLS&&view=='vClasses'?pclsBack():go(view=='vMenu'?MB:view=='vNew'&&NC&&cls(NC)?'vClass':view=='vList'&&QF?'vStat2':PAR[view]);$('#bk').onclick=goBack;
/* nút Back của điện thoại (trình duyệt/PWA): quay lại màn hình trước thay vì thoát; ở Trang chủ thì mới thoát */
if(MOBILE){const keep=()=>history.pushState({a:2},'');history.replaceState({a:1},'');keep();
 addEventListener('popstate',()=>{
  if(document.getElementById('dlgov')){document.getElementById('dlgov')._cancel();return keep()}
  if($('#drp').classList.contains('on')){drClose();return keep()}
  if(!$('#md').hidden){$('#md').click();return keep()}
  if(!$('#camov').hidden){(AUTO?autoStop():closeCam());return keep()}
  if(!TOP.includes(view)){keep();return goBack()}
  if(view!='vMain'){keep();return go('vMain')}
  history.back()})}

/* menu trượt */
const DRI=[['vHome','📝','Kiểm tra'],['vClasses','👥','Lớp học'],['vSettings','⚙️','Cài đặt'],['vSamples','📎','Mẫu file Excel'],['vPapers','📄','Phiếu trả lời'],['vShare','🔄','Chia sẻ và nhận data'],['vPhoto','📷','Chia sẻ ảnh phiếu']];
const secOf=v=>v=='vClass'?'vClasses':TOP.includes(v)?v:(MB=='vClass'?'vClasses':'vHome');
function drOpen(){$('#drp').innerHTML=`<div class="drh"><img data-img="icon"><div style="font-size:19px;margin-top:10px">Chấm thi trắc nghiệm</div><div style="font-size:13px;opacity:.9">Version ${VER}</div></div>`+DRI.map(d=>`<div class="dri${secOf(view)==d[0]?' on':''}" data-v="${d[0]}"><span>${d[1]}</span><span>${d[2]}</span></div>`).join('');
 $('#drp img').src=IMG.icon;$('#drp').classList.add('on');$('#dro').classList.add('on')}
const drClose=()=>{$('#drp').classList.remove('on');$('#dro').classList.remove('on')};
$('#mn0').onclick=drOpen;$('#dro').onclick=drClose;
$('#drp').onclick=ev=>{const d=ev.target.closest('.dri');if(!d)return;drClose();EDIT=null;go(d.dataset.v)};
document.querySelectorAll('.ver').forEach(i=>i.textContent=VER);
document.querySelectorAll('[data-img]').forEach(i=>i.src=IMG[i.dataset.img]);document.querySelectorAll('.ver').forEach(i=>i.textContent=VER);
/* nút Back của Android (Capacitor): lấy plugin App bằng registerPlugin nên chạy được cả khi không dùng bundler.
   Cần đã cài @capacitor/app và chạy `npx cap sync`. Có plugin thì JS xử lý hết, WebView không tự thoát app */
(()=>{const C=window.Capacitor;if(!(C&&C.isNativePlatform&&C.isNativePlatform()))return;
 let AP=null;try{AP=(C.Plugins&&C.Plugins.App)||(C.registerPlugin&&C.registerPlugin('App'))}catch(e){}
 if(!AP||typeof AP.addListener!=='function')return;
 AP.addListener('backButton',()=>{
  if(document.getElementById('dlgov')){document.getElementById('dlgov')._cancel();return}
  if(document.getElementById('cfm')&&document.getElementById('cfm').classList.contains('on')){document.getElementById('cfm').classList.remove('on');return}
  if($('#drp').classList.contains('on'))return drClose();
  if(!$('#md').hidden)return $('#md').click();
  if(!$('#camov').hidden)return (AUTO?autoStop():closeCam());
  if(!TOP.includes(view))return goBack();
  if(view!='vMain')return go('vMain');
  AP.exitApp();
 });
})();

/* ngày, lớp, học sinh */
const pad=n=>String(n).padStart(2,'0'),fd=d=>pad(d.getDate())+'-'+pad(d.getMonth()+1)+'-'+d.getFullYear(),today=()=>fd(new Date());
const pdate=t=>{const m=/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/.exec(String(t).trim());if(!m)return null;const d=+m[1],mo=+m[2],y=+m[3],x=new Date(y,mo-1,d);if(x.getFullYear()!=y||x.getMonth()!=mo-1||x.getDate()!=d)return null;return pad(d)+'-'+pad(mo)+'-'+y};
const dkey=t=>{const m=/^(\d+)-(\d+)-(\d+)$/.exec(t||'');return m?+m[3]*10000+ +m[2]*100+ +m[1]:0};
const ets=e=>e.ts||parseInt(e.id,36)||0,edate=e=>e.date||(ets(e)?fd(new Date(ets(e))):''),byDate=(a,b)=>dkey(edate(a))-dkey(edate(b))||ets(a)-ets(b);
/* đã bỏ chức năng nhóm phiếu: bài cũ từng lấy kiểu phiếu 'đầy đủ' theo nhóm HSG thì giữ lại thành kiểu phiếu của bài */
if(!S.grGone){S.grGone=1;const hs=new Set(['h4','h3'].filter(k=>!(S.grDel||[]).includes(k)));(S.groups||[]).forEach(g=>{if(g&&g.hsg)hs.add(g.k)});
 S.exams.forEach(e=>{if(e.mode)return;const p=S.papers.find(x=>x.id==e.type);if(p&&p.grp&&hs.has(p.grp))e.mode='full'});
 S.papers.forEach(p=>{delete p.grp});delete S.groups;delete S.grOv;delete S.grDel;delete S.grMig;try{save()}catch(x){}}
const PTS={bgd2025:'Phiếu gốc BGD-2025 (4MĐ)'},PT=PTS.bgd2025,ptn=e=>{const p=S.papers.find(x=>x.id==e.type);return p?p.name:PTS[e.type]||(e.type===''?'(Chưa chọn)':e.tn||PT)};
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const cls=id=>S.classes.find(c=>c.id==id),nsb=t=>String(t==null?'':t).trim().replace(/^0+(?=\d)/,'');
const lookup=(e,sbd)=>{const c=e.cls&&cls(e.cls),k=nsb(sbd);if(!c||!k)return'';const s=c.students.find(x=>nsb(x.sbd)==k);return s?s.name:''};
const dn=(e,r)=>r.name||lookup(e,r.sbd);
const dupSbd=(e,r)=>{const k=nsb(r.sbd);return /^\d+$/.test(k)&&e.res.some(x=>x!==r&&nsb(x.sbd)==k)};
const wlg=wn=>{let h=wn.filter(x=>x.k==0).map(x=>`<div style="color:var(--bl)">⚠ ${x.m}</div>`).join('');const G=new Map();const add=(g,p,n)=>{if(!G.has(g))G.set(g,{1:[],2:[],3:[]});G.get(g)[p].push(n)};
 wn.forEach(x=>{if(x.k==1||x.k==3)add(x.g,x.k,x.n);else if(x.k==2)x.ys.forEach(([g,n])=>add(g,2,n))});
 G.forEach((v,g)=>{h+=`<div style="margin-top:4px">⚠ ${g} :`+[1,2,3].filter(p=>v[p].length).map(p=>`<div style="padding-left:18px">Phần ${p}: ${v[p].join(', ')}</div>`).join('')+'</div>'});return h};
const wl=wn=>wn.map(x=>`<div${x.k==0?' style="color:var(--bl)"':''}>⚠ ${x.m}</div>`).join('');
let MB='vHome',CC=null,CT='e',NC=null,LMD=4,KEEP=false,COPY=null,KE=null,XHS='da',XHQ='',XCS='da',XCQ='';
const clsSorted=()=>[...S.classes].sort((a,b)=>a.name.localeCompare(b.name,'vi',{numeric:true,sensitivity:'base'}));
const toIso=t=>{const m=/^(\d+)-(\d+)-(\d+)$/.exec(t||'');return m?m[3]+'-'+pad(+m[2])+'-'+pad(+m[1]):''},fromIso=v=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||'');return m?m[3]+'-'+m[2]+'-'+m[1]:''};
const skey=t=>{t=String(t||'').trim();return t?(/^\d+$/.test(t)?[0,+t,'']:[1,0,t]):[2,0,'']};
const sortStu=c=>c.students.sort((a,b)=>{const x=skey(a.sbd),y=skey(b.sbd);return x[0]-y[0]||x[1]-y[1]||x[2].localeCompare(y[2],'vi')||a.name.localeCompare(b.name,'vi')});
function modal(title,fs,ok,del,pre,extra){const m=$('#md');
 m.innerHTML=`<div class="mb"><h3 style="margin:0 0 8px">${title}</h3>${pre||''}${fs.map((f,i)=>`<label class="f">${f.l}</label><input id="mf${i}" value="${esc(f.v)}"${f.m?` inputmode="${f.m}"`:''}>`).join('')}${extra?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px"><button class="btn g" id="mc" style="margin:0">Huỷ</button><button class="btn" id="mo" style="margin:0">Lưu</button><button class="btn r" id="mdl" style="margin:0">Xoá</button><button class="btn g" id="mx" style="margin:0">⬇ ${extra.l}</button></div>`:`<div class="row" style="margin-top:14px"><button class="btn g" id="mc" style="margin:0">Huỷ</button><button class="btn" id="mo" style="margin:0">Lưu</button></div>${del?'<button class="btn r" id="mdl" style="margin:10px 0 0">Xoá</button>':''}`}</div>`;m.hidden=false;
 const cl=()=>{m.hidden=true;m.innerHTML=''};$('#mc').onclick=cl;m.onclick=ev=>{if(ev.target==m)cl()};
 $('#mo').onclick=()=>{if(ok(fs.map((f,i)=>$('#mf'+i).value.trim()))!==false)cl()};
 if(extra)$('#mx').onclick=extra.fn;if(del)$('#mdl').onclick=async()=>{if(await appConfirm('Xoá mục này?')){del();cl()}};setTimeout(()=>{const f=$('#mf0');f&&f.focus()},50)}

/* Trang chủ + tạo bài */
function nrm(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase()}
function clsExSorted(A){A=[...A];const q=nrm(XCQ.trim());if(q)A=A.filter(e=>nrm(e.name).includes(q));
 const nm=(a,b)=>String(a.name||'').localeCompare(String(b.name||''),'vi',{numeric:true,sensitivity:'base'});
 if(XCS=='da')A.sort(byDate);else if(XCS=='dd')A.sort((a,b)=>byDate(b,a));else if(XCS=='na')A.sort(nm);else A.sort((a,b)=>nm(b,a));return A}
function exSorted(){let A=[...S.exams];const q=nrm(XHQ.trim());if(q)A=A.filter(e=>nrm(e.name).includes(q));
 const nm=(a,b)=>String(a.name||'').localeCompare(String(b.name||''),'vi',{numeric:true,sensitivity:'base'});
 if(XHS=='da')A.sort(byDate);else if(XHS=='dd')A.sort((a,b)=>byDate(b,a));else if(XHS=='na')A.sort(nm);else A.sort((a,b)=>nm(b,a));return A}
const exSoCau=e=>(+e.n1||0)+(+e.n2||0)+(+e.n3||0);
R.vMain=()=>{try{licBadge()}catch(x){}document.querySelectorAll('#mmg .mmb,.verfoot .gearbtn').forEach(x=>x.onclick=()=>{EDIT=null;go(x.dataset.v)})};
R.vHome=()=>{$('#exl').innerHTML=exSorted().map(e=>{const c=e.cls&&cls(e.cls);return`<div class="cd it" data-id="${e.id}"><div class="ic">📝</div><div style="flex:1;min-width:0"><b>${exLab(e)}</b><div class="xg"><div class="mu">Lớp: ${c?esc(c.name):'(Trống)'}</div><div class="mu">Loại phiếu: <span class="xv">${ptn(e)}</span></div><div class="mu">Số mã đề: ${Object.keys(e.codes).length}&nbsp;&nbsp;&nbsp;Số câu: <span class="xv">${exSoCau(e)}</span></div><div class="mu">Bài đã chấm: <span class="xv">${e.res.length}</span></div><div class="mu">Ngày tạo: ${edate(e)}</div></div></div></div>`}).join('')||`<p class="mu">${XHQ.trim()?'Không tìm thấy bài nào.':'Chưa có bài thi nào. Bấm nút + để tạo bài mới.'}</p>`};
const mdSel=()=>+document.querySelector('input[name=md]:checked').value;
const fillLt=keep=>{const m=mdSel(),e=EDIT&&S.exams.find(x=>x.id==EDIT);
  const pm=S.papers.filter(q=>q.md==m);
  $('#lt').innerHTML='<option value="">— Chọn loại phiếu —</option>'+(m==4&&e&&e.type=='bgd2025'?`<option value="bgd2025">${PTS.bgd2025}</option>`:'')+pm.map(q=>`<option value="${q.id}">${esc(q.name)}</option>`).join('');
  $('#lt').value=[...$('#lt').options].some(o=>o.value==keep)?keep:''};
const MX1=40,MX2=16,MX3=12;
const capOf=id=>{const p=S.papers.find(x=>x.id==id),l=p&&p.lay;return l?[l.p1.length,l.p2.length,l.p3m.length]:[40,8,6]};
const newTot=()=>{const v=i=>parseFloat($(i).value)||0,K=capOf($('#lt').value),c=(i,m)=>Math.max(0,Math.min(m,Math.round(v(i))));return Math.round(((c('#n1',K[0])>0?v('#t1'):0)+c('#n2',K[1])*v('#a4')+(c('#n3',K[2])>0?v('#t3'):0))*100)/100};
const upTot=()=>{const K=capOf($('#lt').value);['#n1','#n2','#n3'].forEach((i,x)=>{const lb=$(i).previousElementSibling;if(lb)lb.textContent='Số câu (≤'+K[x]+')'});$('#tot').textContent=fmt(newTot())};
['#n1','#t1','#n2','#a1','#a2','#a3','#a4','#n3','#t3'].forEach(i=>$(i).oninput=upTot);
document.querySelectorAll('input[name=md]').forEach(r=>r.onchange=()=>{LMD=+r.value;fillLt('');upTot()});$('#lt').onchange=upTot;
const lockType=lock=>{const pm=document.querySelector('input[name=pm]');
 /* khi sửa bài: chỉ cố định KIỂU PHIẾU (cắt phách / đầy đủ); số mã đề, loại phiếu vẫn đổi được */
 document.querySelectorAll('input[name=md],#lt').forEach(x=>x.disabled=false);
 document.querySelectorAll('input[name=pm]').forEach(x=>x.disabled=lock);
 [pm.closest('.hr')].forEach(x=>{x.style.opacity=lock?'.45':'';x.style.pointerEvents=lock?'none':''});
 const nt=$('#pmnote');if(nt)nt.hidden=!lock};
/* câu người dùng sửa tay: r.me = {"1.q":1,"2.q.i":1,"3.q":1}; khi đọc lại theo phiếu khác thì giữ các câu này */
const manKey=(r,k)=>{(r.me=r.me||{})[k]=1};
const manN=r=>r&&r.me?Object.keys(r.me).length:0;
const manOld=r=>({p1:r.p1,p2:r.p2,p3:r.p3,me:r.me});
const keepMan=(r,old)=>{let ok=0,drop=0;const me={};
 for(const k in(old.me||{})){const a=k.split('.'),p=a[0],q=+a[1];
  if(p=='1'&&old.p1&&q<r.p1.length&&old.p1[q]!=null){r.p1=sc(r.p1,q,old.p1[q]);me[k]=1;ok++}
  else if(p=='2'&&old.p2&&old.p2[q]&&q<r.p2.length){const i=+a[2];r.p2[q]=sc(r.p2[q],i,old.p2[q][i]);me[k]=1;ok++}
  else if(p=='3'&&old.p3&&q<r.p3.length&&old.p3[q]!=null){r.p3[q]=old.p3[q];me[k]=1;ok++}
  else drop++}
 if(ok)r.me=me;else delete r.me;return{ok,drop}};
/* đọc lại toàn bộ bài đã chấm theo mẫu phiếu mới (dùng lại ảnh đã lưu), giữ nguyên kiểu phiếu của bài */
async function rereadExam(o,q,mdChg,keep){let ok=0,fail=0,kept=0,drop=0;
 for(const r of o.res){
  try{const u=await idbGet(r.id);if(!u){fail++;continue}
   const im=await new Promise((a,b)=>{const i=new Image();i.onload=()=>a(i);i.onerror=b;i.src=u}),c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);
   setLayout(layOf(q,modeOf(q,o)));const t=proc(c);if(!t){fail++;continue}
   const old=manOld(r);Object.assign(r,decode(t.vals,NDP().t));r.pid=q.id;r.full=t.full?1:0;if(keep){const m=keepMan(r,old);kept+=m.ok;drop+=m.drop}else delete r.me;
   if(t.full){const h=hdRes(o,decHd(t.vals.hd,NDP().t));r.hs=h.hs;r.hm=h.hm;if(!r.sbd)r.sbd=h.sbd;if((mdChg&&h.made)||!r.made)r.made=h.made}else{delete r.hs;delete r.hm}
   idbSet(r.id,t.base.toDataURL('image/jpeg',.7));ok++}catch(x){fail++}}
 try{useLay(o)}catch(x){}
 return{ok,fail,kept,drop}}
R.vNew=()=>{const e=EDIT&&S.exams.find(x=>x.id==EDIT),s=e||(COPY&&S.exams.includes(COPY)?COPY:null),set=(i,v)=>$(i).value=v;
 if(KEEP){mpLab();KEEP=false;$('#ti').textContent=e?'Sửa bài thi':s?'Sao chép bài':'Tạo bài mới';lockType(!!e);upTot();return}
 MPS.v=undefined;mpLab();set('#nn',e?e.name:'');set('#n1',s?s.n1:18);set('#t1',s?s.t1:4.5);set('#n2',s?s.n2:4);[1,2,3,4].forEach(i=>set('#a'+i,s?s.p2[i-1]:[0.1,0.25,0.5,1][i-1]));set('#n3',s?s.n3:6);set('#t3',s?s.t3:1.5);
 if(s){const pp=S.papers.find(x=>x.id==s.type);LMD=pp?+pp.md:4}
 document.querySelectorAll('input[name=md]').forEach(r=>r.checked=(+r.value==LMD));{const pm=s?exMode(s):'full';document.querySelectorAll('input[name=pm]').forEach(r=>r.checked=(r.value==pm))}fillLt(s?s.type:'');
 $('#lp').innerHTML='<option value="">— Để trống —</option>'+clsSorted().map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');set('#lp',s?(s.cls&&cls(s.cls)?s.cls:''):(NC&&cls(NC)?NC:''));set('#nd',toIso(s?edate(s):today()));
 $('#cr').textContent=e?'Lưu thay đổi':'Tạo bài';$('#ti').textContent=e?'Sửa bài thi':s?'Sao chép bài':'Tạo bài mới';lockType(!!e);upTot()};
R.vPick=()=>{const m=mdSel(),L=S.papers.filter(q=>q.md==m);
 $('#pkl').innerHTML=L.length?L.map(q=>`<div class="cd pk"><img alt=""><div class="row"><span class="pkn">${esc(q.name)}</span><button class="btn" data-id="${q.id}" style="flex:none;margin:0;padding:10px 26px">CHỌN</button></div></div>`).join(''):`<p class="mu">Chưa có phiếu mã đề ${m} số. Vào mục "Phiếu trả lời" để thêm phiếu.</p>`;
 L.forEach((q,i)=>idbGet('pp_'+q.id).then(u=>{const im=document.querySelectorAll('#pkl .pk img')[i];if(!im)return;if(u)im.src=u;else im.style.display='none'}))};
$('#vPick').onclick=ev=>{const b=ev.target.closest('button[data-id]');if(!b)return;$('#lt').value=b.dataset.id;KEEP=true;go('vNew')};
$('#cr').onclick=async()=>{const v=i=>parseFloat($(i).value)||0,cl=(x,m)=>Math.max(0,Math.min(m,Math.round(x))),d=pdate(fromIso($('#nd').value));
 if(!d)return alert('Ngày tạo không hợp lệ. Hãy chọn lại ngày tạo.');
 const e={id:Date.now().toString(36),ts:Date.now(),name:$('#nn').value.trim()||'Bài mới',n1:cl(v('#n1'),capOf($('#lt').value)[0]),t1:v('#t1'),n2:cl(v('#n2'),capOf($('#lt').value)[1]),p2:[v('#a1'),v('#a2'),v('#a3'),v('#a4')],n3:cl(v('#n3'),capOf($('#lt').value)[2]),t3:v('#t3'),type:$('#lt').value,tn:$('#lt').value?$('#lt').selectedOptions[0].text:'',mode:(document.querySelector('input[name=pm]:checked')||{}).value||'full',cls:$('#lp').value,date:d,codes:{},res:[],map:MPS.v||undefined};
 if(!(e.n1+e.n2+e.n3))return alert('Bài thi phải có ít nhất 1 câu.');
 const tot=newTot();if(tot!==10&&tot!==20&&!(await appConfirm('Tổng điểm là '+fmt(tot)+' !!!')))return;
 if(EDIT){const o=S.exams.find(x=>x.id==EDIT);if(o.ro){EDIT=null;return roMsg()}
  if(!e.type&&o.type)return alert('Hãy chọn loại phiếu.');
  const q=S.papers.find(x=>x.id==e.type),op=S.papers.find(x=>x.id==o.type),chg=e.type!==o.type,rd=!!(chg&&q&&q.lay&&o.res.length),mdChg=!!(op&&q&&op.md!=q.md);
  if(rd&&!(await appConfirm('Đổi loại phiếu: '+o.res.length+' bài đã chấm sẽ được đọc lại từ ảnh theo phiếu mới. Tiếp tục?')))return;
   const nMan=rd?o.res.reduce((a,r)=>a+manN(r),0):0,keepM=nMan?(await appConfirm('Có '+nMan+' câu đã được sửa tay ở '+o.res.filter(r=>manN(r)).length+' bài.\n\nBấm OK để GIỮ các câu đã sửa tay (khuyên dùng).\nBấm Huỷ để đọc lại toàn bộ theo phiếu mới (xoá các câu sửa tay).')):false;
  const m0=exMode(o);if(!o.mode&&m0)o.mode=m0; /* kiểu phiếu giữ nguyên */
  ['name','cls','date','n1','t1','n2','p2','n3','t3','type','tn'].forEach(k=>o[k]=e[k]);if(MPS.v!==undefined){if(MPS.v)o.map=MPS.v;else delete o.map}gocSync(o);
  let rs=null;
  if(rd){const b=$('#cr'),t0=b.textContent;b.disabled=true;b.textContent='Đang chấm lại…';try{rs=await rereadExam(o,q,mdChg,keepM)}finally{b.disabled=false;b.textContent=t0}}
  EDIT=null;save();go('vHome');
  if(rs&&(rs.fail||rs.drop))setTimeout(()=>alert('Đã cập nhật '+rs.ok+' bài.'+(rs.kept?' Giữ lại '+rs.kept+' câu sửa tay.':'')+(rs.drop?' '+rs.drop+' câu sửa tay không áp dụng được vì phiếu mới có ít câu hơn.':'')+(rs.fail?' '+rs.fail+' bài không đọc lại được (mất ảnh hoặc không nhận ra phiếu), giữ nguyên kết quả cũ.':'')),50);
  return}S.exams.push(e);gocSync(e);S.cur=e.id;save();MB=NC&&cls(NC)?'vClass':'vHome';NC=null;go('vMenu')};
R.vMenu=()=>{const e=ex();
 $('#mn').innerHTML=[['vKey','🔑','Đáp án'],['vCam','📷','Chấm bài'],['vScan','🖼️','Quét ảnh'],['vList','📋','Xem lại ('+e.res.length+')'],['vStat','📊',(LICTRIAL()?'🔒 ':'')+'Thống kê']].filter(m=>m[0]!='vCam'||S.mnCham!==false).map(m=>`<div class="cd it" data-v="${m[0]}"><div class="ic">${m[1]}</div><b>${m[2]}</b></div>`).join('');
 document.querySelectorAll('#mn .it').forEach(d=>d.onclick=()=>d.dataset.v=='vCam'?gradeCam():go(d.dataset.v));
};

/* danh sách lớp */
R.vClasses=()=>{const cq=nrm($('#clq').value.trim());$('#cll').innerHTML=clsSorted().filter(c=>!cq||nrm(c.name).includes(cq)).map(c=>{const n=S.exams.filter(e=>e.cls==c.id).length;return`<div class="cd it" data-id="${c.id}"><div class="ic">🏫</div><div style="flex:1;min-width:0"><b>${esc(c.name)}</b><div class="mu">${c.students.length} học sinh</div>${(()=>{const R2=[...new Set(c.students.map(x=>rmFmt(x.room)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}));return R2.length?`<div class="mu">${R2.length} phòng thi</div>`:''})()}<div class="mu">${n} bài kiểm tra</div></div></div>`}).join('')||(cq&&S.classes.length?'<p class="mu">Không tìm thấy lớp phù hợp.</p>':'<p class="mu">Chưa có lớp nào. Bấm nút + để tạo lớp và danh sách học sinh.</p>');
};
function addClass(){modal('Tạo danh sách học sinh',[{l:'Tên lớp',v:''}],([n])=>{if(!n){alert('Nhập tên lớp.');return false}
 if(S.classes.some(c=>c.name.toLowerCase()==n.toLowerCase())){alert('Lớp này đã có.');return false}
 const nc={id:Date.now().toString(36),name:n,students:[]};S.classes.push(nc);if(PCLS)linkPcls(nc);save();R.vClasses()})}
