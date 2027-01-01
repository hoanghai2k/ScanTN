/* ===== họ tên / số báo danh trong bài: chọn từ danh sách lớp, hoặc nhập ngoài danh sách ===== */
let PCLS=null,CLSASKED=new Set();
const nmKey=t=>String(t||'').trim().replace(/\s+/g,' ').toLowerCase();
async function stuFill(){if(LOCK())return;const r=rr(),e=ex(),c=e.cls&&cls(e.cls),ns=$('#dname').value.trim(),sb=$('#dsbd').value.trim(),sbInp=$('#dsbd');
 r.sbd=sb;
 if(dupSbd(e,r)){alert(`Số báo danh ${sb} đã có ở bài khác trong bài kiểm tra này. Không thể nhập trùng.`);const p=sbInp.dataset.prev||'';r.sbd=p;sbInp.value=p;save();upd();return}
 if(!c){r.name=ns;r.sbd=sb;save();upd();
  if((ns||sb)&&!CLSASKED.has(r.id)){CLSASKED.add(r.id);if(await appConfirm('Bài này chưa thuộc lớp nào.\nTạo lớp mới để gắn bài và lưu học sinh này vào lớp?')){PCLS={eid:e.id,rid:r.id,name:ns,sbd:sb};go('vClasses');addClass()}}
  return}
 const bySbd=sb?c.students.find(x=>nsb(x.sbd)==nsb(sb)):null,byNm=ns?c.students.find(x=>nmKey(x.name)==nmKey(ns)):null;
 const m=bySbd&&(!ns||nmKey(bySbd.name)==nmKey(ns))?bySbd:(byNm&&!sb?byNm:null);
 if(m){r.sbd=m.sbd||'';r.name='';$('#dname').value=m.name;$('#dsbd').value=m.sbd||'';if(m.room){r.room=rmFmt(m.room);$('#droom').value=r.room}save();upd();return}
 if(bySbd){r.sbd=sb;r.name=ns;save();upd();alert(`Số báo danh ${sb} đã là của "${bySbd.name}" trong lớp "${c.name}". Bài giữ tên vừa nhập, không thêm vào lớp.`);return}
 r.sbd=sb;r.name=ns;
 if(ns&&sb&&(await appConfirm(`Học sinh "${ns}" (SBD ${sb}) chưa có trong lớp "${c.name}".\nBấm Đồng ý để thêm vào lớp và giữ lại.\nBấm Huỷ để chỉ giữ trong bài này.`))){c.students.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:ns,sbd:sb});sortStu(c);r.name=''}
 save();upd()}


/* ===== gợi ý học sinh khi nhập tay: gõ một phần, không cần đúng thứ tự, không dấu vẫn tìm được ===== */
let SGL=[];
const vnNorm=t=>String(t==null?'':t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'d').toLowerCase().replace(/\s+/g,' ').trim();
const sgMatch=(q,t)=>{const toks=vnNorm(q).split(' ').filter(Boolean),h=vnNorm(t);return toks.length>0&&toks.every(k=>h.includes(k))};
function sgBox(){let b=$('#sgl');if(!b){b=document.createElement('div');b.id='sgl';b.hidden=true;b.style.cssText='position:fixed;z-index:999;background:var(--cd);color:var(--tx);border:1px solid var(--ln);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.18);max-height:240px;overflow:auto';document.body.appendChild(b);b.addEventListener('mousedown',ev=>{const d=ev.target.closest('.sgi');if(!d)return;ev.preventDefault();sgPick(+d.dataset.i)})}return b}
function sgHide(){const b=$('#sgl');if(b)b.hidden=true;SGL=[]}
function sgShow(inp,kind){const e=S.cur&&ex(),c=e&&e.cls&&cls(e.cls),q=inp.value.trim();
 if(!c||!q){sgHide();return}
 SGL=c.students.filter(x=>kind=='n'?sgMatch(q,x.name):(x.sbd&&sgMatch(q,String(x.sbd)))).slice(0,8);
 if(!SGL.length){sgHide();return}
 const b=sgBox(),rc=inp.getBoundingClientRect();
 b.innerHTML=SGL.map((x,i)=>`<div class="sgi" data-i="${i}" style="padding:10px 14px;cursor:pointer;border-bottom:1px solid var(--ln)"><b>${esc(x.name)}</b> <span class="mu">· SBD ${esc(x.sbd||'—')}</span></div>`).join('');
 b.style.left=rc.left+'px';b.style.top=(rc.bottom+4)+'px';b.style.width=rc.width+'px';b.hidden=false}
function sgPick(i){const x=SGL[i];sgHide();if(!x)return;$('#dname').value=x.name;$('#dsbd').value=x.sbd||'';stuFill()}
['dname','dsbd'].forEach(id=>{const el=$('#'+id),kind=id=='dname'?'n':'s';
 el.addEventListener('input',()=>sgShow(el,kind));
 el.addEventListener('blur',()=>setTimeout(sgHide,150));
 el.addEventListener('keydown',ev=>{if(ev.key=='Enter'&&SGL.length){ev.preventDefault();sgPick(0)}else if(ev.key=='Escape')sgHide()})});
/* mũi tên cuối ô họ tên / số báo danh: mở cả danh sách học sinh của lớp để chọn */
function sgOpenAll(inp,kind){const e=S.cur&&ex(),c=e&&e.cls&&cls(e.cls),b=$('#sgl');
 if(!c||!c.students.length)return alert('Lớp chưa có học sinh nào.');
 if(b&&!b.hidden){sgHide();return}
 SGL=[...c.students];
 const bx=sgBox(),rc=inp.getBoundingClientRect();
 bx.innerHTML=SGL.map((x,i)=>`<div class="sgi" data-i="${i}" style="padding:10px 14px;cursor:pointer;border-bottom:1px solid var(--ln)"><b>${esc(x.name)}</b> <span class="mu">· SBD ${esc(x.sbd||'—')}</span></div>`).join('');
 bx.style.left=rc.left+'px';bx.style.top=(rc.bottom+4)+'px';bx.style.width=rc.width+'px';bx.style.maxHeight='320px';bx.hidden=false}
