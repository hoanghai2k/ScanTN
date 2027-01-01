/* ===== v2: menu nổi, thanh tiêu đề, Kiểm tra, Đáp án, Chia sẻ & nhận data ===== */
const IC={
 cap:'<svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3 1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>',
 search:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
 sort:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M3 6h18M3 12h12M3 18h6"/></svg>',
 trash:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg>',
 qr:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8V5a2 2 0 0 1 2-2h3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M21 16v3a2 2 0 0 1-2 2h-3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><rect x="8" y="7.5" width="8" height="9" rx="2.5"/><path d="M5 12h14"/></svg>',
 plus:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 key:'<svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M12.65 10A6 6 0 1 0 12.65 14H17v4h4v-4h2v-4H12.65zM7 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>',
 dl:'<svg width="24" height="24" viewBox="0 0 24 24" fill="#fff"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
 sum:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8.5 17v-3M12 17V8.5M15.5 17v-5.5"/></svg>',
 share:'<svg width="24" height="24" viewBox="0 0 24 24" fill="#fff"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>'};
const MI=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const MIC={edit:MI('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),copy:MI('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
 del:MI('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/>'),qr:MI('<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><rect x="8" y="7.5" width="8" height="9" rx="2.5"/>'),
 img:MI('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>'),xls:MI('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13l6 6M15 13l-6 6"/>'),
 kb:MI('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>')};
/* menu nổi */
/* chống "click ma" khi nhả tay sau nhấn giữ: chỉ bỏ qua click nếu ngón tay chạm TRƯỚC khi menu hiện và nhả SAU khi menu hiện (chạm bình thường vào mục menu vẫn nhận) */
let pmTouchS=0,pmTouchE=0;document.addEventListener('touchstart',()=>{pmTouchS=Date.now()},true);document.addEventListener('touchend',()=>{pmTouchE=Date.now()},true);
function closePM(){const o=$('#pmo');if(o)o.remove()}
function showPM(items,pos){closePM();const w=document.createElement('div');w.id='pmo';
 w.innerHTML='<div class="pm">'+items.map((it,i)=>`<div class="pmi${it.on?' on':''}${it.dis?' dis':''}" data-i="${i}">${it.ic?`<span class="pic">${it.ic}</span>`:''}<span>${it.t}</span></div>`).join('')+'</div>';
 document.body.appendChild(w);const m=w.firstChild,W=innerWidth,H=innerHeight;
 if(pos&&pos.nodeType===1){
  const r=pos.getBoundingClientRect(),pane=pos.closest('.dk-pane'),pr=pane?pane.getBoundingClientRect():{left:0,right:W,bottom:H};
  const mw=m.offsetWidth,mh=m.offsetHeight;
  let lx=r.right-mw;if(lx<pr.left+6)lx=r.left;
  lx=Math.max(8,Math.min(lx,Math.min(W,pr.right)-mw-8));
  let ty=r.bottom+6;if(ty+mh>Math.min(H,pr.bottom)-8&&r.top-mh-6>8)ty=r.top-mh-6;
  m.style.left=lx+'px';m.style.top=Math.max(8,ty)+'px'}
 else if(pos&&pos.x!=null){m.style.left=Math.max(8,Math.min(pos.x,W-m.offsetWidth-8))+'px';m.style.top=Math.max(8,Math.min(pos.y,H-m.offsetHeight-8))+'px'}
 else{const hb=document.querySelector('header').getBoundingClientRect().bottom;m.style.right='8px';m.style.top=Math.max(0,hb-6)+'px'}
 const t0=Date.now();w.onclick=ev=>{{const nw=Date.now();if(nw-t0<250||(pmTouchS<t0&&pmTouchE>=t0&&nw-pmTouchE<600))return}const it=ev.target.closest('.pmi'),x=it&&items[+it.dataset.i];if(x&&x.dis)return;closePM();if(x)x.fn()};
 w.oncontextmenu=ev=>ev.preventDefault()}
/* chạm / nhấn giữ */
function lpBind(box,sel,onTap,onLong){let tm=null,fired=false,sx=0,sy=0;
 box.addEventListener('touchstart',ev=>{if(ev.target.closest('.ea-bt'))return;const it=ev.target.closest(sel);if(!it||!onLong)return;fired=false;const t=ev.touches[0];sx=t.clientX;sy=t.clientY;clearTimeout(tm);tm=setTimeout(()=>{fired=true;onLong(it,sx,sy)},500)},{passive:true});
 box.addEventListener('touchmove',ev=>{const t=ev.touches[0];if(Math.abs(t.clientX-sx)>10||Math.abs(t.clientY-sy)>10)clearTimeout(tm)},{passive:true});
 ['touchend','touchcancel'].forEach(n=>box.addEventListener(n,()=>clearTimeout(tm)));
 box.addEventListener('mousedown',()=>{fired=false});
 box.addEventListener('contextmenu',ev=>{if(ev.target.closest('.ea-bt'))return;const it=ev.target.closest(sel);if(!it||!onLong)return;ev.preventDefault();clearTimeout(tm);fired=true;onLong(it,ev.clientX,ev.clientY)});
 box.addEventListener('click',ev=>{if(ev.target.closest('.ea-bt'))return;const it=ev.target.closest(sel);if(!it)return;if(fired){fired=false;return}onTap(it)})}

/* thanh tiêu đề: nút theo từng màn hình */

{const _go=go;go=function(v){
  if(view=='vKeyEd'&&v!='vKeyEd'&&KE&&KE.dirty){appConfirm('Thay đổi chưa lưu sẽ bị mất. Thoát không lưu?').then(ok=>{if(ok){KE.dirty=0;go(v)}});return}
  closePM();if((v=='vClasses'&&view!='vClass')||(v!='vClasses'&&v!='vClass')){$('#clq').value='';$('#clb').hidden=true}if(v=='vList'&&view!='vDet'){LF='';RF=''}if((v=='vList'&&view!='vDet')||(v!='vList'&&v!='vDet')){$('#lsq').value='';if($('#lsm'))$('#lsm').value='';if($('#lsr2'))$('#lsr2').value='';$('#lsb').hidden=true}if(v!='vList'&&v!='vDet')QF=null;if(v!='vNew'&&v!='vPick')COPY=null;if(v!='vKeyEd')KE=null;
  _go(v);hdrSync(v)}}
$('#ha').onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.id=='hs'){const bx=$('#hsb');bx.hidden=!bx.hidden;if(bx.hidden){XHQ='';$('#hsq').value='';R.vHome()}else $('#hsq').focus()}
 else if(b.id=='ho'){XHS=XHS=='dd'?'da':'dd';R.vHome();toast(XHS=='dd'?'Ngày tạo: mới nhất trước':'Ngày tạo: cũ nhất trước')}
 else if(b.id=='hd'){if(!S.exams.length)return alert('Chưa có bài kiểm tra nào để xoá.');
  if(await appConfirm('Xoá TOÀN BỘ '+S.exams.length+' bài kiểm tra và kết quả chấm?\nThao tác này không thể hoàn tác.')){S.exams.forEach(e=>e.res.forEach(r=>idbDel(r.id)));S.exams=[];S.cur=null;XHQ='';$('#hsq').value='';save();R.vHome()}}
 else if(b.id=='hq')$('#qscan').click();
 else if(b.id=='hp'){if(LOCK())return;if(ex().subj){$('#fx').click();return}showPM([{ic:MIC.img,t:'Nhập ảnh QrCode',fn:()=>$('#qimg').click()},{ic:MIC.xls,t:'Nhập từ Excel (*.xlsx)',fn:()=>$('#fx').click()},{ic:MIC.kb,t:'Nhập thủ công',fn:()=>openKE(null)}])}
 else if(b.id=='hdk'){if(LOCK())return;$('#dka').click()}
 else if(b.id=='hsh'){const e=ex();if(!Object.keys(e.codes).length)return alert('Chưa có mã đề nào để chia sẻ.');
  const go2=w=>{$('#sk').click();const x=$(w);x&&x.click()};
  const items=e.subj&&isPC()?[{ic:MIC.xls,t:'Chia sẻ Excel (*.xlsx)',fn:()=>go2('#shx')}]:[{ic:MIC.qr,t:'Chia sẻ QrCode',fn:()=>go2('#shq')},{ic:MIC.xls,t:'Chia sẻ Excel (*.xlsx)',fn:()=>go2('#shx')}];
  showPM(items)}};

