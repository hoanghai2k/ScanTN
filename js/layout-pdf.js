/* ===== tự định vị phiếu mẫu: phân tích phiếu trắng ===== */
const lvl=(a,tol)=>{if(!a.length)return[];a=[...a].sort((x,y)=>x-y);const o=[];let g=[a[0]];for(let i=1;i<a.length;i++){if(a[i]-a[i-1]<=tol)g.push(a[i]);else{o.push(g);g=[a[i]]}}o.push(g);return o.map(g=>g.reduce((s,v)=>s+v,0)/g.length)};
function comps(V,w,h,t,keep){const seen=new Uint8Array(w*h),out=[],st=[];
 for(let i=0;i<w*h;i++){if(seen[i]||V[i]>=t)continue;let x0=w,x1=0,y0=h,y1=0,a=0;st.length=0;st.push(i);seen[i]=1;
  while(st.length){const p=st.pop(),x=p%w,y=(p/w)|0;a++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
   if(x>0&&!seen[p-1]&&V[p-1]<t){seen[p-1]=1;st.push(p-1)}if(x<w-1&&!seen[p+1]&&V[p+1]<t){seen[p+1]=1;st.push(p+1)}
   if(y>0&&!seen[p-w]&&V[p-w]<t){seen[p-w]=1;st.push(p-w)}if(y<h-1&&!seen[p+w]&&V[p+w]<t){seen[p+w]=1;st.push(p+w)}}
  const o={x0,x1,y0,y1,a,bw:x1-x0+1,bh:y1-y0+1};if(keep(o))out.push(o)}
 return out}
function analyzeGray(V,w,h,mean,Z){
 const bad=m=>({ok:false,msg:m}),av=(g,k)=>g.reduce((s,p)=>s+p[k],0)/g.length;
 if(w>h)return bad('Phiếu phải đặt dọc (chiều cao lớn hơn chiều rộng).');
 let mkc=markers(V,w,h,Math.min(110,mean*.45),1);
 if(mkc.length<4)return bad('Không tìm thấy đủ các ô vuông đen định vị ở góc phiếu.');
 /* phiếu hơi nghiêng: xoay thẳng theo 2 ô đen dưới cùng */
 const b0=mkc.reduce((b,p)=>p[0]-p[1]<b[0]-b[1]?p:b),b1=mkc.reduce((b,p)=>p[0]+p[1]>b[0]+b[1]?p:b),th0=Math.atan2(b1[1]-b0[1],b1[0]-b0[0]),cT=Math.cos(th0),sT=Math.sin(th0),rot=p=>Math.abs(th0)<.002||Math.abs(th0)>.1?p:[p[0]*cT+p[1]*sT,-p[0]*sT+p[1]*cT,p[2],p[3]];
 mkc=mkc.map(rot);
 const t=Math.min(190,mean*.8),lo=w*.0085,hi=w*.032;
 let cs=comps(V,w,h,t,o=>{const f=o.a/(o.bw*o.bh),r=o.bw/o.bh;return o.bw>=lo&&o.bw<=hi&&o.bh>=lo&&o.bh<=hi&&r>.75&&r<1.34&&f>.08&&f<.66});
 if(!Z&&cs.length<150)return bad('Không nhận dạng được các ô tròn đáp án trên phiếu trắng (cần ảnh/PDF rõ nét, đặt dọc).');
 const hist={};cs.forEach(o=>{const k=Math.round(o.bw/2);hist[k]=(hist[k]||0)+1});
 let bk=0,bn=0;for(const k in hist){const c=hist[k]+(hist[k-1]||0)+(hist[+k+1]||0);if(c>bn){bn=c;bk=+k}}
 let d=bk*2;if(!d&&Z){const z0=Z.zones[0];d=Math.max(8,.55*Math.min(z0.width*w/z0.cols,z0.height*h/z0.rows))}cs=cs.filter(o=>Math.abs(o.bw-d)<=.3*d+1&&Math.abs(o.bh-d)<=.3*d+1);
 /* loại chữ/số có kích thước gần bằng ô tròn: ô tròn là vòng rỗng nên tỉ lệ điểm đen trong khung nhỏ và đồng đều */
 {const fs=cs.map(o=>o.a/(o.bw*o.bh)).sort((a,b)=>a-b),md=fs[fs.length>>1];cs=cs.filter(o=>{const f=o.a/(o.bw*o.bh);return f>=.5*md&&f<=1.7*md})}
 cs=cs.map(o=>rot([(o.x0+o.x1)/2,(o.y0+o.y1)/2]));
 const n=cs.length;
 /* gom ô tròn thành khối theo khoảng cách (thử nhiều ngưỡng, phiếu nào cũng tìm được ngưỡng hợp) */
 const gather=th=>{const par=cs.map((_,i)=>i),f=i=>{while(par[i]!=i){par[i]=par[par[i]];i=par[i]}return i};
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const dx=cs[i][0]-cs[j][0],dy=cs[i][1]-cs[j][1];if(Math.abs(dx)<th&&Math.abs(dy)<th&&Math.hypot(dx,dy)<th)par[f(i)]=f(j)}
  const G={};cs.forEach((c,i)=>(G[f(i)]=G[f(i)]||[]).push(c));
  return Object.values(G).map(g=>({g,n:g.length,cx:av(g,0),cy:av(g,1),y0:Math.min(...g.map(p=>p[1])),y1:Math.max(...g.map(p=>p[1]))}))};
 const grid=(g,nr,nc)=>{const ys=lvl(g.map(p=>p[1]),.5*d),xs=lvl(g.map(p=>p[0]),.5*d);return ys.length==nr&&xs.length==nc?{xs,ys}:null};
 /* thứ tự đọc: từng hàng khối từ trên xuống, trong hàng từ trái sang phải */
 const rowMajor=a=>{a=[...a].sort((p,q)=>p.cy-q.cy);const rows=[];a.forEach(c=>{const r=rows[rows.length-1];if(r&&c.cy-r[0].cy<3*d)r.push(c);else rows.push([c])});return rows.flatMap(r=>r.sort((p,q)=>p.cx-q.cx))};
 const parse=th=>{
  const cl=gather(th),big=cl.filter(c=>c.n>=30),is3=c=>c.n>=41&&c.n<=46;
  const p3c=rowMajor(big.filter(is3)),oth=big.filter(c=>!is3(c));
  if(!p3c.length)return{err:'Phần III: không tìm thấy khung câu trả lời ngắn (mỗi câu 4 cột số 0–9, dấu trừ, dấu phẩy).'};
  if(!oth.length)return{err:'Phần I: không tìm thấy khối câu hỏi.'};
  /* Số báo danh và mã đề: dải trên cùng của phiếu (có khối không phải 10 hàng × 4 cột) */
  const top=oth.reduce((b,c)=>c.y0<b.y0?c:b),band=oth.filter(c=>c.y0<=top.y1),hc=band.some(c=>c.n!=40)?band:[];
  const p1c=rowMajor(oth.filter(c=>!hc.includes(c)));
  if(!p1c.length)return{err:'Phần I: không tìm thấy khối câu hỏi.'};
  if(p1c.some(c=>c.n!=40))return{err:'Phần I: có khối không đủ 10 hàng × 4 cột (A B C D).'};
  /* Phần II: các ô còn lại, chia theo hàng khối, mỗi câu gồm 2 cột Đúng/Sai × 4 ý */
  const pts=cl.filter(c=>c.n>=4&&c.n<30).flatMap(c=>c.g);
  if(!pts.length)return{err:'Phần II: không tìm thấy ô Đúng/Sai.'};
  const yl=lvl(pts.map(p=>p[1]),.5*d),bands=[];yl.forEach(y=>{const b=bands[bands.length-1];if(b&&y-b[b.length-1]<3*d)b.push(y);else bands.push([y])});
  const r2=[];
  for(const b of bands){if(b.length!=4)return{err:'Phần II: một hàng khối câu hỏi không đủ 4 ý a b c d.'};
   const bp=pts.filter(p=>p[1]>=b[0]-.5*d&&p[1]<=b[3]+.5*d),xs=lvl(bp.map(p=>p[0]),.5*d);
   if(!xs.length||xs.length%2)return{err:'Phần II: số cột Đúng/Sai không chẵn.'};
   for(let k=0;k<xs.length;k+=2)r2.push([0,1,2,3].map(r=>[0,1].map(s=>[xs[k+s],b[r]])))}
  const used=p1c.length*40+p3c.reduce((s,c)=>s+c.n,0)+hc.reduce((s,c)=>s+c.n,0)+r2.length*8;
  if(used<n-6)return{err:'Có ô tròn không thuộc phần nào của phiếu ('+(n-used)+' ô).'};
  const r1=[];
  for(let b=0;b<p1c.length;b++){const gr=grid(p1c[b].g,10,4);if(!gr)return{err:'Phần I: khối '+(b+1)+' không đủ 10 hàng × 4 cột (A B C D).'};
   for(let i=0;i<10;i++)r1.push([0,1,2,3].map(c=>[gr.xs[c],gr.ys[i]]))}
  const q3=[];
  for(let b=0;b<p3c.length;b++){const g=p3c[b].g,ys=lvl(g.map(p=>p[1]),.5*d),cnt=ys.map(()=>0),lv=p=>ys.reduce((bi,y,i)=>Math.abs(y-p[1])<Math.abs(ys[bi]-p[1])?i:bi,0);
   g.forEach(p=>cnt[lv(p)]++);const dig=ys.map((y,i)=>cnt[i]>=4?i:-1).filter(i=>i>=0);
   if(dig.length!=10)return{err:'Phần III: câu '+(b+1)+' không đủ 10 hàng chữ số (0–9).'};
   const ex=g.filter(p=>!dig.includes(lv(p))).sort((a,b)=>a[1]-b[1]||a[0]-b[0]),dg=g.filter(p=>dig.includes(lv(p))),xs=lvl(dg.map(p=>p[0]),.5*d);
   if(ex.length!=3||xs.length!=4)return{err:'Phần III: câu '+(b+1)+' thiếu ô dấu trừ / dấu phẩy hoặc không đủ 4 cột chữ số.'};
   q3.push({m:ex[0],c:ex.slice(1).sort((a,b)=>a[0]-b[0]),d:[0,1,2,3].map(c=>dig.map(i=>[xs[c],ys[i]]))})}
  let hs=null,hm=null;
  if(hc.length){const hp=hc.flatMap(c=>c.g),xs=lvl(hp.map(p=>p[0]),.5*d),ys=lvl(hp.map(p=>p[1]),.5*d);
   if(ys.length==10&&xs.length>=9){let gi=1,gm=0;for(let i=1;i<xs.length;i++){const g=xs[i]-xs[i-1];if(g>gm){gm=g;gi=i}}
    let S=xs.slice(0,gi),M=xs.slice(gi);
    if(S.length%2){S=S.slice(1);M=M.slice(0,-1)} /* phiếu có cột số tròn ⓪–⑨ hai bên: bỏ cột nhãn */
    if((S.length==6||S.length==8)&&(M.length==3||M.length==4)){hs=S.map(x=>ys.map(y=>[x,y]));hm=M.map(x=>ys.map(y=>[x,y]))}}}
  return{r1,r2,q3,hs,hm}};
  /* tạo lưới ô từ file .json (layout-builder): ưu tiên lưới vòng tròn thật dò được trong vùng; không khớp thì chia đều theo vùng rồi bám vào vòng tròn gần nhất */
  const znear=(p,t)=>{let b=null,bd=t;for(const c of cs){const e=Math.hypot(c[0]-p[0],c[1]-p[1]);if(e<bd){bd=e;b=c}}return b};
  const zgrid=z=>{const x=z.x*w,y=z.y*h,bw=z.width*w,bh=z.height*h,pw=bw/z.cols,ph=bh/z.rows,K=[[x,y],[x+bw,y],[x,y+bh],[x+bw,y+bh]].map(rot),
   x0=Math.min(...K.map(p=>p[0]))-.3*pw,x1=Math.max(...K.map(p=>p[0]))+.3*pw,y0=Math.min(...K.map(p=>p[1]))-.3*ph,y1=Math.max(...K.map(p=>p[1]))+.3*ph,
   C=cs.filter(p=>p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1),xs=lvl(C.map(p=>p[0]),.5*d),ys=lvl(C.map(p=>p[1]),.5*d);
   if(xs.length==z.cols&&ys.length==z.rows)return(r,c)=>[xs[c],ys[r]];
   const cen=(r,c)=>rot([x+(c+.5)*pw,y+(r+.5)*ph]),dx=[],dy=[],tp=Math.min(pw,ph);
   for(let r=0;r<z.rows;r++)for(let c=0;c<z.cols;c++){const p=cen(r,c),n=znear(p,.8*tp);if(n){dx.push(n[0]-p[0]);dy.push(n[1]-p[1])}}
   const md=a=>a.length?[...a].sort((p,q)=>p-q)[a.length>>1]:0,sx=md(dx),sy=md(dy);
   return(r,c)=>{const p=cen(r,c),q=[p[0]+sx,p[1]+sy];return znear(q,.35*tp)||q}};
  const zoneLay=()=>{const zs=Z.zones.filter(z=>z&&z.width>0&&z.height>0&&z.rows>0&&z.cols>0),of=t=>zs.filter(z=>z.type==t),
   rm=a=>{const b=[...a].sort((p,q)=>p.y-q.y),rows=[];b.forEach(z=>{const r=rows[rows.length-1];if(r&&Math.abs(z.y-r[0].y)<.5*z.height)r.push(z);else rows.push([z])});return rows.flatMap(r=>r.sort((p,q)=>p.x-q.x))},
   ch=rm(of('choices')),yn=rm(of('yesno')),dc=rm(of('decimal')),dg=of('digits').sort((p,q)=>p.x-q.x),D10=[...Array(10).keys()];
   if(!ch.length)return{err:'File .json: chưa có vùng Phần I (type "choices").'};
   const r1=[],r2=[],q3=[];
   for(const z of ch){if(z.cols!=4)return{err:'Vùng "'+z.name+'": Phần I phải có 4 cột (A B C D).'};const g=zgrid(z);for(let i=0;i<z.rows;i++)r1.push([0,1,2,3].map(c=>g(i,c)))}
   for(const z of yn){if(z.rows!=4||z.cols!=2)return{err:'Vùng "'+z.name+'": Phần II phải có 4 hàng × 2 cột (Đúng/Sai).'};const g=zgrid(z);r2.push([0,1,2,3].map(r=>[0,1].map(s=>g(r,s))))}
   for(const z of dc){if(z.rows!=12||z.cols!=4)return{err:'Vùng "'+z.name+'": Phần III phải có 12 hàng (−, dấu phẩy, 0–9) × 4 cột.'};const g=zgrid(z);q3.push({m:g(0,0),c:[g(1,1),g(1,2)],d:[0,1,2,3].map(c=>D10.map(i=>g(2+i,c)))})}
   const dig=z=>{if(z.rows!=10)return null;const g=zgrid(z);return[...Array(z.cols).keys()].map(c=>D10.map(d=>g(d,c)))};
   const hs=dg[0]?dig(dg[0]):null,hm=dg[1]?dig(dg[1]):null;
   if((dg[0]&&!hs)||(dg[1]&&!hm))return{err:'Vùng Số báo danh và mã đề phải có 10 hàng (0–9).'};
   return{r1,r2,q3,hs,hm}};
  let P=null,err='';
  if(Z){P=zoneLay();if(P.err)return bad(P.err)}
  else{for(const k of[2.6,2.9,3.2,3.5]){const r=parse(k*d);if(r.err){err=r.err;continue}P=r;break}
  if(!P)return bad(err)}
 const{r1,r2,q3}=P;let{hs,hm}=P;
 const CR=corners(mkc,w);if(!CR)return bad('Không xác định được 4 ô đen ở 4 góc phiếu.');
 const[TL,TR,BL,BR]=CR;
 if(Math.hypot(TR[0]-TL[0],TR[1]-TL[1])<w*.3||Math.hypot(BL[0]-TL[0],BL[1]-TL[1])<h*.3)return bad('Không xác định được 4 ô vuông đen ở 4 góc phiếu.');
 const yI=Math.min(...r1.map(r=>r[0][1])),near=(p,B)=>Math.abs(p[0]-B[0])<.03*w&&p[1]>Math.min(TL[1],TR[1])+.02*h&&p[1]<yI-.3*d;
 const al=mkc.filter(p=>near(p,BL)).sort((a,b)=>b[1]-a[1])[0],ar=mkc.filter(p=>near(p,BR)).sort((a,b)=>b[1]-a[1])[0],cut=!!(al&&ar&&Math.abs(al[1]-ar[1])<2.5*d);
 const xL=((cut?al[0]:TL[0])+BL[0])/2,xR=((cut?ar[0]:TR[0])+BR[0])/2,yT=cut?(al[1]+ar[1])/2:(TL[1]+TR[1])/2,yB=(BL[1]+BR[1])/2,sx=945/(xR-xL),sy=924/(yB-yT);
 const T=p=>[Math.round((38+(p[0]-xL)*sx)*10)/10,Math.round((24+(p[1]-yT)*sy)*10)/10],M=a=>a.map(v=>Array.isArray(v[0])?M(v):T(v));
 const MK=[[38,24],[983,24],[38,948],[983,948]],tl=T(TL),tr=T(TR);
 /* lưu thêm các vạch đen cạnh phải/trái và đáy để căn chỉnh khi quét */
 const ed=(p,a,b,k)=>{const u=(p[1-k]-a[1-k])/((b[1-k]-a[1-k])||1);return u>.01&&u<.99&&Math.abs(p[k]-a[k]-(b[k]-a[k])*u)<.045*(k?h:w)},
  tk=markers(V,w,h,Math.min(110,mean*.45),1,SMK).map(rot).filter(p=>ed(p,TL,BL,0)||ed(p,TR,BR,0)||ed(p,BL,BR,1)).map(T);
 const lay={v:1,tk,asp:Math.round(sx/sy*1000)/1000,cut,MK,MKF:cut?[tl,tr,MK[2],MK[3]]:MK,OFF:cut?Math.ceil(-Math.min(tl[1],tr[1]))+14:0,RT:cut?Math.round(((948-tl[1])/945+.978)/2*1000)/1000:0,
  sr2:Math.max(9,Math.min(30,Math.pow(.4*d*sx,2))),p1:M(r1),p2:M(r2),p3m:q3.map(q=>T(q.m)),p3c:q3.map(q=>M(q.c)),p3d:q3.map(q=>M(q.d)),hs:hs&&M(hs),hm:hm&&M(hm)};
 return{ok:true,lay,info:{cut,header:!!hs,d:Math.round(d),n1:r1.length,n2:r2.length,n3:q3.length,hs:hs?hs.length:0,hm:hm?hm.length:0}}}