['dname','dsbd'].forEach(id=>{const el=$('#'+id);if(!el||el.parentNode.classList.contains('dwrap'))return;
 const w=document.createElement('div');w.className='dwrap';w.style.cssText='position:relative';
 el.parentNode.insertBefore(w,el);w.appendChild(el);el.style.paddingRight='40px';
 const btn=document.createElement('button');btn.type='button';btn.tabIndex=-1;btn.title='Chọn từ danh sách lớp';btn.textContent='▾';
 btn.style.cssText='position:absolute;right:4px;top:50%;transform:translateY(-50%);width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--ac);font-size:20px;cursor:pointer;padding:0;line-height:1';
 btn.addEventListener('mousedown',ev=>ev.preventDefault());
 btn.addEventListener('click',()=>{el.focus();sgOpenAll(el,id=='dname'?'n':'s')});
 w.appendChild(btn)});
R.vClass=()=>{const c=cls(CC);document.querySelectorAll('#tabs .tb').forEach(t=>t.classList.toggle('on',t.dataset.t==CT));setFab(CT=='s'?null:()=>{EDIT=null;NC=CC;go('vNew')},'Tạo bài mới cho lớp này');
 if(CT=='e'){const A=S.exams.filter(e=>e.cls==c.id),L=clsExSorted(A);
  $('#ct').innerHTML=(L.length?L.map(e=>`<div class="pc pc-ex" data-id="${e.id}"><div style="min-width:0;flex:1"><div class="pn">${exLab(e)}</div><div class="ps">Ngày ${edate(e)}</div></div><div style="text-align:right;flex:none"><div class="pl">Bài đã chấm</div><div class="pv">${e.res.length}</div></div><button type="button" class="ea-bt ea-dl" data-act="del" title="Xoá bài kiểm tra">${MIC.del}</button></div>`).join(''):A.length?'<p class="mu">Không tìm thấy bài kiểm tra phù hợp.</p>':'<p class="mu">Lớp này chưa có bài kiểm tra. Khi tạo bài mới, chọn lớp này ở ô Lớp.</p>')}
 else{sortStu(c);$('#ct').innerHTML=(c.students.length?c.students.map(s=>`<div class="pc pc-stu" data-sid="${s.id}"><div style="min-width:0;flex:1"><div class="pn">${esc(s.name)}</div><div class="ps">${esc(c.name)}${s.room&&rmFmt(s.room)?' · '+esc(rmFmt(s.room)):''}</div></div><div style="text-align:center;flex:none"><div class="pl">Số báo danh</div><div class="pv">${esc(s.sbd)||'—'}</div></div><button type="button" class="ea-bt ea-dl" data-act="del" title="Xoá học sinh" aria-label="Xoá">${MIC.del}</button></div>`).join(''):'<p class="mu">Chưa có học sinh. Bấm dấu + trên thanh menu để nhập file Excel, nhập ảnh QrCode hoặc thêm thủ công.</p>')}};
$('#tabs').onclick=ev=>{const t=ev.target.closest('.tb');if(!t)return;CT=t.dataset.t;R.vClass();hdrSync('vClass')};
function stuForm(c,s){modal(s?'Sửa học sinh':'Thêm học sinh',[{l:'Họ và tên',v:s?s.name:''},{l:'Số báo danh',v:s?s.sbd:'',m:'numeric'},{l:'Phòng thi (không bắt buộc)',v:s&&s.room?s.room:''}],([n,b,rm])=>{
 if(!n){alert('Nhập họ và tên.');return false}
 if(b&&c.students.some(x=>x!==s&&nsb(x.sbd)==nsb(b))){alert(`Đã tồn tại Số báo danh ${b}. Đề nghị nhập Số báo danh khác!`);const f=$('#mf1');f.value='';f.focus();return false}
 if(s){s.name=n;s.sbd=b;if(rm)s.room=rm;else delete s.room}else{const ns={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:n,sbd:b};if(rm)ns.room=rm;c.students.push(ns)}save();R.vClass()},
 null)}
$('#ct').onclick=async ev=>{const c=cls(CC),pc=ev.target.closest('.pc');
 const dl=ev.target.closest('.ea-dl');if(dl&&pc&&pc.dataset.id){ev.stopPropagation();const ex0=S.exams.find(x=>x.id==pc.dataset.id);if(!ex0)return;if(await appConfirm('Xoá bài kiểm tra "'+ex0.name+'" và kết quả chấm?\nThao tác này không thể hoàn tác.')){ex0.res.forEach(r=>idbDel(r.id));if(S.cur==ex0.id)S.cur=null;S.exams=S.exams.filter(x=>x.id!=ex0.id);save();R.vClass()}return}
 if(dl&&pc&&pc.dataset.sid){ev.stopPropagation();const st0=c.students.find(x=>x.id==pc.dataset.sid);if(!st0)return;if(await appConfirm('Xoá học sinh "'+st0.name+'" khỏi lớp "'+c.name+'"?')){c.students=c.students.filter(x=>x!==st0);save();R.vClass()}return}
 if(ev.target.closest('#xcls'))return expClass();
 if(pc&&pc.dataset.id){S.cur=pc.dataset.id;MB='vClass';return go('vMenu')}
 if(pc&&pc.dataset.sid)stuForm(c,c.students.find(x=>x.id==pc.dataset.sid))};
