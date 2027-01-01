/* ===== v4: CÀI ĐẶT ===== */
const SECOPT=[0,.5,1,1.5,2,2.5,3,4,5];
R.vSettings=()=>{};
function setDlg(title,note,opts,cur,onPick){const m=$('#md');
 m.innerHTML=`<div class="mb"><h3 style="margin:0 0 4px;font-weight:500;font-size:22px">${title}</h3>${note?`<div class="mu" style="margin-bottom:6px">${note}</div>`:''}${opts.map(o=>`<label class="sro"><input type="radio" name="sdo"${o[0]===cur?' checked':''}><span>${o[2]?`<b>${o[1]}</b><div class="mu">${o[2]}</div>`:o[1]}</span></label>`).join('')}<div style="text-align:right"><button class="btn g" id="sdx" style="display:inline-block;margin:6px 0 0;border:0">HỦY</button></div></div>`;m.hidden=false;
 const cl=()=>{m.hidden=true;m.innerHTML='';m.onclick=null};$('#sdx').onclick=cl;m.onclick=ev=>{if(ev.target==m)cl()};
 m.querySelectorAll('.sro').forEach((l,i)=>l.onclick=ev=>{ev.preventDefault();cl();onPick(opts[i][0])})}

/* xem lại */
let DET=null,DI=null;
let LS={k:'sbd',d:1},ORD=[],LF='',RF='',SHM=false;
const sv=r=>r.sbd===''?Infinity:/^\d+$/.test(r.sbd)?+r.sbd:1e15,cmp=(x,y)=>x<y?-1:x>y?1:0;
let srt=(e,s)=>e.res.map(r=>({r,w:warns(e,r).length,g:grade(e,r)})).sort((a,b)=>{
 if(s.k=='w'){const c=((b.w>0)-(a.w>0))*s.d;return c||cmp(sv(a.r),sv(b.r))||a.r.ts-b.r.ts}
 if(s.k=='score'){const f=t=>t.g?t.g.t:null,x=f(a),y=f(b);if(x===null||y===null)return cmp(x===null,y===null)||cmp(sv(a.r),sv(b.r))||a.r.ts-b.r.ts;return cmp(x,y)*s.d||cmp(sv(a.r),sv(b.r))||a.r.ts-b.r.ts}
 if(s.k=='made'){const mv=t=>{t=String(t.r.made==null?'':t.r.made).trim();return t===''?Infinity:/^\d+$/.test(t)?+t:1e15},x=mv(a),y=mv(b);if(x===Infinity||y===Infinity)return cmp(x,y)||cmp(sv(a.r),sv(b.r))||a.r.ts-b.r.ts;return cmp(x,y)*s.d||cmp(sv(a.r),sv(b.r))||a.r.ts-b.r.ts}
 const x=sv(a.r),y=sv(b.r);if(x===Infinity||y===Infinity)return cmp(x,y)||a.r.ts-b.r.ts;return cmp(x,y)*s.d||a.r.ts-b.r.ts});
