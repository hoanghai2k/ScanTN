/* Biến var ở cấp cao nhất: khai báo trước (tương đương hoisting khi còn là 1 file) */
var SEEDM,FIXP,PLK,STM,QF,MPS,ROSNAP,LIC,LICN,LICMID,LICREADY;
/* Các hàm khai báo ở file sau nhưng được gọi sớm ở file trước: đưa lên nạp trước (tương đương hoisting khi còn là 1 file) */
function decode(V,t,Q){Q=Q||NDP();const f=v=>v<t,gp=vs=>pickG(vs,t,Q);
 return{p1:V.v1.map(r=>{const k=gp(r).map((x,i)=>x?i:-1).filter(i=>i>=0);return k.length==1?'ABCD'[k[0]]:k.length?'*':'-'}).join(''),
 p2:V.v2.map(q=>q.map(r=>{const g=gp(r),a=g[0],b=g[1];return a&&b?'*':a?'D':b?'S':'-'}).join('')),
 p3:V.v3.map(o=>{let bad=0;const mi=f(o.mi),cm=[f(o.cm[0]),f(o.cm[1])],out=[];if(cm[0]&&cm[1])bad=1;
   for(let c=0;c<4;c++){const k=gp(o.dg[c]).map((x,d)=>x?d:-1).filter(d=>d>=0);if(k.length>1)bad=1;let ch=k.length==1?String(k[0]):'';
    const ex=c==0&&mi?'-':c==1&&cm[0]?',':c==2&&cm[1]?',':'';if(ex){if(ch)bad=1;else ch=ex}out.push(ch)}
   while(out.length&&!out[out.length-1])out.pop();if(out.some(x=>!x))bad=1;
   return bad?'*':out.join('')})}}