/* Xem lại: tìm theo số báo danh / họ tên, lọc mã đề & số phòng */
$('#lsq').oninput=()=>R.vList();
if($('#lsm'))$('#lsm').onchange=()=>{LF=$('#lsm').value;R.vList()};
if($('#lsr2'))$('#lsr2').onchange=()=>{RF=$('#lsr2').value;R.vList()};
$('#ha').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.id!='lsr'||view!='vList')return;const bx=$('#lsb');bx.hidden=!bx.hidden;if(bx.hidden){LF='';RF='';$('#lsq').value='';if($('#lsm'))$('#lsm').value='';if($('#lsr2'))$('#lsr2').value='';R.vList()}else $('#lsq').focus()});

/* Lớp học: tìm theo tên lớp */
$('#clq').oninput=()=>R.vClasses();
$('#ha').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.id!='clsr'||view!='vClasses')return;const bx=$('#clb');bx.hidden=!bx.hidden;if(bx.hidden){$('#clq').value='';R.vClasses()}else $('#clq').focus()});

/* Kiểm tra: tìm kiếm, nhấn giữ -> Chỉnh sửa / Sao chép / Xoá */
$('#vHome').insertAdjacentHTML('afterbegin','<div id="hsb" hidden style="margin-bottom:10px"><input id="hsq" placeholder="Tìm theo tên bài…"></div>');
$('#hsq').oninput=()=>{XHQ=$('#hsq').value;R.vHome()};
function exEdit(id){const x=S.exams.find(e=>e.id==id);if(!x)return;S.cur=id;if(isRO(x))return roMsg();if(document.documentElement.classList.contains('uipc')&&view=='vHome'&&window.dkHomeEdit)return window.dkHomeEdit(id);EDIT=id;COPY=null;NC=null;go('vNew')}
function exCopy(id){const x=S.exams.find(e=>e.id==id);if(!x)return;S.cur=id;EDIT=null;COPY=x;NC=null;go('vNew')}
async function exDel(id){const x=S.exams.find(e=>e.id==id);if(!x)return;if(await appConfirm('Xoá bài thi "'+x.name+'" và toàn bộ kết quả?')){x.res.forEach(r=>idbDel(r.id));S.exams=S.exams.filter(y=>y!=x);if(EDIT==id)EDIT=null;if(S.cur==id)S.cur=null;save();R.vHome();if(document.documentElement.classList.contains('uipc')&&view=='vHome'&&window.dkHomeReset&&!EDIT)window.dkHomeReset()}}
$('#exl').addEventListener('click',ev=>{const b=ev.target.closest('.ea-bt');if(!b)return;ev.stopPropagation();const it=b.closest('.it');if(!it)return;const id=it.dataset.id;if(b.dataset.act=='edit')exEdit(id);else if(b.dataset.act=='del')exDel(id)});
$('#exl').addEventListener('dblclick',ev=>{if(!document.documentElement.classList.contains('uipc'))return;if(ev.target.closest('.ea-bt'))return;const it=ev.target.closest('.it');if(!it)return;S.cur=it.dataset.id;MB='vHome';go('vMenu')});
lpBind($('#exl'),'.it',it=>{const id=it.dataset.id;if(document.documentElement.classList.contains('uipc')){if(window.dkHomeEdit)window.dkHomeEdit(id);return}S.cur=id;MB='vHome';go('vMenu')});

