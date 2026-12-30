/* ===== nhập bảng ánh xạ (mapping.csv) ===== */
var MPS={v:undefined};const nzc=x=>String(x==null?'':x).trim().replace(/^0+(?=.)/,'');
function csvP(t){const R=[];let r=[],f='',q=0;t=t.replace(/^\ufeff/,'');for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=0}else f+=c}else if(c=='"')q=1;else if(c==','){r.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;r.push(f);f='';if(r.length>1||r[0]!=='')R.push(r);r=[]}else f+=c}if(f!==''||r.length){r.push(f);R.push(r)}return R}
function mapParse(t,fn){const R=csvP(t),h=(R.shift()||[]).map(x=>x.trim().toLowerCase()),a=h.indexOf('ma_de'),b=h.indexOf('phan'),c=h.indexOf('cau_ma_de'),d=h.indexOf('cau_goc'),p=h.indexOf('hoan_vi_y');
 if(a<0||b<0||c<0||d<0)throw new Error('File không đúng định dạng mapping.csv (thiếu cột ma_de, phan, cau_ma_de, cau_goc).');
 const rows=R.filter(r=>(r[a]||'').trim()!=='').map(r=>[r[a].trim(),+r[b],+r[c],+r[d],p<0?'':(r[p]||'').trim()]).filter(r=>r[1]>=1&&r[1]<=3&&r[2]>=1&&r[3]>=1);
 if(!rows.length)throw new Error('File ánh xạ không có dữ liệu hợp lệ.');return{fn:fn,rows:rows,goc:gocParse(R,h)}}

$('#fmp').onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;try{MPS.v=mapParse(await f.text(),f.name)}catch(x){alert(x.message);return}mpLab()};
$('#fmpx').onclick=()=>{MPS.v=false;mpLab()};
/* ===== quét QR ánh xạ (icon QR cạnh icon mũ trong Thống kê) ===== */
const AXA='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',AXP=(()=>{const r=[],f=(a,b)=>{if(!b.length)r.push(a);else for(let i=0;i<b.length;i++)f(a+b[i],b.slice(0,i)+b.slice(i+1))};f('','ABCD');return r})();
function axParse(t){const h=String(t).split('~');if(h[0]!='AX1'||h.length<5)throw new Error('Đây không phải mã QR ánh xạ.');
 const kn=h[2].split('/'),rows=[];
 h[4].split('|').forEach(rec=>{const f=rec.split('.');[[1,2],[2,2],[3,1]].forEach(([p,w])=>{const s=f[p]||'';for(let i=0;i*w<s.length;i++){const qg=AXA.indexOf(s[i*w])+1;if(qg<1)continue;let pm='';if(w==2){pm=AXP[AXA.indexOf(s[i*w+1])]||'ABCD';if(p==2)pm=pm.toLowerCase()}rows.push([f[0],p,i+1,qg,pm])}})});
 if(!rows.length)throw new Error('Mã QR ánh xạ không có dữ liệu.');return{id:h[1],k:+kn[0],n:+kn[1],rg:h[3],rows}}
function axScan(){const e=S.cur&&ex();if(!e||LOCK())return;
 const cb={check:axParse,run:async p=>{let m=e.map;
  if(!m||!m.q||m.q.id!=p.id){if(m&&m.rows.length&&!(await appConfirm('Bài này đã có bảng ánh xạ khác. Thay bằng bảng ánh xạ từ mã QR này?')))return;m=e.map={fn:'Quét QR',rows:[],q:{id:p.id,n:p.n,g:[]}}}
  const cs=new Set(p.rows.map(r=>r[0]));m.rows=m.rows.filter(r=>!cs.has(r[0])).concat(p.rows);if(!m.q.g.includes(p.k))m.q.g.push(p.k);gocSync(e);save();hdrSync(view);if(view=='vStat2')R.vStat2();
  const rest=[];for(let i=1;i<=m.q.n;i++)if(!m.q.g.includes(i))rest.push(i);
  if(rest.length){if(await appConfirm('Đã nhận mã đề '+p.rg+' (QR '+p.k+'/'+p.n+').\nCòn thiếu QR số: '+rest.join(', ')+'.\nQuét tiếp?')){QR.cb=cb;QR.scan()}}
  else alert('Đã nhận đủ '+p.n+' mã QR ánh xạ. Mục ĐỀ GỐC đã sẵn sàng trong thống kê (icon mũ).')}};
 QR.cb=cb;QR.scan()}