/* giấy thi (phiếu mẫu) */
let PG='tn',SEL_PP='';
const PMD=()=>PG=='tn'?4:3,srcLab=q=>q.srcT=='pdf'?'PDF':q.has?(q.has.wp&&q.has.wi?'PDF + Ảnh':q.has.wp?'PDF':'Ảnh'):(q.kind=='pdf'?'PDF':'Ảnh');
const PICO={
 eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',
 dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
};
R.vPapers=()=>{document.querySelectorAll('#ptabs .tb').forEach(t=>t.classList.toggle('on',t.dataset.g==PG));
 const md=PMD(),all=S.papers.filter(q=>q.md==md),L=[];
 if(SEL_PP&&!all.some(q=>q.id===SEL_PP))SEL_PP='';
 const acts=q=>{const lk=isLockP(q);return `<div class="pp-acts"><button type="button" class="pa pa-v" data-act="view" title="Xem" aria-label="Xem">${PICO.eye}</button>${lk?'':`<button type="button" class="pa pa-e" data-act="edit" title="Sửa" aria-label="Sửa">${MIC.edit}</button>`}<button type="button" class="pa pa-x" data-act="dl" title="Tải về" aria-label="Tải về">${PICO.dl}</button>${lk?'':`<button type="button" class="pa pa-d" data-act="del" title="Xoá" aria-label="Xoá">${MIC.del}</button>`}</div>`};
 const card=q=>`<div class="pp${SEL_PP===q.id?' sel':''}" data-id="${q.id}"><div class="th"><img alt=""></div><b>${isLockP(q)?'🔒 ':''}${esc(q.name)}</b>${q.has&&!q.lay?'<div style="font-size:12px;color:var(--bad)">chưa định vị được</div>':''}${acts(q)}</div>`;
 let h=all.length?all.map(card).join(''):'<div class="mu" style="grid-column:1/-1">Chưa có phiếu. Bấm nút + để thêm.</div>';L.push(...all);
 $('#pgrid').innerHTML=h;
 L.forEach((q,i)=>idbGet('pp_'+q.id).then(u=>{const im=document.querySelectorAll('#pgrid .pp img')[i];if(u&&im)im.src=u}))};