/* Đáp án: danh sách mã đề + màn hình sửa mã đề */
$('#kb').addEventListener('click',async ev=>{const b=ev.target.closest('.ea-dl');if(!b)return;ev.stopPropagation();const it=b.closest('.kc');if(!it)return;const k=it.dataset.k;if(LOCK())return;const e=ex();if(k==='__goc'||gocLocked(e,k))return alert('Mã đề này lấy theo Đề gốc (bài có mapping), không xóa được ở đây.');if(await appConfirm('Xoá mã đề '+k+'?')){delete e.codes[k];save();R.vKey()}});
$('#kb').addEventListener('pointerdown',ev=>{if(ev.target.closest('.ea-dl'))ev.stopPropagation()},true);
lpBind($('#kb'),'.kc',it=>openKE(it.dataset.k));
function keCols(e,orig){const p=S.papers.find(x=>x.id==e.type),md=p?(+p.md||4):4;const o=orig==null?'':String(orig);return o&&o.length!=md&&o.length<=8?o.length:md}
function openKE(orig,pre){const e=ex();if(!e)return;const ok=orig!=null&&e.codes[orig];if(orig!=null&&!ok)return;if(orig==null&&LOCK())return;
 const k=fixK(JSON.parse(JSON.stringify(ok?e.codes[orig]:{}))),cols=keCols(e,orig),code=[];
 const seed=orig!=null?String(orig):(pre!=null?String(pre):'');
 for(let i=0;i<cols;i++){const ch=seed[i]||'';code.push(/^\d$/.test(ch)?ch:'')}
 KE={orig,k,cols,code,tab:'m',dirty:0};go('vKeyEd')}
function renderKE(){if(!KE)return;const e=ex(),k=KE.k,ro=isRO(e),pc=document.documentElement.classList.contains('uipc');
 const oldM=document.querySelector('#kce .ke-m .ke-pb'),oldA=document.querySelector('#kce .ke-a .ke-pb');
 const sM=oldM?oldM.scrollTop:0,sA=oldA?oldA.scrollTop:0;
 $('#kecode').textContent=KE.code.map(x=>x||'–').join('');
 document.querySelectorAll('#vKeyEd .kt').forEach(t=>t.classList.toggle('on',t.dataset.t==KE.tab));
 const kn=(lbl,p,q,i,f,wn)=>`<b class="kn kn-tg f${f}${wn?' wn':''}" data-p="${p}" data-q="${q}" data-i="${i}" title="Ấn để đổi: bình thường → luôn đúng → luôn sai">${lbl}</b>`;
 let hm='';for(let d=0;d<10;d++){hm+=`<div class="qr"><b class="kn">${d}</b>`;for(let c=0;c<KE.cols;c++)hm+=`<button class="cb${KE.code[c]===String(d)?' on':''}" data-c="${c}" data-d="${d}">${d}</button>`;hm+='</div>'}
 let h1='',h2='',h3='';
 if(e.n1>0){h1='<div class="kh">Phần I</div>';for(let q=0;q<e.n1;q++)h1+=`<div class="qr">${kn(q+1,1,q,0,k.f1[q],k.p1[q]=='-'&&k.f1[q]=='0')}`+'ABCD'.split('').map(l=>`<button class="cb${k.p1[q]==l?' on':''}" data-q="${q}" data-l="${l}">${l}</button>`).join('')+'</div>'}
 if(e.n2>0){h2='<div class="kh">Phần II</div>';for(let q=0;q<e.n2;q++)for(let r=0;r<4;r++)h2+=`<div class="qr">${kn((q+1)+'abcd'[r],2,q,r,k.f2[q][r],k.p2[q][r]=='-'&&k.f2[q][r]=='0')}`+[['D','Đ'],['S','S']].map(v=>`<button class="cb${k.p2[q][r]==v[0]?' on':''}" data-q="${q}" data-r="${r}" data-v="${v[0]}">${v[1]}</button>`).join('')+'</div>'}
 if(e.n3>0){h3='<div class="kh">Phần III</div>';for(let q=0;q<e.n3;q++)h3+=`<div class="qr">${kn(q+1,3,q,0,k.f3[q],!k.p3[q]&&k.f3[q]=='0')}<input class="k3" data-q="${q}" value="${esc(k.p3[q])}" placeholder="VD -1,5"${ro?' disabled':''} style="border:2px solid var(--ac);border-radius:10px"></div>`}
 if(pc){
  const parts=[h1,h2,h3].filter(Boolean).map(p=>`<div class="pbox">${p}</div>`).join('');
  $('#kce').innerHTML=`<div class="ke-split"><div class="ke-pane ke-m"><div class="ke-ph">MÃ ĐỀ</div><div class="ke-pb">${hm}</div></div><div class="ke-pane ke-a"><div class="ke-ph">TRẢ LỜI</div><div class="ke-pb ke-aparts">${parts||'<p class="mu">Không có câu hỏi.</p>'}</div></div></div>`;
  const newM=document.querySelector('#kce .ke-m .ke-pb'),newA=document.querySelector('#kce .ke-a .ke-pb');
  if(newM)newM.scrollTop=sM;if(newA)newA.scrollTop=sA;
 }else{
  $('#kce').innerHTML=KE.tab=='m'?hm:(h1+h2+h3);
 }}