/* ===== lọc theo câu gốc: đổi toạ độ (câu gốc -> câu/ý của mã đề) ===== */

function qfSelX(r){const s=QF;QF=qfX(r)||s;try{return qfSel(r)}finally{QF=s}}
function lgSel(){const e=ex();return`<select id="lgsel"><option value="">Tất cả</option>${Object.keys(e.codes).map(k=>`<option value="${esc(k)}"${LF===k?' selected':''}>${esc(k)}</option>`).join('')}</select>`}
function mpDlg(p,q,i){const e=ex(),m=$('#md'),t=p==1?'Phần I - câu '+(q+1):p==2?'Phần II - câu '+(q+1)+'abcd'[i]:'Phần III - câu '+(q+1),
 L=e.map.rows.filter(x=>x[1]==p&&x[3]==q+1);
 m.innerHTML=`<div class="mb"><div style="font-size:20px;font-weight:600;margin-bottom:8px">Đề gốc · ${t}</div>`+(L.length?L.map(x=>{const j=p==2?x[4].indexOf('abcd'[i]):-1;return`<div style="display:flex;justify-content:space-between;padding:10px 4px;border-top:1px solid var(--ln);font-size:18px"><span>Mã đề ${esc(x[0])}</span><button type="button" class="gst" data-mk="${esc(x[0])}" data-p="${p}" data-cq="${x[2]-1}" data-i="${p==2?j:''}" title="Xem câu của mã đề này" aria-label="Xem câu của mã đề này">★</button><b>Câu ${x[2]}${j>=0?'abcd'[j]:''}</b></div>`}).join(''):'<p class="mu">Chưa có ánh xạ cho câu này.</p>')+'</div>';
 m.hidden=false;m.onclick=ev=>{if(ev.target==m){m.hidden=true;m.innerHTML='';m.onclick=null}}}

