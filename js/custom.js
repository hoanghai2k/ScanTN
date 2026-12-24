/* ===== Tuỳ chỉnh app: cỡ chữ, sáng/tối, màu nền, mục hiển thị trong bài kiểm tra ===== */
const CUS_FZ=[70,80,90,100,110,120,130,150];
const CUS_SHOW=[['img','#cs-img','#cv'],['tot','#cs-tot','#dsc'],['part','#cs-part','#ddt'],['warn','#cs-warn','#dw']];
if(!CUS_FZ.includes(+S.cFz))S.cFz=100;
if(!['sys','light','dark'].includes(S.cThm))S.cThm='sys';
if(typeof S.cBg!=='string')S.cBg='#e8f1fb';
if(typeof S.cAc!=='string')S.cAc='#1558b0';
S.cShow=Object.assign({img:true,tot:true,part:true,warn:true},S.cShow||{});
function cusApply(){
 document.body.style.zoom=(S.cFz||100)/100;
 const de=document.documentElement,st=de.style;
 if(S.cThm==='sys'){de.removeAttribute('data-theme');st.removeProperty('color-scheme')}
 else{de.setAttribute('data-theme',S.cThm);st.colorScheme=S.cThm}
 if(!S.cBg){['--bg','--cd','--tx','--mu','--ln'].forEach(p=>st.removeProperty(p))}
 else{
  const c=[1,3,5].map(i=>parseInt(S.cBg.slice(i,i+2),16));
  const dk=(0.299*c[0]+0.587*c[1]+0.114*c[2])/255<.5;
  const mix=(t,a)=>'rgb('+c.map((v,i)=>Math.round(v+(t[i]-v)*a)).join(',')+')';
  st.setProperty('--bg',S.cBg);
  st.setProperty('--cd',mix([255,255,255],dk?.07:.55));
  st.setProperty('--tx',dk?'#f1eeea':'#1c1b1a');
  st.setProperty('--mu',dk?'#b5b0a8':'#5f5b56');
  st.setProperty('--ln',mix(dk?[255,255,255]:[0,0,0],.15));
 }
 {const mt=document.querySelector('meta[name=theme-color]');
  if(S.cAc){st.setProperty('--ac',S.cAc);if(mt)mt.content=S.cAc}
  else{st.removeProperty('--ac');if(mt)mt.content='#ff6a10'}}
 cusSync();
}
function cusSync(){
 $('#acc').value=S.cAc||'#ff6a10';
 const i=CUS_FZ.indexOf(S.cFz);
 $('#fzv').textContent=S.cFz+'%';
 $('#fzm').disabled=i<=0;$('#fzp').disabled=i>=CUS_FZ.length-1;
 document.querySelectorAll('input[name=cthm]').forEach(r=>r.checked=r.value===S.cThm);
 $('#bgc').value=S.cBg||'#f4f2ee';
 CUS_SHOW.forEach(([k,t])=>$(t).classList.toggle('on',S.cShow[k]!==false));
}
function cusShowDet(){CUS_SHOW.forEach(([k,t,d])=>{const el=$(d);if(el)el.style.display=S.cShow[k]===false?'none':''})}
$('#fzm').onclick=()=>{const i=CUS_FZ.indexOf(S.cFz);if(i>0){S.cFz=CUS_FZ[i-1];save();cusApply()}};
$('#fzp').onclick=()=>{const i=CUS_FZ.indexOf(S.cFz);if(i<CUS_FZ.length-1){S.cFz=CUS_FZ[i+1];save();cusApply()}};
document.querySelectorAll('input[name=cthm]').forEach(r=>r.onchange=()=>{S.cThm=r.value;save();cusApply()});
$('#bgc').oninput=ev=>{S.cBg=ev.target.value;save();cusApply()};
$('#bgr').onclick=()=>{S.cBg='#e8f1fb';save();cusApply()};
$('#acc').oninput=ev=>{S.cAc=ev.target.value;save();cusApply()};
$('#acr').onclick=()=>{S.cAc='#1558b0';save();cusApply()};
CUS_SHOW.forEach(([k,t])=>$(t).onclick=()=>{S.cShow[k]=S.cShow[k]===false;save();cusSync();cusShowDet()});
R.vCus=()=>cusSync();R.vXemLai=()=>cusSync();
$('#sti-ta').onclick=()=>go('vCus');$('#sti-xl').onclick=()=>go('vXemLai');
{const f=R.vDet;R.vDet=function(){f.apply(this,arguments);cusShowDet()}}