function NDP(){const d=(S&&S.nd)||{},cl=(x,lo,hi,df)=>{x=+x;return isFinite(x)&&x>0?Math.min(hi,Math.max(lo,x)):df};const b=cl(d.b,.10,.30,ND0.b);return{a:cl(d.a,.05,.30,ND0.a),b,c:cl(d.c,.40,.70,ND0.c),t:Math.round((.90-b)*1000)/1000}}
function proc(c,pre){
 const{w,h,pix,V,mk:m0,alt}=pre||prep(c);if(!m0)return null;if((S.cs||'vhi')=='vhi'&&!cornSane(m0))return null;
 const dd=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let mk=m0,full;
 /* Loại phiếu do kiểu phiếu của bài quyết định (không đoán từ ô đen giữa phiếu, vì mỗi mẫu phiếu bố trí ô đen khác nhau):
    FORCE='full': bài đầy đủ → luôn định vị theo 4 góc ngoài cùng và đọc Số báo danh, mã đề.
    FORCE='cut' : bài cắt phách → luôn định vị theo 4 góc của phần cắt, không đọc đầu phiếu.
    Nhóm mặc định (không đặt loại): tự đoán theo tỉ lệ cao/rộng như trước. */
 if(FORCE=='full')full=true;else if(FORCE=='cut')full=false;else full=dd(m0[2],m0[0])/dd(m0[1],m0[0])>RT;
 if(!full&&!FORCE){/* 2 ô vuông phía trên phiếu đầy đủ có thể in mờ: tìm lại với ngưỡng sáng hơn, đúng vị trí dự kiến */
  const H0=homog(MK,m0),q=(x,y)=>{const d=H0[6]*x+H0[7]*y+1;return[(H0[0]*x+H0[1]*y+H0[2])/d,(H0[3]*x+H0[4]*y+H0[5])/d]},
   pa=q(MKF[0][0],MKF[0][1]),pb=q(MKF[1][0],MKF[1][1]),ca=alt(),rr=dd(m0[1],m0[0])*.05,
   near=p=>ca.filter(z=>dd(z,p)<rr).sort((a,b)=>dd(a,p)-dd(b,p))[0],a=near(pa),b=near(pb);
  if(a&&b){mk=[a,b,m0[2],m0[3]];full=true}}
 const Tm=full?MKF:MK,Hm=refineH(homog(Tm,mk),Tm,mk,TK&&markers(V,w,h,Math.min(CORNP().tm,CORNP().fm*180),1,SMK)),off=full?OFF:0,H=980+off,h0=Hm[0],h1=Hm[1],h2=Hm[2],h3=Hm[3],h4=Hm[4],h5=Hm[5],h6=Hm[6],h7=Hm[7];
 const base=document.createElement('canvas');base.width=1010;base.height=H;
 const bx=base.getContext('2d'),id=bx.createImageData(1010,H),data=id.data,BG=new Uint8Array(1010*H);
 const ww1=w-1,hh1=h-1;
 for(let y=0;y<H;y++){const yy=y-off,rowU=h1*yy+h2,rowV=h4*yy+h5,rowD=h7*yy+1,rBi=y*1010,rO=rBi*4;
  for(let x=0;x<1010;x++){const o=rO+x*4,bi=rBi+x;
   if(x>=7){const d=h6*x+rowD,sx=(h0*x+rowU)/d,sy=(h3*x+rowV)/d;
    if(sx>=0&&sy>=0&&sx<ww1&&sy<hh1){const x0=sx|0,y0=sy|0,fx=sx-x0,fy=sy-y0,fx1=1-fx,fy1=1-fy,w00=fx1*fy1,w10=fx*fy1,w01=fx1*fy,w11=fx*fy;
     const i00=(y0*w+x0)*4,i10=i00+4,i01=i00+w*4,i11=i01+4;
     const r=pix[i00]*w00+pix[i10]*w10+pix[i01]*w01+pix[i11]*w11;
     const g=pix[i00+1]*w00+pix[i10+1]*w10+pix[i01+1]*w01+pix[i11+1]*w11;
     const b=pix[i00+2]*w00+pix[i10+2]*w10+pix[i01+2]*w01+pix[i11+2]*w11;
     data[o]=r;data[o+1]=g;data[o+2]=b;data[o+3]=255;BG[bi]=(.299*r+.587*g+.114*b)|0;continue}}
   data[o]=255;data[o+1]=255;data[o+2]=255;data[o+3]=255;BG[bi]=255}}
 bx.putImageData(id,0,0);
 /* Căn lại từng khối ô tròn: sau khi nắn phiếu theo 4 góc, dò xem ô tròn IN SẴN (chỉ xét viền tròn, không phụ thuộc ô đã tô hay chưa) nằm lệch bao nhiêu so với mẫu, rồi dịch cả khối cho trúng */
 const rs=(x,y,R0)=>{x=Math.round(x);y=Math.round(y);let r=0,o=0;
  for(let a=0;a<16;a++){const co=COS16[a],si=SIN16[a];let mn=255,mx=0;
   for(let k=-1;k<=1;k++){const R=R0+k,u=Math.round(x+R*co),v=Math.round(y+R*si),g=u>=0&&v>=0&&u<1010&&v<H?BG[v*1010+u]:255;if(g<mn)mn=g}
   for(let k=4;k<=6;k++){const R=R0+k,u=Math.round(x+R*co),v=Math.round(y+R*si),g=u>=0&&v>=0&&u<1010&&v<H?BG[v*1010+u]:255;if(g>mx)mx=g}
   r+=mn;o+=mx}return(o-r)/16};
 const bestSh=(pts,rg,Rs)=>{if(!pts.length)return[0,0];
  const step=pts.length>48?Math.ceil(pts.length/48):1,sub=[];for(let i=0;i<pts.length;i+=step)sub.push(pts[i]);
  const sc=(dx,dy,R)=>{let t=0;for(let i=0;i<sub.length;i++){const p=sub[i];t+=rs(p[0]+dx,p[1]+dy+off,R)}return t/sub.length};
  const R0=Rs[0],s0=sc(0,0,R0),L=[];let bs=s0;
  if(rg<=4){for(let dy=-rg;dy<=rg;dy++)for(let dx=-rg;dx<=rg;dx++){const t=(dx||dy)?sc(dx,dy,R0):s0;L.push([t,dx,dy]);if(t>bs)bs=t}}
  else{let bx0=0,by0=0,bm=s0;
   for(let dy=-rg+1;dy<=rg-1;dy+=2)for(let dx=-rg+1;dx<=rg-1;dx+=2){const t=(dx||dy)?sc(dx,dy,R0):s0;L.push([t,dx,dy]);if(t>bm){bm=t;bx0=dx;by0=dy}if(t>bs)bs=t}
   for(let dy=Math.max(-rg,by0-1);dy<=Math.min(rg,by0+1);dy++)for(let dx=Math.max(-rg,bx0-1);dx<=Math.min(rg,bx0+1);dx++){if(dx===bx0&&dy===by0)continue;const t=sc(dx,dy,R0);L.push([t,dx,dy]);if(t>bs)bs=t}}
  if(!(bs>s0*1.08+2))return[0,0];/* gần như hoà điểm thì chọn độ dịch nhỏ nhất, tránh nhảy sang ô tròn bên cạnh */
  let b=null;for(const z of L)if(z[0]>=bs*.95&&(!b||Math.abs(z[1])+Math.abs(z[2])<Math.abs(b[1])+Math.abs(b[2])||(Math.abs(z[1])+Math.abs(z[2])==Math.abs(b[1])+Math.abs(b[2])&&z[0]>b[0])))b=z;
  return[b[1],b[2]]};
 const g1=[],g2=[],g3=[],gs=[],gm=[];
 for(let q=0;q<NQ1;q++)for(let c=0;c<4;c++)g1.push(P1(q,c));
 for(let q=0;q<NQ2;q++)for(let r=0;r<4;r++)for(let s=0;s<2;s++)g2.push(P2(q,r,s));
 for(let q=0;q<NQ3;q++)for(let c=0;c<4;c++)for(let d=0;d<10;d++)g3.push(P3d(q,c,d));
 if(full){for(let c=0;c<NHS;c++)for(let d=0;d<10;d++)gs.push(HS(c,d));for(let c=0;c<NHM;c++)for(let d=0;d<10;d++)gm.push(HM(c,d))}
 const RB=[9],O1=bestSh(g1,4,RB),O2=bestSh(g2,4,RB),O3=bestSh(g3,4,RB),OS=bestSh(gs,9,RB),OM=bestSh(gm,9,RB);
 const sf=o=>p=>[p[0]+o[0],p[1]+o[1]],S1=sf(O1),S2=sf(O2),S3=sf(O3),SH=sf(OS),SM=sf(OM);
 const raw=p=>{const px=Math.round(p[0]),py=Math.round(p[1]+off);let s=0,n=0;
  for(let dy=-5;dy<=5;dy+=2){const vi=py+dy;if(vi<0||vi>=H)continue;const ro=vi*1010;
   for(let dx=-5;dx<=5;dx+=2){if(dx*dx+dy*dy>SR2)continue;const ui=px+dx;if(ui>=0&&ui<1010){s+=BG[ro+ui];n++}}}
  return n?s/n:255};
 /* Chuẩn hoá theo nền giấy trắng cục bộ (phân vị 80% vành tròn xung quanh ô) -> chống bóng đổ và ánh sáng lệch */
 const m=p=>{const px=Math.round(p[0]),py=Math.round(p[1]+off),vIn=raw(p),bg=[];
  for(let dy=-13;dy<=13;dy+=2){const vi=py+dy;if(vi<0||vi>=H)continue;const ro=vi*1010;
   for(let dx=-13;dx<=13;dx+=2){const d2=dx*dx+dy*dy;if(d2<64||d2>182)continue;const ui=px+dx;if(ui>=0&&ui<1010)bg.push(BG[ro+ui])}}
  let vBg=255;if(bg.length){bg.sort((a,b)=>a-b);vBg=bg[Math.min(bg.length-1,(bg.length*.80)|0)]}
  return Math.max(0,Math.min(1.05,vIn/Math.max(55,vBg)))};
 const v1=[],v2=[],v3=[];
 for(let q=0;q<NQ1;q++)v1.push([0,1,2,3].map(c=>m(S1(P1(q,c)))));
 for(let q=0;q<NQ2;q++)v2.push([0,1,2,3].map(r=>[m(S2(P2(q,r,0))),m(S2(P2(q,r,1)))]));
 for(let q=0;q<NQ3;q++)v3.push({mi:m(S3(P3m(q))),cm:[m(S3(P3c(q,0))),m(S3(P3c(q,1)))],dg:[0,1,2,3].map(c=>[...Array(10).keys()].map(d=>m(S3(P3d(q,c,d)))))});
 const hd=full?{s:[...Array(NHS).keys()].map(c=>[...Array(10).keys()].map(d=>m(SH(HS(c,d))))),m:[...Array(NHM).keys()].map(c=>[...Array(10).keys()].map(d=>m(SM(HM(c,d)))))}:null;
/* độ khớp mẫu phiếu: ô tròn in sẵn có viền tối, tâm sáng. Lệch mẫu thì độ tương phản này thấp */
 const rcn=p=>{const px=Math.round(p[0]),py=Math.round(p[1]+off);let r=0;
  for(let a=0;a<8;a++){const co=COS8[a],si=SIN8[a];let mn=255;
   for(let k=8;k<=11;k++){const ui=Math.round(px+k*co),vi=Math.round(py+k*si);if(ui>=0&&ui<1010&&vi>=0&&vi<H){const g=BG[vi*1010+ui];if(g<mn)mn=g}}
   r+=mn}return raw(p)-r/8},cs=[];
 for(let q=0;q<NQ1;q++)for(let c=0;c<4;c++)cs.push(rcn(S1(P1(q,c))));
 for(let q=0;q<NQ3;q++)for(let c=0;c<4;c++)for(let d=0;d<10;d++)cs.push(rcn(S3(P3d(q,c,d))));
 cs.sort((x,y)=>x-y);const fit=cs.length?cs[(cs.length*.7)|0]:0;
 return{full,base,fit,ofs:[O1,O2,O3,OS,OM],vals:{v1,v2,v3,hd}}}