/* chú thích 4 màu cột % (dưới cùng trang thống kê theo câu) */
const DIFLEG=`<div class="mu" style="margin:18px 8px 6px;font-size:13px;line-height:1.9;text-align:center"><b>Ghi chú màu cột %:</b><br><i class="dsw dif1"></i>Dễ (trên 85%) &nbsp; <i class="dsw dif2"></i>Bình thường (40–85%)<br><i class="dsw dif3"></i>Khó (25–40%) &nbsp; <i class="dsw dif4"></i>Quá khó / Có vấn đề (dưới 25%)</div>`;
/* còn thiếu ánh xạ cho mã đề nào đã nhập thì hiện icon QR ánh xạ (đủ thì ẩn); chưa nhập mã đề nào thì vẫn hiện */
function needQR(e){const ks=Object.keys(e.codes||{});if(!ks.length)return true;const have=new Set(((e.map&&e.map.rows)||[]).map(r=>nzc(r[0])));return ks.some(k=>!have.has(nzc(k)))}
/* ===== bảng thống kê: ĐỀ GỐC hoặc từng mã đề ===== */
R.vStat2=()=>{const e=ex(),ks=stKeys(e),box=$('#st2');
 if(!ks.includes(STM))STM=ks[0]||'';
 if(!Object.keys(e.codes).length){box.innerHTML='<p class="mu" style="text-align:center;margin-top:30px">Bài này chưa có mã đề nào.</p>';return}
 const isG=STM=='__goc',G=e.res.map(r=>({r,g:grade(e,r)})).filter(x=>x.g),A={},KA={},CF={},
  add=(L,p,q,i,f)=>{const k=p+'|'+q+'|'+(i==null?'':i),a=A[k]||(A[k]=[0,0]);L.forEach(x=>{a[1]++;if(f(x.g))a[0]++})},
  ka=(p,q,i,v)=>{if(!v||v=='-')return;const k=p+'|'+q+'|'+(i==null?'':i);if(KA[k]==null)KA[k]=v;else if(KA[k]!=v)CF[k]=1},
  one=(made,p,q,g0,pm)=>{const L=G.filter(x=>nzc(x.r.made)==nzc(made)),ck=Object.keys(e.codes).find(c=>nzc(c)==nzc(made)),kk=ck&&e.codes[ck],k=kk&&fixK(kk);
   if(p==1){add(L,1,g0,null,g=>g.o1[q]);if(k){const l=k.p1[q],x='ABCD'.indexOf(l);ka(1,g0,null,x>=0&&pm?pm[x]:l)}}
   else if(p==2)for(let i=0;i<4;i++){const j=pm?'abcd'.indexOf(pm[i]):i;if(j<0)continue;add(L,2,g0,j,g=>(g.o2[q]||[])[i]);if(k)ka(2,g0,j,k.p2[q][i])}
   else{add(L,3,g0,null,g=>g.o3[q]);if(k)ka(3,g0,null,k.p3[q])}};
 if(isG)e.map.rows.forEach(r=>one(r[0],r[1],r[2]-1,r[3]-1,r[4]));
 else{for(let q=0;q<e.n1;q++)one(STM,1,q,q,'');for(let q=0;q<e.n2;q++)one(STM,2,q,q,'');for(let q=0;q<e.n3;q++)one(STM,3,q,q,'')}
 const hd=(cols,c)=>`<div class="sth" style="grid-template-columns:${cols}">${c.map(x=>`<div>${x}</div>`).join('')}</div>`,
  row=(cols,c)=>`<div class="str" style="grid-template-columns:${cols}">${c.join('')}</div>`,
  cell=(t,c)=>`<span class="stc${c?' '+c:''}">${t}</span>`,
  qn=(t,p,q,i)=>`<span class="stc qq" data-p="${p}" data-q="${q}"${i==null?'':` data-i="${i}"`}>${t}</span>`,
  X=(p,q,i)=>isG?[`<span class="stm" data-p="${p}" data-q="${q}"${i==null?'':` data-i="${i}"`}>Ánh xạ ★</span>`]:(gocOn(e)?[gocStar(STM,p,q,i)||cell('')]:[]),
  H=a=>(isG||gocOn(e))?[a[0],'Ánh xạ',...a.slice(1)]:a,
  pcl=k=>{const a=A[k];if(!a||!a[1])return cell('','pcl');const v=a[0]/a[1]*100,p=Math.round(v),lv=v>85?1:v>=40?2:v>=25?3:4;return`<span class="stc pcl dif${lv}">${p}%</span>`},
  
an=(k,t)=>{const v=KA[k];if(v==null)return cell('');const x=(t==2&&S.lang=='en'?(v=='D'?'T':v=='S'?'F':v):t==2&&v=='D'?'Đ':v)+(CF[k]?'⚠':'');return t==3?`<span class="stk">${esc(x)}</span>`:cell(esc(x),'an')};
 let h='';
 if(isG){const ms=[...new Set(e.map.rows.map(r=>r[0]))].filter(c=>!Object.keys(e.codes).some(k=>nzc(k)==nzc(c)));if(ms.length)h+=`<p class="er" style="text-align:center;margin:8px 12px">Mã đề trong file ánh xạ không có trong bài này: ${ms.map(esc).join(', ')}</p>`}
 if(e.n1>0){const c=isG?'1fr 1.7fr 1fr 1fr':(gocOn(e)?'1fr .9fr 1fr 1fr':'1fr 1fr 1fr');h+=`<div class="stp">Phần I</div>`+hd(c,H(['Câu','Đáp án','%']));
  for(let q=0;q<e.n1;q++){const k='1|'+q+'|';h+=row(c,[qn(q+1,1,q),...X(1,q),an(k,1),pcl(k)])}}
 if(e.n2>0){const c=isG?'1fr 1.7fr 1fr 1fr':(gocOn(e)?'1fr .9fr 1fr 1fr':'1fr 1fr 1fr');h+=`<div class="stp">Phần II</div>`+hd(c,H(['Câu','Đ/S','%']));
  for(let q=0;q<e.n2;q++)for(let i=0;i<4;i++){const k='2|'+q+'|'+i;h+=row(c,[qn(`${q+1}${'abcd'[i]}`,2,q,i),...X(2,q,i),an(k,2),pcl(k)])}}
 if(e.n3>0){const c=isG?'1fr 1.7fr 1.8fr 1fr':(gocOn(e)?'1fr .9fr 2.2fr 1fr':'1fr 2.2fr 1fr');h+=`<div class="stp">Phần III</div>`+hd(c,H(['Câu','Đáp án','%']));
  for(let q=0;q<e.n3;q++){const k='3|'+q+'|';h+=row(c,[qn(q+1,3,q),...X(3,q),an(k,3),pcl(k)])}}
 box.innerHTML=h+DIFLEG};
