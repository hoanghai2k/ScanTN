/* đặt chế độ máy tính/điện thoại ngay trong <head> để không nháy khi mở app */
(()=>{let v=null;try{v=localStorage.getItem('scantn_ui')}catch(e){}
if(v?v!=='pc':innerWidth<900)return;
const c=document.documentElement.classList;c.add('uipc','uiwait');
setTimeout(()=>c.remove('uiwait'),4000)})();
/* áp màu đã lưu ngay trước khi vẽ giao diện */
(()=>{let S={};try{S=JSON.parse(localStorage.getItem('tncham2'))||{}}catch(e){}
const de=document.documentElement,st=de.style,ac=typeof S.cAc==='string'?S.cAc:'#1558b0',bg=typeof S.cBg==='string'?S.cBg:'#e8f1fb';
if(S.cThm==='light'||S.cThm==='dark'){de.setAttribute('data-theme',S.cThm);st.colorScheme=S.cThm}
st.setProperty('--ac',ac||'#ff6a10');document.querySelector('meta[name=theme-color]').content=ac||'#ff6a10';
if(bg){const c=[1,3,5].map(i=>parseInt(bg.slice(i,i+2),16)),dk=(.299*c[0]+.587*c[1]+.114*c[2])/255<.5,mix=(t,a)=>'rgb('+c.map((v,i)=>Math.round(v+(t[i]-v)*a)).join(',')+')';
st.setProperty('--bg',bg);st.setProperty('--cd',mix([255,255,255],dk?.07:.55));st.setProperty('--tx',dk?'#f1eeea':'#1c1b1a');st.setProperty('--mu',dk?'#b5b0a8':'#5f5b56');st.setProperty('--ln',mix(dk?[255,255,255]:[0,0,0],.15))}})();
