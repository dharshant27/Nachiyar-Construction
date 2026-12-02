/* ===== Reminder / schedule box ===== */
function remAgenda(){
  const t0=today(),t1=dAdd(t0,1),now=new Date(),over=[],days=[];
  try{pOf('rem').filter(r=>!r.done&&r.at&&atD(r.at)<now).forEach(r=>over.push({k:'rm',t:'⏰ '+r.tx,tm:r.at.slice(11),sub:'Reminder · '+dFmt(r.at.slice(0,10)),id:r.id}))}catch(e){}
  for(let i=0;i<7;i++){const d=dAdd(t0,i);let L=[];try{L=calItems(d)}catch(e){}
    L=L.filter(x=>!(x.k==='rm'&&over.some(o=>o.id===x.id)));days.push({d,L})}
  return {t0,t1,over,days};
}
function remIconUp(){
  const b=document.getElementById('rembtn');if(!b)return;
  const a=remAgenda(),n=a.over.length+a.days[0].L.length,tm=a.days[1].L.length;
  const e=document.getElementById('remb');if(e){e.textContent=n>99?'99+':n;e.style.display=n?'inline-block':'none'}
  b.classList.toggle('rmbl',(n+tm)>0);b.classList.toggle('hot',a.over.length>0);
  b.title=(a.over.length?a.over.length+' due · ':'')+'Today '+a.days[0].L.length+' · Tomorrow '+tm;
}
function remBox(){
  const old=document.getElementById('rb_ov');if(old)old.remove();
  const a=remAgenda();
  const row=x=>'<div data-rk="'+x.k+'" data-ri="'+E(x.id)+'" style="display:flex;gap:8px;align-items:flex-start;padding:8px 4px;border-top:1px solid var(--ln);cursor:pointer"><div style="flex:none;min-width:48px;font-weight:700;color:'+(KCOL[x.k]||'inherit')+'">'+E(x.tm||'All day')+'</div><div style="flex:1;min-width:0"><div style="word-break:break-word"><b>'+E(x.t)+'</b></div><div class="mu">'+E(x.sub||'')+'</div></div></div>';
  const sec=(ti,L,em)=>'<div style="margin:12px 0 2px;font-weight:700">'+ti+(L.length?' <span class="b po-approved" style="flex:0">'+L.length+'</span>':'')+'</div>'+(L.length?L.map(row).join(''):'<div class="mu">'+(em||'Nothing scheduled.')+'</div>');
  let h='<div class="row sp"><b>🗓 Reminders &amp; Schedule</b><button id="rb_x" style="flex:0;white-space:nowrap">✕ Close</button></div><div class="mu" style="margin-top:4px">Today, tomorrow and the week’s programs, site schedules and reminders – in one place.</div>';
  h+='<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="p" id="rb_n" style="flex:1">⏰ Set reminder / alarm</button><button class="g" id="rb_e" style="flex:1">📅 Add program / event</button></div>';
  if(a.over.length)h+=sec('🔔 Due now / overdue',a.over);
  h+=sec('📍 Today · '+dFmt(a.t0),a.days[0].L,'No program today.');
  h+=sec('🌅 Tomorrow · '+dFmt(a.t1),a.days[1].L,'No program tomorrow.');
  const nx=a.days.slice(2).filter(x=>x.L.length);
  h+='<div style="margin:12px 0 2px;font-weight:700">📆 Next 5 days</div>'+(nx.length?nx.map(x=>'<div style="margin-top:6px;font-weight:600">'+E(dFmt(x.d))+'</div>'+x.L.map(row).join('')).join(''):'<div class="mu">Nothing scheduled.</div>');
  h+='<div class="row" style="margin-top:12px;gap:6px;flex-wrap:wrap"><button id="rb_p" style="flex:1">📲 Phone alarm (calendar file)</button><button id="rb_a" style="flex:1">📅 Full calendar</button></div><div class="mu" style="margin-top:8px">The 🗓 icon blinks when something is due or scheduled today / tomorrow. Alerts pop up while the app is open. For an alarm that rings even when the app is closed, tap <b>Phone alarm</b> and open the file to add it to your phone calendar.</div>';
  const d=document.createElement('div');d.id='rb_ov';d.className='ov';d.innerHTML='<div class="card" style="max-width:520px;margin-top:5vh;max-height:88vh;overflow:auto">'+h+'</div>';document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target===d||e.target.id==='rb_x'){d.remove();return}
    if(e.target.closest('#rb_n')){d.remove();plRemEd();return}
    if(e.target.closest('#rb_e')){d.remove();plEvEd(null,today());return}
    if(e.target.closest('#rb_a')){d.remove();go('calendar');return}
    if(e.target.closest('#rb_p')){const evs=[];
      a.over.concat(...a.days.map(x=>x.L)).forEach(i=>{if(i.k==='rm'){const r=S.pd.find(z=>z.id===i.id);if(r&&r.at&&!evs.some(z=>z.uid===r.id))evs.push({uid:r.id,title:'⏰ '+r.tx,date:r.at.slice(0,10),time:r.at.slice(11),desc:'Reminder',alarm:0,mins:15})}
        else if(i.k==='ev'){const ev=S.cal.find(z=>z.id===i.id);if(ev&&!evs.some(z=>z.uid===ev.id))evs.push({uid:ev.id,title:ev.title,date:ev.date,end:ev.end,time:ev.time,desc:[etype(ev.type)[2],ev.site,ev.notes].filter(Boolean).join(' · '),alarm:60})}});
      if(!evs.length){note('Nothing to export',1);return}icsSave(evs,'nachiyar_alarms_'+a.t0+'.ics');return}
    const r=e.target.closest('[data-rk]');if(!r)return;const k=r.dataset.rk,id=r.dataset.ri;d.remove();
    if(k==='rm')plRemEd(id);else if(k==='ev')plEvEd(id);else if(k==='tk')newGo('tasks','tkopen',{id});else go('calendar')});
}
function ncOpen(){
  const old=document.getElementById('ncp');if(old)old.remove();
  const L=notifList(),ic={r:'var(--rd)',o:'var(--or,#b45309)',i:'var(--gr)'};
  const d=document.createElement('div');d.className='ov';d.id='ncp';
  d.innerHTML='<div class="card" style="max-width:460px"><div class="row sp"><b>🔔 Notifications'+(L.length?' ('+L.length+')':'')+'</b><button id="nc_x" style="flex:0">✕</button></div>'+
  (L.length?'<div style="margin-top:6px">'+L.slice(0,60).map(x=>'<div class="row" style="flex-wrap:nowrap;gap:6px;border-top:1px solid var(--ln);padding:6px 0"><button data-act="'+E(x.act)+'"'+x.attrs+' style="flex:1;text-align:left;border-left:4px solid '+ic[x.sev]+';background:transparent;font-weight:normal;padding:6px 8px"><span>'+x.ic+' <b>'+E(x.tx)+'</b></span>'+(x.sub?'<br><span class="mu">'+E(x.sub)+'</span>':'')+'</button>'+(x.dis?'<button data-act="ncdis" data-k="'+E(x.key)+'" style="flex:0;padding:6px 10px" title="Mark as read">✓</button>':'')+'</div>').join('')+'</div>'+(L.some(x=>x.dis)?'<button data-act="ncclr" style="width:100%;margin-top:8px">✓ Mark all updates as read</button>':''):'<div class="mu" style="margin:10px 0">🎉 Nothing needs your attention.</div>')+
  '<div class="mu" style="margin-top:8px">Red = urgent · Orange = needs action · Green = information. Items disappear when the work is done. New approval requests and decisions pop up with a sound while the app is open. It cannot ring when the app is fully closed.</div>'+(window.Notification&&Notification.permission==='default'?'<button class="p" id="nc_pm" style="width:100%;margin-top:8px">🔔 Turn on phone alerts</button>':window.Notification&&Notification.permission==='denied'?'<div class="mu" style="margin-top:6px">Phone alerts are blocked in this browser’s site settings.</div>':'')+'</div>';
  document.body.appendChild(d);
  bellUpd();  d.querySelector('#nc_x').onclick=()=>d.remove();
  const pb=d.querySelector('#nc_pm');if(pb)pb.onclick=async()=>{try{const r=await Notification.requestPermission();note(r==='granted'?'Alerts turned on':'Alerts not allowed',r!=='granted');if(r==='granted')anShow([{ic:'🔔',t:'Alerts are on – you will be notified here'}])}catch(e){note('This browser cannot show alerts',1)}d.remove()};
  d.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!/^nc(dis|clr)$/.test(b.dataset.act))setTimeout(()=>d.remove(),0)});
}
function ncDis(k){NC.dis[k]=1;ncSave();ncOpen();bellUpd()}
function ncClr(){notifList().forEach(x=>{if(x.dis)NC.dis[x.key]=1});ncSave();ncOpen();bellUpd()}
setInterval(()=>{try{bellUpd()}catch(e){}},15000);