/* Căn chỉnh bằng tất cả ô đen: 4 góc + các vạch cạnh/đáy, khớp phối cảnh theo bình phương tối thiểu */
function fitH(A,B){const M=[...Array(8)].map(()=>Array(9).fill(0));
 A.forEach(([x,y],i)=>{const[u,v]=B[i],X=x/1000,Y=y/1000,U=u/1000,V=v/1000;
  for(const r of[[X,Y,1,0,0,0,-U*X,-U*Y,U],[0,0,0,X,Y,1,-V*X,-V*Y,V]])for(let j=0;j<8;j++)for(let k=0;k<9;k++)M[j][k]+=r[j]*r[k]});
 for(let i=0;i<8;i++){let p=i;for(let r=i+1;r<8;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];
  for(let r=0;r<8;r++){if(r==i)continue;const f=M[r][i]/M[i][i];for(let k=i;k<9;k++)M[r][k]-=f*M[i][k]}}
 const s=M.map((r,i)=>r[8]/r[i]);return[s[0],s[1],s[2]*1000,s[3],s[4],s[5]*1000,s[6]/1000,s[7]/1000]}
const mapH=(H,[x,y])=>{const d=H[6]*x+H[7]*y+1;return[(H[0]*x+H[1]*y+H[2])/d,(H[3]*x+H[4]*y+H[5])/d]};
function refineH(H,T,mk,c){if(!TK||!c)return H;const tol=Math.hypot(mk[1][0]-mk[0][0],mk[1][1]-mk[0][1])*.014,A=[],B=[];
 for(const t of TK){const p=mapH(H,t);let b=null,bd=tol;for(const z of c){const d=Math.hypot(z[0]-p[0],z[1]-p[1]);if(d<bd){bd=d;b=z}}if(b){A.push(t);B.push(b)}}
 if(A.length<6)return H;
 const run=(a,b)=>fitH([...T,...a],[...mk,...b]);let R=run(A,B);
 const ok=A.map((t,i)=>{const p=mapH(R,t);return Math.hypot(p[0]-B[i][0],p[1]-B[i][1])<tol*.5});
 return run(A.filter((_,i)=>ok[i]),B.filter((_,i)=>ok[i]))}
function setLayout(l){TK=l&&l.tk||null;ASP=l&&l.asp||1;if(!l){({MK,OFF,MKF,HS,HM,P1,P2,P3m,P3c,P3d}=DEFL);RT=1.2;SR2=30;NQ1=40;NQ2=8;NQ3=6;NHS=8;NHM=4;FORCE='';return}
 NQ1=l.p1.length;NQ2=l.p2.length;NQ3=l.p3m.length;NHS=l.hs?l.hs.length:8;NHM=l.hm?l.hm.length:4;FORCE=l.force||'';MK=l.MK;MKF=l.MKF;OFF=l.OFF;RT=l.RT;SR2=l.sr2||30;P1=(q,c)=>l.p1[q][c];P2=(q,r,s)=>l.p2[q][r][s];P3m=q=>l.p3m[q];P3c=(q,j)=>l.p3c[q][j];P3d=(q,c,d)=>l.p3d[q][c][d];
 HS=l.hs?(c,d)=>l.hs[c][d]:()=>[-9999,-9999];HM=l.hm?(c,d)=>l.hm[c][d]:()=>[-9999,-9999]}
function pclsBack(){const p=PCLS;PCLS=null;const e=S.exams.find(x=>x.id==p.eid);if(!e)return go('vHome');S.cur=e.id;DET=p.rid;go('vDet')}
function linkPcls(c){const p=PCLS,e=S.exams.find(x=>x.id==p.eid),r=e&&e.res.find(x=>x.id==p.rid);if(!e)return;e.cls=c.id;
 if(p.name||p.sbd)c.students.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:p.name,sbd:p.sbd});
 sortStu(c);if(r)r.name=p.sbd?'':p.name;save();alert('Đã gắn bài kiểm tra vào lớp "'+c.name+'". Bấm Quay lại để về bài.')}