$('#ct').onchange=ev=>{if(ev.target.id=='fcl'){const f=ev.target.files[0];ev.target.value='';if(f)impStudents(f)}};
const clsKey=t=>String(t==null?'':t).trim().replace(/^(l[ớo]p|class)\s*[:.\-]?\s*/i,'').replace(/\s+/g,'').toUpperCase();
const clsLabel=t=>{const x=String(t==null?'':t).trim().replace(/^(l[ớo]p|class)\s*[:.\-]?\s*/i,'').replace(/\s+/g,' ').toUpperCase();return x?(S.lang==='en'?'Class ':'Lớp ')+x:''};
async function impStudents(f,all){const cur=all?null:cls(CC);
 try{if(!window.XLSX)await loadJs(XL)}catch(x){return alert('Chưa tải được thư viện Excel (thiếu file libs/xlsx.full.min.js hoặc chưa có mạng).')}
 try{const wb=XLSX.read(await f.arrayBuffer(),{type:'array'}),rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''});if(!rows.length)return alert('File trống.');
  const h=rows[0].map(x=>String(x).trim().toLowerCase()),fi=re=>h.findIndex(x=>re.test(x));let ni=fi(/name|họ|tên/),si=fi(/phách|sbd|báo danh|candidate|anonymous/),ri=fi(/phòng|phong|room/),ci=fi(/^lớp$|^lop$|^class$|^lớp\b/);
  const hasH=ni>=0||si>=0||ri>=0||ci>=0;if(ni<0)ni=1;if(si<0)si=2;if(ri<0&&!hasH)ri=3;if(ci<0&&!hasH)ci=4;
  const cell=(r,i)=>i>=0&&r[i]!=null?String(r[i]).trim():'',data=rows.slice(hasH?1:0),hasC=ci>=0&&data.some(r=>cell(r,ci));
  if(all){const named=data.filter(r=>cell(r,ni)),miss=named.filter(r=>!hasC||!clsKey(cell(r,ci))).length;
   if(miss&&miss==named.length)return alert(`Cả ${miss} học sinh trong file đều chưa có Lớp nên chưa nhập được.\nHãy bổ sung tên lớp (cột Lớp) rồi nhập lại.`);
   if(miss&&!(await appConfirm(`Có ${miss}/${named.length} học sinh chưa có Lớp.\n\nĐồng ý: nhập tiếp ${named.length-miss} học sinh có lớp, bỏ qua ${miss} học sinh còn lại.\nHuỷ: dừng lại để bổ sung lớp trong file Excel.`)))return}
  const newC=[],touched=new Set();let add=0,upd=0,updR=0,skip=0;
  data.forEach(r=>{const n=cell(r,ni),b=cell(r,si),rm=cell(r,ri),lc=hasC?cell(r,ci):'';if(!n)return;
   let c=cur;
   if(lc){const k=clsKey(lc);if(k){c=S.classes.find(x=>clsKey(x.name)==k);if(!c){c={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:clsLabel(lc),students:[]};S.classes.push(c);newC.push(c.name)}}}
   if(!c){skip++;return}
   touched.add(c.id);
   const o=b&&c.students.find(x=>nsb(x.sbd)==nsb(b));
   if(o){if(o.name!=n){o.name=n;upd++}if(rm&&rmFmt(o.room)!=rmFmt(rm)){o.room=rm;updR++}}
   else{const ns={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:n,sbd:b};if(rm)ns.room=rm;c.students.push(ns);add++}});
  save();all?R.vClasses():R.vClass();
  alert(`Đã nhập ${add} học sinh mới`+(newC.length?`, tạo ${newC.length} lớp mới (${newC.join(', ')})`:'')+(hasC&&touched.size?` — dữ liệu thuộc ${touched.size} lớp`:'')+(upd?`, cập nhật tên ${upd} học sinh trùng Số báo danh`:'')+(updR?`, cập nhật phòng thi ${updR} học sinh`:'')+(skip?`. Bỏ qua ${skip} dòng không có lớp`:'')+'.')}catch(x){alert('Không đọc được file Excel.')}}

/* đáp án */
let KC=null;
const tg=(p,q,i,f)=>`<button class="tg f${f}" data-p="${p}" data-q="${q}" data-i="${i}">${f=='1'?'✓':f=='2'?'✗':''}</button>`;
R.vKey=()=>{const e=ex();if(!e)return;const ks=Object.keys(e.codes);
 $('#kb').innerHTML=ks.length?ks.map(k=>`<div class="kc" data-k="${esc(k)}"><div class="kc-txt"><span class="kc-lbl">Mã đề</span><b class="kc-num">${esc(k)}</b></div><button type="button" class="ea-bt ea-dl" data-act="del" title="Xóa" aria-label="Xóa">${MIC.del}</button></div>`).join(''):'<p class="mu" style="text-align:center;margin-top:30px">Chưa có mã đề nào. Bấm dấu + ở góc trên để thêm.</p>'};