R.vKeyEd=()=>{renderKE();scrollTo(0,0)};
$('#vKeyEd .ketabs').onclick=ev=>{const t=ev.target.closest('.kt');if(!t||!KE)return;KE.tab=t.dataset.t;renderKE();scrollTo(0,0)};
$('#kce').addEventListener('click',ev=>{if(!KE)return;const knEl=ev.target.closest('.kn-tg'),b=ev.target.closest('button');if(!knEl&&!b)return;if(LOCK())return;const y=scrollY,nx=c=>c=='0'?'1':c=='1'?'2':'0',k=KE.k;
 if(knEl){const d=knEl.dataset,q=+d.q,i=+d.i;if(d.p=='1')k.f1=sc(k.f1,q,nx(k.f1[q]));else if(d.p=='2')k.f2[q]=sc(k.f2[q],i,nx(k.f2[q][i]));else k.f3=sc(k.f3,q,nx(k.f3[q]))}
 else{const d=b.dataset;
  if(d.c!=null){const c=+d.c;KE.code[c]=KE.code[c]===d.d?'':d.d}
  else if(d.l){const q=+d.q;k.p1=sc(k.p1,q,k.p1[q]==d.l?'-':d.l)}
  else if(d.v){const q=+d.q,r=+d.r;k.p2[q]=sc(k.p2[q],r,k.p2[q][r]==d.v?'-':d.v)}
  else return}
 KE.dirty=1;renderKE();if(!document.documentElement.classList.contains('uipc'))scrollTo(0,y)});
$('#kce').addEventListener('input',ev=>{const i=ev.target.closest('.k3');if(!i||!KE)return;KE.k.p3[i.dataset.q]=i.value;KE.dirty=1;i.parentNode.querySelector('.kn').classList.toggle('wn',!i.value&&KE.k.f3[i.dataset.q]=='0')});
$('#keb').onclick=()=>go('vKey');
$('#kes').onclick=()=>{if(!KE||LOCK())return;const e=ex(),code=KE.code.join('');
 if(KE.code.some(x=>x==='')){if(!document.documentElement.classList.contains('uipc')){KE.tab='m';renderKE()}return alert('Hãy chọn đủ '+KE.cols+' chữ số của mã đề.')}
 if(code!==KE.orig&&e.codes[code])return alert('Mã đề '+code+' đã tồn tại.');
 const o={};if(KE.orig!=null&&e.codes[KE.orig]){Object.keys(e.codes).forEach(k=>{if(k==KE.orig)o[code]=KE.k;else o[k]=e.codes[k]})}else{Object.keys(e.codes).forEach(k=>o[k]=e.codes[k]);o[code]=KE.k}
 e.codes=o;if(KE.orig!=null&&KE.orig!==code)e.res.forEach(r=>{if(r.made==KE.orig)r.made=code});
 KC=code;KE.dirty=0;save();go('vKey')};

/* Chia sẻ và nhận data */
$('#shd').onclick=()=>{Promise.resolve().then(()=>shareWizard()).catch(shFail)};
$('#rcv').onclick=()=>$('#fimp').click();

/* ===== v3: Quét phiếu (3 nút tròn) + Xem lại (thanh biểu tượng, thẻ phiếu) ===== */
$('#bdir').onclick=()=>$('#fdir').click();
$('#fdir').onchange=ev=>{const fs=[...ev.target.files].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|bmp|heic)$/i.test(f.name));ev.target.value='';
 if(!fs.length)return alert('Không tìm thấy ảnh nào trong thư mục đã chọn.');fs.sort((a,b)=>a.name.localeCompare(b.name,'vi',{numeric:true}));doScan(fs)};
async function runExp(share,f){SHM=share;try{await f()}finally{SHM=false}}
function pickStudent(e,r){const c=e.cls&&cls(e.cls);if(!c)return;const st=[...c.students],m=$('#md');
 m.innerHTML='<div class="mb"><h3 style="margin:0 0 8px">Đổi học sinh</h3><input id="psq" placeholder="Tìm theo tên / số báo danh…" style="margin-bottom:8px"><div id="psl" style="max-height:52vh;overflow:auto"></div><button class="btn g" id="psx" style="margin:10px 0 0">Huỷ</button></div>';m.hidden=false;
 const cl=()=>{m.hidden=true;m.innerHTML='';m.onclick=null},draw=()=>{const q=nrm($('#psq').value);
  $('#psl').innerHTML=st.map((s,i)=>({s,i})).filter(o=>!q||nrm(o.s.name+' '+o.s.sbd).includes(q)).map(o=>`<div class="rw" data-i="${o.i}"><span style="min-width:0"><b style="overflow-wrap:anywhere">${esc(o.s.name)}</b><div class="mu">Số báo danh: ${esc(o.s.sbd||'—')}</div></span></div>`).join('')||'<p class="mu">Không có học sinh phù hợp.</p>'};
 draw();$('#psq').oninput=draw;$('#psx').onclick=cl;m.onclick=ev=>{if(ev.target==m)cl()};
 $('#psl').onclick=ev=>{const d=ev.target.closest('.rw');if(!d)return;const s=st[+d.dataset.i];
  if(s.sbd){r.sbd=s.sbd;r.name=''}else{r.name=s.name}
  save();cl();R.vList();if(dupSbd(e,r))alert(`Số báo danh ${r.sbd} đã tồn tại. Đề nghị kiểm tra lại!`)}}
lpBind($('#ls'),'.vrc',it=>{if(QF){qfView(it.dataset.id);return}DET=it.dataset.id;go('vDet')},(it,x,y)=>{const e=ex(),r=e.res.find(q=>q.id==it.dataset.id);if(!r)return;const hc=!!(e.cls&&cls(e.cls));
 showPM([{ic:MIC.edit,t:'Đổi học sinh',dis:!hc,fn:()=>{if(LOCK())return;pickStudent(e,r)}},
  {ic:MIC.del,t:'Xoá',fn:async()=>{if(LOCK())return;if(await appConfirm('Xoá phiếu này?')){idbDel(r.id);e.res=e.res.filter(q=>q!==r);save();R.vList()}}}],{x,y})});