function bmRender(){const e=ex();if(!e)return;const on=!!(S.sb&&S.sb.on),rOn=rmOn()&&!on,ks=bmCodes(e);
 document.querySelectorAll('input[name=sb]').forEach(i=>i.checked=i.value==(on?'code':rOn?'room':'all'));$('#bmx').hidden=!on;$('#rmx').hidden=!rOn;if(rOn)rmRender(e);if(!on)return;
 if(!ks.includes(S.sb.code))S.sb.code=ks[0]||'';
 $('#bmch').innerHTML=ks.length?ks.map(k=>`<span class="chip${k==S.sb.code?' on':''}" data-k="${esc(k)}">Mã đề ${esc(k)} · ${bmCnt(e,k)} bài</span>`).join(''):'<p class="mu er">Bài này chưa có mã đề nào. Hãy thêm đáp án ở mục Đáp án trước.</p>';
 const nm=e.res.filter(r=>!r.made).length;$('#bmst').textContent='Tổng đã quét: '+e.res.length+' bài'+(nm?' · chưa có mã đề: '+nm:'');$('#bmnx').hidden=ks.length<2}
function capDone(){if(!CAPV)return;const a=CAPV.a,pre=CAPV.pre,rid=CAPV.r&&CAPV.r.id,imgD=CAPV.imgDone;clearTimeout(CAPV.t);CAPV=null;
 if(pre&&rid){if(imgD)imgD.then(()=>idbDel(rid));else idbDel(rid)}
 $('#capS').hidden=true;a.hold=false;a.busy=0;
 if(view!='vMenu')go('vMenu');
 $('#camov').hidden=!(AUTO&&AUTO===a)}
function autoStop(){if(!AUTO)return;const a=AUTO;clearInterval(a.t);AUTO=null;if(!a.sec){ALHOLD=false;closeCam();return}ALHOLD=true;AUTOUI();closeCam();toast('Đã dừng chụp tự động ('+a.n+' ảnh). Đang xử lý nốt các ảnh còn lại...');
 a.q.then(()=>{const e=ex(),ok=a.okn||0;if(view=='vMenu')R.vMenu();flushAlerts();toast(`Chụp tự động xong: đã chụp ${a.n} ảnh, đã lưu ${a.n} ảnh, sẽ chấm khi mở mục Xem lại.`)})}
async function gradeCam(){const e=ex();if(!e)return;if(isRO(e)){roMsg();return}if(LOCK())return;await LICREADY;if(licRemain()<=0){licBlock();return}
 try{useLay(e)}catch(x){}audioInit();CAMCB=null;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){CAMCB=camGrade;$('#fc').click();return}
 try{CAMS=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1440}}})}catch(x){CAMCB=camGrade;$('#fc').click();return}
 $('#camv').srcObject=CAMS;camFocus(0);camWakeLock();camToolsInit();$('#camov').hidden=false;$('#camst').hidden=false;
 camSbRender();$('#camtop').hidden=false;AUTOUI();setTimeout(camGuide,150);setTimeout(camGuide,700);camIntro();autoBegin()}
function camGuide(){const st=$('#camstage'),v=$('#camv'),b=$('#camb');if(!st||!b||!v.videoWidth)return;
 const W=st.clientWidth,H=st.clientHeight,va=v.videoWidth/v.videoHeight;let cw=W,ch=W/va;if(ch>H){ch=H;cw=H*va}
 const ox=(W-cw)/2,oy=(H-ch)/2,L=window.LASTM;let x0,y0,x1,y1;
 if(L){const xs=L.pts.map(p=>p[0]/L.W),ys=L.pts.map(p=>p[1]/L.H);
  x0=ox+Math.min(...xs)*cw-6;x1=ox+Math.max(...xs)*cw+6;y0=oy+Math.min(...ys)*ch-6;y1=oy+Math.max(...ys)*ch+6}
 else{x0=ox+cw*.03;x1=ox+cw*.97;y0=oy+ch*.03;y1=oy+ch*.97}
 b.style.left=x0+'px';b.style.top=y0+'px';b.style.width=(x1-x0)+'px';b.style.height=(y1-y0)+'px';
 b.className=L&&window.LASTOK?'on ok':'on'}
/* vẽ các ô Phần III của câu q. all: một màu cho cả câu (đúng / chưa có đáp án); null: câu sai, so từng cột với đáp án */
function p3Marks(q,ans,key,all,showKey,mark,OK,BAD){
 const at=(c,ch)=>ch=='-'?(c==0?P3m(q):null):ch==','?(c==1||c==2?P3c(q,c-1):null):/\d/.test(ch)?P3d(q,c,+ch):null;
 const t=ans&&ans!='*'?String(ans):'',K=nz(key);
 for(let c=0;c<4;c++){const a=t[c]||'',b=K[c]||'',p=a&&at(c,a);
  if(p)mark(p,all||(a==b?OK:BAD));
  if(showKey&&b&&a!=b){const pk=at(c,b);if(pk)mark(pk,null,1)}}}
