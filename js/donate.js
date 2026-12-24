(function(){
 const m=document.getElementById('cfm');
 const open=()=>m.classList.add('on');
 const close=()=>m.classList.remove('on');
 document.getElementById('cfopen').onclick=open;
 document.getElementById('cfx').onclick=close;
 m.addEventListener('click',e=>{if(e.target===m)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 const copyTxt=async(t)=>{
  try{await navigator.clipboard.writeText(t);}
  catch(x){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}
  if(typeof toast==='function')toast('Đã chép: '+t);
 };
 document.getElementById('cfcp').onclick=()=>copyTxt(document.getElementById('cfacc').textContent.trim());
 document.getElementById('cfcp2').onclick=()=>copyTxt(document.getElementById('cfnd').textContent.trim());
})();