function stDlg(p,q,i){const m=$('#md');
 m.innerHTML='<div class="mb" style="padding:0;overflow:hidden"><div class="stl" data-ok="1">Trả lời đúng</div><div class="stl" data-ok="0">Trả lời sai</div></div>';m.hidden=false;
 const done=()=>{m.hidden=true;m.innerHTML='';m.onclick=null};
 m.onclick=ev=>{const t=ev.target.closest('.stl');if(t){done();QF={made:STM,g:STM=='__goc',p,q,i,ok:t.dataset.ok=='1'};go('vList')}else if(ev.target==m)done()}}

/* ===== cửa sổ lọc theo câu/ý: dòng danh sách + xem ảnh phiếu ===== */
function qfSel(r){let t;
 if(QF.p==1){t=r.p1[QF.q];return !t||t=='-'?'—':t=='*'?'Tô nhiều ô':t}
 if(QF.p==2){t=(r.p2[QF.q]||'')[QF.i];return t=='D'?(S.lang=='en'?'T':'Đ'):t=='S'?(S.lang=='en'?'F':'S'):t=='*'?'Tô nhiều ô':'—'}
 t=r.p3[QF.q];return !t?'—':t=='*'?'Tô sai quy chế':String(t)}

function qfBox(){const q=QF.q;
 if(QF.p==1){const a=P1(q,0),b=P1(q,3);return[a[0]-40,a[1]-14,b[0]-a[0]+80,28]}
 if(QF.p==2){const a=P2(q,QF.i,0),b=P2(q,QF.i,1);return[a[0]-36,a[1]-14,b[0]-a[0]+54,28]}
 const m=P3m(q),d3=P3d(q,3,0),d9=P3d(q,3,9);return[m[0]-28,m[1]-46,d3[0]-m[0]+48,d9[1]-m[1]+64]}
function qfDraw(cv,DI,e,r,g){layFor(e,r);const fl=r.full,H=fl?980+OFF:980;cv.width=1010;cv.height=H;const x=cv.getContext('2d');
 x.drawImage(DI,0,0);if(fl)x.translate(0,OFF);
 const k=e.codes[r.made],OK='#1b8a4b',BAD='#d32f2f',OR='#f59e0b',BL='#1976d2',p=QF.p,q=QF.q,i=QF.i;
 const dot=(pt,c,dash)=>{x.setLineDash(dash?[4,3]:[]);x.lineWidth=3;x.strokeStyle=c;x.beginPath();x.arc(pt[0],pt[1],10,0,7);if(!dash){x.globalAlpha=.4;x.fillStyle=c;x.fill();x.globalAlpha=1}x.stroke()};
 let ok;
 if(p==1){const a=r.p1[q],kk=k&&k.p1[q];ok=!!g.o1[q];const col=!k||(kk=='-'&&kf(k,1,q)=='0')?OR:ok?OK:BAD;
  if(a&&'ABCD'.includes(a)&&a!='-')dot(P1(q,a.charCodeAt(0)-65),col);
  if(kk&&kk!='-'&&a!=kk&&kf(k,1,q)=='0')dot(P1(q,kk.charCodeAt(0)-65),BL,1)}
 else if(p==2){const a=(r.p2[q]||'')[i],kk=k&&k.p2[q][i];ok=!!(g.o2[q]||[])[i];const col=!k||(kk=='-'&&kf(k,2,q,i)=='0')?OR:ok?OK:BAD;
  if(a=='D'||a=='S')dot(P2(q,i,a=='D'?0:1),col);
  if(kk&&kk!='-'&&a!=kk&&kf(k,2,q,i)=='0')dot(P2(q,i,kk=='D'?0:1),BL,1)}
 else{ok=!!g.o3[q];
  p3Marks(q,r.p3[q],k&&k.p3[q],ok?OK:null,!!k&&!ok&&kf(k,3,q)=='0',(pt,c,d)=>dot(pt,c||BL,d),OK,BAD)}
 const b=qfBox();x.setLineDash([]);x.lineWidth=5;x.strokeStyle=ok?OK:BAD;x.strokeRect(b[0],b[1],b[2],b[3]);
 return{ok,box:b,H}}