const pKeys=id=>['pp_'+id,'pz_'+id,'ppf_'+id,...['wp','wi','fp','fi'].map(k=>'pf_'+id+'_'+k)];
$('#gsave').onclick=async()=>{if(!(await appConfirm('Lưu lại toàn bộ phiếu hiện tại?\n(Ghi đè bản lưu trước đó)')))return;
 const data={};for(const q of S.papers)for(const k of pKeys(q.id)){const v=await idbGet(k);if(v!==undefined)data[k]=v}
 await idbSet('snap_papers',{t:Date.now(),papers:JSON.parse(JSON.stringify(S.papers)),data});
 await new Promise(r=>setTimeout(r,300));msg2('Đã lưu '+S.papers.length+' phiếu.')};
$('#grst').onclick=async()=>{if(LICTRIAL())return alert(LKM());const sn=await idbGet('snap_papers');if(!sn)return msg2('Chưa có bản lưu nào. Hãy bấm nút Lưu trước.');
 if(!(await appConfirm('Khôi phục phiếu về lần lưu lúc '+new Date(sn.t).toLocaleString('vi-VN')+'?\nCác thay đổi sau lần lưu đó sẽ mất.')))return;
 S.papers.forEach(q=>delPaperData(q.id));
 for(const [k,v] of Object.entries(sn.data))await idbSet(k,v);
 S.papers=JSON.parse(JSON.stringify(sn.papers));S.papers.forEach(q=>{delete q.grp});save();
 await new Promise(r=>setTimeout(r,300));await ensureFixed();R.vPapers();msg2('Đã khôi phục.')};
$('#ptabs').onclick=ev=>{const t=ev.target.closest('.tb');if(!t)return;PG=t.dataset.g;SEL_PP='';R.vPapers()};
async function delPaper(q){if(isLockP(q)){alert(LKM());return false}if(!(await appConfirm('Xoá phiếu này?')))return false;S.exams.forEach(e=>{if(e.type==q.id)e.type=''});delPaperData(q.id);S.papers=S.papers.filter(x=>x!==q);if(SEL_PP===q.id)SEL_PP='';save();R.vPapers();return true}
async function viewPaper(q){let u=null;try{const t=await idbGet('pf_'+q.id+'_wi');if(t)u=JSON.parse(t).d}catch(x){}if(!u)u=await idbGet('pp_'+q.id);
 if(!u)return alert('Phiếu này chưa có ảnh để xem.');
 const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center';
 v.innerHTML='<img alt="" style="max-width:100vw;max-height:100vh;width:auto;height:auto;object-fit:contain;background:#fff"><button style="position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.9);color:#000;font-size:24px;cursor:pointer">✕</button>';
 v.querySelector('img').src=u;v.onclick=()=>v.remove();document.body.appendChild(v)}
function paperMenu(q){const m=$('#md'),cl=()=>{m.hidden=true;m.innerHTML=''},bs='margin:0;padding:10px 2px;font-size:14px',wh=bs+';background:#fff;color:#222;border:1px solid var(--ln)';
 m.innerHTML=`<div class="mb" style="width:min(420px,100%);text-align:center"><b style="display:block;margin-bottom:10px;overflow-wrap:anywhere">${esc(q.name)}</b><div style="background:#fff;border-radius:8px;padding:4px"><img id="pmi" alt="" style="max-width:100%;max-height:42vh;object-fit:contain;display:block;margin:0 auto"></div>
 <div style="display:grid;grid-template-columns:repeat(${isLockP(q)?2:4},1fr);gap:8px;margin-top:14px"><button class="btn" id="pm_e" style="${wh}">Sửa</button><button class="btn r" id="pm_d" style="${bs}">Xoá</button><button class="btn" id="pm_v" style="${wh}">Xem</button><button class="btn ok" id="pm_x" style="${bs}">Tải về</button><button class="btn" id="pm_l" style="display:none" title="${isLockP(q)?'Mở khoá phiếu':'Khoá phiếu'}">${isLockP(q)?'🔒':'🔓'}</button></div></div>`;m.hidden=false;
 idbGet('pp_'+q.id).then(u=>{const im=$('#pmi');if(im){if(u)im.src=u;else im.style.display='none'}});
 m.onclick=ev=>{if(ev.target==m)cl()};
 $('#pm_e').onclick=()=>{cl();paperForm(q)};
 $('#pm_d').onclick=async()=>{if(await delPaper(q))cl()};
 if(isLockP(q)){const g=$('#pm_e').parentNode;$('#pm_e').style.display='none';$('#pm_d').style.display='none';g.insertAdjacentHTML('beforebegin','<div class="mu" style="margin-top:10px">'+LKM()+'</div>')}
 $('#pm_v').onclick=()=>viewPaper(q);
 $('#pm_x').onclick=()=>dlPaper(q);
 $('#pm_l').onclick=async()=>{await plkToggle(q);paperMenu(q)}}
$('#vPapers').onclick=ev=>{const bt=ev.target.closest('.pa');if(bt){ev.stopPropagation();const pp=bt.closest('.pp');if(!pp)return;const q=S.papers.find(x=>x.id==pp.dataset.id);if(!q)return;const a=bt.dataset.act;if(a=='view')viewPaper(q);else if(a=='edit')paperForm(q);else if(a=='dl')dlPaper(q);else if(a=='del')delPaper(q);return}const pp=ev.target.closest('.pp');if(pp){const id=pp.dataset.id;SEL_PP=SEL_PP===id?'':id;document.querySelectorAll('#pgrid .pp').forEach(x=>x.classList.toggle('sel',x.dataset.id===SEL_PP));return}};
const PJ='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',PW='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
async function pdfReady(){if(!window.pdfjsLib)await loadJs(PJ);const G=pdfjsLib.GlobalWorkerOptions;
 if(G.workerSrc)return;
 if(location.protocol=='file:'){/* mở trực tiếp file index.html: không fetch được file cục bộ → nạp worker bằng thẻ script, pdf.js chạy trong luồng chính */
  try{await loadJs(PW)}catch(x){}G.workerSrc='libs/pdf.worker.min.js';return}
 let t;for(const u of['libs/pdf.worker.min.js',PW]){try{const r=await fetch(u);if(r.ok){t=await r.text();break}}catch(x){}}
 if(!t)throw new Error('worker');G.workerSrc=URL.createObjectURL(new Blob([t],{type:'text/javascript'}))}
/* mode {W:chiều rộng} hoặc {M:cạnh dài nhất tối đa} */
async function fileCanvas(f,kind,o){const c=document.createElement('canvas');
 if(kind=='pdf'){await pdfReady();const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise,pg=await pdf.getPage(1),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:o.W?o.W/v0.width:o.M/Math.max(v0.width,v0.height)});
  c.width=v.width|0;c.height=v.height|0;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;return c}
 const im=await loadImg(f),k=o.W?o.W/im.width:Math.min(1,o.M/Math.max(im.width,im.height));c.width=im.width*k|0;c.height=im.height*k|0;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);return c}
const thumbOf=c=>{const k=Math.min(1,900/Math.max(c.width,c.height)),t=document.createElement('canvas');t.width=c.width*k|0;t.height=c.height*k|0;t.getContext('2d').drawImage(c,0,0,t.width,t.height);return t.toDataURL('image/jpeg',.85)};
function analyzeBlank(c,Z){const w=c.width,h=c.height,pix=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,V=new Uint8Array(w*h);let s=0;for(let i=0;i<V.length;i++){const m=Math.min(pix[i*4],pix[i*4+1],pix[i*4+2]);V[i]=m;s+=m}return analyzeGray(V,w,h,s/V.length,Z)}
const durl2blob=d=>{const i=d.indexOf(','),m=/data:([^;,]+)/.exec(d.slice(0,i)),b=atob(d.slice(i+1)),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return new Blob([u],{type:m?m[1]:'application/octet-stream'})};
const rdURL=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
async function storedFile(id,k){const s=await idbGet('pf_'+id+'_'+k);if(!s)return null;const o=JSON.parse(s),b=durl2blob(o.d);return new File([b],o.n,{type:b.type})}
async function secCanvas(q,F,sec,o){let f=null,kd='';
 if(F[sec+'p']){f=F[sec+'p'];kd='pdf'}else if(F[sec+'i']){f=F[sec+'i'];kd='img'}
 else if(q){const a=await storedFile(q.id,sec+'p');if(a){f=a;kd='pdf'}else{const b=await storedFile(q.id,sec+'i');if(b){f=b;kd='img'}}}
 return f?fileCanvas(f,kd,o):null}
function chkFilled(cf,lay){setLayout(lay);let msg='',ok=true;
 try{const p=proc(cf);if(!p){ok=false;msg='Phiếu tô mẫu: không tìm thấy đủ 4 ô vuông đen định vị.'}else{const dc=decode(p.vals,.75),a=[...dc.p1].filter(c=>'ABCD'.includes(c)).length,b=dc.p2.join('').split('').filter(c=>c=='D'||c=='S').length,c3=dc.p3.filter(t=>/\d/.test(t)).length;let hh='';
  if(p.full){const h=hdRes({codes:{}},decHd(p.vals.hd,.75));hh=` · Số báo danh "${h.sbd||'—'}", mã đề "${h.made||'—'}"`}
  msg=`Phiếu tô mẫu (${p.full?'đầy đủ':'cắt phách'}): Phần I ${a} ô tô, Phần II ${b} ô tô, Phần III ${c3} câu có số${hh}.`}}catch(x){ok=false;msg='Phiếu tô mẫu: lỗi khi đọc ('+(x.message||x)+').'}
 setLayout(null);return{ok,msg}}