/* chấm điểm */
const nz=s=>(s||'').replace(/\./g,',').replace(/\s/g,'');
function eq(a,b){a=nz(a);b=nz(b);if(!a||!b)return false;if(a==b)return true;const x=parseFloat(a.replace(',','.')),y=parseFloat(b.replace(',','.'));return!isNaN(x)&&!isNaN(y)&&Math.abs(x-y)<1e-9}
const fixK=k=>{k.p1=(k.p1||'').padEnd(MX1,'-');k.f1=(k.f1||'').padEnd(MX1,'0');k.p2=k.p2||[];k.f2=k.f2||[];k.p3=k.p3||[];for(let i=0;i<MX2;i++){if(!k.p2[i])k.p2[i]='----';if(!k.f2[i])k.f2[i]='0000'}for(let i=0;i<MX3;i++)if(k.p3[i]==null)k.p3[i]='';k.f3=(k.f3||'').padEnd(MX3,'0');return k};
const kf=(k,p,q,i)=>{const s=p==1?k.f1:p==2?(k.f2||[])[q]:k.f3;return(s&&s[p==2?i:q])||'0'};
function grade(e,r){const k=e.codes[r.made];if(!k)return null;fixK(k);const g={s1:0,s2:0,s3:0,o1:[],o2:[],o3:[]};
 for(let q=0;q<e.n1;q++){const c=k.p1[q],f=kf(k,1,q);g.o1[q]=f=='1'||(f=='0'&&c!='-'&&r.p1[q]==c);if(g.o1[q])g.s1+=e.t1/e.n1}
 for(let q=0;q<e.n2;q++){let n=0;g.o2[q]=[];for(let i=0;i<4;i++){const c=k.p2[q][i],f=kf(k,2,q,i),ok=f=='1'||(f=='0'&&c!='-'&&r.p2[q][i]==c);g.o2[q][i]=ok;if(ok)n++}if(n)g.s2+=e.p2[n-1]}
 for(let q=0;q<e.n3;q++){const f=kf(k,3,q);g.o3[q]=f=='1'||(f=='0'&&eq(r.p3[q],k.p3[q]));if(g.o3[q])g.s3+=e.t3/e.n3}
 g.t=Math.round((g.s1+g.s2+g.s3)*100)/100;return g}

function warns(e,r){const w=[];if(dupSbd(e,r))w.push({k:0,m:`Cảnh báo - Số báo danh ${r.sbd} đã tồn tại. Đề nghị kiểm tra lại!`});if(!r.sbd)w.push({k:0,m:'Cảnh báo - Thiếu Số báo danh'});else if(!/^\d+$/.test(r.sbd))w.push({k:0,m:'Cảnh báo - Số báo danh tô thiếu hoặc tô nhiều ô'});if(!dn(e,r))w.push({k:0,m:'Cảnh báo - Thiếu họ và tên'});if(!r.made)w.push({k:0,m:'Cảnh báo - Thiếu Mã đề'});else if(!e.codes[r.made])w.push({k:0,m:'Cảnh báo - Mã đề sai'});
 for(let q=0;q<e.n1;q++){const a=r.p1[q];if(a=='-'||a=='*')w.push({k:1,q,g:a=='-'?'Câu chưa tô':'Câu tô nhiều ô',p:1,n:String(q+1),m:`Phần I câu ${q+1}: ${a=='-'?'chưa tô':'tô nhiều ô'}`})}
 for(let q=0;q<e.n2;q++){const s=r.p2[q]||'----',i=[],t=[],ys=[];for(let j=0;j<4;j++)if(s[j]=='-'||s[j]=='*'){i.push(j);ys.push([s[j]=='-'?'Câu chưa tô':'Câu tô nhiều ô',(q+1)+'abcd'[j]]);t.push('ý '+'abcd'[j]+(s[j]=='-'?' chưa tô':' tô cả Đúng và Sai'))}
  if(i.length)w.push({k:2,q,i,ys,m:`Phần II câu ${q+1}: ${t.join(', ')}`})}
 for(let q=0;q<e.n3;q++){const s=r.p3[q]||'',m=!s?'chưa tô':s.includes('*')?'tô sai quy chế (nhiều ô trong một cột, hoặc bỏ trống cột ở giữa)':/^-?,|^-$|,$/.test(s)?'cách tô không hợp lệ (dấu phẩy/dấu trừ sai chỗ)':'';if(m)w.push({k:3,q,g:m=='chưa tô'?'Câu chưa tô':'Câu '+m,p:3,n:String(q+1),m:`Phần III câu ${q+1}: ${m}`})}
 return w}
/* nhận diện phiếu */
let ASP=1; /* tỉ lệ thật của mẫu phiếu */
let TK=null; /* vạch chữ nhật đen ở cạnh/đáy phiếu (toạ độ mẫu) */
let MK=[[38,24],[983,24],[38,948],[983,948]];
let OFF=430,MKF=[[37,-415.5],[983,-415.5],[38,948],[983,948]];
let HS=(c,d)=>[708.5+19.46*c,-277.9+28.14*d],HM=(c,d)=>[883.5+19.65*c,-277.9+28.14*d];
let P1=(q,c)=>[[114,341,567,795][q/10|0]+c*40.4,86+q%10*23.9];
let P2=(q,r,s)=>[[114,341,567,795][q>>1]+((q&1)*2+s)*40.4,427+r*23.4];
let P3m=q=>[108+145*q,607],P3c=(q,j)=>[107+145*q+(j+1)*24.7,634],P3d=(q,c,d)=>[107+145*q+c*24.7,661+d*26.8];
const DEFL={MK,OFF,MKF,HS,HM,P1,P2,P3m,P3c,P3d};let RT=1.2,SR2=30,NQ1=40,NQ2=8,NQ3=6,NHS=8,NHM=4,FORCE='';

/* kiểu phiếu của bài: e.mode = 'cut' (cắt phách) | 'full' (đầy đủ) */
const modeOf=(q,e)=>e&&e.mode?e.mode:'';
const exMode=e=>{const p=e&&S.papers.find(x=>x.id==e.type);return modeOf(p,e)};
const exLab=e=>{const m=exMode(e);return (e.ro?'🔒 ':'')+esc(e.name)+(e.ro?`<br><span style="color:var(--bl);font-weight:600">Chỉ xem${e.ro.by?' · '+esc(e.ro.by):''}</span>`:'')+(m?`<br><span style="color:var(--${m=='cut'?'bad':'ok'});font-weight:600">(${m=='cut'?'Cắt phách':'Đầy đủ'})</span>`:'')};
const layOf=(q,m)=>{const l=q&&q.lay;if(!l)return null;m=m||modeOf(q);
 if(m=='full'){/* bài đầy đủ: mẫu có hàng ô đen giữa (đã có MKF/OFF) thì giữ nguyên, chỉ ép đọc theo phiếu đầy đủ */
  if(l.cut)return Object.assign({},l,{force:'full'});
  return Object.assign({},l,{cut:false,RT:0,OFF:0,MKF:l.MK,force:'full'})}
 if(m=='cut')return Object.assign({},l,{force:'cut'}); /* bài cắt phách: luôn đọc theo phần cắt */
 return l};
