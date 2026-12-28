/* ===== Giao diện máy tính: chuyển nút lên thanh tiêu đề + hiệu ứng dock ===== */
(()=>{
 const KEY='scantn_ui',load=()=>{try{return localStorage.getItem(KEY)}catch(x){return null}};
 let saved=load(),pc=saved?saved=='pc':innerWidth>=900;
 const q=s=>document.querySelector(s),
  fab=q('#fab'),ha=q('#ha'),head=q('header'),grid=q('#mmg'),foot=q('.verfoot'),gear=q('#gearbtn'),cf=q('#cfopen');
 const add=document.createElement('button');add.id='hadd';add.type='button';add.textContent='+';add.onclick=()=>fab.click();
 const box=document.createElement('div');box.id='dkh';head.insertBefore(add,ha);head.appendChild(box);
 const sync=()=>{add.classList.toggle('on',!fab.hidden&&getComputedStyle(fab).display!='none');add.title=fab.title};
 new MutationObserver(sync).observe(fab,{attributes:true});
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 /* gear giữ nguyên chức năng chuyển màn hình khi nằm trên tiêu đề */
 gear.addEventListener('click',()=>{if(box.contains(gear))go('vSettings')});
 /* hiệu ứng dock dùng chung cho menu chính và menu bài kiểm tra */
 const mn=q('#mn'),sel=g=>[...g.children].filter(b=>b.offsetParent);
 const size=(g,x)=>{if(!pc)return;const t=sel(g),n=t.length,w=Math.min(180,Math.floor((innerWidth-200)/7)),r=g.getBoundingClientRect();
  t.forEach((b,i)=>{const c=r.left+r.width/2+(i-(n-1)/2)*(w+18),k=x==null?0:Math.max(0,1-Math.abs(x-c)/(w*2));
   b.style.setProperty('--w',w*(1+.35*Math.sin(k*Math.PI/2))+'px')})};
 const docks=[grid,mn],all=()=>docks.forEach(g=>size(g));
 docks.forEach(g=>{g.addEventListener('mousemove',e=>size(g,e.clientX));g.addEventListener('mouseleave',()=>size(g));
  new MutationObserver(all).observe(g.parentElement,{attributes:true,childList:true,subtree:true,attributeFilter:['class']})});
 new MutationObserver(all).observe(mn,{childList:true});
 /* thống kê: gom mỗi phần (tiêu đề + bảng/biểu đồ) vào một cột */
 const st=q('#st'),title=n=>n.matches('.mu[style*="font-weight:600"]');
 const cols=()=>{if(!pc||st.querySelector(':scope>.stbox'))return;let box=null;
  [...st.children].forEach(n=>{if(title(n)){box=document.createElement('div');box.className='stbox';st.insertBefore(box,n)}if(box)box.appendChild(n)});
  st.classList.toggle('cols',!!box)};
 new MutationObserver(()=>{if(!st.querySelector(':scope>.stbox'))st.classList.remove('cols');cols()}).observe(st,{childList:true});
 const place=()=>{const to=pc?box:foot;to.append(gear,cf);
  docks.forEach(g=>sel(g).forEach(b=>b.style.removeProperty('--w')));sync();all();cols()};
 const ico=p=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 const PHONE=ico('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),PC=ico('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>');
 const mode=document.createElement('button');mode.id='uimode';mode.type='button';box.appendChild(mode);
 const apply=()=>{document.documentElement.classList.toggle('uipc',pc);mode.innerHTML=pc?PHONE:PC;
  mode.title=pc?'Chuyển sang giao diện điện thoại':'Chuyển sang giao diện máy tính';place()};
 mode.onclick=()=>{pc=!pc;saved=pc?'pc':'mobile';try{localStorage.setItem(KEY,saved)}catch(x){}apply()};
 addEventListener('resize',()=>{if(!saved&&pc!=(innerWidth>=900)){pc=!pc;apply()}else all()});
 apply();
})();
