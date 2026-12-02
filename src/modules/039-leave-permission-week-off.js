/* ================= LEAVE / PERMISSION / WEEK-OFF ================= */
const LVN={leave:'Leave',perm:'Permission',off:'Week off',ot:'Overtime',hw:'Holiday / off-day work',co:'Alternate off (comp-off)'},LVI={leave:'🌴',perm:'⏱',off:'🛌',ot:'🕒',hw:'💪',co:'🔁'};
const lvCr=x=>x.credit!=null?num(x.credit):x.type==='hw'?lvDays(x):x.type==='ot'?Math.round(lvHrs(x)/8*2)/2:0;
function lvBal(uid){const L=(S.lv||[]).filter(x=>x.uid===uid&&x.status==='approved'),e=L.filter(x=>x.type==='hw'||x.type==='ot').reduce((a,x)=>a+lvCr(x),0),t=L.filter(x=>x.type==='co').reduce((a,x)=>a+lvDays(x),0),rs=(S.lv||[]).filter(x=>x.uid===uid&&x.status==='pending'&&x.type==='co').reduce((a,x)=>a+lvDays(x),0);return{e,t,rs,bal:e-t}}
const lvT=t=>t==='perm'||t==='ot';
const myRoleName=()=>{const X=apX(),m=X.mem[S.me.id]||{},r=X.roles.find(q=>q.id===m.role);return r?r.name:''};
const seeAll=()=>isA()||apMe();
function dlgCalc(){
  const old=S.dlg===true,am=apMe(),oam=S.apm===true;S.apm=am;let v=false;
  if(S.role==='user'){const X=apX(),m=X.mem[S.me.id]||{},r=X.roles.find(q=>q.id===m.role);v=!!(m.full||(r&&r.full))}
  if(S.role==='user'&&S.perm&&S.perm._t==='Can edit'&&!S.off)v=true;
  S.dlg=v;
  if(v!==old||am!==oam){try{window.__subQ&&window.__subQ()}catch(e){}try{$('#who').textContent=S.me.name+' · '+(v?'Full approval · '+(myRoleName()||(S.perm&&S.perm._t==='Can edit'?'Editor (Can edit)':'Manager')):'Limited user')+' · live'}catch(e){}nav();if(!tabKeys().includes(S.tab))go('home');else if(!document.querySelector('.ov'))render()}
}
const APM0={'*':'All modules',cvar:'🔁 Variations / extra works',leave:'🌴 Leave & OT',pc:'💼 Petty cash',voucher:'🧾 Vouchers',claim:'💸 Claims',po:'🛒 Purchase orders',lab:'👷 Labour',ctr:'🏗 Contractor stage / payment',spec:'📐 Spec updates',dwr:'📣 Client report'};
const APSRV={};
const APL=['Senior officer','Manager','General Manager','Accountant','Admin','Other'];
const AP={sub:'rules'};
const apX=()=>S.apx||(S.apx={roles:[],mem:{},types:[]});
const apTypes=()=>{const o=Object.assign({},APM0);apX().types.forEach(t=>o[t.id]='🔖 '+t.name);return o};
const apRoleName=id=>{const r=apX().roles.find(q=>q.id===id);return r?r.name:'(removed role)'};
const aprSteps=r=>r.steps&&r.steps.length?r.steps:[{ids:r.appr||[],lvl:r.lvl}];
function aprRule(mod,uid,site,amt){
  let best=null,bs=-1;amt=+amt||0;
  (S.ap||[]).forEach(r=>{
    if(r.mod!=='*'&&r.mod!==mod)return;
    if(r.who&&r.who!=='*'&&r.who!==uid)return;
    if(r.site&&r.site!=='*'&&r.site!==site)return;
    if(r.max&&amt>r.max)return;
    const sc=(r.who&&r.who!=='*'?8:0)+(r.site&&r.site!=='*'?4:0)+(r.mod!=='*'?2:0)+(r.max?1:0);
    if(sc>bs||(sc===bs&&best&&r.max&&(!best.max||r.max<best.max))){best=r;bs=sc}
  });
  return best;
}
function aprIdName(i,uid){if(i==='admin')return'Any admin';if(i==='boss'){const b=uid&&(apX().mem[uid]||{}).boss;return b?nameOf(b)+' (reports-to)':'Reports-to officer'}if(i.startsWith('r:'))return'Role: '+apRoleName(i.slice(2));return nameOf(i)}
function aprStepNames(st,uid){return(st.ids||[]).map(i=>aprIdName(i,uid)).join(' / ')+(st.lvl?' ('+st.lvl+')':'')}
function aprNames(r,uid){return aprSteps(r).map((st,n,a)=>(a.length>1?'L'+(n+1)+': ':'')+aprStepNames(st,uid)).join(' → ')}
function aprIds(r,step,uid){
  const L=aprSteps(r),st=L[Math.min(step||0,L.length-1)],o=[],X=apX();
  (st.ids||[]).forEach(i=>{if(i==='admin')return;if(i==='boss'){const b=(X.mem[uid]||{}).boss;if(b)o.push(b)}else if(i.startsWith('r:')){Object.keys(X.mem).forEach(u=>{if(X.mem[u].role===i.slice(2))o.push(u)})}else o.push(i)});
  return o;
}
function aprCan(mod,uid,site,amt,me,step){
  me=me||S.me.id;if(S.role==='viewer')return false;if(isA())return true;if(uid===me)return false;
  const r=aprRule(mod,uid,site,amt);
  if(r)return aprIds(r,step,uid).includes(me);
  return mod==='leave'?pm('lvap'):false;
}
const lvCanAct=x=>aprCan('leave',x.uid,x.site||'',0,null,x.step||0);
function apMe(){const me=S.me.id,X=apX(),mr=(X.mem[me]||{}).role;return(S.ap||[]).some(r=>aprSteps(r).some(st=>(st.ids||[]).some(i=>i===me||(mr&&i==='r:'+mr)||(i==='boss'&&Object.keys(X.mem).some(u=>X.mem[u].boss===me)))))}
const lvApprover=()=>S.role!=='viewer'&&(isA()||pm('lvap')||apMe());
function lvWait(x){const r=aprRule('leave',x.uid,x.site||'',0);if(!r)return'Admin';const L=aprSteps(r),n=Math.min(x.step||0,L.length-1);return aprStepNames(L[n],x.uid)+(L.length>1?' – level '+(n+1)+' of '+L.length:'')}
async function apSave(){const X=apX();await S.db.doc('access/appr').set({rules:S.ap||[],roles:X.roles,mem:X.mem,types:X.types,ts:Date.now()})}
const R_=n=>Number(n||0).toLocaleString('en-IN');
function vAppr(){
  if(!isRA()){$('#view').innerHTML='<div class="card mu">Only the admin can set approval routing.</div>';return}
  const X=apX(),R=S.ap||[],T=apTypes(),sub=AP.sub;
  const tabs='<div class="row" style="margin-top:9px;flex-wrap:wrap">'+[['rules','🔀 Approval rules'],['team','👥 Team & roles'],['types','🔖 Work types']].map(x=>'<button data-act="apsub" data-s="'+x[0]+'" class="'+(sub===x[0]?'p':'')+'">'+x[1]+'</button>').join('')+'</div>';
  let body='';
  if(sub==='rules'){
    const card=r=>'<div class="card"><div class="row sp"><b>'+E(T[r.mod]||r.mod)+'</b><span class="mu">'+(r.max?'up to ₹ '+R_(r.max):'any amount')+'</span></div><div class="mu">Staff: <b>'+(r.who&&r.who!=='*'?E(nameOf(r.who)):'everyone')+'</b> · Site / town: <b>'+(r.site&&r.site!=='*'?E(sD(r.site)):'all')+'</b></div><div style="margin-top:4px">➡ <b>'+E(aprNames(r,r.who!=='*'?r.who:''))+'</b></div>'+''+'<div class="row" style="margin-top:6px"><button data-act="apedit" data-id="'+E(r.id)+'">✏ Edit</button><button class="d" data-act="apdel" data-id="'+E(r.id)+'" style="flex:0">🗑</button></div></div>';
    body=(R.length?'':'<div class="card"><b>🚀 Quick start – 3 easy steps</b><div class="mu" style="margin-top:4px">① <b>Team & roles</b> → add roles (Project Manager, GM, Main Officer…)<br>② Give each person a role and who they report to<br>③ Come back here → <b>Add rule</b> → choose the work type and who approves, level by level.</div></div>')+'<div class="card"><b>🔀 Approval rules</b><div class="mu" style="margin-top:4px">For each kind of work choose <b>who approves</b> – one level or a chain (L1 → L2 → L3). Approvers can be a <b>person</b>, a <b>role</b> (set in Team & roles), the staff member’s <b>reports-to officer</b>, or <b>any admin</b>. The most specific rule wins: staff > site / town > general. Add an amount limit to send bigger amounts to a higher chain. No rule → admin approves.</div><div class="row" style="margin-top:8px"><button class="p" data-act="apadd">➕ Add rule</button><button data-act="aptest">🔍 Who approves?</button></div></div>'+(R.length?R.map(card).join(''):'<div class="card mu">No rules yet – the admin approves everything.</div>');
  }else if(sub==='team'){
    body='<div class="card"><b>🎭 Roles</b><div class="mu" style="margin-top:4px">Make your own roles – e.g. Project Manager, GM, HR, Accountant. Tick <b>🔑 Full approval authority</b> on a role (✏) to let those people approve everything like the admin.</div>'+(X.roles.length?X.roles.map(r=>'<div class="row sp" style="padding:5px 0;border-top:1px solid var(--ln)"><span>'+E(r.name)+(r.full?' <span class="b Paid" style="font-size:10px">🔑 Full approval</span>':'')+' <span class="mu">('+Object.keys(X.mem).filter(u=>X.mem[u].role===r.id).length+' people)</span></span><span class="row" style="flex:0"><button data-act="aprole" data-id="'+E(r.id)+'" style="flex:0">✏</button><button class="d" data-act="aproledel" data-id="'+E(r.id)+'" style="flex:0">🗑</button></span></div>').join(''):'<div class="mu">No roles yet.</div>')+'<button class="p" data-act="aprole" style="margin-top:8px">➕ Add role</button>'+(X.roles.length?'':'<button data-act="aprolestd" style="margin-top:6px">⚡ Add standard office roles</button>')+'</div>'+
    '<div class="card"><b>👥 Team – role & reports-to</b><div class="mu" style="margin-top:4px">Give each person a role and say whom they report to (their senior officer).</div>'+staff().map(u=>{const m=X.mem[u.id]||{};return'<div class="row sp" style="padding:6px 0;border-top:1px solid var(--ln)"><span><b>'+E(u.name)+'</b><br><span class="mu">'+(m.full?'🔑 ':'')+(m.role?E(apRoleName(m.role)):'no role')+' · reports to '+(m.boss?E(nameOf(m.boss)):'—')+'</span></span><button data-act="apmem" data-id="'+E(u.id)+'" style="flex:0">✏</button></div>'}).join('')+'</div>';
  }else{
    body='<div class="card"><b>🔖 Work types</b><div class="mu" style="margin-top:4px">Built-in types: '+Object.keys(APM0).filter(k=>k!=='*').map(k=>E(APM0[k])).join(', ')+'.<br>Add your own work types here (e.g. “Site visit by client”, “Machinery hire”) so you can set who approves them in the rules.</div>'+X.types.map(t=>'<div class="row sp" style="padding:5px 0;border-top:1px solid var(--ln)"><span>🔖 '+E(t.name)+'</span><button class="d" data-act="aptypedel" data-id="'+E(t.id)+'" style="flex:0">🗑</button></div>').join('')+'<button class="p" data-act="aptype" style="margin-top:8px">➕ Add work type</button><button data-act="aptypestd" style="margin-top:6px">⚡ Add common work types</button><div class="mu" style="margin-top:6px">Staff raise these from the <b>📨 Work Requests</b> screen and they follow the rules you set.</div></div>';
  }
  $('#view').innerHTML=tabs+body;
}
function apForm(r){
  r=r||{mod:'leave',who:'*',site:'*',max:0,steps:[{ids:[],lvl:'Manager'}]};
  const L0=aprSteps(r).map(q=>({ids:(q.ids||[]).slice(),lvl:q.lvl||''})),X=apX(),st=staff(),sn=siteNames(),T=apTypes();
  const d=ovx('<b>'+(r.id?'✏ Edit':'➕ New')+' approval rule</b><label>Request type</label><select id="ap_m">'+Object.keys(T).map(k=>'<option value="'+k+'"'+(k===r.mod?' selected':'')+'>'+E(T[k])+'</option>').join('')+'</select>'+
  '<label>For which staff</label><select id="ap_w"><option value="*">Everyone</option>'+st.map(u=>'<option value="'+E(u.id)+'"'+(u.id===r.who?' selected':'')+'>'+E(u.name)+'</option>').join('')+'</select>'+
  '<label>For which site / town</label><select id="ap_s"><option value="*">All sites</option><option value="Office"'+(r.site==='Office'?' selected':'')+'>Office</option>'+sn.map(n=>'<option value="'+E(n)+'"'+(n===r.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select>'+
  '<label>Amount limit ₹ (blank = any amount)</label><input id="ap_x" inputmode="decimal" value="'+(r.max||'')+'" placeholder="e.g. 10000"><div id="ap_st"></div><button id="ap_add" style="margin-top:6px">➕ Add next approval level</button>','Save rule',async d=>{
    const ok=L0.filter(q=>q.ids.length);
    if(!ok.length||ok.length!==L0.length){note('Every level needs at least one approver',1);return false}
    const x=parseFloat(d.querySelector('#ap_x').value)||0,id=r.id||'ar'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);
    const nr={id,mod:d.querySelector('#ap_m').value,who:d.querySelector('#ap_w').value,site:d.querySelector('#ap_s').value,max:x>0?x:0,steps:L0.map(q=>({ids:q.ids,lvl:q.lvl}))};
    const bak=S.ap||[];S.ap=bak.filter(q=>q.id!==id).concat([nr]);
    try{await apSave();note('Rule saved')}catch(e){S.ap=bak;note('Could not save: '+(e.code||e.message),1);return false}
    setTimeout(()=>{if(S.tab==='appr')vAppr()},100);return true
  });
  const draw=()=>{d.querySelector('#ap_st').innerHTML=L0.map((q,n)=>'<div class="card" style="margin-top:8px"><div class="row sp"><b>Level '+(n+1)+'</b>'+(L0.length>1?'<button class="d" data-rm="'+n+'" style="flex:0">✖</button>':'')+'</div><label>Level name</label><select data-lv="'+n+'"><option value="">—</option>'+APL.concat(X.roles.map(z=>z.name)).filter((v,i,a)=>a.indexOf(v)===i).map(v=>'<option'+(v===q.lvl?' selected':'')+'>'+E(v)+'</option>').join('')+'</select><div style="max-height:150px;overflow:auto;margin-top:4px">'+
    [['admin','Any admin'],['boss','Staff member’s reports-to officer']].concat(X.roles.map(z=>['r:'+z.id,'Role: '+z.name])).concat(st.map(u=>[u.id,u.name])).map(o=>'<label style="display:flex;gap:8px;align-items:center;margin:2px 0"><input type="checkbox" data-n="'+n+'" value="'+E(o[0])+'" '+(q.ids.includes(o[0])?'checked':'')+' style="width:auto"> '+E(o[1])+'</label>').join('')+'</div></div>').join('')};
  d.onchange=e=>{const t=e.target;if(t.dataset&&t.dataset.n!==undefined){const q=L0[+t.dataset.n];q.ids=t.checked?q.ids.concat([t.value]):q.ids.filter(i=>i!==t.value)}else if(t.dataset&&t.dataset.lv!==undefined)L0[+t.dataset.lv].lvl=t.value};
  d.onclick=e=>{const b=e.target.closest('[data-rm]');if(b){L0.splice(+b.dataset.rm,1);draw();return}if(e.target.id==='ap_add'){if(L0.length<5){L0.push({ids:[],lvl:''});draw()}}};
  draw();
}
function apAct(a,b){
  if(!isRA())return;
  const X=apX(),id=b.dataset.id;
  const sv=async(bak,m)=>{try{await apSave();note(m)}catch(e){S.apx=bak;note('Could not save: '+(e.code||e.message),1)}if(S.tab==='appr')vAppr()};
  const snap=()=>JSON.parse(JSON.stringify(X));
  if(a==='apsub'){AP.sub=b.dataset.s;vAppr();return}
  if(a==='apadd'){apForm();return}
  if(a==='apedit'){const r=(S.ap||[]).find(q=>q.id===id);if(r)apForm(r);return}
  if(a==='apdel'){cf('Delete this rule?').then(async y=>{if(!y)return;const bak=S.ap||[];S.ap=bak.filter(q=>q.id!==id);try{await apSave();note('Deleted')}catch(e){S.ap=bak;note('Could not delete: '+(e.code||e.message),1)}if(S.tab==='appr')vAppr()});return}
  if(a==='aprole'){const r=X.roles.find(q=>q.id===id);ovx('<b>'+(r?'✏ Edit':'➕ New')+' role</b><label>Role name</label><input id="ar_n" value="'+E(r?r.name:'')+'" placeholder="e.g. Manager"><label style="display:flex;gap:8px;align-items:flex-start;margin-top:10px"><input type="checkbox" id="ar_f" '+(r&&r.full?'checked':'')+' style="width:auto;margin-top:3px"><span><b>🔑 Full approval authority</b><br><span class="mu">People with this role can approve everything – vouchers, orders, claims, labour, specs, client reports, leave & requests – and see accounts, just like the admin. They cannot change users, approval routing or masters.</span></span></label>','Save',async d=>{const n=d.querySelector('#ar_n').value.trim(),fu=d.querySelector('#ar_f').checked;if(!n){note('Enter a name',1);return false}const bak=snap();if(r){r.name=n;r.full=fu}else X.roles.push({id:'ro'+Date.now().toString(36),name:n,full:fu});await sv(bak,'Role saved');return true});return}
  if(a==='aproledel'){cf('Delete this role? People with it will have no role.').then(async y=>{if(!y)return;const bak=snap();X.roles=X.roles.filter(q=>q.id!==id);Object.keys(X.mem).forEach(u=>{if(X.mem[u].role===id)X.mem[u].role=''});await sv(bak,'Role deleted')});return}
  if(a==='apmem'){const m=X.mem[id]||{},st=staff().filter(u=>u.id!==id);ovx('<b>👤 '+E(nameOf(id))+'</b><label>Role</label><select id="am_r"><option value="">— none —</option>'+X.roles.map(r=>'<option value="'+E(r.id)+'"'+(m.role===r.id?' selected':'')+'>'+E(r.name)+'</option>').join('')+'</select><label>Reports to (senior officer)</label><select id="am_b"><option value="">— none —</option>'+st.map(u=>'<option value="'+E(u.id)+'"'+(m.boss===u.id?' selected':'')+'>'+E(u.name)+'</option>').join('')+'</select><label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="am_f" '+(m.full?'checked':'')+' style="width:auto"> 🔑 Give this person full approval authority (personally)</label>','Save',async d=>{const bak=snap();X.mem[id]={role:d.querySelector('#am_r').value,boss:d.querySelector('#am_b').value,full:d.querySelector('#am_f').checked};await sv(bak,'Saved');return true});return}
  if(a==='aprolestd'){const bak=snap();['Senior Officer','Project Manager','Main Officer','General Manager','HR Manager','Accountant'].forEach(n=>{if(!X.roles.some(r=>r.name===n))X.roles.push({id:'ro'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),name:n})});sv(bak,'Roles added');return}
  if(a==='aptypestd'){const bak=snap();['Machinery hire','Advance request','Material purchase request','Site expense approval','Vehicle / fuel','Other approval'].forEach(n=>{if(!X.types.some(r=>r.name===n))X.types.push({id:'c_'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),name:n})});sv(bak,'Work types added');return}
  if(a==='aptype'){ovx('<b>➕ New work type</b><label>Name</label><input id="at_n" placeholder="e.g. Machinery hire">','Add',async d=>{const n=d.querySelector('#at_n').value.trim();if(!n){note('Enter a name',1);return false}const bak=snap();X.types.push({id:'c_'+Date.now().toString(36),name:n});await sv(bak,'Added');return true});return}
  if(a==='aptypedel'){cf('Delete this work type? Its rules stay but show no name.').then(async y=>{if(!y)return;const bak=snap();X.types=X.types.filter(q=>q.id!==id);await sv(bak,'Deleted')});return}
  if(a==='aptest'){
    const st=staff(),sn=siteNames(),T=apTypes();
    const d=ovx('<b>🔍 Who approves?</b><label>Request type</label><select id="at_m">'+Object.keys(T).filter(k=>k!=='*').map(k=>'<option value="'+k+'">'+E(T[k])+'</option>').join('')+'</select><label>Staff</label><select id="at_w">'+st.map(u=>'<option value="'+E(u.id)+'">'+E(u.name)+'</option>').join('')+'</select><label>Site / town</label><select id="at_s"><option value="">— none —</option><option>Office</option>'+sn.map(n=>'<option value="'+E(n)+'">'+E(siteLbl(n))+'</option>').join('')+'</select><label>Amount ₹</label><input id="at_x" inputmode="decimal" placeholder="0"><div id="at_r" class="card" style="margin-top:8px">—</div>','Close',async()=>true);
    const go=()=>{const u=d.querySelector('#at_w').value,r=aprRule(d.querySelector('#at_m').value,u,d.querySelector('#at_s').value,parseFloat(d.querySelector('#at_x').value)||0);d.querySelector('#at_r').innerHTML=r?'➡ <b>'+E(aprNames(r,u))+'</b>':'➡ <b>Admin</b> (no rule matches)'};
    d.querySelectorAll('select,input').forEach(i=>{i.oninput=go;i.onchange=go});go();
  }
}
/* ---------- work requests (custom types, routed by approval rules) ---------- */
const WQ={sub:''};
const wqTypes=()=>[{id:'gen',name:'General request'}].concat(apX().types);
const wqTN=id=>(wqTypes().find(t=>t.id===id)||{name:id}).name;
const wqCanAct=x=>aprCan(x.type,x.uid,x.site||'',num(x.amt),null,x.step||0);
const wqApprover=()=>S.role!=='viewer'&&(isA()||apMe());
function wqWait(x){const r=aprRule(x.type,x.uid,x.site||'',num(x.amt));if(!r)return'Admin';const L=aprSteps(r),n=Math.min(x.step||0,L.length-1);return aprStepNames(L[n],x.uid)+(L.length>1?' – level '+(n+1)+' of '+L.length:'')}
function wqCard(x,showWho){
  const st=lvSt[x.status]||lvSt.pending;
  return'<div class="card"><div class="row sp"><b>📨 '+E(x.title||x.typeName||'Request')+'</b><span class="b '+st[0]+'" style="flex:0;white-space:nowrap">'+st[1]+'</span></div>'+
  '<div class="mu">'+E(x.typeName||wqTN(x.type))+(showWho?' · '+E(x.name):'')+(x.site?' · 📍 '+E(sD(x.site)):'')+(num(x.amt)>0?' · <b>₹ '+R_(num(x.amt))+'</b>':'')+'</div>'+
  (x.note?'<div style="margin-top:3px">'+E(x.note)+'</div>':'')+
  (x.status==='pending'?'<div class="mu">⏳ Waiting for: <b>'+E(wqWait(x))+'</b></div>':'')+
  ((x.trail||[]).length?'<div class="mu">✔ '+x.trail.map(t=>E(t.n)).join(' → ')+' approved</div>':'')+
  '<div class="mu">Requested '+E(new Date(x.ts).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}))+(x.decName&&x.status!=='pending'?' · '+(x.status==='approved'?'approved':x.status==='rejected'?'rejected':'closed')+' by '+E(x.decName):'')+'</div>'+(x.decNote?'<div class="mu">💬 '+E(x.decNote)+'</div>':'')+
  '<div class="row" style="margin-top:6px">'+(x.status==='pending'&&x.uid!==S.me.id&&wqCanAct(x)?'<button class="p" data-act="wqapp" data-id="'+E(x.id)+'">✔ Approve</button><button class="d" data-act="wqrej" data-id="'+E(x.id)+'">✖ Reject</button>':'')+(x.uid===S.me.id&&x.status==='pending'?'<button data-act="wqcan" data-id="'+E(x.id)+'">Cancel request</button>':'')+(isA()?'<button class="d" data-act="wqdel" data-id="'+E(x.id)+'" style="flex:0">🗑</button>':'')+'</div></div>';
}
function vWreq(){
  const A=wqApprover(),all=(S.wq||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),mine=all.filter(x=>x.uid===S.me.id),pend=all.filter(x=>x.status==='pending'&&x.uid!==S.me.id&&wqCanAct(x));
  const sub=WQ.sub||(A&&pend.length?'pend':'mine'),subs=[['mine','🙋 My requests']].concat(A?[['pend','⏳ To approve'+(pend.length?' ('+pend.length+')':'')]]:[]).concat(isA()?[['all','📋 All requests']]:[]);
  let body='';
  if(sub==='mine')body='<div class="card"><b>📨 Work requests</b><div class="mu" style="margin-top:4px">Need approval for something – machinery hire, advance, purchase, site expense? Raise it here. It goes to the right person automatically and you see where it is waiting.</div><button class="p" data-act="wqadd" style="margin-top:8px">➕ New request</button></div>'+(mine.length?mine.map(x=>wqCard(x,false)).join(''):'<div class="card mu">You have not raised any request yet.</div>');
  else if(sub==='pend')body=pend.length?pend.map(x=>wqCard(x,true)).join(''):'<div class="card mu">Nothing waiting for your approval. 🎉</div>';
  else body=all.length?all.map(x=>wqCard(x,true)).join(''):'<div class="card mu">No requests yet.</div>';
  $('#view').innerHTML='<div class="row" style="margin-top:9px;flex-wrap:wrap">'+subs.map(x=>'<button data-act="wqsub" data-s="'+x[0]+'" class="'+(sub===x[0]?'p':'')+'">'+x[1]+'</button>').join('')+'</div>'+body;
}
function wqForm(){
  const T=wqTypes();
  const d=ovx('<b>➕ New work request</b><label>What is it for?</label><select id="wq_t">'+T.map(t=>'<option value="'+E(t.id)+'">'+E(t.name)+'</option>').join('')+'</select><label>Title</label><input id="wq_h" placeholder="e.g. JCB for 2 days – Dinesh site"><label>Site / town</label><select id="wq_s"><option value="">— not site-specific —</option><option>Office</option>'+siteNames().map(n=>'<option value="'+E(n)+'">'+E(siteLbl(n))+'</option>').join('')+'</select><label>Amount ₹ (if any)</label><input id="wq_a" inputmode="decimal" placeholder="optional"><label>Details</label><textarea id="wq_n" rows="3" placeholder="Why is it needed?"></textarea><div id="wq_r" class="card" style="margin-top:8px"></div>','📨 Send for approval',async d=>{
    const g=k=>d.querySelector('#wq_'+k).value.trim(),t=g('t'),h=g('h');
    if(h.length<3){note('Please write a title',1);return false}
    const id='wq'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),auto=isA();
    try{await S.db.collection('wreq').doc(id).set(Object.assign({id,uid:S.me.id,name:chMe(),type:t,typeName:wqTN(t),title:h,site:g('s'),amt:num(g('a')),note:g('n'),status:auto?'approved':'pending',step:0,ts:Date.now()},auto?{decName:chMe(),decTs:Date.now(),decNote:'Self (admin)'}:{}));note(auto?'Saved (admin)':'Sent for approval')}
    catch(e){note('Could not send: '+(e.code||e.message),1);return false}
    WQ.sub='mine';setTimeout(()=>{if(S.tab==='wreq')vWreq()},150);return true
  });
  const go=()=>{const r=aprRule(d.querySelector('#wq_t').value,S.me.id,d.querySelector('#wq_s').value,num(d.querySelector('#wq_a').value));d.querySelector('#wq_r').innerHTML='➡ Will go to: <b>'+E(r?aprNames(r,S.me.id):'Admin (no rule set for this)')+'</b>'};
  d.querySelectorAll('select,input').forEach(i=>{i.oninput=go;i.onchange=go});go();
}
async function wqAct(a,b){
  if(a==='wqsub'){WQ.sub=b.dataset.s;vWreq();return}
  if(S.role==='viewer')return;
  if(a==='wqadd'){wqForm();return}
  const x=(S.wq||[]).find(q=>q.id===b.dataset.id);if(!x)return;
  const up=async(o,m)=>{try{await S.db.collection('wreq').doc(x.id).update(o);note(m);setTimeout(()=>{if(S.tab==='wreq')vWreq()},150)}catch(e){note('Could not update: '+(e.code||e.message),1)}};
  if(a==='wqapp'){if(x.status!=='pending'||!wqCanAct(x))return;
    const r=aprRule(x.type,x.uid,x.site||'',num(x.amt)),n=r?aprSteps(r).length:1,st=x.step||0;
    if(!isA()&&st<n-1){await up({step:st+1,trail:(x.trail||[]).concat([{n:chMe(),t:Date.now(),l:st+1}])},'Approved – sent to next level');return}
    await up({status:'approved',decBy:S.me.id,decName:chMe(),decTs:Date.now()},'Approved');return}
  if(a==='wqrej'){if(x.status!=='pending'||!wqCanAct(x))return;ovx('<b>Reject request</b><div class="mu">'+E(x.title||'')+' · '+E(x.name)+'</div><label>Reason</label><input id="wqr_n" placeholder="Reason for rejecting">','Reject',async d=>{const n=d.querySelector('#wqr_n').value.trim();if(!n){note('Write the reason',1);return false}await up({status:'rejected',decBy:S.me.id,decName:chMe(),decTs:Date.now(),decNote:n},'Rejected');return true});return}
  if(a==='wqcan'){if(x.uid!==S.me.id||x.status!=='pending')return;if(!(await cf('Cancel this request?')))return;await up({status:'cancelled',decTs:Date.now(),decName:chMe()},'Cancelled');return}
  if(a==='wqdel'){if(!isA())return;if(!(await cf('Delete this request permanently?')))return;try{await S.db.collection('wreq').doc(x.id).delete();note('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}}
}

/* ---------- approval inbox (routes vouchers, POs, claims, labour, specs, client reports) ---------- */
const IB={sub:''};
const IBI={voucher:'🧾',po:'🛒',claim:'💸',lab:'👷',ctr:'🏗',spec:'📐',dwr:'📣'};
function ibDetail(r,title,site,amt,extra){
  const skip=/^(id|by|byId|byName|ts|step|trail|status|decidedBy|decidedTs|rev|sub|key|patch|works|photos|ph|img|sig|data|si|kind|work|site)$/i,LB={no:'Contract / ref no',type:'Type',amt:'Amount (₹)',note:'Note',date:'Date',mode:'Mode',ref:'Reference'},
    kv=Object.keys(r).filter(k=>!skip.test(k)&&r[k]!==''&&r[k]!=null&&typeof r[k]!=='object').map(k=>'<tr><td class="mu">'+E(LB[k]||CLNM[k]||k)+'</td><td>'+E(String(r[k]))+'</td></tr>').join('');
  showHtml('<b>'+E(title)+'</b><div class="mu" style="margin-top:4px">📤 '+E(pName(r.byId||r.by,r.byName))+' · '+E(sbTime(r.ts||r.sub))+(site?' · 📍 '+E(site):'')+(amt>0?' · <b>₹ '+R_(amt)+'</b>':'')+'</div>'+(kv?'<div class="sc" style="margin-top:6px"><table>'+kv+'</table></div>':'')+(extra||''));
}
const ibSpecRows=r=>'<div class="mu" style="margin-top:8px"><b>'+(r.patch||[]).length+' change(s) to the specification</b></div><div class="sc"><table>'+(r.patch||[]).map(p=>'<tr><td class="mu">'+E((p.c||'')+(p.i?' › '+p.i:''))+'</td><td>'+(p.clear?'<b>Remove this item</b>':E([p.s,p.b,p.d].filter(Boolean).join(' · ')||'—'))+'</td></tr>').join('')+'</table></div>';
function ibAll(){
  const L=[],P=r=>r.status==='pending',add=o=>{o.rule=aprRule(o.mod,o.uid,o.site||'',o.amt||0);o.step=o.step||0;L.push(o)};
  (S.reqs||[]).filter(P).forEach(r=>{const d=r.data||{};let amt=0;try{amt=d.items?calc(d).total:0}catch(e){}add({mod:'voucher',id:r.id,coll:'requests',uid:r.byId,name:pName(r.byId,r.byName),site:d.site||'',amt,title:(r.type==='add'?'New voucher':r.type==='edit'?'Edit voucher '+(r.no||''):'Delete voucher '+(r.no||''))+(d.vendor?' · '+d.vendor:''),step:r.step,trail:r.trail,ts:r.ts,view:()=>reqAct('rqv',r),ok:()=>reqAct('rqa',r),no:()=>reqAct('rqr',r)})});
  (S.preqs||[]).filter(P).forEach(r=>{const d=r.data||{};let amt=0;try{amt=poSum(d.items||[])}catch(e){}add({mod:'po',id:r.id,coll:'poreq',uid:r.byId,name:pName(r.byId,r.byName),site:d.site||'',amt,title:(r.kind==='recv'?'Goods received '+(r.no||''):'Purchase order'+(d.vendor?' · '+d.vendor:'')),step:r.step,trail:r.trail,ts:r.ts,view:()=>preqAct('pqv',r),ok:()=>preqAct('pqa',r),no:()=>preqAct('pqr',r)})});
  (S.clreqs||[]).filter(P).forEach(r=>{const d=r.data||{};add({mod:'claim',id:r.id,coll:'clreq',uid:r.byId,name:pName(r.byId,r.byName),site:d.site||'',amt:num(d.amt||d.total),title:'Claim · '+(d.kind||'expense')+(d.note?' · '+d.note:''),step:r.step,trail:r.trail,ts:r.ts,view:()=>sbOpen('claim|'+r.id),ok:()=>clAct('cla',r.id),no:()=>clAct('clr',r.id)})});
  (S.lreq||[]).filter(P).forEach(r=>{const d=r.data||{};add({mod:'lab',id:r.id,coll:'labreq',uid:r.byId,name:pName(r.byId,r.byName),site:d.site||'',amt:0,title:'Labour sheet · '+(d.date?dFmt(d.date):''),step:r.step,trail:r.trail,ts:r.ts,view:()=>sbOpen('lab|'+r.id),ok:()=>lbAct('lbapp',r.id),no:()=>lbAct('lbrej',r.id)})});
  (S.ctreq||[]).filter(P).forEach(r=>{const c=(S.ct||[]).find(x=>x.no===r.no),stn=c&&c.stages&&c.stages[r.si]?c.stages[r.si].n:'';
    if(r.kind==='pay')add({mod:'ctr',id:r.id,coll:'ctreq',uid:r.byId,name:pName(r.byId,r.byName),site:c?c.site:'',amt:num(r.amt),title:'Contractor payment · '+(c?c.name:r.no)+(stn?' · '+stn:'')+' · '+({advance:'Advance',balance:'Balance'}[r.type]||'Payment'),step:r.step,trail:r.trail,ts:r.ts,view:()=>ibDetail(r,'Contractor payment · '+(c?c.name:r.no)+(stn?' · '+stn:''),c?c.site:'',num(r.amt)),ok:()=>ctPayOk(r),no:()=>ctReqAct('ctrr',r.id)});
    else add({mod:'ctr',id:r.id,coll:'ctreq',uid:r.byId,name:pName(r.byId,r.byName),site:c?c.site:'',amt:0,title:'Contractor stage done · '+(c?c.name:r.no)+(stn?' · '+stn:''),step:r.step,trail:r.trail,ts:r.ts,view:()=>ibDetail(r,'Contractor stage done · '+(c?c.name:r.no)+(stn?' · '+stn:''),c?c.site:'',0),ok:()=>ctReqAct('ctrv',r.id),no:()=>ctReqAct('ctrr',r.id)})});
  (S.sreq||[]).filter(P).forEach(r=>add({mod:'spec',id:r.id,coll:'specreq',uid:r.byId,name:pName(r.byId,r.byName),site:r.site||'',amt:0,title:'Specification update · '+(r.site||''),step:r.step,trail:r.trail,ts:r.ts,view:()=>ibDetail(r,'Specification update · '+(r.site||''),r.site||'',0,ibSpecRows(r)),ok:()=>spReqAct('spra',r.id),no:()=>spReqAct('sprr',r.id)}));
  try{dwPend().forEach(r=>add({mod:'dwr',id:r.id,coll:'',uid:r.by,name:pName(r.by,r.byName),site:r.site||'',amt:0,title:'Client report · '+dFmt(r.date),ts:r.sub||r.ts,view:()=>{ibDetail(r,'Client report · '+dFmt(r.date),r.site||'',0,dwViewExtra(r));ibPhFill()},ok:()=>dwApprove(r),no:()=>dwReject(r)}))}catch(e){}
  return L.sort((a,b)=>(a.ts||0)-(b.ts||0));
}
function ibCan(o){
  if(S.role==='viewer')return false;if(isA())return true;if(o.mod==='claim')return pm('clappr')&&o.uid!==S.me.id;if(o.uid===S.me.id||!o.rule)return false;
  if(o.coll)return aprIds(o.rule,o.step,o.uid).includes(S.me.id);
  return aprSteps(o.rule).some((_,n)=>aprIds(o.rule,n,o.uid).includes(S.me.id));
}
function ibWait(o){if(!o.rule)return'Admin / full-approval staff';const L=aprSteps(o.rule),n=Math.min(o.step,L.length-1);return aprStepNames(L[n],o.uid)+(L.length>1&&o.coll?' – level '+(n+1)+' of '+L.length:'')}
function ibCard(o,mine){
  const last=!o.rule||!o.coll||o.step>=aprSteps(o.rule).length-1||isA(),k=E(o.mod+':'+o.id);
  return'<div class="card"><div class="row sp"><b>'+IBI[o.mod]+' '+E(o.title)+'</b><span class="b Partial" style="flex:0;white-space:nowrap">⏳ Pending</span></div><div class="mu">'+(mine?'':E(o.name||'')+' · ')+(o.site?'📍 '+E(sD(o.site))+' · ':'')+(o.amt>0?'<b>₹ '+R_(o.amt)+'</b>':'')+(dT(o.ts)?' · 🕒 '+dT(o.ts):'')+'</div><div class="mu">⏳ Waiting for: <b>'+E(ibWait(o))+'</b></div>'+((o.trail||[]).length?'<div class="mu">✔ '+o.trail.map(t=>E(t.n)).join(' → ')+' approved</div>':'')+
  ibThread(o,mine)+(mine?'':'<div class="row" style="margin-top:6px;flex-wrap:wrap">'+(o.view?'<button data-act="ibview" data-k="'+k+'" style="flex:0;white-space:nowrap">👁 View</button>':'')+'<button data-act="ibask" data-k="'+k+'" style="flex:0;white-space:nowrap">💬 Ask</button><button class="p" data-act="ibapp" data-k="'+k+'">'+(last?'✔ Approve':'✔ Approve → next level')+'</button><button class="d" data-act="ibrej" data-k="'+k+'">✖ Reject / Send back</button></div>')+'</div>';
}
function vInbox(){
  const all=ibAll(),to=all.filter(ibCan).filter(o=>o.uid!==S.me.id||isA()),mine=all.filter(o=>o.uid===S.me.id);
  const lv=(S.lv||[]).filter(x=>x.status==='pending'&&x.uid!==S.me.id&&lvCanAct(x)).length,wq=(S.wq||[]).filter(x=>x.status==='pending'&&x.uid!==S.me.id&&wqCanAct(x)).length;
  const sub=IB.sub||(to.length||lv||wq?'to':'mine');
  let body='';
  if(sub==='to'){
    body=(lv?'<div class="card"><div class="row sp"><span>🌴 Leave / permission / OT</span><button data-act="tab" data-t="leave" style="flex:0;white-space:nowrap"><b>'+lv+'</b> · Open</button></div></div>':'')+(wq?'<div class="card"><div class="row sp"><span>📨 Work requests</span><button data-act="tab" data-t="wreq" style="flex:0;white-space:nowrap"><b>'+wq+'</b> · Open</button></div></div>':'')+(to.length?to.map(o=>ibCard(o,false)).join(''):(lv||wq?'':'<div class="card mu">Nothing waiting for your approval. 🎉</div>'));
  }else body=mine.length?mine.map(o=>ibCard(o,true)).join(''):'<div class="card mu">You have nothing pending. Your leave and work requests are shown in their own screens.</div>';
  $('#view').innerHTML='<div class="row" style="margin-top:9px;flex-wrap:wrap">'+[['to','⏳ To approve'+(to.length+lv+wq?' ('+(to.length+lv+wq)+')':'')],['mine','🙋 My pending']].map(x=>'<button data-act="ibsub" data-s="'+x[0]+'" class="'+(sub===x[0]?'p':'')+'">'+x[1]+'</button>').join('')+'</div><div class="mu" style="margin:6px 2px">Vouchers, orders, claims, labour sheets, specification updates and client reports go to the person set in <b>Approval routing</b>.</div>'+body;
}
async function ibAct(a,b){
  if(a==='ibsub'){IB.sub=b.dataset.s;vInbox();return}
  const o=ibAll().find(x=>x.mod+':'+x.id===b.dataset.k);if(!o)return;
  if(a==='ibview'){o.view&&o.view();return}
  if(!ibCan(o))return;
  const adm=isA();S.tmpA=true;
  try{
    if(a==='ibapp'){
      const n=o.rule?aprSteps(o.rule).length:1;
      if(!adm&&o.coll&&o.step<n-1){await S.db.collection(o.coll).doc(o.id).update({step:o.step+1,trail:(o.trail||[]).concat([{n:chMe(),t:Date.now(),l:o.step+1}])});note('Approved – sent to next level')}
      else await o.ok();
    }else if(a==='ibrej')await o.no();
  }catch(e){note('Could not complete: '+(e.code||e.message),1)}
  finally{S.tmpA=false}
  setTimeout(()=>{if(S.tab==='inbox'&&!document.querySelector('.ov'))vInbox()},500);
}

const LV={sub:'',q:''};
const lvDays=x=>lvT(x.type)?0:Math.round((dUTC(x.to||x.from)-dUTC(x.from))/864e5)+1;
const lvHrs=x=>{if(!lvT(x.type)||!x.tf||!x.tt)return 0;const[a,b]=x.tf.split(':').map(Number),[c,d]=x.tt.split(':').map(Number);return Math.max(0,((c*60+d)-(a*60+b))/60)};
const lvWhen=x=>lvT(x.type)?dFmt(x.from)+' · '+x.tf+'–'+x.tt:(x.to&&x.to!==x.from?dFmt(x.from)+' → '+dFmt(x.to)+' ('+lvDays(x)+' days)':dFmt(x.from)+(x.type==='off'?'':' (1 day)'));
const lvSt={pending:['Partial','⏳ Pending'],approved:['Paid','✅ Approved'],rejected:['Unpaid','↩ Rejected'],cancelled:['Partial','✖ Cancelled']};
function lvCard(x,A){
  const st=lvSt[x.status]||lvSt.pending;
  return'<div class="card"><div class="row sp"><b>'+LVI[x.type]+' '+E(LVN[x.type]||'')+(A?' · '+E(x.name):'')+(x.site?' · 📍 '+E(sD(x.site)):'')+'</b><span class="b '+st[0]+'" style="flex:0;white-space:nowrap">'+st[1]+'</span></div><div>'+E(lvWhen(x))+'</div><div class="mu">📝 '+E(x.reason||'')+'</div>'+(x.status==='pending'?'<div class="mu">⏳ Waiting for: <b>'+E(lvWait(x))+'</b></div>':'')+'<div class="mu">Requested '+E(new Date(x.ts).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}))+(x.decName&&x.status!=='pending'?' · '+(x.status==='approved'?'approved':x.status==='rejected'?'rejected':'closed')+' by '+E(x.decName):'')+'</div>'+(x.decNote?'<div class="mu">💬 '+E(x.decNote)+'</div>':'')+((x.type==='hw'||x.type==='ot')&&x.status==='approved'?'<div class="mu">🔁 Alternate-off credit: <b>'+lvCr(x)+' day(s)</b></div>':'')+
  '<div class="row" style="margin-top:6px">'+(x.status==='pending'&&x.uid!==S.me.id&&lvCanAct(x)?'<button class="p" data-act="lvapp" data-id="'+E(x.id)+'">✔ Approve</button><button class="d" data-act="lvrej" data-id="'+E(x.id)+'">✖ Reject</button>':'')+(x.uid===S.me.id&&x.status==='pending'?'<button data-act="lvcan" data-id="'+E(x.id)+'">Cancel request</button>':'')+(A&&x.status==='pending'&&x.uid===S.me.id&&isA()?'<button class="p" data-act="lvapp" data-id="'+E(x.id)+'">✔ Approve (self)</button>':'')+(isA()?'<button class="d" data-act="lvdel" data-id="'+E(x.id)+'" style="flex:0">🗑</button>':'')+'</div></div>';
}
function vLeave(){
  const A=lvApprover(),all=(S.lv||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),mine=all.filter(x=>x.uid===S.me.id),pend=all.filter(x=>x.status==='pending'&&x.uid!==S.me.id&&lvCanAct(x));
  const sub=LV.sub||(A&&pend.length?'pend':'mine'),subs=[['mine','🙋 My requests']].concat(A?[['pend','⏳ To approve'+(pend.length?' ('+pend.length+')':'')],['all','📋 All & summary']]:[]);
  let body='';
  if(sub==='mine'){
    body='<div class="card"><b>🌴 Leave · Permission · Week off · Overtime</b><div class="mu" style="margin-top:4px">Raise a request with the reason – leave, permission, week off, <b>overtime</b> or <b>work on a holiday / off day</b>. There is no extra pay for overtime / off-day work – it earns an <b>alternate off</b> which you can take later (🔁). Your manager approves or rejects it – you will see the decision here and in 🔔.</div><button class="p" data-act="lvadd" style="width:100%;margin-top:8px">➕ New request</button></div>'+(()=>{const b=lvBal(S.me.id);return b.e||b.t||b.rs?'<div class="card" style="border-left:4px solid var(--ac)"><b>🔁 My alternate-off balance</b><div class="rr"><span>Earned (overtime / holiday work)</span><span>'+b.e+' day(s)</span></div><div class="rr"><span>Taken</span><span>'+b.t+' day(s)</span></div><div class="rr"><span><b>Available</b></span><b style="color:'+(b.bal<0?'var(--rd)':'var(--gr)')+'">'+b.bal+' day(s)</b></div>'+(b.rs?'<div class="mu">Requested, waiting: '+b.rs+' day(s)</div>':'')+'</div>':''})()+(mine.length?mine.map(x=>lvCard(x,false)).join(''):'<div class="card mu">No requests yet.</div>');
  }else if(sub==='pend'){
    body=(pend.length?pend.map(x=>lvCard(x,true)).join(''):'<div class="card mu">Nothing waiting for approval. 🎉</div>');
  }else{
    const T=today(),yr=T.slice(0,4),ap=all.filter(x=>x.status==='approved'),off=ap.filter(x=>(x.type==='leave'||x.type==='off'||x.type==='co')&&x.from<=T&&(x.to||x.from)>=T),by={};
    ap.filter(x=>x.from.slice(0,4)===yr).forEach(x=>{const o=by[x.name]=by[x.name]||{l:0,w:0,h:0,o:0,k:0,e:0,t:0};if(x.type==='hw'||x.type==='ot')o.e+=lvCr(x);if(x.type==='co')o.t+=lvDays(x);if(x.type==='leave')o.l+=lvDays(x);else if(x.type==='off')o.w+=lvDays(x);else if(x.type==='ot')o.o+=lvHrs(x);else if(x.type==='hw')o.k+=lvDays(x);else o.h+=lvHrs(x)});
    body='<div class="card"><b>🏖 Away today</b><div class="mu" style="margin-top:4px">'+(off.length?off.map(x=>E(x.name)+' ('+LVN[x.type]+')').join(', '):'Nobody on approved leave today.')+'</div></div>'+
    '<div class="card"><b>📊 Summary '+yr+' (approved)</b><div class="sc"><table><tr><th>Person</th><th class="r">Leave days</th><th class="r">Week off</th><th class="r">Permission hrs</th><th class="r">Overtime hrs</th><th class="r">Holiday work days</th><th class="r">Alt-off earned</th><th class="r">Alt-off taken</th><th class="r">Alt-off left</th></tr>'+Object.keys(by).sort().map(k=>'<tr><td>'+E(k)+'</td><td class="r">'+by[k].l+'</td><td class="r">'+by[k].w+'</td><td class="r">'+by[k].h.toFixed(1)+'</td><td class="r">'+by[k].o.toFixed(1)+'</td><td class="r">'+by[k].k+'</td><td class="r">'+by[k].e+'</td><td class="r">'+by[k].t+'</td><td class="r"><b>'+(by[k].e-by[k].t)+'</b></td></tr>').join('')+(Object.keys(by).length?'':'<tr><td colspan="9" class="mu">No approved requests this year.</td></tr>')+'</table></div></div>'+all.slice(0,60).map(x=>lvCard(x,true)).join('');
  }
  $('#view').innerHTML='<div class="row" style="margin-top:9px;flex-wrap:wrap">'+subs.map(x=>'<button data-act="lvsub" data-s="'+x[0]+'" class="'+(sub===x[0]?'p':'')+'">'+x[1]+'</button>').join('')+'</div>'+body;
}
function lvForm(){
  const d=ovx('<b>➕ New request</b><label>What do you need?</label><select id="lv_t">'+Object.keys(LVN).map(k=>'<option value="'+k+'">'+LVI[k]+' '+LVN[k]+'</option>').join('')+'</select><div class="mu" id="lv_hint" style="margin:4px 0 6px"></div>'+
  '<div class="g2"><div><label id="lv_fl">From date</label><input id="lv_f" type="date" value="'+today()+'"></div><div id="lv_tw"><label>To date</label><input id="lv_to" type="date" value="'+today()+'"></div></div>'+
  '<div id="lv_qk" hidden class="row" style="margin-top:6px"><button type="button" data-q="m">🌅 Morning</button><button type="button" data-q="a">🌇 Afternoon</button></div><div class="g2" id="lv_pw" hidden><div><label>From time</label><input id="lv_tf" type="time" value="10:00"></div><div><label>To time</label><input id="lv_tt" type="time" value="12:00"></div></div>'+
  '<label>Office / Site (decides who approves)</label><select id="lv_site"><option>Office</option><option value="">— not specific —</option>'+siteNames().map(n=>'<option value="'+E(n)+'">'+E(siteLbl(n))+'</option>').join('')+'</select>'+
  '<label>Reason (required)</label><textarea id="lv_r" rows="3" placeholder="e.g. family function, hospital, personal work"></textarea>','📨 Send for approval',async d=>{
    const g=k=>d.querySelector('#lv_'+k).value.trim(),t=g('t'),f=g('f'),to=lvT(t)?f:g('to'),r=g('r');
    if(!f){note('Choose the date',1);return false}
    if(!lvT(t)&&to<f){note('To date is before From date',1);return false}
    if(lvT(t)&&(!g('tf')||!g('tt')||g('tt')<=g('tf'))){note('Check the permission times',1);return false}
    if(r.length<3){note('Please give the reason',1);return false}
    if((S.lv||[]).some(x=>x.uid===S.me.id&&['pending','approved'].includes(x.status)&&(x.type==='leave'||x.type==='off'||x.type==='co')&&(t==='leave'||t==='off'||t==='co')&&x.from<=to&&(x.to||x.from)>=f)&&!(await cf('You already have a leave / off request on these dates. Send anyway?')))return false;
    if(t==='co'){const b=lvBal(S.me.id),n=Math.round((dUTC(to)-dUTC(f))/864e5)+1;if(n>b.bal-b.rs&&!(await cf('You have only '+Math.max(0,b.bal-b.rs)+' alternate-off day(s) available, but you are asking for '+n+'. Send anyway?')))return false}
    const id='lv'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),auto=isA();
    try{await S.db.collection('leave').doc(id).set(Object.assign({id,uid:S.me.id,name:chMe(),type:t,from:f,to,reason:r,site:g('site'),status:auto?'approved':'pending',ts:Date.now()},lvT(t)?{tf:g('tf'),tt:g('tt')}:{},auto?{decName:chMe(),decTs:Date.now(),decNote:'Self (admin)'}:{}));note(auto?'Saved':'Request sent to your manager');setTimeout(()=>{if(S.tab==='leave')vLeave()},150);return true}
    catch(e){note('Could not send: '+(e.code||e.message),1);return false}
  });
  const tg=()=>{const tv=d.querySelector('#lv_t').value,p=lvT(tv);d.querySelector('#lv_pw').hidden=!p;d.querySelector('#lv_tw').hidden=p||tv==='hw'&&false;d.querySelector('#lv_tw').hidden=p;d.querySelector('#lv_fl').textContent=p?'Date':'From date';d.querySelector('#lv_r').placeholder=tv==='co'?'e.g. alternate off for Sunday work on 10 Nov':tv==='ot'?'e.g. slab concreting continued after 6 pm':tv==='hw'?'e.g. worked on Sunday for the pour / site inspection':'e.g. family function, hospital, personal work'};
  const HT={leave:'Full-day leave you want to take. Choose From and To dates.',perm:'Short permission for a few hours – e.g. come late in the morning, or leave early in the afternoon. Pick the date and time.',off:'Your weekly off day, or taking a different day as week off.',ot:'You stayed and worked extra hours today. Enter the date and the extra hours. No pay – earns alternate off.',hw:'You worked on a Sunday / holiday / off day. Choose the date(s). No pay – earns alternate off.',co:'Use the alternate-off days you earned from overtime / holiday work.'};
  const hh=()=>{const tv=d.querySelector('#lv_t').value;d.querySelector('#lv_hint').textContent=HT[tv]||'';d.querySelector('#lv_qk').hidden=tv!=='perm';if(tv==='ot'){d.querySelector('#lv_tf').value='18:00';d.querySelector('#lv_tt').value='20:00'}};
  d.querySelectorAll('#lv_qk button').forEach(bt=>bt.onclick=()=>{const m=bt.dataset.q==='m';d.querySelector('#lv_tf').value=m?'09:30':'14:00';d.querySelector('#lv_tt').value=m?'11:30':'17:30'});
  d.querySelector('#lv_t').onchange=()=>{tg();hh()};tg();hh();
}
async function lvAct(a,b){
  if(a==='lvsub'){LV.sub=b.dataset.s;vLeave();return}
  if(S.role==='viewer')return;
  if(a==='lvadd'){lvForm();return}
  const x=(S.lv||[]).find(q=>q.id===b.dataset.id);if(!x)return;
  const up=async(o,m)=>{try{await S.db.collection('leave').doc(x.id).update(o);note(m);setTimeout(()=>{if(S.tab==='leave')vLeave()},150)}catch(e){note('Could not update: '+(e.code||e.message),1)}};
  if(a==='lvapp'&&x.status==='pending'&&!isA()&&lvCanAct(x)){const r=aprRule('leave',x.uid,x.site||'',0),n=r?aprSteps(r).length:1,st=x.step||0;if(st<n-1){await up({step:st+1,trail:(x.trail||[]).concat([{n:chMe(),t:Date.now(),l:st+1}])},'Approved – sent to next level');return}}
  if(a==='lvapp'&&(x.type==='hw'||x.type==='ot')&&(lvCanAct(x)||isA())&&x.status==='pending'){
    ovx('<b>✔ Approve '+E(LVN[x.type])+'</b><div class="mu">'+E(x.name)+' · '+E(lvWhen(x))+'</div><label>Alternate-off credit (days)</label><input id="lva_c" inputmode="decimal" value="'+lvCr(x)+'"><div class="mu">Days of alternate off this earns (e.g. 1 for a full holiday, 0.5 for half). Enter 0 for no credit. No extra pay.</div>','Approve',async d=>{const c=parseFloat(d.querySelector('#lva_c').value);if(isNaN(c)||c<0){note('Enter days (0 or more)',1);return false}await up({status:'approved',credit:c,decBy:S.me.id,decName:chMe(),decTs:Date.now()},'Approved – '+c+' day(s) credit');return true});return}
  if(a==='lvapp'){if(!(lvCanAct(x)||isA())||x.status!=='pending')return;await up({status:'approved',decBy:S.me.id,decName:chMe(),decTs:Date.now()},'Approved');return}
  if(a==='lvrej'){if(!(lvCanAct(x)||isA())||x.status!=='pending')return;ovx('<b>Reject request</b><div class="mu">'+E(x.name)+' · '+E(lvWhen(x))+'</div><label>Reason for rejecting</label><input id="lvr_n" placeholder="e.g. site pour on that day">','Reject',async d=>{const n=d.querySelector('#lvr_n').value.trim();if(!n){note('Write the reason',1);return false}await up({status:'rejected',decBy:S.me.id,decName:chMe(),decTs:Date.now(),decNote:n},'Rejected');return true});return}
  if(a==='lvcan'){if(x.uid!==S.me.id||x.status!=='pending')return;if(!(await cf('Cancel this request?')))return;await up({status:'cancelled',decTs:Date.now(),decName:chMe()},'Cancelled');return}
  if(a==='lvdel'){if(!isA())return;if(!(await cf('Delete this request permanently?')))return;try{await S.db.collection('leave').doc(x.id).delete();note('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}}
}

/* ---------- cheque book ---------- */
const CQS={issued:['⏳','Issued – pending','Partial'],passed:['✅','Passed','Paid'],returned:['↩','Returned','Unpaid'],cash:['💵','Paid in cash','Paid'],cancelled:['✖','Cancelled','Partial']};
const chqL=()=>(S.chq||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''));
const chqDays=d=>Math.round((new Date(d+'T00:00:00')-new Date(today()+'T00:00:00'))/864e5);
function chqDue(){return chqL().filter(c=>(c.st||'issued')==='issued'&&c.date).map(c=>({...c,dd:chqDays(c.date),od:chqDays(c.date)<0})).filter(c=>c.od||c.dd<=num(c.rem))}
const chqVO=v=>S.V.filter(x=>low(x.vendor)===low(v)&&calc(x).bal>0.004).map(x=>'<option value="'+E(x.no)+'">'+E(x.no)+' · '+E(dFmt(x.date))+' · bal ₹ '+R(calc(x).bal)+'</option>').join('');
function chqTab(){
  const A=chqL(),f=S.ac.cf||'all',cv=S.ac.cv||'',T=a=>A.filter(c=>(c.st||'issued')===a),sum=l=>l.reduce((x,c)=>x+num(c.amt),0);
  let L=f==='all'?A:f==='due'?chqDue():T(f);const du=chqDue();if(cv)L=L.filter(c=>low(c.vendor)===low(cv));
  const bv={};A.forEach(c=>{const k=c.vendor||'-',o=bv[k]=bv[k]||{p:0,pa:0,r:0,ra:0,s:0,sa:0},st=c.st||'issued';if(st==='issued'){o.p++;o.pa+=num(c.amt)}else if(st==='returned'){o.r++;o.ra+=num(c.amt)}else if(st==='passed'||st==='cash'){o.s++;o.sa+=num(c.amt)}});
  const vk=Object.keys(bv).sort((a,b)=>bv[b].pa-bv[a].pa);
  return'<div class="card"><b>🧾 Cheque book</b><div class="mu" style="margin-top:4px">Note every cheque you issue – bank, cheque no, date, vendor, amount. Set a reminder (1 or 2 days before). When the cheque clears, bounces or you pay cash instead, update the status.</div><button class="p" data-act="chqadd" style="width:100%;margin-top:8px">➕ Issue new cheque</button></div>'+
  '<div class="kp"><div class="k warn"><span>Pending ('+T('issued').length+')</span><b>₹ '+R(sum(T('issued')))+'</b></div><div class="k kg"><span>Passed ('+T('passed').length+')</span><b>₹ '+R(sum(T('passed')))+'</b></div><div class="k"><span>Returned ('+T('returned').length+')</span><b>₹ '+R(sum(T('returned')))+'</b></div></div>'+
  (du.length?'<div class="card" style="border-left:4px solid var(--rd)"><b>🔔 Needs attention ('+du.length+')</b>'+du.map(c=>'<div class="rr"><span>'+E(c.vendor)+' · '+E(c.bank)+' '+E(c.no)+'</span><b style="color:var(--rd)">'+(c.od?'date passed '+(-c.dd)+'d ago':c.dd===0?'TODAY':'in '+c.dd+' day(s)')+' · ₹ '+R(c.amt)+'</b></div>').join('')+'</div>':'')+
  (vk.length?'<div class="card"><b>🏪 Vendor-wise</b> <span class="mu">(tap a vendor to filter)</span><div class="sc"><table><tr><th>Vendor</th><th class="r">Pending</th><th class="r">Cleared</th><th class="r">Returned</th></tr>'+vk.map(k=>'<tr><td><a href="#" data-act="chqv" data-v="'+E(k)+'"'+(low(cv)===low(k)?' style="font-weight:bold"':'')+'>'+E(k)+'</a></td><td class="r">'+bv[k].p+' · '+R(bv[k].pa)+'</td><td class="r">'+bv[k].s+' · '+R(bv[k].sa)+'</td><td class="r"'+(bv[k].r?' style="color:var(--rd)"':'')+'>'+bv[k].r+' · '+R(bv[k].ra)+'</td></tr>').join('')+'</table></div>'+(cv?'<button data-act="chqv" data-v="" style="margin-top:6px">✖ Show all vendors (now: '+E(cv)+')</button>':'')+'</div>':'')+
  '<div class="row" style="margin-top:9px;flex-wrap:wrap">'+[['all','All'],['due','🔔 Due'],['issued','⏳ Pending'],['passed','✅ Passed'],['returned','↩ Returned'],['cash','💵 Cash'],['cancelled','✖ Cancelled']].map(x=>'<button data-act="chqf" data-f="'+x[0]+'" class="'+(f===x[0]?'p':'')+'" style="flex:0 0 auto">'+x[1]+'</button>').join('')+'</div>'+
  (L.length?'<div class="row" style="margin-top:6px"><button data-act="chqcsv">⬇ CSV</button><button data-act="chqpdf">⬇ PDF</button></div>':'')+
  (L.length?L.map(c=>{const q=CQS[c.st||'issued']||CQS.issued,d=chqDays(c.date||today()),pend=(c.st||'issued')==='issued';
    return'<div class="card"><div class="row sp"><b>'+E(c.vendor)+'</b><b style="flex:0;white-space:nowrap">₹ '+R(c.amt)+'</b></div><div class="mu">'+E(c.bank)+' · Cheque no <b>'+E(c.no)+'</b> · '+E(dFmt(c.date))+(c.site?' · '+E(sD(c.site)):'')+'</div>'+
    '<div class="row sp" style="margin-top:4px"><span class="b '+q[2]+'" style="flex:0;white-space:nowrap">'+q[0]+' '+q[1]+'</span>'+(pend?'<span class="mu" style="flex:0;white-space:nowrap;color:'+(d<0?'var(--rd)':'inherit')+'">'+(d<0?'date passed '+(-d)+'d':d===0?'today':'in '+d+' day(s)')+(num(c.rem)?' · ⏰ '+c.rem+'d before':'')+'</span>':'<span class="mu" style="flex:0">'+(c.sdate?E(dFmt(c.sdate)):'')+'</span>')+'</div>'+
    (c.vno?'<div class="mu">🔗 Voucher '+E(c.vno)+(c.padd?' · payment added ✔':' · payment not added yet')+'</div>':'')+(c.snote?'<div class="mu">'+E(c.snote)+'</div>':'')+(c.note?'<div class="mu">📝 '+E(c.note)+'</div>':'')+
    '<div class="row" style="margin-top:6px"><button class="p" data-act="chqst" data-id="'+E(c.id)+'">🔄 Update status</button><button data-act="chqedit" data-id="'+E(c.id)+'">✏️ Edit</button>'+(pend?'<button data-act="chqics" data-id="'+E(c.id)+'">⏰ Phone alarm</button>':'')+'<button class="d" data-act="chqdel" data-id="'+E(c.id)+'">🗑</button></div></div>'}).join(''):'<div class="card mu">No cheques here.</div>')+
  '<div class="mu" style="margin-top:6px">Link a cheque to a voucher: when you mark it <b>Passed</b> the payment is added to that voucher automatically (and removed again if it later bounces). Without a link, this is a record only – enter the voucher payment yourself. The in-app reminder shows on Dashboard when you open the app; use ⏰ Phone alarm to get an alert on your phone even when the app is closed.</div>';
}
function chqForm(id){
  const cur=id&&(S.chq||[]).find(x=>x.id===id),names=vend().map(x=>x.name).filter(Boolean),banks=[...new Set((S.chq||[]).map(c=>c.bank).filter(Boolean))];
  const dq=ovx('<b>🧾 '+(cur?'Edit':'Issue')+' cheque</b><label>Vendor</label><input id="cq_v" list="cq_vl" placeholder="Choose / type vendor" value="'+E(cur?cur.vendor:'')+'"><datalist id="cq_vl">'+names.map(n=>'<option value="'+E(n)+'">').join('')+'</datalist>'+
  '<label>Bank</label><input id="cq_b" list="cq_bl" placeholder="e.g. SBI Madurai" value="'+E(cur?cur.bank:'')+'"><datalist id="cq_bl">'+banks.map(n=>'<option value="'+E(n)+'">').join('')+'</datalist>'+
  '<div class="g2"><div><label>Cheque no</label><input id="cq_n" inputmode="numeric" value="'+E(cur?cur.no:'')+'"></div><div><label>Amount ₹</label><input id="cq_a" inputmode="decimal" value="'+(cur?E(cur.amt):'')+'"></div></div>'+
  '<div class="g2"><div><label>Cheque date</label><input id="cq_d" type="date" value="'+E(cur?cur.date:today())+'"></div><div><label>Reminder</label><select id="cq_r">'+[[0,'On the day'],[1,'1 day before'],[2,'2 days before']].map(x=>'<option value="'+x[0]+'"'+(num(cur?cur.rem:1)===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></div></div>'+
  '<label>Link to voucher (optional)</label><select id="cq_vn"><option value="">— none —</option>'+(cur&&cur.vno?'<option value="'+E(cur.vno)+'" selected>'+E(cur.vno)+'</option>':'')+(cur?'':'')+'</select><div class="mu">When this cheque is marked Passed, the app can add it as a Cheque payment on that voucher.</div><label>Site (optional)</label>'+siteSel('cq_s',cur?cur.site:'')+'<label>Note (optional)</label><input id="cq_t" placeholder="e.g. bill no, purpose" value="'+E(cur?cur.note||'':'')+'">','💾 Save',async d=>{
    const g=k=>d.querySelector('#cq_'+k).value.trim(),v=g('v'),b=g('b'),n=g('n'),a=parseFloat(g('a')),dt=g('d');
    if(!v||!b||!n||!(a>0)||!dt){note('Fill vendor, bank, cheque no, amount and date',1);return false}
    if(!cur&&(S.chq||[]).some(c=>low(c.bank)===low(b)&&c.no===n)&&!(await cf('Same bank + cheque no already exists. Save anyway?')))return false;
    const nid=cur?cur.id:'q'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    try{await S.db.collection('chq').doc(nid).set(Object.assign({st:'issued'},cur||{},{id:nid,vendor:v,bank:b,no:n,amt:Math.round(a*100)/100,date:dt,rem:+g('r'),vno:g('vn'),site:g('s'),note:g('t'),by:(cur&&cur.by)||S.me.id,byName:(cur&&cur.byName)||chMe(),ts:Date.now()}));note('Cheque saved');return true}
    catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
  const vf=()=>{const vs=dq.querySelector('#cq_vn'),keep=vs.value,v=dq.querySelector('#cq_v').value.trim();vs.innerHTML='<option value="">— none —</option>'+(v?chqVO(v):'')+(keep&&!(v&&S.V.some(x=>x.no===keep&&low(x.vendor)===low(v)&&calc(x).bal>0.004))?'<option value="'+E(keep)+'">'+E(keep)+'</option>':'');vs.value=keep};
  dq.querySelector('#cq_v').addEventListener('input',vf);dq.querySelector('#cq_v').addEventListener('change',vf);vf();
}
async function chqPay(c,st){
  const v=c.vno&&S.V.find(x=>x.no===c.vno);if(!v)return{};
  const ref=(c.bank||'')+' chq '+(c.no||'');
  try{
    if(st==='passed'&&!c.padd){
      if(!(await cf('Add ₹ '+R(c.amt)+' as Cheque payment on voucher '+v.no+'?')))return{};
      const pays=(v.pays||[]).concat([{d:c.sdate||today(),a:String(c.amt),m:'Cheque',ref}]),n=Object.assign({},v,{pays}),k=calc(n);
      await S.db.collection('vouchers').doc(v.no).update({pays,paid:k.paid,bal:k.bal,status:k.status,ts:Date.now()});note('Payment added to '+v.no);return{padd:true};
    }
    if((st==='returned'||st==='cancelled'||st==='issued')&&c.padd){
      if(!(await cf('This cheque was added to voucher '+v.no+'. Remove that payment again?')))return{};
      const i=(v.pays||[]).findIndex(p=>p.ref===ref&&num(p.a)===num(c.amt));
      if(i>=0){const pays=v.pays.slice();pays.splice(i,1);const n=Object.assign({},v,{pays}),k=calc(n);await S.db.collection('vouchers').doc(v.no).update({pays,paid:k.paid,bal:k.bal,status:k.status,ts:Date.now()});note('Payment removed from '+v.no)}
      return{padd:false};
    }
  }catch(e){note('Voucher not updated: '+(e.code||e.message),1)}
  return{};
}
function chqStatus(id){
  const c=(S.chq||[]).find(x=>x.id===id);if(!c)return;
  const d=ovx('<b>🔄 Cheque status</b><div class="mu">'+E(c.vendor)+' · '+E(c.bank)+' '+E(c.no)+' · ₹ '+R(c.amt)+'</div><label>Status</label><select id="cs_s">'+Object.keys(CQS).map(k=>'<option value="'+k+'"'+((c.st||'issued')===k?' selected':'')+'>'+CQS[k][0]+' '+CQS[k][1]+'</option>').join('')+'</select><label>Date</label><input id="cs_d" type="date" value="'+E(c.sdate||today())+'"><label id="cs_l">Note</label><input id="cs_n" placeholder="e.g. insufficient funds / paid cash to Suresh" value="'+E(c.snote||'')+'">','💾 Update',async d=>{
    const st=d.querySelector('#cs_s').value,sd=st==='issued'?'':d.querySelector('#cs_d').value,pr=await chqPay(Object.assign({},c,{sdate:sd}),st);
    try{await S.db.collection('chq').doc(id).update(Object.assign({st,sdate:sd,},pr,{snote:d.querySelector('#cs_n').value.trim(),sby:chMe(),ts:Date.now()}));note('Status updated');return true}
    catch(e){note('Could not update: '+(e.code||e.message),1);return false}
  });
  const h=()=>{const v=d.querySelector('#cs_s').value;d.querySelector('#cs_n').placeholder=v==='returned'?'Reason e.g. insufficient funds':v==='cash'?'Cash paid to / on date':v==='passed'?'Cleared – any note':'Note'};d.querySelector('#cs_s').onchange=h;h();
}
function chqRows(){return chqL().filter(c=>{const f=S.ac.cf||'all';return f==='all'||(f==='due'?chqDue().some(x=>x.id===c.id):(c.st||'issued')===f)}).map(c=>[dFmt(c.date),c.vendor,c.bank,c.no,R(c.amt),(CQS[c.st||'issued']||CQS.issued)[1],c.sdate?dFmt(c.sdate):'',[c.snote,c.note].filter(Boolean).join(' / ')])}
async function chqAct(a,b){
  const id=b.dataset.id;
  if(a==='chqf'){S.ac.cf=b.dataset.f;vAccounts();return}
  if(a==='chqv'){S.ac.cv=b.dataset.v;vAccounts();return}
  if(!isA())return;
  if(a==='chqadd'){chqForm('');return}
  if(a==='chqedit'){chqForm(id);return}
  if(a==='chqst'){chqStatus(id);return}
  if(a==='chqdel'){if(!(await cf('Delete this cheque record?')))return;try{await S.db.collection('chq').doc(id).delete();note('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}return}
  if(a==='chqics'){const c=(S.chq||[]).find(x=>x.id===id);if(!c)return;await icsSave([{uid:'chq'+c.id,date:c.date,time:'09:00',mins:30,alarm:num(c.rem)*1440,title:'Cheque due: '+c.vendor+' ₹'+R(c.amt),desc:c.bank+' cheque no '+c.no}],'cheque_'+c.no+'.ics');return}
  if(a==='chqcsv'||a==='chqpdf'){
    const head=['Date','Vendor','Bank','Cheque no','Amount','Status','Status date','Notes'],rows=chqRows(),tot=chqL().reduce((x,c)=>x+num(c.amt),0);
    if(a==='chqcsv'){if(!S.dl)return note('Download not available here',1);try{await S.dl.save({filename:'cheque_book_'+today()+'.csv',data:'﻿'+[head].concat(rows).map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n')})}catch(e){if(e.code!=='declined')note('Download failed: '+(e.code||e.message),1)}}
    else{note('Making PDF…');await repPdf(head,rows,{t:tot,p:chqL().filter(c=>c.st==='passed').reduce((x,c)=>x+num(c.amt),0)},'NACHIYAR CONSTRUCTION - CHEQUE BOOK','cheque_book_'+today()+'.pdf')}
  }
}

/* ---------- vendor old balance ---------- */
const vobOf=n=>S.vob.filter(x=>low(x.vendor)===low(n)).reduce((a,x)=>a+num(x.amt),0);
function vendBal(name,exNo){
  const open=vobOf(name);let other=0;
  if(name)S.V.forEach(v=>{if(low(v.vendor)===low(name)&&(!exNo||v.no!==exNo))other+=calc(v).bal});
  return{open,other,prev:open+other,has:!!(open||other)};
}
const vobCol=n=>n<0?'var(--gr)':'var(--rd)';
function vobTab(){
  const L=S.vob.slice().sort((a,b)=>a.vendor.localeCompare(b.vendor)),tot=L.reduce((a,x)=>a+num(x.amt),0);
  return'<div class="card"><b>🏦 Vendor old balance</b><div class="mu" style="margin-top:4px">Enter the closing balance of each vendor from your old books (before using this app). Bills and payments you enter in the app are added on top, and the party statement shows <b>old + new = overall balance</b>.</div><button class="p" data-act="vobadd" style="width:100%;margin-top:8px">➕ Add old balance</button></div>'+
  (L.length?'<div class="kp"><div class="k"><span>Vendors</span><b>'+L.length+'</b></div><div class="k warn"><span>Old balance total</span><b>₹ '+R(tot)+'</b></div><div class="k"></div></div>'+L.map(x=>{const vb=vendBal(x.vendor);return'<div class="card"><div class="row sp"><b>'+E(x.vendor)+'</b><b style="flex:0;white-space:nowrap;color:'+vobCol(num(x.amt))+'">₹ '+R(num(x.amt))+'</b></div><div class="mu">As on '+E(dFmt(x.date))+(x.note?' · '+E(x.note):'')+'</div><div class="rr"><span>Old balance</span><span>₹ '+R(vb.open)+'</span></div><div class="rr"><span>New bills pending (app)</span><span>₹ '+R(vb.other)+'</span></div><div class="rr"><span><b>Overall balance</b></span><b style="color:'+vobCol(vb.prev)+'">₹ '+R(vb.prev)+'</b></div><div class="row" style="margin-top:6px"><button class="p" data-act="vpm" data-v="'+E(x.vendor)+'">💸 Pay</button><button data-act="vobedit" data-v="'+E(x.vendor)+'">✏️ Edit</button><button class="d" data-act="vobdel" data-v="'+E(x.vendor)+'">🗑 Delete</button><button data-act="acparty" data-p="'+E(x.vendor)+'">📄 Statement</button></div></div>'}).join(''):'<div class="card mu">No old balances entered yet.</div>')+'<div class="mu" style="margin-top:6px">Positive = you still owe the vendor. Negative = advance you already paid.</div>';
}
function vobForm(vendor){
  if(!isA())return;
  const names=vend().map(x=>x.name).filter(Boolean);
  if(!names.length)return note('First add vendors in Masters',1);
  const cur=vendor&&S.vob.find(x=>low(x.vendor)===low(vendor));
  const d=ovx('<b>🏦 '+(cur?'Edit':'Add')+' old balance</b><label>Vendor (from Masters)</label>'+vendSel('vo_v',vendor,names)+'<div class="mu" id="vo_h"></div><label>Old closing balance ₹</label><input id="vo_a" inputmode="decimal" placeholder="e.g. 45000  (negative = advance paid)" value="'+(cur?E(cur.amt):'')+'"><label>Balance as on</label><input id="vo_d" type="date" value="'+E(cur?cur.date:today())+'"><label>Note (optional)</label><input id="vo_n" placeholder="e.g. as per old ledger" value="'+E(cur?cur.note||'':'')+'">','💾 Save',async d=>{
    const v=d.querySelector('#vo_v').value,a=parseFloat(d.querySelector('#vo_a').value),dt=d.querySelector('#vo_d').value;
    if(!v){note('Choose a vendor',1);return false}
    if(isNaN(a)||a===0){note('Enter the old balance amount',1);return false}
    if(!dt){note('Choose the date',1);return false}
    const id='v'+skey(v);
    try{await S.db.collection('vob').doc(id).set({id,vendor:v,amt:Math.round(a*100)/100,date:dt,note:d.querySelector('#vo_n').value.trim(),by:S.me.id,byName:chMe(),ts:Date.now()});note('Old balance saved for '+v);return true}
    catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
  const h=()=>{const x=S.vob.find(y=>low(y.vendor)===low(d.querySelector('#vo_v').value));d.querySelector('#vo_h').textContent=x?'Already has old balance ₹ '+R(num(x.amt))+' – saving will replace it.':''};
  d.querySelector('#vo_v').onchange=h;h();
}
async function vobAct(a,b){
  const v=b.dataset.v;
  if(a==='vobadd'){vobForm('');return}
  if(a==='vobedit'){vobForm(v);return}
  if(a==='vobdel'){if(!isA())return;if(!(await cf('Delete old balance of "'+v+'"?')))return;try{await S.db.collection('vob').doc('v'+skey(v)).delete();note('Old balance deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}return}
}

/* ---- payment proof upload (screenshot -> photos, PDF -> assets) ---- */
async function proofUpload(f,meta){
  if(/pdf/i.test(f.type||'')||/\.pdf$/i.test(f.name||'')){
    if(!S.as)throw new Error('PDF upload is not available here – attach a screenshot instead');
    if(f.size>10*1024*1024)throw new Error('PDF is too big (max 10 MB)');
    const r=await S.as.upload(await upBlob(f));if(!r||!r.url)throw new Error('PDF upload failed – try again');
    return{pu:r.url,pn:String(f.name||'payment.pdf').slice(0,80)};
  }
  const d=await shrink(f),id=phNewId();
  await phSet(S.db.collection('photos').doc(id),Object.assign({data:d,by:S.me.name,ts:Date.now(),kind:'payproof',name:String(f.name||'').slice(0,80)},meta||{}));
  PPC[id]=d;return{pf:id};
}
const proofLinks=p=>(p.pu?' <a href="'+E(p.pu)+'" target="_blank" rel="noopener">📄PDF</a>':'')+(p.pf?' <a href="#" data-act="payview" data-pf="'+E(p.pf)+'">📎View</a>':'');
/* ---- v153: payment made to a vendor (not tied to one voucher) ---- */
function vpmForm(vendor){
  if(!isA())return;
  const names=[...new Set(vend().map(x=>x.name).concat(S.V.map(v=>v.vendor)).concat(S.vob.map(x=>x.vendor)).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  if(!names.length)return note('First add vendors in Masters',1);
  const d=ovx('<b>💸 Payment made to vendor</b><label>Vendor</label>'+vendSel('vm_v',vendor,names)+'<div class="mu" id="vm_h"></div><div class="g2"><div><label>Amount ₹</label><input id="vm_a" inputmode="decimal"></div><div><label>Date</label><input type="date" id="vm_d" value="'+today()+'"></div></div><label>Mode</label><select id="vm_m">'+MODES.map(m=>'<option>'+m+'</option>').join('')+'</select><label>Reference (UTR / UPI / cheque no.)</label><input id="vm_r"><label>Payment proof – screenshot or PDF</label><label class="btn g" style="display:inline-block;padding:8px 12px;border:1px dashed var(--bd,#999);border-radius:10px;cursor:pointer">📎 Attach screenshot / PDF<input type="file" id="vm_f" accept="image/*,application/pdf" hidden></label> <span class="mu" id="vm_fs"></span><label>Apply to</label><select id="vm_t"><option value="auto">Auto – old balance first, then oldest bills</option><option value="bills">Pending bills only (oldest first)</option><option value="old">Old balance only</option></select><div class="mu" id="vm_p"></div>','Save payment',async d=>{
    const g=k=>d.querySelector('#vm_'+k).value.trim(),v=g('v'),amt=Math.round(num(g('a'))*100)/100,dt=g('d')||today(),mode=g('m'),ref=g('r'),how=g('t');
    if(!v){note('Choose the vendor',1);return false}if(!(amt>0)){note('Enter the amount',1);return false}
    if(d.__busy){note('Please wait – the proof is still uploading',1);return false}
    if(!d.__proof&&!['Cash','Credit'].includes(mode)){note('Attach the payment screenshot or PDF first',1);return false}
    const px=d.__proof||{};
    const od=S.vob.filter(x=>low(x.vendor)===low(v)).sort((a,b)=>num(b.amt)-num(a.amt))[0],openAmt=od&&num(od.amt)>0.5?num(od.amt):0;
    const bills=S.V.filter(x=>low(x.vendor)===low(v)).reduce((t,x)=>t+Math.max(0,calc(x).bal),0);
    const oldTake=how==='bills'?0:Math.min(amt,openAmt),billTake=how==='old'?0:Math.min(amt-oldTake,bills),extra=Math.round((amt-oldTake-billTake)*100)/100;
    if(extra>0.5&&!(await cf('₹ '+R(extra)+' is more than what is pending. Keep the extra as an advance paid to '+v+'?')))return false;
    try{
      const log=[];
      const vobPay=async(take,adv)=>{
        const base=od?clone(od):{id:'v'+skey(v),vendor:v,amt:0,date:dt,note:'',by:S.me.id,byName:chMe()};
        const orig=base.orig!=null?num(base.orig):Math.max(0,num(base.amt));
        const nd=Object.assign(base,{orig,amt:Math.round((num(base.amt)-take)*100)/100,pays:(base.pays||[]).concat([Object.assign({d:dt,a:take,m:mode,ref,adv:adv?1:0},px)]),ts:Date.now()});
        await S.db.collection('vob').doc(nd.id||('v'+skey(v))).set(nd);
        const k=S.vob.findIndex(x=>x.id===nd.id);if(k>=0)S.vob[k]=nd;else S.vob.push(nd);
      };
      if(oldTake>0.004){await vobPay(oldTake,false);log.push('old balance ₹'+R(oldTake).replace(/\.00$/,''))}
      if(billTake>0.004){const r=await allocPay(v,billTake,dt,mode,ref,px);r.hit.forEach(h=>log.push(h));if(r.left>0.5)await vobPay(r.left,true)}
      if(extra>0.5){await vobPay(extra,true);log.push('advance ₹'+R(extra).replace(/\.00$/,''))}
      note('Paid ₹ '+R(amt).replace(/\.00$/,'')+' to '+v+(log.length?' → '+log.join(', '):''));
      setTimeout(()=>{if(['ledger','accounts'].includes(S.tab))render()},400);return true;
    }catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
  const h=()=>{const v=d.querySelector('#vm_v').value,vb=vendBal(v);d.querySelector('#vm_h').innerHTML='Old balance ₹ '+R(vb.open)+' · pending bills ₹ '+R(vb.other)+' · <b>overall ₹ '+R(vb.prev)+'</b>';const a=d.querySelector('#vm_a');if(!a.dataset.u)a.value=vb.prev>0.5?Math.round(vb.prev*100)/100:''};
  d.querySelector('#vm_a').oninput=e=>{e.target.dataset.u=1};
  d.querySelector('#vm_v').onchange=h;h();
  const fi=d.querySelector('#vm_f'),fs=d.querySelector('#vm_fs');
  fi.onchange=async()=>{const f=fi.files[0];try{fi.value=''}catch(_){}if(!f||d.__busy)return;d.__busy=1;fs.style.color='';fs.textContent='⏳ Uploading…';
    try{d.__proof=await proofUpload(f,{vendor:d.querySelector('#vm_v').value,date:d.querySelector('#vm_d').value,mode:d.querySelector('#vm_m').value,ref:d.querySelector('#vm_r').value.trim()});fs.innerHTML='✔ Attached'+(d.__proof.pf&&PPC[d.__proof.pf]?' <img src="'+PPC[d.__proof.pf]+'" alt="" style="max-height:56px;vertical-align:middle;border-radius:6px">':' '+E(d.__proof.pn||''))}
    catch(x){d.__proof=null;fs.style.color='var(--rd)';fs.textContent='✖ '+(x.message||'Upload failed')+' – choose again'}
    finally{d.__busy=0}};
}