$('#ha').addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b||view!='vList')return;const e=ex();
 if(b.id=='lfk'){const ks=Object.keys(e.codes);if(e.res.some(r=>!(r.made&&e.codes[r.made])))ks.push('__none');
  showPM([{t:'Mã đề (tất cả)',on:LF==='',fn:()=>{LF='';R.vList()}},...ks.map(k=>({t:k=='__none'?'(chưa có)':k,on:LF===k,fn:()=>{LF=k;R.vList()}}))])}
 else if(b.id=='lfr'){const ns=rmNames(e);if(e.res.some(r=>!String(r.room||'').trim()))ns.push('__none');
  showPM([{t:'Số phòng (tất cả)',on:RF==='',fn:()=>{RF='';R.vList()}},...ns.map(k=>({t:k=='__none'?'(chưa có phòng)':k+' · '+rmCnt(e,k)+' bài',on:RF===k,fn:()=>{RF=k;R.vList()}}))])}
 else if(b.id=='lso')showPM([['sbd','Sắp xếp Số báo danh'],['w','Sắp xếp Cảnh báo'],['score','Sắp xếp Điểm']].map(o=>({t:o[1]+(LS.k==o[0]?(LS.d==1?' ↑':' ↓'):''),on:LS.k==o[0],fn:()=>{LS={k:o[0],d:LS.k==o[0]?-LS.d:1};R.vList()}})));
 else if(b.id=='lsh')showPM([{ic:MIC.pdf,t:'Xuất PDF (ảnh phiếu)',fn:()=>runExp(true,expPdf)},{ic:MIC.xls,t:'Xuất Excel (bảng điểm)',fn:()=>runExp(true,expXls)}]);
 else if(b.id=='ldt'){if(LOCK())return;if(!e.res.length)return alert('Chưa có phiếu nào để xoá.');
  if(await appConfirm('Xoá TOÀN BỘ '+e.res.length+' phiếu đã chấm của bài này?\nThao tác này không thể hoàn tác.')){e.res.forEach(r=>idbDel(r.id));e.res=[];save();R.vList()}}});
MIC.pdf=MI('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>');
/* Danh sách lớp: nhấn giữ -> Sửa tên / Xoá */
async function clsRename(id){const c=cls(id);if(!c)return;const n=((await appPrompt('Tên lớp:',c.name))||'').trim();if(n&&n!=c.name){if(S.classes.some(x=>x!=c&&x.name.toLowerCase()==n.toLowerCase()))return alert('Tên lớp này đã có.');c.name=n;save();R.vClasses()}}
async function clsDel(id){const c=cls(id);if(!c)return;if(await appConfirm('Xoá lớp "'+c.name+'" và danh sách học sinh? Các bài kiểm tra của lớp vẫn được giữ lại (không còn gắn lớp).')){S.exams.forEach(e=>{if(e.cls==c.id)e.cls=''});S.classes=S.classes.filter(x=>x!=c);if(CC==id)CC=null;save();R.vClasses()}}
$('#cll').addEventListener('click',ev=>{const b=ev.target.closest('.ea-bt');if(!b)return;ev.stopPropagation();const it=b.closest('.it');if(!it)return;const id=it.dataset.id;if(b.dataset.act=='edit')clsRename(id);else if(b.dataset.act=='del')clsDel(id)});
lpBind($('#cll'),'.it',it=>{CC=it.dataset.id;if(document.documentElement.classList.contains('uipc')){R.vClasses();return}CT='e';go('vClass')});

/* ===== Danh sách học sinh <-> mã QR =====
   Chuỗi QR (JSON): {"1":"Nguyễn Văn A","2":"Nguyễn Văn B",...,"success":true,"type":4}
   Khoá = Số báo danh, giá trị = Họ tên.  type 4 = danh sách học sinh (type 5 = đáp án). */
function docDSQR(txt){
 let o=null;try{o=JSON.parse(String(txt||'').trim())}catch(_){}
 if(!o||typeof o!='object'||Array.isArray(o))throw new Error('Nội dung QR không phải danh sách học sinh (JSON).');
 if(o.type!=null&&+o.type!==4)throw new Error(+o.type===5?'Đây là mã QR đáp án, không phải danh sách học sinh. Hãy nhập ở mục Đáp án.':'Mã QR này không phải danh sách học sinh (type '+o.type+').');
 const list=[];
 const RMQ=o.room&&typeof o.room=='object'&&!Array.isArray(o.room)?o.room:{};
 Object.keys(o).forEach(k=>{if(k=='success'||k=='type'||k=='room')return;const n=o[k];if(typeof n!='string')return;const name=n.trim(),sbd=String(k).trim();if(name&&sbd){const it={sbd,name},rv=RMQ[k];if(rv!=null&&String(rv).trim())it.room=String(rv).trim();list.push(it)}});
 if(!list.length)throw new Error('Không tìm thấy học sinh nào trong mã QR.');
 return list}
/* dùng cho QR.cb: check() giải mã + kiểm tra, run() nhập vào lớp c (trùng Số báo danh thì cập nhật tên, giống nhập Excel) */
const STUQR=c=>({check:docDSQR,run(list){
 let add=0,upd=0;
 list.forEach(({sbd,name,room})=>{const o=c.students.find(x=>nsb(x.sbd)==nsb(sbd));
  if(o){if(o.name!=name){o.name=name;upd++}if(room&&rmFmt(o.room)!=rmFmt(room))o.room=room}
  else{const ns={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,sbd};if(room)ns.room=room;c.students.push(ns);add++}});
 save();R.vClass();
 alert(`Đã nhập ${add} học sinh mới từ mã QR`+(upd?`, cập nhật tên ${upd} học sinh trùng Số báo danh`:'')+'.')}});