/* ---------- auto / recurring bills ---------- */
const RBP=['Watchman salary','EB (electricity) bill','Water bill','Site rent','Internet / phone','Site cleaning','Machine rent','Other'];
const DOWN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const rbDim=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
function rbDue(t,d){
  const x=new Date(d+'T00:00:00Z');
  if(t.freq==='weekly')return{ok:x.getUTCDay()===num(t.dow),per:d};
  const dim=rbDim(x.getUTCFullYear(),x.getUTCMonth()+1),want=t.dom==='last'?dim:Math.min(num(t.dom)||1,dim);
  return{ok:x.getUTCDate()===want,per:d.slice(0,7)};
}
let _rbT=null,_rbBusy=false;
function rbGenSoon(){clearTimeout(_rbT);_rbT=setTimeout(rbGen,800)}
async function rbGen(){
  if(!isA()||_rbBusy||S.rbt===undefined||S.rbi===undefined)return;
  _rbBusy=true;
  try{
    const have=new Set((S.rbi||[]).map(b=>b.id)),T=today(),from=dAdd(T,-62);let n=0;
    for(const t of (S.rbt||[])){
      if(t.active===false)continue;
      let d=t.start&&t.start>from?t.start:from;
      for(;d<=T;d=dAdd(d,1)){
        const r=rbDue(t,d);if(!r.ok)continue;
        const id=t.id+'_'+r.per;if(have.has(id))continue;
        have.add(id);
        await S.db.collection('rbi').doc(id).set({id,tid:t.id,name:t.name,site:t.site||'',party:t.party||'',date:d,per:r.per,amt:num(t.amt)||0,status:'due',by:'auto',ts:Date.now()});n++;
      }
    }
    if(n)note(n+' auto bill(s) generated');
  }catch(e){}
  _rbBusy=false;
}
function rbRe(){if(!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName))){if(S.tab==='accounts'&&S.ac.sub==='rb')vAccounts()}}
function rbTab(){
  const T=(S.rbt||[]).slice().sort((a,b)=>(a.name||'').localeCompare(b.name||'')),I=(S.rbi||[]),due=I.filter(b=>b.status==='due').sort((a,b)=>a.date.localeCompare(b.date)),paid=I.filter(b=>b.status==='paid').sort((a,b)=>(b.paidDate||'').localeCompare(a.paidDate||'')).slice(0,15);
  const dueAmt=due.reduce((a,b)=>a+num(b.amt),0),freq=t=>t.freq==='weekly'?'Every '+DOWN[num(t.dow)]:'Monthly on '+(t.dom==='last'?'last day':'day '+(t.dom||1));
  return'<div class="card"><b>🔁 Auto bills</b><div class="mu" style="margin-top:4px">Fix a recurring bill once – watchman salary, EB bill, rent… A bill is created <b>automatically on its due date</b> (when you open the app). Tap <b>Pay</b> to settle it; it then goes to the Accounts ledger.</div><button class="p" data-act="rbadd" style="width:100%;margin-top:8px">➕ New auto bill</button></div>'+
  '<div class="kp"><div class="k warn"><span>Bills due ('+due.length+')</span><b>₹ '+R(dueAmt)+'</b></div><div class="k"><span>Auto bills set</span><b>'+T.length+'</b></div><div class="k"></div></div>'+
  (due.length?'<div class="card"><b>🔔 Due bills</b>'+due.map(b=>{const od=b.date<today();return'<div class="card" style="border-left:4px solid '+(od?'var(--rd)':'var(--or,#b45309)')+'"><div class="row sp"><b>'+E(b.name)+'</b><b style="flex:0;white-space:nowrap">'+(num(b.amt)>0?'₹ '+R(b.amt):'<span style="color:var(--rd)">amount?</span>')+'</b></div><div class="mu">'+E(sD(b.site||'No site'))+(b.party?' · '+E(b.party):'')+' · due '+E(dFmt(b.date))+(od?' (<span style="color:var(--rd)">'+Math.round((new Date(today())-new Date(b.date))/864e5)+' day(s) ago</span>)':'')+'</div><div class="row" style="margin-top:6px"><button class="p" data-act="rbpay" data-id="'+E(b.id)+'">💰 Pay</button><button data-act="rbamt" data-id="'+E(b.id)+'">✏️ Amount</button><button class="d" data-act="rbskip" data-id="'+E(b.id)+'">Skip</button></div></div>'}).join('')+'</div>':'<div class="card mu">No bills due now.</div>')+
  (T.length?'<div class="card"><b>⚙️ Set up</b>'+T.map(t=>'<div class="rr" style="align-items:flex-start"><span><b>'+E(t.name)+'</b>'+(t.active===false?' <span class="b Partial">paused</span>':'')+'<br><span class="mu">'+E(sD(t.site||'No site'))+(t.party?' · '+E(t.party):'')+' · '+E(freq(t))+'</span></span><span style="white-space:nowrap">'+(num(t.amt)>0?'₹ '+R(t.amt):'<span class="mu">variable</span>')+'<br><button data-act="rbedit" data-id="'+E(t.id)+'" style="padding:3px 8px;margin-top:3px">✏️</button> <button data-act="rbtog" data-id="'+E(t.id)+'" style="padding:3px 8px;margin-top:3px">'+(t.active===false?'▶':'⏸')+'</button> <button class="d" data-act="rbdel" data-id="'+E(t.id)+'" style="padding:3px 8px;margin-top:3px">🗑</button></span></div>').join('')+'</div>':'')+
  (paid.length?'<div class="card"><b>✅ Recently paid</b>'+paid.map(b=>'<div class="rr"><span>'+E(b.name)+' · '+E(sD(b.site||''))+' · '+E(dFmt(b.paidDate||b.date))+'</span><span>₹ '+R(b.amt)+'</span></div>').join('')+'</div>':'')+
  '<div class="mu" style="margin-top:6px">Bills are created only when the admin opens the app, up to 2 months back – nothing runs while the app is closed. Paid bills appear in the ledger as <b>Recurring bill</b>. For a variable bill (EB) leave the amount empty and enter it when the bill arrives.</div>';
}
function rbForm(id){
  const t=id&&(S.rbt||[]).find(x=>x.id===id);
  const d=ovx('<b>'+(t?'✏️ Edit':'➕ New')+' auto bill</b><label>Bill name</label><input id="rb_n" list="rb_nl" placeholder="e.g. Watchman salary" value="'+E(t?t.name:'')+'"><datalist id="rb_nl">'+RBP.map(x=>'<option value="'+E(x)+'">').join('')+'</datalist>'+
  '<label>Site</label>'+siteSel('rb_s',t?t.site:'')+'<label>Pay to (person / office, optional)</label><input id="rb_p" placeholder="e.g. Murugan (watchman) / TNEB" value="'+E(t?t.party||'':'')+'">'+
  '<label>Amount ₹ (leave empty if it changes every time, e.g. EB)</label><input id="rb_a" inputmode="decimal" value="'+(t&&num(t.amt)>0?E(t.amt):'')+'">'+
  '<div class="g2"><div><label>Repeat</label><select id="rb_f"><option value="monthly"'+(t&&t.freq==='weekly'?'':' selected')+'>Every month</option><option value="weekly"'+(t&&t.freq==='weekly'?' selected':'')+'>Every week</option></select></div><div><label id="rb_dl">Day</label><select id="rb_d"></select></div></div>'+
  '<label>Starts from</label><input id="rb_st" type="date" value="'+E(t?t.start||today():today())+'">','💾 Save',async d=>{
    const g=k=>d.querySelector('#rb_'+k).value.trim(),n=g('n'),f=g('f'),a=g('a')===''?0:parseFloat(g('a'));
    if(!n){note('Enter the bill name',1);return false}
    if(isNaN(a)||a<0){note('Amount is not valid',1);return false}
    const nid=t?t.id:'rb'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),dv=g('d');
    try{await S.db.collection('rbt').doc(nid).set(Object.assign({active:true},t||{},{id:nid,name:n,site:g('s'),party:g('p'),amt:a,freq:f,dow:f==='weekly'?+dv:0,dom:f==='monthly'?(dv==='last'?'last':+dv):1,start:g('st')||today(),by:S.me.id,ts:Date.now()}));note('Auto bill saved');return true}
    catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
  const fill=()=>{const f=d.querySelector('#rb_f').value,sel=d.querySelector('#rb_d'),cur=sel.value;
    sel.innerHTML=f==='weekly'?DOWN.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join(''):Array.from({length:28},(_,i)=>'<option value="'+(i+1)+'">Day '+(i+1)+'</option>').join('')+'<option value="last">Last day of month</option>';
    d.querySelector('#rb_dl').textContent=f==='weekly'?'Day of week':'Day of month';
    sel.value=cur&&[...sel.options].some(o=>o.value===cur)?cur:(t?(f==='weekly'?String(t.dow):String(t.dom)):(f==='weekly'?'6':'1'))};
  d.querySelector('#rb_f').onchange=()=>{d.querySelector('#rb_d').value='';fill()};fill();
}
async function rbAct(a,b){
  if(!isA())return;const id=b.dataset.id;
  if(a==='rbadd'){rbForm('');return}
  if(a==='rbedit'){rbForm(id);return}
  if(a==='rbtog'){const t=(S.rbt||[]).find(x=>x.id===id);if(!t)return;try{await S.db.collection('rbt').doc(id).update({active:t.active===false});note(t.active===false?'Resumed':'Paused')}catch(e){note('Could not update: '+(e.code||e.message),1)}return}
  if(a==='rbdel'){if(!(await cf('Delete this auto bill setup? Already created / paid bills stay in the ledger.')))return;try{await S.db.collection('rbt').doc(id).delete();note('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}return}
  const bl=(S.rbi||[]).find(x=>x.id===id);if(!bl)return;
  if(a==='rbskip'){if(!(await cf('Skip this bill ("'+bl.name+'" '+dFmt(bl.date)+")? It will be removed and won't come in the ledger.")))return;try{await S.db.collection('rbi').doc(id).update({status:'skipped',amt:0});note('Skipped')}catch(e){note('Could not skip: '+(e.code||e.message),1)}return}
  if(a==='rbamt'){ovx('<b>✏️ Bill amount</b><div class="mu">'+E(bl.name)+' · '+E(dFmt(bl.date))+'</div><label>Amount ₹</label><input id="rba_a" inputmode="decimal" value="'+(num(bl.amt)>0?E(bl.amt):'')+'">','💾 Save',async d=>{const v=parseFloat(d.querySelector('#rba_a').value);if(!(v>0)){note('Enter the amount',1);return false}try{await S.db.collection('rbi').doc(id).update({amt:Math.round(v*100)/100});note('Amount saved');return true}catch(e){note('Could not save: '+(e.code||e.message),1);return false}});return}
  if(a==='rbpay'){ovx('<b>💰 Pay bill</b><div class="mu">'+E(bl.name)+' · '+E(sD(bl.site||''))+' · due '+E(dFmt(bl.date))+'</div><label>Amount ₹</label><input id="rbp_a" inputmode="decimal" value="'+(num(bl.amt)>0?E(bl.amt):'')+'"><div class="g2"><div><label>Paid on</label><input id="rbp_d" type="date" value="'+today()+'"></div><div><label>Mode</label><select id="rbp_m">'+MODES.filter(m=>m!=='Credit').map(m=>'<option>'+m+'</option>').join('')+'</select></div></div><label>Ref / receipt no (optional)</label><input id="rbp_r">','💾 Mark paid',async d=>{
      const v=parseFloat(d.querySelector('#rbp_a').value);if(!(v>0)){note('Enter the amount',1);return false}
      try{await S.db.collection('rbi').doc(id).update({amt:Math.round(v*100)/100,status:'paid',paidDate:d.querySelector('#rbp_d').value||today(),mode:d.querySelector('#rbp_m').value,ref:d.querySelector('#rbp_r').value.trim(),paidBy:chMe()});note('Bill paid – added to ledger');return true}
      catch(e){note('Could not save: '+(e.code||e.message),1);return false}});return}
}