function paint(cv,DI,e,r,g,wn){layFor(e,r);const fl=r.full,H=fl?980+OFF:980;cv.width=1010;cv.height=H;const x=cv.getContext('2d');
 if(!DI){x.fillStyle='#888';x.fillRect(0,0,1010,H);return}
 x.drawImage(DI,0,0);if(fl)x.translate(0,OFF);x.lineWidth=3;const k=e.codes[r.made];
 if(fl){x.strokeStyle='#1976d2';/* khoanh theo SBD, mã đề hiện tại (máy đọc hoặc nhập tay) */
  [[r.sbd,r.hs,NHS,HS],[r.made,r.hm,NHM,HM]].forEach(([val,auto,n,F])=>{val=String(val||'').trim();if(!/^\d+$/.test(val))return;
   const t=auto&&String(auto).replace(/\D/g,'')===val?String(auto):val.padStart(n,' ').slice(-n);
   [...t].forEach((ch,c)=>{if(/\d/.test(ch)){const p=F(c,+ch);x.beginPath();x.arc(p[0],p[1],9,0,7);x.stroke()}})})}
 x.fillStyle='rgba(255,196,0,.4)';wn.forEach(w=>{if(w.k==1){if(w.q>=e.n1)return;const p=P1(w.q,0);x.fillRect(p[0]-38,p[1]-12,P1(w.q,3)[0]-p[0]+76,24)}else if(w.k==2){if(w.q>=e.n2)return;w.i.forEach(i=>{const a=P2(w.q,i,0),b=P2(w.q,i,1);x.fillRect(a[0]-14,a[1]-12,b[0]-a[0]+28,24)})}else if(w.k==3){if(w.q>=e.n3)return;const p=P3m(w.q);x.fillRect(p[0]-23,p[1]-41,125,26)}});
 const OK='#1b8a4b',BAD='#d32f2f',OR='#f59e0b',BL='#1976d2',ring=(p,c,d)=>{x.strokeStyle=c;x.setLineDash(d?[4,3]:[]);x.beginPath();x.arc(p[0],p[1],10,0,7);x.stroke()};
 for(let q=0;q<e.n1;q++){const a=r.p1[q],kk=k&&k.p1[q];
  if('ABCD'.includes(a)&&a!='-')ring(P1(q,a.charCodeAt(0)-65),!k||(kk=='-'&&kf(k,1,q)=='0')?OR:g.o1[q]?OK:BAD);
  if(kk&&kk!='-'&&a!=kk&&kf(k,1,q)=='0')ring(P1(q,kk.charCodeAt(0)-65),BL,1)}
 for(let q=0;q<e.n2;q++)for(let i=0;i<4;i++){const a=r.p2[q][i],kk=k&&k.p2[q][i];
  if(a=='D'||a=='S')ring(P2(q,i,a=='D'?0:1),!k||(kk=='-'&&kf(k,2,q,i)=='0')?OR:g.o2[q][i]?OK:BAD);
  if(kk&&kk!='-'&&a!=kk&&kf(k,2,q,i)=='0')ring(P2(q,i,kk=='D'?0:1),BL,1)}
 /* Phần III: câu sai thì xét từng cột - trùng đáp án: xanh lá, sai: đỏ, ô đúng chưa tô: xanh lam nét đứt */
 for(let q=0;q<e.n3;q++)p3Marks(q,r.p3[q],k&&k.p3[q],!g?OR:g.o3[q]?OK:null,!!k&&!!g&&!g.o3[q]&&kf(k,3,q)=='0',(p,c,d)=>ring(p,c||BL,d),OK,BAD);
 if(g){x.setLineDash([]);x.strokeStyle='#e00000';x.lineWidth=4;const ln=(a,b,c,d)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
  for(let q=0;q<e.n1&&q<g.o1.length;q++)if(!g.o1[q]){const p=P1(q,0);ln(p[0]-42,p[1],p[0]-8,p[1])}
  for(let q=0;q<e.n2&&q<g.o2.length;q++)for(let i=0;i<4;i++)if(!g.o2[q][i]){const p=P2(q,i,0);ln(p[0]-26,p[1],p[0]-12,p[1])}
  for(let q=0;q<e.n3&&q<g.o3.length;q++)if(!g.o3[q]){const p=P3m(q);ln(p[0]-25,p[1]-27,p[0]+33,p[1]-27)}}
 x.setLineDash([])}
function upd(){const e=ex(),r=rr(),g=grade(e,r);save();const wn=warns(e,r);$('#dw').innerHTML=wlg(wn);
 $('#dsc').textContent=g?fmt(g.t)+' điểm':'Chưa có đáp án';
 $('#ddt').innerHTML=g?dline(e,g):'Mã đề này chưa có đáp án.';
 paint($('#cv'),DI,e,r,g,wn)}
function sync(){const r=rr();document.querySelectorAll('#ed .cb').forEach(b=>{const d=b.dataset,q=+d.q;b.classList.toggle('on',d.l?r.p1[q]==d.l:r.p2[q][+d.r]==d.v)});
 {const nn=manN(r),b=$('#dmanx');b.hidden=!nn;$('#dmann').textContent=nn}
 document.querySelectorAll('#ed .qn').forEach(n=>{const d=n.dataset,q=+d.q;n.classList.toggle('mn',!!(r.me&&r.me[d.p=='1'?'1.'+q:d.p=='2'?'2.'+q+'.'+d.r:'3.'+q]));n.classList.toggle('wn',d.p=='1'?/[-*]/.test(r.p1[q]):d.p=='2'?/[-*]/.test(r.p2[q][+d.r]):(!r.p3[q]||/[*]|^-?,|^-$|,$/.test(r.p3[q])))})}
function qfRow(e,r){const c=QF.ok?'var(--ok)':'var(--bad)';
 return `<div class="vrc" data-id="${r.id}"><div class="vl"><span class="vn">${esc(dn(e,r)||'(Trống)')}</span></div><div class="vr"><div><span>ID:</span><b>${esc(r.sbd||'(Trống)')}</b></div><div><span>Lựa chọn:</span><b style="color:${c}">${esc(qfSelX(r))}</b></div></div></div>`}