async function shareStuQr(c){
 if(!c.students.length)return alert('Chưa có học sinh nào để chia sẻ.');
 sortStu(c);
 const o={},seen=new Set(),noId=[],rmq={};
 c.students.forEach(s=>{const k=String(s.sbd||'').trim(),n=String(s.name||'').trim();if(!n)return;
  if(!k||k=='success'||k=='type'||k=='room'){noId.push(n);return}
  const nk=nsb(k);if(seen.has(nk))return;seen.add(nk);o[k]=n;const rv=String(s.room==null?'':s.room).trim();if(rv)rmq[k]=rv});
 if(noId.length&&!(await appConfirm(noId.length+' học sinh chưa có Số báo danh nên không đưa vào mã QR:\n'+noId.slice(0,8).join(', ')+(noId.length>8?'…':'')+'\n\nVẫn tạo QR cho các học sinh còn lại?')))return;
 const cnt=Object.keys(o).length;
 if(!cnt)return alert('Chưa có học sinh nào có Số báo danh để tạo QR.');
 if(Object.keys(rmq).length)o.room=rmq;
  o.success=true;o.type=4;
 let q;try{q=qrMake(JSON.stringify(o))}catch(x){return alert('Danh sách quá dài ('+cnt+' học sinh) nên không tạo được 1 mã QR. Hãy chia nhỏ danh sách (VD theo lớp / tổ).')}
 const n=q.getModuleCount(),sc=Math.max(6,Math.floor(720/(n+8))),W=(n+8)*sc,fs=Math.max(14,Math.round(W/28)),H=W+fs*3,cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.fillStyle='#000';
 for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))cx.fillRect((k+4)*sc,(r+4)*sc,sc,sc);
 cx.textAlign='center';cx.font='600 '+fs+'px system-ui,sans-serif';cx.fillText(String(c.name||'Danh sách học sinh').slice(0,60),W/2,W+fs*0.4);
 cx.font=Math.round(fs*0.85)+'px system-ui,sans-serif';cx.fillText('Danh sách học sinh  ·  '+cnt+' em',W/2,W+fs*1.7);
 const blob=await new Promise(ok=>cv.toBlob(ok,'image/png'));if(!blob)return alert('Không tạo được ảnh QR.');
 await sendBlob('QR_danh_sach_'+String(c.name||'lop').replace(/[\\\/:*?"<>|]/g,'_')+'.png',blob)}

/* Học sinh: thanh menu trên */
const fcl2=document.createElement('input');fcl2.type='file';fcl2.accept='.xlsx,.xls,.csv';fcl2.hidden=true;document.body.appendChild(fcl2);
fcl2.onchange=()=>{const f=fcl2.files[0];fcl2.value='';if(f)impStudents(f)};
const fcl3=document.createElement('input');fcl3.type='file';fcl3.accept='.xlsx,.xls,.csv';fcl3.hidden=true;document.body.appendChild(fcl3);
fcl3.onchange=()=>{const f=fcl3.files[0];fcl3.value='';if(f)impStudents(f,true)};
$('#ha').addEventListener('click',ev=>{const b=ev.target.closest('button');if(b&&view=='vClasses'&&b.id=='cqx')addClass();else if(b&&view=='vClasses'&&b.id=='clso'){XCLS=XCLS=='nd'?'na':'nd';R.vClasses();toast(XCLS=='nd'?'Sắp xếp lớp: Z → A':'Sắp xếp lớp: A → Z')}});
async function shareStuXls(c){if(!c.students.length)return alert('Chưa có học sinh nào để chia sẻ.');sortStu(c);
 const HR=c.students.some(s=>rmFmt(s.room)),A=[['STT','Name','Số báo danh',...(HR?['Phòng thi']:[])],...c.students.map((s,i)=>[i+1,s.name,s.sbd||'',...(HR?[roomNum(s.room)]:[])])];
 await sendBlob((c.name||'danh-sach')+'.xlsx',xlsxBlob(A,'Danh sách học sinh',-1))}
$('#ha').addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b||view!='vClass'||CT!='s')return;const c=cls(CC);if(!c)return;
 if(b.id=='sq'){QR.cb=STUQR(c);return QR.scan()}
 if(b.id=='sp')return showPM([{ic:MIC.xls,t:'Nhập file Excel',fn:()=>fcl2.click()},{ic:MIC.img,t:'Nhập ảnh QrCode',fn:()=>{QR.cb=STUQR(c);QR.pick()}},{ic:MIC.kb,t:'Thêm thủ công',fn:()=>stuForm(c,null)}]);
 if(b.id=='ssh')return showPM([{ic:MIC.xls,t:'Chia sẻ Excel',fn:()=>shareStuXls(c)},{ic:MIC.qr,t:'Chia sẻ QrCode',fn:()=>shareStuQr(c).catch(x=>alert('Không chia sẻ được: '+(x&&x.message||x)))}]);
 if(b.id=='sdt'){if(!c.students.length)return alert('Danh sách học sinh đang trống.');
  if(await appConfirm('Xoá TOÀN BỘ '+c.students.length+' học sinh của lớp "'+c.name+'"?\nThao tác này không thể hoàn tác.')){c.students=[];save();R.vClass()}}});

