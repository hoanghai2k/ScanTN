/* ===== Đề gốc (2.0.2) =====
   Đáp án đề gốc nằm trong mapping.csv (cột dap_an_goc). Khi bài có ánh xạ:
   - đáp án từng mã đề được TÍNH từ đề gốc + hoán vị, và bị khoá (chỉ sửa qua mục ĐỀ GỐC);
   - sửa một câu ở đề gốc thì mọi mã đề có câu tương ứng tự cập nhật.
   Bài không có mapping: hoạt động như cũ. */
var GOC_SKIP=[];
function gocNorm(raw,ph){
  let x=String(raw).trim().toUpperCase().replace(/[ĐÐ]/g,'D');
  if(ph==2&&/^[TF]{4}$/.test(x))x=x.replace(/T/g,'D').replace(/F/g,'S');
  if(ph==3)x=x.replace(/\./g,',');
  return x;
}
/* đọc cột dap_an_goc của mapping.csv (rows = bản ghi CSV đã tách, h = tiêu đề chữ thường) */
function gocParse(rows,h){
  const gi=h.indexOf('dap_an_goc'),a=h.indexOf('phan'),d=h.indexOf('cau_goc');
  if(gi<0||a<0||d<0)return undefined;
  const g={};
  rows.forEach(r=>{
    const ph=+(r[a]||'').trim(),cg=+(r[d]||'').trim(),raw=(r[gi]||'').trim();
    if(!(ph>=1&&ph<=3&&cg>=1)||!raw)return;
    const v=gocNorm(raw,ph),key=ph+'|'+cg;
    if(g[key]!=null&&g[key]!==v)throw new Error('Đáp án đề gốc câu '+cg+' (phần '+ph+') không nhất quán giữa các dòng của mapping.csv.');
    g[key]=v;
  });
  return Object.keys(g).length?g:undefined;
}
function gocRaw(e){return !!(e&&e.map&&e.map.rows&&e.map.rows.length)}
/* bài đang bật ánh xạ: có mapping và chưa tắt (mapOff) */
function gocHas(e){return gocRaw(e)&&!e.mapOff}
function gocOn(e){return gocHas(e)}
function gocLocked(e,k){return !!(e&&e.orig&&gocHas(e)&&e.map.rows.some(r=>nzc(r[0])==nzc(k)))}
function gocKeyOf(e,ma){return Object.keys(e.codes).find(k=>nzc(k)==nzc(ma))||String(ma)}
function gocEmpty(O){return !/[A-E]/.test(O.p1)&&!/[DS]/.test(O.p2.join(''))&&!O.p3.some(x=>x)}

