/* ===== Hộp thoại thông báo / xác nhận / nhập liệu ở giữa màn hình (độc lập, không dùng alert/confirm/prompt/Notification của trình duyệt hay hệ điều hành) ===== */
(()=>{
 const Q=[];let BUSY=false;
 const T=s=>{try{const v=String(s==null?'':s);return(window.S&&S.lang==='en'&&typeof tr==='function')?tr(v):v}catch(e){return String(s==null?'':s)}};
 const kindOf=(m,mode)=>{
  if(mode==='prompt')return{ic:'✎',ti:'Nhập thông tin',cls:''};
  if(mode==='confirm'){
   const del=/(^|\n|\s)(xo[áa]\s+(to[àa]n\s+b[ộo]|b[àa]i|m[ãa]\s+đ[ềe]|l[ớo]p|phi[ếe]u|m[ụu]c)|không\s+th[ểe]\s+ho[àa]n\s+t[áa]c|không\s+khôi\s+ph[ụu]c)/i.test(m);
   return{ic:del?'🗑':'?',ti:del?'Xác nhận xoá':'Xác nhận',cls:del?'er':''};
  }
  if(/^\s*🔒/.test(m))return{ic:'🔒',ti:'Thông báo',cls:'wn'};
  if(/^\s*✅/.test(m)||/^(đã\s+(lưu|nhập|cập\s+nhật|bật|tắt|mở\s+khoá|khoá|đổi|khôi\s+phục|gắn|sao\s+chép|xuất))/i.test(m.trim()))return{ic:'✓',ti:'Thành công',cls:'ok'};
  if(/(lỗi|không\s+(thể|đọc|tìm\s+thấy|tải|tạo|chia\s+sẻ|nhập|kết\s+nối|kiểm\s+tra|tự\s+cài)|thất\s+bại|sai\s+mật\s+khẩu|đã\s+tồn\s+tại|trùng\s+lặp|bộ\s+nhớ\s+đầy|^\s*⚠)/i.test(m))return{ic:'!',ti:'Chú ý',cls:'er'};
  return{ic:'i',ti:'Thông báo',cls:''};
 };
 const stripLead=s=>String(s==null?'':s).replace(/^\s*(?:✅|⚠️|⚠|🔒|❌)\s*/,'');
 function pump(){
  if(BUSY||!Q.length)return;
  if(!document.body){setTimeout(pump,20);return}
  BUSY=true;
  const it=Q.shift(),raw=String(it.msg==null?'':it.msg),msg=T(raw);
  const k=kindOf(raw,it.mode);
  const title=T((it.opts&&it.opts.title)||k.ti);
  const okTxt=T((it.opts&&it.opts.okText)||(it.mode==='confirm'?'Đồng ý':'OK'));
  const cancelTxt=T((it.opts&&it.opts.cancelText)||'Huỷ');
  const ov=document.createElement('div');ov.id='dlgov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  const box=document.createElement('div');box.className='dlgbox'+(k.cls?' '+k.cls:'');
  const hd=document.createElement('div');hd.className='dlghd';
  const ico=document.createElement('span');ico.className='dlgico';ico.textContent=k.ic;ico.setAttribute('aria-hidden','true');
  const ti=document.createElement('div');ti.className='dlgti';ti.textContent=title;
  hd.appendChild(ico);hd.appendChild(ti);
  const bd=document.createElement('div');bd.className='dlgmsg';bd.textContent=it.mode==='alert'?stripLead(msg):msg;
  box.appendChild(hd);box.appendChild(bd);
  let inp=null;
  if(it.mode==='prompt'){
   inp=document.createElement('input');inp.id='dlginp';
   inp.type=(it.opts&&it.opts.type)||'text';
   inp.value=it.def==null?'':String(it.def);
   inp.autocomplete='off';
   box.appendChild(inp);
  }
  const ft=document.createElement('div');ft.className='dlgft';
  const close=val=>{
   document.removeEventListener('keydown',onKey,true);
   ov.remove();
   BUSY=false;
   it.resolve(val);
   pump();
  };
  let btnCancel=null;
  if(it.mode!=='alert'){
   btnCancel=document.createElement('button');btnCancel.type='button';btnCancel.className='btn g';btnCancel.textContent=cancelTxt;
   btnCancel.onclick=()=>close(it.mode==='prompt'?null:false);
   ft.appendChild(btnCancel);
  }
  const btnOk=document.createElement('button');btnOk.type='button';
  btnOk.className='btn'+(it.mode==='confirm'&&k.cls==='er'?' r':'');
  btnOk.textContent=okTxt;
  btnOk.onclick=()=>close(it.mode==='prompt'?inp.value:(it.mode==='confirm'?true:undefined));
  ft.appendChild(btnOk);
  box.appendChild(ft);
  ov.appendChild(box);
  document.body.appendChild(ov);
  const onKey=ev=>{
   if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();close(it.mode==='prompt'?null:(it.mode==='confirm'?false:undefined))}
   else if(ev.key==='Enter'){
    if(document.activeElement===btnCancel)return;
    ev.preventDefault();ev.stopPropagation();
    close(it.mode==='prompt'?inp.value:(it.mode==='confirm'?true:undefined));
   }
  };
  document.addEventListener('keydown',onKey,true);
  setTimeout(()=>{try{if(inp){inp.focus();inp.select()}else btnOk.focus()}catch(e){}},20);
 }
 function push(mode,msg,def,opts){
  return new Promise(resolve=>{Q.push({mode,msg,def,opts,resolve});pump()});
 }
 window.appAlert=(msg,opts)=>push('alert',msg,null,opts);
 window.appConfirm=(msg,opts)=>push('confirm',msg,null,opts);
 window.appPrompt=(msg,def,opts)=>push('prompt',msg,def,opts);
 window.appToast=(msg,ms)=>{
  const run=()=>{
   let d=document.getElementById('toast');
   if(!d){d=document.createElement('div');d.id='toast';d.setAttribute('role','status');d.setAttribute('aria-live','polite');document.body.appendChild(d)}
   d.textContent=T(msg);
   d.className='on';
   clearTimeout(window.appToast._t);
   window.appToast._t=setTimeout(()=>{d.className=''},ms||3200);
  };
  if(document.body)run();else document.addEventListener('DOMContentLoaded',run,{once:true});
 };
 /* Thay thế window.alert mặc định để mọi thông báo trong app đều hiện ô giữa màn hình độc lập */
 window.alert=m=>window.appAlert(m);
})();
