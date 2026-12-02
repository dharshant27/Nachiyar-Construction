/* ===== Complaint Desk (client / labour / material / quality / safety complaints → assign → update → resolve → close) ===== */
const CPT={client:['🙋','Client'],labour:['👷','Labour'],material:['🧱','Material / vendor'],quality:['🔧','Quality / work'],safety:['🦺','Safety'],other:['📌','Other']};
const CPS={new:['🆕','New','#c62828'],prog:['🛠','In progress','#e65100'],resolved:['✅','Resolved','#2e7d32'],closed:['🔒','Closed','#607d8b']};
const CP={f:'open',t:''};
const cpAll=()=>(S.cmp||[]).filter(x=>isA()||x.by===S.me.id||x.asg===S.me.id);
const cpOpen=x=>x.status==='new'||x.status==='prog';
const cpOver=x=>cpOpen(x)&&x.due&&x.due<today();
const cpAge=x=>Math.max(0,Math.floor((Date.now()-(x.ts||Date.now()))/864e5));
function cpBadge(){try{return cpAll().filter(x=>isA()?(x.status==='new'&&!x.asg)||cpOver(x):x.asg===S.me.id?cpOpen(x):x.by===S.me.id&&x.status==='resolved').length}catch(e){return 0}}
function cpNotes(add){
  const go=t=>' data-t="'+t+'"';
  cpAll().forEach(x=>{
    const ti=(CPT[x.type]||CPT.other)[0]+' '+(x.no||'')+' '+(x.title||'');
    if(isA()){
      if(x.status==='new'&&!x.asg)add(x.pri==='urgent'?'r':'o','🎧','New complaint: '+ti,'Assign someone to solve it','tab',go('cmpl'),'cp1:'+x.id);
      else if(cpOver(x))add('r','🎧','Complaint overdue: '+ti,'Due '+dFmt(x.due),'tab',go('cmpl'),'cp2:'+x.id);
      else if(x.status==='resolved')add('o','🎧','Resolved – please check & close: '+ti,'','tab',go('cmpl'),'cp3:'+x.id);
    }
    if(x.asg===S.me.id&&cpOpen(x)&&!(isA()&&x.asg===S.me.id&&false))add(cpOver(x)?'r':'o','🎧','Complaint assigned to you: '+ti,x.due?'Due '+dFmt(x.due):'','tab',go('cmpl'),'cp4:'+x.id+':'+(x.due||''));
    if(!isA()&&x.by===S.me.id&&x.status==='resolved')add('o','🎧','Your complaint is resolved: '+ti,'Check and close it','tab',go('cmpl'),'cp5:'+x.id);
  });
}
async function cpUp(files){
  const ids=[];
  for(const f of [...(files||[])].slice(0,4)){const id=phNewId();const data=await shrink(f);await phSet(S.db.collection('photos').doc(id),{data,by:S.me.id,ts:Date.now(),k:'cmpl'});ids.push(id)}
  return ids;
}
const cpImgs=ids=>(ids&&ids.length)?'<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:6px">'+ids.map(i=>'<img data-act="ibph" data-id="'+E(i)+'" style="width:92px;height:92px;object-fit:cover;border-radius:8px;background:#8883">').join('')+'</div>':'';
const cpChip=x=>{const s=CPS[x.status]||CPS.new;return '<span class="chip" style="flex:0;white-space:nowrap;background:'+s[2]+';color:#fff">'+s[0]+' '+s[1]+'</span>'};
function vCmpl(){
  const L=cpAll().slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),n=f=>L.filter(f).length;
  const cnt=[['open','Open',n(cpOpen)],['urgent','Urgent',n(x=>cpOpen(x)&&x.pri==='urgent')],['over','Overdue',n(cpOver)],['resolved','To close',n(x=>x.status==='resolved')],['closed','Closed',n(x=>x.status==='closed')],['all','All',L.length]];
  const F={open:cpOpen,urgent:x=>cpOpen(x)&&x.pri==='urgent',over:cpOver,resolved:x=>x.status==='resolved',closed:x=>x.status==='closed',all:()=>true}[CP.f]||cpOpen;
  const R=L.filter(x=>F(x)&&(!CP.t||x.type===CP.t));
  $('#view').innerHTML='<div class="card"><div class="row sp"><b>🎧 Complaint Desk</b><button class="p" data-act="cpladd" style="flex:0;white-space:nowrap">➕ New complaint</button></div><div class="mu" style="margin-top:4px">Client, labour, material or any site complaint – note it with photos / message, assign it, post updates until it is solved.</div></div>'+
   '<div class="row" style="flex-wrap:wrap;margin-top:8px">'+cnt.map(c=>'<button data-act="cplf" data-f="'+c[0]+'" class="'+(CP.f===c[0]?'p':'')+'">'+c[1]+' ('+c[2]+')</button>').join('')+'</div>'+
   (isCl()?'':'<div class="row" style="flex-wrap:wrap;margin-top:6px"><button data-act="cplt" data-t="" class="'+(!CP.t?'p':'')+'">All types</button>'+Object.keys(CPT).map(k=>'<button data-act="cplt" data-t="'+k+'" class="'+(CP.t===k?'p':'')+'">'+CPT[k][0]+' '+CPT[k][1]+'</button>').join('')+'</div>')+
   (R.length?R.map(x=>{const t=CPT[x.type]||CPT.other;return '<div class="card" data-act="cplview" data-id="'+E(x.id)+'" style="cursor:pointer;border-left:4px solid '+((CPS[x.status]||CPS.new)[2])+'"><div class="row sp"><b>'+t[0]+' '+E(x.no||'')+' · '+E(x.title||'')+'</b>'+cpChip(x)+'</div><div class="mu" style="margin-top:3px">'+(x.pri==='urgent'?'<b style="color:#c62828">🔥 URGENT</b> · ':'')+E(t[1])+(x.site?' · '+E(siteLbl(x.site)):'')+(x.from?' · 👤 '+E(x.from):'')+' · '+cpAge(x)+'d old</div><div class="mu">'+(x.asgName?'➡ '+E(x.asgName):'⚠ Not assigned')+(x.due?' · Due '+E(dFmt(x.due))+(cpOver(x)?' <b style="color:#c62828">OVERDUE</b>':''):'')+((x.photos||[]).length?' · 📷 '+x.photos.length:'')+((x.upd||[]).length?' · 💬 '+x.upd.length:'')+'</div></div>'}).join(''):'<div class="card mu">No complaints here. 🎉</div>');
}
function cpForm(){
  const T=Object.keys(CPT),st=staff(),CL=isCl();
  ovx('<b>🎧 '+(CL?'Raise a complaint to Nachiyar Construction':'New complaint')+'</b>'+(CL?'<input type="hidden" id="cp_t" value="client"><label>Your site / project</label><input id="cp_s" placeholder="e.g. Anna Nagar house"><input type="hidden" id="cp_f" value="'+E(chMe())+' (client)"><input type="hidden" id="cp_v" value="Client app">':'<label>Type</label><select id="cp_t">'+T.map(k=>'<option value="'+k+'">'+CPT[k][0]+' '+CPT[k][1]+'</option>').join('')+'</select><label>Site</label>'+siteSel('cp_s','')+'<label>Complaint from (client / labour / vendor name)</label><input id="cp_f" placeholder="e.g. Mr. Kumar (client)"><label>Received via</label><select id="cp_v"><option>Call</option><option>WhatsApp</option><option>Site visit</option><option>Staff observed</option></select>')+'<label>Title</label><input id="cp_h" placeholder="e.g. Tile level not proper in hall"><label>Details / message</label><textarea id="cp_d" rows="3" placeholder="What exactly was said / seen?"></textarea>'+(CL?'':'<label>Priority</label><select id="cp_p"><option value="normal">Normal</option><option value="urgent">🔥 Urgent</option><option value="low">Low</option></select>')+(isA()?'<label>Assign to</label><select id="cp_a"><option value="">— assign later —</option>'+st.map(s=>'<option value="'+E(s.id)+'">'+E(s.name)+'</option>').join('')+'</select><label>Solve by (date)</label><input type="date" id="cp_u">':'')+'<label>Photos (max 4)</label><input type="file" id="cp_ph" accept="image/*" multiple>','Save complaint',async d=>{
    const g=k=>(d.querySelector('#cp_'+k)||{value:''}).value.trim(),h=g('h');
    if(h.length<3){note('Write a title',1);return false}
    const id='cm'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),mx=(S.cmp||[]).reduce((m,x)=>Math.max(m,parseInt(String(x.no||'').replace(/\D/g,''))||0),0),no='CMP-'+String(mx+1).padStart(4,'0');
    try{
      note('Saving…');const ph=await cpUp(d.querySelector('#cp_ph').files),a=g('a'),an=a?(staff().find(s=>s.id===a)||{}).name||'':'';
      await S.db.collection('cmpl').doc(id).set({id,no,type:g('t'),site:g('s'),from:g('f'),via:g('v'),title:h,desc:g('d'),pri:g('p')||'normal',status:'new',by:S.me.id,byName:chMe(),ts:Date.now(),asg:a,asgName:an,due:g('u'),photos:ph,upd:[]});
      note('Complaint '+no+' saved'+(an?' – assigned to '+an:''));
    }catch(e){note('Could not save: '+(e.code||e.message),1);return false}
    CP.f='open';setTimeout(()=>{if(S.tab==='cmpl')vCmpl()},150);return true;
  });
}
function cpView(id){
  const x=(S.cmp||[]).find(q=>q.id===id);if(!x)return;document.querySelectorAll('.ov.cpv').forEach(o=>o.remove());
  const t=CPT[x.type]||CPT.other,me=S.me.id,isAs=x.asg===me,mineRaise=x.by===me,canWork=(isA()||isAs||mineRaise)&&x.status!=='closed';
  const tl=(x.upd||[]).map(u=>'<div style="margin-top:6px;padding:8px;border-radius:10px;background:var(--bg2,rgba(127,127,127,.12))"><div class="mu">'+(CPS[u.st]?CPS[u.st][0]+' ':'💬 ')+'<b>'+E(u.byName||'')+'</b> · '+E(sbTime(u.ts))+(u.st&&CPS[u.st]?' · '+E(CPS[u.st][1]):'')+'</div>'+(u.tx?'<div style="white-space:pre-wrap;word-break:break-word">'+E(u.tx)+'</div>':'')+cpImgs(u.ph)+'</div>').join('');
  const btn=[];
  if(isA())btn.push('<button data-act="cplasg" data-id="'+E(x.id)+'">👤 Assign / due date</button>');
  if(canWork)btn.push('<button class="p" data-act="cplupd" data-id="'+E(x.id)+'">💬 '+(isA()||isAs?'Add update / resolve':'Add a message / photo')+'</button>');
  if(x.status==='resolved'&&(isA()||mineRaise))btn.push('<button class="p" data-act="cplclose" data-id="'+E(x.id)+'">🔒 Confirm & close</button><button data-act="cplreopen" data-id="'+E(x.id)+'">↩ Not solved – reopen</button>');
  if(x.status==='closed'&&isA())btn.push('<button data-act="cplreopen" data-id="'+E(x.id)+'">↩ Reopen</button>');
  if(!isCl())btn.push('<button data-act="cplai" data-id="'+E(x.id)+'">✨ AI suggest</button>','<button data-act="cplwa" data-id="'+E(x.id)+'">📲 WhatsApp update</button>');
  if(isA())btn.push('<button data-act="cpldel" data-id="'+E(x.id)+'" style="color:#c62828">🗑 Delete</button>');
  const d=document.createElement('div');d.className='ov cpv';
  d.innerHTML='<div class="card" style="max-width:520px"><div class="row sp"><b>'+t[0]+' '+E(x.no||'')+'</b>'+cpChip(x)+'</div><div style="margin-top:4px;font-weight:600">'+E(x.title||'')+'</div><div class="mu" style="margin-top:4px">'+E(t[1])+(x.pri==='urgent'?' · <b style="color:#c62828">🔥 URGENT</b>':'')+(x.site?' · '+E(siteLbl(x.site)):'')+(x.from?' · 👤 '+E(x.from):'')+(x.via?' · via '+E(x.via):'')+'</div><div class="mu">Raised by '+E(x.byName||'')+' · '+E(sbTime(x.ts))+'</div><div class="mu">'+(x.asgName?'➡ Assigned: <b>'+E(x.asgName)+'</b>':'⚠ Not assigned yet')+(x.due?' · Due <b>'+E(dFmt(x.due))+'</b>':'')+'</div>'+(x.desc?'<div style="white-space:pre-wrap;word-break:break-word;margin-top:8px">'+E(x.desc)+'</div>':'')+cpImgs(x.photos)+(tl?'<div style="margin-top:10px"><b>Updates</b>'+tl+'</div>':'')+'<div class="row" style="flex-wrap:wrap;margin-top:12px">'+btn.join('')+'</div><button id="cpx" style="width:100%;margin-top:8px">Close</button></div>';
  document.body.appendChild(d);d.querySelector('#cpx').onclick=()=>d.remove();ibPhFill();
}
async function cplAct(a,b){
  if(a==='cplf'){CP.f=b.dataset.f;vCmpl();return}
  if(a==='cplt'){CP.t=b.dataset.t||'';vCmpl();return}
  if(S.role==='viewer')return;
  if(a==='cpladd'){cpForm();return}
  const x=(S.cmp||[]).find(q=>q.id===b.dataset.id);if(!x)return;
  if(a==='cplview'){cpView(x.id);return}
  const up=async(o,m)=>{try{await S.db.collection('cmpl').doc(x.id).update(o);Object.assign(x,o);note(m);setTimeout(()=>{if(S.tab==='cmpl')vCmpl();if(document.querySelector('.ov.cpv'))cpView(x.id)},150);return true}catch(e){note('Could not update: '+(e.code||e.message),1);return false}};
  const uEnt=(tx,st,ph)=>({ts:Date.now(),by:S.me.id,byName:chMe(),tx,st:st||'',ph:ph||[]});
  if(a==='cplasg'){if(!isA())return;
    ovx('<b>Assign '+E(x.no)+'</b><label>Assign to</label><select id="ca_a"><option value="">— nobody —</option>'+staff().map(s=>'<option value="'+E(s.id)+'"'+(s.id===x.asg?' selected':'')+'>'+E(s.name)+'</option>').join('')+'</select><label>Solve by (date)</label><input type="date" id="ca_u" value="'+E(x.due||'')+'"><label>Priority</label><select id="ca_p"><option value="normal">Normal</option><option value="urgent"'+(x.pri==='urgent'?' selected':'')+'>🔥 Urgent</option><option value="low"'+(x.pri==='low'?' selected':'')+'>Low</option></select>','Save',async d=>{
      const a2=d.querySelector('#ca_a').value,nm=a2?(staff().find(s=>s.id===a2)||{}).name||'':'';
      return await up({asg:a2,asgName:nm,due:d.querySelector('#ca_u').value,pri:d.querySelector('#ca_p').value,status:x.status==='new'&&a2?'prog':x.status,upd:(x.upd||[]).concat([uEnt(a2?'Assigned to '+nm+(d.querySelector('#ca_u').value?' · solve by '+dFmt(d.querySelector('#ca_u').value):''):'Assignment removed',a2&&x.status==='new'?'prog':'')])},'Saved');
    });return}
  if(a==='cplupd'){
    ovx('<b>Update '+E(x.no)+'</b><label>What was done / found?</label><textarea id="cu_t" rows="3" placeholder="e.g. Met client, tile re-laid, client satisfied"></textarea>'+((isA()||x.asg===S.me.id)?'<label>Status</label><select id="cu_s"><option value="">Keep as it is ('+E((CPS[x.status]||CPS.new)[1])+')</option><option value="prog">🛠 In progress</option><option value="resolved">✅ Resolved / solved</option></select>':'')+'<label>Photos (before / after, max 4)</label><input type="file" id="cu_p" accept="image/*" multiple>','Post update',async d=>{
      const tx=d.querySelector('#cu_t').value.trim(),st=d.querySelector('#cu_s').value,fl=d.querySelector('#cu_p').files;
      if(!tx&&!(fl&&fl.length)&&!st){note('Write an update or add a photo',1);return false}
      let ph=[];try{if(fl&&fl.length){note('Uploading photos…');ph=await cpUp(fl)}}catch(e){note('Photo failed: '+(e.message||e.code),1);return false}
      const o={upd:(x.upd||[]).concat([uEnt(tx,st,ph)])};if(st)o.status=st;if(st==='resolved')o.res={tx,ts:Date.now(),by:S.me.id,byName:chMe(),ph};
      return await up(o,st==='resolved'?'Marked resolved – waiting for confirmation':'Update posted');
    });return}
  if(a==='cplclose'){if(!(await cf('Complaint is solved? Close '+x.no+'?')))return;await up({status:'closed',closedTs:Date.now(),upd:(x.upd||[]).concat([uEnt('Confirmed solved & closed','closed')])},'Closed');return}
  if(a==='cplreopen'){
    ovx('<b>Reopen '+E(x.no)+'</b><label>Why not solved?</label><input id="cr_n" placeholder="Reason">','Reopen',async d=>{const n=d.querySelector('#cr_n').value.trim();if(!n){note('Write the reason',1);return false}return await up({status:'prog',upd:(x.upd||[]).concat([uEnt('Reopened: '+n,'prog')])},'Reopened')});return}
  if(a==='cpldel'){if(!isA())return;if(!(await cf('Delete '+x.no+' permanently?')))return;try{await S.db.collection('cmpl').doc(x.id).delete();document.querySelectorAll('.ov.cpv').forEach(o=>o.remove());note('Deleted');if(S.tab==='cmpl')vCmpl()}catch(e){note('Could not delete: '+(e.code||e.message),1)}return}
  if(a==='cplwa'){
    const t=CPT[x.type]||CPT.other,msg='*Nachiyar Construction – Complaint '+x.no+'*\n'+x.title+(x.site?'\nSite: '+siteLbl(x.site):'')+'\nStatus: '+(CPS[x.status]||CPS.new)[1]+(x.asgName?'\nHandled by: '+x.asgName:'')+(x.due?'\nTarget date: '+dFmt(x.due):'')+((x.upd||[]).length?'\nLatest: '+(x.upd[x.upd.length-1].tx||''):'');
    window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');return}
  if(a==='cplai'){
    const txt='Type: '+(CPT[x.type]||CPT.other)[1]+'\nPriority: '+x.pri+'\nSite: '+(x.site||'-')+'\nFrom: '+(x.from||'-')+'\nTitle: '+x.title+'\nDetails: '+(x.desc||'-')+'\nStatus: '+x.status+'\nUpdates so far:\n'+(x.upd||[]).map(u=>'- '+(u.byName||'')+': '+(u.tx||'')).join('\n');
    note('AI is thinking…');const r=await aiCall(sm=>sm(AIROLE+' A complaint was received by the company. Suggest (1) probable cause, (2) 3-4 concrete steps to solve it with who should do what, (3) a short polite reply message to send to the complaining person (Tamil/English as they wrote). Reply in Tamil with English technical terms, short.\n\n'+txt.slice(0,5000),{cache:false}));
    if(r&&r.text)aiOut('✨ '+x.no+' – suggested action',r.text);return}
}

