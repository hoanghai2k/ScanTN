/* ===== Ngôn ngữ hiển thị: Tiếng Việt / English ===== */

const I18N_K=Object.keys(I18N_EN).sort((a,b)=>b.length-a.length),I18N_RX=/[\u00C0-\u1EF9]/;
const NOFRAG=new Set(["Sáng", "Tối", "Trắng", "Kem", "Đen", "Cam", "Tím", "Hồng", "Đỏ", "Xanh lá", "Xanh dương", "Xám đậm", "Xanh nhạt", "Hồng nhạt", "Tím nhạt", "Xanh lá nhạt", "Xanh đêm", "Lưu", "Khá", "Giỏi", "Tất cả", "Có", "Lớp", "Thêm", "Sửa", "Danh sách", "Mặc định", "dữ liệu", "ảnh phiếu", "kích hoạt", "Chia sẻ và nhận", "Ngân hàng", "Chủ tài khoản", "Số tài khoản", "Nội dung CK", "Chép", "3. Giao diện", "3. Lớp", "4. Màu nền app", "Chú ý !!!", "Liên hệ Admin", "Hiện"]);

(()=>{if(S.lang!=='vi'&&S.lang!=='en')S.lang='vi';
 document.querySelectorAll('input[name=clang]').forEach(r=>{r.checked=r.value===S.lang;r.onchange=()=>{S.lang=r.value;save();setTimeout(()=>location.reload(),300)}});
 if(S.lang!=='en')return;
 document.documentElement.lang='en';document.title=tr(document.title);
 ['alert','confirm','prompt'].forEach(n=>{const f=window[n].bind(window);window[n]=(m,d)=>f(tr(String(m)),d)});
 {const P=CanvasRenderingContext2D.prototype,ft=P.fillText,mt=P.measureText;P.fillText=function(t,...a){return ft.call(this,tr(String(t)),...a)};P.measureText=function(t){return mt.call(this,tr(String(t)))}}
 const AT=['title','placeholder','aria-label','alt'];
 const fix=r=>{if(r.nodeType===3){const v=tr(r.nodeValue);if(v!==r.nodeValue)r.nodeValue=v;return}
  if(r.nodeType!==1||/^(SCRIPT|STYLE)$/.test(r.tagName))return;
  AT.forEach(a=>{if(r.hasAttribute&&r.hasAttribute(a)){const v=tr(r.getAttribute(a));if(v!==r.getAttribute(a))r.setAttribute(a,v)}});
  r.childNodes.forEach(fix);
  /* chữ ngắn trùng nghĩa: dịch theo đúng phần tử */
  if(r.dataset.en&&r.textContent!==r.dataset.en)r.textContent=r.dataset.en;
  const ds={'Đ':['D','T'],'S':['S','F']}[r.textContent];if(ds&&r.dataset.v===ds[0])r.textContent=ds[1]};
 fix(document.body);
 new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='childList')m.addedNodes.forEach(fix);else if(m.type==='characterData')fix(m.target);else fix(m.target)})).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
})();
cusApply();

{const g0=go;go=function(v){const r=g0.apply(this,arguments);document.body.classList.toggle('vmain',view=='vMain');return r}}
go('vMain');

(()=>{const v0=R.vDet;R.vDet=function(){v0.apply(this,arguments);capSync()}})();
$('#capB').onclick=()=>capDone();