const useLay=e=>{const p=e&&S.papers.find(x=>x.id==e.type);setLayout(p&&p.lay?layOf(p,modeOf(p,e)):null)};
const CP={std:{tm:110,fm:.45,ta:215,fa:.85,fill:.78,rlo:.42,rhi:2.4,sz0:.006,sz1:.07},
 hi:{tm:150,fm:.58,ta:225,fa:.90,fill:.70,rlo:.36,rhi:2.8,sz0:.0055,sz1:.075},
 vhi:{tm:185,fm:.72,ta:235,fa:.95,fill:.60,rlo:.30,rhi:3.3,sz0:.005,sz1:.085}};
const SMK={sz0:.0035,sz1:.04,rlo:.5,rhi:3,fill:.7}; /* vạch chữ nhật nhỏ */
const CORNP=l=>CP[l||(S&&S.cs)||'vhi']||CP.vhi;
const _mkBuf={n:0,seen:null,st:null},_prepV={n:0,V:null},COS16=Float64Array.from({length:16},(_,a)=>Math.cos(a*Math.PI/8)),SIN16=Float64Array.from({length:16},(_,a)=>Math.sin(a*Math.PI/8)),COS8=Float64Array.from({length:8},(_,a)=>Math.cos(a*Math.PI/4)),SIN8=Float64Array.from({length:8},(_,a)=>Math.sin(a*Math.PI/4));
function markers(V,w,h,t,raw,K){K=K||CP.std;
 const N=w*h;if(_mkBuf.n<N){_mkBuf.seen=new Uint8Array(N);_mkBuf.st=new Int32Array(N);_mkBuf.n=N}
 const seen=_mkBuf.seen,st=_mkBuf.st;seen.fill(0,0,N);
 const c=[],minSz=w*K.sz0,maxSz=w*K.sz1,rlo=K.rlo,rhi=K.rhi,fill=K.fill;
 for(let i=0;i<N;i++){if(seen[i]||V[i]>=t)continue;
  let x0=w,x1=0,y0=h,y1=0,a=0,sp=1;st[0]=i;seen[i]=1;
  while(sp>0){const p=st[--sp],x=p%w,y=(p/w)|0;a++;
   if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
   if(x>0&&!seen[p-1]&&V[p-1]<t){seen[p-1]=1;st[sp++]=p-1}
   if(x<w-1&&!seen[p+1]&&V[p+1]<t){seen[p+1]=1;st[sp++]=p+1}
   if(y>0&&!seen[p-w]&&V[p-w]<t){seen[p-w]=1;st[sp++]=p-w}
   if(y<h-1&&!seen[p+w]&&V[p+w]<t){seen[p+w]=1;st[sp++]=p+w}}
  const bw=x1-x0+1,bh=y1-y0+1;
  if(bw>minSz&&bw<maxSz&&bh>minSz&&bh<maxSz&&bw/bh>rlo&&bw/bh<rhi&&a/(bw*bh)>fill)c.push([(x0+x1)/2,(y0+y1)/2,Math.max(bw,bh),bw/bh])}
 if(raw)return c;
 return corners(c,w)}
/* Ưu tiên 4 ô VUÔNG đen; không có mới xét cả ô chữ nhật.
   Khung 4 ô vuông phải rộng và cao gần bằng khung ngoài cùng (tránh nhận nhầm ô tròn tô đậm làm ô định vị). */
function corners(c,w){
 const all=cornersOf(c,w),sq=cornersOf(c.filter(p=>p[3]>.8&&p[3]<1.25),w);
 if(!sq||!all)return sq||all;
 const d=(m,a,b)=>Math.hypot(m[a][0]-m[b][0],m[a][1]-m[b][1]);
 return[[0,1],[2,3],[0,2],[1,3]].every(([a,b])=>d(sq,a,b)>=.92*d(all,a,b))?sq:all}
function cornersOf(c,w){
 if(c.length<4)return null;
 const pk=f=>c.reduce((b,p)=>f(p)<f(b)?p:b);
 const r=[pk(p=>p[0]+p[1]),pk(p=>-(p[0]-p[1])),pk(p=>p[0]-p[1]),pk(p=>-(p[0]+p[1]))];
 if(new Set(r.map(String)).size<4||Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1])<w*.3)return null;
 return r}
function homog(A,B){const M=[];for(let i=0;i<4;i++){const[x,y]=A[i],[u,v]=B[i];M.push([x,y,1,0,0,0,-u*x,-u*y,u]);M.push([0,0,0,x,y,1,-v*x,-v*y,v])}
 for(let i=0;i<8;i++){let p=i;for(let r=i+1;r<8;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];
  for(let r=0;r<8;r++){if(r==i)continue;const f=M[r][i]/M[i][i];for(let c=i;c<9;c++)M[r][c]-=f*M[i][c]}}
 return M.map((r,i)=>r[8]/r[i])}
