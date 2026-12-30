/* ===== KÍCH HOẠT OFFLINE: mã thiết bị + key ký số (ECDSA P-256), kiểm tra hoàn toàn trên máy ===== */
var LIC={ok:false,name:'',exp:0,err:''},LICN=0,LICMID='',LICREADY=null;
const LICPUB={"kty":"EC","x":"YiGxXbVCxob9I1Y6Afb9oSTINiy78x13vkIKJxCHDNo","y":"cohxMF9q0YIbdailXYlIFXAdwc7qDf6EOnspCC44k_0","crv":"P-256"},LICMAX=50,LK_MID='tncham_mid',LK_KEY='tncham_lic',LK_CNT='tncham_trial',LK_TS='tncham_ls';
 /* Kích hoạt vĩnh viễn cho mọi thiết bị */

const licB64u=b=>{let t='';new Uint8Array(b).forEach(c=>t+=String.fromCharCode(c));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const licUnb=t=>{t=String(t).replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const licNorm=t=>String(t||'').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');
const licFmtId=t=>String(t||'').replace(/(.{4})(?=.)/g,'$1-');
const licNum=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const licFmtDate=n=>{const t=String(n);return t.slice(6,8)+'/'+t.slice(4,6)+'/'+t.slice(0,4)};
const licDaysLeft=n=>{const t=String(n),d=new Date(+t.slice(0,4),+t.slice(4,6)-1,+t.slice(6,8),23,59,59);return Math.max(0,Math.ceil((d-Date.now())/86400000))};
async function licVerify(key){
 const m=/^CT1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(String(key||'').replace(/\s+/g,''));
 if(!m)return{err:'KEY không đúng định dạng (phải bắt đầu bằng CT1.). Hãy dán đủ cả chuỗi KEY.'};
 if(!(window.crypto&&crypto.subtle))return{err:'Thiết bị này không hỗ trợ kiểm tra KEY (thiếu WebCrypto).'};
 let ok=false;try{const pk=await crypto.subtle.importKey('jwk',LICPUB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pk,licUnb(m[2]),new TextEncoder().encode('CT1.'+m[1]))}catch(x){}
 if(!ok)return{err:'KEY không hợp lệ (sai chữ ký hoặc bị sửa/thiếu ký tự).'};
 let p;try{p=JSON.parse(new TextDecoder().decode(licUnb(m[1])))}catch(x){return{err:'KEY bị lỗi dữ liệu.'}}
 if(licNorm(p.m)!==LICMID)return{err:'KEY này được cấp cho thiết bị khác (mã '+licFmtId(licNorm(p.m))+'). Hãy gửi đúng mã thiết bị của máy này cho Admin.'};
 if(p.e){const ls=+localStorage.getItem(LK_TS)||0;if(Date.now()<ls-86400000)return{err:'Đồng hồ thiết bị đang bị chỉnh lùi so với lần dùng trước. Hãy chỉnh lại đúng ngày giờ.',p};
  if(licNum(new Date())>p.e)return{err:'KEY đã hết hạn ngày '+licFmtDate(p.e)+'. Hãy gửi mã thiết bị cho Admin để gia hạn.',p}}
 return{ok:true,p}}
function licTs(){try{const o=+localStorage.getItem(LK_TS)||0;if(Date.now()>o)localStorage.setItem(LK_TS,String(Date.now()))}catch(x){}}
async function licDevId(){try{const D=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Device;if(!D||!D.getId)return'';const r=await D.getId(),id=String(r&&(r.identifier||r.uuid)||'').trim();if(!id)return'';const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ChamThi|'+id))),A='0123456789ABCDEFGHJKMNPQRSTVWXYZ';let t='';for(let i=0;i<16;i++)t+=A[h[i]&31];return t}catch(x){return''}}
async function licInit(){
 try{let m=localStorage.getItem(LK_MID)||'';let b='';try{b=await idbGet('lic_mid')||''}catch(x){}
  if(!/^[0-9A-Z]{16}$/.test(m))m=/^[0-9A-Z]{16}$/.test(b)?b:'';
  if(!m){const A='0123456789ABCDEFGHJKMNPQRSTVWXYZ',r=crypto.getRandomValues(new Uint8Array(16));m=[...r].map(x=>A[x&31]).join('')}
  LICMID=m;
  let n=+localStorage.getItem(LK_CNT)||0,n2=0;try{n2=+(await idbGet('lic_cnt'))||0}catch(x){}
  LICN=Math.max(n,n2);if(LICN!==n)localStorage.setItem(LK_CNT,String(LICN));if(LICN!==n2)idbSet('lic_cnt',LICN);
  let k=localStorage.getItem(LK_KEY)||'';if(!k){try{k=await idbGet('lic_key')||''}catch(x){}}
  {const dev=await licDevId();if(dev&&dev!==m){if(k){LICMID=m;const r0=await licVerify(k);LICMID=r0.ok?m:dev}else LICMID=dev}else LICMID=m;localStorage.setItem(LK_MID,LICMID);idbSet('lic_mid',LICMID)}
  if(k){const r=await licVerify(k);if(r.ok){LIC={ok:true,name:r.p.u||'',exp:r.p.e||0,kind:r.p.k||'full',err:''};localStorage.setItem(LK_KEY,k);idbSet('lic_key',k)}else LIC={ok:false,name:'',exp:0,err:r.err||''}}
  licTs()}catch(x){}
 try{if(view=='vLic')R.vLic();licBadge()}catch(x){}}
LICREADY=licInit();


async function licFeat(t){if(await appConfirm('🔒 '+t+' chỉ dùng được ở bản đã kích hoạt.\n\nMở màn hình Kích hoạt?'))go('vLic')}

R.vLic=()=>{const st=$('#licst'),id=licFmtId(LICMID);$('#licid').textContent=id||'…';let h;
 if(LIC.ok)h='<div class="lt" style="color:#1e8e4e">'+(LIC.kind=='trial'?'✅ Dùng thử đầy đủ (có thời hạn)':'✅ Đã kích hoạt')+'</div><div>Người dùng: <b style="color:#d32f2f">'+esc(LIC.name||'—')+'</b></div><div>Thời hạn: <b style="color:#d32f2f">'+(LIC.exp?'đến '+licFmtDate(LIC.exp)+' (còn '+licDaysLeft(LIC.exp)+' ngày)':'vĩnh viễn')+'</b></div>';
 else{const u=Math.min(LICN||0,LICMAX);h=(LIC.err?'<div class="mu er" style="color:var(--bad);margin-bottom:6px">⚠ '+esc(LIC.err)+'</div>':'')+'<div class="lt">🔒 Bản dùng thử</div><div style="text-align:center">Đã chấm <b>'+u+'/'+LICMAX+'</b> bài — còn <b>'+licRemain()+'</b> bài</div><div class="licbar"><i style="width:'+(u*100/LICMAX)+'%"></i></div>'}
 st.innerHTML=h;const m=$('#licmsg');m.textContent='';m.className='mu'};
const licMsg=(t,er)=>{const m=$('#licmsg');m.textContent=t;m.className='mu '+(er?'er':'ok')};
async function licCopy(t){try{await navigator.clipboard.writeText(t);return true}catch(x){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(y){}a.remove();return ok}}
const licReq=()=>'Chấm thi trắc nghiệm - Mã thiết bị: '+licFmtId(LICMID);
function licCopySync(t){let ok=false;try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.appendChild(a);a.focus();a.select();ok=document.execCommand('copy');a.remove()}catch(x){}if(!ok){try{navigator.clipboard.writeText(t);ok=true}catch(x){}}return ok}
$('#liczl').addEventListener('click',()=>{const t='Xin chào Admin, tôi cần kích hoạt app Chấm thi trắc nghiệm.\nMã thiết bị: '+licFmtId(LICMID);toast(licCopySync(t)?'Đã chép tin nhắn kèm mã thiết bị. Hãy dán vào Zalo rồi gửi.':'Mở Zalo… hãy gửi mã thiết bị ở trên cho Admin.')});
$('#liccp').onclick=async()=>{await LICREADY;toast(await licCopy(licFmtId(LICMID))?'Đã sao chép mã thiết bị':'Không sao chép được, hãy chọn và chép tay')};
$('#licsh').onclick=async()=>{await LICREADY;const t=licReq(),P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Share;
 try{if(P&&P.share){await P.share({text:t,dialogTitle:'Gửi mã thiết bị cho Admin'});return}if(navigator.share){await navigator.share({text:t});return}}catch(x){if(x&&x.name=='AbortError')return}
 if(await licCopy(t))toast('Đã sao chép. Hãy dán vào Zalo/Email để gửi Admin.');else await appPrompt('Sao chép mã thiết bị:',t)};
$('#licgo').onclick=async()=>{const k=$('#lickey').value.trim();if(!k)return licMsg('Hãy dán KEY vào ô trên.',1);await LICREADY;const r=await licVerify(k);
 if(!r.ok)return licMsg(r.err,1);const kk=k.replace(/\s+/g,'');localStorage.setItem(LK_KEY,kk);idbSet('lic_key',kk);LIC={ok:true,name:r.p.u||'',exp:r.p.e||0,kind:r.p.k||'full',err:''};licTs();$('#lickey').value='';R.vLic();licMsg('✅ Kích hoạt thành công.');toast('✅ Kích hoạt thành công');licBadge()};
{const g1=go;go=function(v){if((v=='vStat'||v=='vStat2')&&LICTRIAL()){licFeat('Thống kê');return}return g1.apply(this,arguments)}}
/* công tắc Chế độ quét (mặc định bật; tắt = luôn chế độ Tất cả, ẩn giao diện chọn chế độ) */
const smApply=()=>{const off=S.mnScan===false;document.body.classList.toggle('nosm',off);if(off){if(S.sb&&S.sb.on)S.sb.on=false;if(S.rm&&S.rm.on)S.rm.on=false}};
$('#sti-sm').onclick=()=>{S.mnScan=!(S.mnScan!==false);smApply();save();R.vSettings()};
{const f=R.vSettings;R.vSettings=function(){f.apply(this,arguments);$('#sti-sm').classList.toggle('on',S.mnScan!==false);$('#sti-ma').classList.toggle('on',S.mnMa!==false)}}
$('#sti-ma').onclick=()=>{S.mnMa=!(S.mnMa!==false);save();R.vSettings()};
$('#sti-cbao').onclick=()=>{S.mnCb=!(S.mnCb===true);save();R.vSettings()};
{const f=R.vSettings;R.vSettings=function(){f.apply(this,arguments);$('#sti-cbao').classList.toggle('on',S.mnCb===true)}}
smApply();
$('#scqr').onclick=()=>$('#pqr').click();
/* công tắc Chấm bài (mặc định bật) */
$('#sti-cb').onclick=()=>{S.mnCham=!(S.mnCham!==false);save();R.vSettings()};
{const f=R.vSettings;R.vSettings=function(){f.apply(this,arguments);$('#sti-cb').classList.toggle('on',S.mnCham!==false)}}
{const f=R.vScan;R.vScan=function(){f&&f.apply(this,arguments);$('#scqr').hidden=false}}
/* ===== Chụp nhanh: lưu ảnh chờ chấm, chấm khi mở Xem lại ===== */
let PENDBUSY=false;

async function pendRun(){if(PENDBUSY||LOCK())return;const e=ex();if(!e||!S.pend||!S.pend.some(p=>p.ex==e.id))return;
 const L=S.pend.filter(p=>p.ex==e.id);PENDBUSY=true;
 try{const fs=[];for(const p of L){const b=await idbGet(p.id);if(b){const f=new File([b],'cam_'+p.ts+'.jpg',{type:'image/jpeg'});f._rm=p.room||'';fs.push(f)}}
  S.pend=S.pend.filter(p=>p.ex!=e.id);save();L.forEach(p=>idbDel(p.id));
  if(fs.length){toast('Đang chấm '+fs.length+' phiếu vừa chụp...');{const G=new Map();fs.forEach(f=>{const k=f._rm||'';if(!G.has(k))G.set(k,[]);G.get(k).push(f)});for(const [k,g] of G)await doScan(g,exMode(e)=='full',k)}}}
 finally{PENDBUSY=false}
 if(view=='vList')R.vList()}
{const f=R.vList;R.vList=function(){const r=f.apply(this,arguments);if(!PENDBUSY&&S.pend&&S.pend.some(p=>p.ex==S.cur))setTimeout(pendRun,50);return r}}
