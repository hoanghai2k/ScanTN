/* ===== chia sẻ / nhập dữ liệu giữa các máy (file .json) ===== */
const stamp=()=>{const d=new Date();return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())};
const slug=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,30)||'du_lieu';
const PKEYS=id=>['pp_'+id,'ppf_'+id,'pf_'+id+'_wp','pf_'+id+'_wi','pf_'+id+'_fp','pf_'+id+'_fi','pz_'+id];
async function sendFile(name,obj){const blob=new Blob([JSON.stringify(obj)],{type:'application/json'});
 if(MOBILE&&navigator.canShare&&!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())){
  try{const f=new File([blob],name,{type:'application/json'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(x){if(x&&x.name=='AbortError')return}}
 await saveFile(name,blob)}
async function bundle(o){const full=o.papers||[],lt=o.lightPapers||[],d={app:'tncham',v:1,t:Date.now(),exams:o.exams||[],classes:o.classes||[],papers:[...full,...lt].map(p=>isFixP(p)?Object.assign({},p,{fxT:fixT(p.id)}):p),light:lt.map(q=>q.id),imgs:{}},ks=[];
 if(o.img)d.exams.forEach(e=>e.res.forEach(r=>ks.push(r.id)));
 full.forEach(q=>ks.push(...PKEYS(q.id)));lt.forEach(q=>ks.push('pp_'+q.id));
 for(const k of ks){const u=await idbGet(k);if(u)d.imgs[k]=u}
 return d}
const shFail=x=>alert('Không chia sẻ được: '+(x&&x.message||x));
/* bảng chọn mục muốn chia sẻ (hiện lần lượt: bài kiểm tra → lớp học → mẫu phiếu) */

async function shareWizard(ctx){ctx=ctx||{};
 const ES=[...S.exams].sort(byDate),CS=clsSorted(),PS=S.papers,steps=[];
 if(ES.length)steps.push('e');if(CS.length)steps.push('c');if(PS.length)steps.push('p');
 if(!steps.length)return alert('Chưa có dữ liệu nào để chia sẻ.');
 let E=[],C=[],P=[];
 for(let i=0;i<steps.length;i++){const k=steps[i],last=i==steps.length-1,tt=`Chia sẻ (${i+1}/${steps.length}): `;let r;
  if(k=='e')r=await pickStep(tt+'Bài kiểm tra','Tích chọn bài muốn gửi (kèm đáp án và kết quả chấm).',ES.map(e=>({id:e.id,dis:!!e.ro,t:(e.ro?'🔒 ':'')+e.name,s:(e.ro?'Bản chỉ xem'+(e.ro.by?' ('+e.ro.by+')':'')+' – không chia sẻ được · ':'')+`Lớp: ${e.cls&&cls(e.cls)?cls(e.cls).name:'(Trống)'} · ${edate(e)} · ${e.res.length} bài đã chấm`})),new Set(ctx.e||[]),last);
  else if(k=='c'){const pre=new Set([...(ctx.c||[]),...E.map(id=>S.exams.find(x=>x.id==id).cls).filter(Boolean)]);
   r=await pickStep(tt+'Lớp học','Tích chọn lớp muốn gửi (kèm danh sách học sinh).',CS.map(c=>({id:c.id,t:c.name,s:`${c.students.length} học sinh`})),pre,last)}
  else r=await pickStep(tt+'Mẫu phiếu','Tích chọn mẫu phiếu muốn gửi (kèm ảnh/file phiếu). Mẫu phiếu mà bài đã chọn dùng sẽ tự đi kèm bản nhẹ để máy kia vẫn chấm được.',PS.map(q=>({id:q.id,t:q.name,s:`Mã đề ${q.md} số`})),new Set(ctx.p||[]),last);
  if(!r)return;if(k=='e')E=r;else if(k=='c')C=r;else P=r}
 if(!E.length&&!C.length&&!P.length)return alert('Bạn chưa chọn mục nào để chia sẻ.');
 const exams=S.exams.filter(e=>E.includes(e.id)&&!e.ro),classes=S.classes.filter(c=>C.includes(c.id)),papers=S.papers.filter(q=>P.includes(q.id));
 const lightPapers=[...new Set(exams.map(e=>e.type).filter(Boolean))].filter(id=>!P.includes(id)).map(id=>S.papers.find(x=>x.id==id)).filter(Boolean);
 let pr=null;if(exams.length){pr=await shareProt();if(!pr)return}
 const img=exams.some(e=>e.res.length)&&(await appConfirm('Kèm cả ảnh các phiếu đã quét?\n\nĐồng ý = kèm ảnh (file nặng hơn, máy kia xem lại được hình phiếu)\nHuỷ = chỉ gửi đáp án, điểm và danh sách (file nhẹ)'));
 const nm=[exams.length?'Bài':'',classes.length?'Lớp':'',papers.length?'Phiếu':''].filter(Boolean).join('_');
 const pk=roPack(exams,pr),bd=await bundle({exams:pk.exams,classes,papers,lightPapers,img});if(pk.share)bd.share=pk.share;
 await sendFile('(Chia sẻ) '+nm+(pk.share?'_ChiXem':'')+'.json',bd)}
const SHARE={
 vHome:()=>shareWizard(),
 vClasses:()=>shareWizard(),
 vClass:()=>{const c=cls(CC);return shareWizard(CT=='s'?{c:[c.id]}:{c:[c.id],e:S.exams.filter(e=>e.cls==c.id).map(e=>e.id)})},
 vPapers:()=>shareWizard(),
 vMenu:()=>shareWizard({e:[S.cur]})};

$('#fimp').onchange=ev=>{const f=ev.target.files[0];ev.target.value='';f&&importData(f).catch(x=>alert('Không nhập được: '+(x&&x.message||x)))};
async function importData(f){let d;try{d=JSON.parse(await f.text())}catch(x){return alert('Không đọc được file này.')}
 if(!d||d.app!='tncham')return alert('Đây không phải file dữ liệu của app Chấm phiếu TN.');
 await LICREADY;if(LICTRIAL()){const np=(d.papers||[]).length;d.papers=[];d.light=[];if(d.imgs)Object.keys(d.imgs).forEach(k=>{if(/^(pp|pz|ppf|pf)_/.test(k))delete d.imgs[k]});if(np)alert('🔒 Bản dùng thử: không nhập mẫu phiếu mới ('+np+' phiếu bị bỏ qua). Hãy kích hoạt để nhập phiếu.')}
 const E=d.exams||[],C=d.classes||[],P=d.papers||[],G=d.groups||[];if(!E.length&&!C.length&&!P.length)return alert('File không có dữ liệu.');
 const RV=roVerify(d),roNote=RV.tamper?'\n\n⚠️ File này đã bị chỉnh sửa ngoài phần mềm hoặc mất dấu bảo vệ: các bài kiểm tra chỉ được nhập ở chế độ CHỈ XEM và không mở khoá được.':RV.prot?'\n\n🔒 File có mật khẩu bảo vệ'+(RV.by?' (người chấm: '+RV.by+')':'')+': các bài kiểm tra sẽ ở chế độ CHỈ XEM. Muốn sửa phải nhập đúng mật khẩu do người chấm đặt. Nếu máy đã có bản chỉ xem cũ của bài này, bản mới hơn sẽ thay thế bản cũ.':'';
 const nr=E.reduce((s,e)=>s+(e.res||[]).length,0);
 if(!(await appConfirm(`File chứa: ${E.length} bài kiểm tra (${nr} bài đã chấm), ${C.length} lớp, ${P.length} mẫu phiếu.\n\nNhập vào máy này? Mục nào trùng sẽ được bỏ qua, mục mới sẽ được thêm vào. Dữ liệu cũ trên máy được giữ nguyên.${roNote}`)))return;
 const st={pf:0,eu:0,ea:0,es:0,ra:0,ca:0,cs:0,sa:0,pa:0,ps:0,ga:0},cmap={},hsP=new Set(),hsK=new Set(G.filter(g=>g&&g.hsg).map(g=>g.k)),skipK=new Set(),nn=t=>String(t||'').trim().toLowerCase().replace(/\s+/g,' ');
 /* lớp học: lớp trùng (cùng id hoặc cùng tên) → bỏ qua, chỉ thêm học sinh mới */
 C.forEach(c=>{let o=S.classes.find(x=>x.id==c.id)||S.classes.find(x=>nn(x.name)==nn(c.name));
  if(o)st.cs++;else{o={id:c.id,name:c.name,students:[]};S.classes.push(o);st.ca++}cmap[c.id]=o.id;
  (c.students||[]).forEach(s=>{const m=(s.sbd&&o.students.find(x=>nsb(x.sbd)==nsb(s.sbd)))||o.students.find(x=>x.id==s.id);
   if(!m){o.students.push({id:s.id,name:s.name,sbd:s.sbd});st.sa++}})});
 /* mẫu phiếu: phiếu trùng (cùng id) → bỏ qua, phiếu mới → thêm vào */
 const FIXH=new Set();
 /* phiếu cố định: Admin gửi bản mới hơn thì cập nhật cả thông tin lẫn ảnh phiếu */
 for(const q of P){if(!isFixP(q)||(d.light||[]).includes(q.id))continue;FIXH.add(q.id);
  const n=Object.assign({},q);delete n.grp;const T=q.fxT!==undefined?q.fxT:(d.t||0);delete n.fxT;
  const cur=S.papers.find(x=>x.id==q.id),ks=PKEYS(q.id);let same=!!cur&&JSON.stringify(cur)===JSON.stringify(n);
  if(same)for(const k of ks){const u=(d.imgs||{})[k];if(u!==undefined&&(await idbGet(k))!==u){same=false;break}}
  if(same||T<=fixT(q.id)){st.ps++;ks.forEach(k=>skipK.add(k));continue}
  await fixApply(n,T,new Set(Object.keys(d.imgs||{}).filter(k=>ks.includes(k))));st.pf++}

 /* phiếu trùng mã nhưng khác nội dung/ảnh so với file: hỏi để cập nhật theo file */
 const norm=q=>{const n=Object.assign({},q);delete n.grp;delete n.fxT;return JSON.stringify(n,Object.keys(n).sort())},DIFF=new Set();
 for(const q of P){const cur=S.papers.find(x=>x.id==q.id);if(!cur||FIXH.has(q.id))continue;let same=norm(cur)===norm(q);for(const k of PKEYS(q.id)){const u=(d.imgs||{})[k];if(same&&u!==undefined&&(await idbGet(k))!==u)same=false}if(!same)DIFF.add(q.id)}
 const upd=DIFF.size>0&&(await appConfirm(`Có ${DIFF.size} mẫu phiếu đã có trên máy nhưng khác nội dung trong file.\n\nĐồng ý: cập nhật theo file.\nHuỷ: giữ phiếu đang có.`));
 P.forEach(q=>{if(FIXH.has(q.id))return;const at=S.papers.findIndex(x=>x.id==q.id);if(at>=0){if(upd&&DIFF.has(q.id)){const n=Object.assign({},q);delete n.grp;S.papers[at]=n;st.pf++}else{st.ps++;PKEYS(q.id).forEach(k=>skipK.add(k))}return}
  const n=Object.assign({},q);if(n.grp){if(hsK.has(n.grp)||n.grp=='h4'||n.grp=='h3')hsP.add(n.id);delete n.grp}
  S.papers.push(n);st.pa++});
 /* bài kiểm tra: bài trùng (cùng id) → bỏ qua, bài mới → thêm vào */
 E.forEach(e0=>{const rs=e0.res||[];
  const loc=S.exams.find(x=>x.id==e0.id);
  if(loc){const inT=e0.ro?(e0.ro.t||0):(d.t||0);
   if(loc.ro&&inT>(loc.ro.t||0)){const nid=new Set(rs.map(r=>r.id));(loc.res||[]).forEach(r=>{if(!nid.has(r.id))idbDel(r.id)});
    const e=Object.assign({},e0);e.res=rs;e.codes=e0.codes||{};e.cls=(e.cls&&(cmap[e.cls]||(cls(e.cls)?e.cls:'')))||loc.cls||'';if(!e.mode&&hsP.has(e.type))e.mode='full';
    delete ROSNAP[loc.id];Object.keys(loc).forEach(k=>{delete loc[k]});Object.assign(loc,e);st.eu++;return}
   st.es++;rs.forEach(r=>skipK.add(r.id));return}
  const e=Object.assign({},e0);e.res=rs;e.codes=e0.codes||{};
  e.cls=e.cls?(cmap[e.cls]||(cls(e.cls)?e.cls:'')):'';if(!e.mode&&hsP.has(e.type))e.mode='full';
  S.exams.push(e);st.ea++;st.ra+=rs.length});
 for(const [k,u] of Object.entries(d.imgs||{})){if(skipK.has(k))continue;await idbSet(k,u)}
 save();try{R[view]&&R[view]()}catch(x){}
 alert('Đã nhập xong.\n'+[st.ea&&`• Bài kiểm tra mới: ${st.ea} (${st.ra} bài đã chấm)`,st.pf&&`• Phiếu được cập nhật theo file: ${st.pf}`,st.eu&&`• Bài chỉ xem được cập nhật bản mới: ${st.eu}`,st.es&&`• Bài kiểm tra trùng (bản trên máy mới hơn hoặc giống), bỏ qua: ${st.es}`,st.ca&&`• Lớp mới: ${st.ca}`,st.cs&&`• Lớp trùng, bỏ qua: ${st.cs}`,st.sa&&`• Học sinh mới thêm vào lớp: ${st.sa}`,st.pa&&`• Mẫu phiếu mới: ${st.pa}`,st.ps&&`• Mẫu phiếu trùng, bỏ qua: ${st.ps}`].filter(Boolean).join('\n')||'Không có gì mới để thêm (toàn bộ đã có trên máy này).')}

/* ===== phiếu dựng sẵn trong mục Giấy thi (Mã đề 4 số và Mã đề 3 số) ===== */

/* ===== CHẾ ĐỘ CHỈ XEM (bảo vệ bằng mật khẩu khi chia sẻ) ===== */
var ROSNAP={};



/* chốt chặn cuối: nếu bài chỉ xem bị thay đổi bằng cách nào đó thì khôi phục lại bản gốc trước khi lưu */

/* SHA-256 thuần JS (không phụ thuộc môi trường) */
const SHA=(()=>{const K=new Uint32Array(64),H0=[];let n=2,i=0;
 while(i<64){let p=1;for(let d=2;d*d<=n;d++)if(n%d==0){p=0;break}if(p){if(i<8)H0[i]=(Math.pow(n,.5)*4294967296)|0;K[i++]=(Math.pow(n,1/3)*4294967296)|0}n++}
 return s=>{const m=new TextEncoder().encode(s),l=m.length,nb=((l+9+63)>>6)<<6,buf=new Uint8Array(nb);buf.set(m);buf[l]=128;
  const dv=new DataView(buf.buffer);dv.setUint32(nb-8,Math.floor(l/536870912));dv.setUint32(nb-4,(l<<3)>>>0);
  const H=H0.slice(),w=new Uint32Array(64);
  for(let o=0;o<nb;o+=64){for(let j=0;j<16;j++)w[j]=dv.getUint32(o+j*4);
   for(let j=16;j<64;j++){const a=w[j-15],b=w[j-2],s0=((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3),s1=((b>>>17)|(b<<15))^((b>>>19)|(b<<13))^(b>>>10);w[j]=(w[j-16]+s0+w[j-7]+s1)|0}
   let [a,b,c,d,e,f,g,h]=H;
   for(let j=0;j<64;j++){const S1=((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7)),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[j]+w[j])|0,S0=((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10)),mj=(a&b)^(a&c)^(b&c),t2=(S0+mj)|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
   H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0}
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}})();
const pwHash=(id,pw)=>{let h=SHA('tncham|'+id+'|'+pw);for(let i=0;i<3000;i++)h=SHA(h+'|'+pw);return h};
const sigData=(ex,by,t)=>'tncham-sig|'+JSON.stringify(ex)+'|'+by+'|'+t;
function roPack(exams,o){if(!o||!o.pass)return{exams,share:null};
 const t=Date.now(),by=(o.owner||'').trim(),out=exams.map(e=>{const c=JSON.parse(JSON.stringify(e));c.ro={by,t,pw:pwHash(e.id,o.pass)};return c});
 return{exams:out,share:{v:1,owner:by,t,sig:SHA(sigData(out,by,t))}}}
/* kiểm tra file nhập: trả về {prot,tamper,by} và gắn cờ ro cho các bài khi cần */
function roVerify(d){const E=d.exams||[],sh=d.share;if(!sh&&!E.some(e=>e&&e.ro))return{prot:false,tamper:false,by:''};
 const ok=!!(sh&&sh.sig&&E.every(e=>e&&e.ro)&&SHA(sigData(E,sh.owner||'',sh.t))===sh.sig);
 const by=(sh&&sh.owner)||(E[0]&&E[0].ro&&E[0].ro.by)||'';
 if(!ok)E.forEach(e=>{e.ro=Object.assign({by:by},e.ro||{},{pw:'',bad:1});if(!e.ro.t)e.ro.t=(sh&&sh.t)||d.t||0});
 return{prot:true,tamper:!ok,by}}
/* hộp thoại nhập mật khẩu mở khoá */
function askPass(title,sub){return new Promise(res=>{const m=$('#md');
 m.innerHTML=`<div class="mb"><h3 style="margin:0 0 4px">${title}</h3>${sub?'<div class="mu" style="margin-bottom:8px">'+sub+'</div>':''}<input id="apw" type="password" placeholder="Mật khẩu" autocomplete="off"><div class="row" style="margin-top:14px"><button class="btn g" id="apx" style="margin:0">Huỷ</button><button class="btn" id="apo" style="margin:0">Mở khoá</button></div></div>`;
 m.hidden=false;const done=v=>{m.hidden=true;m.innerHTML='';m.onclick=null;res(v)};
 $('#apx').onclick=()=>done(null);$('#apo').onclick=()=>done($('#apw').value);$('#apw').onkeydown=ev=>{if(ev.key=='Enter')done($('#apw').value)};m.onclick=ev=>{if(ev.target==m)done(null)};setTimeout(()=>{try{$('#apw').focus()}catch(x){}},60)})}
/* hộp thoại bước "mật khẩu" khi xuất file chia sẻ: để trống = file sửa được */
function shareProt(){return new Promise(res=>{const m=$('#md');let ow='';try{ow=localStorage.getItem('tncham_owner')||''}catch(x){}
 m.innerHTML=`<div class="mb"><h3 style="margin:0 0 4px">Mật khẩu bảo vệ (không bắt buộc)</h3><div class="mu" style="margin-bottom:8px"><b>Để trống:</b> máy nhận nhập vào sẽ xem và sửa được bình thường.<br><b>Đặt mật khẩu:</b> máy nhận chỉ xem được kết quả và ảnh phiếu (vẫn xuất Excel/PDF), không chia sẻ tiếp được. Muốn sửa phải nhập đúng mật khẩu này.</div><label class="f">Mật khẩu</label><input id="spw" type="password" autocomplete="new-password" placeholder="Để trống = cho phép sửa"><div id="spx" hidden><label class="f">Nhập lại mật khẩu</label><input id="spw2" type="password" autocomplete="new-password"><label class="f">Tên người chấm (hiển thị cho người xem)</label><input id="sow" placeholder="VD: Cô Lan" value="${esc(ow)}"><div class="mu" style="margin-top:6px">Hãy nhớ mật khẩu và gửi riêng cho Admin. Quên mật khẩu thì không mở khoá được bản chỉ xem.</div></div><div class="row" style="margin-top:14px"><button class="btn g" id="spc" style="margin:0">Huỷ</button><button class="btn" id="spo" style="margin:0">Chia sẻ</button></div></div>`;
 m.hidden=false;const done=v=>{m.hidden=true;m.innerHTML='';m.onclick=null;res(v)};
 $('#spw').oninput=()=>{$('#spx').hidden=!$('#spw').value};
 $('#spc').onclick=()=>done(null);m.onclick=ev=>{if(ev.target==m)done(null)};
 $('#spo').onclick=()=>{const p=$('#spw').value;if(p){if(p!==$('#spw2').value)return alert('Hai lần nhập mật khẩu chưa khớp.');const o=$('#sow').value.trim();try{localStorage.setItem('tncham_owner',o)}catch(x){}done({pass:p,owner:o})}else done({pass:'',owner:''})}})}
/* mở khoá bản chỉ xem bằng mật khẩu */
async function unlockRO(){const e=S.cur&&ex();if(!isRO(e))return;
 if(!e.ro.pw)return alert(e.ro.bad?'File này đã bị chỉnh sửa ngoài phần mềm hoặc mất dấu bảo vệ nên chỉ xem được, không mở khoá được.':'Bản này không mở khoá được. Hãy nhờ người chấm gửi lại bản sửa được.');
 const p=await askPass('Nhập mật khẩu để sửa','Mật khẩu do người chấm'+(e.ro.by?' ('+esc(e.ro.by)+')':'')+' đặt khi chia sẻ.');
 if(p===null)return;if(!p)return alert('Chưa nhập mật khẩu.');
 if(pwHash(e.id,p)!==e.ro.pw)return alert('Sai mật khẩu.');
 delete ROSNAP[e.id];delete e.ro;save();alert('Đã mở khoá. Từ giờ bạn sửa được bài này trên máy của mình.');try{R[view]&&R[view]()}catch(x){}applyRO()}
/* áp dụng khoá lên giao diện */

{const f=R.vMenu;R.vMenu=function(){const r=f.apply(this,arguments),e=S.cur&&ex();
  if(isRO(e)){document.querySelectorAll('#mn .it[data-v="vScan"],#mn .it[data-v="vCam"]').forEach(x=>x.remove());const dx=$('#dx');if(dx)dx.textContent='Xoá bản chỉ xem này khỏi máy'}
  applyRO();return r}}
['vKey','vList','vDet'].forEach(n=>{const f=R[n];R[n]=function(){const r=f.apply(this,arguments);applyRO();return r}});
roGuard();