R.vList=()=>{const e=ex(),ks=Object.keys(e.codes);const sm=$('#lsm'),sr=$('#lsr2');if(sm){const mk=[...ks];e.res.forEach(r=>{const m=String(r.made||'').trim();if(m&&!mk.includes(m))mk.push(m)});const hasN=e.res.some(r=>!(r.made&&e.codes[r.made]));if(LF!==''&&LF!='__none'&&!mk.includes(LF))LF='';if(LF=='__none'&&!hasN)LF='';sm.innerHTML='<option value="">Mã đề: Tất cả</option>'+mk.map(k=>`<option value="${esc(k)}"${LF===k?' selected':''}>Mã đề: ${esc(k)}</option>`).join('')+(hasN?`<option value="__none"${LF=='__none'?' selected':''}>(Chưa có mã đề)</option>`:'')}if(sr){const ns=rmNames(e),hasRN=e.res.some(r=>!rmFmt(r.room));if(RF!==''&&RF!='__none'&&!ns.includes(RF))RF='';if(RF=='__none'&&!hasRN)RF='';sr.innerHTML='<option value="">Số phòng: Tất cả</option>'+ns.map(k=>`<option value="${esc(k)}"${RF===k?' selected':''}>${esc(k)} (${rmCnt(e,k)})</option>`).join('')+(hasRN?`<option value="__none"${RF=='__none'?' selected':''}>(Chưa có phòng)</option>`:'')}let rows=srt(e,LS);if(LF!=='')rows=rows.filter(x=>LF=='__none'?!(x.r.made&&e.codes[x.r.made]):String(x.r.made||'')==LF);if(RF!=='')rows=rows.filter(x=>RF=='__none'?!rmFmt(x.r.room):rmFmt(x.r.room)==RF);const lq=nrm($('#lsq').value.trim());if(lq)rows=rows.filter(x=>nrm(dn(e,x.r)+' '+(x.r.sbd||'')).includes(lq));if(QF)rows=rows.filter(x=>{if(!x.g)return false;const f=qfX(x.r);return !!f&&!!(f.p==1?x.g.o1[f.q]:f.p==2?(x.g.o2[f.q]||[])[f.i]:x.g.o3[f.q])===QF.ok});ORD=rows.map(x=>x.r.id);
 const wi='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M1 21h22L12 2z" fill="#ffc400"/><path d="M11 10h2v5h-2zM11 16.5h2v2h-2z" fill="#fff"/></svg>';
 $('#ls').innerHTML=rows.length?rows.map(({r,w,g})=>QF?qfRow(e,r):`<div class="vrc" data-id="${r.id}"><div class="vl"><span class="vwi">${w?wi:''}</span><span class="vn">${esc(dn(e,r)||'(Trống)')}</span></div><div class="vr"><div><span>SBD:</span><b>${esc(r.sbd||'(Trống)')}</b></div><div><span>Mã đề:</span><b>${r.made&&e.codes[r.made]?esc(r.made):'(chưa có)'}</b></div><div><span>Điểm:</span><b class="vs">${g?fmt(g.t):'(chưa chấm)'}</b></div>${rmFmt(r.room)?`<div><span>Phòng:</span><b style="min-width:0;overflow-wrap:anywhere;text-align:right">${esc(rmFmt(r.room))}</b></div>`:''}</div>${sgRow(e,r)}</div>`).join(''):`<p class="mu" style="text-align:center;margin-top:30px">${e.res.length?((lq||LF!==''||RF!=='')?'Không có học sinh phù hợp.':'Không có phiếu nào khớp bộ lọc hiện tại.'):'Chưa có bài nào được quét.'}</p>`;if(QF)$('#ls').insertAdjacentHTML('afterbegin',qfLab(rows.length))};
const rr=()=>ex().res.find(r=>r.id==DET);
R.vDet=()=>{const e=ex(),r=rr();DI=null;const pi=ORD.indexOf(DET);$('#pos').textContent=pi<0?'':(pi+1)+'/'+ORD.length;
 fillDpp(e,r);$('#dsbd').value=r.sbd;$('#droom').value=rmFmt(r.room);$('#dname').value=dn(e,r);{const ks=Object.keys(e.codes),mo=!r.made||ks.includes(r.made)?ks:[...ks,r.made];$('#dmad').innerHTML='<option value="">— chưa chọn —</option>'+mo.map(k=>`<option ${k==r.made?'selected':''}>${k}</option>`).join('')}
 let h=`<label class="f">Phần I (${e.n1} câu)</label>`;
 for(let q=0;q<e.n1;q++)h+=`<div class="qr"><b class="qn" data-p="1" data-q="${q}">${q+1}</b>`+'ABCD'.split('').map(l=>`<button class="cb" data-q="${q}" data-l="${l}">${l}</button>`).join('')+'</div>';
 h+='<label class="f">Phần II</label>';
 for(let q=0;q<e.n2;q++)for(let i=0;i<4;i++)h+=`<div class="qr"><b class="qn" data-p="2" data-q="${q}" data-r="${i}">${q+1}${'abcd'[i]}</b><button class="cb" data-q="${q}" data-r="${i}" data-v="D">Đ</button><button class="cb" data-q="${q}" data-r="${i}" data-v="S">S</button></div>`;
 h+='<label class="f">Phần III</label>';
 for(let q=0;q<e.n3;q++)h+=`<div class="qr"><b class="qn" data-p="3" data-q="${q}">${q+1}</b><input class="e3" data-q="${q}" value="${r.p3[q]=='*'?'':r.p3[q]}" placeholder="VD -1,5" style="border:2px solid var(--ac);border-radius:10px"></div>`;
 $('#ed').innerHTML=h;
 sync();
 document.querySelectorAll('.e2').forEach(i=>i.oninput=()=>{r.p2[i.dataset.q]=i.value.toUpperCase().replace(/[ĐÐ]/g,'D').replace(/[^DS*-]/g,'-').padEnd(4,'-').slice(0,4);upd()});
 document.querySelectorAll('.e3').forEach(i=>i.oninput=()=>{r.p3[i.dataset.q]=i.value;manKey(r,'3.'+i.dataset.q);sync();upd()});
 idbGet(r.id).then(u=>{if(!u){upd();return}const im=new Image();im.onload=()=>{DI=im;upd()};im.src=u});upd()};