/* đề gốc (mẫu fixK) từ mapping.csv */
function gocOrigFromMap(e){
  const g=e.map.goc,old=e.orig||{};
  const O={p1:'',f1:old.f1||'',p2:[],f2:old.f2||[],p3:[],f3:old.f3||''};
  O.p1=Array.from({length:e.n1},(_,q)=>g['1|'+(q+1)]||'-').join('');
  for(let q=0;q<e.n2;q++)O.p2[q]=g['2|'+(q+1)]?gocNorm(g['2|'+(q+1)],2):'----';
  for(let q=0;q<e.n3;q++)O.p3[q]=g['3|'+(q+1)]||'';
  return fixK(O);
}
/* ngược lại: đề gốc -> dạng lưu trong mapping.goc */
function gocToMap(e){
  const O=e.orig,g={};
  for(let q=0;q<e.n1;q++){const c=O.p1[q];if(c&&c!=='-')g['1|'+(q+1)]=c}
  for(let q=0;q<e.n2;q++){const s=O.p2[q]||'';if(s&&s!=='----')g['2|'+(q+1)]=s}
  for(let q=0;q<e.n3;q++){if(O.p3[q])g['3|'+(q+1)]=O.p3[q]}
  return g;
}
/* suy đề gốc từ các mã đề đã nhập (dùng cho bài có mapping nhưng chưa có đề gốc) */
function gocFromCodes(e){
  const P1=[],P2=[],P3=[],F1=[],F2=[],F3=[],conf=[];
  const put=(arr,idx,v,tag)=>{
    if(v==null||v===''||v==='-')return;
    if(arr[idx]==null||arr[idx]==='-')arr[idx]=v;
    else if(arr[idx]!==v)conf.push(tag+' câu '+(idx+1)+': '+arr[idx]+' ≠ '+v);
  };
  const fset=(arr,idx,f)=>{if(f&&f!=='0'&&(!arr[idx]||arr[idx]==='0'))arr[idx]=f};
  e.map.rows.forEach(r=>{
    const [ma,p,cm,cg,hv]=r;
    const key=Object.keys(e.codes).find(k=>nzc(k)==nzc(ma));
    if(!key||!(cg>=1))return;
    const K=fixK(e.codes[key]),hvU=(hv||'').toUpperCase(),hvL=(hv||'').toLowerCase();
    if(p==1){
      const c=K.p1[cm-1];
      if(c&&c!=='-'){const pos='ABCD'.indexOf(c);const o=(hvU.length===4&&pos>=0)?hvU[pos]:c;put(P1,cg-1,o,'Phần I')}
      fset(F1,cg-1,K.f1[cm-1]);
    }else if(p==2){
      const cs=K.p2[cm-1]||'----';
      P2[cg-1]=P2[cg-1]||['-','-','-','-'];F2[cg-1]=F2[cg-1]||['0','0','0','0'];
      for(let r2=0;r2<4;r2++){
        const idx=hvL.length===4?'abcd'.indexOf(hvL[r2]):r2;
        if(idx<0)continue;
        put(P2[cg-1],idx,cs[r2],'Phần II');
        const f=(K.f2[cm-1]||'0000')[r2];
        if(f&&f!=='0'&&F2[cg-1][idx]==='0')F2[cg-1][idx]=f;
      }
    }else{
      put(P3,cg-1,K.p3[cm-1],'Phần III');
      fset(F3,cg-1,K.f3[cm-1]);
    }
  });
  const O={
    p1:Array.from({length:e.n1},(_,q)=>P1[q]||'-').join(''),
    f1:Array.from({length:e.n1},(_,q)=>F1[q]||'0').join(''),
    p2:Array.from({length:e.n2},(_,q)=>P2[q]?P2[q].join(''):'----'),
    f2:Array.from({length:e.n2},(_,q)=>F2[q]?F2[q].join(''):'0000'),
    p3:Array.from({length:e.n3},(_,q)=>P3[q]||''),
    f3:Array.from({length:e.n3},(_,q)=>F3[q]||'0').join('')
  };
  return {orig:fixK(O),conflicts:conf};
}
/* tính đáp án mọi mã đề từ đề gốc. Trả về danh sách thay đổi (để báo cho người chấm). */
function gocRecalc(e){
  const ch=[],O=e.orig;
  if(!O||!gocHas(e)||gocEmpty(O))return ch;
  e.map.rows.forEach(r=>{
    const [ma,p,cm,cg,hv]=r;
    if(!(cg>=1)||!(cm>=1))return;
    const key=gocKeyOf(e,ma);
    if(!e.codes[key])e.codes[key]={};
    const K=e.codes[key]=fixK(e.codes[key]);
    const hvU=(hv||'').toUpperCase(),hvL=(hv||'').toLowerCase();
    if(p==1){
      const o=O.p1[cg-1]||'-';
      let v='-';
      if(o!=='-')v=(hvU.length===4)?(hvU.indexOf(o)>=0?'ABCD'[hvU.indexOf(o)]:'-'):o;
      const old=K.p1[cm-1];
      K.p1=sc(K.p1,cm-1,v);K.f1=sc(K.f1,cm-1,O.f1[cg-1]||'0');
      if(old!==v)ch.push({key,p:1,q:cm,old:old||'-',v});
    }else if(p==2){
      const os=O.p2[cg-1]||'----',of=O.f2[cg-1]||'0000';
      let cs='',fs='';
      for(let r2=0;r2<4;r2++){
        const idx=hvL.length===4?'abcd'.indexOf(hvL[r2]):r2;
        cs+=idx>=0?os[idx]:'-';fs+=idx>=0?of[idx]:'0';
      }
      const oldS=K.p2[cm-1]||'----';
      for(let r2=0;r2<4;r2++)if(oldS[r2]!==cs[r2])ch.push({key,p:2,q:cm,i:r2,old:oldS[r2]||'-',v:cs[r2]});
      K.p2[cm-1]=cs;K.f2[cm-1]=fs;
    }else{
      const v=O.p3[cg-1]||'';const old=K.p3[cm-1];
      K.p3[cm-1]=v;K.f3=sc(K.f3,cm-1,O.f3[cg-1]||'0');
      if(String(old==null?'':old)!==v)ch.push({key,p:3,q:cm,old:old||'-',v});
    }
  });
  return ch;
}
/* gọi mỗi khi bài thi được lưu / nhập mapping / nhập file / quét QR ánh xạ */
function gocSync(e){
  if(!e)return[];
  if(!gocRaw(e)){delete e.orig;return[]}
  if(e.mapOff)return[];
  if(e.map.goc)e.orig=gocOrigFromMap(e);
  else if(!e.orig||gocEmpty(e.orig)){const r=gocFromCodes(e);e.orig=r.orig;if(r.conflicts.length)GOC_CONF=r.conflicts}
  return gocRecalc(e);
}
var GOC_CONF=null;

