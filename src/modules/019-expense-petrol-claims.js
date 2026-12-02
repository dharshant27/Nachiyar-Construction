/* ================= EXPENSE & PETROL CLAIMS ================= */
const CATS=['Daily expense','Food allowance (outside trip)','Train / Bus ticket','Hotel stay','Small purchase (field)','Travel / Auto','Mobile recharge','Stationery','Site petty expense','Repair / Maintenance','Other'];
const CLST={pending:'Waiting approval',approved:'Approved – to pay',paid:'Paid',rejected:'Rejected'};
const clPays=c=>Array.isArray(c.pays)?c.pays:(c.status==='paid'?[{date:c.paidDate||c.date,mode:c.paidMode||'',amt:num(c.amt)}]:[]);
const clPaid=c=>Math.round(clPays(c).reduce((a,x)=>a+num(x.amt),0)*100)/100;
const clRem=c=>c.status==='paid'?0:Math.max(0,Math.round((num(c.amt)-clPaid(c))*100)/100);
function clBadge(st,c){if(c&&st==='approved'&&clPaid(c)>0)return'<span class="b Partial" style="flex:0;white-space:nowrap">Part paid</span>';return'<span class="b po-'+(st==='paid'?'billed':st)+'" style="flex:0;white-space:nowrap">'+E(CLST[st]||st)+'</span>'}
function clAmt(c){const pd=clPaid(c),rm=clRem(c);return'<div class="rr"><span>Claim amount</span><b>₹ '+R(c.amt)+'</b></div>'+(pd>0?'<div class="rr"><span>Paid so far</span><b style="color:var(--gr)">₹ '+R(pd)+'</b></div>':'')+(c.status!=='paid'&&pd>0?'<div class="rr"><span>Remaining</span><b style="color:var(--or)">₹ '+R(rm)+'</b></div>':'')+(clPays(c).length?'<div class="mu">'+clPays(c).map(x=>'💰 '+E(x.date||'')+' · '+E(x.mode||'')+' · ₹ '+R(x.amt)+(x.by?' · '+E(x.by):'')+(x.ph&&x.ph.length?' <button data-act="clphv" data-ph="'+E(x.ph.join(','))+'" style="display:inline;width:auto;padding:2px 8px;margin:0 0 0 4px">🧾 Proof</button>':'')).join('<br>')+'</div>':'')}
function clPayRec(c,amt,date,mode,ph){const pays=clPays(c).slice();pays.push(Object.assign({date:date||today(),mode:mode||'',amt:Math.round(amt*100)/100,by:S.me.name,ts:Date.now()},ph&&ph.length?{ph}:{}));const tot=Math.round(pays.reduce((a,x)=>a+num(x.amt),0)*100)/100,full=tot>=num(c.amt)-0.005;const u={pays,paidTs:Date.now(),paidBy:S.me.name,paidAmt:tot};if(full){u.status='paid';u.paidDate=date||today();u.paidMode=mode||''}return u}
function weekOf(d){const x=new Date(d+'T00:00:00');if(isNaN(x))return'';x.setDate(x.getDate()-((x.getDay()+6)%7));return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function nextCl(){let n=0;S.cl.forEach(p=>{const m=/(\d+)$/.exec(p.no||'');if(m)n=Math.max(n,+m[1])});return'CL-'+String(n+1).padStart(4,'0')}
const myCl=()=>S.cl.filter(c=>c.byId===S.me.id);
function lastEnd(){let e=0;myCl().concat(S.clreqs.filter(r=>r.status==='pending'&&r.byId===S.me.id).map(r=>r.data)).forEach(c=>{if(c.kind==='fuel')e=Math.max(e,num(c.odoE))});return e}
function clVisible(){
  let l=(pm('clappr')||pm('clpay'))?S.cl:myCl();const F=S.clF;
  return l.filter(c=>(!F.status||c.status===F.status)&&(!F.person||c.byName===F.person)&&(!F.from||c.date>=F.from)&&(!F.to||c.date<=F.to)).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.ts||0)-(a.ts||0));
}
const clPhIds=c=>(c.photos||[]).map(p=>p.id).join(',');
function clPhBtn(c){const n=(c.photos||[]).length;return n?'<button data-act="clphv" data-ph="'+E(clPhIds(c))+'" style="margin-top:4px">📷 View photo'+(n>1?'s ('+n+')':'')+'</button>':'<div class="mu" style="color:var(--or)">⚠ No photo attached</div>'}
async function clPhView(ids){
  showHtml('<div id="phv" class="mu">Loading photos…</div>');
  const out=[];
  for(const id of ids.split(',').filter(Boolean)){try{const sn=await S.db.collection('photos').doc(id).get();if(sn.exists)out.push(sn.data().data)}catch(e){}}
  const h=$('#phv');if(h)h.innerHTML=out.length?out.map(d=>'<img src="'+E(d)+'" style="width:100%;border-radius:8px;margin-bottom:8px;display:block" alt="">').join(''):'Photo not found.';
}
function clDrawPh(){const h=$('#clph');if(!h)return;h.innerHTML=S.clPh.map((p,i)=>'<span><a href="'+E(p.data)+'" target="_blank" rel="noopener"><img src="'+E(p.data)+'" alt=""></a><button class="d" data-act="clphrm" data-i="'+i+'" style="padding:3px 10px;margin-top:4px;width:100%">✕</button></span>').join('')}
function clPhs(t,bad){const e=$('#clphs');if(e){e.style.color=bad?'var(--rd)':'var(--gr)';e.textContent=t}note(t,bad)}
async function clDropPh(ids){for(const id of ids||[]){try{await S.db.collection('photos').doc(id).delete()}catch(e){}}}
function clLine(c){
  return c.kind==='fuel'?'⛽ Petrol · '+E(c.desc||'')+'<br><span class="mu">Odometer '+E(c.odoS)+' → '+E(c.odoE)+' = <b>'+R(c.km)+' km</b> × ₹'+R(c.rate)+(c.vehicle?' · '+E(c.vehicle):'')+'</span>'+aivBadge(c.aiv):'🧾 '+E(c.cat||'Expense')+(c.site?' · '+E(sD(c.site)):'')+'<br><span class="mu">'+E(c.desc||'')+'</span>'+aivBadge(c.aiv);
}
function vClaims(){
  if(S.clForm)return vClForm();
  const L=clVisible(),F=S.clF,A=pm('clappr')||pm('clpay'),AP=pm('clappr'),PY=pm('clpay'),ADM=isA();
  const names=[...new Set(S.cl.concat(S.clreqs.map(r=>Object.assign({byName:r.byName},r.data))).map(c=>c.byName).filter(Boolean))].sort();
  const tot=l=>l.reduce((a,c)=>{a.t+=num(c.amt);a.p+=clPaid(c);a.u+=clRem(c);a.k+=c.kind==='fuel'?num(c.km):0;return a},{t:0,p:0,u:0,k:0});
  const T=tot(L);
  const pend=AP?S.clreqs.filter(r=>r.status==='pending'&&(ADM||r.byId!==S.me.id)).sort((a,b)=>(a.ts||0)-(b.ts||0)):[];
  const mineAll=!ADM?S.clreqs.filter(r=>r.byId===S.me.id):[],mine=mineAll.filter(r=>r.status!=='draft'),drf=mineAll.filter(r=>r.status==='draft');
  const rj=AP?S.clreqs.filter(r=>r.status==='rejected'):[];
  // weekly summary
  const W={};L.forEach(c=>{const k=weekOf(c.date)+'|'+(A?c.byName:'');const w=W[k]=W[k]||{wk:weekOf(c.date),n:A?c.byName:'',km:0,f:0,e:0,u:0};w.km+=c.kind==='fuel'?num(c.km):0;if(c.kind==='fuel')w.f+=num(c.amt);else w.e+=num(c.amt);w.u+=clRem(c)});
  const WK=Object.values(W).sort((a,b)=>b.wk.localeCompare(a.wk)||String(a.n).localeCompare(b.n));
  $('#view').innerHTML=(!ADM?pcStaffCard():'')+'<div class="card"><div class="row sp"><b>💸 Expense &amp; Petrol Claims</b></div>'+
  (pm('claim')?'<div class="row" style="margin-top:8px"><button class="p" data-act="clnew" data-k="exp">➕ Daily expense</button><button class="p" data-act="clnew" data-k="fuel">⛽ Petrol (odometer)</button></div>':'')+
  '<div class="mu" style="margin-top:8px">Petrol rate: '+(ADM?'<input type="number" min="0" step="any" data-clrate style="width:90px;display:inline-block;padding:4px" value="'+(S.kmRate||'')+'"> ₹ per km':'<b>₹ '+R(S.kmRate)+' per km</b>'+(S.kmRate>0?'':' – admin has not set it yet'))+'</div></div>'+
  (pend.length?'<div class="card" style="border:2px solid var(--or)"><b>⏳ Waiting for your approval ('+pend.length+')</b>'+pend.map(r=>{const c=r.data;return'<div data-cid="'+E(r.id)+'" style="padding:8px 0;border-bottom:1px solid var(--ln)"><div class="row sp"><b>'+E(pName(r.byId||r.by,r.byName))+' · '+E(c.date)+'</b><b style="flex:0;white-space:nowrap">₹ '+R(c.amt)+'</b></div><div>'+clLine(c)+'</div>'+clPhBtn(c)+'<div class="row" style="margin-top:6px"><button class="p" data-act="cla">✔ Approve</button><button class="d" data-act="clr">✖ Reject</button></div></div>'}).join('')+'</div>':'')+
  (drf.length?'<div class="card"><b>📝 My drafts ('+drf.length+')</b>'+drf.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E((r.data||{}).date)+' · '+((r.data||{}).kind==="fuel"?'⛽ '+E((r.data||{}).vehicle||'')+' '+R((r.data||{}).km||0)+' km':E((r.data||{}).cat||'Expense'))+'<br><span class="mu">Not sent yet</span></span><span class="row" style="flex:0;gap:6px"><button class="p" data-act="clresume" data-cid="'+E(r.id)+'" style="padding:5px 10px">Open</button><button class="d" data-act="clx" data-cid="'+E(r.id)+'" style="padding:5px 10px">Delete</button></span></div>').join('')+'</div>':'')+
  (mine.length?'<div class="card"><b>📤 My requests</b>'+mine.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(r.data.date)+' · ₹ '+R(r.data.amt)+' · '+(r.data.kind==='fuel'?'⛽ '+R(r.data.km)+' km':E(r.data.cat))+' · 📷 '+(r.data.photos||[]).length+'<br><span class="mu">'+(r.status==='rejected'?'❌ Rejected'+(r.note?': '+E(r.note):''):'⏳ Waiting for admin')+'</span></span><button class="d" data-act="clx" data-cid="'+E(r.id)+'" style="flex:0;padding:5px 10px">'+(r.status==='rejected'?'Dismiss':'Cancel')+'</button></div>').join('')+'</div>':'')+
  (rj.length?'<div class="card"><b>❌ Rejected</b>'+rj.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(pName(r.byId||r.by,r.byName))+' · '+E(r.data.date)+' · ₹ '+R(r.data.amt)+'<br><span class="mu">'+E(r.note||'')+'</span></span><button class="d" data-act="clx" data-cid="'+E(r.id)+'" style="flex:0;padding:5px 10px">Remove</button></div>').join('')+'</div>':'')+
  '<div class="card"><div class="g2">'+(A?'<div><label>Person</label><select data-clf="person"><option value="">All</option>'+names.map(n=>'<option'+(F.person===n?' selected':'')+'>'+E(n)+'</option>').join('')+'</select></div>':'')+
  '<div><label>Status</label><select data-clf="status"><option value="">All</option><option value="approved"'+(F.status==='approved'?' selected':'')+'>Approved – to pay</option><option value="paid"'+(F.status==='paid'?' selected':'')+'>Fully paid</option></select></div>'+
  '<div><label>From</label><input type="date" data-clf="from" value="'+E(F.from)+'"></div><div><label>To</label><input type="date" data-clf="to" value="'+E(F.to)+'"></div></div>'+
  '<div class="tot"><div class="tl"><span>Claims</span><b>'+L.length+'</b></div><div class="tl"><span>Petrol km</span><b>'+R(T.k)+'</b></div><div class="tl"><span>Total claimed</span><b>₹ '+R(T.t)+'</b></div><div class="tl"><span>Paid</span><b>₹ '+R(T.p)+'</b></div><div class="tl big"><span>To be paid</span><b>₹ '+R(T.u)+'</b></div></div>'+
  '<div class="row" style="margin-top:8px"><button data-act="clcsv">⬇ Excel (CSV)</button>'+(PY&&L.some(c=>c.status==='approved')?'<button class="g" data-act="clpayall">💰 Pay all approved ('+L.filter(c=>c.status==='approved').length+')</button>':'')+'</div></div>'+
  (WK.length?'<div class="card"><b>📅 Weekly summary (Mon–Sun)</b><div class="sc"><table><tr><th>Week</th>'+(A?'<th>Person</th>':'')+'<th class="r">km</th><th class="r">Petrol</th><th class="r">Expenses</th><th class="r">To pay</th></tr>'+WK.map(w=>'<tr><td>'+E(w.wk)+'</td>'+(A?'<td>'+E(w.n)+'</td>':'')+'<td class="r">'+R(w.km)+'</td><td class="r">'+R(w.f)+'</td><td class="r">'+R(w.e)+'</td><td class="r"><b>'+R(w.u)+'</b></td></tr>').join('')+'</table></div></div>':'')+
  (L.length?L.map(c=>'<div class="card" data-clno="'+E(c.no)+'"><div class="row sp"><b>'+E(c.no)+' · '+E(c.date)+(tmS(c.ts)?' · 🕒 '+tmS(c.ts):'')+'</b>'+clBadge(c.status,c)+'</div>'+(A?'<div><b>'+E(pName(c.byId||c.by,c.byName))+'</b></div>':'')+'<div>'+clLine(c)+'</div>'+clPhBtn(c)+clAmt(c)+((PY||ADM)?'<div class="row" style="margin-top:6px">'+(PY&&c.status==='approved'&&(ADM||c.byId!==S.me.id)?'<button class="g" data-act="clpay">'+(clPaid(c)>0?'💰 Pay balance / part':'💰 Pay / part-pay')+'</button>':'')+(ADM?'<button class="d" data-act="cldel">Delete</button>':'')+'</div>':'')+'</div>').join(''):'<div class="card mu">No claims yet.</div>');
}
function vClForm(){
  const k=S.clForm,f=(id,l,t,v,x)=>'<div><label>'+l+'</label><input id="cl_'+id+'" '+(t?'type="'+t+'" ':'')+(t==='number'?'min="0" step="any" inputmode="decimal" ':'')+'value="'+E(v==null?'':v)+'" '+(x||'')+'></div>';
  const le=lastEnd();
  $('#view').innerHTML='<div class="card" id="clfm">'+(isA()?'':'<div class="mu" style="color:var(--or)">Your claim is sent to the admin for approval.</div>')+
  (k==='exp'?'<div class="sec">🧾 Daily expense claim</div><div class="g2">'+f('date','Date','date',today())+'<div><label>Category</label><select id="cl_cat">'+CATS.map(c=>'<option>'+c+'</option>').join('')+'</select></div></div>'+
    '<div class="g2"><div><label>Site (optional)</label>'+cbx('site','','cl_site','','Choose or type')+'</div>'+f('amt','Amount ₹','number','')+'</div>'+f('desc','What was it for?','', '')
  :'<div class="sec">⛽ Petrol allowance – odometer</div><div class="g2">'+f('date','Date','date',today())+f('veh','Vehicle no','','')+'</div>'+
    f('desc','Purpose / route','','')+'<div class="g2">'+f('os','Odometer START','number',le||'')+f('oe','Odometer END','number','')+'</div>'+
    '<div class="mu">'+(le?'Your last claimed end reading: '+le+'. Start cannot be lower.':'')+' Rate ₹ '+R(S.kmRate)+' / km</div><div class="tot" id="clcalc"></div>')+
  '<div class="sec">📷 '+(k==='exp'?'Bill / ticket photo':'Odometer photo (start &amp; end)')+'</div><label for="clpf" class="fb">⬆ Upload Photo</label><input id="clpf" type="file" accept="image/*" multiple class="fh"><div id="clphs" class="mu" style="margin:6px 0">Up to 3 photos. Select, then press '+(isA()?'Save':'Send for approval')+'.</div><div class="ph" id="clph"></div>'+
  '<div class="row" style="margin-top:12px"><button class="p" data-act="clsave">'+(isA()?'✔ Save claim':'📤 Send for approval')+'</button>'+(isA()?'':'<button data-act="cldraft">💾 Save draft</button>')+'<button data-act="clback">Back</button></div></div>';
  clUpd();clDrawPh();
}
function clUpd(){
  const e=$('#clcalc');if(!e)return;
  const km=Math.max(0,num(($('#cl_oe')||{}).value)-num(($('#cl_os')||{}).value));
  e.innerHTML='<div class="tl"><span>Distance</span><b>'+R(km)+' km</b></div><div class="tl big"><span>Allowance</span><b>₹ '+R(km*S.kmRate)+'</b></div>';
}
function clCollect(){
  const g=id=>(($('#cl_'+id)||{}).value||'').trim();
  if(S.clForm==='exp')return{kind:'exp',date:g('date'),cat:g('cat'),site:g('site'),desc:g('desc'),amt:Math.round(num(g('amt'))*100)/100,photos:S.clPh.map((p,i)=>({id:p.id,slot:'bill'}))};
  const os=num(g('os')),oe=num(g('oe')),km=Math.round((oe-os)*100)/100;
  return{kind:'fuel',date:g('date'),vehicle:g('veh'),desc:g('desc'),odoS:os,odoE:oe,km,rate:S.kmRate,amt:Math.round(km*S.kmRate*100)/100,photos:S.clPh.map((p,i)=>({id:p.id,slot:phSlot('fuel',i)}))};
}
const CLS=v=>String(v==null?'':v).replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').trim();
const CLNM={kind:'Type',date:'Date',vehicle:'Vehicle number',desc:'Purpose / route',odoS:'Odometer start',odoE:'Odometer end',km:'Distance',rate:'Petrol rate',amt:'Allowance amount',cat:'Category',site:'Site',photos:'Photos'};
function clClean(c){
  const o={};
  Object.keys(c).forEach(k=>{
    const v=c[k];if(v===undefined||v===null)return;
    if(typeof v==='string')o[k]=CLS(v).slice(0,400);
    else if(typeof v==='number'){if(!isFinite(v))throw Object.assign(new Error('"'+(CLNM[k]||k)+'" is not a valid number'),{field:k});o[k]=v}
    else if(k==='photos')o[k]=(Array.isArray(v)?v:[]).filter(p=>p&&p.id).slice(0,3).map(p=>({id:String(p.id),slot:String(p.slot||'')}));
    else o[k]=v;
  });
  return o;
}
function clValid(c){
  if(!/^\d{4}-\d\d-\d\d$/.test(c.date||''))return'Date is not valid – pick it again';
  if(c.kind==='fuel'){
    if(!(c.vehicle||'').trim())return null;
    if(!isFinite(c.odoS)||c.odoS<0)return'Odometer start is not a valid number';
    if(!isFinite(c.odoE)||c.odoE<0)return'Odometer end is not a valid number';
  }
  return null;
}
async function clWhy(e,doc){
  const code=e&&e.code;
  if(code==='unavailable'||!navigator.onLine)return'Network problem – check your internet and press Send again (nothing is duplicated)';
  if(code==='quota_exceeded')return'Storage is full – ask the Admin to clear old photos, then press Send again';
  if(code==='resource_exhausted')return'Too many requests – wait a few seconds and press Send again';
  if(/^(not_granted|revoked|permission[-_]denied|capability_disabled)$/.test(String(code)))return'Saving is not allowed for your login – ask the Admin to share the app with you as Contributor';
  if(code!=='invalid_argument')return(e&&e.message)||String(code||'Unknown error');
  const sz=JSON.stringify(doc).length;
  if(sz>200000)return'Record is too large ('+Math.round(sz/1024)+' KB) – remove a photo and press Send again';
  const col=S.db.collection('clreq'),pid='zprobe'+rid();
  try{
    try{await col.doc(pid).set({status:'probe',byId:S.me.id||'',byName:CLS(S.me.name),ts:Date.now()})}
    catch(x){return'The server rejects every save from your login (invalid_argument) – your Claude account most likely has View-only access. Ask the Admin to open the app → Share → set your e-mail to Contributor'}
    for(const k of Object.keys(doc.data||{})){
      try{await col.doc(pid).update({['f_'+k]:doc.data[k]})}
      catch(x){return'The server rejected the field "'+(CLNM[k]||k)+'" (value: '+String(JSON.stringify(doc.data[k])).slice(0,60)+'). Please correct it and press Send again'}
    }
    return'The server rejected the record although every field is valid (invalid_argument) – likely a storage limit. Tell the Admin; nothing was lost'
  }finally{col.doc(pid).delete().catch(()=>{})}
}
