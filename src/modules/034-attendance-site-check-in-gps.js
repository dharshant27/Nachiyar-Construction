/* ================= ATTENDANCE & SITE CHECK-IN (GPS) ================= */
const AT={sub:'',date:'',live:false,wid:null,last:0,gps:''};
const attTm=t=>t?new Date(t).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—';
const attAgo=t=>{if(!t)return'—';const m=Math.round((Date.now()-t)/6e4);return m<1?'just now':m<60?m+' min ago':Math.floor(m/60)+' h '+(m%60)+' min ago'};
const attMap=(a,b)=>'https://www.google.com/maps?q='+a+','+b;
const attId=(d,u)=>d+'_'+u;
const attDoc=(d,u)=>(S.att||[]).find(x=>x.id===attId(d,u));
function attGeo(){
  return new Promise(res=>{
    if(!navigator.geolocation){AT.gps='GPS not available in this view';return res(null)}
    let done=0;const to=setTimeout(()=>{if(!done){done=1;AT.gps='GPS did not answer (time out)';res(null)}},16000);
    try{navigator.geolocation.getCurrentPosition(p=>{if(done)return;done=1;clearTimeout(to);AT.gps='';res({lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6),acc:Math.round(p.coords.accuracy||0)})},e=>{if(done)return;done=1;clearTimeout(to);AT.gps=e&&e.code===1?'Location permission denied / blocked in this view':'GPS could not get a position';res(null)},{enableHighAccuracy:true,timeout:15000,maximumAge:0})}catch(e){clearTimeout(to);AT.gps='GPS blocked in this view';res(null)}
  });
}
const attMine=()=>{const d=today(),o=attDoc(d,S.me.id);return o?JSON.parse(JSON.stringify(o)):{id:attId(d,S.me.id),date:d,uid:S.me.id,name:chMe(),visits:[]}};
async function attSave(o){o.ts=Date.now();o.name=chMe();try{await S.db.collection('att').doc(o.id).set(o);return true}catch(e){note('Could not save: '+(e.code||e.message),1);return false}}
function attKm(a,b){if(!a||!b||a.lat==null||b.lat==null)return null;const R2=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dg=r(b.lng-a.lng),h=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dg/2)**2;return 2*R2*Math.asin(Math.sqrt(h))}
function attTrip(p,n){const ms=n.in-p.out,km=attKm({lat:p.outLat,lng:p.outLng},{lat:n.lat,lng:n.lng}),min=ms/6e4;let flag=false,exp=null;if(km!=null){exp=Math.round(km/20*60+10);flag=min>exp+5}else flag=min>25;return{ms,km,min,flag,exp}}
const attDur=m=>{m=Math.max(0,Math.round(m/6e4));return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'};
const attIc=v=>v.kind==='office'?'🏢 ':v.kind==='custom'?'🆕 ':'';
function attPicker(pre){
  const cu=[...new Set((S.att||[]).flatMap(x=>(x.visits||[]).filter(v=>v.kind==='custom').map(v=>v.site)))].sort();
  return'<label>Site / place</label><select id="'+pre+'_s"><option value="">— choose site —</option>'+siteNames().map(n=>'<option value="'+E(n)+'">'+E(siteLbl(n))+'</option>').join('')+'<option value="__office">🏢 Office</option></select><label>Or: new project / other place (type name)</label><input id="'+pre+'_c" list="'+pre+'_cl" placeholder="e.g. New site – Anna Nagar"><datalist id="'+pre+'_cl">'+cu.map(n=>'<option value="'+E(n)+'">').join('')+'</datalist>';
}
function attPicked(root,pre){
  const c=(root.querySelector('#'+pre+'_c')||{}).value||'',v=(root.querySelector('#'+pre+'_s')||{}).value||'';
  if(c.trim())return{site:c.trim(),kind:'custom'};
  if(v==='__office')return{site:'Office',kind:'office'};
  return v?{site:v,kind:'site'}:null;
}
function attSum(o){const V=(o.visits||[]).slice().sort((a,b)=>a.in-b.in),now=Date.now();let site=0,off=0,trav=0;V.forEach((v,i)=>{if(v.kind==='office')off+=(v.out||now)-v.in;else site+=(v.out||now)-v.in;if(i&&V[i-1].out&&v.in>V[i-1].out)trav+=v.in-V[i-1].out});return{site,off,trav,V}}
function attTable(o,live){
  const S2=attSum(o),V=S2.V;if(!V.length)return'';
  let r='';V.forEach((v,i)=>{
    if(i&&V[i-1].out&&v.in>V[i-1].out){const T3=attTrip(V[i-1],v);r+='<tr style="color:'+(T3.flag?'var(--rd)':'var(--mu)')+'"><td colspan="5">🚗 Travel '+attTm(V[i-1].out)+' → '+attTm(v.in)+' · <b>'+attDur(T3.ms)+'</b>'+(T3.km!=null?' · '+T3.km.toFixed(1)+' km':'')+(T3.flag?' · ⚠ took longer than expected'+(T3.exp?' (~'+T3.exp+' min)':''):'')+'</td></tr>'}
    r+='<tr><td><b>'+attIc(v)+E(sD(v.site))+'</b>'+(v.manual?' <span class="mu">✍</span>':'')+'</td><td>'+attTm(v.in)+'</td><td>'+(v.out?attTm(v.out):'<b style="color:var(--gr)">● here</b>')+'</td><td>'+attDur((v.out||Date.now())-v.in)+'</td><td>'+(v.lat?'<a target="_blank" rel="noopener" href="'+attMap(v.lat,v.lng)+'">📍In</a>':'<span class="mu">no In GPS</span>')+(v.outLat?' <a target="_blank" rel="noopener" href="'+attMap(v.outLat,v.outLng)+'">📍Out</a>':'')+'</td></tr>'});
  return'<div class="sc"><table><tr><th>Site</th><th>In</th><th>Out</th><th>Time</th><th>GPS</th></tr>'+r+'</table></div><div class="rr"><span>🏗 Time on sites</span><b>'+attDur(S2.site)+'</b></div>'+(S2.off?'<div class="rr"><span>🏢 Office time</span><b>'+attDur(S2.off)+'</b></div>':'')+'<div class="rr"><span>🚗 Travel between sites</span><b>'+attDur(S2.trav)+'</b></div>';
}
const attOpen=o=>(o.visits||[]).filter(v=>!v.out).pop();
function attCloseOpen(o,t){(o.visits||[]).forEach(v=>{if(!v.out)v.out=t})}
function attPos(o,g){if(g)o.live={lat:g.lat,lng:g.lng,acc:g.acc,ts:Date.now()}}
async function attAct(a,b){
  if(a==='attsub'){AT.sub=b.dataset.s;vAtt();return}
  if(a==='attdate'){return}
  try{document.activeElement&&document.activeElement.blur()}catch(e){}
  if(S.role==='viewer')return note('View only – cannot mark attendance',1);
  const o=attMine();
  if(a==='attman'){
    const d=ovx('<b>✍ Add visit manually</b><div class="mu">For a visit you forgot to mark. It is saved without GPS and marked ✍.</div>'+attPicker('am')+'<label>Date</label><input id="am_d" type="date" value="'+today()+'"><div class="g2"><div><label>In time</label><input id="am_i" type="time"></div><div><label>Out time</label><input id="am_o" type="time"></div></div>','💾 Save visit',async d=>{
      const pk=attPicked(d,'am'),dt=d.querySelector('#am_d').value,ti=d.querySelector('#am_i').value,to=d.querySelector('#am_o').value;
      if(!pk||!dt||!ti||!to){note('Choose place, date, In and Out time',1);return false}
      const i2=new Date(dt+'T'+ti).getTime(),o2=new Date(dt+'T'+to).getTime();
      if(!(o2>i2)){note('Out time must be after In time',1);return false}
      const ex=attDoc(dt,S.me.id),m=ex?JSON.parse(JSON.stringify(ex)):{id:attId(dt,S.me.id),date:dt,uid:S.me.id,name:chMe(),visits:[]};
      if((m.visits||[]).some(v=>v.in<o2&&(v.out||Date.now())>i2)){note('This overlaps another visit of that day',1);return false}
      m.visits.push({site:pk.site,kind:pk.kind,in:i2,out:o2,manual:true});
      if(await attSave(m)){note('Visit added');setTimeout(()=>{if(S.tab==='attend')vAtt()},150);return true}return false;
    });return;
  }
  if(a==='attleave'){
    const cur=attOpen(o);if(!cur)return note('You are not checked in at any site');
    note('Getting your location…');const g=await attGeo(),t=Date.now();
    cur.out=t;if(g){cur.outLat=g.lat;cur.outLng=g.lng;cur.outAcc=g.acc;attPos(o,g)}
    if(await attSave(o))note('Left '+cur.site+' – travel time started');return;
  }
  if(a==='attsite'){
    const pk=attPicked(document,'at');if(!pk)return note('Choose the site, Office, or type a new place',1);const site=pk.site;
    const cur=attOpen(o);if(cur)return note('First tap OUT at '+cur.site+', then tap IN at the next site',1);
    note('Getting your location…');const g=await attGeo(),t=Date.now();
    o.out=null;o.visits.push(Object.assign({site,kind:pk.kind,in:t},g?{lat:g.lat,lng:g.lng,acc:g.acc}:{}));attPos(o,g);
    if(await attSave(o))note('Checked in at '+site+(g?' (location saved)':' – '+(AT.gps||'no location')),!g);return;
  }
  if(a==='attlive'){
    if(AT.live){attLiveStop();vAtt();return}
    if(!navigator.geolocation)return note('GPS not available in this view',1);
    AT.live=true;AT.last=0;
    try{AT.wid=navigator.geolocation.watchPosition(async p=>{
      if(Date.now()-AT.last<45000)return;AT.last=Date.now();
      const m=attMine();if(!attOpen(m))return;
      attPos(m,{lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6),acc:Math.round(p.coords.accuracy||0)});
      try{await S.db.collection('att').doc(m.id).set(Object.assign(m,{ts:Date.now(),name:chMe()}))}catch(e){}
    },e=>{AT.gps='Live location blocked / not allowed';attLiveStop();note('Live location could not start – '+AT.gps,1);vAtt()},{enableHighAccuracy:true,maximumAge:20000,timeout:30000})}catch(e){attLiveStop()}
    note('Live sharing ON – keep this app open');vAtt();return;
  }
  if(a==='attcsv'){
    if(!S.dl)return note('Download not available here',1);
    const d=AT.date||today(),L=(S.att||[]).filter(x=>x.date===d),rows=[['Date','Name','Site','In time','Out time','Duration (min)','In location','Out location']];
    L.forEach(x=>{(x.visits||[]).forEach(v=>rows.push([x.date,x.name,v.site||'',attTm(v.in),attTm(v.out),v.out?Math.round((v.out-v.in)/6e4):'',v.lat?attMap(v.lat,v.lng):'',v.outLat?attMap(v.outLat,v.outLng):'']))});
    try{await S.dl.save({filename:'attendance_'+d+'.csv',data:'﻿'+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n')})}catch(e){if(e.code!=='declined')note('Download failed: '+(e.code||e.message),1)}
  }
}
function attLiveStop(){AT.live=false;try{if(AT.wid!=null)navigator.geolocation.clearWatch(AT.wid)}catch(e){}AT.wid=null}
const attNm=x=>(x.uid&&S.nm&&S.nm[x.uid])||(pBad(x.name)?nameOf(x.uid):x.name)||nameOf(x.uid);
function attPerson(x,full){
  const op=attOpen(x);
  const lastv=(x.visits||[]).slice().sort((a,b)=>a.in-b.in).pop(),done=!op,where=op?'📍 <b>'+E(sD(op.site))+'</b> since '+attTm(op.in)+' · '+attDur(Date.now()-op.in):lastv?'🚗 On the way – left '+E(sD(lastv.site))+' at '+attTm(lastv.out)+' ('+attAgo(lastv.out)+')':'';
  const lv=x.live;
  return'<div class="card"><div class="row sp"><b>'+E(attNm(x))+'</b>'+(pBad(attNm(x))&&isRA()?' <button class="g" data-act="unm" data-id="'+E(x.uid)+'" style="flex:0;padding:2px 8px;min-height:28px;font-size:12px">✏️ Set name</button>':'')+'<span class="b '+(done?'Partial':'Paid')+'" style="flex:0;white-space:nowrap">'+(done?'🚗 Travelling':'● At site')+'</span></div><div>'+where+'</div>'+
  (lv?'<div class="mu">📡 Live GPS · last seen '+attAgo(lv.ts)+' · <a target="_blank" rel="noopener" href="'+attMap(lv.lat,lv.lng)+'">📍 open on map</a> <span class="mu">('+lv.lat+', '+lv.lng+(lv.acc?' ±'+lv.acc+'m':'')+')</span></div>':'')+
  (full?attTable(x):'')+'</div>';
}
function vAtt(){
  const A=isA(),sub=AT.sub||(A?'board':'mine'),d=AT.date||today(),subs=(A?[['board','👥 Live board'],['hist','📅 History']]:[]).concat([['mine','🙋 My visits']]);
  let body='';
  if(sub==='board'){
    const T=today(),L=(S.att||[]).filter(x=>x.date===T).sort((a,b)=>attNm(a).localeCompare(attNm(b))),have=new Set(L.map(x=>x.uid));
    const off=(S.users||[]).filter(u=>u.id!==S.me.id&&!have.has(u.id)&&!(S.perms&&S.perms[u.id]&&S.perms[u.id]._off));
    const bySite={};L.forEach(x=>{const o=attOpen(x);if(o&&!x.out)(bySite[o.site]=bySite[o.site]||[]).push(attNm(x))});
    body='<div class="card"><b>🏗 Who is at which site now</b><div class="mu">'+E(new Date().toLocaleDateString('en-IN',{weekday:'long',day:'2-digit',month:'short'}))+' · as per their latest check-in</div>'+(Object.keys(bySite).length?Object.keys(bySite).sort().map(k=>'<div class="rr"><span><b>'+E(sD(k))+'</b></span><span>'+bySite[k].map(E).join(', ')+'</span></div>').join(''):'<div class="mu" style="margin-top:6px">Nobody is at a site right now.</div>')+'</div>'+
    '<div class="kp"><div class="k kg"><span>At a site now</span><b>'+L.filter(x=>attOpen(x)).length+'</b></div><div class="k warn"><span>Travelling</span><b>'+L.filter(x=>!attOpen(x)&&(x.visits||[]).length).length+'</b></div><div class="k"><span>Visits today</span><b>'+L.reduce((a,x)=>a+(x.visits||[]).length,0)+'</b></div></div>'+
    L.map(x=>attPerson(x,true)).join('')+(off.length?'<div class="card"><b>No site visit yet today</b><div class="mu" style="margin-top:4px">'+off.map(u=>E(u.name&&u.name!=='User'?u.name:((S.prof&&S.prof[u.id]||{}).name||'Unnamed'))).join(', ')+'</div></div>':'')+
    '<div class="mu" style="margin-top:6px">Location is saved when the person taps In / Out, and also updates while they keep “Share live location” ON with the app open. The phone web page cannot track in the background.</div>';
  }else if(sub==='hist'){
    const L=(S.att||[]).filter(x=>x.date===d).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
    body='<div class="card"><label>Date</label><input id="at_d" type="date" value="'+E(d)+'"><button data-act="attcsv" style="margin-top:8px;width:100%">⬇ CSV of this day</button></div>'+(L.length?L.map(x=>attPerson(x,true)).join(''):'<div class="card mu">No site visits recorded on this date.</div>');
  }else{
    const o=attMine(),op=attOpen(o),sites=siteNames();
    const hist=(S.att||[]).filter(x=>x.uid===S.me.id&&x.date!==today()).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);
    body='<div class="card"><b>🙋 '+E(chMe())+'</b> <span class="mu">· '+E(dFmt(today()))+' · '+o.visits.length+' visit(s) today</span>'+
    (op?'<div style="margin-top:8px;padding:8px;border-radius:9px;background:var(--grb)">📍 Now at <b>'+E(sD(op.site))+'</b> since '+attTm(op.in)+' · '+attDur(Date.now()-op.in)+'</div><button class="d" data-act="attleave" style="width:100%;margin-top:8px;padding:14px">🚪 OUT – I am leaving this site</button>':(o.visits.length?'<div class="mu" style="margin-top:8px">🚗 Travelling – left '+E(attSum(o).V[attSum(o).V.length-1].site)+' at '+attTm(attSum(o).V[attSum(o).V.length-1].out)+'. Tap In when you reach the next site.</div>':'<div class="mu" style="margin-top:8px">Not at any site. Choose the site and tap In.</div>'))+
      (op?'<div class="mu" style="margin-top:6px">Tap <b>Out</b> when you leave. You can tap In for the next site only after Out – so travel time is counted correctly.</div>':'<div class="mu" style="margin-top:6px">Visit '+(o.visits.length+1)+'</div>'+attPicker('at')+'<button class="p" data-act="attsite" style="width:100%;margin-top:8px">📍 In – I reached here</button>')+
      '<button data-act="attman" style="width:100%;margin-top:8px">✍ Add a visit manually (forgot In / Out)</button>'+
      '<button data-act="attlive" style="width:100%;margin-top:8px">'+(AT.live?'🟢 Sharing live GPS – tap to stop':'📡 Share live GPS (keep app open)')+'</button>'+(AT.live&&o.live?'<div class="mu">Last sent '+attAgo(o.live.ts)+' · '+o.live.lat+', '+o.live.lng+(o.live.acc?' ±'+o.live.acc+'m':'')+'</div>':'')+
    (AT.gps?'<div class="mu" style="color:var(--rd);margin-top:6px">⚠ '+E(AT.gps)+'</div>':'')+'</div>'+
    (o.visits&&o.visits.length?'<div class="card"><b>Today\'s sites &amp; travel</b>'+attTable(o)+'<div class="mu" style="margin-top:4px">Travel time = gap between Out of one site and In at the next, with the distance between the two GPS points. Red ⚠ = took much longer than the distance needs.</div></div>':'')+
    (hist.length?'<div class="card"><b>Previous days</b>'+hist.map(x=>'<div class="rr"><span>'+E(dFmt(x.date))+'</span><span>'+(x.visits||[]).length+' visit(s) · '+((x.visits||[]).map(v=>E(sD(v.site))).filter((q,i,a)=>a.indexOf(q)===i).join(', ')||'—')+'</span></div>').join('')+'</div>':'');
  }
  $('#view').innerHTML='<div class="row" style="margin-top:9px">'+subs.map(x=>'<button data-act="attsub" data-s="'+x[0]+'" class="'+(sub===x[0]?'p':'')+'">'+x[1]+'</button>').join('')+'</div>'+body;
  const dd=$('#at_d');if(dd)dd.onchange=()=>{AT.date=dd.value;vAtt()};
}
setInterval(()=>{if(S.tab==='attend'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName))&&(AT.sub||(isA()?'board':'mine'))==='board')vAtt()},60000);


