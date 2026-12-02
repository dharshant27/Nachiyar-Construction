/* ===== v77: indent->PO, labour attendance, photo reminders ===== */
S.ind=[];S.la=[];
const INV={st:'act'};
const indCan=()=>isA()||pm('po');
const INST={pending:'Waiting',approved:'Approved',rejected:'Rejected',ordered:'PO raised'};
function vIndent(){
  const L=S.ind.filter(x=>INV.st==='all'||(INV.st==='act'?(x.status==='pending'||x.status==='approved'):x.status===INV.st)).filter(x=>indCan()||x.by===S.me.id).sort((a,b)=>(b.ts||0)-(a.ts||0));
  let h='<div class="card"><div class="row sp"><div class="mu">Site engineer asks → approver approves → PO is made from it</div><button class="p" data-act="indadd" style="flex:0;white-space:nowrap">➕ New indent</button></div><label>Show</label><select data-indf><option value="act"'+(INV.st==='act'?' selected':'')+'>Open</option><option value="all"'+(INV.st==='all'?' selected':'')+'>All</option>'+Object.keys(INST).map(k=>'<option value="'+k+'"'+(INV.st===k?' selected':'')+'>'+INST[k]+'</option>').join('')+'</select></div>';
  h+=L.length?L.map(x=>{const cl={pending:'pending',approved:'approved',rejected:'rejected',ordered:'verified'}[x.status];
    return'<div class="card"><div class="row sp"><b>'+E(sD(x.site||'-'))+'</b><span class="chip '+cl+'" style="flex:0;white-space:nowrap">'+E(INST[x.status]||x.status)+'</span></div><div class="mu">Need by '+(x.need?dFmt(x.need):'—')+' · '+E(pName(x.byId||x.by,x.byName))+' · '+dT(x.ts)+'</div><div style="margin:6px 0">'+(x.items||[]).map(i=>'• '+E(i.n)+' — <b>'+E(i.q)+' '+E(i.u||'')+'</b>').join('<br>')+'</div>'+(x.note?'<div class="mu">'+E(x.note)+'</div>':'')+(x.decNote?'<div class="mu">'+E(x.decBy||'')+': '+E(x.decNote)+'</div>':'')+
    '<div class="row" style="margin-top:6px">'+(x.status==='pending'&&indCan()?'<button class="p" data-act="indapp" data-id="'+x.id+'">✔ Approve</button><button class="d" data-act="indrej" data-id="'+x.id+'">✖ Reject</button>':'')+((x.status==='approved'||x.status==='pending')?'<button data-act="indq" data-id="'+x.id+'">💬 Quotes ('+((x.quotes||[]).length)+')</button>':'')+(x.status==='approved'&&pm('po')?'<button class="p" data-act="indpo" data-id="'+x.id+'">🛒 Make PO</button>':'')+((isA()||(x.by===S.me.id&&x.status==='pending'))?'<button data-act="inddel" data-id="'+x.id+'" style="flex:0">🗑</button>':'')+'</div></div>'}).join(''):'<div class="card mu">No indents.</div>';
  h+='<button class="g" data-act="rpgo" data-id="indent" style="width:100%">📊 Open report / download</button>';
  $('#view').innerHTML=h;
}
async function indAct(a,b){
  if(S.role==='viewer')return;const col=S.db.collection('indent'),x=S.ind.find(q=>q.id===b.dataset.id);
  const done=m=>{note(m);setTimeout(()=>{if(S.tab==='indent')vIndent()},250)};
  try{
  if(a==='indadd'){let rows='';for(let i=0;i<6;i++)rows+='<div class="row" style="flex-wrap:nowrap"><input data-in="n" placeholder="Material '+(i+1)+'" style="flex:3"><input data-in="q" inputmode="decimal" placeholder="Qty" style="flex:1"><input data-in="u" placeholder="Unit" style="flex:1"></div>';
    ovx('<b>New material indent</b><label>Site</label>'+siteSel('in_s','')+'<label>Needed by</label><input type="date" id="in_d" value="'+dAdd(today(),2)+'"><div class="mu" style="margin-top:6px">Material · quantity · unit (Bag, Nos, Kg…)</div><div style="max-height:36vh;overflow:auto">'+rows+'</div><label>Note</label><input id="in_n">','Send indent',async d=>{
      const site=d.querySelector('#in_s').value,items=[...d.querySelectorAll('.row')].filter(r=>r.querySelector('[data-in=n]')).map(r=>({n:r.querySelector('[data-in=n]').value.trim(),q:r.querySelector('[data-in=q]').value.trim(),u:r.querySelector('[data-in=u]').value.trim()})).filter(i=>i.n);
      if(!site||!items.length||items.some(i=>!(num(i.q)>0))){note('Choose site and give each material a quantity',1);return false}
      const id='in'+Date.now().toString(36);await col.doc(id).set({id,site,items,need:d.querySelector('#in_d').value,note:d.querySelector('#in_n').value.trim(),status:'pending',by:S.me.id,byName:chMe(),ts:Date.now()});done('Indent sent for approval');return true});return}
  if(!x)return;
  if(a==='indq'){indQuotes(x.id);return}
  if(a==='indapp'){if(!indCan())return;await col.doc(x.id).update({status:'approved',decBy:chMe(),decNote:'Approved',decTs:Date.now()});done('Approved');return}
  if(a==='indrej'){if(!indCan())return;const v=await dlg('<b>Reject indent</b><label>Reason</label><input>');if(!v)return;await col.doc(x.id).update({status:'rejected',decBy:chMe(),decNote:v[0]||'Rejected',decTs:Date.now()});done('Rejected');return}
  if(a==='indpo'){if(!pm('po'))return;S.cur={date:today(),site:x.site,items:(x.items||[]).map(i=>({n:i.n,u:i.u||'',q:i.q})),rem:'From indent by '+x.byName};await col.doc(x.id).update({status:'ordered',decBy:chMe(),decNote:'PO being made',decTs:Date.now()});S.poForm=true;go('po');return}
  if(a==='inddel'){if(!(await cf('Delete this indent?')))return;await col.doc(x.id).delete();done('Deleted')}
  }catch(e){note('Could not save: '+(e.code||e.message),1)}
}