/* HKN-inspired adaptive 2-pass corner detector: integral image + chroma filter + white paper verification + 3-corner interpolation */
function hknDetectCorners(pix,w,h){
 const N=w*h,sc=Math.min(1,640/Math.max(w,h)),sw=Math.max(120,Math.round(w*sc)),sh=Math.max(120,Math.round(h*sc));
 const gray=new Float32Array(sw*sh),chroma=new Uint8Array(sw*sh);
 for(let y=0;y<sh;y++){const sy=Math.min(h-1,Math.floor(y/sc)),ro=sy*w,d0=y*sw;
  for(let x=0;x<sw;x++){const sx=Math.min(w-1,Math.floor(x/sc)),idx=(ro+sx)*4,r=pix[idx],g=pix[idx+1],b=pix[idx+2];
   gray[d0+x]=.299*r+.587*g+.114*b;const mx=r>g?(r>b?r:b):(g>b?g:b),mn=r<g?(r<b?r:b):(g<b?g:b);chroma[d0+x]=mx-mn}}
 const iw=sw+1,ii=new Float64Array(iw*(sh+1));
 for(let y=0;y<sh;y++){let rs=0;const g0=y*sw,cR=(y+1)*iw,pR=y*iw;for(let x=0;x<sw;x++){rs+=gray[g0+x];ii[cR+x+1]=ii[pR+x+1]+rs}}
 const rad=Math.max(10,Math.round(sw*.048)),minS=Math.max(4,Math.round(sw*.0075)),maxS=Math.max(26,Math.round(sw*.085));
 const run=(off,maxG,maxCh)=>{
  const bin=new Uint8Array(sw*sh);
  for(let y=0;y<sh;y++){const y0=Math.max(0,y-rad),y1=Math.min(sh-1,y+rad),r0=y0*iw,r1=(y1+1)*iw,ro=y*sw;
   for(let x=0;x<sw;x++){const x0=Math.max(0,x-rad),x1=Math.min(sw-1,x+rad),ar=(x1-x0+1)*(y1-y0+1),mn=(ii[r1+x1+1]-ii[r0+x1+1]-ii[r1+x0]+ii[r0+x0])/ar,p=ro+x;
    bin[p]=(gray[p]<mn-off&&gray[p]<maxG&&chroma[p]<maxCh)?1:0}}
  const vis=new Uint8Array(sw*sh),q=new Int32Array(sw*sh),out=[];
  for(let y=1;y<sh-1;y++)for(let x=1;x<sw-1;x++){const p=y*sw+x;if(!bin[p]||vis[p])continue;
   let qh=0,qt=0;q[qt++]=p;vis[p]=1;let x0=x,x1=x,y0=y,y1=y,ar=0,sx=0,sy=0,sg=0;
   while(qh<qt){const cur=q[qh++],cy=(cur/sw)|0,cx=cur-cy*sw;ar++;sx+=cx;sy+=cy;sg+=gray[cur];
    if(cx<x0)x0=cx;if(cx>x1)x1=cx;if(cy<y0)y0=cy;if(cy>y1)y1=cy;if(ar>maxS*maxS*2.2)break;
    if(cx>0&&bin[cur-1]&&!vis[cur-1]){vis[cur-1]=1;q[qt++]=cur-1}
    if(cx+1<sw&&bin[cur+1]&&!vis[cur+1]){vis[cur+1]=1;q[qt++]=cur+1}
    if(cy>0&&bin[cur-sw]&&!vis[cur-sw]){vis[cur-sw]=1;q[qt++]=cur-sw}
    if(cy+1<sh&&bin[cur+sw]&&!vis[cur+sw]){vis[cur+sw]=1;q[qt++]=cur+sw}}
   const bw=x1-x0+1,bh=y1-y0+1;if(bw<minS||bw>maxS||bh<minS||bh>maxS)continue;
   const asp=bw/bh,fill=ar/(bw*bh),mIn=sg/ar;if(asp<.55||asp>1.82||fill<.5||mIn>145)continue;
   const cx=sx/ar,cy=sy/ar,pad=Math.max(3,Math.round(Math.max(bw,bh)*.48));
   const pr=[[cx,y0-pad],[cx,y1+pad],[x0-pad,cy],[x1+pad,cy],[x0-pad*.7,y0-pad*.7],[x1+pad*.7,y0-pad*.7],[x1+pad*.7,y1+pad*.7],[x0-pad*.7,y1+pad*.7]];
   let wv=0,rc=0;for(const[rx,ry]of pr){const ix=Math.round(rx),iy=Math.round(ry);if(ix>=0&&ix<sw&&iy>=0&&iy<sh){rc++;const rp=iy*sw+ix;if(gray[rp]>Math.max(115,mIn+32)&&chroma[rp]<48)wv++}}
   if(rc>=3&&wv>=Math.ceil(rc*.5))out.push({x:cx/sc,y:cy/sc,sx:cx,sy:cy,rx:cx/sw,ry:cy/sh,ar:ar/(sc*sc),sz:Math.max(bw,bh)/sc,asp,fill,mIn})}
  return out};
 const p1=run(24,148,48),p2=run(14,172,62),cands=[...p1],dd=Math.max(10,14/Math.max(.25,sc));
 for(const c2 of p2)if(!cands.some(c1=>Math.hypot(c1.x-c2.x,c1.y-c2.y)<=dd))cands.push(c2);
 if(cands.length<3)return null;
 const ord=pts=>{const cx=(pts[0].x+pts[1].x+pts[2].x+pts[3].x)/4,cy=(pts[0].y+pts[1].y+pts[2].y+pts[3].y)/4;
  const s=[...pts].sort((a,b)=>Math.atan2(a.y-cy,a.x-cx)-Math.atan2(b.y-cy,b.x-cx));let tl=0,bs=1e18;s.forEach((p,i)=>{const v=p.x+p.y;if(v<bs){bs=v;tl=i}});
  return[s[tl],s[(tl+1)%4],s[(tl+3)%4],s[(tl+2)%4]]}; /* [TL,TR,BL,BR] matching ScanTN */
 const ang=(a,b,c)=>{const ux=a.x-b.x,uy=a.y-b.y,vx=c.x-b.x,vy=c.y-b.y,n=Math.hypot(ux,uy)*Math.hypot(vx,vy);return n<1e-5?0:Math.acos(Math.max(-1,Math.min(1,(ux*vx+uy*vy)/n)))*57.29578};
 const qArea=q=>Math.abs((q[0].x*q[1].y-q[1].x*q[0].y)+(q[1].x*q[3].y-q[3].x*q[1].y)+(q[3].x*q[2].y-q[2].x*q[3].y)+(q[2].x*q[0].y-q[0].x*q[2].y))*.5;
 const isConv=q=>{const p=[q[0],q[1],q[3],q[2]];let s=0;for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4],c=p[(i+2)%4],cr=(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);if(Math.abs(cr)<1e-2)return false;const sg=cr>0?1:-1;if(!s)s=sg;else if(s!==sg)return false}return true};
 const rank=[...cands].sort((a,b)=>(b.ar*b.fill*b.fill)-(a.ar*a.fill*a.fill));
 let best=null,bSc=-1e9;const imgA=w*h;
 if(rank.length>=4){
  const refA=rank[Math.min(3,rank.length-1)].ar;let pool=rank.filter(c=>c.ar>=refA*.4).slice(0,18);if(pool.length<4)pool=rank.slice(0,18);
  const topK=(fn,k)=>[...pool].sort((a,b)=>fn(a)-fn(b)).slice(0,k);
  const tlP=topK(c=>c.rx+c.ry,5),trP=topK(c=>(1-c.rx)+c.ry,5),brP=topK(c=>(1-c.rx)+(1-c.ry),5),blP=topK(c=>c.rx+(1-c.ry),5),seen=new Set();
  for(const a of tlP)for(const b of trP){if(b===a)continue;for(const c of brP){if(c===a||c===b)continue;for(const d of blP){if(d===a||d===b||d===c)continue;
   const q=ord([a,b,c,d]);if(!isConv(q))continue;
   const key=q.map(p=>(p.x/6|0)+','+(p.y/6|0)).join('|');if(seen.has(key))continue;seen.add(key);
   const a0=ang(q[2],q[0],q[1]),a1=ang(q[0],q[1],q[3]),a2=ang(q[3],q[2],q[0]),a3=ang(q[1],q[3],q[2]);
   if(a0<58||a0>122||a1<58||a1>122||a2<58||a2>122||a3<58||a3>122)continue;
   const aq=qArea(q);if(aq<imgA*.09)continue;
   const wt=Math.hypot(q[1].x-q[0].x,q[1].y-q[0].y),wb=Math.hypot(q[3].x-q[2].x,q[3].y-q[2].y);
   const hl=Math.hypot(q[2].x-q[0].x,q[2].y-q[0].y),hr=Math.hypot(q[3].x-q[1].x,q[3].y-q[1].y);
   if(wt<w*.24||wb<w*.24||hl<h*.24||hr<h*.24)continue;
   const wS=Math.max(wt,wb)/Math.max(1,Math.min(wt,wb)),hS=Math.max(hl,hr)/Math.max(1,Math.min(hl,hr));if(wS>1.48||hS>1.48)continue;
   const ars=[a.ar,b.ar,c.ar,d.ar],szR=Math.max(...ars)/Math.max(1,Math.min(...ars));if(szR>3.2)continue;
   /* Kiểm chứng nền giấy trắng trung tính bên trong tứ giác */
   const ps=[];let nc=0;for(let u=.2;u<=.81;u+=.2)for(let v=.2;v<=.81;v+=.2){
    const ix=Math.round((1-u)*(1-v)*q[0].sx+u*(1-v)*q[1].sx+(1-u)*v*q[2].sx+u*v*q[3].sx);
    const iy=Math.round((1-u)*(1-v)*q[0].sy+u*(1-v)*q[1].sy+(1-u)*v*q[2].sy+u*v*q[3].sy);
    if(ix>=0&&ix<sw&&iy>=0&&iy<sh){const idx=iy*sw+ix;ps.push(gray[idx]);if(chroma[idx]<44)nc++}}
   if(ps.length<8||nc/ps.length<.62)continue;ps.sort((x,y)=>x-y);const pMed=ps[(ps.length*.55)|0],mkM=(a.mIn+b.mIn+c.mIn+d.mIn)/4;
   if(pMed<102||(pMed-mkM)<36)continue;
   const ae=(Math.abs(a0-90)+Math.abs(a1-90)+Math.abs(a2-90)+Math.abs(a3-90))/90,af=(a.fill+b.fill+c.fill+d.fill)/4;
   const score=(aq/imgA)*4.5+af*1.9+Math.min(2.2,(pMed-mkM)/55)-ae*6.5-(wS-1)*4-(hS-1)*4-Math.log(Math.max(1,szR))*1.1;
   if(score>bSc){bSc=score;best=q.map(p=>[p.x,p.y,p.sz,p.asp])}}}}}
 if(best)return best;
 /* Nội suy 3 góc khi thiếu 1 góc bị che/mờ */
 const topL=rank.slice(0,12),pkN=fn=>topL.find(fn)||null;
 const tl=pkN(c=>c.rx<.46&&c.ry<.46),tr=pkN(c=>c.rx>.54&&c.ry<.46),bl=pkN(c=>c.rx<.46&&c.ry>.54),br=pkN(c=>c.rx>.54&&c.ry>.54);
 if([tl,tr,bl,br].filter(Boolean).length===3){
  const q=[tl||{x:bl.x+(tr.x-br.x),y:bl.y+(tr.y-br.y),sz:tr.sz,asp:1},tr||{x:tl.x+(br.x-bl.x),y:tl.y+(br.y-bl.y),sz:tl.sz,asp:1},
   bl||{x:tl.x+(br.x-tr.x),y:tl.y+(br.y-tr.y),sz:tl.sz,asp:1},br||{x:tr.x+(bl.x-tl.x),y:tr.y+(bl.y-tl.y),sz:tr.sz,asp:1}];
  if(isConv(q)&&qArea(q)>imgA*.12)return q.map(p=>[p.x,p.y,p.sz||12,p.asp||1])}
 return null}
