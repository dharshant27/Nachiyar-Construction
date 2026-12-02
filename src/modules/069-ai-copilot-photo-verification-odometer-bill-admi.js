/* ===== AI Copilot: photo verification (odometer / bill) + admin audit screen ===== */
const AVN={
  async blob(x){try{if(x&&x.data){return await (await fetch(x.data)).blob()}const sn=await S.db.collection('photos').doc(x.id).get();if(!sn.exists)return null;return await (await fetch(sn.data().data)).blob()}catch(e){return null}},
  async can(){try{if(!S.smp)return false;const l=S.smp.limits?await S.smp.limits():{};return !!l.images}catch(e){return false}},
  async vision(prompt,blobs){const sm=S.smp;return await Promise.race([sm.json(prompt,{images:blobs,cache:false}),new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),40000))])}
};
async function aivClaim(c,phs){
  try{
    if(!c.photos||!c.photos.length||!(await AVN.can()))return null;
    const bl=[];for(const p of c.photos.slice(0,3)){const x=(phs||[]).find(z=>z.id===p.id)||{id:p.id};const b=await AVN.blob(x);if(b)bl.push(b)}
    if(!bl.length)return null;
    note('🤖 AI is reading the photo…');
    if(c.kind==='fuel'){
      const r=await AVN.vision('You are verifying vehicle odometer photos attached to a petrol allowance claim. There are '+bl.length+' photo(s), in order. For each photo, read the main odometer reading in whole kilometres (ignore TRIP A / TRIP B meters). If a photo is not an odometer or the digits cannot be read, give value null. Return only JSON: {"photos":[{"i":1,"odometer":true,"value":45210,"confidence":"high"}]}',bl);
      const vals=((r&&r.photos)||[]).filter(p=>p&&p.odometer&&isFinite(+p.value)&&p.value!==null).map(p=>Math.round(+p.value));
      const S0=Math.round(num(c.odoS)),E0=Math.round(num(c.odoE)),hs=vals.includes(S0),he=vals.includes(E0);
      let st,msg;
      if(!vals.length){st='unclear';msg='AI could not read any odometer value from the photo(s).'}
      else if(hs&&he){st='ok';msg='AI read '+vals.join(', ')+' – matches start '+S0+' and end '+E0+'.'}
      else{st='bad';msg='You entered start '+S0+' / end '+E0+', but the photo(s) show '+vals.join(', ')+'. '+(hs?'':'Start reading not found in photo. ')+(he?'':'End reading not found in photo.')}
      return{k:'odo',st,read:vals,msg:msg.trim(),ts:Date.now()};
    }
    const r=await AVN.vision('You are verifying a bill / ticket / receipt photo attached to an expense claim in India. Read the final total amount payable in rupees and the bill date. If it is not a bill or unreadable, give null. Return only JSON: {"bill":true,"total":123.5,"date":"YYYY-MM-DD","vendor":"name"}',bl.slice(0,1));
    const tot=r&&r.bill&&r.total!==null&&isFinite(+r.total)?+r.total:null;
    if(tot===null)return{k:'bill',st:'unclear',read:[],msg:'AI could not read the bill total from the photo.',ts:Date.now()};
    const amt=num(c.amt),diff=Math.abs(tot-amt);let st='ok',msg='AI read ₹ '+R(tot)+' on the bill – matches the claim.';
    if(diff>Math.max(2,amt*0.02)){st='bad';msg='Claim is ₹ '+R(amt)+' but the bill photo shows ₹ '+R(tot)+'.'}
    if(r.date&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&c.date&&Math.abs((new Date(r.date)-new Date(c.date))/864e5)>7){st=st==='ok'?'bad':st;msg+=' Bill date '+r.date+' is far from claim date '+c.date+'.'}
    return{k:'bill',st,read:[tot],msg,ts:Date.now()};
  }catch(e){return null}
}
async function aivVoucher(v){
  try{
    if(!(v.photos||[]).length||!(await AVN.can()))return null;
    const bl=[];for(const p of v.photos.slice(0,2)){const b=await AVN.blob({id:p.id});if(b)bl.push(b)}
    if(!bl.length)return null;
    const r=await AVN.vision('You are verifying a supplier bill / invoice / receipt photo from a construction company in India. Read: the final total amount payable (rupees), the bill / invoice number, the bill date, and the supplier name. If it is not a bill or is unreadable give null. Return only JSON: {"bill":true,"total":12345.5,"billno":"123","date":"YYYY-MM-DD","vendor":"name"}',bl.slice(0,1));
    const t=calc(v).total,tot=r&&r.bill&&r.total!==null&&isFinite(+r.total)?+r.total:null;
    if(tot===null)return{k:'vbill',st:'unclear',read:[],msg:'AI could not read the bill photo (not a bill or unclear).',ts:Date.now()};
    let st='ok',m=[];
    if(Math.abs(tot-t)>Math.max(2,t*0.02)){st='bad';m.push('Voucher total is ₹ '+R(t)+' but the bill photo shows ₹ '+R(tot)+'.')}
    const n1=lk_(v.bill||''),n2=lk_(String(r.billno||''));if(n1&&n2&&n1!==n2&&!n1.includes(n2)&&!n2.includes(n1)){st='bad';m.push('Bill no. entered '+v.bill+' but photo shows '+r.billno+'.')}
    const vn=lk_(v.vendor||''),pn=lk_(String(r.vendor||''));if(vn&&pn&&pn.length>3&&!vn.split(' ').some(w=>w.length>3&&pn.includes(w))&&!pn.split(' ').some(w=>w.length>3&&vn.includes(w))){if(st==='ok')st='unclear';m.push('Supplier on bill ('+r.vendor+') looks different from '+v.vendor+'.')}
    if(!m.length)m.push('AI read ₹ '+R(tot)+(r.billno?' · bill '+r.billno:'')+' – matches the voucher.');
    return{k:'vbill',st,read:[tot],msg:m.join(' '),ts:Date.now()};
  }catch(e){return null}
}
async function aivGal(g){
  try{
    if(!g.th||!(await AVN.can()))return null;
    const b=await AVN.blob({data:g.th});if(!b)return null;
    const r=await AVN.vision('You are checking a progress photo uploaded by a site supervisor of a construction company. Decide: is it a real photo of a construction site / building work / materials (site_photo), is it sharp and bright enough to be useful (quality good|poor), and what work stage is visible. Flag screenshots, selfies, documents, unrelated or black photos as site_photo false. Return only JSON: {"site_photo":true,"quality":"good","stage":"brickwork","issue":""}',[b]);
    if(!r||typeof r.site_photo!=='boolean')return null;
    let st='ok',msg='AI sees: '+(r.stage||'site work')+'.';
    if(!r.site_photo){st='bad';msg='This does not look like a site photo'+(r.issue?' ('+r.issue+')':'')+'.'}
    else if(r.quality==='poor'){st='unclear';msg='Photo quality is poor'+(r.issue?' ('+r.issue+')':'')+' – retake if possible.'}
    return{k:'gal',st,read:[],msg,ts:Date.now()};
  }catch(e){return null}
}
const aivBadge=a=>a?'<div style="margin-top:4px;font-size:12px;color:'+(a.st==='ok'?'var(--gr)':a.st==='bad'?'var(--rd)':'var(--or)')+'">'+(a.st==='ok'?'✅ AI ':a.st==='bad'?'⚠ AI ':'❓ AI ')+E(a.msg||'')+'</div>':'';
/* ---- audit findings (rule based – instant) ---- */
const AUX={dis:null,busy:false,un:[],un2:[],ts:0,cache:null,deep:''};
const audDis=()=>{if(!AUX.dis){try{AUX.dis=JSON.parse(localStorage.getItem('nc_aud_'+S.me.id)||'[]')}catch(e){AUX.dis=[]}}return AUX.dis};
const audSv=()=>{try{localStorage.setItem('nc_aud_'+S.me.id,JSON.stringify(audDis().slice(-500)))}catch(e){}};
function audClaims(){const L=(S.cl||[]).map(c=>Object.assign({},c,{_k:'cl:'+c.no}));(S.clreqs||[]).filter(r=>r.status==='pending'&&r.data).forEach(r=>L.push(Object.assign({},r.data,{byId:r.byId,byName:r.byName,no:'(pending)',_p:1,_rid:r.id,_k:'rq:'+r.id,ts:r.ts})));return L}
function audFind(){
  const F=[],add=(sev,area,ic,t,sub,key,go)=>F.push({sev,area,ic,t,sub:sub||'',key,go:go||''}),T=today(),now=Date.now(),since=now-75*864e5;
  try{const L=audClaims().filter(c=>c._p||(c.ts||0)>since),byP={};
    L.forEach(c=>{const who=(c.byName||'?')+' · '+(c.date||''),a=c.aiv;
      if(c.kind==='fuel'){(byP[c.byId||c.byName]=byP[c.byId||c.byName]||[]).push(c);
        if(a&&a.st==='bad')add('r','Claims','⛽','Odometer photo does not match – '+who,a.msg,c._k,'claims');else if(a&&a.st==='unclear')add('o','Claims','⛽','Odometer photo unclear – '+who,a.msg,c._k+':u','claims');
        if(!(c.photos||[]).length)add('o','Claims','⛽','Petrol claim without odometer photo – '+who,'₹ '+R(c.amt)+' · '+R(c.km)+' km',c._k+':np','claims');
        if(num(c.km)>200)add('o','Claims','⛽','Very high distance '+R(c.km)+' km in one entry – '+who,c.desc||'',c._k+':km','claims')}
      else{if(a&&a.st==='bad')add('r','Claims','🧾','Bill amount differs from photo – '+who,a.msg,c._k,'claims');
        if(num(c.amt)>=1000&&!(c.photos||[]).length)add('o','Claims','🧾','Expense ₹ '+R(c.amt)+' without bill photo – '+who,(c.cat||'')+' · '+(c.desc||''),c._k+':np','claims')}});
    Object.values(byP).forEach(A=>{A.sort((x,y)=>(x.date||'').localeCompare(y.date||'')||num(x.odoS)-num(y.odoS));
      for(let i=1;i<A.length;i++){const p=A[i-1],c=A[i];if(num(c.odoS)<num(p.odoE)&&c.date>=p.date)add('r','Claims','⛽','Odometer overlap – '+c.byName,'Claim of '+c.date+' starts at '+c.odoS+' but the earlier claim ('+p.date+') ended at '+p.odoE,'ov:'+c._k+p._k,'claims')}
      const d={};A.forEach(c=>{(d[c.date]=d[c.date]||[]).push(c)});Object.keys(d).forEach(k=>{if(d[k].length>1)add('o','Claims','⛽','Two petrol claims on one day – '+A[0].byName+' · '+k,d[k].length+' entries','dd:'+(A[0].byId||A[0].byName)+k,'claims')})});
    const ex={};L.filter(c=>c.kind!=='fuel').forEach(c=>{const k=(c.byId||c.byName)+'|'+c.date+'|'+num(c.amt);(ex[k]=ex[k]||[]).push(c)});
    Object.keys(ex).forEach(k=>{if(ex[k].length>1)add('r','Claims','🧾','Possible duplicate expense – '+ex[k][0].byName+' · '+ex[k][0].date,'₹ '+R(ex[k][0].amt)+' claimed '+ex[k].length+' times','dup:'+k,'claims')});
    AUX.un=L.filter(c=>(c.photos||[]).length&&!c.aiv&&(c.kind==='fuel'||num(c.amt)>=200));
    if(AUX.un.length)add('i','Claims','📷',AUX.un.length+' claim(s) with photos not checked by AI yet','Use “Scan claim photos with AI” above','scan:'+AUX.un.length,'')}catch(e){}
  try{const V=(S.V||[]).filter(v=>v.date>=dAdd(T,-120)),seen={};
    V.forEach(v=>{const t=calc(v).total,k=lk_(v.bill)?lk_(v.vendor)+'|'+lk_(v.bill):lk_(v.vendor)+'|'+t+'|'+v.date;(seen[k]=seen[k]||[]).push(v)});
    Object.keys(seen).forEach(k=>{if(seen[k].length>1)add('r','Vouchers','📋','Possible duplicate bill – '+seen[k][0].vendor,seen[k].map(v=>v.no+' (₹ '+R(calc(v).total)+')').join(' · '),'vd:'+k,'list')});
    V.forEach(v=>{if(calc(v).status==='Overpaid')add('r','Vouchers','💸','Overpaid voucher '+v.no+' – '+v.vendor,'Paid ₹ '+R(calc(v).paid)+' > bill ₹ '+R(calc(v).total),'op:'+v.no,'list')});
    const M={};V.forEach(v=>(v.items||[]).forEach(i=>{if(num(i.r)>0&&i.n){const k=lk_(i.n)+'|'+lk_(i.u);(M[k]=M[k]||[]).push({r:num(i.r),v,n:i.n,u:i.u})}}));
    let n=0;Object.values(M).forEach(A=>{if(A.length<3||n>=8)return;const s=A.map(x=>x.r).sort((a,b)=>a-b),med=s[Math.floor(s.length/2)];A.forEach(x=>{if(n<8&&x.r>med*1.3&&x.v.date>=dAdd(T,-30)){n++;add('o','Vouchers','📈','Rate looks high – '+x.n+' · '+x.v.vendor,'₹ '+R(x.r)+'/'+(x.u||'unit')+' vs usual ₹ '+R(med)+' (+'+Math.round((x.r/med-1)*100)+'%) · '+x.v.no,'rt:'+x.v.no+x.n,'list')}})})}catch(e){}
  try{(S.tk||[]).filter(t=>t.due&&t.due<T&&tkSt(t).status!=='ok').slice(0,12).forEach(t=>add('o','Tasks','📌','Task overdue – '+t.t,(t.site||'')+' · due '+dFmt(t.due),'tk:'+t.id,'tasks'))}catch(e){}
  try{const mn=[];(S.att||[]).forEach(a=>(a.visits||[]).forEach(v=>{
      if(a.date<T&&v.in&&!v.out)add('o','Site visits','📍','No OUT recorded – '+(a.name||'')+' · '+a.date,(v.site||'')+' (IN '+new Date(v.in).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})+')','nout:'+a.id+v.in,'attend');
      else if(v.in&&v.out&&v.out-v.in<10*6e4&&a.date>=dAdd(T,-30)&&!/office/i.test(v.site||''))add('o','Site visits','📍','Very short visit ('+Math.max(1,Math.round((v.out-v.in)/6e4))+' min) – '+(a.name||'')+' · '+a.date,v.site||'','sh:'+a.id+v.in,'attend');
      if(a.date>=dAdd(T,-30)&&!v.manual&&!v.lat&&v.in&&!/office/i.test(v.site||''))add('o','Site visits','📍','Visit without GPS location – '+(a.name||'')+' · '+a.date,v.site||'','ng:'+a.id+v.in,'attend');
      if(v.manual&&a.date>=dAdd(T,-30))mn.push(a)}));
    if(mn.length>=3)add('i','Site visits','✍','Manual (typed) visit entries: '+mn.length+' in 30 days','Check who is entering visits by hand','mn:'+mn.length,'attend')}catch(e){}
  try{ph:{const m=photoMiss();m.forEach(x=>add(x.late?'o':'i','Site photos','🖼','No site photo today – '+x.site,'',' ph:'+x.site+T,'gallery'))}}catch(e){}
  try{ckMiss().forEach(n=>add('o','Checklist','📋','Daily checklist not filled – '+n,'','ck:'+n+T,'checklist'))}catch(e){}
  try{(S.dpa||[]).filter(d=>d.st==='review'&&now-(d.ts||now)>3*864e5).slice(0,8).forEach(d=>add('o','Drawings','✏️','Drawing waiting '+Math.floor((now-d.ts)/864e5)+' days – '+d.title,(d.site||'')+' · stage: '+(d.cur||''),'dp:'+d.id,'dpa'))}catch(e){}
  try{(S.cb||[]).filter(b=>b.t==='b'&&b.status==='raised'&&b.due&&b.due<T&&num(b.amt)-cbRec(b)>0).slice(0,10).forEach(b=>add('r','Client billing','💰','Client payment overdue – '+(b.site||'')+' · '+(b.name||''),'₹ '+R(num(b.amt)-cbRec(b))+' pending since '+dFmt(b.due),'cb:'+b.id,'sflow'))}catch(e){}
  try{AUX.un2=[];const T2=today(),G=(S.gal||[]).filter(g=>(g.day||'')>=dAdd(T2,-7)||(g.ts||0)>now-7*864e5);
    G.forEach(g=>{if(g.aiv&&g.aiv.st==='bad')add('o','Site photos','🖼','Photo is not a proper site photo – '+(g.byName||'')+' · '+(g.site||''),g.aiv.msg,'gb:'+g.id,'gallery');else if(g.aiv&&g.aiv.st==='unclear')add('i','Site photos','🖼','Poor photo quality – '+(g.byName||'')+' · '+(g.site||''),g.aiv.msg,'gq:'+g.id,'gallery');if(!g.aiv&&g.th)AUX.un2.push({t:'gal',o:g})});
    const th={};G.forEach(g=>{if(g.th&&g.th.length>200){const k=g.th.length+':'+g.th.slice(-120);(th[k]=th[k]||[]).push(g)}});
    Object.keys(th).forEach(k=>{if(th[k].length>1)add('o','Site photos','🖼','Same photo uploaded '+th[k].length+' times – '+(th[k][0].byName||''),th[k].map(g=>g.site||'').join(' · '),'gd:'+k,'gallery')});
    (S.V||[]).filter(v=>v.date>=dAdd(T2,-30)).forEach(v=>{const t=calc(v).total;
      if((v.photos||[]).length&&v.aiv){if(v.aiv.st==='bad')add('r','Vouchers','🧾','Bill photo does not match voucher '+v.no+' – '+v.vendor,v.aiv.msg,'vb:'+v.no,'list');else if(v.aiv.st==='unclear')add('i','Vouchers','🧾','Bill photo unclear – '+v.no+' · '+v.vendor,v.aiv.msg,'vq:'+v.no,'list')}
      if((v.photos||[]).length&&!v.aiv)AUX.un2.push({t:'v',o:v});
      if(t>=5000&&!(v.photos||[]).length)add('o','Vouchers','🧾','Voucher ₹ '+R(t)+' without bill photo – '+v.no+' · '+v.vendor,'Ask for the bill photo','vnp:'+v.no,'list')});
    const D=(S.ckp||[]).filter(d=>d.date>=dAdd(T2,-14));
    D.forEach(d=>{const E=Object.values(d.st||{}),ts=E.map(e=>e.ts||0).filter(Boolean);
      if(E.length>=12&&ts.length&&Math.max(...ts)-Math.min(...ts)<90000)add('o','Checklist','📋','Checklist marked in bulk (all within 90 sec) – '+(d.site||'')+' · '+d.date,'Checked by '+(d.by||'?')+' – may not be a real inspection','ckb:'+d.id,'checklist');
      const bd=Object.keys(d.st||{}).filter(k=>d.st[k].s==='bad'&&!d.st[k].v);
      if(bd.length&&d.date<T2)add('o','Checklist','📋',bd.length+' failed item(s) with no remark – '+(d.site||'')+' · '+d.date,'Ask what action was taken','ckf:'+d.id,'checklist');
      const pv=(S.ckp||[]).filter(p=>low(p.site)===low(d.site)&&p.date<d.date).sort((a,b)=>b.date.localeCompare(a.date))[0];
      if(pv&&E.length>=12){const a=Object.keys(d.st).map(k=>k+(d.st[k].s||'')+(d.st[k].v||'')).sort().join('|'),b=Object.keys(pv.st||{}).map(k=>k+(pv.st[k].s||'')+(pv.st[k].v||'')).sort().join('|');if(a===b)add('o','Checklist','📋','Checklist identical to previous day – '+(d.site||'')+' · '+d.date,'Looks copied, not freshly inspected','ckc:'+d.id,'checklist')}})}catch(e){}
  const dis=new Set(audDis());return F.filter(f=>!dis.has(f.key)).sort((a,b)=>'roi'.indexOf(a.sev)-'roi'.indexOf(b.sev));
}
const audBadge=()=>{try{if(!isRA()||!S.cl)return 0;if(!AUX.cache||Date.now()-AUX.ts>45000){AUX.cache=audFind();AUX.ts=Date.now()}return AUX.cache.filter(f=>f.sev==='r').length}catch(e){return 0}};
async function audBatch(max,prog){
  audFind();const Q=AUX.un.map(c=>({t:'c',o:c})).concat(AUX.un2||[]).slice(0,max);let ok=0,bad=0;
  for(let i=0;i<Q.length;i++){const q=Q[i],o=q.o;if(prog)prog(i+1,Q.length);let a=null;
    if(q.t==='c')a=await aivClaim(o,null);else if(q.t==='v')a=await aivVoucher(o);else a=await aivGal(o);
    if(!a)continue;ok++;if(a.st==='bad')bad++;
    try{if(q.t==='c'){if(o._p){const r=(S.clreqs||[]).find(x=>x.id===o._rid);if(r)await S.db.collection('clreq').doc(r.id).set(Object.assign({},r,{id:undefined,data:Object.assign({},r.data,{aiv:a})}))}
        else await S.db.collection('claims').doc(o.no).set(Object.assign({},(S.cl||[]).find(x=>x.no===o.no),{aiv:a}))}
      else if(q.t==='v')await S.db.collection('vouchers').doc(o.no).update({aiv:a});
      else await S.db.collection('gal').doc(o.id).update({aiv:a})}catch(e){}}
  return{ok,bad,n:Q.length}
}
async function audScan(){
  if(AUX.busy)return;if(!(await AVN.can()))return note('AI photo reading is not available in this view',1);
  audFind();if(!AUX.un.length&&!(AUX.un2||[]).length)return note('Everything is already checked by AI');
  AUX.busy=true;let r={ok:0,bad:0};
  try{r=await audBatch(15,(i,n)=>note('🤖 Checking '+i+' of '+n+'…'))}finally{AUX.busy=false}
  note('AI checked '+r.ok+' item(s) – '+r.bad+' mismatch(es)');AUX.cache=null;vAiaud();
}
async function audDeep(F){
  const D=F.slice(0,40).map(f=>'['+f.sev+'] '+f.area+': '+f.t+(f.sub?' – '+f.sub:'')).join('\n');
  if(!D)return note('No findings to review',1);
  note('AI is reviewing…');const r=await aiCall(sm=>sm(AIROLE+' You are the admin\'s audit copilot. Below are automatic red-flag findings from the company app (claims, odometer photos, bills, site visits, tasks, drawings, client payments). Prioritise: (1) what needs action today, (2) what looks like possible misuse or errors and who to talk to, (3) what is probably harmless. Be fair – flag only suspicion, never accuse. Also suggest 2-3 new checks that would help. Reply in Tamil with English terms, short bullets.\n\n'+D+'\n\nToday: '+today(),{cache:false}));
  if(r&&r.text){AUX.deep=r.text;vAiaud()}
}
let AUTOT=0;
async function audAuto(){
  if(!isRA()||AUX.busy||document.hidden||Date.now()-AUTOT<10*60*1000||!S.cl||!S.smp)return;
  AUTOT=Date.now();audFind();if(!AUX.un.length&&!(AUX.un2||[]).length)return;
  AUX.busy=true;let r={bad:0};
  try{r=await audBatch(5)}finally{AUX.busy=false}
  AUX.cache=null;if(r.bad)note('🤖 AI found '+r.bad+' mismatch(es) – see AI Copilot',1);try{bellNow()}catch(e){}
}
function vAiaud(){
  const v=$('#view');if(!isRA()){v.innerHTML='<div class="card"><b>🛡 AI Copilot</b><div class="mu" style="margin-top:6px">Admin only.</div></div>';return}
  const F=audFind();AUX.cache=F;AUX.ts=Date.now();const n={r:0,o:0,i:0};F.forEach(f=>n[f.sev]++);
  const grp={};F.forEach(f=>(grp[f.area]=grp[f.area]||[]).push(f));const col={r:'var(--rd)',o:'var(--or)',i:'var(--gr)'};
  v.innerHTML='<div class="card"><div class="row sp"><b>🛡 AI Copilot</b><span class="mu">'+F.length+' to review</span></div><div class="mu" style="margin-top:4px">Automatic checks on claims, odometer / bill photos, vouchers, site visits, tasks, drawings and client payments. Nothing is blocked – it only shows what to look at.</div>'+
  '<div class="row" style="margin-top:8px;gap:6px"><span class="b po-rejected">🔴 '+n.r+'</span><span class="b po-pending">🟠 '+n.o+'</span><span class="b po-approved">🟢 '+n.i+'</span></div>'+
  '<div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap"><button class="p" data-act="audscan" style="flex:1">📷 Scan photos & bills with AI'+(AUX.un.length+(AUX.un2||[]).length?' ('+(AUX.un.length+(AUX.un2||[]).length)+')':'')+'</button><button class="g" data-act="auddeep" style="flex:1">✨ AI review of findings</button></div></div>'+
  (AUX.deep?'<div class="card"><div class="row sp"><b>✨ AI review</b><button data-act="audx" style="flex:0">✕</button></div><div style="white-space:pre-wrap;margin-top:6px;word-break:break-word">'+E(AUX.deep)+'</div></div>':'')+
  (F.length?Object.keys(grp).map(g=>'<h2 class="hd">'+E(g)+' ('+grp[g].length+')</h2>'+grp[g].map(f=>'<div class="card" style="border-left:4px solid '+col[f.sev]+'"><div class="row" style="flex-wrap:nowrap;gap:8px;align-items:flex-start"><div style="flex:1;min-width:0;word-break:break-word"><b>'+f.ic+' '+E(f.t)+'</b>'+(f.sub?'<div class="mu">'+E(f.sub)+'</div>':'')+'</div><div style="display:flex;flex-direction:column;gap:4px;flex:0">'+(f.go?'<button data-act="audgo" data-g="'+E(f.go)+'" style="padding:4px 10px;min-height:32px">Open</button>':'')+'<button data-act="auddis" data-k="'+E(f.key)+'" style="padding:4px 10px;min-height:32px" title="Reviewed – hide">✓</button></div></div></div>').join('')).join(''):'<div class="card" style="text-align:center">✅ Nothing to flag right now</div>')+
  (audDis().length?'<button class="d" data-act="audreset" style="width:100%;margin-top:10px">↺ Show hidden items again ('+audDis().length+')</button>':'');
}