function layFor(e,r){const p=S.papers.find(x=>x.id==((r&&r.pid)||(e&&e.type)));setLayout(p&&p.lay?layOf(p,modeOf(p,e)):null)}
function fillDpp(e,r){const cur=S.papers.find(x=>x.id==(r.pid||e.type)),L=S.papers.filter(q=>q.lay&&(!cur||q.md==cur.md)),s=$('#dpp');
 $('#dppw').hidden=L.length<2;s.innerHTML=L.map(q=>`<option value="${q.id}"${cur&&q.id==cur.id?' selected':''}>${esc(q.name)}</option>`).join('');
 s.onchange=()=>rereadPaper(s.value)}
async function rereadPaper(pid,keep){if(LOCK())return;const e=ex(),r=rr(),q=S.papers.find(x=>x.id==pid);if(!q||!q.lay)return;
 const nm=manN(r);if(keep===undefined)keep=nm?(await appConfirm('Phiếu này có '+nm+' câu đã được sửa tay.\n\nBấm Đồng ý để GIỮ các câu đã sửa tay (khuyên dùng).\nBấm Huỷ để đọc lại toàn bộ theo phiếu mới (xoá các câu sửa tay).')):false;
 const u=await idbGet(r.id);if(!u){alert('Không còn ảnh phiếu để đọc lại.');return fillDpp(e,r)}
 try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);
  setLayout(layOf(q,modeOf(q,e)));const o=proc(c);if(!o){layFor(e,r);alert('Không đọc lại được ảnh này theo phiếu "'+q.name+'".');return fillDpp(e,r)}
  const old=manOld(r);Object.assign(r,decode(o.vals,NDP().t));r.pid=q.id;r.full=o.full?1:0;const km=keep&&nm?keepMan(r,old):(delete r.me,null);
  if(o.full){const h=hdRes(e,decHd(o.vals.hd,NDP().t));r.hs=h.hs;r.hm=h.hm;if(!r.sbd)r.sbd=h.sbd;if(!r.made)r.made=h.made}
  idbSet(r.id,o.base.toDataURL('image/jpeg',.7));save();R.vDet();if(km&&km.drop)alert('Đã giữ '+km.ok+' câu sửa tay. '+km.drop+' câu không áp dụng được vì phiếu mới có ít câu hơn.')}catch(x){layFor(e,r);alert('Lỗi khi đọc lại ảnh.')}}

$('#ed').onclick=ev=>{const b=ev.target.closest('.cb');if(!b)return;if(LOCK())return;const r=rr(),d=b.dataset,q=+d.q;
 if(d.l){r.p1=sc(r.p1,q,r.p1[q]==d.l?'-':d.l);manKey(r,'1.'+q)}else{const i=+d.r;r.p2[q]=sc(r.p2[q],i,r.p2[q][i]==d.v?'-':d.v);manKey(r,'2.'+q+'.'+i)}
 sync();upd()};
