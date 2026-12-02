/* ================= v105: submissions register + claim drafts ================= */
const SB={st:'',who:'',cat:'',from:'',to:''};
const SBC={claim:'💸 Claim',voucher:'🧾 Voucher',po:'🛒 Purchase order',lab:'👷 Labour sheet'};
function sbUid(id){const u=(S.users||[]).find(x=>x.id===id);return u&&u.h?aidOf(u.h):(id?String(id).replace(/^u_/,'').slice(0,8).toUpperCase():'')}
function sbRole(id){const u=(S.users||[]).find(x=>x.id===id),p=u&&u.h&&S.perms['e:'+u.h];if(p)return lvName(p._t)||p._t||'Custom';return id&&id===S.me.id?'Admin':''}
function smRows(){
  const L=[],add=(cat,id,r,st,d,x)=>L.push(Object.assign({cat,id:String(id),uid:r.byId||'',name:pNameB(r.byId,r.byName||r.by||''),ts:r.ts||0,st,data:d||{},note:r.note||'',dBy:r.decidedBy||r.apprBy||'',dTs:r.decidedTs||r.apprTs||0,trail:r.trail||[],amt:num((d||{}).amt||(d||{}).total)},x||{}));
  const stOf=s=>s==='rejected'?'rejected':s==='draft'?'draft':s==='pending'?'pending':'approved';
  (S.clreqs||[]).forEach(r=>add('claim',r.id,r,stOf(r.status),r.data,{coll:'clreq',pend:r.status==='pending'}));
  (S.cl||[]).forEach(c=>add('claim',c.no,c,'approved',c,{paid:c.status==='paid'}));
  (S.reqs||[]).forEach(r=>add('voucher',r.id,r,stOf(r.status),r.data,{pend:r.status==='pending',amt:(()=>{try{return(r.data&&r.data.items)?calc(r.data).total:0}catch(e){return 0}})()}));
  (S.V||[]).filter(v=>v.byId).forEach(v=>add('voucher',v.no,v,'approved',v,{amt:(()=>{try{return calc(v).total}catch(e){return 0}})()}));
  (S.preqs||[]).forEach(r=>add('po',r.id,r,stOf(r.status),r.data,{pend:r.status==='pending'}));
  (S.po||[]).filter(p=>p.byId).forEach(p=>add('po',p.no||p.id,p,'approved',p));
  (S.lreq||[]).forEach(r=>add('lab',r.id,r,stOf(r.status),r.data,{pend:r.status==='pending'}));
  return L.filter(o=>o.uid||o.name).sort((a,b)=>b.ts-a.ts);
}
const sbBadge=s=>'<span class="b '+({pending:'Partial',approved:'Paid',rejected:'Unpaid',draft:'Partial'}[s]||'Partial')+'" style="flex:0;white-space:nowrap">'+({pending:'⏳ PENDING',approved:'✅ APPROVED',rejected:'❌ REJECTED',draft:'📝 DRAFT'}[s]||s)+'</span>';
const tmS=ts=>ts>1e11?new Date(ts).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true}).toUpperCase():'';
const dT=ts=>ts>1e11?new Date(ts).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})+', '+tmS(ts):'';
const sbTime=t=>t?new Date(t).toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
function vSubm(){
  if(!isA()){$('#view').innerHTML='<div class="card mu">Only the Admin can see all submissions.</div>';return}
  const all=smRows(),names=[...new Set(all.map(o=>o.name).filter(Boolean))].sort();
  const dk=t=>t?new Date(t+19800000).toISOString().slice(0,10):'';
  const L=all.filter(o=>(!SB.st||o.st===SB.st)&&(!SB.who||o.name===SB.who)&&(!SB.cat||o.cat===SB.cat)&&(!SB.from||dk(o.ts)>=SB.from)&&(!SB.to||dk(o.ts)<=SB.to));
  const cnt=s=>all.filter(o=>o.st===s).length;
  $('#view').innerHTML='<div class="card"><b>🗂 All submissions</b><div class="mu" style="margin-top:4px">Every record sent by Contributors and Editors – claims, vouchers, orders and labour sheets – in one place. Open a record to see all details, photos and history, then approve or reject.</div>'+
  '<div class="tot"><div class="tl"><span>⏳ Pending</span><b>'+cnt('pending')+'</b></div><div class="tl"><span>✅ Approved</span><b>'+cnt('approved')+'</b></div><div class="tl"><span>❌ Rejected</span><b>'+cnt('rejected')+'</b></div><div class="tl"><span>📝 Drafts</span><b>'+cnt('draft')+'</b></div></div>'+
  '<div class="g2"><div><label>Status</label><select data-sbf="st"><option value="">All</option>'+[['pending','Pending'],['approved','Approved'],['rejected','Rejected'],['draft','Draft']].map(x=>'<option value="'+x[0]+'"'+(SB.st===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></div>'+
  '<div><label>Employee</label><select data-sbf="who"><option value="">All</option>'+names.map(n=>'<option'+(SB.who===n?' selected':'')+'>'+E(n)+'</option>').join('')+'</select></div>'+
  '<div><label>Form category</label><select data-sbf="cat"><option value="">All</option>'+Object.keys(SBC).map(k=>'<option value="'+k+'"'+(SB.cat===k?' selected':'')+'>'+SBC[k]+'</option>').join('')+'</select></div><div></div>'+
  '<div><label>From</label><input type="date" data-sbf="from" value="'+E(SB.from)+'"></div><div><label>To</label><input type="date" data-sbf="to" value="'+E(SB.to)+'"></div></div></div>'+
  (L.length?L.slice(0,200).map(o=>'<div class="card" data-sk="'+E(o.cat+'|'+o.id)+'"><div class="row sp"><b>'+E(o.id)+'</b>'+sbBadge(o.st)+'</div><div><b>'+E(o.name)+'</b> · ID '+E(sbUid(o.uid))+(sbRole(o.uid)?' · '+E(sbRole(o.uid)):'')+'</div><div class="mu">'+SBC[o.cat]+' · '+E(sbTime(o.ts))+(o.amt?' · ₹ '+R(o.amt):'')+'</div><div class="row" style="margin-top:6px"><button data-act="sbopen">Open</button></div></div>').join(''):'<div class="card mu">No submissions match.</div>');
}
function sbLab(d){
  if(!d||!Array.isArray(d.rows))return'';
  const n=x=>Number(String(x==null?'':x).replace(/,/g,''))||0,rows=d.rows.filter(r=>r&&(r.t||n(r.n))),oth=(d.oth||[]).filter(x=>x&&n(x.a)),rent=(d.rent||[]).filter(x=>x&&n(x.a)),adv=(d.adv||[]).filter(x=>x&&n(x.a));
  const w=rows.reduce((t,r)=>t+n(r.n)*n(r.r),0),o=oth.reduce((t,x)=>t+n(x.a),0),rn=rent.reduce((t,x)=>t+n(x.a),0),av=adv.reduce((t,x)=>t+n(x.a),0);
  const m=v=>'₹'+Math.round(v).toLocaleString('en-IN');
  let h='<div class="sc" style="margin-top:8px"><table><tr><th>Labour</th><th class="r">Nos</th><th class="r">Rate</th><th class="r">Amount</th></tr>'+rows.map(r=>'<tr><td>'+E(r.t||'')+'</td><td class="r">'+E(String(r.n||''))+'</td><td class="r">'+m(n(r.r))+'</td><td class="r">'+m(n(r.n)*n(r.r))+'</td></tr>').join('');
  oth.forEach(x=>h+='<tr><td colspan="3">Other: '+E(x.d||'')+'</td><td class="r">'+m(n(x.a))+'</td></tr>');
  rent.forEach(x=>h+='<tr><td colspan="3">Rental: '+E(x.d||x.t||'')+'</td><td class="r">'+m(n(x.a))+'</td></tr>');
  adv.forEach(x=>h+='<tr><td colspan="3">Advance: '+E(x.d||x.t||x.n||'')+'</td><td class="r">-'+m(n(x.a))+'</td></tr>');
  h+='<tr><td colspan="3"><b>Total cost</b></td><td class="r"><b>'+m(w+o+rn)+'</b></td></tr></table></div>';
  return h+(d.rem?'<div class="mu" style="margin-top:4px">Remarks: '+E(String(d.rem))+'</div>':'');
}
async function sbOpen(key){
  const o=smRows().find(x=>x.cat+'|'+x.id===key);if(!o)return note('Record not found',1);
  const d=o.data||{},skip={photos:1,items:1,pays:1,trail:1},kv=Object.keys(d).filter(k=>!skip[k]&&d[k]!==''&&d[k]!=null&&typeof d[k]!=='object').map(k=>'<tr><td class="mu">'+E(CLNM[k]||k)+'</td><td>'+E(String(d[k]))+'</td></tr>').join('');
  const ph=(d.photos||[]).filter(p=>p&&p.id);
  const hist=['<div>📤 Submitted by <b>'+E(o.name)+'</b> (ID '+E(sbUid(o.uid))+') · '+E(sbTime(o.ts))+'</div>'].concat((o.trail||[]).map(t=>'<div>➡ Level '+((t.l||0)+1)+' approved by <b>'+E(t.n||'')+'</b> · '+E(sbTime(t.t))+'</div>'))
    .concat(o.st==='approved'&&o.dBy?['<div>✅ Approved by <b>'+E(o.dBy)+'</b> · '+E(sbTime(o.dTs))+'</div>']:[]).concat(o.st==='rejected'?['<div>❌ Rejected'+(o.dBy?' by <b>'+E(o.dBy)+'</b>':'')+' · '+E(sbTime(o.dTs))+(o.note?'<br>Remarks: '+E(o.note):'')+'</div>']:[]).join('');
  const h='<b>'+E(o.id)+' · '+SBC[o.cat]+'</b> '+sbBadge(o.st)+'<div class="mu" style="margin-top:4px">'+E(o.name)+' · ID '+E(sbUid(o.uid))+(sbRole(o.uid)?' · '+E(sbRole(o.uid)):'')+'</div>'+
    (kv?'<div class="sc" style="margin-top:6px"><table>'+kv+'</table></div>':'')+sbLab(d)+(Array.isArray(d.items)&&d.items.length?'<div class="mu" style="margin-top:6px">'+d.items.length+' item line(s): '+E(d.items.slice(0,6).map(i=>i.n||i.name||'').filter(Boolean).join(', '))+'</div>':'')+
    (ph.length?'<div id="sb_ph" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+ph.map(p=>'<div class="mu" data-sbp="'+E(p.id)+'" style="width:110px;height:110px;border:1px dashed var(--ln);border-radius:8px;display:flex;align-items:center;justify-content:center">⏳</div>').join('')+'</div>':'<div class="mu" style="margin-top:6px">No photos</div>')+
    '<div class="note" style="margin-top:8px"><b>History</b>'+hist+'</div>'+(o.pend?'<div class="row" style="margin-top:8px"><button class="p" id="sb_ok">✔ Approve</button><button class="d" id="sb_no">✖ Reject</button></div>':'');
  showHtml(h);
  document.querySelectorAll('[data-sbp]').forEach(async el=>{try{const sn=await S.db.collection('photos').doc(el.dataset.sbp).get(),u=sn.exists?sn.data().data:'';el.outerHTML=u?'<img src="'+u+'" alt="photo" data-ph="'+E(el.dataset.sbp)+'" data-act="ibph" data-id="'+E(el.dataset.sbp)+'" style="width:110px;height:110px;object-fit:cover;border-radius:8px;cursor:pointer">':'<div class="mu">Photo missing</div>'}catch(e){el.textContent='✖'}});
  const k=({claim:'claim',voucher:'voucher',po:'po',lab:'lab'})[o.cat]+':'+o.id,go1=a=>{document.querySelectorAll('.ov').forEach(x=>x.remove());ibAct(a,{dataset:{k}}).then(()=>setTimeout(()=>{if(S.tab==='subm')vSubm();else render()},700))};
  const ok=document.getElementById('sb_ok'),no=document.getElementById('sb_no');if(ok)ok.onclick=()=>go1('ibapp');if(no)no.onclick=()=>go1('ibrej');
}
async function clDraft(){
  if(S.saving)return;if(!pm('claim'))return note('No permission',1);
  if(S.clBusy)return note('Please wait – a photo is still uploading',1);
  let c=clCollect();if(!c.date)return note('Date is required',1);
  if(c.kind==='fuel'&&!(c.odoE>c.odoS)){c.km=0;c.amt=0;c.odoE=0}
  try{c=clClean(c)}catch(x){return note(x.message,1)}
  S.saving=true;
  try{
    const rq=S.clRq||(S.clRq=rid());
    await S.db.collection('clreq').doc(rq).set({status:'draft',data:c,byId:S.me.id||'',byName:CLS(S.me.name),ts:Date.now()});
    await clTagPhotos(c,{reqId:rq});note('Draft saved – find it under My drafts');S.clRq=null;S.clNo=null;S.clForm=false;S.clPh=[];go('claims');
  }catch(e){let m;try{m=await clWhy(e,{data:c})}catch(_){m=(e&&(e.code||e.message))||'Unknown error'}note('Could not save draft: '+m,1)}
  finally{S.saving=false}
}
async function clResume(id){
  const r=(S.clreqs||[]).find(x=>x.id===id);if(!r||!r.data)return;
  S.clForm=r.data.kind==='exp'?'exp':'fuel';S.clPh=[];S.clRq=id;S.clNo=null;
  for(const p of r.data.photos||[]){let d='';try{const sn=await S.db.collection('photos').doc(p.id).get();if(sn.exists)d=sn.data().data}catch(e){}S.clPh.push({id:p.id,data:d})}
  vClaims();const c=r.data,set=(i,v)=>{const e=$('#cl_'+i);if(e&&v!=null)e.value=v};
  set('date',c.date);set('desc',c.desc);
  if(c.kind==='exp'){set('cat',c.cat);set('site',c.site);set('amt',c.amt)}else{set('veh',c.vehicle);set('os',c.odoS);set('oe',c.odoE)}
  clUpd();clDrawPh();note('Draft opened – check it and press Send for approval');
}
async function clSave(){
  if(S.saving)return;if(!pm('claim'))return note('No permission',1);
  if(S.clBusy)return note('Please wait – a photo is still uploading',1);
  let c=clCollect();
  if(!c.date)return note('Date is required',1);
  if(c.kind==='exp'){if(!(c.amt>0))return note('Enter the amount',1);if(!c.desc)return note('Say what the expense was for',1)}
  else{
    if(!(S.kmRate>0))return note('Admin has not set the petrol rate yet',1);
    if(!(c.odoE>c.odoS))return note('End reading must be more than the start reading',1);
    if(!c.desc)return note('Enter the purpose / route',1);
    const le=lastEnd();if(!isA()&&le&&c.odoS<le)return note('Start reading is lower than your last claimed end reading ('+le+')',1);
    if(c.km>500&&!(await cf(R(c.km)+' km in one entry. Is that correct?')))return;
  }
  const bv=clValid(c);if(bv)return note(bv,1);
  try{const av=await aivClaim(c,S.clPh);if(av){if(av.st==='bad'&&!(await cf('🤖 AI check: '+av.msg+'\n\nSubmit anyway?')))return;c.aiv=av}}catch(_){}
  try{c=clClean(c)}catch(x){return note(x.message,1)}
  S.saving=true;const sb=document.querySelector('[data-act=clsave]');if(sb)sb.disabled=true;
  let doc=null;
  try{
    if(isA()){
      let no=S.clNo||nextCl();while(!S.clNo&&(await S.db.collection('claims').doc(no).get()).exists)no='CL-'+String(+no.slice(3)+1).padStart(4,'0');
      S.clNo=no;doc=Object.assign({},c,{no,status:'approved',byId:S.me.id||'',byName:CLS(S.me.name),apprBy:CLS(S.me.name),apprTs:Date.now(),ts:Date.now()});
      await S.db.collection('claims').doc(no).set(doc);const bad=await clTagPhotos(c,{claimNo:no});note('Claim '+no+' saved'+(bad?' – '+bad+' photo tag(s) could not be linked':''));
    }else{
      const rq=S.clRq||(S.clRq=rid());
      doc={status:'pending',data:c,byId:S.me.id||'',byName:CLS(S.me.name),ts:Date.now()};
      let had=false;try{const ex=await S.db.collection('clreq').doc(rq).get();had=!!(ex&&ex.exists&&(ex.data()||{}).status!=='draft')}catch(_){}
      if(!had)await S.db.collection('clreq').doc(rq).set(doc);
      const bad=await clTagPhotos(c,{reqId:rq});note('Claim sent to admin for approval'+(bad?' – '+bad+' photo tag(s) could not be linked':''));
    }
    S.clRq=null;S.clNo=null;S.clForm=false;S.clPh=[];go('claims');
  }catch(e){
    let m;try{m=await clWhy(e,doc||{data:c})}catch(_){m=(e&&(e.code||e.message))||'Unknown error'}
    note('Could not save: '+m,1);
    try{const d=document.querySelector('#clphs');if(d){d.style.color='var(--rd)';d.textContent='✖ '+m}}catch(_){}
  }
  finally{S.saving=false;const b2=document.querySelector('[data-act=clsave]');if(b2)b2.disabled=false}
}
async function clAct(a,x){
  try{
    if((a==='cla'||a==='clr')&&!pm('clappr')){note('You do not have permission to approve claims',1);return}
    if((a==='clpay'||a==='clpayall')&&!pm('clpay')){note('Only the accounts person can pay claims',1);return}
    if(a==='cldel'&&!isA()){note('Only admin can delete claims',1);return}
    if(a==='cla'){
      const r=S.clreqs.find(q=>q.id===x);if(!r)return;
      if(r.byId===S.me.id&&!isA()){note('You cannot approve your own claim',1);return}
      let no=nextCl();while((await S.db.collection('claims').doc(no).get()).exists)no='CL-'+String(+no.slice(3)+1).padStart(4,'0');
      await S.db.collection('claims').doc(no).set(Object.assign({},r.data,{no,status:'approved',byId:r.byId,byName:r.byName,apprBy:S.me.name,apprTs:Date.now(),ts:Date.now()}));
      await S.db.collection('clreq').doc(r.id).delete();note('Approved → '+no);
    }else if(a==='clr'){
      const v=await dlg('<b>Reject claim</b><label>Reason (the person will see it)</label><input>');if(v===null)return;
      await S.db.collection('clreq').doc(x).update({status:'rejected',note:v[0]||'',decidedBy:S.me.name,decidedTs:Date.now()});note('Rejected');
    }else if(a==='clx'){const r=S.clreqs.find(q=>q.id===x);await S.db.collection('clreq').doc(x).delete();if(r&&r.data)await clDropPh((r.data.photos||[]).map(p=>p.id));note('Removed')}
    else if(a==='cldel'){const c=S.cl.find(q=>q.no===x);if(!c||!(await cf('Delete '+x+'? This cannot be undone.')))return;await S.db.collection('claims').doc(x).delete();await clDropPh((c.photos||[]).map(p=>p.id).concat(...clPays(c).map(y=>y.ph||[])));note('Deleted')}
    else if(a==='clpay'){
      const c=S.cl.find(q=>q.no===x);if(!c)return;
      if(c.byId===S.me.id&&!isA()){note('You cannot pay your own claim',1);return}
      const rm=clRem(c),pd=clPaid(c);
      const v=await dlg('<b>Pay '+E(pName(c.byId||c.by,c.byName))+' · '+E(c.no)+'</b><div class="rr"><span>Claim amount</span><b>₹ '+R(c.amt)+'</b></div><div class="rr"><span>Already paid</span><b>₹ '+R(pd)+'</b></div><div class="rr"><span>Remaining</span><b>₹ '+R(rm)+'</b></div><label>Pay now ₹ (full or part)</label><input type="number" min="0" step="any" value="'+rm+'"><label>Date</label><input type="date" value="'+today()+'"><label>Mode</label>'+modeSel('Cash')+'<label>📎 Payment screenshot / proof (optional)</label><input type="file" accept="image/*" multiple>');if(v===null)return;
      const amt=Math.round(num(v[0])*100)/100;
      if(!(amt>0)){note('Enter the amount you are paying now',1);return}
      if(amt>rm+0.005){note('Amount is more than the remaining ₹ '+R(rm),1);return}
      const ph=[];
      for(const f of (v.files&&v.files[0]||[]).slice(0,5)){try{const d=await shrink(f),id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await S.db.collection('photos').doc(id).set({data:d,by:S.me.name,ts:Date.now(),claim:c.no,pay:1});ph.push(id)}catch(e){note('Screenshot failed ('+f.name+'): '+(e.message||e.code||''),1)}}
      await S.db.collection('claims').doc(x).update(clPayRec(c,amt,v[1],v[2],ph));
      note(amt>=rm-0.005?'Fully paid':'Part payment saved – remaining ₹ '+R(rm-amt));
    }else if(a==='clpayall'){
      const l=clVisible().filter(c=>c.status==='approved'&&(isA()||c.byId!==S.me.id));if(!l.length)return;
      const tot=l.reduce((t,c)=>t+clRem(c),0),who=[...new Set(l.map(c=>c.byName))].join(', ');
      const v=await dlg('<b>Pay remaining balance of '+l.length+' claim(s) – ₹ '+R(tot)+'</b><div class="mu">'+E(who)+'</div><label>Date</label><input type="date" value="'+today()+'"><label>Mode</label>'+modeSel('Cash')+'');if(v===null)return;
      for(const c of l)await S.db.collection('claims').doc(c.no).update(clPayRec(c,clRem(c),v[0],v[1]));
      note('Marked '+l.length+' claim(s) paid');
    }
  }catch(e){note('Failed: '+(e.code||e.message),1)}
}
async function clCsv(){
  const L=clVisible();if(!S.dl)return note('Download not available here',1);
  const head=['No','Date','Person','Type','Category/Purpose','Site','Odo start','Odo end','km','Rate','Amount','Status','Week','Paid date','Mode','Paid so far','Remaining'];
  const rows=L.map(c=>[c.no,c.date,c.byName,c.kind==='fuel'?'Petrol':'Expense',c.kind==='fuel'?c.desc:(c.cat+' – '+c.desc),c.site||'',c.odoS||'',c.odoE||'',c.km||'',c.rate||'',c.amt,CLST[c.status],weekOf(c.date),c.paidDate||'',c.paidMode||'',clPaid(c),clRem(c)]);
  const data='﻿'+[head].concat(rows).map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n');
  try{await S.dl.save({filename:'claims_'+today()+'.csv',data})}catch(e){if(e.code!=='declined')note('Download failed: '+(e.code||e.message),1)}
}