function qfX(r){if(!QF.g)return QF.made==r.made?QF:null;const e=ex(),m=e.map&&e.map.rows.find(x=>nzc(x[0])==nzc(r.made)&&x[1]==QF.p&&x[3]==QF.q+1);if(!m)return null;let i=QF.i;if(QF.p==2){i=m[4].indexOf('abcd'[QF.i]);if(i<0)return null}return{made:r.made,p:QF.p,q:m[2]-1,i,ok:QF.ok}}
function mpLab(){const e=EDIT&&S.exams.find(x=>x.id==EDIT),m=MPS.v===undefined?(e&&e.map):MPS.v;$('#fmpn').textContent=m?m.fn+' · '+new Set(m.rows.map(r=>r[0])).size+' mã đề':'— Để trống —';$('#fmpx').hidden=!m}
async function expClass(){const c=cls(CC),L=S.exams.filter(e=>e.cls==c.id).sort(byDate);if(!L.length)return alert('Lớp này chưa có bài kiểm tra.');
 try{if(!window.XLSX)await loadJs(XL)}catch(x){return alert('Chưa tải được thư viện Excel (thiếu file libs/xlsx.full.min.js hoặc chưa có mạng).')}
 const rows=[],map=new Map(),extra=[],blank=[];
 c.students.forEach(s=>{const o={name:s.name,sbd:s.sbd,sc:[]};rows.push(o);const k=nsb(s.sbd);if(k&&!map.has(k))map.set(k,o)});
 L.forEach((e,ci)=>[...e.res].sort((a,b)=>a.ts-b.ts).forEach(r=>{const g=grade(e,r),k=nsb(r.sbd);let o=k&&map.get(k);
  if(!o){o={name:r.name||'',sbd:r.sbd||'',sc:[]};if(k){map.set(k,o);extra.push(o)}else blank.push(o)}else if(!o.name&&r.name)o.name=r.name;
  o.sc[ci]=g?g.t:''}));
 extra.sort((a,b)=>(+a.sbd||1e15)-(+b.sbd||1e15));
 const all=[...rows,...extra,...blank],lb=L.map(e=>{const t=edate(e),m=/^(\d+)-(\d+)-(\d+)$/.exec(t||'');return m?'('+m[3]+')\n'+pad(+m[1])+'/'+pad(+m[2]):(t||'')}),hd=lb.map((t,i)=>lb.indexOf(t)==i&&lb.lastIndexOf(t)==i?t:t+'\n'+L[i].name);
  const A=[['TT','Họ và tên','Số \nbáo danh',...hd],...all.map((o,i)=>[i+1,o.name,nv(o.sbd),...L.map((e,ci)=>o.sc[ci]==null?'':o.sc[ci])])];
  await saveFile('Tổng hợp điểm - '+FN(c.name)+'.xlsx',xlsxClass(A))}