/* lưu từ màn ĐỀ GỐC */
function gocSave(){
  const e=ex();if(!e||!gocHas(e)||!KE)return;
  e.orig=fixK(JSON.parse(JSON.stringify(KE.k)));
  if(e.map.goc)e.map.goc=gocToMap(e);
  const ch=gocRecalc(e);
  KE.dirty=0;save();go('vKey');
  const dis=s=>String(s).replace(/D/g,'Đ');
  const lines=ch.slice(0,25).map(c=>c.p==1?'Mã '+c.key+' câu '+c.q+': '+c.old+' → '+c.v:c.p==2?'Mã '+c.key+' câu '+c.q+'('+'abcd'[c.i]+'): '+dis(c.old)+' → '+dis(c.v):'Mã '+c.key+' câu '+c.q+': '+c.old+' → '+c.v);
  alert(ch.length?'Đã cập nhật '+ch.length+' đáp án ở các mã đề:\n'+lines.join('\n')+(ch.length>25?'\n…':''):'Đã lưu đề gốc. Không có đáp án mã đề nào thay đổi.');
}

/* ngôi sao ở từng dòng câu trong Thống kê mã đề -> câu tương ứng trong đề gốc */
function gocStar(made,p,q,i){
  const e=ex();if(!gocHas(e))return'';
  const m=e.map.rows.find(r=>nzc(r[0])==nzc(made)&&r[1]==p&&r[2]==q+1);
  if(!m)return'';
  let j='';
  if(p==2){const hv=(m[4]||'').toLowerCase();j=hv.length===4?'abcd'.indexOf(hv[i]):i;if(j<0)j=i}
  return `<button type="button" class="gst" data-p="${p}" data-g="${m[3]-1}" data-i="${p==2?j:''}" title="Xem câu tương ứng trong đề gốc" aria-label="Xem câu tương ứng trong đề gốc">★</button>`;
}

/* ---------- giao diện ---------- */
(function(){
  const st=document.createElement('style');
  st.textContent='.gst{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin-left:6px;border-radius:50%;border:1.5px solid #c9a227;background:#fff8dc;color:#b8860b;font-size:12px;line-height:1;padding:0;cursor:pointer;vertical-align:middle}.str.ghl{outline:2px solid #c9a227;background:#fff8dc}.kc.goc{border-color:#c9a227}.kc .lkb{margin-left:auto}';
  document.head.appendChild(st);
})();