/* Lớp học > Kiểm tra: tổng hợp điểm, tìm kiếm, sắp xếp, xoá toàn bộ bài của lớp */
$('#csq').oninput=()=>{XCQ=$('#csq').value;R.vClass()};
$('#ha').addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b||view!='vClass'||CT!='e')return;const c=cls(CC);if(!c)return;
 if(b.id=='chx')return expClass();
 if(b.id=='chs'){const bx=$('#csb');bx.hidden=!bx.hidden;if(bx.hidden){XCQ='';$('#csq').value='';R.vClass()}else $('#csq').focus();return}
 if(b.id=='cho'){XCS=XCS=='dd'?'da':'dd';R.vClass();toast(XCS=='dd'?'Ngày tạo: mới nhất trước':'Ngày tạo: cũ nhất trước');return}
 if(b.id=='chd'){const L=S.exams.filter(e=>e.cls==c.id);if(!L.length)return alert('Lớp này chưa có bài kiểm tra nào để xoá.');
  if(await appConfirm('Xoá TOÀN BỘ '+L.length+' bài kiểm tra của lớp "'+c.name+'" và kết quả chấm?\nThao tác này không thể hoàn tác.')){L.forEach(e=>e.res.forEach(r=>idbDel(r.id)));if(L.some(e=>e.id==S.cur))S.cur=null;S.exams=S.exams.filter(e=>e.cls!=c.id);XCQ='';$('#csq').value='';save();R.vClass()}}});
/* Danh sách lớp: xoá toàn bộ lớp */
$('#ha').addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b||view!='vClasses'||b.id!='chl')return;
 if(!S.classes.length)return alert('Chưa có lớp nào để xoá.');
 if(await appConfirm('Xoá TOÀN BỘ '+S.classes.length+' lớp và danh sách học sinh?\nCác bài kiểm tra vẫn được giữ lại (không còn gắn lớp).\nThao tác này không thể hoàn tác.')){S.exams.forEach(e=>{if(e.cls)e.cls=''});S.classes=[];save();R.vClasses()}});
/* ===== Xem lại: gợi ý đổi sang đúng mẫu phiếu ===== */
let SWBUSY=false;
function sgOk(e,r){if(!r||!r.sg)return false;return r.sg!=(r.pid||e.type)&&!!S.papers.find(x=>x.id==r.sg&&x.lay)}

function rmBtn(){const e=S.cur&&ex();if(!e||!e.res.some(r=>String(r.room||'').trim()))return'';return`<button id="lfr" title="Lọc theo số phòng">${MI('<path d="M4 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><path d="M2 21h20"/><path d="M13 12v.01"/><path d="M16 8h3a1 1 0 0 1 1 1v12"/>')}</button>`}
function swAllBtn(){const e=S.cur&&ex();if(!e||!e.res.some(r=>sgOk(e,r)))return'';return`<button id="lsw" title="Đổi đồng loạt sang phiếu gợi ý">${MI('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 11h8l-2-2"/><path d="M16 15H8l2 2"/>')}</button>`}
async function swapOne(e,r,keep){const q=S.papers.find(x=>x.id==r.sg);if(!q||!q.lay)return'Không có phiếu mẫu.';
 try{const u=await idbGet(r.id);if(!u)return'Không còn ảnh phiếu để đọc lại.';
  const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);
  setLayout(layOf(q,modeOf(q,e)));const o=proc(c);if(!o)return'Không đọc lại được ảnh này theo phiếu "'+q.name+'".';
  const nm=manN(r),old=manOld(r);Object.assign(r,decode(o.vals,NDP().t));r.pid=q.id;r.full=o.full?1:0;const km=keep&&nm?keepMan(r,old):(delete r.me,null);
  if(o.full){const h=hdRes(e,decHd(o.vals.hd,NDP().t));r.hs=h.hs;r.hm=h.hm;if(!r.sbd)r.sbd=h.sbd;if(!r.made)r.made=h.made}
  delete r.sg;idbSet(r.id,o.base.toDataURL('image/jpeg',.7));return km&&km.drop?'':''}
 catch(x){return'Lỗi khi đọc lại ảnh.'}
 finally{layFor(e,r)}}
async function swapSg(rid){if(SWBUSY||LOCK())return;const e=ex(),r=e&&e.res.find(x=>x.id==rid);if(!r||!r.sg)return;
 const nm=manN(r);let keep=false;if(nm)keep=await appConfirm('Phiếu này có '+nm+' câu đã được sửa tay.\n\nBấm Đồng ý để GIỮ các câu đã sửa tay (khuyên dùng).\nBấm Huỷ để đọc lại toàn bộ theo phiếu mới (xoá các câu sửa tay).');
 SWBUSY=true;let m='';try{m=await swapOne(e,r,keep);save()}finally{SWBUSY=false}
 if(m)alert(m);if(view=='vList'){R.vList();hdrSync('vList')}}