function prep(c,reuse){const w=c.width,h=c.height,N=w*h,pix=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
 let V;if(reuse){if(_prepV.n<N){_prepV.V=new Uint8Array(N);_prepV.n=N}V=_prepV.V}else V=new Uint8Array(N);
 let s=0;for(let i=0,j=0;i<N;i++,j+=4){const r=pix[j],g=pix[j+1],b=pix[j+2],m=r>g?(r>b?r:b):(g>b?g:b);V[i]=m;s+=m}
 const m=s/N,P=CORNP(),c0=markers(V,w,h,Math.min(P.tm,m*P.fm),1,P);
 let mk=null;try{mk=hknDetectCorners(pix,w,h)}catch(e){}
 if(!mk)mk=corners(c0,w);
 return{w,h,pix,V,c0,mk,alt:()=>markers(V,w,h,Math.min(P.ta,m*P.fa),1,P)}}
function cornSane(m){try{const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),T=d(m[0],m[1]),B=d(m[2],m[3]),Lf=d(m[0],m[2]),Rt=d(m[1],m[3]);
 if(Math.min(T,B)/Math.max(T,B)<.8||Math.min(Lf,Rt)/Math.max(Lf,Rt)<.8)return false;
 const ar=(Lf+Rt)/(T+B),rt=A=>d(A[2],A[0])/d(A[1],A[0]),cand=[];
 if(FORCE=='cut')cand.push(rt(MK));else if(FORCE=='full')cand.push(rt(MKF));else{cand.push(rt(MK));cand.push(rt(MKF))}
 return cand.some(r=>r>0&&Math.abs(ar/(r*ASP)-1)<.18)}catch(e){return true}}