const _gocVKey=R.vKey;
R.vKey=()=>{
  _gocVKey();
  const e=ex();if(!e)return;
  const kb=$('#kb');
  kb.querySelectorAll('.kc[data-k]').forEach(el=>{if(gocLocked(e,el.dataset.k))el.insertAdjacentHTML('beforeend','<span class="lkb">🔒</span>')});
  if(gocHas(e)&&e.orig&&!gocEmpty(e.orig))kb.insertAdjacentHTML('afterbegin','<div class="kc goc" data-k="__goc"><span>Đề gốc</span><span>★</span></div>');
  else if(gocHas(e)&&!Object.keys(e.codes).length)kb.insertAdjacentHTML('afterbegin','<div class="kc goc" data-k="__goc"><span>Đề gốc</span><span>★</span></div>');
};

const _gocOpenKE=openKE;
openKE=function(orig){
  const e=ex();if(!e)return;
  if(orig==='__goc'){
    if(!gocHas(e)||LOCK())return;
    if(!e.orig)e.orig=gocFromCodes(e).orig;
    KE={orig:'__goc',k:fixK(JSON.parse(JSON.stringify(e.orig))),cols:0,code:[],tab:'a',dirty:0};
    go('vKeyEd');return;
  }
  if(orig!=null&&gocLocked(e,orig))return alert('Đáp án mã đề '+orig+' được tính từ Đề gốc (bài có mapping). Hãy sửa ở mục ĐỀ GỐC.');
  if(orig==null&&gocHas(e)&&e.orig)return alert('Bài có ánh xạ: đáp án mã đề lấy theo Đề gốc, không thêm thủ công.');
  return _gocOpenKE(orig);
};

const _gocRenderKE=renderKE;
renderKE=function(){
  const isG=!!(KE&&KE.orig==='__goc');
  if(isG)KE.tab='a';
  _gocRenderKE();
  const mt=document.querySelector('#vKeyEd .kt[data-t="m"]');
  if(mt)mt.style.display=isG?'none':'';
  if(isG)$('#kecode').textContent='ĐỀ GỐC';
};

const _gocKes=$('#kes').onclick;
$('#kes').onclick=function(ev){
  if(KE&&KE.orig==='__goc'){if(LOCK())return;gocSave();return}
  return _gocKes.call(this,ev);
};

/* bấm ngôi sao ở dòng câu của mã đề -> mở Thống kê đề gốc và tô sáng đúng câu */
document.addEventListener('click',ev=>{
  const b=ev.target.closest&&ev.target.closest('.gst');if(!b)return;
  ev.stopPropagation();ev.preventDefault();
  if(b.dataset.mk!==undefined){
    const md=document.querySelector('#md');if(md){md.hidden=true;md.innerHTML='';md.onclick=null}
    const cq=+b.dataset.cq,ci=b.dataset.i===''?null:+b.dataset.i;
    STM=b.dataset.mk;const sel2=document.querySelector('#stmd');if(sel2)sel2.value=STM;
    R.vStat2();
    const el2=document.querySelector('#st2 .qq[data-p="'+(+b.dataset.p)+'"][data-q="'+cq+'"]'+(ci==null?'':'[data-i="'+ci+'"]'));
    const row2=el2&&el2.closest('.str');if(row2){row2.classList.add('ghl');row2.scrollIntoView({block:'center'})}
    return;
  }
  const p=+b.dataset.p,g=+b.dataset.g,i=b.dataset.i===''?null:+b.dataset.i;
  STM='__goc';const sel=document.querySelector('#stmd');if(sel)sel.value='__goc';
  R.vStat2();
  const el=document.querySelector('#st2 .qq[data-p="'+p+'"][data-q="'+g+'"]'+(i==null?'':'[data-i="'+i+'"]'));
  const row=el&&el.closest('.str');
  if(row){row.classList.add('ghl');row.scrollIntoView({block:'center'})}
},true);