async function dlPaper(q){const base=(q.name||'phieu').replace(/[\\/:*?"<>|]/g,'_');
 try{for(const k of['wp','wi']){const f=await storedFile(q.id,k);if(f){if(k=='wi'&&q.srcT=='pdf'){await saveFile(base+'.pdf',await imgToPdf(f));return}const m=/\.[A-Za-z0-9]{2,5}$/.exec(f.name);await saveFile(base+(m?m[0]:k=='wp'?'.pdf':'.jpg'),f);return}}alert('Phiếu này chưa có file PDF phiếu trắng để tải.')}catch(x){alert('Không tải được phiếu này.')}}
const delPaperData=id=>{idbDel('pp_'+id);idbDel('pz_'+id);idbDel('ppf_'+id);['wp','wi','fp','fi'].forEach(k=>idbDel('pf_'+id+'_'+k))};
const isPdf=f=>/pdf/i.test(f.type)||/\.pdf$/i.test(f.name);
/* ảnh phiếu trắng → file PDF 1 trang (không cần thư viện) */
async function imgToPdf(f){const im=await loadImg(f),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);URL.revokeObjectURL(im.src);
 const jd=new Uint8Array(await durl2blob(c.toDataURL('image/jpeg',.92)).arrayBuffer()),W=595.28,H=+(W*c.height/c.width).toFixed(2),enc=new TextEncoder(),parts=[],off=[];let len=0;
 const add=u=>{parts.push(u);len+=u.length},txt=t=>add(enc.encode(t)),obj=(n,fn)=>{off[n]=len;txt(n+' 0 obj\n');fn();txt('\nendobj\n')};
 txt('%PDF-1.4\n');
 obj(1,()=>txt('<</Type/Catalog/Pages 2 0 R>>'));
 obj(2,()=>txt('<</Type/Pages/Kids[3 0 R]/Count 1>>'));
 obj(3,()=>txt(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>`));
 obj(4,()=>{txt(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jd.length}>>\nstream\n`);add(jd);txt('\nendstream')});
 const cs=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;obj(5,()=>txt(`<</Length ${cs.length}>>\nstream\n${cs}\nendstream`));
 const xr=len;txt('xref\n0 6\n0000000000 65535 f \n');for(let n=1;n<=5;n++)txt(String(off[n]).padStart(10,'0')+' 00000 n \n');
 txt(`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
/* kiểm tra file .json xuất từ layout-builder */
const chkZones=o=>{if(!o||!Array.isArray(o.zones)||!o.zones.length)return'File .json không đúng định dạng (thiếu danh sách vùng "zones").';
 const need={choices:[0,4],yesno:[4,2],decimal:[12,4],digits:[10,0]};
 for(const z of o.zones){if(![z.x,z.y,z.width,z.height,z.rows,z.cols].every(v=>typeof v=='number'&&isFinite(v)))return'Vùng "'+(z.name||z.id)+'" thiếu toạ độ.';
  const k=need[z.type];if(k&&((k[0]&&z.rows!=k[0])||(k[1]&&z.cols!=k[1])))return'Vùng "'+z.name+'" ('+z.type+') cần '+(k[0]||'n')+' hàng × '+(k[1]||'n')+' cột, file đang là '+z.rows+'×'+z.cols+'.'}
 return o.zones.some(z=>z.type=='choices')?'':'File .json chưa có vùng Phần I (type "choices").'};
function paperForm(q){if(LICTRIAL())return alert(LKM());if(isLockP(q))return alert(LKM());const m=$('#md'),ed=!!q;let J=null,W=null;
 const pick=(id,lab,acc,st)=>`<label class="f">${lab}</label><label class="btn g" style="margin:0;font-size:14px;padding:10px">📂 Chọn file<input type="file" id="${id}" accept="${acc}"></label><div class="mu" id="${id}s" style="word-break:break-all">${st}</div><div class="er" id="${id}e" style="font-size:13px"></div>`;
 m.innerHTML=`<div class="mb"><h3 style="margin:0 0 8px">${ed?'Sửa phiếu mẫu':'Thêm phiếu mới'}</h3>
  <label class="f">Tên phiếu <span class="er">*</span></label><input id="pfn" value="${esc(ed?q.name:'')}"><div class="er" id="pfe_n" style="font-size:13px"></div>
  ${pick('pfj',ed?'Nhập phiếu mới (.json)':'Nhập phiếu mẫu (.json) <span class="er">*</span>','.json,application/json',ed?(q.hasJ?'Đang dùng: file .json':'Chưa có file .json (đang dùng phiếu trắng đã nhập trước đây)'):'')}
  <div class="row" style="margin-top:14px"><button class="btn g" id="pfc" style="margin:0">Huỷ</button><button class="btn" id="pfo" style="margin:0">Lưu</button></div></div>`;m.hidden=false;
 const cl=()=>{m.hidden=true;m.innerHTML=''};$('#pfc').onclick=cl;m.onclick=ev=>{if(ev.target==m)cl()};
 $('#pfj').onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;
  try{const o=JSON.parse(await f.text()),e=chkZones(o);if(e){J=null;$('#pfje').textContent=e;return}J={n:f.name,o};const T=o.template;$('#pfje').textContent=!ed&&!(T&&T.dataUrl)?'File .json này chưa có phiếu trắng (template.dataUrl). Hãy xuất lại từ layout-builder bản có kèm phiếu trắng.':'';$('#pfjs').textContent='📄 '+f.name+' ('+o.zones.length+' vùng'+(T&&T.dataUrl?', có phiếu trắng':'')+')'}catch(x){J=null;$('#pfje').textContent='Không đọc được file .json này.'}};
 $('#pfo').onclick=async()=>{const name=$('#pfn').value.trim(),btn=$('#pfo');let bad=false;
  if(!name){$('#pfe_n').textContent='Vui lòng nhập tên phiếu.';bad=true}
  if(!ed&&!J){$('#pfje').textContent='Vui lòng chọn file .json.';bad=true}else if(!ed&&!(J.o.template&&J.o.template.dataUrl)){$('#pfje').textContent='File .json này chưa có phiếu trắng (template.dataUrl).';bad=true}
  if(bad)return;
  if(ed&&!W&&!J){q.name=name;save();cl();return R.vPapers()}
  const TJ=J&&J.o.template&&J.o.template.dataUrl?J.o.template:null;if(TJ){const b=durl2blob(TJ.dataUrl);W=new File([b],(TJ.fileName||name).replace(/\.[^.]+$/,'')+(/jpe?g/i.test(b.type)?'.jpg':/webp/i.test(b.type)?'.webp':'.png'),{type:b.type||'image/png'})}
  const gmd=ed?q.md:PMD(),t0=btn.textContent,stop=()=>{btn.disabled=false;btn.textContent=t0};
  btn.disabled=true;btn.textContent='Đang quét…';
  try{const F={wp:W&&isPdf(W)?W:null,wi:W&&!isPdf(W)?W:null};
   let Z=J?J.o:null;if(!Z&&ed){const s=await idbGet('pz_'+q.id);if(s)try{Z=JSON.parse(s)}catch(x){}}
   const cw=await secCanvas(q,F,'w',{W:1600});if(!cw){stop();return alert('Chưa có PDF phiếu trắng.')}
   let cwk=cw,r=analyzeBlank(cw,Z),note='';
   if(!r.ok){try{const c2=await secCanvas(q,F,'w',{W:2400});if(c2){const r2=analyzeBlank(c2,Z);if(r2.ok){r=r2;cwk=c2}}}catch(x){}}
   let how=Z?'file .json':'dò tự động từ PDF';
   if(!r.ok&&Z){const r3=analyzeBlank(cwk,null);if(r3.ok){note='⚠ Không dùng được file .json ('+r.msg+') nên đã dò tự động từ PDF.\n';r=r3;how='dò tự động từ PDF'}}
   let lay=ed?q.lay||null:null;
   if(r.ok){lay=r.lay;note+=`Đã định vị bằng ${how}: Phần I ${lay.p1.length} câu, Phần II ${lay.p2.length} câu, Phần III ${lay.p3m.length} câu; ${lay.hs?'có':'KHÔNG có'} vùng Số báo danh và mã đề; ${lay.cut?'nhận được cả phiếu đầy đủ và phiếu cắt phách':'chỉ nhận phiếu đầy đủ'}.`}
   else{if(!(await appConfirm('Không quét được vị trí trên phiếu trắng:\n'+r.msg+'\n\nVẫn lưu phiếu này? (Phiếu chỉ để lưu trữ/tải về; chưa dùng để chấm được.)'))){stop();return}lay=null;note='Phiếu đã lưu nhưng chưa định vị được.'}
   const id=q?q.id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),nh=Object.assign({wp:0,wi:0,fp:0,fi:0},q&&q.has||{});
   if(W){idbDel('pf_'+id+'_wp');idbDel('pf_'+id+'_wi');nh.wp=0;nh.wi=0;const k=isPdf(W)?'wp':'wi';await idbSet('pf_'+id+'_'+k,JSON.stringify({n:W.name,d:await rdURL(W)}));nh[k]=1}
   if(J)await idbSet('pz_'+id,JSON.stringify(Object.assign({},J.o,{template:TJ?{sourceType:TJ.sourceType,fileName:TJ.fileName,width:TJ.width,height:TJ.height}:J.o.template})));
   if(W||!q||!(await idbGet('pp_'+id)))await idbSet('pp_'+id,thumbOf(cwk));
   const srcT=TJ&&TJ.sourceType=='pdf'?'pdf':'';if(q){q.name=name;q.has=nh;q.lay=lay;if(J)q.hasJ=1;if(W)q.srcT=srcT}else{const np={id,g:gmd==4?'tn':'qm',md:gmd,name,has:nh,hasJ:J?1:0,srcT,lay};S.papers.push(np);PG=gmd==4?'tn':'qm'}
   save();cl();R.vPapers();alert((q?'Đã lưu phiếu.\n':'Đã thêm phiếu.\n')+note)}
  catch(x){stop();alert('Không đọc được file. Nếu là PDF, lần đầu cần thư mục libs/ (pdf.min.js, pdf.worker.min.js) hoặc có mạng.\n('+(x&&x.message||x)+')')}}}
function addPaper(){if(LICTRIAL())return alert(LKM());paperForm(null)}
const FABS={vHome:[()=>{EDIT=null;NC=null;go('vNew')},'Tạo bài mới'],vPapers:[addPaper,'Thêm phiếu mới']};

/* xuất file */
const XL='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',PD='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
/* thư viện PDF/Excel: ưu tiên file đặt sẵn trong thư mục libs/ (chạy offline), không có thì tải từ mạng */
const loadJs=u=>new Promise((ok,no)=>{const go=(src,alt)=>{const t=document.createElement('script');t.src=src;t.onload=ok;t.onerror=()=>{t.remove();alt?go(alt):no(new Error('load'))};document.head.appendChild(t)};go('libs/'+u.split('/').pop(),u)});
/* lưu file: trên app Android (Capacitor) dùng Filesystem + Share, trên trình duyệt tải xuống bình thường */
/* lấy plugin Capacitor: Capacitor.Plugins chỉ có sẵn plugin khi dùng bundler, nên dùng registerPlugin (giống nút Back) */
function capPlug(n){try{const C=window.Capacitor;if(!(C&&C.isNativePlatform&&C.isNativePlatform()))return null;return (C.Plugins&&C.Plugins[n])||(C.registerPlugin&&C.registerPlugin(n))||null}catch(e){return null}}

const dtxt=(e,g)=>`P1: (${g.o1.filter(Boolean).length}/${e.n1}) = ${fmt(g.s1)}   P2: (${g.o2.map(a=>a.filter(Boolean).length+'/4').join(' ; ')}) = ${fmt(g.s2)}   P3: (${g.o3.filter(Boolean).length}/${e.n3}) = ${fmt(g.s3)}`;
/* trang PDF của 1 bài: raw=false → phiếu đúng sai (có đánh dấu), raw=true → phiếu gốc học sinh tô (không đánh dấu) */
function maPhach(cx,e,r){if(S.mnMa===false)return;
 const fl=!!r.full,mx=MK[1][0]-30,my=fl?MK[1][1]+OFF+9:MK[1][1]+33,md=String(r.made||'').trim(),ph=String(r.sbd||'').trim(),
  T=[['Mã đề '+(md||'—'),md?'#000':'#d00000'],[' - ',ph||md?'#000':'#d00000'],['Phách '+(ph||'—'),ph?'#000':'#d00000']];
 cx.save();cx.setTransform(1,0,0,1,0,0);cx.setLineDash([]);cx.textAlign='left';let f=24,W=0;
 for(;f>10;f--){cx.font='bold '+f+'px Arial';W=T.reduce((a,q)=>a+cx.measureText(q[0]).width,0);if(W<=235)break}
 let x0=mx-W;T.forEach(q=>{cx.fillStyle=q[1];cx.fillText(q[0],x0,my);x0+=cx.measureText(q[0]).width});cx.restore()}
function expPage(e,r,g,im,raw){
 layFor(e,r);
 /* cảnh báo (khi bật mục Cảnh báo trong Cài đặt): ghi vào ô trống dưới dòng điểm thành phần; nhiều cảnh báo thì đẩy ảnh phiếu xuống */
 const cw=S.mnCb===true?warns(e,r).map(w=>w.m):[],CWY=166,CWL=24,PT=cw.length?Math.max(170,CWY+(cw.length-1)*CWL+10):170;
 const H=PT+(r.full?980+OFF:980),c=document.createElement('canvas');c.width=1010;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1010,H);x.fillStyle='#000';
 const RD='#d00000',BK='#000',GN='#0a6e2a',wd=P=>P.reduce((s,q)=>s+x.measureText(q[0]).width,0),seg=(P,ax,y,al)=>{let sx=al=='c'?ax-wd(P)/2:al=='r'?ax-wd(P):ax;x.textAlign='left';P.forEach(q=>{x.fillStyle=q[1];x.fillText(q[0],sx,y);sx+=x.measureText(q[0]).width});x.fillStyle=BK};
 {x.font='bold 34px Arial';const nm=dn(e,r),S1=[['Số báo danh: ',BK],[String(r.sbd||'—'),RD],...(rmFmt(r.room)?[[' ('+rmFmt(r.room)+')',GN]]:[])],S2=[['Mã đề: ',BK],[String(r.made||'—'),BK]],S3=[['Tổng điểm: ',BK],[g?fmt(g.t):'chưa chấm',RD]],C2=Math.max(505,20+Math.max(wd(S1),wd(S2))+40);
  seg(S1,20,44,'l');seg(S2,20,92,'l');seg(S3,C2,92,'l');
  if(nm){const lim=990-C2;let f=34;const N=[['Họ và tên: ',BK],[nm,BK]];while(f>14){x.font=`bold ${f}px Arial`;if(wd(N)<=lim)break;f--}seg(N,C2,44,'l');x.font='bold 34px Arial'}}
 /* dòng thành phần điểm: P1: (x/y) = a ... — x (số câu đúng) và a (điểm) màu xanh lá đậm */
 if(g){const T=[
   [['P1: (',BK],[String(g.o1.filter(Boolean).length),GN],['/'+e.n1+') = ',BK],[fmt(g.s1),GN]],
   [['P2: (',BK],...g.o2.flatMap((a,i)=>[...(i?[[' ; ',BK]]:[]),[String(a.filter(Boolean).length),GN],['/4',BK]]),[') = ',BK],[fmt(g.s2),GN]],
   [['P3: (',BK],[String(g.o3.filter(Boolean).length),GN],['/'+e.n3+') = ',BK],[fmt(g.s3),GN]]];
  let f=26,W,lo,hi;
  for(;;){x.font=`bold ${f}px Arial`;W=T.map(wd);lo=20+W[0]+14;hi=990-W[2]-14-W[1];if(lo<=hi||f<=8)break;f--}
  const x2=Math.max(lo,Math.min(hi,505-W[1]/2));seg(T[0],20,138,'l');seg(T[1],x2,138,'l');seg(T[2],990,138,'r');x.textAlign='left'}
 /* dòng cảnh báo: chữ đỏ, cỡ nhỏ hơn dòng điểm, có tam giác cảnh báo ở đầu mỗi dòng */
 if(cw.length){let fz=20;for(;;){x.font=`bold ${fz}px Arial`;if(fz<=12||cw.every(t=>x.measureText(t).width<=950-40))break;fz--}
  const th=fz*0.9,tw=th*1.08;x.textAlign='left';
  cw.forEach((t,i)=>{const y=CWY+i*CWL,ty=y-th*0.85,cx0=20+tw/2;
   x.beginPath();x.moveTo(cx0,ty);x.lineTo(20+tw,ty+th);x.lineTo(20,ty+th);x.closePath();x.fillStyle='#ffc400';x.fill();x.strokeStyle='#b26a00';x.lineWidth=1.5;x.stroke();
   x.fillStyle='#fff';x.fillRect(cx0-fz*.07,ty+th*.32,fz*.14,th*.42);x.beginPath();x.arc(cx0,ty+th*.86,fz*.085,0,7);x.fill();
   x.font=`bold ${fz}px Arial`;x.fillStyle=RD;x.fillText(t,20+tw+8,y);x.fillStyle=BK});
  x.font='bold 34px Arial'}
 const p=document.createElement('canvas');
 if(raw){const h=r.full?980+OFF:980;p.width=1010;p.height=h;const px=p.getContext('2d');if(im)px.drawImage(im,0,0);else{px.fillStyle='#888';px.fillRect(0,0,1010,h)}maPhach(px,e,r)}
 else{p.width=1010;p.height=980;paint(p,im,e,r,g,S.mnCb===true?warns(e,r):[]);maPhach(p.getContext('2d'),e,r)}
 x.drawImage(p,0,PT);return c}
/* bước 1: chọn loại phiếu xuất */
function pickExpType(){return new Promise(res=>{const m=$('#md');
 m.innerHTML=`<div class="mb"><h3 style="margin:0 0 4px">Xuất PDF tổng hợp</h3><div class="mu" style="margin-bottom:12px">Chọn loại phiếu muốn xuất</div><button class="btn" data-t="ds" style="margin:0 0 10px;width:100%">Phiếu đúng sai</button><button class="btn" data-t="goc" style="margin:0 0 10px;width:100%">Phiếu gốc</button><button class="btn g" id="pxt" style="margin:0;width:100%">Huỷ</button></div>`;
 m.hidden=false;const done=v=>{m.hidden=true;m.innerHTML='';m.onclick=null;res(v)};
 m.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>done(b.dataset.t));$('#pxt').onclick=()=>done(null);m.onclick=ev=>{if(ev.target==m)done(null)}})}
function expPageMulti(e,r,g,im,raw,info){
 layFor(e,r);
 const sIdx=subOf(e,r.made),subTen=sIdx>=0?e.subj[sIdx].ten:'';
 const cw=S.mnCb===true?warns(e,r).map(w=>w.m):[],CWY=204,CWL=24,PT=cw.length?Math.max(208,CWY+(cw.length-1)*CWL+10):208;
 const H=PT+(r.full?980+OFF:980),c=document.createElement('canvas');c.width=1010;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1010,H);x.fillStyle='#000';
 const RD='#d00000',BK='#000',GN='#0a6e2a',wd=P=>P.reduce((s,q)=>s+x.measureText(q[0]).width,0),seg=(P,ax,y,al)=>{let sx=al=='c'?ax-wd(P)/2:al=='r'?ax-wd(P):ax;x.textAlign='left';P.forEach(q=>{x.fillStyle=q[1];x.fillText(q[0],sx,y);sx+=x.measureText(q[0]).width});x.fillStyle=BK};
 {x.font='bold 32px Arial';
  const S1=[['Số báo danh: ',BK],[String(r.sbd||'—'),RD],...(rmFmt(r.room)?[[' ('+rmFmt(r.room)+')',GN]]:[])];
  const C2=Math.max(430,20+wd(S1)+40);
  seg(S1,20,42,'l');
  if(info.name){const lim=990-C2;let f=32;const N=[['Họ và tên: ',BK],[info.name,BK]];while(f>14){x.font=`bold ${f}px Arial`;if(wd(N)<=lim)break;f--}seg(N,C2,42,'l')}
  const R2L=[['Tổng điểm: ',BK],[fmt(info.totalScore),RD]],R2R=[];
  info.subjScores.forEach((sc,i)=>{if(i)R2R.push(['    ',BK]);R2R.push([sc.ten+': ',BK],[sc.g?fmt(sc.g.t):'—',RD])});
  let f2=28,gap=64;
  while(f2>12){x.font=`bold ${f2}px Arial`;gap=64;if(!R2R.length||wd(R2L)+gap+wd(R2R)<=970)break;gap=32;if(wd(R2L)+gap+wd(R2R)<=970)break;f2--}
  seg(R2L,20,86,'l');if(R2R.length)seg(R2R,20+wd(R2L)+gap,86,'l')}
 {x.font='bold 30px Arial';
  const S3=[['Mã đề: ',BK],[String(r.made||'—'),BK],...(subTen?[[' ('+subTen+')',RD]]:[])];
  const S4=[['Điểm: ',BK],[g?fmt(g.t):'chưa chấm',RD]];
  let f3=30;while(f3>14){x.font=`bold ${f3}px Arial`;if(wd(S3)+wd(S4)+40<=970)break;f3--}
  seg(S3,20,132,'l');seg(S4,Math.max(505,20+wd(S3)+40),132,'l')}
 if(g){const T=[
   [['P1: (',BK],[String(g.o1.filter(Boolean).length),GN],['/'+e.n1+') = ',BK],[fmt(g.s1),GN]],
   [['P2: (',BK],...g.o2.flatMap((a,i)=>[...(i?[[' ; ',BK]]:[]),[String(a.filter(Boolean).length),GN],['/4',BK]]),[') = ',BK],[fmt(g.s2),GN]],
   [['P3: (',BK],[String(g.o3.filter(Boolean).length),GN],['/'+e.n3+') = ',BK],[fmt(g.s3),GN]]];
  let f=24,W,lo,hi;
  for(;;){x.font=`bold ${f}px Arial`;W=T.map(wd);lo=20+W[0]+14;hi=990-W[2]-14-W[1];if(lo<=hi||f<=8)break;f--}
  const x2=Math.max(lo,Math.min(hi,505-W[1]/2));seg(T[0],20,174,'l');seg(T[1],x2,174,'l');seg(T[2],990,174,'r');x.textAlign='left'}
 if(cw.length){let fz=19;for(;;){x.font=`bold ${fz}px Arial`;if(fz<=11||cw.every(t=>x.measureText(t).width<=950-40))break;fz--}
  const th=fz*0.9,tw=th*1.08;x.textAlign='left';
  cw.forEach((t,i)=>{const y=CWY+i*CWL,ty=y-th*0.85,cx0=20+tw/2;
   x.beginPath();x.moveTo(cx0,ty);x.lineTo(20+tw,ty+th);x.lineTo(20,ty+th);x.closePath();x.fillStyle='#ffc400';x.fill();x.strokeStyle='#b26a00';x.lineWidth=1.5;x.stroke();
   x.fillStyle='#fff';x.fillRect(cx0-fz*.07,ty+th*.32,fz*.14,th*.42);x.beginPath();x.arc(cx0,ty+th*.86,fz*.085,0,7);x.fill();
   x.font=`bold ${fz}px Arial`;x.fillStyle=RD;x.fillText(t,20+tw+8,y);x.fillStyle=BK})}
 const p=document.createElement('canvas');
 if(raw){const h=r.full?980+OFF:980;p.width=1010;p.height=h;const px=p.getContext('2d');if(im)px.drawImage(im,0,0);else{px.fillStyle='#888';px.fillRect(0,0,1010,h)}maPhach(px,e,r)}
 else{p.width=1010;p.height=980;paint(p,im,e,r,g,S.mnCb===true?warns(e,r):[]);maPhach(p.getContext('2d'),e,r)}
 x.drawImage(p,0,PT);return c}
async function expPdf(){const e=ex(),all=srt(e,{k:'sbd',d:1});if(!all.length)return alert('Chưa có bài nào.');
 const mode=await pickExpType();if(!mode)return;
 const isM=!!(e.subj&&isPC());
 let rows=null,gMap=null;
 if(isM){
  gMap=new Map();
  all.forEach(item=>{const sbd=String(item.r.sbd||'').trim(),key=sbd?nsb(sbd):'__empty__';
   if(!gMap.has(key))gMap.set(key,{key,sbd,name:dn(e,item.r)||'',items:[]});
   const grp=gMap.get(key);if(!grp.name){const nm=dn(e,item.r);if(nm)grp.name=nm}grp.items.push(item)});
  const gList=[...gMap.values()];
  const ids=await pickStep('Chọn bài cần xuất','Tích chọn các bài (theo Số báo danh) muốn xuất ra PDF.',gList.map(grp=>({id:grp.key,t:'Số báo danh '+(grp.sbd||'—'),s:(grp.name||'Chưa có họ tên')+' · Mã đề '+grp.items.map(x=>x.r.made||'—').join(', ')})),new Set(gList.map(x=>x.key)),'Xuất PDF');
  if(!ids)return;
  const sel=new Set(ids);rows=[];
  gList.forEach(grp=>{if(!sel.has(grp.key))return;
   const subjScores=grp.items.map(it=>{const si=subOf(e,it.r.made);return{ten:si>=0?e.subj[si].ten:'?',g:it.g}});
   const totalScore=Math.round(grp.items.reduce((a,it)=>a+(it.g?it.g.t:0),0)*100)/100;
   grp.items.forEach((it,idx)=>rows.push({...it,_info:{isFirst:idx===0,sbd:grp.sbd,name:grp.name,totalScore,subjScores}}))});
  if(!rows.length)return alert('Bạn chưa chọn bài nào để xuất.');
 }else{
  /* bước 2: liệt kê các bài theo số báo danh để chọn (có nút chọn tất cả) */
  const ids=await pickStep('Chọn bài cần xuất','Tích chọn các bài (theo Số báo danh) muốn xuất ra PDF.',all.map(({r})=>({id:r.id,t:'Số báo danh '+(r.sbd||'—'),s:(dn(e,r)||'Chưa có họ tên')+' · Mã đề '+(r.made||'—')})),new Set(all.map(x=>x.r.id)),'Xuất PDF');
  if(!ids)return;rows=all.filter(x=>ids.includes(x.r.id));if(!rows.length)return alert('Bạn chưa chọn bài nào để xuất.')}
 try{if(!window.jspdf)await loadJs(PD)}catch(x){return alert('Chưa tải được thư viện PDF (thiếu file libs/jspdf.umd.min.js hoặc chưa có mạng).')}
 const mk=()=>new jspdf.jsPDF({unit:'mm',format:'a4'}),D={},F={};if(mode!='goc')D.ds=mk();if(mode!='ds')D.goc=mk();
 const btn=$('#xp');let n=0;
 try{
  for(const item of rows){const{r,g,_info}=item;const pm=`Đang xuất PDF ${++n}/${rows.length}...`;btn.textContent=pm;toast(pm);await new Promise(o=>setTimeout(o,20));
   const u=await idbGet(r.id),im=u&&await new Promise(o=>{const i=new Image();i.onload=()=>o(i);i.src=u});
   for(const k in D){const c=_info?withSub(e,r.made,()=>expPageMulti(e,r,g,im,k=='goc',_info)):expPage(e,r,g,im,k=='goc'),H=c.height;if(F[k])D[k].addPage();F[k]=1;const k2=Math.min(200/1010,287/H);D[k].addImage(c.toDataURL('image/jpeg',.85),'JPEG',5,5,1010*k2,H*k2)}}
  if(D.ds)await OUTF(FN(e.name)+' - Đúng sai.pdf',D.ds.output('blob'));
  if(D.goc){if(D.ds)await new Promise(o=>setTimeout(o,600));await OUTF(FN(e.name)+' - Phiếu gốc.pdf',D.goc.output('blob'))}
 }finally{btn.textContent='Xuất PDF tổng hợp'}}
const nv=t=>/^\d+$/.test(t)?+t:t;
/* cột Phòng: chỉ lấy số phòng ("Phòng 1", "Phòng thi 1", "1" -> 1); không có chữ số thì giữ nguyên chữ */
const roomNum=t=>{t=String(t==null?'':t).trim();if(!t)return'';const m=t.match(/\d+/);return m?nv(m[0]):t};
/* ghi file .xlsx có định dạng (đậm, căn lề, màu chữ, tự giãn cột, ẩn cột thừa) - không cần thư viện ngoài */
function xlsxBlob(rows,sheet,hdrRed){const E=new TextEncoder(),X=s=>tr(String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const col=i=>String.fromCharCode(65+i),NC=rows[0].length,wd=Array(NC).fill(0);
 /* style: 1=tiêu đề đậm giữa, 2=tiêu đề đậm đỏ giữa, 3=giữa, 4=trái, 5=đỏ giữa */
 const sd=(ri,ci)=>ri==0?(ci==hdrRed?2:1):ci==hdrRed?5:ci==1?4:3;
 const sx=rows.map((r,ri)=>`<row r="${ri+1}">`+r.map((v,ci)=>{if(v===''||v==null)return'';const ref=col(ci)+(ri+1),s=sd(ri,ci),t=typeof v=='number'?String(v):String(v);wd[ci]=Math.max(wd[ci],[...t].length*(ri==0?1.15:1));
   return typeof v=='number'?`<c r="${ref}" s="${s}"><v>${v}</v></c>`:`<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`}).join('')+'</row>').join('');
 const cols=wd.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${Math.max(6,Math.ceil(w)+3)}" customWidth="1"/>`).join('')+`<col min="${NC+1}" max="16384" width="9" hidden="1" customWidth="1"/>`;
 const F={'[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
 '_rels/.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 'xl/workbook.xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${X(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
 'xl/styles.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4"><font><sz val="11"/><color rgb="FF000000"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF000000"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFF0000"/><name val="Calibri"/></font><font><sz val="11"/><color rgb="FFFF0000"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
 'xl/worksheets/sheet1.xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetFormatPr defaultRowHeight="15"/><cols>${cols}</cols><sheetData>${sx}</sheetData></worksheet>`};
 return zipX(F)}
/* ghi file Excel "Bảng điểm" + "Thống kê" theo đúng định dạng file mẫu (viền, màu nền 3 phần, cố định ô, độ rộng cột) */
function xlsxScore(A,e,rows){
 const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',WS='application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml',
  X=t=>tr(String(t)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),
  cl=i=>{let s='',n=i+1;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s},
  len=v=>v==null?0:[...String(v)].length,
  mk=(ref,v,s)=>v===''||v==null?`<c r="${ref}" s="${s}"/>`:typeof v=='number'?`<c r="${ref}" s="${s}"><v>${v}</v></c>`:`<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`,
  rw=(r,c,ex)=>`<row r="${r}" ht="15" customHeight="1"${ex||''}>${c}</row>`,
  rd=x=>Math.round(x*100)/100;
 /* ---- sheet 1: Bảng điểm ---- */
 const ro=A[0][1]=='Phòng'?1:0,B5=5+ro,mn1=ro?[4.875,8,20.69,12.63,8.94,12.63,7.19,7.19,7.19]:[4.875,20.69,12.63,8.94,12.63,7.19,7.19,7.19],nc=A[0].length,w1=mn1.map((m,i)=>Math.max(m,rd(Math.max(...A.map(r=>len(r[i])))+1.6)));
 const sh1=A.map((r,ri)=>rw(ri+1,r.map((v,ci)=>mk(cl(ci)+(ri+1),v,ri==0?(ci==4+ro?3:2):ci==4+ro?3:ci==1+ro?6:5)).join(''))).join('');
 const cols1=w1.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" style="${i==4+ro?10:4}" customWidth="1"/>`).join('')+`<col min="${nc+1}" max="16384" width="9" style="4" hidden="1" customWidth="1"/>`;
 const S1=H+`<worksheet xmlns="${M}"><dimension ref="A1:${cl(nc-1)}${A.length}"/><sheetViews><sheetView tabSelected="1" workbookViewId="0"><pane xSplit="${B5}" ySplit="1" topLeftCell="${cl(B5)}2" activePane="bottomRight" state="frozen"/><selection pane="topRight" activeCell="${cl(B5)}1" sqref="${cl(B5)}1"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/><selection pane="bottomRight" activeCell="${cl(B5)}2" sqref="${cl(B5)}2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${cols1}</cols><sheetData>${sh1}</sheetData><pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;
 /* ---- sheet 2: Thống kê ---- */
 const L=rows.map((o,i)=>({...o,tt:i+1})).filter(o=>o.g),n1=e.n1,n2=e.n2,n3=e.n3,NC=B5+n1+4*n2+n3,wd=Array(NC).fill(1),mg=[],
  num=t=>/^[1-9]\d{0,14}$/.test(String(t))?+t:t,ds=a=>a=='D'?'Đ':a=='S'?'S':'',
  part=c=>c<B5?0:c<B5+n1?1:c<B5+n1+4*n2?2:3,
  hs=[11,12,21,22],ks=[17,18,20,23];
 const cell=(r,c,v,st)=>{wd[c]=Math.max(wd[c],len(v));return mk(cl(c)+r,v,st)};
 const hd=['TT',...(ro?['Phòng']:[]),'Họ và tên','Số báo danh','Mã đề','Câu'];for(let q=1;q<=n1;q++)hd.push(String(q));for(let q=0;q<n2;q++)for(let i=0;i<4;i++)hd.push((q+1)+'abcd'[i]);for(let q=1;q<=n3;q++)hd.push(String(q));
 let sh2=rw(1,hd.map((v,c)=>cell(1,c,v,hs[part(c)])).join(''));
 L.forEach((o,n)=>{const r=o.r,g=o.g,k=e.codes[r.made],a=2+2*n,b=a+1;let w='',kk='';
  const bad=(c,v)=>cell(a,c,v,v=='X'?24:15),ok=c=>cell(a,c,'',16);let c=B5;
  for(let q=0;q<n1;q++,c++){const t=r.p1[q];w+=g.o1[q]?ok(c):bad(c,/^[A-E]$/.test(t)?t:'X');const key=k.p1[q];kk+=cell(b,c,key&&key!='-'?key:'',ks[1])}
  for(let q=0;q<n2;q++)for(let i=0;i<4;i++,c++){const t=(r.p2[q]||'')[i];w+=(g.o2[q]||[])[i]?ok(c):bad(c,ds(t)||'X');kk+=cell(b,c,ds(k.p2[q][i]),ks[2])}
  for(let q=0;q<n3;q++,c++){const t=String(r.p3[q]||'');w+=g.o3[q]?ok(c):bad(c,t&&t!='*'&&!/\*|^-?,|^-$|,$/.test(t)?(/^\d+$/.test(t)?+t:t):'X');const key=String(k.p3[q]||'').trim();kk+=cell(b,c,key?(/^\d+$/.test(key)?+key:key):'',ks[3])}
  sh2+=rw(a,cell(a,0,o.tt,13)+(ro?cell(a,1,roomNum(r.room),13):'')+cell(a,1+ro,dn(e,r),14)+cell(a,2+ro,nv(r.sbd),13)+cell(a,3+ro,num(r.made),13)+cell(a,4+ro,'Trả lời sai',15)+w)
   +rw(b,Array.from({length:4+ro},(_,i)=>mk(cl(i)+b,'',17)).join('')+cell(b,4+ro,'Đáp án',19)+kk);
  Array.from({length:4+ro},(_,i)=>i).forEach(i=>mg.push(`<mergeCell ref="${cl(i)}${a}:${cl(i)}${b}"/>`))});
 const cols2=wd.map((w,i)=>{const li=ro&&i>1?i-1:i,x=ro&&i==1?Math.max(7,rd(w+1.5)):li==0?Math.max(4.25,rd(w*1.05+2.1)):li==1?Math.max(12.19,rd(w+.2)):li==2?Math.max(11.69,rd(w+.7)):li==3?Math.max(5.94,rd(w+.94)):li==4?9.31:w<=1?1.9:rd(1.05*w+.95);return`<col min="${i+1}" max="${i+1}" width="${x}" style="1" customWidth="1"/>`}).join('')+`<col min="${NC+1}" max="16384" width="9" style="1"/>`;
 const S2=H+`<worksheet xmlns="${M}"><dimension ref="A1:${cl(NC-1)}${1+2*L.length}"/><sheetViews><sheetView workbookViewId="0"><pane xSplit="${B5}" ySplit="1" topLeftCell="${cl(B5)}2" activePane="bottomRight" state="frozen"/><selection pane="topRight"/><selection pane="bottomLeft"/><selection pane="bottomRight" activeCell="${cl(B5)}2" sqref="${cl(B5)}2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="13.5"/><cols>${cols2}</cols><sheetData>${sh2}</sheetData>${mg.length?`<mergeCells count="${mg.length}">${mg.join('')}</mergeCells>`:''}<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;
 /* ---- kiểu (giống file mẫu) ---- */
 const fo=(b,z,c)=>`<font>${b?'<b/>':''}<sz val="${z}"/><color rgb="${c}"/><name val="Arial"/><family val="2"/></font>`,K='FF000000',
  fl=c=>`<fill><patternFill patternType="solid"><fgColor rgb="${c}"/><bgColor indexed="64"/></patternFill></fill>`,
  xf=(f,fi,b,h)=>`<xf numFmtId="0" fontId="${f}" fillId="${fi}" borderId="${b}" xfId="0" applyFont="1"${fi?' applyFill="1"':''}${b?' applyBorder="1"':''}${h?' applyAlignment="1"><alignment horizontal="'+h+'" vertical="center"/></xf>':'/>'}`;
 const XF=[[0,0,0],[3,0,0],[2,0,1,'center'],[7,0,1,'center'],[4,0,0],[4,0,1,'center'],[4,0,1,'left'],[4,0,0,'center'],[4,0,0,'left'],[7,0,0,'center'],[2,0,0],[1,0,2,'center'],[1,2,2,'center'],[3,0,3,'center'],[3,0,3,'left'],[6,0,3,'center'],[1,0,3],[3,0,4],[5,2,4,'center'],[3,3,4,'center'],[5,3,4,'center'],[1,3,2,'center'],[1,4,2,'center'],[5,4,4,'center'],[8,0,3,'center']];
 const B=['<border><left/><right/><top/><bottom/><diagonal/></border>',
  '<border><left style="thin"><color indexed="64"/></left><right style="thin"><color indexed="64"/></right><top style="thin"><color indexed="64"/></top><bottom style="thin"><color indexed="64"/></bottom><diagonal/></border>',
  '<border><left style="thin"><color indexed="64"/></left><right style="thin"><color indexed="64"/></right><top style="thin"><color indexed="64"/></top><bottom/><diagonal/></border>',
  '<border><left style="thin"><color indexed="64"/></left><right style="thin"><color indexed="64"/></right><top style="double"><color indexed="64"/></top><bottom style="hair"><color indexed="64"/></bottom><diagonal/></border>',
  '<border><left style="thin"><color indexed="64"/></left><right style="thin"><color indexed="64"/></right><top style="hair"><color indexed="64"/></top><bottom style="double"><color indexed="64"/></bottom><diagonal/></border>'];
 const ST=H+`<styleSheet xmlns="${M}"><fonts count="9">${[fo(0,11,K),fo(1,11,K),fo(1,12,K),fo(0,11,K),fo(0,12,K),fo(0,11,'FF008000'),fo(1,11,'FFFF0000'),fo(1,12,'FFFF0000'),fo(1,11,'FFFF9900')].join('')}</fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fl('FFC1E5F5')}${fl('FFF6C6AD')}${fl('FFCAEEFB')}</fills><borders count="5">${B.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${XF.length}">${XF.map(x=>xf(...x)).join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
 const F={'[Content_Types].xml':H+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${WS}"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="${WS}"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
  '_rels/.rels':H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  'xl/workbook.xml':H+`<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="${tr('Bảng điểm')}" sheetId="1" r:id="rId1"/><sheet name="${tr('Thống kê')}" sheetId="2" r:id="rId2"/></sheets></workbook>`,
  'xl/_rels/workbook.xml.rels':H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
  'xl/styles.xml':ST,'xl/worksheets/sheet1.xml':S1,'xl/worksheets/sheet2.xml':S2};
 return zipX(F)}
function zipX(F){const E=new TextEncoder();
 /* zip (không nén) */
 const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}
 const crc=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=T[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
 const parts=[],cen=[];let off=0;const u16=v=>[v&255,v>>>8&255],u32=v=>[v&255,v>>>8&255,v>>>16&255,v>>>24&255];
 for(const nm in F){const n=E.encode(nm),b=E.encode(F[nm]),c=crc(b);
  const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0),...u16(0),...u16(0),...u16(33),...u32(c),...u32(b.length),...u32(b.length),...u16(n.length),...u16(0)]);
  parts.push(lh,n,b);
  cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0),...u16(0),...u16(0),...u16(33),...u32(c),...u32(b.length),...u32(b.length),...u16(n.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),n);
  off+=lh.length+n.length+b.length}
 let cs=0;cen.forEach(u=>cs+=u.length);const cnt=Object.keys(F).length;
 const end=new Uint8Array([0x50,0x4b,5,6,...u16(0),...u16(0),...u16(cnt),...u16(cnt),...u32(cs),...u32(off),...u16(0)]);
 return new Blob([...parts,...cen,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
/* file đáp án đúng cấu trúc "Mẫu_Đáp_án.xlsx": sheet "Trống" + sheet "Đáp án" (hàng 1: Câu\Mã Đề | các mã đề; Phần I → II → III, mỗi phần đánh số lại từ 1) */
function xlsxKey(ks,cols,n1,n2,n3){const X=s=>tr(String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),
 col=i=>{let s='',n=i+1;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s},
 ts=(r,v,s)=>`<c r="${r}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`,lab=[];
 [n1,n2,n3].forEach(n=>{for(let i=1;i<=n;i++)lab.push(String(i))});
 let w=7.75;cols.forEach(v=>v.forEach(x=>{w=Math.max(w,[...x].length+3)}));
 const NC=ks.length+1,
  hd='<row r="1" s="3" customFormat="1">'+ts('A1','Câu\\Mã Đề',3)+ks.map((k,i)=>/^[1-9]\d{0,14}$/.test(k)?`<c r="${col(i+1)}1" s="3"><v>${k}</v></c>`:ts(col(i+1)+'1',k,3)).join('')+'</row>',
  body=lab.map((l,r)=>`<row r="${r+2}">`+ts('A'+(r+2),l,1)+cols.map((v,i)=>v[r]?ts(col(i+1)+(r+2),v[r],1):'').join('')+'</row>').join(''),
  H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  WS='application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml',
  F={'[Content_Types].xml':H+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${WS}"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="${WS}"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
  '_rels/.rels':H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  'xl/workbook.xml':H+`<workbook xmlns="${M}" xmlns:r="${R}"><bookViews><workbookView activeTab="1"/></bookViews><sheets><sheet name="${tr('Trống')}" sheetId="1" r:id="rId1"/><sheet name="${tr('Đáp án')}" sheetId="2" r:id="rId2"/></sheets></workbook>`,
  'xl/_rels/workbook.xml.rels':H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
  'xl/styles.xml':H+`<styleSheet xmlns="${M}"><fonts count="3"><font><sz val="11"/><color rgb="FF000000"/><name val="Arial"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FFFF0000"/><name val="Arial"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FF000000"/><name val="Arial"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFFF00"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  'xl/worksheets/sheet1.xml':H+`<worksheet xmlns="${M}"><dimension ref="A1"/><sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="13.5"/><sheetData><row r="1">${ts('A1','(Bỏ trống)',2)}</row></sheetData></worksheet>`,
  'xl/worksheets/sheet2.xml':H+`<worksheet xmlns="${M}"><dimension ref="A1:${col(NC-1)}${lab.length+1}"/><sheetViews><sheetView tabSelected="1" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="13.5"/><cols><col min="1" max="1" width="10" style="1" customWidth="1"/><col min="2" max="${NC}" width="${w}" style="1" customWidth="1"/><col min="${NC+1}" max="16384" width="9" style="1"/></cols><sheetData>${hd}${body}</sheetData></worksheet>`};
 return zipX(F)}
/* chia sẻ đáp án: xuất tất cả mã đề của bài đang chọn ra .xlsx đúng cấu trúc file mẫu */
async function shareKeyXls(){const e=ex(),ks=Object.keys(e.codes);if(!ks.length)return alert('Chưa có mã đề nào để chia sẻ.');
 const gap=[],cols=ks.map(c=>{const k=fixK(e.codes[c]),v=[],g=[];
  for(let q=0;q<e.n1;q++){const a=k.p1[q];if(/^[ABCDE]$/.test(a))v.push(a);else{v.push('');g.push('I.'+(q+1))}}
  for(let q=0;q<e.n2;q++){const a=k.p2[q];if(/^[DS]{4}$/.test(a))v.push(a.replace(/D/g,'Đ'));else{v.push('');g.push('II.'+(q+1))}}
  for(let q=0;q<e.n3;q++){const a=String(k.p3[q]||'').trim();if(a)v.push(a);else{v.push('');g.push('III.'+(q+1))}}
  if(g.length)gap.push(c+': câu '+g.slice(0,8).join(', ')+(g.length>8?'…':''));return v});
 if(gap.length&&!(await appConfirm('Một số câu chưa có đáp án đầy đủ:\n'+gap.join('\n')+'\n\nCác ô này sẽ để trống, khi nhập lại ở thiết bị khác các câu phía sau sẽ bị dồn lên. Vẫn xuất file?')))return;
 {const raw=xlsxKey(ks,cols,e.n1,e.n2,e.n3);let out=raw;try{out=await gocWrapXlsx(e,raw)}catch(x){}await saveFile('Dap_an_'+String(e.name||'bai').replace(/[\\\/:*?"<>|]/g,'_')+'.xlsx',out)}}
const FN=t=>String(t==null||t===''?'bai':t).replace(/[\\\/:*?"<>|]/g,'_').trim();
function OUTF(n,b){n=tr(n);return(SHM?sendBlob:saveFile)(n,b)}
async function expXls(){const e=ex();if(e&&e.subj&&typeof isPC=='function'&&isPC()&&window._expMultiXls)return window._expMultiXls();const rows=srt(e,{k:'sbd',d:1});if(!rows.length)return alert('Chưa có bài nào.');
 const HR=rows.some(({r})=>String(r.room||'').trim()),A=[['TT',...(HR?['Phòng']:[]),'Họ và tên','Số báo danh','Mã đề','Tổng điểm','P1','P2','P3'],...rows.map(({r,g},i)=>[i+1,...(HR?[roomNum(r.room)]:[]),dn(e,r),nv(r.sbd),r.made,g?g.t:'',g?g.s1:'',g?g.s2:'',g?g.s3:''])];
 await OUTF('Tổng hợp điểm - '+FN(e.name)+'.xlsx',xlsxScore(A,e,rows))}

/* Excel tổng hợp điểm theo lớp: Arial 12, viền mỏng, tiêu đề đỏ đậm xuống dòng, cố định 3 cột đầu + hàng 1 (đúng cấu trúc file mẫu) */
function xlsxClass(A){const X=t=>tr(String(t)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),
 cl=i=>{let s='',n=i+1;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s},NC=A[0].length,
 ln=v=>Math.max(...String(v==null?'':v).split('\n').map(t=>[...t].length));
 const st=(ri,ci)=>ri==0?1:ci==0||ci==2?2:ci==1?3:4;
 const sd=A.map((r,ri)=>`<row r="${ri+1}"${ri==0?' ht="31.9" customHeight="1"':''}>`+r.map((v,ci)=>{const ref=cl(ci)+(ri+1),s1=st(ri,ci);return v===''||v==null?`<c r="${ref}" s="${s1}"/>`:typeof v=='number'?`<c r="${ref}" s="${s1}"><v>${v}</v></c>`:`<c r="${ref}" s="${s1}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`}).join('')+'</row>').join('');
 const w=[4.61,Math.max(17.5,Math.min(40,Math.max(...A.slice(1).map(r=>ln(r[1])))+3)),10.83,...A[0].slice(3).map(h=>Math.max(8.66,ln(String(h).split('\n').slice(1).join(' '))+2))];
 const cols=w.map((x,i)=>`<col min="${i+1}" max="${i+1}" width="${x}" style="${i==1?3:2}" customWidth="1"/>`).join('')+`<col min="${NC+1}" max="16384" width="8.89" style="2"/>`;
 const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',BD='<border><left style="thin"><color indexed="64"/></left><right style="thin"><color indexed="64"/></right><top style="thin"><color indexed="64"/></top><bottom style="thin"><color indexed="64"/></bottom><diagonal/></border>';
 const F={'[Content_Types].xml':H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
 '_rels/.rels':H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
 'xl/workbook.xml':H+`<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="${tr('Tổng hợp điểm')}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':H+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
 'xl/styles.xml':H+`<styleSheet xmlns="${M}"><fonts count="3"><font><sz val="12"/><color rgb="FF000000"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFF0000"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FF000000"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${BD}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
 'xl/worksheets/sheet1.xml':H+`<worksheet xmlns="${M}"><dimension ref="A1:${cl(NC-1)}${A.length}"/><sheetViews><sheetView tabSelected="1" workbookViewId="0"><pane xSplit="3" ySplit="1" topLeftCell="D2" activePane="bottomRight" state="frozen"/><selection pane="topRight" activeCell="D1" sqref="D1"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/><selection pane="bottomRight" activeCell="D2" sqref="D2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${cols}</cols><sheetData>${sd}</sheetData><pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`};
 return zipX(F)}
$('#xp').onclick=expPdf;$('#xe').onclick=expXls;

/* chuyển bài bằng vuốt */
const nav=d=>{const i=ORD.indexOf(DET)+d;if(i>=0&&i<ORD.length){DET=ORD[i];R.vDet();scrollTo(0,0)}};
$('#pv').onclick=()=>nav(-1);$('#nx').onclick=()=>nav(1);
let tx=0,ty=0;const dv=$('#vDet');dv.addEventListener('touchstart',t=>{tx=t.touches[0].clientX;ty=t.touches[0].clientY},{passive:true});
dv.addEventListener('touchend',t=>{const dx=t.changedTouches[0].clientX-tx,dy=t.changedTouches[0].clientY-ty;if(Math.abs(dx)>80&&Math.abs(dy)<60&&!/INPUT|SELECT/.test(t.target.tagName))nav(dx<0?1:-1)},{passive:true});

/* nhập nhanh đáp án */
const D2=s=>{let x=String(s).trim().toUpperCase();if(/^[TF]{4}$/.test(x))x=x.replace(/T/g,'D').replace(/F/g,'S');return x.replace(/[ĐÐ]/g,'D')};
function addKey(e,code,p1,p2,p3){if(e&&e.ro)return code;if(gocLocked(e,code)){GOC_SKIP.push(code);return code}const k=e.codes[code]=fixK({});
 p1.slice(0,MX1).forEach((c,i)=>k.p1=sc(k.p1,i,c));p2.slice(0,MX2).forEach((t,i)=>k.p2[i]=t);p3.slice(0,MX3).forEach((t,i)=>k.p3[i]=t);return code}
$('#fx').onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;if(LOCK())return;GOC_SKIP=[];const e=ex();
 try{if(!window.XLSX)await loadJs(XL);const wb=XLSX.read(await f.arrayBuffer(),{type:'array'}),got=[];
  for(const nm of wb.SheetNames){const rows=XLSX.utils.sheet_to_json(wb.Sheets[nm],{header:1,raw:false,defval:''});if(!rows.length)continue;
   rows[0].forEach((h,i)=>{h=String(h).trim();if(i<1||!/^\d+$/.test(h))return;const p1=[],p2=[],p3=[];
    rows.slice(1).forEach(r=>{const raw=String(r[i]).trim(),c=D2(raw);if(!c)return;if(/^[ABCDE]$/.test(c))p1.push(c);else if(/^[DS]{4}$/.test(c))p2.push(c);else p3.push(raw.replace(/\./g,','))});
    got.push([h,p1,p2,p3])})}
  if(!got.length)return alert('Không tìm thấy mã đề (hàng 1, từ cột B) trong file.');
  const kerr=keyErr(e,got);if(kerr.length)return alert('Tải đáp án lỗi – chưa nhập đáp án nào:\n\n'+kerr.slice(0,12).join('\n')+(kerr.length>12?'\n…':'')+'\n\nHãy tải file mẫu ở mục "Mẫu file Excel", điền đúng số câu / số ý rồi nhập lại.');
  got.forEach((q,i)=>got[i]=addKey(e,...q));
  let mmsg='';const mn=wb.SheetNames.find(n=>gocNameKey(n)==='degoc');if(mn)mmsg=(await gocApplyMap(mapParse(XLSX.utils.sheet_to_csv(wb.Sheets[mn]),f.name)))||'';
  const gch=(gocHas(e)&&!mn)?gocSync(e):[];save();KC=got[0];R.vKey();alert('Đã nhập đáp án cho mã đề: '+got.join(', ')+(GOC_SKIP.length?'\nMã đề '+GOC_SKIP.join(', ')+' được giữ theo Đề gốc, bỏ qua đáp án trong file.':'')+(gch.length?'\nĐã tính lại theo Đề gốc '+gch.length+' đáp án.':'')+(mmsg?'\n'+mmsg:''));GOC_SKIP=[]}catch(x){alert('Không đọc được file Excel (kiểm tra mạng nếu là lần đầu nhập).')}};
$('#dka').onclick=async()=>{if(LOCK())return;const e=ex();if(gocOn(e)){if(!(await appConfirm('Xoá hết mã đề VÀ ánh xạ (đề gốc) của bài này? Không khôi phục được.')))return;delete e.map;delete e.orig;delete e.mapOff;e.codes={};KC=null;save();hdrSync('vKey');R.vKey();return}if(!Object.keys(e.codes).length)return alert('Chưa có mã đề nào.');if(await appConfirm('Bạn có chắc chắn muốn xoá hết các mã đề?')){e.codes={};KC=null;save();R.vKey()}};