$('#dmanx').onclick=async()=>{if(LOCK())return;const r=rr(),e=ex(),pid=r.pid||e.type;if(!S.papers.find(x=>x.id==pid&&x.lay))return alert('Không có phiếu mẫu để đọc lại.');if(!(await appConfirm('Xoá '+manN(r)+' câu đã sửa tay và đọc lại phiếu này theo kết quả của máy?')))return;rereadPaper(pid,false)};
$('#dsbd').oninput=ev=>{const r=rr(),e=ex();r.sbd=ev.target.value.trim();if(!r.name)$('#dname').value=lookup(e,r.sbd);{const rm=stuRoom(e,r.sbd);if(rm){r.room=rm;$('#droom').value=rm}}upd()};
$('#droom').oninput=ev=>{const r=rr();if(!r)return;r.room=rmFmt(ev.target.value);saveSoon()};
$('#droom').onchange=ev=>{const r=rr();if(!r)return;ev.target.value=r.room=rmFmt(ev.target.value);save()};
$('#dsbd').onfocus=()=>{$('#dsbd').dataset.prev=rr().sbd||''};$('#dsbd').onchange=()=>stuFill();
$('#dname').oninput=ev=>{rr().name=ev.target.value.trim();saveSoon()};
$('#dname').onchange=()=>stuFill();
$('#dmad').onchange=e=>{rr().made=e.target.value;upd()};
$('#dd').onclick=async()=>{if(LOCK())return;if(await appConfirm('Xoá bài này?')){const e=ex();idbDel(DET);e.res=e.res.filter(r=>r.id!=DET);save();go('vList')}};
function dline(e,g){
 const w1=[],w3=[];for(let q=0;q<e.n1;q++)if(!g.o1[q])w1.push(q+1);for(let q=0;q<e.n3;q++)if(!g.o3[q])w3.push(q+1);
 const p2=g.o2.map(a=>a.filter(Boolean).length+'/4').join(' , ');
 return `Phần I (${e.n1-w1.length}/${e.n1}) = ${fmt(g.s1)}<br>Phần II (${p2}) = ${fmt(g.s2)}<br>Phần III (${e.n3-w3.length}/${e.n3}) = ${fmt(g.s3)}`}


$('#cv').onclick=ev=>{if(!DI||LOCK())return;const e=ex(),r=rr(),b=$('#cv').getBoundingClientRect(),X=(ev.clientX-b.left)*1010/b.width,Y=(ev.clientY-b.top)*$('#cv').height/b.height-(r.full?OFF:0);
 let best=null,bd=14;const t=(p,f)=>{const d=Math.hypot(p[0]-X,p[1]-Y);if(d<bd){bd=d;best=f}};
 for(let q=0;q<e.n1;q++)for(let c=0;c<4;c++)t(P1(q,c),()=>{const L='ABCD'[c];r.p1=sc(r.p1,q,r.p1[q]==L?'-':L);manKey(r,'1.'+q)});
 for(let q=0;q<e.n2;q++)for(let i=0;i<4;i++)for(let s=0;s<2;s++)t(P2(q,i,s),()=>{const L=s?'S':'D';r.p2[q]=sc(r.p2[q],i,r.p2[q][i]==L?'-':L);manKey(r,'2.'+q+'.'+i)});
 if(best){best();sync();upd()}};