/* ---- Vendor quotation comparison (linked to indent) ---- */
function qTot(x,q){return(x.items||[]).reduce((t,i,k)=>t+num(i.q)*num(q.rates&&q.rates[k]),0)+num(q.tr)}
function indQuotes(id){
  const x=S.ind.find(q=>q.id===id);if(!x)return;const Q=(x.quotes||[]).filter(q=>q.v),its=x.items||[];
  const tots=Q.map(q=>qTot(x,q)),best=tots.length?Math.min.apply(null,tots.filter(t=>t>0).concat([Infinity])):0;
  const lowIt=its.map((i,k)=>{const r=Q.map(q=>num(q.rates&&q.rates[k])).filter(v=>v>0);return r.length?Math.min.apply(null,r):0});
  const alt=its.reduce((t,i,k)=>t+num(i.q)*lowIt[k],0);
  let h='<b>💬 Quotations – '+E(sD(x.site))+'</b><div class="mu">'+its.map(i=>E(i.n)+' '+E(i.q)+' '+E(i.u||'')).join(' · ')+'</div>';
  h+=Q.length?'<div class="sc" style="margin-top:8px"><table><tr><th>Vendor</th>'+its.map(i=>'<th class="r">'+E(i.n)+' ₹</th>').join('')+'<th class="r">Transport</th><th class="r">Total ₹</th><th>Days</th><th>Terms</th></tr>'+Q.map((q,j)=>'<tr><td><b>'+E(q.v)+'</b></td>'+its.map((i,k)=>{const r=num(q.rates&&q.rates[k]);return'<td class="r"'+(r>0&&r===lowIt[k]?' style="color:#2e7d32;font-weight:700"':'')+'>'+(r>0?R(r).replace(/\.00$/,'')+(r===lowIt[k]?' ★':''):'-')+'</td>'}).join('')+'<td class="r">'+(num(q.tr)?R(q.tr).replace(/\.00$/,''):'-')+'</td><td class="r"'+(tots[j]===best&&tots[j]>0?' style="color:#2e7d32;font-weight:700"':'')+'>'+R(tots[j]).replace(/\.00$/,'')+(tots[j]===best&&tots[j]>0?' ✔ lowest':'')+'</td><td>'+E(q.days||'')+'</td><td>'+E(q.terms||'')+'</td></tr>').join('')+'</table></div><div class="mu" style="margin-top:6px">★ = lowest rate for that item. '+(alt>0&&Q.length>1?'If each item is bought from its cheapest vendor: ₹ '+R(alt).replace(/\.00$/,'')+' (before transport; needs separate POs).':'')+'</div>':'<div class="mu" style="margin-top:8px">No quotes yet. Tap “Add quote”.</div>';
  const canQ=indCan()||x.by===S.me.id;
  const ex=[];if(canQ)ex.push({l:'➕ Add quote',c:'p',f:()=>{indQAdd(id);return true}});
  if(pm('po'))Q.forEach((q,j)=>ex.push({l:'🛒 PO – '+q.v.slice(0,14),c:'',f:async()=>{const vn=vend().find(v=>low(v.name)===low(q.v));S.cur={date:today(),site:x.site,vendor:q.v,phone:(vn&&vn.phone)||'',items:its.map((i,k)=>({n:i.n,u:i.u||'',q:i.q,r:String(num(q.rates&&q.rates[k])||'')})),rem:'Indent by '+x.byName+(q.terms?' · Terms: '+q.terms:'')+(q.days?' · Delivery: '+q.days:'')};try{await S.db.collection('indent').doc(x.id).update({status:'ordered',win:q.v,decBy:chMe(),decNote:'PO to '+q.v,decTs:Date.now()})}catch(e){}S.poForm=true;go('po');return true}}));
  if(canQ&&Q.length)ex.push({l:'🗑 Clear quotes',c:'d',f:async()=>{if(!(await cf('Remove all quotes?')))return false;await S.db.collection('indent').doc(x.id).update({quotes:[]});return true}});
  ovx(h,'Close',()=>true,ex);
}
function indQAdd(id){
  const x=S.ind.find(q=>q.id===id);if(!x)return;const its=x.items||[];
  const names=[...new Set(vend().map(v=>v.name).filter(Boolean))];
  ovx('<b>Add vendor quote</b><label>Vendor</label><input id="iq_v" list="iq_dl" placeholder="Choose or type"><datalist id="iq_dl">'+names.map(n=>'<option value="'+E(n)+'">').join('')+'</datalist>'+its.map((i,k)=>'<label>'+E(i.n)+' ('+E(i.q)+' '+E(i.u||'')+') – rate ₹ per '+E(i.u||'unit')+'</label><input data-iqr="'+k+'" inputmode="decimal">').join('')+'<label>Transport / unloading ₹ (total)</label><input id="iq_t" inputmode="decimal"><label>Delivery in (days)</label><input id="iq_d"><label>Payment terms</label><input id="iq_p" placeholder="e.g. 15 days credit, GST extra">','Save quote',async d=>{
    const v=d.querySelector('#iq_v').value.trim(),rates=its.map((i,k)=>d.querySelector('[data-iqr="'+k+'"]').value.trim());
    if(!v||!rates.some(r=>num(r)>0)){note('Enter vendor and at least one rate',1);return false}
    const q={v,rates,tr:d.querySelector('#iq_t').value.trim(),days:d.querySelector('#iq_d').value.trim(),terms:d.querySelector('#iq_p').value.trim(),by:chMe(),ts:Date.now()};
    const Q=(x.quotes||[]).filter(z=>low(z.v)!==low(v)).concat([q]);
    try{await S.db.collection('indent').doc(x.id).update({quotes:Q});note('Quote saved');setTimeout(()=>indQuotes(id),350)}catch(e){note('Could not save: '+(e.code||e.message),1);return false}return true});
}
/* ---- Labour attendance with photo + GPS ---- */
const LA={site:'',date:'',rows:null,photo:'',th:'',gps:null,doc:null};
const laId=(s,d)=>skey(s)+'_'+d;
function laLoad(){
  const sites=siteNames();if(!LA.site||!sites.includes(LA.site))LA.site=sites[0]||'';if(!LA.date)LA.date=today();
  const d=S.la.find(x=>x.id===laId(LA.site,LA.date));LA.doc=d||null;
  if(d){LA.rows=clone(d.rows||[]);LA.photo=d.photo||'';LA.th=d.th||'';LA.gps=d.gps||null}
  else{const prev=S.la.filter(x=>low(x.site)===low(LA.site)&&x.date<LA.date).sort((a,b)=>b.date.localeCompare(a.date))[0];LA.rows=prev?(prev.rows||[]).map(r=>({n:r.n,t:r.t||'',st:'P'})):[];LA.photo='';LA.th='';LA.gps=null}
}
const laLocked=()=>LA.doc&&LA.doc.by!==S.me.id&&!isA();
function vLatt(){
  if(LA.rows===null)laLoad();
  const sites=siteNames(),P=LA.rows.filter(r=>r.st==='P').length,H=LA.rows.filter(r=>r.st==='H').length,A=LA.rows.filter(r=>r.st==='A').length,lk=laLocked();
  let h='<div class="card"><div class="g2"><div><label>Site</label><select data-lasite>'+sites.map(n=>'<option value="'+E(n)+'"'+(n===LA.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select></div><div><label>Date</label><input type="date" data-ladate value="'+LA.date+'"></div></div>'+siteLinks(LA.site,'latt')+(LA.doc?'<div class="mu">Saved by '+E(LA.doc.byName||'')+(lk?' – view only':'')+'</div>':'<div class="mu">Not saved yet. Everyone from yesterday’s list is marked Present – change as needed.</div>')+'</div>';
  h+='<div class="card"><div class="tot"><div class="tl"><span>Present</span><b>'+P+'</b></div><div class="tl"><span>Half day</span><b>'+H+'</b></div><div class="tl"><span>Absent</span><b>'+A+'</b></div><div class="tl big"><span>Man-days</span><b>'+(P+H*.5)+'</b></div></div></div>';
  h+='<div class="card">'+(LA.rows.length?LA.rows.map((r,i)=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(r.n)+(r.t?' <span class="mu">'+E(r.t)+'</span>':'')+'</span><span style="flex:0;white-space:nowrap">'+['P','H','A'].map(s=>'<button data-act="lamark" data-i="'+i+'" data-s="'+s+'" class="'+(r.st===s?'p':'')+'" style="flex:0;padding:6px 12px;margin-left:3px"'+(lk?' disabled':'')+'>'+s+'</button>').join('')+(lk?'':'<button data-act="ladel" data-i="'+i+'" style="flex:0;padding:6px 8px;margin-left:3px">✕</button>')+'</span></div>').join(''):'<div class="mu">No workers yet.</div>')+(lk?'':'<button class="g" data-act="laadd" style="width:100%;margin-top:8px">＋ Add worker</button>')+'<div class="mu" style="margin-top:4px">P = Present · H = Half day · A = Absent</div></div>';
  h+='<div class="card"><b>Proof</b><div class="row" style="margin-top:6px">'+(LA.th?'<img src="'+LA.th+'" style="width:72px;height:72px;object-fit:cover;border-radius:8px">':'')+(lk?'':'<label class="btn" style="margin:0;cursor:pointer;display:inline-block;padding:10px 14px;border:1px solid var(--ln);border-radius:8px">📷 '+(LA.th?'Retake':'Take group photo')+'<input type="file" accept="image/*" capture="environment" id="la_ph" style="display:none"></label><button data-act="lagps">'+(LA.gps?'📍 Location ✔':'📍 Add location')+'</button>')+'</div>'+(LA.gps?'<div class="mu">Lat '+LA.gps.la.toFixed(5)+', Lng '+LA.gps.lo.toFixed(5)+'</div>':'')+'</div>';
  if(!lk)h+='<button class="p" data-act="lasave" style="width:100%">💾 Save attendance</button>';
  const hist=S.la.filter(x=>low(x.site)===low(LA.site)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,7);
  if(hist.length)h+='<h2 class="hd">Last days – '+E(sD(LA.site))+'</h2><div class="card">'+hist.map(x=>{const p=(x.rows||[]).filter(r=>r.st==='P').length,hf=(x.rows||[]).filter(r=>r.st==='H').length;return'<div class="row sp" style="padding:5px 0"><span>'+dFmt(x.date)+'</span><span class="mu" style="flex:0;white-space:nowrap">'+(p+hf*.5)+' man-days'+(x.photo?' 📷':'')+(x.gps?' 📍':'')+'</span></div>'}).join('')+'</div>';
  h+='<button class="g" data-act="rpgo" data-id="latt" style="width:100%">📊 Open report / download</button>';
  $('#view').innerHTML=h;
}
async function laAct(a,b){
  if(S.role==='viewer')return;
  if(a==='lamark'){LA.rows[+b.dataset.i].st=b.dataset.s;vLatt();return}
  if(a==='ladel'){LA.rows.splice(+b.dataset.i,1);vLatt();return}
  if(a==='laadd'){const v=await dlg('<b>Add worker</b><label>Name</label><input><label>Trade (optional)</label><input placeholder="Mason / Helper / Centering">');if(!v||!v[0])return;LA.rows.push({n:v[0],t:v[1]||'',st:'P'});vLatt();return}
  if(a==='lagps'){if(!navigator.geolocation)return note('Location not available',1);note('Getting location…');navigator.geolocation.getCurrentPosition(p=>{LA.gps={la:p.coords.latitude,lo:p.coords.longitude};vLatt()},()=>note('Could not get location – allow location access',1),{enableHighAccuracy:true,timeout:15000});return}
  if(a==='lasave'){
    if(!LA.rows.length)return note('Add at least one worker',1);
    try{const id=laId(LA.site,LA.date);await S.db.collection('latt').doc(id).set({id,site:LA.site,date:LA.date,rows:LA.rows,photo:LA.photo,th:LA.th,gps:LA.gps,by:(LA.doc&&LA.doc.by)||S.me.id,byName:(LA.doc&&LA.doc.byName)||chMe(),ts:Date.now()});note('Attendance saved');}catch(e){note('Could not save: '+(e.code||e.message),1)}}
}
document.addEventListener('change',async e=>{const t=e.target;if(!t)return;
  if(t.dataset&&t.dataset.indf!==undefined){INV.st=t.value;if(S.tab==='indent')vIndent()}
  else if(t.dataset&&t.dataset.lasite!==undefined){LA.site=t.value;LA.rows=null;vLatt()}
  else if(t.dataset&&t.dataset.ladate!==undefined){LA.date=t.value||today();LA.rows=null;vLatt()}
  else if(t.id==='la_ph'&&t.files&&t.files[0]){try{note('Adding photo…');const d=await shrink(t.files[0]),th=await thumbOf(d),id='la'+Date.now().toString(36);await S.db.collection('photos').doc(id).set({data:d,by:S.me.name,ts:Date.now(),site:LA.site,att:1});LA.photo=id;LA.th=th;vLatt()}catch(x){note('Photo failed: '+(x.message||''),1)}}});
/* ---- Daily site photo / checklist reminder ---- */
function activeSitesToday(){
  const T=today(),m=new Set();
  (S.ls||[]).forEach(x=>{if(x.date===T&&x.site)m.add(x.site)});
  S.la.forEach(x=>{if(x.date===T&&x.site)m.add(x.site)});
  (S.att||[]).filter(x=>(x.date||String(x.id||'').slice(0,10))===T).forEach(x=>(x.visits||[]).forEach(v=>{if(v.site)m.add(v.site)}));
  return[...m];
}
function photoMiss(){
  const T=today(),hr=new Date().getHours();if(hr<15)return[];
  const mine=!isA();let L=activeSitesToday();
  if(mine){const my=new Set();(S.att||[]).filter(x=>x.uid===S.me.id&&(x.date||String(x.id||'').slice(0,10))===T).forEach(x=>(x.visits||[]).forEach(v=>{if(v.site)my.add(v.site)}));L=L.filter(n=>my.has(n))}
  return L.filter(n=>!S.gal.some(g=>low(g.site)===low(n)&&(g.day||rpDay(g.ts))===T)).map(n=>({site:n,late:hr>=18}));
}
function ckMiss(){
  const hr=new Date().getHours();if(hr<17||!(isA()||pm('ck_v')))return[];
  try{return activeSitesToday().filter(n=>!ckDoc(n,today()))}catch(e){return[]}
}

