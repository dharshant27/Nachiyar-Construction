/* ================= DRAWING APPROVALS (design -> technical -> client) ================= */
const DAST=[['design','Design approval','🎨'],['tech','Technical approval','🛠'],['client','Client approval','🤝']];
const DAV={f:'wait',nf:false};
const DAT={review:['In review','po-pending'],changes:['Changes asked','po-cancelled'],complete:['Approved – ready to file','po-verified'],filed:['Filed','po-approved']};
const dpaCan=(d,k)=>{if(!d||d.st!=='review'||d.cur!==k)return false;const s=(d.stages||{})[k]||{};return isA()||(!!s.ap&&s.ap===S.me.id)};
const dpaMine=d=>d.st==='review'&&dpaCan(d,d.cur);
const dpaPut=d=>S.db.collection('dpa').doc(d.id).set(d);
const dpaLive=id=>{const d=(S.dpa||[]).find(x=>x.id===id);return d?JSON.parse(JSON.stringify(d)):null};
const dpaHist=(d,act,note)=>{d.hist=(d.hist||[]).concat([{ts:Date.now(),by:chMe(),act,note:note||''}]).slice(-60)};
function dpaStepHtml(d,k){
  const s=d.stages[k[0]]||{},cur=d.st==='review'&&d.cur===k[0],c=s.st==='approved'?'var(--gr)':s.st==='changes'?'var(--rd)':cur?'var(--or,#c2640c)':'var(--bd,#cbd5e1)';
  const who=s.ap?nameOf(s.ap):(k[0]==='client'?'Admin records it':'Admin');
  const tx=s.st==='approved'?'✓ '+E(pName(s.byId||s.by,s.byName))+' · '+E(sbTime(s.ts)):s.st==='changes'?'↩ Changes asked by '+E(pName(s.byId||s.by,s.byName)):cur?'⏳ Waiting: '+E(who):'Not started · '+E(who);
  return'<div style="flex:1;min-width:0;border-top:5px solid '+c+';padding-top:5px"><div style="font-size:12.5px;font-weight:700">'+k[2]+' '+k[1]+'</div><div class="mu" style="font-size:11.5px;word-break:break-word">'+tx+'</div>'+(s.note?'<div class="mu" style="font-size:11.5px;word-break:break-word">“'+E(s.note)+'”</div>':'')+'</div>';
}
const DPK=170000,DPMAX=8*1024*1024,DPC={},DPACC='.pdf,.dwg,.dxf,.png,.jpg,.jpeg,.zip,image/*,application/pdf';
const dpaSz=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const dpaMime=f=>({pdf:'application/pdf',dwg:'application/acad',dxf:'application/dxf',zip:'application/zip'}[(f.name.split('.').pop()||'').toLowerCase()])||f.type||({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg'}[(f.name.split('.').pop()||'').toLowerCase()])||'application/octet-stream';
const dpaRead=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>no(new Error('Could not read '+f.name));r.readAsDataURL(f)});
async function dpaUp(files){
  for(const f of files){if(!f.size)throw new Error(f.name+' is empty');if(f.size>DPMAX)throw new Error(f.name+' is '+dpaSz(f.size)+' – above the 8 MB limit. Put it in a link instead.')}
  const out=[],done=[];
  try{for(const f of files){
    const b64=await dpaRead(f),n=Math.max(1,Math.ceil(b64.length/DPK)),id='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    for(let i=0;i<n;i++){note('Uploading '+f.name+' … '+Math.round((i+1)/n*100)+'%');await phSet(S.db.collection('dpf').doc(id+'_'+i),{fid:id,i,n,d:b64.slice(i*DPK,(i+1)*DPK),by:S.me.id,ts:Date.now()});done.push(id+'_'+i)}
    out.push({id,name:f.name,size:f.size,type:dpaMime(f),n,ts:Date.now(),byName:chMe()});
  }}catch(e){for(const k of done){try{await S.db.collection('dpf').doc(k).delete()}catch(x){}}throw new Error('Upload failed: '+(e.message||e.code||'try again'))}
  return out;
}
async function dpaBlob(fm){
  if(DPC[fm.id])return DPC[fm.id];
  const parts=await Promise.all(Array.from({length:fm.n},(_,i)=>S.db.doc('dpf/'+fm.id+'_'+i).get()));
  let b='';for(const p of parts){if(!p||!p.exists)throw new Error('Part of the file is missing – ask the sender to upload it again');b+=p.data().d}
  const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  return DPC[fm.id]=new Blob([u],{type:fm.type||'application/octet-stream'});
}

