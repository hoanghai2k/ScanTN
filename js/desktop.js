/* ===== Giao diện máy tính: chuyển nút lên thanh tiêu đề + hiệu ứng dock ===== */
(()=>{
 const KEY='scantn_ui',load=()=>{try{return localStorage.getItem(KEY)}catch(x){return null}};
 let saved=load(),pc=saved?saved=='pc':innerWidth>=900;
 const q=s=>document.querySelector(s),
  fab=q('#fab'),ha=q('#ha'),head=q('header'),grid=q('#mmg'),foot=q('.verfoot'),gear=q('#gearbtn'),cf=q('#cfopen');
 const add=document.createElement('button');add.id='hadd';add.type='button';add.textContent='+';add.onclick=()=>fab.click();
 const box=document.createElement('div');box.id='dkh';head.insertBefore(add,ha);head.appendChild(box);
 const sync=()=>{add.classList.toggle('on',!fab.hidden&&getComputedStyle(fab).display!='none');add.title=fab.title};
 new MutationObserver(sync).observe(fab,{attributes:true});
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 /* gear giữ nguyên chức năng chuyển màn hình khi nằm trên tiêu đề */
 gear.addEventListener('click',()=>{if(box.contains(gear))go('vSettings')});
 /* hiệu ứng dock dùng chung cho menu chính và menu bài kiểm tra */
 const mn=q('#mn'),sel=g=>[...g.children].filter(b=>b.offsetParent);
 const size=(g,x)=>{if(!pc)return;const t=sel(g);
  const w=Math.max(96,Math.floor(Math.min((innerWidth-48-24-5*20)/6,innerHeight-340)));
  t.forEach(b=>b.style.setProperty('--w',w+'px'));
  t.forEach(b=>{const r=b.getBoundingClientRect(),k=x==null?0:Math.max(0,1-Math.abs(x-(r.left+r.width/2))/(w*1.6));
   b.style.transform=k?`scale(${1+.1*Math.sin(k*Math.PI/2)})`:''})};
 const docks=[grid,mn,...document.querySelectorAll('.mmg2')],all=()=>docks.forEach(g=>size(g));
 docks.forEach(g=>{g.addEventListener('mousemove',e=>size(g,e.clientX));g.addEventListener('mouseleave',()=>size(g));
  new MutationObserver(all).observe(g.parentElement,{attributes:true,childList:true,subtree:true,attributeFilter:['class']})});
 new MutationObserver(all).observe(mn,{childList:true});
 /* thống kê: gom mỗi phần (tiêu đề + bảng/biểu đồ) vào một cột */
 const st=q('#st'),title=n=>n.matches('.mu[style*="font-weight:600"]');
 const cols=()=>{if(!pc||st.querySelector(':scope>.stbox'))return;let box=null;
  [...st.children].forEach(n=>{if(title(n)){box=document.createElement('div');box.className='stbox';st.insertBefore(box,n)}if(box)box.appendChild(n)});
  st.classList.toggle('cols',!!box);
  st.querySelectorAll(':scope>.stbox').forEach(b=>{const l=b.lastElementChild;});
  requestAnimationFrame(fitBar)};
 /* kéo biểu đồ cột cao bằng bảng phổ điểm (giãn hàng, chữ không méo) */
 const fitBar=()=>{const t=st.querySelector('.stbox table'),v=[...st.querySelectorAll('.stbox>svg')].find(x=>x.querySelector('rect'));
  if(!pc||!t||!v)return;const o=v.dataset.org||(v.dataset.org=v.outerHTML),n=new DOMParser().parseFromString(o,'text/html').body.firstChild;
  v.setAttribute('viewBox',n.getAttribute('viewBox'));v.innerHTML=n.innerHTML;
  const b=v.getBoundingClientRect(),k=b.height?t.getBoundingClientRect().height/b.height:0;if(k<=1)return;
  const vb=v.getAttribute('viewBox').split(' ').map(Number);vb[3]*=k;v.setAttribute('viewBox',vb.join(' '));
  v.querySelectorAll('rect,text').forEach(e=>['y','height'].forEach(a=>{if(e.hasAttribute(a))e.setAttribute(a,e.getAttribute(a)*k)}))};
 addEventListener('resize',fitBar);
 new MutationObserver(()=>{if(!st.querySelector(':scope>.stbox'))st.classList.remove('cols');cols()}).observe(st,{childList:true});
 /* mỗi phần (tiêu đề + nội dung) một cột */
 const parts=[['#kce','.kh'],['#st2','.stp']].map(([id,head])=>{const el=q(id);
  const run=()=>{if(!pc||el.querySelector(':scope>.pbox'))return;let cur=null;
   [...el.children].forEach(n=>{if(n.matches(head)){cur=document.createElement('div');cur.className='pbox';el.insertBefore(cur,n)}if(cur)cur.appendChild(n)});
   el.classList.toggle('parts',!!cur)};
  new MutationObserver(()=>{if(!el.querySelector(':scope>.pbox'))el.classList.remove('parts');run()}).observe(el,{childList:true});return run});
 /* Giao diện app: từ mục 4 sang cột thứ hai */
 document.querySelectorAll('#vCus .sp').forEach(e=>{if(e.textContent.trim().startsWith('4.'))e.classList.add('colbrk')});
 const place=()=>{(pc?box:foot).append(mode,gear,cf); /* 3 nút luôn đi cùng nhau */
  docks.forEach(g=>[...g.children].forEach(b=>{b.style.removeProperty('--w');b.style.transform=''}));sync();all();cols();parts.forEach(f=>f())};
 const ico=p=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 const PHONE=ico('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),PC=ico('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>');
 const mode=document.createElement('button');mode.id='uimode';mode.type='button';box.appendChild(mode);
 const apply=()=>{document.documentElement.classList.toggle('uipc',pc);mode.innerHTML=pc?PHONE:PC;
  mode.title=pc?'Chuyển sang giao diện điện thoại':'Chuyển sang giao diện máy tính';place();dkSyncView()};
 mode.onclick=()=>{pc=!pc;saved=pc?'pc':'mobile';try{localStorage.setItem(KEY,saved)}catch(x){}apply()};
 addEventListener('resize',()=>{if(!saved&&pc!=(innerWidth>=900)){pc=!pc;apply()}else all()});

 /* ===== Máy tính: bố cục 2 cột (Kiểm tra) & 3 cột (Lớp học) ===== */
 const vHome=q('#vHome'),vNew=q('#vNew'),vNewCard=vNew?vNew.querySelector(':scope>.cd'):null,
  hsb=q('#hsb'),exl=q('#exl'),vClasses=q('#vClasses'),clb=q('#clb'),cll=q('#cll');
 const dsvg=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 const DIC={
  plus:dsvg('<path d="M12 5v14M5 12h14"/>'),
  srch:dsvg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
  sort:dsvg('<path d="M3 6h18M6 12h12M10 18h4"/>'),
  del:dsvg('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
  qr:dsvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2"/>'),
  share:dsvg('<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.3 10.8l7.4-4M8.3 13.2l7.4 4"/>'),
  sum:dsvg('<path d="M18 4H6l6 8-6 8h12"/>')
 };
 let dkHome=null,dkCls=null,dkHomeOn=false,dkClsOn=false,dkCsShow=false,dkSsShow=false,dkSsq='';

 function dkHomeEnsure(){
  if(dkHome)return dkHome;
  dkHome=document.createElement('div');dkHome.id='dkHome';
  dkHome.innerHTML=`<div class="dk-pane dk-h-l">
   <div class="dk-ph"><span class="dk-pt">Danh sách bài kiểm tra<small id="dkhcnt"></small></span>
    <div class="dk-pa">
     <button type="button" class="dk-ib" id="dkh-sr" title="Tìm kiếm">${DIC.srch}</button>
     <button type="button" class="dk-ib" id="dkh-so" title="Sắp xếp ngày tạo (tăng / giảm)">${DIC.sort}</button>
     <button type="button" class="dk-ib del" id="dkh-del" title="Xóa tất cả bài kiểm tra">${DIC.del}</button>
    </div></div>
   <div class="dk-pb" id="dkh-lb"></div></div>
  <div class="dk-pane dk-h-r">
   <div class="dk-ph"><span class="dk-pt" id="dkh-rt">Tạo bài kiểm tra mới</span>
    <div class="dk-pa">
     <button type="button" class="dk-tb pri" id="dkh-open" hidden>Mở bài thi</button>
     <button type="button" class="dk-tb" id="dkh-new" hidden>+ Tạo mới</button>
    </div></div>
   <div class="dk-pb" id="dkh-rb"></div></div>`;
  dkHome.querySelector('#dkh-sr').onclick=()=>{if(!hsb)return;hsb.hidden=!hsb.hidden;if(hsb.hidden){XHQ='';const i=q('#hsq');if(i)i.value='';R.vHome()}else{const i=q('#hsq');if(i)i.focus()}};
  dkHome.querySelector('#dkh-so').onclick=()=>{XHS=XHS=='dd'?'da':'dd';R.vHome();toast(XHS=='dd'?'Ngày tạo: mới nhất trước':'Ngày tạo: cũ nhất trước')};
  dkHome.querySelector('#dkh-del').onclick=async()=>{if(!S.exams.length)return alert('Chưa có bài kiểm tra nào để xoá.');if(await appConfirm('Xoá TOÀN BỘ '+S.exams.length+' bài kiểm tra và kết quả chấm?\nThao tác này không thể hoàn tác.')){S.exams.forEach(e=>e.res.forEach(r=>idbDel(r.id)));S.exams=[];S.cur=null;EDIT=null;XHQ='';const i=q('#hsq');if(i)i.value='';save();R.vHome();window.dkHomeReset()}};
  dkHome.querySelector('#dkh-open').onclick=()=>{if(EDIT){S.cur=EDIT;MB='vHome';go('vMenu')}};
  dkHome.querySelector('#dkh-new').onclick=()=>window.dkHomeReset();
  return dkHome;
 }
 function dkHomeSyncTitle(){
  if(!dkHome)return;
  const rt=q('#dkh-rt'),bo=q('#dkh-open'),bn=q('#dkh-new'),rp=dkHome.querySelector('.dk-h-r');
  const e=EDIT&&S.exams.find(x=>x.id==EDIT);
  if(rp){rp.classList.toggle('mode-edit',!!e);rp.classList.toggle('mode-new',!e)}
  if(rt)rt.innerHTML=e?'<span class="dk-mode-tag edit">Sửa bài kiểm tra</span><span class="dk-mode-nm">'+esc(e.name)+'</span>':'<span class="dk-mode-tag new">Tạo bài kiểm tra mới</span>';
  if(bo)bo.hidden=!e;if(bn)bn.hidden=!e;
 }
 window.dkHomeSyncCount=()=>{
  const el=q('#dkhcnt');if(el)el.textContent='('+S.exams.length+')';
 };
 window.dkHomeEdit=id=>{
  const x=S.exams.find(e=>e.id==id);if(!x)return;
  if(isRO(x))return roMsg();
  S.cur=id;EDIT=id;COPY=null;NC=null;
  if(R.vNew)R.vNew();
  q('#ti').textContent='Kiểm tra';
  dkHomeSyncTitle();
  if(exl)exl.querySelectorAll('.it').forEach(el=>el.classList.toggle('sel',el.dataset.id==id));
  const rb=q('#dkh-rb');if(rb)rb.scrollTop=0;
 };
 window.dkHomeReset=()=>{
  EDIT=null;COPY=null;NC=null;
  if(R.vNew)R.vNew();
  q('#ti').textContent='Kiểm tra';
  dkHomeSyncTitle();
  if(exl)exl.querySelectorAll('.it').forEach(el=>el.classList.remove('sel'));
  const rb=q('#dkh-rb');if(rb)rb.scrollTop=0;
 };
 function dkHomeMount(){
  if(!vHome||!exl||!vNewCard||dkHomeOn)return;
  const d=dkHomeEnsure();
  if(!d.parentNode)vHome.appendChild(d);
  if(hsb)d.querySelector('#dkh-lb').appendChild(hsb);
  d.querySelector('#dkh-lb').appendChild(exl);
  d.querySelector('#dkh-rb').appendChild(vNewCard);
  vHome.classList.add('dk-on');document.body.classList.add('dk-vh');dkHomeOn=true;
  if(EDIT&&!S.exams.find(x=>x.id==EDIT))EDIT=null;
  COPY=null;NC=null;
  if(R.vNew)R.vNew();
  q('#ti').textContent='Kiểm tra';
  dkHomeSyncTitle();window.dkHomeSyncCount();
 }
 function dkHomeUnmount(){
  if(!dkHomeOn)return;
  if(hsb)vHome.appendChild(hsb);
  if(exl)vHome.appendChild(exl);
  if(vNewCard&&vNew)vNew.appendChild(vNewCard);
  if(dkHome&&dkHome.parentNode)dkHome.remove();
  vHome.classList.remove('dk-on');document.body.classList.remove('dk-vh');dkHomeOn=false;
 }

 function dkClsEnsure(){
  if(dkCls)return dkCls;
  dkCls=document.createElement('div');dkCls.id='dkCls';
  dkCls.innerHTML=`<div class="dk-pane dk-c-l">
   <div class="dk-ph"><span class="dk-pt">Lớp học<small id="dkccnt"></small></span>
    <div class="dk-pa">
     <button type="button" class="dk-ib" id="dkc-add" title="Tạo lớp mới">${DIC.plus}</button>
     <button type="button" class="dk-ib" id="dkc-sr" title="Tìm lớp">${DIC.srch}</button>
     <button type="button" class="dk-ib" id="dkc-so" title="Sắp xếp tên lớp (A→Z / Z→A)">${DIC.sort}</button>
     <button type="button" class="dk-ib del" id="dkc-del" title="Xóa tất cả lớp">${DIC.del}</button>
    </div></div>
   <div class="dk-pb" id="dkc-lb"></div></div>
  <div class="dk-pane dk-c-m">
   <div class="dk-ph"><span class="dk-pt" id="dkc-st">Học sinh</span>
    <div class="dk-pa">
     <button type="button" class="dk-ib" id="dks-add" title="Thêm học sinh">${DIC.plus}</button>
     <button type="button" class="dk-ib" id="dks-sr" title="Tìm học sinh">${DIC.srch}</button>
     <button type="button" class="dk-ib" id="dks-sh" title="Chia sẻ">${DIC.share}</button>
     <button type="button" class="dk-ib del" id="dks-del" title="Xóa toàn bộ danh sách">${DIC.del}</button>
    </div></div>
   <div class="dk-pb" id="dkc-sbody"><div class="dk-csb" id="dkc-ssb" hidden><input id="dkc-ssq" type="search" placeholder="Tìm tên / số báo danh / phòng…"></div><div id="dkc-sb"></div></div></div>
  <div class="dk-pane dk-c-r">
   <div class="dk-ph"><span class="dk-pt" id="dkc-et">Kiểm tra</span>
    <div class="dk-pa">
     <button type="button" class="dk-ib" id="dke-add" title="Tạo bài cho lớp này">${DIC.plus}</button>
     <button type="button" class="dk-ib" id="dke-sr" title="Tìm bài kiểm tra">${DIC.srch}</button>
     <button type="button" class="dk-ib" id="dke-so" title="Sắp xếp">${DIC.sort}</button>
     <button type="button" class="dk-ib del" id="dke-del" title="Xóa tất cả bài kiểm tra của lớp">${DIC.del}</button>
    </div></div>
   <div class="dk-pb" id="dkc-eb"><div class="dk-csb" id="dkc-csb" hidden><input id="dkc-csq" type="search" placeholder="Tìm theo tên bài…"></div><div id="dkc-el"></div></div></div>`;

  const curC=()=>{const c=CC&&cls(CC);if(!c)alert('Hãy chọn hoặc tạo một lớp học trước.');return c};
  dkCls.querySelector('#dkc-add').onclick=()=>addClass();
  dkCls.querySelector('#dkc-sr').onclick=()=>{if(!clb)return;clb.hidden=!clb.hidden;if(clb.hidden){const i=q('#clq');if(i)i.value='';R.vClasses()}else{const i=q('#clq');if(i)i.focus()}};
  dkCls.querySelector('#dkc-so').onclick=()=>{XCLS=XCLS=='nd'?'na':'nd';R.vClasses();toast(XCLS=='nd'?'Sắp xếp lớp: Z → A':'Sắp xếp lớp: A → Z')};
  dkCls.querySelector('#dkc-del').onclick=async()=>{if(!S.classes.length)return alert('Chưa có lớp nào để xoá.');if(await appConfirm('Xoá TOÀN BỘ '+S.classes.length+' lớp và danh sách học sinh?\nCác bài kiểm tra vẫn được giữ lại (không còn gắn lớp).\nThao tác này không thể hoàn tác.')){S.exams.forEach(e=>{if(e.cls)e.cls=''});S.classes=[];CC=null;save();R.vClasses()}};

  dkCls.querySelector('#dks-add').onclick=ev=>{const c=curC();if(!c)return;const f2=q('#fcl2')||(()=>{const i=document.createElement('input');i.id='fcl2';i.type='file';i.accept='.xlsx,.xls,.csv';i.hidden=true;i.onchange=()=>{if(i.files[0])impStudents(i.files[0]);i.value=''};document.body.appendChild(i);return i})();showPM([{ic:MIC.xls,t:'Nhập file Excel',fn:()=>f2.click()},{ic:MIC.img,t:'Nhập ảnh QrCode',fn:()=>{QR.cb=STUQR(c);QR.pick()}},{ic:MIC.kb,t:'Thêm thủ công',fn:()=>stuForm(c,null)}],ev.currentTarget)};
  dkCls.querySelector('#dks-sr').onclick=()=>{dkSsShow=!dkSsShow;const b=q('#dkc-ssb'),inp=q('#dkc-ssq');if(b)b.hidden=!dkSsShow;if(!dkSsShow){dkSsq='';if(inp)inp.value='';window.dkClsRender()}else if(inp)inp.focus()};
  dkCls.querySelector('#dkc-ssq').oninput=ev=>{dkSsq=ev.target.value;window.dkClsRender()};
  dkCls.querySelector('#dks-sh').onclick=ev=>{const c=curC();if(!c)return;showPM([{ic:MIC.xls,t:'Chia sẻ Excel',fn:()=>shareStuXls(c)},{ic:MIC.qr,t:'Chia sẻ QrCode',fn:()=>shareStuQr(c).catch(x=>alert('Không chia sẻ được: '+(x&&x.message||x)))}],ev.currentTarget)};
  dkCls.querySelector('#dks-del').onclick=async()=>{const c=curC();if(!c)return;if(!c.students.length)return alert('Danh sách học sinh đang trống.');if(await appConfirm('Xoá TOÀN BỘ '+c.students.length+' học sinh của lớp "'+c.name+'"?\nThao tác này không thể hoàn tác.')){c.students=[];save();window.dkClsRender();R.vClasses()}};

  dkCls.querySelector('#dke-add').onclick=()=>{const c=curC();if(!c)return;EDIT=null;NC=c.id;go('vNew')};
  dkCls.querySelector('#dke-sr').onclick=()=>{dkCsShow=!dkCsShow;const b=q('#dkc-csb'),inp=q('#dkc-csq');if(b)b.hidden=!dkCsShow;if(!dkCsShow){XCQ='';if(inp)inp.value='';window.dkClsRender()}else if(inp)inp.focus()};
  dkCls.querySelector('#dke-so').onclick=()=>{XCS=XCS=='dd'?'da':'dd';window.dkClsRender();toast(XCS=='dd'?'Ngày tạo: mới nhất trước':'Ngày tạo: cũ nhất trước')};
  dkCls.querySelector('#dke-del').onclick=async()=>{const c=curC();if(!c)return;const L=S.exams.filter(e=>e.cls==c.id);if(!L.length)return alert('Lớp này chưa có bài kiểm tra nào để xoá.');if(await appConfirm('Xoá TOÀN BỘ '+L.length+' bài kiểm tra của lớp "'+c.name+'" và kết quả chấm?\nThao tác này không thể hoàn tác.')){L.forEach(e=>e.res.forEach(r=>idbDel(r.id)));if(L.some(e=>e.id==S.cur))S.cur=null;S.exams=S.exams.filter(e=>e.cls!=c.id);XCQ='';const inp=q('#dkc-csq');if(inp)inp.value='';save();R.vClasses()}};
  dkCls.querySelector('#dkc-csq').oninput=ev=>{XCQ=ev.target.value;window.dkClsRender()};

  dkCls.querySelector('#dkc-sb').onclick=async ev=>{const pcEl=ev.target.closest('.pc');if(!pcEl||!pcEl.dataset.sid)return;const c=CC&&cls(CC);if(!c)return;const s=c.students.find(x=>x.id==pcEl.dataset.sid);if(!s)return;const dl=ev.target.closest('.ea-dl');if(dl){ev.stopPropagation();if(await appConfirm('Xoá học sinh "'+s.name+'" khỏi lớp "'+c.name+'"?')){c.students=c.students.filter(x=>x!==s);save();window.dkClsRender();R.vClasses()}return}stuForm(c,s)};
  dkCls.querySelector('#dkc-el').onclick=async ev=>{const pcEl=ev.target.closest('.pc');if(!pcEl||!pcEl.dataset.id)return;const dl=ev.target.closest('.ea-dl');if(dl){ev.stopPropagation();const ex0=S.exams.find(x=>x.id==pcEl.dataset.id);if(!ex0)return;if(await appConfirm('Xoá bài kiểm tra "'+ex0.name+'" và kết quả chấm?\nThao tác này không thể hoàn tác.')){ex0.res.forEach(r=>idbDel(r.id));if(S.cur==ex0.id)S.cur=null;S.exams=S.exams.filter(x=>x.id!=ex0.id);save();R.vClasses()}return}S.cur=pcEl.dataset.id;MB='vClasses';go('vMenu')};
  return dkCls;
 }
 window.dkClsRender=()=>{
  if(!dkClsOn||!dkCls)return;
  const cnt=q('#dkccnt');if(cnt)cnt.textContent='('+S.classes.length+')';
  const c=CC&&cls(CC),st=q('#dkc-st'),et=q('#dkc-et'),sb=q('#dkc-sb'),el=q('#dkc-el');
  if(!c){
   if(st)st.textContent='Học sinh';
   if(et)et.textContent='Kiểm tra';
   if(sb)sb.innerHTML='<p class="mu">Chọn một lớp ở cột bên trái để xem danh sách học sinh.</p>';
   if(el)el.innerHTML='<p class="mu">Chọn một lớp ở cột bên trái để xem các bài kiểm tra.</p>';
   return;
  }
  if(st)st.innerHTML='Học sinh<small>'+esc(c.name)+' · '+c.students.length+'</small>';
  sortStu(c);
  const sq=nrm((dkSsq||'').trim()),stList=sq?c.students.filter(s=>nrm(s.name+' '+(s.sbd||'')+' '+(rmFmt(s.room)||'')).includes(sq)):c.students;
  if(sb)sb.innerHTML=stList.length?stList.map(s=>`<div class="pc pc-stu" data-sid="${s.id}"><div style="min-width:0;flex:1"><div class="pn">${esc(s.name)}</div><div class="ps">${esc(c.name)}${s.room&&rmFmt(s.room)?' · '+esc(rmFmt(s.room)):''}</div></div><div style="text-align:center;flex:none"><div class="pl">Số báo danh</div><div class="pv">${esc(s.sbd)||'—'}</div></div><button type="button" class="ea-bt ea-dl" data-act="del" title="Xoá học sinh" aria-label="Xoá">${DIC.del}</button></div>`).join(''):c.students.length?'<p class="mu">Không tìm thấy học sinh phù hợp.</p>':'<p class="mu">Chưa có học sinh. Bấm nút + ở góc trên khung này để nhập Excel, QR hoặc thêm thủ công.</p>';
  const A=S.exams.filter(e=>e.cls==c.id),L=clsExSorted(A);
  if(et)et.innerHTML='Kiểm tra<small>'+esc(c.name)+' · '+A.length+'</small>';
  if(el)el.innerHTML=L.length?L.map(e=>`<div class="pc pc-ex" data-id="${e.id}"><div style="min-width:0;flex:1"><div class="pn">${exLab(e)}</div><div class="ps">Ngày ${edate(e)}</div></div><div style="text-align:right;flex:none"><div class="pl">Bài đã chấm</div><div class="pv">${e.res.length}</div></div><button type="button" class="ea-bt ea-dl" data-act="del" title="Xoá bài kiểm tra">${DIC.del}</button></div>`).join(''):A.length?'<p class="mu">Không tìm thấy bài kiểm tra phù hợp.</p>':'<p class="mu">Lớp này chưa có bài kiểm tra. Bấm nút + ở góc trên khung này để tạo bài mới.</p>';
 };
 function dkClsMount(){
  if(!vClasses||!cll||dkClsOn)return;
  const d=dkClsEnsure();
  if(!d.parentNode)vClasses.appendChild(d);
  if(clb)d.querySelector('#dkc-lb').appendChild(clb);
  d.querySelector('#dkc-lb').appendChild(cll);
  vClasses.classList.add('dk-on');document.body.classList.add('dk-vc');dkClsOn=true;
  if(!CC||!cls(CC)){const L=clsSorted();if(L.length)CC=L[0].id}
  window.dkClsRender();
 }
 function dkClsUnmount(){
  if(!dkClsOn)return;
  if(clb)vClasses.appendChild(clb);
  if(cll)vClasses.appendChild(cll);
  if(dkCls&&dkCls.parentNode)dkCls.remove();
  vClasses.classList.remove('dk-on');document.body.classList.remove('dk-vc');dkClsOn=false;
 }

 /* ===== Máy tính: Chi tiết bài (3 cột độc lập + phím mũi tên trái/phải) ===== */
 const vDet=q('#vDet'),detC1=vDet?vDet.querySelector(':scope>.cd:nth-child(1)'):null,detRow=detC1?detC1.querySelector(':scope>.row'):null;
 let detNav=null,detDscRow=null,detBadge=null;
 function dkDetSync(){
  if(!vDet||!detC1||!detRow)return;
  const dsc=q('#dsc'),pos=q('#pos');
  if(pc&&view=='vDet'){
   if(!detNav){detNav=document.createElement('div');detNav.id='dk-det-nav';detNav.className='cd'}
   if(!detNav.parentNode)vDet.insertBefore(detNav,vDet.firstChild);
   if(detRow.parentNode!==detNav)detNav.appendChild(detRow);
   if(dsc){
    if(!detDscRow){detDscRow=document.createElement('div');detDscRow.id='dk-dsc-row'}
    if(!detBadge){detBadge=document.createElement('span');detBadge.id='dk-pos-badge';detBadge.className='dk-pos-badge'}
    if(dsc.parentNode!==detDscRow){dsc.parentNode.insertBefore(detDscRow,dsc);detDscRow.appendChild(dsc)}
    if(detBadge.parentNode!==detDscRow)detDscRow.appendChild(detBadge);
    const pv=pos?pos.textContent.trim():'';
    detBadge.hidden=!pv;
    if(pv)detBadge.textContent=(S.lang==='en'?'Sheet ':'Phiếu ')+pv;
   }
  }else{
   if(detRow.parentNode!==detC1)detC1.insertBefore(detRow,detC1.firstChild);
   if(detNav&&detNav.parentNode)detNav.remove();
   if(detDscRow&&detDscRow.parentNode&&dsc){detDscRow.parentNode.insertBefore(dsc,detDscRow);detDscRow.remove()}
  }
 }
 addEventListener('keydown',ev=>{
  if(!pc||view!=='vDet')return;
  const md=q('#md');if(md&&!md.hidden)return;
  const t=ev.target;if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName))return;
  if(ev.key==='ArrowLeft'){ev.preventDefault();const b=q('#pv');if(b)b.click()}
  else if(ev.key==='ArrowRight'){ev.preventDefault();const b=q('#nx');if(b)b.click()}
 });

 function dkSyncView(){
  if(pc&&view=='vHome'){dkClsUnmount();dkHomeMount()}
  else if(pc&&view=='vClasses'){dkHomeUnmount();dkClsMount()}
  else{dkHomeUnmount();dkClsUnmount()}
  dkDetSync();
 }

 /* Hook go(), R.vNew, R.vClass, R.vDet để đồng bộ khung máy tính tự động */
 {const _go=go;go=function(v){const r=_go.apply(this,arguments);dkSyncView();return r}}
 {const _vn=R.vNew;R.vNew=function(){const r=_vn.apply(this,arguments);if(dkHomeOn&&view=='vHome'){q('#ti').textContent='Kiểm tra';dkHomeSyncTitle()}return r}}
 {const _vc=R.vClass;R.vClass=function(){if(dkClsOn&&view=='vClasses'){R.vClasses();return}return _vc.apply(this,arguments)}}
 {const _vd=R.vDet;R.vDet=function(){const r=_vd.apply(this,arguments);dkDetSync();return r}}

 apply();
 document.documentElement.classList.remove('uiwait');
})();