async function swapAll(){if(SWBUSY||LOCK())return;const e=ex(),L=e.res.filter(r=>sgOk(e,r));if(!L.length)return;
 const nm=L.filter(r=>manN(r)).length;let keep=false;if(nm)keep=await appConfirm(nm+' phiếu có câu đã được sửa tay.\n\nBấm Đồng ý để GIỮ các câu đã sửa tay (khuyên dùng).\nBấm Huỷ để đọc lại toàn bộ theo phiếu mới (xoá các câu sửa tay).');
 SWBUSY=true;let okn=0;const bad=[];
 try{for(const r of L){const m=await swapOne(e,r,keep);if(m)bad.push((dn(e,r)||r.sbd||r.fn)+': '+m);else okn++}save()}finally{SWBUSY=false}
 if(bad.length)alert('Đã đổi '+okn+' phiếu. '+bad.length+' phiếu không đổi được:\n'+bad.slice(0,8).join('\n'));
 if(view=='vList'){R.vList();hdrSync('vList')}}
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('.vsgb,#lsw');if(!t)return;ev.stopPropagation();ev.preventDefault();if(t.id=='lsw')swapAll();else swapSg(t.dataset.sg)},true);
/* ===== Xem lại: tìm lại phiếu mẫu phù hợp với ảnh (nút mới) ===== */
IC.rescan='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg>';
let RSBUSY=false;
/* trả về {id,f} nếu ảnh khớp rõ hơn với phiếu khác cùng loại; null nếu phiếu hiện tại đúng; undefined nếu không đọc được ảnh */
async function rsFind(e,r){
 const u=await idbGet(r.id);if(!u)return undefined;
 const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);
 const cur=S.papers.find(x=>x.id==(r.pid||e.type));
 try{
  layFor(e,r);const o=proc(c);if(!o)return undefined;
  if(o.fit>=45)return null;
  let best=null;
  for(const q of S.papers){
   if(!cur||q===cur||!q.lay||q.md!=cur.md)continue;
   setLayout(layOf(q,modeOf(q,e)));const r2=proc(c);
   if(r2&&r2.fit>=38&&r2.fit>=o.fit+12&&(!best||r2.fit>best.f))best={id:q.id,f:r2.fit}
  }
  return best
 }catch(x){return undefined}
 finally{layFor(e,r)}
}
async function resetSheets(){
 if(RSBUSY||LOCK())return;const e=ex();if(!e||!e.res.length)return alert('Chưa có bài nào để tìm lại phiếu.');
 RSBUSY=true;let n=0,sug=0;
 try{
  for(const r of e.res){
   n++;toast('Đang tìm lại phiếu: '+n+'/'+e.res.length+'...');
   await new Promise(ok=>setTimeout(ok,20));
   const h=await rsFind(e,r);
   if(h===undefined)continue;
   if(h){r.sg=h.id;sug++}else delete r.sg;
  }
  save();
 }finally{RSBUSY=false}
 if(view=='vList'){R.vList();hdrSync('vList')}
 alert(sug?'Đã tìm lại phiếu cho '+n+' bài. Có '+sug+' bài có vẻ thuộc phiếu khác loại: bấm nút Đổi trong từng bài (hoặc nút Đổi trên thanh tiêu đề) để chuyển sang đúng phiếu.':'Đã tìm lại phiếu cho '+n+' bài. Không có bài nào thuộc phiếu khác loại.');
}
$('#ha').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.id!='lrs'||view!='vList')return;resetSheets()});
/* ===== v4b: Nhận dạng ô tô + Độ nhạy nhận góc phiếu ===== */
const CSLAB={std:'Tiêu chuẩn',hi:'Cao',vhi:'Rất cao (mặc định)'};
const f2=x=>(+x).toFixed(2);
function ndPv(){const q=NDP(),svg=b=>`<svg viewBox="0 0 84 50">${b}</svg>`,g=Math.round(255*(1-q.a*2.2)),dot=Math.min(16,18*Math.sqrt(q.b*2.2)),lg=Math.round(255-(255-110)*q.c);
 $('#ndpa').innerHTML=svg(`<circle cx="42" cy="25" r="18" fill="rgb(${g},${g},${g})" stroke="#555" stroke-width="2"/>`);
 $('#ndpb').innerHTML=svg(`<circle cx="42" cy="25" r="18" fill="#fff" stroke="#555" stroke-width="2.5"/><circle cx="42" cy="25" r="${dot.toFixed(1)}" fill="#555"/>`);
 $('#ndpc').innerHTML=svg(`<circle cx="24" cy="25" r="17" fill="rgb(110,110,110)" stroke="#555" stroke-width="1.5"/><circle cx="60" cy="25" r="17" fill="rgb(${lg},${lg},${lg})" stroke="#555" stroke-width="1.5"/>`)}
R.vNd=()=>{const q=NDP();[['a',q.a],['b',q.b],['c',q.c]].forEach(([k,v])=>{$('#nd-'+k).value=v;$('#ndv'+k).textContent=f2(v)});ndPv()};
['a','b','c'].forEach(k=>{$('#nd-'+k).oninput=e=>{S.nd=Object.assign({},NDP(),{[k]:+e.target.value});$('#ndv'+k).textContent=f2(e.target.value);ndPv();save()}});
$('#ndreset').onclick=()=>{S.nd={a:ND0.a,b:ND0.b,c:ND0.c};save();R.vNd()};
$('#sti-nd').onclick=()=>go('vNd');
$('#sti-cs').onclick=()=>setDlg('Độ nhạy nhận góc phiếu','',[['std','Tiêu chuẩn','Phiếu in rõ, đủ sáng'],['hi','Cao','Phiếu photo hơi nhạt, ô góc bị lấm chấm, chụp hơi nghiêng'],['vhi','Rất cao (mặc định)','Phiếu in rất nhạt hoặc in màu nhạt, góc phiếu bị bóng che. Nếu nhận nhầm, app sẽ yêu cầu chụp lại']],S.cs||'vhi',v=>{S.cs=v;save();R.vSettings()});
{const f=R.vSettings;R.vSettings=function(){f.apply(this,arguments);const q=NDP();$('#snd').textContent=`Độ nhạt ${f2(q.a)} · Mức tô ${f2(q.b)} · Tẩy xoá ${f2(q.c)}`;$('#scs').textContent=CSLAB[S.cs||'vhi']||CSLAB.vhi}}
/* ===== v4c: công tắc cảnh báo + ghi đè bài cũ ===== */
const alText=m=>`⚠ Cảnh báo (${m.length} phiếu):\n`+m.slice(0,12).join('\n')+(m.length>12?'\n… và '+(m.length-12)+' phiếu khác':'');


/* cài đặt Tự động quét */
{const f=R.vSettings;R.vSettings=function(){f.apply(this,arguments);$('#sti-as').classList.toggle('on',(S.autoSec||0)>0)}}
$('#sti-as').onclick=()=>{S.autoSec=(S.autoSec||0)>0?0:2;save();R.vSettings()};
const SWK=[['w4','over']];
SWK.forEach(([id,k])=>$('#sti-'+id).onclick=()=>{S[k]=!S[k];save();R.vSettings()});
{const f=R.vSettings;R.vSettings=function(){f.apply(this,arguments);SWK.forEach(([id,k])=>$('#sti-'+id).classList.toggle('on',!!S[k]))}}