/* thống kê */
R.vStat=()=>{const e=ex(),L=e.res.map(r=>grade(e,r)).filter(Boolean);
 if(!L.length){$('#st').innerHTML='<p class="mu">Chưa có bài nào để thống kê.</p>';return}
 const tot=(e.t1+e.p2[3]*e.n2+e.t3)||10,hs=L.map(g=>Math.round(g.t/tot*1000)),ts=hs.map(h=>h/100),N=L.length;
 /* 5 mức xếp loại: [tên, khoảng điểm, điều kiện, màu] */
 const T=[['Xuất sắc','9,0 – 10,0',t=>t>=9,'#2e7d32'],['Giỏi','8,0 – 8,9',t=>t>=8,'#7cb342'],['Khá','6,5 – 7,9',t=>t>=6.5,'#fbc02d'],['Trung bình','5,0 – 6,4',t=>t>=5,'#fb8c00'],['Yếu / Kém','Dưới 5,0',()=>true,'#c2185b']];
 const cnt=T.map(()=>0);hs.forEach(h=>cnt[T.findIndex(x=>x[2](h/100))]++);
 const pc=n=>fmt(Math.round(n/N*1000)/10)+'%';
 const tbl=`<table><tr><th>Khoảng điểm</th><th>Số lượng</th><th>Tỷ lệ</th><th>Phân loại</th></tr>`+T.map((t,i)=>`<tr><td>${t[1]}</td><td>${cnt[i]}</td><td>${pc(cnt[i])}</td><td><span style="display:inline-block;width:12px;height:12px;background:${t[3]};border-radius:3px;margin-right:6px"></span>${t[0]}</td></tr>`).join('')+`<tr><td><b>Tổng</b></td><td><b>${N}</b></td><td><b>100%</b></td><td>—</td></tr></table>`;
 const mx=Math.max(...cnt,1),BX=112,BW=220,RH=34;
 const bars=T.map((t,i)=>{const y=5+i*RH,w=cnt[i]/mx*BW;return`<text x="${BX-8}" y="${y+RH/2+4}" font-size="13" text-anchor="end" fill="currentColor">${t[1]}</text>`+(cnt[i]?`<rect x="${BX}" y="${y+6}" width="${w}" height="${RH-12}" rx="3" fill="${t[3]}"/>`:'')+`<text x="${BX+w+6}" y="${y+RH/2+4}" font-size="13" fill="currentColor">${cnt[i]} (${pc(cnt[i])})</text>`}).join('');
 const bar=`<svg viewBox="0 0 440 ${T.length*RH+10}" style="width:100%">${bars}</svg>`;
 const C=2*Math.PI*60;let acc=0,f0=0;
 const ring=cnt.map((n,i)=>{const fr=n/N,l=fr*C;let c=`<circle r="60" cx="90" cy="90" fill="none" stroke="${T[i][3]}" stroke-width="30" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-acc}" transform="rotate(-90 90 90)"/>`;
  if(fr>=.04){const a=(f0+fr/2)*2*Math.PI-Math.PI/2;c+=`<text x="${90+60*Math.cos(a)}" y="${90+60*Math.sin(a)}" font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#fff" stroke="rgba(0,0,0,.55)" stroke-width="2.5" paint-order="stroke">${pc(n)}</text>`}
  acc+=l;f0+=fr;return c}).join('');
 $('#st').innerHTML=`<h3 style="margin:0 0 4px">Tổng số bài: ${N}</h3>`+(e.res.length>N?`<div class="mu">(${e.res.length-N} bài chưa chấm được do thiếu mã đề hoặc đáp án)</div>`:'')+
 `<div style="margin:6px 0 12px"><b>Điểm (quy về thang 10)</b> - Trung bình: <b>${fmt(ts.reduce((a,b)=>a+b,0)/N)}</b> - Cao nhất: <b>${fmt(Math.max(...ts))}</b> - Thấp nhất: <b>${fmt(Math.min(...ts))}</b></div>`+
 `<div class="mu" style="margin:14px 0 6px;font-weight:600">Bảng phổ điểm</div>${tbl}`+
 `<div class="mu" style="margin:16px 0 6px;font-weight:600">Biểu đồ trực quan</div>${bar}`+
 `<div class="mu" style="margin:16px 0 6px;font-weight:600">Biểu đồ tròn</div><svg viewBox="0 0 180 180" style="width:min(70%,340px);display:block;margin:0 auto">${ring}</svg>`};

/* thống kê theo câu (mỗi mã đề): số bài chọn từng đáp án, % đúng; bấm số câu -> danh sách bài đúng/sai */
var STM='',QF=null;
const stKeys=e=>e?[...(gocOn(e)?['__goc']:[]),...Object.keys(e.codes)]:[];
function stSelHtml(){const e=S.cur&&ex(),ks=stKeys(e);if(!ks.includes(STM))STM=ks[0]||'';return`<select id="stmd">${ks.map(k=>`<option value="${esc(k)}"${k==STM?' selected':''}>${k=='__goc'?'ĐỀ GỐC':esc(k)}</option>`).join('')}</select>`}
function qfLab(n){const l=QF.p==1?'Phần I - câu '+(QF.q+1):QF.p==2?'Phần II - câu '+(QF.q+1)+'abcd'[QF.i]:'Phần III - câu '+(QF.q+1);return`<div class="mu" style="text-align:center;margin:2px 0 12px;font-weight:600">${QF.g?'ĐỀ GỐC':'Mã đề '+esc(QF.made)} · ${l} · Trả lời ${QF.ok?'đúng':'sai'}: ${n} bài</div>`}