/* ---------- xuất mapping.csv (có đề gốc) ---------- */
function gocMapRows(e){
  const clean=s=>String(s==null?'':s).replace(/-/g,'');
  const show2=s=>clean(s).replace(/D/g,'Đ');
  return e.map.rows.map(([ma,p,cm,cg,hv])=>{
    const K=e.codes[gocKeyOf(e,ma)];
    let dm='',dg='';
    if(K){dm=p==1?clean(K.p1[cm-1]):p==2?show2(K.p2[cm-1]):(K.p3[cm-1]||'')}
    if(e.orig){dg=p==1?clean(e.orig.p1[cg-1]):p==2?show2(e.orig.p2[cg-1]):(e.orig.p3[cg-1]||'')}
    return [String(ma),String(p),String(cm),String(cg),hv||'',dm,dg];
  });
}
const GOC_MAP_HEAD=['ma_de','phan','cau_ma_de','cau_goc','hoan_vi_y','dap_an_ma_de','dap_an_goc'];
function gocExportCsv(e){
  const esc=v=>{v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  return [GOC_MAP_HEAD.join(',')].concat(gocMapRows(e).map(r=>r.map(esc).join(','))).join('\n')+'\n';
}
/* bảng ánh xạ dạng mảng để ghi sheet "Đề gốc" trong file Excel (cột số để dạng số) */
function gocMapAoa(e){
  return [GOC_MAP_HEAD].concat(gocMapRows(e).map(r=>[r[0],+r[1],+r[2],+r[3],r[4],r[5],r[6]]));
}
/* file Excel đáp án = sheet "Trống" + "Mã đề" + "Đề gốc" (như file mẫu) */
async function gocWrapXlsx(e,raw){
  if(!window.XLSX)await loadJs(XL);
  const u8=raw instanceof Uint8Array?raw:new Uint8Array(await raw.arrayBuffer());
  const wb=XLSX.read(u8,{type:'array'});
  const i=wb.SheetNames.indexOf('Đáp án');
  if(i>=0){wb.SheetNames[i]='Mã đề';wb.Sheets['Mã đề']=wb.Sheets['Đáp án'];delete wb.Sheets['Đáp án']}
  /* chỉ xuất sheet Đề gốc khi ánh xạ đang BẬT; đã tắt ánh xạ thì file xuất như bài không có mapping */
  if(gocOn(e)){wb.SheetNames.push('Đề gốc');wb.Sheets['Đề gốc']=XLSX.utils.aoa_to_sheet(gocMapAoa(e))}
  return new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function gocShareMap(){
  const e=ex();if(!gocRaw(e))return;
  const name='mapping_'+String(e.na||'bai').replace(/[\\/:*?"<>|]/g,'_')+'.csv';
  saveFile(name,new Blob(['\ufeff'+gocExportCsv(e)],{type:'text/csv;charset=utf-8'}));
}

/* ---------- nút ngôi sao bật/tắt ánh xạ trên thanh menu Đáp án ---------- */
function gocHdrBtn(){
  const e=ex();if(!gocRaw(e))return'';
  const on=gocOn(e);
  return `<button id="hmap" title="${on?'Ánh xạ: đang bật (bấm để tắt)':'Ánh xạ: đang tắt (bấm để bật)'}" style="opacity:${on?1:.4}"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg></button>`;
}
document.addEventListener('click',async ev=>{
  const b=ev.target.closest&&ev.target.closest('#hmap');if(!b)return;
  ev.stopPropagation();ev.preventDefault();
  const e=ex();if(!gocRaw(e))return;
  if(gocOn(e)){
    e.mapOff=true;save();hdrSync('vKey');R.vKey();
    alert('Đã tắt ánh xạ cho bài này. Đáp án mã đề có thể sửa tay như bài không có mapping.');
    return;
  }
  if(Object.keys(e.codes).length&&!(await appConfirm('Bật ánh xạ sẽ tính lại đáp án mã đề theo Đề gốc; các đáp án đã sửa tay sẽ bị ghi đè. Tiếp tục?')))return;
  delete e.mapOff;
  const ch=gocSync(e);save();hdrSync('vKey');R.vKey();
  alert('Đã bật ánh xạ.'+(ch.length?'\nĐã cập nhật '+ch.length+' đáp án theo Đề gốc.':''));
},true);

/* ===================== Nhập / xuất ánh xạ bằng QR (định dạng AX2) =====================
   AX2~<id>~<k>/<n>~<rg>~<đề gốc>~<mã>.<P1>.<P2>.<P3>|<mã>.<...>
   - đề gốc: P1 (1 ký tự/câu) . P2 (4 ký tự/câu, Đ/S) . P3 (các đáp án cách nhau bằng _)
   - P1, P2: mỗi câu 2 ký tự = [chỉ số câu gốc, chỉ số hoán vị]; P3: mỗi câu 1 ký tự = [chỉ số câu gốc]
   - chỉ số ký tự lấy theo bảng A2A (0-9a-zA-Z); hoán vị lấy theo thứ tự liệt kê ABCD / abcd */
var AX2_PER_PART=3; /* số mã đề tối đa mỗi ảnh QR: 3 -> QR phiên bản 12 (dễ quét, ít ảnh) */
var A2A='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function a2Perms(s){const out=[];(function f(a,b){if(!b.length){out.push(a);return}for(let i=0;i<b.length;i++)f(a+b[i],b.slice(0,i)+b.slice(i+1))})('',s);return out}
var A2P1=a2Perms('ABCD'),A2P2=a2Perms('abcd');

function ax2Parse(t){
  const h=String(t).trim().split('~');
  if(h[0]!=='AX2'||h.length<6)throw new Error('Đây không phải mã QR ánh xạ.');
  const kn=h[2].split('/'),k=+kn[0],n=+kn[1];
  if(!(k>=1&&n>=k))throw new Error('Mã QR ánh xạ bị lỗi (số phần).');
  const gp=h[4].split('.'),P1=gp[0]||'',P2=gp[1]||'',P3=(gp[2]||'').split('_');
  const goc={};
  for(let q=0;q<P1.length;q++){const c=P1[q];if(c&&c!=='-')goc['1|'+(q+1)]=gocNorm(c,1)}
  for(let q=0;q*4<P2.length;q++){const s=P2.slice(q*4,q*4+4);if(s.length===4&&s!=='----')goc['2|'+(q+1)]=gocNorm(s,2)}
  P3.forEach((x,q)=>{if(x&&x!=='-')goc['3|'+(q+1)]=gocNorm(x,3)});
  const rows=[];
  h[5].split('|').forEach(rec=>{
    const f=rec.split('.'),ma=f[0],s1=f[1]||'',s2=f[2]||'',s3=f[3]||'';
    for(let i=0;2*i<s1.length;i++){
      const cg=A2A.indexOf(s1[2*i])+1,pi=A2A.indexOf(s1[2*i+1]);
      if(cg<1||pi<0||pi>=A2P1.length)throw new Error('Mã QR ánh xạ bị lỗi (mã '+ma+').');
      rows.push([ma,1,i+1,cg,A2P1[pi]]);
    }
    for(let i=0;2*i<s2.length;i++){
      const cg=A2A.indexOf(s2[2*i])+1,pi=A2A.indexOf(s2[2*i+1]);
      if(cg<1||pi<0||pi>=A2P2.length)throw new Error('Mã QR ánh xạ bị lỗi (mã '+ma+').');
      rows.push([ma,2,i+1,cg,A2P2[pi]]);
    }
    for(let i=0;i<s3.length;i++){
      const cg=A2A.indexOf(s3[i])+1;
      if(cg<1)throw new Error('Mã QR ánh xạ bị lỗi (mã '+ma+').');
      rows.push([ma,3,i+1,cg,'']);
    }
  });
  if(!rows.length)throw new Error('Mã QR ánh xạ không có dữ liệu.');
  return {id:h[1],k,n,rg:h[3],goc,rows,gs:h[4]};
}

/* tạo các chuỗi QR (mỗi chuỗi = 1 phần, chứa đề gốc + tối đa AX2_PER_PART mã đề) */
function ax2Build(e,idOverride){
  if(!gocRaw(e))throw new Error('Bài chưa có ánh xạ.');
  const rows=e.map.rows,O=e.orig||(e.map.goc?gocOrigFromMap(e):null);
  const codes=[...new Set(rows.map(r=>String(r[0])))].sort((a,b)=>(+a)-(+b));
  let gp1='',gp2=[],gp3=[];
  for(let q=1;q<=e.n1;q++){const c=O&&O.p1[q-1];gp1+=(c&&c!=='-')?c:'-'}
  for(let q=1;q<=e.n2;q++){const s=O&&O.p2[q-1];gp2.push(s&&s!=='----'?s.replace(/D/g,'Đ'):'----')}
  for(let q=1;q<=e.n3;q++){const s=O&&O.p3[q-1];gp3.push(s?String(s).replace(/\./g,','):'-')}
  const goc=[gp1,gp2.join(''),gp3.join('_')].join('.');
  const chunks=[];for(let i=0;i<codes.length;i+=AX2_PER_PART)chunks.push(codes.slice(i,i+AX2_PER_PART));
  const id=idOverride||Math.random().toString(36).slice(2,6).padEnd(4,'0');
  const rg=codes[0]+'-'+codes[codes.length-1];
  return chunks.map((cs,idx)=>{
    const recs=cs.map(ma=>{
      const R2=rows.filter(r=>String(r[0])===ma);
      const enc=(ph,n,two)=>{
        let s='';
        for(let q=1;q<=n;q++){
          const r=R2.find(x=>+x[1]===ph&&+x[2]===q);
          if(!r)throw new Error('Thiếu ánh xạ: mã '+ma+' phần '+ph+' câu '+q+'.');
          s+=A2A[+r[3]-1];
          if(two){
            const perms=ph==1?A2P1:A2P2,hv=ph==1?String(r[4]).toUpperCase():String(r[4]).toLowerCase();
            const pi=perms.indexOf(hv);
            if(pi<0)throw new Error('Hoán vị không hợp lệ: mã '+ma+' phần '+ph+' câu '+q+'.');
            s+=A2A[pi];
          }
        }
        return s;
      };
      return ma+'.'+enc(1,e.n1,true)+'.'+enc(2,e.n2,true)+'.'+enc(3,e.n3,false);
    }).join('|');
    return {t:['AX2',id,(idx+1)+'/'+chunks.length,rg,goc,recs].join('~'),codes:cs};
  });
}

/* áp ánh xạ vào bài đang mở (dùng chung cho nhập CSV/Excel/QR). Trả về thông báo, hoặc null nếu huỷ */
async function gocApplyMap(m){
  const e=ex();if(!e)throw new Error('Chưa mở bài thi.');
  if(gocRaw(e)&&!(await appConfirm('Thay ánh xạ hiện có của bài này bằng ánh xạ mới?')))return null;
  e.map=m;delete e.mapOff;
  const ch=gocSync(e);save();hdrSync('vKey');R.vKey();
  return 'Đã nhập ánh xạ: '+m.rows.length+' dòng'+(m.goc?' (có đề gốc)':' (không có đề gốc, suy từ đáp án mã đề đã nhập)')+(ch.length?'\nĐã cập nhật '+ch.length+' đáp án theo đề gốc.':'');
}

/* nhận 1 mã QR AX2 (quét camera hoặc chọn ảnh). Ghép đủ các phần rồi mới nhập. */
var AX2S=null;
async function ax2Ingest(t){
  const p=ax2Parse(t),g=JSON.stringify(p.goc);
  if(AX2S&&AX2S.id===p.id&&AX2S.n===p.n&&AX2S.g!==g)throw new Error('Các phần QR này không cùng một ánh xạ.');
  if(!AX2S||AX2S.id!==p.id||AX2S.n!==p.n)AX2S={id:p.id,n:p.n,g,parts:{}};
  const miss=()=>{const a=[];for(let k=1;k<=p.n;k++)if(!AX2S.parts[k])a.push(k);return a.join(', ')};
  if(AX2S.parts[p.k])return {done:false,msg:'Phần '+p.k+'/'+p.n+' đã quét rồi. Còn thiếu: '+miss()+'.'};
  AX2S.parts[p.k]=p;
  const got=Object.keys(AX2S.parts).length;
  if(got<p.n)return {done:false,msg:'Đã nhận phần '+p.k+'/'+p.n+'. Còn thiếu: '+miss()+' ('+got+'/'+p.n+').'};
  const seen=new Set(),rows=[];
  Object.values(AX2S.parts).forEach(pp=>pp.rows.forEach(r=>{const k=r[0]+'|'+r[1]+'|'+r[2];if(!seen.has(k)){seen.add(k);rows.push(r)}}));
  const m={fn:'QR ánh xạ '+p.id,rows,goc:p.goc};
  AX2S=null;
  return {done:true,msg:(await gocApplyMap(m))||''};
}

/* xuất QR ánh xạ: mỗi phần 1 ảnh PNG */
async function shareMapQr(e){
  let parts;try{parts=ax2Build(e)}catch(x){return alert(x.message)}
  const name=String(e.name||'bai').replace(/[\\\/:*?"<>|]/g,'_');
  for(let i=0;i<parts.length;i++){
    const q=qrMake(parts[i].t);
    const n=q.getModuleCount(),sc=Math.max(6,Math.floor(720/(n+8))),W=(n+8)*sc,fs=Math.max(14,Math.round(W/28)),H=W+fs*3;
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.fillStyle='#000';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))cx.fillRect((c+4)*sc,(r+4)*sc,sc,sc);
    cx.textAlign='center';cx.font='600 '+fs+'px system-ui,sans-serif';
    cx.fillText(('Ánh xạ · '+(e.name||'Bài')).slice(0,60),W/2,W+fs*0.4);
    cx.font=Math.round(fs*0.85)+'px system-ui,sans-serif';
    cx.fillText('Phần '+(i+1)+'/'+parts.length+' · mã đề: '+parts[i].codes.join(', '),W/2,W+fs*1.7);
    const blob=await new Promise(ok=>cv.toBlob(ok,'image/png'));
    if(!blob)return alert('Không tạo được ảnh QR.');
    await sendBlob('QR_anhxa_'+name+'_'+(i+1)+'-'+parts.length+'.png',blob);
  }
}

/* tên sheet không phân biệt dấu/hoa thường/khoảng trắng: "Đề gốc", "de_goc", "De goc" đều là "degoc" */
function gocNameKey(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[\s_\-]+/g,'')}

/* ---------- Nhập từ mapping (csv, hoặc sheet "Đề gốc" của file Excel) ---------- */
document.addEventListener('change',async ev=>{
  if(ev.target.id!=='fmap')return;
  const f=ev.target.files[0];ev.target.value='';if(!f)return;
  if(LOCK())return;
  try{
    let text;
    if(/\.xlsx?$/i.test(f.name)){
      if(!window.XLSX)await loadJs(XL);
      const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});
      const nm=wb.SheetNames.find(n=>gocNameKey(n)==='degoc');
      if(!nm)throw new Error('File Excel không có sheet "Đề gốc".');
      text=XLSX.utils.sheet_to_csv(wb.Sheets[nm]);
    }else text=await f.text();
    const msg=await gocApplyMap(mapParse(text,f.name));
    if(msg)alert(msg);
  }catch(err){alert(err.message)}
},false);
