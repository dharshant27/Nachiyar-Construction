/* ================= HELPERS ================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const num=x=>Number(x)||0;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=x=>num(x).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const low=s=>String(s||'').trim().toLowerCase();
function note(t,bad){const m=$('#msg');m.style.display='block';m.style.color=bad?'var(--rd)':'var(--gr)';m.textContent=t;clearTimeout(note.t);note.t=setTimeout(()=>{m.style.display='none'},bad?9000:4500)}
function calc(v){
  const sub=(v.items||[]).reduce((s,i)=>s+num(i.q)*num(i.r),0);
  const after=sub-num(v.disc),gst=after*num(v.gst)/100;
  const pre=after+gst+num(v.tr)+num(v.ha)+num(v.ot),total=Math.round(pre);
  const paid=(v.pays||[]).reduce((s,p)=>s+num(p.a),0),bal=total-paid;
  return{sub,after,gst,round:total-pre,total,paid,bal,status:paid<=0?'Unpaid':bal>0?'Partial':bal<0?'Overpaid':'Paid'};
}
const vend=()=>(S.M.vendor||[]).map(x=>typeof x==='string'?{name:x}:x);
const conts=()=>(S.M.contractor||[]).map(x=>typeof x==='string'?{name:x}:x);
const CONDES=['Civil contractor','Electrical contractor','Carpentry contractor','Tiles contractor','Plumbing contractor','Painting contractor','Centering contractor','Mason team','Other'];
function conDes(n){const k=String(n||'').trim().toLowerCase(),m=conts().find(x=>String(x.name||'').trim().toLowerCase()===k);if(m&&m.desig)return m.desig;const c=(S.ct||[]).find(x=>String(x.name||'').trim().toLowerCase()===k);return c&&c.trade?c.trade:''}
const conDl=()=>'<datalist id="con_des">'+[...new Set(CONDES.concat(conts().map(x=>x.desig).filter(Boolean)))].map(x=>'<option value="'+E(x)+'">').join('')+'</datalist>';
function conOpts(v,list){const g={};(list||conNames()).forEach(n=>{const d=conDes(n)||'Other';(g[d]=g[d]||[]).push(n)});return Object.keys(g).sort().map(d=>'<optgroup label="'+E(d)+'">'+g[d].map(n=>'<option'+(n===v?' selected':'')+'>'+E(n)+'</option>').join('')+'</optgroup>').join('')}
const shCon=d=>(d&&d.con)||(((d&&d.rows)||[]).find(r=>r.c)||{}).c||'';
const lastCon=site=>{const l=(S.ls||[]).filter(d=>d.site===site&&shCon(d)).sort((a,b)=>String(b.date).localeCompare(a.date))[0];return l?shCon(l):''};
function conNames(){const m=new Map();conts().forEach(x=>{const k=String(x.name||'').trim().toLowerCase();if(k&&!m.has(k))m.set(k,x.name)});(S.ct||[]).forEach(c=>{const k=String(c.name||'').trim().toLowerCase();if(k&&!m.has(k))m.set(k,c.name)});(S.ls||[]).forEach(d=>{const n=shCon(d),k=String(n||'').trim().toLowerCase();if(k&&!m.has(k))m.set(k,n)});(S.lp||[]).forEach(p=>{const k=String(p.con||'').trim().toLowerCase();if(k&&!m.has(k))m.set(k,p.con)});return[...m.values()].sort((a,b)=>String(a).toLowerCase().localeCompare(String(b).toLowerCase()))}
function srcL(k){
  if(k[0]==='#')return(GOPT[k.slice(1)]||[]).slice();
  const m=new Map(),add=x=>{x=String(x||'').trim();if(x&&!m.has(x.toLowerCase()))m.set(x.toLowerCase(),x)};
  (k==='vendor'?vend().map(x=>x.name):(S.M[k]||[])).forEach(add);
  S.V.forEach(v=>{
    if(k==='site'||k==='location'||k==='vendor')add(v[k]);
    if(k==='material')(v.items||[]).forEach(i=>add(i.n));
    if(k==='brand')(v.items||[]).forEach(i=>add(i.b));
  });
  return[...m.values()].sort((a,b)=>a.localeCompare(b));
}
function nextNo(){let n=0;S.V.forEach(v=>{const m=/(\d+)$/.exec(v.no||'');if(m)n=Math.max(n,+m[1])});return'NC-'+String(n+1).padStart(4,'0')}