async function qfView(id){const e=ex(),r=e.res.find(x=>x.id==id);if(!r)return;const g=grade(e,r);if(!g)return;const QO=QF,qx=qfX(r);if(!qx)return;QF=qx;
 const u=await idbGet(id),ql=QF.p==1?'Phần I - câu '+(QF.q+1):QF.p==2?'Phần II - câu '+(QF.q+1)+'abcd'[QF.i]:'Phần III - câu '+(QF.q+1),
  col=QF.ok?'var(--ok)':'var(--bad)',w=document.createElement('div');
 w.id='qfv';w.style.cssText='position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box';
 w.innerHTML=`<div style="background:var(--cd);color:var(--tx);border-radius:14px;width:min(760px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--ln)"><div style="flex:1;min-width:0"><b>${esc(dn(e,r)||'(Trống)')}</b><div class="mu" style="font-size:13px">ID: ${esc(r.sbd||'(Trống)')} · ${ql} · Lựa chọn: <b style="color:${col}">${esc(qfSel(r))}</b></div></div><button id="qfx" style="background:none;border:0;color:var(--tx);font-size:24px;padding:0 6px;cursor:pointer">✕</button></div><div id="qfs" style="overflow:auto;flex:1;min-height:120px;background:#888"><canvas id="qfc" style="display:block;width:100%"></canvas></div><div style="padding:10px 12px;display:flex;gap:8px"><button class="btn g" id="qfz" style="flex:1;margin:0">Phóng to</button><button class="btn" id="qfd" style="flex:1;margin:0">Xem chi tiết bài</button></div></div>`;
 document.body.appendChild(w);
 const cv=w.querySelector('#qfc'),sv=w.querySelector('#qfs'),zb=w.querySelector('#qfz');let info=null,zm=false;
 const kd=ev=>{if(ev.key=='Escape')cl()},cl=()=>{w.remove();QF=QO;document.removeEventListener('keydown',kd)};
 document.addEventListener('keydown',kd);
 w.onclick=ev=>{if(ev.target==w)cl()};w.querySelector('#qfx').onclick=cl;
 w.querySelector('#qfd').onclick=()=>{cl();DET=id;go('vDet')};
 const zoom=()=>{if(!info)return;zm=!zm;cv.style.width=zm?'230%':'100%';zb.textContent=zm?'Thu nhỏ':'Phóng to';
  const f=cv.clientWidth/1010,bx=info.box,oy=r.full?OFF:0;sv.scrollLeft=zm?Math.max(0,(bx[0]+bx[2]/2)*f-sv.clientWidth/2):0;sv.scrollTop=zm?Math.max(0,(bx[1]+oy+bx[3]/2)*f-sv.clientHeight/2):0};
 zb.onclick=zoom;cv.onclick=zoom;
 if(!u){sv.innerHTML='<p style="text-align:center;padding:30px;color:#fff">Không còn ảnh phiếu của bài này.</p>';zb.hidden=true;return}
 const im=new Image();im.onload=()=>{info=qfDraw(cv,im,e,r,g)};im.src=u}
$('#st2').onclick=ev=>{const t=ev.target.closest('.qq,.stm');if(!t)return;const d=t.dataset,i=d.i==null?null:+d.i;
 if(t.classList.contains('qq'))return stDlg(+d.p,+d.q,i);if(t.classList.contains('stm'))return mpDlg(+d.p,+d.q,i);
};
$('#ha').addEventListener('click',ev=>{if(view=='vStat'&&ev.target.closest('#hgs')){const e=ex();if(!Object.keys(e.codes).length)return alert('Bài này chưa có mã đề nào.');go('vStat2')}});
$('#ha').addEventListener('change',ev=>{if(ev.target.id=='stmd'){STM=ev.target.value;R.vStat2()}else if(ev.target.id=='lgsel'){LF=ev.target.value;R.vList()}});

/* mẫu đáp án / danh sách học sinh */
const b2blob=b=>{const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:'application/octet-stream'})};
async function tplDown(k){const o=(S.lang==='en'&&window.TPLD_EN&&TPLD_EN[k])||TPLD[k];await saveFile(o.n,b2blob(o.b))}
$('#sa').onclick=()=>tplDown('ans');$('#ss').onclick=()=>tplDown('stu');