const ND0={a:.10,b:.15,c:.60};let ALQ=[],ALHOLD=false;

/* Chọn ô tô trong 1 nhóm ô loại trừ nhau (1 hàng A-D, cặp Đ/S, 1 cột chữ số). v = độ sáng đã chuẩn hoá (giấy trắng ≈ 1), d = 1 - v = độ đậm.
   1) Ô đậm hơn ngưỡng "Độ nhạy ô tô" (và đạt Mức độ tô tối thiểu b) là ô tô.
   2) Nếu cả nhóm không có ô nào như vậy: ô đậm nhất vẫn được nhận là tô nếu d >= b và hơn mọi ô khác trong nhóm ít nhất a (Độ nhạt tối thiểu).
   3) Độ nhạy tẩy xoá c: ô nhạt hơn c × ô đậm nhất của nhóm được coi là vết tẩy, không tính là tô. */
function pickG(vs,t,Q){Q=Q||NDP();const d=vs.map(v=>Math.max(0,1-v)),mx=Math.max(...d);let f=vs.map((v,i)=>v<t&&d[i]>=Q.b);
 if(!f.some(x=>x)&&d.length>1){const i0=d.indexOf(mx),d1=Math.max(...d.filter((_,i)=>i!=i0));if(mx>=Q.b&&mx-d1>=Q.a)f[i0]=true}
 if(f.some(x=>x)&&d.length>1)f=f.map((x,i)=>x&&d[i]>=Q.c*mx);return f}


/* đọc Số báo danh và mã đề */
const decHd=(hd,t)=>{const Q=NDP(),tt=Math.min(t,.72),col=a=>{const k=pickG(a,tt,Q).map((x,d)=>x?d:-1).filter(d=>d>=0);return k.length==1?String(k[0]):k.length?'*':'-'};return{s:hd.s.map(col).join(''),m:hd.m.map(col).join('')}};
const hdRes=(e,h)=>{const sbd=/^-*$/.test(h.s)?'':h.s.replace(/^-+/,''),mk=Object.keys(e.codes);let made=h.m;
 if(/^-*$/.test(made))made='';else if(/^\d+$/.test(made))made=mk.find(k=>k==made||k.replace(/^0+/,'')==made.replace(/^0+/,''))||made;
 return{sbd,made,hs:h.s,hm:h.m}};
/* nhập ảnh phiếu */
const loadImg=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(f)});
const sm=(t,e)=>{$('#sm').textContent=t;$('#sm').className=e?'er':'mu'};
R.vScan=()=>{$('#last').hidden=true;$('#lg').innerHTML='';bmRender();
 {const m=exMode(ex());sm(m=='cut'?'Bài CẮT PHÁCH: chỉ quét phần cắt, Số báo danh và mã đề nhập ở mục Xem lại. Nên chụp đủ cả 4 góc phần cắt.':m=='full'?'Bài ĐẦY ĐỦ: quét cả phiếu, tự đọc Số báo danh và mã đề. Nên chụp đủ cả 4 góc phiếu.':'Phiếu đầy đủ hay phiếu cắt phách đều được tự nhận dạng. Nên chụp đủ cả 4 góc phiếu.')}};

/* quét theo mã đề: chọn mã đề, quét cả chồng, phiếu tự gán mã đề và vẫn nằm chung trong bài */
const bmCodes=e=>Object.keys(e.codes).sort((a,b)=>a.localeCompare(b,'vi',{numeric:true})),bmCnt=(e,k)=>e.res.filter(r=>String(r.made==null?'':r.made)==k).length;
