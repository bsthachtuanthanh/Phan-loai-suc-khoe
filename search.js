/* Tìm kiếm: chấm điểm nhóm QĐ 1613 và mã ICD-10, hiển thị kết quả, gợi ý khi gõ, liên kết chia sẻ. */
(function(){
const {norm,esc,SP,SPD,lvText,hl,$}=U;
const QD=window.QD1613, ICD=window.ICD10.rows, SYN_QD=window.SYN_QD||{}, SYN_ICD=window.SYN_ICD||[];
const NZ=s=>s.replace(/ lao dong /g," _ "), NZD=s=>s.replace(/ lao động /g," _ ");
const clean=s=>s.replace(/^[\d.]+\s*/,"");

/* ---- chuẩn bị dữ liệu ---- */
QD.forEach(d=>{
  d._tp=SP(d.title); d._tpd=SPD(d.title);
  d._al=(SYN_QD[d.tt]||[]).map(SP); d._ald=(SYN_QD[d.tt]||[]).map(SPD);
  d._ip=d.it.map(i=>({all:NZ(SP(i[0])),segs:i[0].split(" › ").map(s=>NZ(SP(clean(s)))),allD:NZD(SPD(i[0])),segsD:i[0].split(" › ").map(s=>NZD(SPD(clean(s))))}));
});
let IX=null;
function buildIX(){ if(!IX) IX=ICD.map(r=>({r,P:SP(r[1]),PD:SPD(r[1]),A:SP(r[2]),AD:SPD(r[2])})); }
const rng=s=>{const [a,b]=s.split("-");return {lo:a.slice(0,3),hi:(b||a).slice(0,3)};};
const BL=window.ICD10.blocks.map(b=>({...rng(b[0]),range:b[0],name:b[1]}));
const CH=window.ICD10.chapters.map(c=>({...rng(c[1]),roman:c[0],name:c[2]}));
const crumb=code=>{const c=code.slice(0,3),b=BL.find(x=>c>=x.lo&&c<=x.hi),h=CH.find(x=>c>=x.lo&&c<=x.hi);return (h?"Chương "+h.roman:"")+(b?" · "+b.range+" "+b.name:"");};
const relQD=code=>QD.filter(d=>d.icd.some(k=>code.startsWith(k)||k.startsWith(code))).slice(0,3);

/* ---- chấm điểm ---- */
function phraseScore(P,nq,words){
  if(P===" "+nq+" ") return 100;
  if(P.includes(" "+nq+" ")) return 90;
  if(P.includes(" "+nq)) return 80;
  if(words.every(w=>P.includes(" "+w))) return 70;
  return 0;
}
const aliasScore=(A,nq)=>A===" "+nq+" "?100:A.startsWith(" "+nq+" ")?90:A.startsWith(" "+nq)?80:0;
const scoreDoc=(P,al,nq,words)=>{let s=phraseScore(P,nq,words);for(const a of al)s=Math.max(s,aliasScore(a,nq));return s;};

let limitICD=40, lastKey="", level=0, last=null;
const q=$("q"), list=$("list"), count=$("count");

function run(){
  const raw=q.value.trim(), rl=raw.toLowerCase().normalize("NFC");
  const nqL=norm(raw).replace(/[^a-z0-9]+/g," ").trim();
  const dia=norm(raw)!==rl;
  const nq=dia?SPD(raw).trim():nqL;
  const tok=raw.split(/\s+/)[0].toUpperCase(), isCode=/^[A-Z]\d{1,2}(\.\d*)?$/.test(tok), up=isCode?tok:"";
  const res={raw,rl,nq,dia,isCode,up,QA:[],QB:[],IA:[],IB:[]};
  if(raw&&!isCode&&nqL.length<2){res.short=true;return res;}
  const words=nq?nq.split(" "):[];
  const kT=dia?"_tpd":"_tp", kA=dia?"_ald":"_al";
  if(!raw){ res.QA=QD.map(d=>({d,s:0})); }
  else if(isCode){
    QD.forEach(d=>{ if(d.icd.some(c=>c.startsWith(up)||up.startsWith(c))) res.QA.push({d,s:d.icd.includes(up)?100:80}); });
    if(!level){ buildIX(); IX.forEach(x=>{ if(x.r[0].startsWith(up)) res.IA.push({x,s:x.r[0]===up?100:80}); }); }
  } else {
    QD.forEach(d=>{
      let s=scoreDoc(d[kT],d[kA],nq,words);
      if(s&&d.title.toLowerCase().includes(rl)) s+=5;
      if(!s){
        if(d._ip.some(p=>(dia?p.segsD:p.segs).some(g=>g.startsWith(" "+nq)))) s=65;
        else if(nq.length>=3&&d._ip.some(p=>(dia?p.allD:p.all).includes(" "+nq+" "))) s=30;
      }
      if(s>=65) res.QA.push({d,s}); else if(s>=30) res.QB.push({d,s});
    });
    if(!level){
      buildIX();
      const ac=[]; SYN_ICD.forEach(([a,codes])=>{const k=dia?SPD(a):SP(a); if(k.startsWith(" "+nq)) ac.push(...codes);});
      IX.forEach(x=>{
        let s=phraseScore(dia?x.PD:x.P,nq,words);
        if(ac.length&&ac.some(c=>x.r[0].startsWith(c))) s=Math.max(s,95);
        if(s>=70){ if(x.r[1].toLowerCase().includes(rl)) s+=5; if((dia?x.PD:x.P).replace(/^ (bệnh|benh) /," ").startsWith(" "+nq)) s+=4; res.IA.push({x,s}); }
        else if(nq.length>=3&&(dia?x.AD:x.A).includes(" "+nq+" ")) res.IB.push({x,s:40});
      });
    }
  }
  if(level){ const f=o=>o.d.it.some(i=>i[1].includes(level)); res.QA=res.QA.filter(f); res.QB=res.QB.filter(f); }
  const cq=(a,b)=>b.s-a.s||a.d.tt-b.d.tt, ci=(a,b)=>b.s-a.s||((a.x.r[0].length>3)-(b.x.r[0].length>3))||(a.x.r[0]<b.x.r[0]?-1:1);
  res.QA.sort(cq); res.QB.sort(cq); if(!isCode){res.IA.sort(ci);} res.IB.sort(ci);
  return res;
}

/* ---- hiển thị ---- */
const dispLabel=(d,l)=>(l.length<26&&/^(Không|Bình thường)/.test(l))?d.title.replace(/:$/,"")+": "+l:l;
function qdCard(d,r){
  const items=d.it.map((i,k)=>({i,k})).filter(o=>!level||o.i[1].includes(level)).map(({i,k})=>{
    const [c,l]=lvText(i[1]), lab=dispLabel(d,i[0]);
    const hit=r.nq&&!r.isCode&&(r.dia?SPD(i[0]):SP(i[0])).includes(" "+r.nq);
    return '<div class="it'+(hit?' hit':'')+'"><span class="t">'+hl(lab,r.isCode?"":r.nq,r.dia)+'</span><span class="badge '+c+'">'+l+'</span><button class="add" data-add="'+d.tt+':'+k+'" title="Thêm vào phiếu khám" aria-label="Thêm dòng này vào phiếu khám">+</button></div>';
  }).join("");
  return '<section class="tt"><h2>'+d.tt+'. '+hl(d.title,r.isCode?"":r.nq,r.dia)+'</h2><div class="meta">'+esc(d.g)+(d.icd.length?'<div class="chips">'+d.icd.slice(0,12).map(c=>'<span class="chip">'+c+'</span>').join("")+(d.icd.length>12?'<span class="chip">…</span>':'')+'</div>':'')+'</div>'+items+'</section>';
}
function icdRow(x,r){
  const [code,name,desc,mark]=x.r, rel=relQD(code);
  const q2=r.isCode?"":r.nq;
  return '<div class="icd"><span class="code">'+code+(mark?esc(mark):'')+'</span><div class="n">'+hl(name,q2,r.dia)+
    (desc?'<small>'+esc(desc.length>240?desc.slice(0,240)+"…":desc)+'</small>':'')+
    '<small>'+esc(crumb(code))+'</small>'+
    (rel.length?'<span class="rel">Phân loại sức khoẻ: '+rel.map(d=>'<a data-go="'+esc(d.title)+'">'+d.tt+'. '+esc(d.title)+'</a>').join(" · ")+'</span>':'')+'</div></div>';
}
function render(keep){
  const r=run(); last=r;
  const key=r.raw+"|"+level; if(!keep&&key!==lastKey){limitICD=40;} lastKey=key;
  if(!r.raw&&!level){ list.innerHTML=""; count.textContent="Gõ mã ICD-10 hoặc tên bệnh để bắt đầu."; $("examples").hidden=false; hideSug(); return; }
  $("examples").hidden=true;
  if(r.short){ list.innerHTML=""; count.textContent="Nhập ít nhất 2 ký tự để tìm kiếm."; return; }
  const nA=r.QA.length, nI=r.IA.length;
  count.textContent=(nA||nI||r.QB.length||r.IB.length)?
    "Đúng với từ khoá: "+nA+" nhóm phân loại"+(!level?" · "+nI.toLocaleString("vi-VN")+" mã ICD-10":"")+((r.QB.length+r.IB.length)?" · Liên quan khác: "+(r.QB.length+r.IB.length):""):
    "Không có kết quả. Thử mã ngắn hơn (ví dụ E11) hoặc tên bệnh ngắn gọn hơn.";
  let h="";
  if(nA) h+='<div class="sec">Phân loại sức khoẻ I–V (QĐ 1613/BYT-QĐ)</div>'+r.QA.slice(0,30).map(o=>qdCard(o.d,r)).join("");
  if(nI){ const shown=r.IA.slice(0,limitICD);
    h+='<div class="sec">Mã ICD-10 (TT 06/2026/TT-BYT)</div><div class="box">'+shown.map(o=>icdRow(o.x,r)).join("")+(nI>limitICD?'<button class="more" data-more="1">Xem thêm ('+(nI-limitICD).toLocaleString("vi-VN")+' mã nữa)</button>':'')+'</div>'; }
  if(r.QB.length) h+='<div class="sec">Liên quan khác (QĐ 1613)</div>'+r.QB.slice(0,8).map(o=>qdCard(o.d,r)).join("");
  if(r.IB.length) h+='<div class="sec">Mã ICD-10 có nhắc đến từ khoá trong phần mô tả</div><div class="box">'+r.IB.slice(0,12).map(o=>icdRow(o.x,r)).join("")+'</div>';
  list.innerHTML=h;
  updateSug(r);
}

/* ---- gợi ý khi gõ ---- */
const sug=$("sug"); let sugI=-1, sugData=[];
function hideSug(){sug.hidden=true;sugI=-1;}
function updateSug(r){
  if(document.activeElement!==q||r.short||!r.raw||r.isCode&&r.raw.length<2){hideSug();return;}
  sugData=[];
  r.QA.slice(0,3).forEach(o=>sugData.push({k:"Nhóm "+o.d.tt,t:o.d.title,v:o.d.title}));
  if(!r.isCode) r.IA.slice(0,5).forEach(o=>sugData.push({k:o.x.r[0],t:o.x.r[1],v:o.x.r[0]}));
  sug.innerHTML=sugData.map((s,i)=>'<div data-i="'+i+'"><b>'+esc(s.k)+'</b><span>'+esc(s.t)+'</span></div>').join("");
  sug.hidden=!sugData.length; sugI=-1;
}
function pick(i){const s=sugData[i]; if(!s)return; q.value=s.v; hideSug(); render(); share();}
sug.addEventListener("mousedown",e=>{const d=e.target.closest("[data-i]"); if(d){e.preventDefault();pick(+d.dataset.i);}});
q.addEventListener("keydown",e=>{
  if(sug.hidden) return;
  if(e.key==="Enter"&&sugI<0){hideSug();return;}
  const n=sugData.length;
  if(e.key==="ArrowDown"){e.preventDefault();sugI=(sugI+1)%n;}
  else if(e.key==="ArrowUp"){e.preventDefault();sugI=(sugI-1+n)%n;}
  else if(e.key==="Enter"&&sugI>=0){e.preventDefault();pick(sugI);return;}
  else if(e.key==="Escape"){hideSug();return;}
  else return;
  [...sug.children].forEach((c,i)=>c.classList.toggle("on",i===sugI));
});
q.addEventListener("blur",()=>setTimeout(hideSug,120));
window.addEventListener("scroll",hideSug,{passive:true});

/* ---- sự kiện ---- */
let tm; const sched=()=>{clearTimeout(tm);tm=setTimeout(()=>{render();share();},120);};
q.addEventListener("input",sched);
list.addEventListener("click",e=>{
  const a=e.target.closest("[data-add]"); if(a){const [tt,i]=a.dataset.add.split(":").map(Number);window.Phieu&&Phieu.addQD(tt,i);return;}
  const g=e.target.closest("[data-go]"); if(g){q.value=g.dataset.go;render();share();window.scrollTo({top:0,behavior:"smooth"});return;}
  if(e.target.closest("[data-more]")){limitICD+=60;render(true);}
});
const fb=$("f");
["Tất cả","I","II","III","IV","V"].forEach((t,i)=>{
  const b=document.createElement("button"); b.textContent=t; b.setAttribute("aria-pressed",i===0);
  b.onclick=()=>{level=i;[...fb.querySelectorAll("button")].forEach((x,j)=>x.setAttribute("aria-pressed",j===i));render();};
  fb.appendChild(b);
});
$("examples").addEventListener("click",e=>{const b=e.target.closest("button[data-q]"); if(b){q.value=b.dataset.q;render();share();}});

/* ---- liên kết chia sẻ: index.html#q=tăng huyết áp ---- */
function share(){ if(window.Main&&Main.setHash) Main.setHash({q:q.value.trim()}); }
window.Search={render,setQuery(v){q.value=v||"";render();},get last(){return last;}};
})();