/* ---------- petty cash / staff advance ---------- */
const pcL=()=>S.pcash||[];
const pcSettled=(c)=>c.status==='paid'&&c.paidMode==='Petty cash';
function pcBal(pid){
  const E2=pcL().filter(x=>x.pid===pid),adv=E2.filter(x=>x.kind==='adv').reduce((a,x)=>a+num(x.amt),0),ret=E2.filter(x=>x.kind==='ret').reduce((a,x)=>a+num(x.amt),0);
  const SP=E2.filter(x=>x.kind==='spend').sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.ts||0)-(a.ts||0)),spE=SP.reduce((a,x)=>a+num(x.amt),0);
  const own=S.cl.filter(c=>c.byId===pid),spC=own.filter(pcSettled).reduce((a,c)=>a+num(c.amt),0),pend=own.filter(c=>c.status!=='paid'),spent=spE+spC;
  return{adv,ret,spent,spE,spC,SP,pend,pendAmt:pend.reduce((a,c)=>a+num(c.amt),0),bal:adv-ret-spent,E:E2.filter(x=>x.kind!=='spend')};
}
const pcSpLine=(x,adm)=>'<div class="rr" style="align-items:flex-start"><span>'+E(dmy(x.date))+' · <b>'+E(x.cat||'Spend')+'</b>'+(x.site?' · '+E(sD(x.site)):'')+(x.desc?'<br><span class="mu">'+E(x.desc)+'</span>':'')+(x.ver?'':' <span class="b Partial">unverified</span>')+((x.photos||[]).length?'<br><button data-act="clphv" data-ph="'+E(x.photos.map(p=>p.id).join(','))+'" style="padding:3px 8px;margin-top:3px">📷 Bill</button>':'')+'</span><span style="white-space:nowrap">₹ '+R(x.amt)+(adm?'<br>'+(x.ver?'':'<button data-act="pcver" data-id="'+E(x.id)+'" style="padding:3px 8px;margin-top:3px">✔ Verify</button> ')+'<button data-act="pcedit" data-id="'+E(x.id)+'" style="padding:3px 8px;margin-top:3px">✏️</button> '+'<button class="d" data-act="pcdel" data-id="'+E(x.id)+'" style="padding:3px 8px;margin-top:3px">🗑</button>':(x.ver||x.pid!==S.me.id?'':'<br><button data-act="pcedit" data-id="'+E(x.id)+'" style="padding:3px 8px;margin-top:3px">✏️</button> <button class="d" data-act="pcdel" data-id="'+E(x.id)+'" style="padding:3px 8px;margin-top:3px">🗑</button>'))+'</span></div>';
function pcStaffCard(){
  const b=pcBal(S.me.id);if(!b.E.length&&!b.spent)return'';
  return'<div class="card" style="border-left:4px solid var(--ac)"><b>💼 My petty cash</b><div class="rr"><span>Advance received</span><span>₹ '+R(b.adv)+'</span></div>'+(b.ret?'<div class="rr"><span>Returned to office</span><span>₹ '+R(b.ret)+'</span></div>':'')+'<div class="rr"><span>Spent</span><span>₹ '+R(b.spent)+'</span></div><div class="rr"><span><b>Cash in hand</b></span><b style="color:'+(b.bal<0?'var(--rd)':'var(--gr)')+'">₹ '+R(b.bal)+'</b></div>'+(b.pendAmt?'<div class="mu">Claims waiting to be settled: ₹ '+R(b.pendAmt)+'</div>':'')+'<button class="p" data-act="pcspend" style="width:100%;margin-top:8px">➕ Add spending (from my advance)</button>'+(b.SP.length?'<details style="margin-top:6px"><summary class="mu">My spending ('+b.SP.length+')</summary>'+b.SP.slice(0,30).map(x=>pcSpLine(x,false)).join('')+'</details>':'')+'</div>';
}
function pcTab(){
  const ppl=new Map();staff().forEach(x=>ppl.set(x.id,x.name));pcL().forEach(x=>{if(!ppl.has(x.pid))ppl.set(x.pid,x.name)});S.cl.forEach(c=>{if(c.byId&&!ppl.has(c.byId))ppl.set(c.byId,c.byName||'Staff')});
  const rows=[...ppl.entries()].map(([id,n])=>({id,n,b:pcBal(id)})).filter(r=>r.b.E.length||r.b.spent);
  const tot=rows.reduce((a,r)=>{a.adv+=r.b.adv-r.b.ret;a.sp+=r.b.spent;a.bal+=r.b.bal;return a},{adv:0,sp:0,bal:0});
  return'<div class="card"><b>💼 Petty cash / staff advance</b><div class="mu" style="margin-top:4px">Give an advance to a person. They (or you) record each <b>spending</b> with category, site, purpose and bill photo – the balance left is the cash still with them. Approved claims can also be <b>settled from the advance</b>.</div><div class="row" style="margin-top:8px"><button class="p" data-act="pcadv">➕ Give advance</button><button data-act="pcret">↩ Cash returned</button></div></div>'+
  (rows.length?'<div class="kp"><div class="k"><span>Net advance given</span><b>₹ '+R(tot.adv)+'</b></div><div class="k kg"><span>Spent</span><b>₹ '+R(tot.sp)+'</b></div><div class="k warn"><span>Cash with staff</span><b>₹ '+R(tot.bal)+'</b></div></div>':'')+
  (rows.length?rows.map(r=>{const b=r.b;return'<div class="card"><div class="row sp"><b>'+E(r.n)+'</b><b style="flex:0;white-space:nowrap;color:'+(b.bal<0?'var(--rd)':'var(--gr)')+'">₹ '+R(b.bal)+'</b></div><div class="mu">'+(b.bal<0?'Spent more than the advance – office owes ₹ '+R(-b.bal):'Cash in hand with '+E(r.n))+'</div>'+
    '<div class="rr"><span>Advance given</span><span>₹ '+R(b.adv)+'</span></div>'+(b.ret?'<div class="rr"><span>Returned</span><span>₹ '+R(b.ret)+'</span></div>':'')+'<div class="rr"><span>Spent</span><span>₹ '+R(b.spent)+'</span></div>'+(b.spC?'<div class="mu">of which settled claims ₹ '+R(b.spC)+'</div>':'')+
    '<button data-act="pcspend" data-id="'+E(r.id)+'" style="width:100%;margin-top:6px">➕ Add spending for '+E(r.n)+'</button>'+
    (b.SP.length?'<details style="margin-top:6px"><summary><b>Spending details ('+b.SP.length+' · ₹ '+R(b.spE)+')</b></summary>'+b.SP.map(x=>pcSpLine(x,true)).join('')+'</details>':'')+
    (b.pend.length?'<div style="margin-top:6px"><b>Claims to settle ('+b.pend.length+' · ₹ '+R(b.pendAmt)+')</b>'+b.pend.sort((x,y)=>(x.date||'').localeCompare(y.date||'')).map(c=>'<div class="rr"><span>'+E(dmy(c.date))+' · '+E(c.head||c.kind||'Claim')+(c.status!=='approved'?' ('+E(c.status)+')':'')+'</span><span>₹ '+R(c.amt)+' <button data-act="pcset" data-no="'+E(c.no)+'" style="padding:3px 8px">Settle</button></span></div>').join('')+'<button data-act="pcsetall" data-id="'+E(r.id)+'" style="width:100%;margin-top:6px">✔ Settle all from advance</button></div>':'')+
    (b.E.length?'<details style="margin-top:6px"><summary class="mu">Advance / return entries ('+b.E.length+')</summary>'+b.E.sort((x,y)=>(y.date||'').localeCompare(x.date||'')).map(x=>'<div class="rr"><span>'+(x.kind==='ret'?'↩ Returned':'💰 Advance')+' · '+E(dmy(x.date))+' · '+E(x.mode||'')+(x.note?' · '+E(x.note):'')+'</span><span>₹ '+R(x.amt)+' <button class="d" data-act="pcdel" data-id="'+E(x.id)+'" style="padding:3px 8px">🗑</button></span></div>').join('')+'</details>':'')+'</div>'}).join(''):'<div class="card mu">No advances given yet. Tap “Give advance”.</div>')+
  '<div class="mu" style="margin-top:6px">“Settle” marks the claim as <b>paid – Petty cash</b>, so it also shows as paid in Claims and the Accounts ledger. The advance itself is a transfer of cash, not a cost, until it is spent.</div>';
}
function pcForm(kind){
  const L=staff();
  ovx('<b>'+(kind==='ret'?'↩ Cash returned by staff':'💰 Give advance')+'</b><label>Person</label><select id="pc_p">'+L.map(x=>'<option value="'+E(x.id)+'">'+E(x.name)+'</option>').join('')+'</select><div class="g2"><div><label>Amount ₹</label><input id="pc_a" inputmode="decimal"></div><div><label>Date</label><input id="pc_d" type="date" value="'+today()+'"></div></div><label>Mode</label><select id="pc_m">'+['Cash','UPI','Bank Transfer','Cheque'].map(m=>'<option>'+m+'</option>').join('')+'</select><label>Note (optional)</label><input id="pc_n" placeholder="e.g. site expenses for the week">','💾 Save',async d=>{
    const a=parseFloat(d.querySelector('#pc_a').value),pid=d.querySelector('#pc_p').value;
    if(!(a>0)){note('Enter the amount',1);return false}
    const x=L.find(y=>y.id===pid),id='pc'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    try{await S.db.collection('pcash').doc(id).set({id,kind:kind==='ret'?'ret':'adv',pid,name:x?x.name:'Staff',amt:Math.round(a*100)/100,date:d.querySelector('#pc_d').value||today(),mode:d.querySelector('#pc_m').value,note:d.querySelector('#pc_n').value.trim(),by:S.me.id,byName:chMe(),ts:Date.now()});note('Saved');return true}
    catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
}
async function pcSettle(nos){
  try{for(const no of nos){const c=S.cl.find(q=>q.no===no);await S.db.collection('claims').doc(no).update(c?clPayRec(c,clRem(c)||num(c.amt),today(),'Petty cash'):{status:'paid',paidDate:today(),paidMode:'Petty cash',paidTs:Date.now(),paidBy:S.me.name})}note(nos.length+' claim(s) settled from advance')}
  catch(e){note('Could not settle: '+(e.code||e.message),1)}
}
function pcSpendForm(pid,eid){
  const A=isA(),L=staff(),me=S.me.id,ex=eid&&pcL().find(q=>q.id===eid),who=ex?ex.pid:A?(pid||(L[0]||{}).id):me,ph=ex?(ex.photos||[]).map(q=>q.id):[];
  const d=ovx('<b>'+(ex?'✏️ Edit spending':'➕ Add spending')+'</b>'+(A&&!ex?'<label>Person</label><select id="ps_p">'+L.map(x=>'<option value="'+E(x.id)+'"'+(x.id===who?' selected':'')+'>'+E(x.name)+'</option>').join('')+'</select>':'')+
  '<div class="g2"><div><label>Date</label><input id="ps_d" type="date" value="'+E(ex?ex.date:today())+'"></div><div><label>Amount ₹</label><input id="ps_a" inputmode="decimal" value="'+(ex?E(ex.amt):'')+'"></div></div>'+
  '<label>Category</label><select id="ps_c">'+CATS.map(c=>'<option'+(ex&&ex.cat===c?' selected':'')+'>'+E(c)+'</option>').join('')+'</select><label>Site (optional)</label>'+siteSel('ps_s',ex?ex.site:'')+'<label>What was it for?</label><input id="ps_t" placeholder="e.g. tea for labour, 2 sand loads advance" value="'+E(ex?ex.desc||'':'')+'">'+
  '<label for="ps_f" class="fb" style="margin-top:8px">⬆ Upload bill photo</label><input id="ps_f" type="file" accept="image/*" class="fh"><div id="ps_ph" class="mu">'+(ph.length?'📷 '+ph.length+' photo(s) attached':'No photo (optional)')+'</div>','💾 Save',async d=>{
    const a=parseFloat(d.querySelector('#ps_a').value);if(!(a>0)){note('Enter the amount',1);return false}
    const pp=ex?ex.pid:A?d.querySelector('#ps_p').value:me,x=L.find(y=>y.id===pp),id=ex?ex.id:'pc'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    try{await S.db.collection('pcash').doc(id).set({id,kind:'spend',pid:pp,name:ex?ex.name:x?x.name:chMe(),amt:Math.round(a*100)/100,date:d.querySelector('#ps_d').value||today(),cat:d.querySelector('#ps_c').value,site:d.querySelector('#ps_s').value,desc:d.querySelector('#ps_t').value.trim(),photos:ph.map(q=>({id:q})),ver:A,by:ex?ex.by:S.me.id,byName:ex?ex.byName:chMe(),ts:Date.now()});note(ex?'Spending updated':'Spending saved');setTimeout(()=>{if(S.tab==='claims'&&!S.clForm)vClaims();else if(S.tab==='accounts')vAccounts()},150);return true}
    catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
  d.querySelector('#ps_f').onchange=async e=>{const f=e.target.files[0],st=d.querySelector('#ps_ph');if(!f)return;st.textContent='Adding photo…';
    try{const im=await shrink(f),pid2='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await S.db.collection('photos').doc(pid2).set({data:im,by:S.me.name,ts:Date.now(),claim:true});ph.push(pid2);st.style.color='var(--gr)';st.textContent='📷 '+ph.length+' photo(s) added'}catch(x){st.style.color='var(--rd)';st.textContent='Photo failed: '+(x.message||x.code||'')}try{e.target.value=''}catch(_){}};
}
async function pcAct(a,b){
  if(a==='pcspend'){if(S.role==='viewer')return;pcSpendForm(b.dataset.id);return}
  if(a==='pcedit'){const x=pcL().find(q=>q.id===b.dataset.id);if(!x||x.kind!=='spend')return;if(!isA()&&(x.pid!==S.me.id||x.ver))return note('Only the admin can edit a verified entry',1);pcSpendForm(x.pid,x.id);return}
  if(a==='pcdel'&&!isA()){const x=pcL().find(q=>q.id===b.dataset.id);if(!x||x.pid!==S.me.id||x.kind!=='spend'||x.ver)return;if(!(await cf('Delete this spending entry?')))return;try{await S.db.collection('pcash').doc(x.id).delete();await clDropPh((x.photos||[]).map(p=>p.id));note('Deleted');vClaims()}catch(e){note('Could not delete: '+(e.code||e.message),1)}return}
  if(!isA())return;
  if(a==='pcver'){try{await S.db.collection('pcash').doc(b.dataset.id).update({ver:true,verBy:chMe()});note('Verified')}catch(e){note('Could not verify: '+(e.code||e.message),1)}return}
  if(a==='pcadv'){pcForm('adv');return}
  if(a==='pcret'){pcForm('ret');return}
  if(a==='pcset'){await pcSettle([b.dataset.no]);return}
  if(a==='pcsetall'){const bl=pcBal(b.dataset.id);if(!bl.pend.length)return;if(!(await cf('Settle '+bl.pend.length+' claim(s) of ₹ '+R(bl.pendAmt)+' from this person’s advance?')))return;await pcSettle(bl.pend.map(c=>c.no));return}
  if(a==='pcdel'){if(!(await cf('Delete this entry?')))return;try{await S.db.collection('pcash').doc(b.dataset.id).delete();note('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}}
}