/* ---- Vendor credit days & due dates ---- */
const vcDays=v=>{const d=(S.vc||[]).find(x=>low(x.vendor)===low(v));return d?num(d.days):0};
function vdueRows(){const L=[],T=today();S.V.forEach(v=>{const b=calc(v).bal;if(b<=0.5)return;const dy=vcDays(v.vendor);if(!(dy>0))return;const dd=dAdd(v.date||T,dy);L.push({v,bal:b,dd,left:dDays(T,dd)})});return L.sort((a,b)=>a.left-b.left)}
function vcredEdit(){
  if(!(isA()||pm('fin')))return;
  const names=[...new Set(vend().map(x=>x.name).concat(S.V.map(v=>v.vendor)).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  ovx('<b>⚙ Vendor credit days</b><div class="mu">How many days after the bill date each vendor expects payment. Leave blank / 0 for no reminder.</div><div style="max-height:55vh;overflow:auto">'+names.map((n,i)=>'<label>'+E(n)+'</label><input data-vc="'+i+'" inputmode="numeric" value="'+(vcDays(n)||'')+'">').join('')+'</div>','Save',async d=>{
    try{for(let i=0;i<names.length;i++){const v=Math.round(num(d.querySelector('[data-vc="'+i+'"]').value)),id=skey(names[i]),old=vcDays(names[i]);if(v===old)continue;if(v>0)await S.db.collection('vcred').doc(id).set({id,vendor:names[i],days:v,ts:Date.now()});else await S.db.collection('vcred').doc(id).delete()}note('Credit days saved')}catch(e){note('Could not save: '+(e.code||e.message),1);return false}
    setTimeout(()=>{if(S.tab==='report'&&S.rv.id==='vdue')vRepOne()},300);return true});
}
/* ---- Registers (snag / safety / tools / documents) ---- */
const RGC={
 snag:{tab:'snag',col:'rg_snag',nm:'Snag item',st:['open','fixed','verified'],done:['verified'],req:'desc',lbl:'🔧 Snag / punch list',f:[['site','Site','site'],['area','Area / room','text'],['desc','What needs fixing','area'],['who','Assigned to','text'],['due','Fix by','date'],['pri','Priority','sel',['Low','Medium','High']]],tl:r=>r.desc,sb:r=>[r.site,r.area,r.who&&'→ '+r.who,r.due&&'fix by '+dFmt(r.due),r.pri].filter(Boolean).join(' · '),al:r=>r.status!=='verified'&&r.due&&r.due<today()},
 safe:{tab:'safe',col:'rg_safe',nm:'Safety entry',st:['logged','closed'],done:['closed'],req:'desc',lbl:'🦺 Safety log',f:[['type','Type','sel',['Toolbox talk','Incident / accident','Near miss','PPE check','Site safety inspection']],['site','Site','site'],['date','Date','date'],['desc','Details','area'],['ppl','People involved / attended','text'],['act','Action taken / to take','area']],tl:r=>(r.type||'')+': '+(r.desc||''),sb:r=>[r.site,r.date&&dFmt(r.date),r.ppl].filter(Boolean).join(' · '),al:r=>r.status==='logged'&&/Incident|Near/.test(r.type||'')},
 eqp:{tab:'eqp',col:'rg_eqp',nm:'Tool / machine',st:['available','in use','repair','lost'],done:[],req:'name',lbl:'🧰 Tools & machinery',f:[['name','Tool / machine name','text'],['code','Tag / serial no.','text'],['cat','Category','sel',['Hand tool','Power tool','Machine','Scaffolding','Shuttering / centering','Vehicle','Other']],['site','Now at (site)','site'],['holder','With (person)','text'],['val','Value / rent per day ₹','num']],tl:r=>r.name+(r.code?' ['+r.code+']':''),sb:r=>[r.cat,r.site&&'at '+r.site,r.holder&&'with '+r.holder,r.val&&'₹ '+r.val].filter(Boolean).join(' · '),al:r=>r.status==='repair'||r.status==='lost'},
 lead:{tab:'lead',col:'rg_lead',nm:'Enquiry',st:['new','contacted','site visit','quoted','won','lost'],done:['won','lost'],req:'name',lbl:'📞 Enquiries',f:[['name','Customer name','text'],['phone','Phone','text'],['src','Source','sel',['Walk-in','Phone call','Reference','Social media','Board / hoarding','Other']],['loc','Plot location','text'],['need','Requirement (area, floors, budget)','area'],['val','Expected value ₹','num'],['fu','Next follow-up','date']],tl:r=>r.name+(r.phone?' · '+r.phone:''),sb:r=>[r.src,r.loc,r.need,r.val&&'₹ '+r.val,r.fu&&'follow-up '+dFmt(r.fu)].filter(Boolean).join(' · '),al:r=>!['won','lost'].includes(r.status)&&r.fu&&r.fu<=today()},
 warr:{tab:'warr',col:'rg_warr',nm:'Handover',st:['handed over','warranty claim','closed'],done:['closed'],req:'site',lbl:'🏠 Handover & warranty',f:[['site','Site / project','site'],['client','Client name','text'],['hd','Handover date','date'],['wtill','Warranty valid till','date'],['pend','Pending / snag items at handover','area'],['note','Notes','area']],tl:r=>(r.site||'')+(r.client?' – '+r.client:''),sb:r=>[r.hd&&'handed '+dFmt(r.hd),r.wtill&&'warranty till '+dFmt(r.wtill),r.pend].filter(Boolean).join(' · '),al:r=>r.status!=='closed'&&r.wtill&&r.wtill<=dAdd(today(),30)},
 capr:{tab:'capr',col:'rg_capr',nm:'Client approval',st:['sent','approved','changes asked','rejected'],done:['approved','rejected'],req:'title',lbl:'✅ Client approvals',f:[['site','Site','site'],['type','What needs approval','sel',['Drawing / design','Material / finish selection','Stage bill / payment','Estimate / quotation','Schedule change','Extra work (variation)','Other']],['title','Title / reference','text'],['amt','Amount ₹ (if any)','num'],['client','Client name','text'],['phone','Client WhatsApp number','text'],['cemail','Client e-mail (for e-mail approval, and for app login if invited)','text'],['sent','Sent on','date'],['via','Approved through','sel',['WhatsApp reply','Phone call','In person','Signed paper','Email']],['desc','Details / what changes','area']],tl:r=>(r.type||'')+' – '+(r.title||''),sb:r=>[r.site,r.client,r.amt&&'₹ '+r.amt,r.sent&&'sent '+dFmt(r.sent),r.via&&r.status!=='sent'&&'via '+r.via,r.cnote&&'Client: '+r.cnote].filter(Boolean).join(' · '),al:r=>r.status==='sent'&&(r.sent||rpDay(r.ts))<=dAdd(today(),-3)},
 quot:{tab:'quot',col:'rg_quot',nm:'Quotation',st:['draft','sent','accepted','rejected'],done:['accepted','rejected'],req:'title',lbl:'📝 Quotations',f:[['site','Site','site'],['title','Project / quotation title','text'],['qtype','Quotation type','sel',SFQT],['client','Client name','text'],['phone','Client WhatsApp number','text'],['cemail','Client e-mail','text'],['items','Items – one per line:  description | qty | unit | rate','area'],['gst','GST % (0 if none)','num'],['scope','Scope of work (leave empty = auto text, or tap ✨ Scope)','area'],['terms','Terms & conditions (leave empty = standard terms)','area'],['valid','Valid till','date']],tl:r=>(r.qno?quNo(r)+' · ':'')+(r.title||'Quotation'),sb:r=>[r.site,r.qtype,r.client,'₹ '+R(quTotal(r).tot),r.valid&&'valid till '+dFmt(r.valid)].filter(Boolean).join(' · '),al:r=>r.status==='sent'&&!!r.valid&&r.valid<today()},
 tmpl:{tab:'tmpl',col:'rg_tmpl',nm:'Template',st:['active','archived'],done:['archived'],req:'title',lbl:'📋 Message templates',f:[['title','Template name','text'],['cat','Type','sel',['Client message','Vendor message','Staff message','Quotation text','Other']],['body','Message text','area']],tl:r=>r.title||'Template',sb:r=>[r.cat,(r.body||'').slice(0,70)].filter(Boolean).join(' · '),al:r=>false},
 bplan:{tab:'bplan',col:'rg_bplan',nm:'Planned item',st:['planned','done'],done:['done'],req:'desc',lbl:'💼 Planned budget items',f:[['type','Type','sel',['Expense – to pay','Receipt – to receive']],['desc','What (e.g. cement for slab, EMI, rent)','text'],['party','Party / vendor / client','text'],['amt','Amount ₹','num'],['date','Date','date'],['site','Site (optional)','site'],['note','Note','area']],tl:r=>r.desc||'Planned item',sb:r=>[r.type,r.party,r.amt&&'₹ '+r.amt,r.date&&dFmt(r.date)].filter(Boolean).join(' · '),al:r=>false},
 docx:{tab:'docx',col:'rg_docx',nm:'Document',st:['active','renewed','closed'],done:['closed'],req:'title',lbl:'📁 Documents & expiry',f:[['title','Document name','text'],['type','Type','sel',['Agreement','Licence / registration','Insurance','Approval / permit','Warranty','Client document','Other']],['site','Site','site'],['party','Party / authority','text'],['expiry','Valid till (expiry)','date'],['note','Notes','area']],tl:r=>r.title,sb:r=>[r.type,r.site,r.party,r.expiry&&'valid till '+dFmt(r.expiry)].filter(Boolean).join(' · '),al:r=>r.status==='active'&&r.expiry&&r.expiry<=dAdd(today(),30)}
};
const RGV={};
const rgCan=r=>isA()||r.by===S.me.id;
function rgField(k,f,v){const id='rgf_'+f[0],t=f[2],val=v==null?'':v;let inp;
  if(t==='area')inp='<textarea id="'+id+'" rows="3">'+E(val)+'</textarea>';
  else if(t==='sel')inp='<select id="'+id+'">'+f[3].map(o=>'<option'+(o===val?' selected':'')+'>'+E(o)+'</option>').join('')+'</select>';
  else if(t==='site')inp='<select id="'+id+'"><option value="">— none —</option>'+siteNames().map(n=>'<option value="'+E(n)+'"'+(n===val?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select>';
  else if(t==='date')inp='<input type="date" id="'+id+'" value="'+E(val)+'">';
  else inp='<input id="'+id+'"'+(t==='num'?' inputmode="decimal"':'')+' value="'+E(val)+'">';
  return'<label>'+E(f[1])+'</label>'+inp}
function rgAlerts(){let n=0;Object.keys(RGC).forEach(k=>{const c=RGC[k];(S.rg[k]||[]).forEach(r=>{if(c.al(r))n++})});return n}
function vClApr(){
  const all=(S.rg.capr||[]).filter(r=>S.me.h&&r.ch===S.me.h).sort((a,b)=>(a.status==='sent'?0:1)-(b.status==='sent'?0:1)||(b.ts||0)-(a.ts||0));
  let h='<div class="card"><b>✅ Your approvals – Nachiyar Construction</b><div class="mu">Please check each item and tap <b>Approve</b>, or <b>Request changes</b> and tell us what to change.</div></div>';
  h+=all.length?all.map(r=>'<div class="card"><div class="row sp"><b>'+E((r.type||'')+' – '+(r.title||''))+'</b><span class="chip '+(r.status==='approved'?'approved':r.status==='rejected'||r.status==='changes asked'?'rejected':'pending')+'" style="flex:0;white-space:nowrap">'+E(r.status==='sent'?'waiting for you':r.status)+'</span></div><div class="mu">'+E([r.site,r.amt&&'₹ '+r.amt,r.sent&&'sent '+dFmt(r.sent)].filter(Boolean).join(' · '))+'</div>'+(r.desc?'<div style="margin:6px 0">'+E(r.desc)+'</div>':'')+(r.cnote?'<div class="mu">Your note: '+E(r.cnote)+'</div>':'')+(r.status==='sent'||r.status==='changes asked'?'<div class="row" style="margin-top:8px"><button class="p" data-act="rgcl" data-k="capr" data-id="'+r.id+'" data-v="approved">✅ Approve</button><button data-act="rgcl" data-k="capr" data-id="'+r.id+'" data-v="changes asked">✏ Request changes</button></div>':'')+'</div>').join(''):'<div class="card mu">Nothing is waiting for your approval right now.</div>';
  $('#view').innerHTML=h;
}
function vReg(key){
  if(key==='bplan')return vBplan();
  if(key==='capr'&&isCl())return vClApr();
  const c=RGC[key],V=RGV[key]=RGV[key]||{site:'',st:'act'},all=S.rg[key]||[];
  const isDone=r=>c.done.includes(r.status);
  const L=all.filter(r=>(!V.site||low(r.site)===low(V.site))&&(V.st==='all'||(V.st==='act'?!isDone(r):V.st==='alert'?c.al(r):r.status===V.st))).sort((a,b)=>(c.al(b)?1:0)-(c.al(a)?1:0)||(b.ts||0)-(a.ts||0));
  const cnt={};c.st.forEach(s=>cnt[s]=all.filter(r=>r.status===s).length);
  const cl=s=>({open:'rejected',fixed:'approved',verified:'verified',logged:'pending',closed:'verified',available:'verified','in use':'approved',repair:'rejected',lost:'rejected',active:'approved',renewed:'verified'})[s]||'pending';
  let h='<div class="card"><div class="row sp"><div class="mu">'+c.st.map(s=>E(s)+': <b>'+cnt[s]+'</b>').join(' · ')+'</div><button class="p" data-act="rgadd" data-k="'+key+'" style="flex:0;white-space:nowrap">➕ Add</button></div><div class="g2"><div><label>Site</label><select data-rgf="site" data-k="'+key+'"><option value="">All sites</option>'+siteNames().map(n=>'<option value="'+E(n)+'"'+(n===V.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select></div><div><label>Show</label><select data-rgf="st" data-k="'+key+'"><option value="act"'+(V.st==='act'?' selected':'')+'>Open items</option><option value="alert"'+(V.st==='alert'?' selected':'')+'>Needs attention</option><option value="all"'+(V.st==='all'?' selected':'')+'>Everything</option>'+c.st.map(s=>'<option value="'+s+'"'+(V.st===s?' selected':'')+'>'+E(s)+'</option>').join('')+'</select></div></div>'+(V.site?siteLinks(V.site,c.tab):'')+'</div>';
  h+=L.length?L.map(r=>'<div class="card"'+(c.al(r)?' style="border-left:4px solid #c62828"':'')+'><div class="row sp"><b>'+E(c.tl(r))+'</b><span class="chip '+cl(r.status)+'" style="flex:0;white-space:nowrap">'+E(r.status)+'</span></div><div class="mu">'+E(c.sb(r))+'</div>'+(r.act?'<div class="mu">Action: '+E(r.act)+'</div>':'')+(r.note?'<div class="mu">'+E(r.note)+'</div>':'')+(c.al(r)?'<div style="color:#c62828;font-size:.85em"><b>⚠ '+(key==='snag'?'Overdue':key==='docx'?(r.expiry<today()?'EXPIRED':'Expires in '+dDays(today(),r.expiry)+' day(s)'):'Needs attention')+'</b></div>':'')+'<div class="mu" style="font-size:.8em">'+E(pName(r.byId||r.by,r.byName))+' · '+dT(r.ts)+(r.trail&&r.trail.length>1?' · '+r.trail.length+' updates':'')+'</div><div class="row" style="margin-top:6px"><button class="p" data-act="rgst" data-k="'+key+'" data-id="'+r.id+'">Update status</button>'+(key==='quot'||key==='capr'?'<button data-act="rgem" data-k="'+key+'" data-id="'+r.id+'" style="flex:0" title="E-mail">✉️</button><button data-act="rgrp" data-k="'+key+'" data-id="'+r.id+'" style="flex:0;white-space:nowrap" title="Record e-mail reply">📥 Reply</button>':'')+(key==='quot'?'<button data-act="rgqp" data-k="quot" data-id="'+r.id+'" style="flex:0">📄</button><button data-act="rgqw" data-k="quot" data-id="'+r.id+'" style="flex:0">📲</button><button data-act="rgqs" data-k="quot" data-id="'+r.id+'" style="flex:0;white-space:nowrap">✨ Scope</button>':'')+(key==='tmpl'?'<button data-act="rgtu" data-k="tmpl" data-id="'+r.id+'" style="flex:0;white-space:nowrap">📲 Use</button>':'')+(key==='capr'?'<button data-act="rgwa" data-k="capr" data-id="'+r.id+'" style="flex:0;white-space:nowrap">📲 Send</button>':'')+(rgCan(r)?'<button data-act="rgedit" data-k="'+key+'" data-id="'+r.id+'" style="flex:0">✏</button><button data-act="rgdel" data-k="'+key+'" data-id="'+r.id+'" style="flex:0">🗑</button>':'')+'</div></div>').join(''):'<div class="card mu">Nothing here. Tap ➕ Add to create the first entry.</div>';
  h+='<button class="g" data-act="rpgo" data-id="'+key+'" style="width:100%">📊 Open report / download</button>';
  $('#view').innerHTML=h;
}