async function saveFile(name,blob){name=tr(name);const C=window.Capacitor;
 if(C&&C.isNativePlatform&&C.isNativePlatform()){
  let err='';
  try{const FS=capPlug('Filesystem'),SH=capPlug('Share');if(!FS||!SH)throw new Error('Thiếu plugin Filesystem/Share (cần cài @capacitor/filesystem và @capacitor/share rồi chạy npx cap sync)');
   const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});
   /* tên file tạm: bỏ dấu, khoảng trắng, ký tự lạ để FileProvider không lỗi */
   const ext=(name.match(/\.[A-Za-z0-9]+$/)||[''])[0],base=name.slice(0,name.length-ext.length).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,60)||'file',tmp=base+ext;
   const f=await FS.writeFile({path:tmp,data:b64,directory:'CACHE'});
   await SH.share({title:name,url:f.uri,dialogTitle:'Lưu hoặc gửi '+name});return}catch(x){if(x&&/cancel/i.test(String(x.message||x)))return;err=String(x&&x.message||x)}
  /* dự phòng: Web Share của WebView */
  try{const f=new File([blob],name,{type:blob.type||'application/octet-stream'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(x){if(x&&x.name=='AbortError')return;err+=' | '+(x&&x.message||x)}
  alert('Không chia sẻ được file "'+name+'".\nLý do: '+err);return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();toast('Đã tải về: '+name+'. Mở thư mục Downloads (Tải xuống) trên máy để xem file.');setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
function applyRO(){const e=S.cur&&ex(),on=isRO(e)&&['vMenu','vKey','vScan','vList','vDet','vStat','vStat2'].includes(view);
 document.body.classList.toggle('ro',on);
 ['#dd','#dmanx','#dppw','#ek','#dk2','#dka','#nc','#ac','#qimg','#qscan'].forEach(s=>{const el=$(s);if(el)el.classList.toggle('rohide',on)});
 const fx=$('#fx');if(fx&&fx.parentNode)fx.parentNode.classList.toggle('rohide',on);
 document.querySelectorAll('#ls input,#ls select,#dname,#dsbd,#dmad,#dpp,#ed input,#kb input').forEach(el=>{
  if(on){if(el.dataset.rod===undefined)el.dataset.rod=el.disabled?'1':'0';el.disabled=true}
  else if(el.dataset.rod!==undefined){el.disabled=el.dataset.rod=='1';delete el.dataset.rod}});
 const bar=$('#roBar');if(!bar)return;
 if(on){bar.hidden=false;bar.innerHTML='🔒 <b>Bản chỉ xem</b>'+(e.ro.by?' · Người chấm: <b>'+esc(e.ro.by)+'</b>':'')+'<div class="mu" style="margin-top:2px">Bạn xem được kết quả, ảnh phiếu và xuất Excel/PDF; không sửa được bài chấm và không chia sẻ tiếp bài này.'+(e.ro.bad?' <b>File đã bị chỉnh sửa ngoài phần mềm nên không thể mở khoá.</b>':'')+'</div>'+(e.ro.pw?'<button class="btn g" id="roUn" style="margin:8px 0 0">🔓 Nhập mật khẩu để sửa</button>':'');
  const b=$('#roUn');if(b)b.onclick=()=>unlockRO()}
 else{bar.hidden=true;bar.innerHTML=''}}
function roGuard(){if(!ROSNAP)return;S.exams.forEach(e=>{if(!e||!e.ro)return;const s=ROSNAP[e.id];if(s===undefined){ROSNAP[e.id]=JSON.stringify(e);return}
 if(JSON.stringify(e)!==s){const o=JSON.parse(s);Object.keys(e).forEach(k=>{delete e[k]});Object.assign(e,o)}})}
function LOCK(){const e=S.cur&&ex();if(isRO(e)){roMsg();return true}return false}
function roMsg(){const e=S.cur&&ex(),can=!!(e&&e.ro&&e.ro.pw);alert('🔒 Đây là bản CHỈ XEM nên không thể sửa.\n\nBạn vẫn xem được kết quả, ảnh phiếu và xuất Excel/PDF.'+(can?'\nMuốn sửa, hãy bấm "Nhập mật khẩu để sửa" và gõ đúng mật khẩu do người chấm đặt.':''))}
function isRO(e){return !!(e&&e.ro)}
function syncFabs(v){}
function pickStep(title,sub,items,pre,last){return new Promise(res=>{const m=$('#md');
 m.innerHTML=`<div class="mb"><h3 style="margin:0 0 4px">${title}</h3><div class="mu" style="margin-bottom:8px">${sub}</div><label class="rw" style="font-weight:600"><input type="checkbox" id="pall">Chọn tất cả</label><div style="max-height:46vh;overflow:auto">${items.map((it,i)=>`<label class="rw"${it.dis?' style="opacity:.45;cursor:not-allowed"':''}><input type="checkbox" class="pi" data-i="${i}"${it.dis?' disabled':(pre.has(it.id)?' checked':'')}><span style="min-width:0"><b style="overflow-wrap:anywhere">${esc(it.t)}</b><div class="mu">${esc(it.s)}</div></span></label>`).join('')}</div><div class="row" style="margin-top:14px"><button class="btn g" id="px" style="margin:0">Huỷ</button><button class="btn" id="pn" style="margin:0">${typeof last=='string'?last:last?'Chia sẻ':'Tiếp ›'}</button></div></div>`;
 m.hidden=false;const bx=()=>[...m.querySelectorAll('.pi:not(:disabled)')],sy=()=>{$('#pall').checked=bx().length>0&&bx().every(c=>c.checked)};sy();
 const done=v=>{m.hidden=true;m.innerHTML='';m.onclick=null;res(v)};
 $('#pall').onchange=ev=>{bx().forEach(c=>c.checked=ev.target.checked)};m.querySelectorAll('.pi').forEach(c=>c.onchange=sy);
 $('#px').onclick=()=>done(null);m.onclick=ev=>{if(ev.target==m)done(null)};
 $('#pn').onclick=()=>done(bx().filter(c=>c.checked).map(c=>items[+c.dataset.i].id))})}
async function ensureFixed(){fixGuard();save();if(await seedWrite(SEEDM.fixed))SEEDI=null;fixGuard();save()}
async function fixApply(n,T,keys){const id=n.id,o=fxLoad();o[id]={t:T,meta:n,keys:[...keys]};fxSave(o);delete FIXJ[id];
 const cur=S.papers.find(x=>x.id==id),c=JSON.parse(JSON.stringify(n));
 if(cur){Object.keys(cur).forEach(k=>{delete cur[k]});Object.assign(cur,c)}else S.papers.push(c);
 for(const k of PKEYS(id))if(!keys.has(k))await idbDel(k)}
function fixGuard(){if(!SEEDM)return;
 FIXP.forEach(id=>{if(PLK&&PLK.rel.has(id))return;const js=fixRef(id),i=S.papers.findIndex(x=>x.id==id);
  if(i<0)S.papers.push(JSON.parse(js));
  else if(JSON.stringify(S.papers[i])!==js){const o=S.papers[i];Object.keys(o).forEach(k=>{delete o[k]});Object.assign(o,JSON.parse(js))}})}
function fixT(id){const o=fxLoad()[id];return o?o.t:(SEEDM.t||0)}
async function plkToggle(q){
 if(!plkOn()){alert('Hiện chưa đặt mật khẩu nên phiếu không bị khoá.\nHãy bấm nút 🔒 ở cuối trang để đặt mật khẩu.');return false}
 const was=PLK.lk.has(q.id),p=await plkAsk(was?'Mở khoá phiếu':'Khoá phiếu','Nhập mật khẩu để '+(was?'mở khoá':'khoá')+' phiếu "'+esc(q.name)+'".',was?'Mở khoá':'Khoá');
 if(p===null)return false;if(!p){alert('Chưa nhập mật khẩu.');return false}
 if(!plkOk(p)){alert('Sai mật khẩu.');return false}
 if(was){PLK.lk.delete(q.id);if(isFixP(q))PLK.rel.add(q.id)}else PLK.lk.add(q.id);
 plkSave();try{R.vPapers()}catch(x){}return true}
function isLockP(q){return !!(q&&LICTRIAL())} /* bỏ khoá phiếu bằng mật khẩu */
function LKM(){return LICTRIAL()?'🔒 Bản dùng thử: phiếu trả lời được cố định, không thêm/sửa/xoá. Hãy kích hoạt để dùng đầy đủ.':LOCKMSG_}
function isFixP(q){return !!(q&&FIXP&&FIXP.has(q.id))}
async function sendBlob(name,blob){
 if(MOBILE&&navigator.canShare&&!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())){
  try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(x){if(x&&x.name=='AbortError')return}}
 await saveFile(name,blob)}
function flushAlerts(){ALHOLD=false;if(!ALQ.length)return;const m=ALQ;ALQ=[];setTimeout(()=>alert(alText(m)),120)}
function scanAlert(e,list){const m=[];
 list.forEach(r=>{if(!e.res.includes(r))return;const lab=dn(e,r)||(r.sbd?'SBD '+r.sbd:r.fn),wn=warns(e,r),p=[];
  if(S.wSbd&&dupSbd(e,r))p.push(`Số báo danh ${r.sbd} đã tồn tại. Đề nghị kiểm tra lại!`);
  if(S.wMd){if(r.full&&!r.made)p.push('Không tìm thấy mã đề');else if(r.made&&!e.codes[r.made])p.push(`Mã đề ${r.made} chưa có đáp án`)}
  if(S.wAns){const a=wn.filter(x=>x.k>0);if(a.length)p.push(`${a.length} chỗ chưa tô hoặc tô nhiều đáp án (${a.slice(0,3).map(x=>x.m).join('; ')}${a.length>3?'; …':''})`)}
  if(p.length)m.push('• '+lab+': '+p.join('; '))});
 if(!m.length)return;
 if(AUTO||ALHOLD)ALQ.push(...m);else setTimeout(()=>alert(alText(m)),80)}
function sgRow(e,r){if(!sgOk(e,r))return'';const q=S.papers.find(x=>x.id==r.sg);
 return`<div class="vsg"><button class="vsgb" data-sg="${r.id}" title="Đổi sang phiếu này">${MI('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 11h8l-2-2"/><path d="M16 15H8l2 2"/>')}</button><span>ĐỔI - ${esc(q.name)}?</span></div>`}
function hdrSync(v){const h=$('#ha');document.querySelector('header').classList.toggle('hvl',v=='vList');document.querySelector('header').style.display=v=='vKeyEd'?'none':'';
 if(v=='vKey'||v=='vList'||v=='vStat2'){$('#mn0').style.display='none';$('#bk').style.display=''}else $('#mn0').style.display='';
 h.innerHTML=v=='vHome'?`<button id="hs" title="Tìm kiếm">${IC.search}</button><button id="ho" title="Sắp xếp">${IC.sort}</button><button id="hd" title="Xoá tất cả">${IC.trash}</button>`
  :v=='vKey'?`${gocHdrBtn()}${gocOn(ex())?'':`<button id="hq" title="Quét QR">${IC.qr}</button><button id="hp" title="Thêm">${IC.plus}</button>`}<button id="hsh" title="Chia sẻ">${IC.share}</button><button id="hdk" title="Xoá hết">${IC.trash}</button>`:v=='vClass'&&CT=='s'?`<button id="sp" title="Thêm học sinh">${IC.plus}</button><button id="sq" title="Nhập từ mã QR">${IC.qr}</button><button id="ssh" title="Chia sẻ">${IC.share}</button><button id="sdt" title="Xoá toàn bộ danh sách">${IC.trash}</button>`:v=='vList'?(QF?(QF.g?lgSel():''):`<button id="lsr" title="Tìm kiếm">${IC.search}</button>${swAllBtn()}<button id="lrs" title="Tìm lại phiếu mẫu phù hợp với ảnh">${IC.rescan}</button><button id="lfk" title="Lọc theo mã đề">${IC.key}</button>${rmBtn()}<button id="lso" title="Sắp xếp">${IC.sort}</button><button id="lsh" title="Chia sẻ">${IC.share}</button><button id="ldt" title="Xoá tất cả phiếu">${IC.trash}</button>`):v=='vClass'&&CT=='e'?`<button id="chx" title="Tổng hợp điểm">${IC.sum}</button><button id="chs" title="Tìm kiếm">${IC.search}</button><button id="cho" title="Sắp xếp">${IC.sort}</button><button id="chd" title="Xoá tất cả bài kiểm tra của lớp">${IC.trash}</button>`:v=='vClasses'?`<button id="cqx" title="Thêm lớp">${IC.plus}</button><button id="clsr" title="Tìm kiếm">${IC.search}</button><button id="chl" title="Xoá tất cả lớp">${IC.trash}</button>`:v=='vStat'?`<button id="hgs" title="Thống kê theo câu">${IC.cap}</button>`:v=='vStat2'?''+stSelHtml():'';
 if(v!='vHome'){XHQ='';const b=$('#hsb');if(b)b.hidden=true}
 if(v!='vClass'||CT!='e'){XCQ='';const b2=$('#csb');if(b2){b2.hidden=true;$('#csq').value=''}}}
async function pendAdd(b){const id='pend'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await idbSet(id,b);S.pend=(S.pend||[]).concat([{id,ex:S.cur,ts:Date.now(),room:curRoom()}]);save();return id}
function licBadge(){const b=document.querySelector('#mmg [data-v="vLic"] span');if(!b)return;b.innerHTML='Kích hoạt<br><small>'+(LIC.ok?(LIC.kind=='trial'?'Dùng thử đến '+licFmtDate(LIC.exp).slice(0,5):'Đã kích hoạt'):'Dùng thử: còn '+licRemain()+' bài')+'</small>'}
function licBlock(){alert('🔒 Bản dùng thử đã chấm đủ '+LICMAX+' bài.\n\nHãy vào mục "Kích hoạt", gửi Mã thiết bị cho Admin (Zalo 0987942914) để nhận KEY (dùng thử có hạn hoặc chính thức) rồi nhập vào.');go('vLic')}
function licCount(n){LICN=(LICN||0)+(n||1);try{localStorage.setItem(LK_CNT,String(LICN));idbSet('lic_cnt',LICN)}catch(x){}licTs()}
function licRemain(){return LICTRIAL()?Math.max(0,LICMAX-(LICN||0)):Infinity}
function LICTRIAL(){return false}
function tr(s){if(S.lang!=='en'||typeof s!=='string'||!I18N_RX.test(s))return s;const t=s.trim();if(I18N_EN[t]!==undefined)return s.replace(t,I18N_EN[t]);let o=s.replace(/(^|\s)ý (?=[abcd](\s|$))/g,'$1item ').replace(/(\d) ảnh(?=$|[\s.,)])/g,'$1 images').replace(/mã (\w+) phần (\w+) câu (\d+)/g,'code $1, part $2, question $3').replace(/(\d) dòng(?=$|[\s.,()])/g,'$1 rows').replace(/; có (?=vùng)/g,'; has ');for(const k of I18N_K)if(!NOFRAG.has(k)&&o.includes(k))o=o.split(k).join(I18N_EN[k]);return o}
