/* ===== Client Requirements & Provisions Tracker – client asks (provisions, products, special work) mapped to construction stages, reminded and confirmed ===== */
const CRW={before:'Before',during:'During',after:'After'};
const CRC=['Electrical','Plumbing','Civil / structure','Waterproofing / treatment','Finishing','Fixtures / furniture','Other'];
const CRQ={sub:'todo',site:''};
const CRTPL=[
 {n:'Wall clock / wall fixture with EB point',c:'Electrical',s:[['Plastering (internal & external)','before','Give conduit + switch-box point at the exact wall location (before plastering)'],['Electrical fittings & switches','during','Fix plug / socket / fitting at that point and test']]},
 {n:'Bitumen coat at basement',c:'Waterproofing / treatment',s:[['Basement completion','during','Apply bitumen coat on basement walls / floor before back-filling']]},
 {n:'Anti-termite (karaiyan) treatment',c:'Waterproofing / treatment',s:[['Excavation (foundation)','during','Pre-construction anti-termite treatment in footing trenches'],['Basement completion','during','Treat soil under plinth filling before PCC'],['Elevation, compound & cleaning','during','Post-construction perimeter treatment']]},
 {n:'Extra points on roof (solar / tank / antenna)',c:'Civil / structure',s:[['Roof concrete (slab)','before','Place sleeves / inserts / conduit for the extra points before slab concrete']]},
 {n:'AC point (power + drain)',c:'Electrical',s:[['Electrical conduit & wiring','during','AC power conduit + MCB point'],['Plumbing work','during','AC drain pipe route'],['Electrical fittings & switches','during','Fix AC socket / isolator']]},
 {n:'Geyser / extra plumbing point',c:'Plumbing',s:[['Plumbing work','during','Provide hot & cold line and geyser point'],['Sanitary fittings & finishing','during','Fix geyser / mixer and test']]},
 {n:'TV / data / CCTV point',c:'Electrical',s:[['Electrical conduit & wiring','during','Conduit + box for TV / data / CCTV cable'],['Electrical fittings & switches','during','Fix plates / sockets and test']]},
 {n:'Bathroom / sunken waterproofing',c:'Waterproofing / treatment',s:[['Plumbing work','during','Waterproofing coat on sunken slab / wet area'],['Tile laying (flooring & walls)','before','Flood test (48 hrs) before tile laying']]},
 {n:'Embedded plate / sleeve for fixtures',c:'Fixtures / furniture',s:[['Brickwork (superstructure)','during','Embed fixing plate / sleeve at the marked place']]}
];
const crStages=()=>{const a=new Set(PGSTD.map(x=>x[0]));(S.pg||[]).filter(x=>x.t==='st'&&x.n).forEach(x=>a.add(x.n));return[...a]};
function crSt(site,stage){
  const L=(S.pg||[]).filter(x=>x.t==='st'&&low(x.site)===low(site)).sort((a,b)=>(a.o||0)-(b.o||0)),x=L.find(y=>low(y.n)===low(stage));
  if(!x)return'unk';if(x.ae)return'ended';if(x.as)return'now';
  const nx=L.find(y=>!y.as&&!y.ae);if(nx&&nx.id===x.id)return'soon';
  if(x.pf&&x.pf<=dAdd(today(),3))return'soon';return'later';
}
function crFlag(it,s){
  if(s.done)return'done';const st=crSt(it.site,s.st),w=s.w||'during';
  if(st==='unk')return'later';
  if(w==='before')return st==='ended'||st==='now'?'missed':st==='soon'?'now':'later';
  if(w==='after')return st==='ended'?'now':st==='now'?'soon':'later';
  return st==='ended'?'missed':st==='now'?'now':st==='soon'?'soon':'later';
}
const CRF={missed:['🔴','MISSED – stage already passed','#c62828',0],now:['🟠','Do now','#e65100',1],soon:['🔵','Coming up','#1565c0',2],later:['⚪','Later','#78909c',3],done:['✅','Done','#2e7d32',4]};
const crAll=()=>(S.crq||[]).filter(x=>!CRQ.site||x.site===CRQ.site);
function crSteps(site){const o=[];(S.crq||[]).forEach(it=>{if(site&&it.site!==site)return;(it.steps||[]).forEach(s=>o.push({it,s,f:crFlag(it,s)}))});return o.sort((a,b)=>CRF[a.f][3]-CRF[b.f][3]||(a.it.ts||0)-(b.it.ts||0))}
function crBadge(){try{return crSteps().filter(x=>x.f==='missed'||x.f==='now').length}catch(e){return 0}}
function crNotes(add){
  const go=' data-t="creq"';let n=0;
  crSteps().filter(x=>x.f==='missed'||x.f==='now').slice(0,15).forEach(x=>{
    add(x.f==='missed'?'r':'o','🎯',(x.f==='missed'?'Client requirement MISSED: ':'Client requirement – do now: ')+x.it.title,(x.it.site?x.it.site+' · ':'')+(CRW[x.s.w]||'')+' '+x.s.st+' – '+x.s.t,'tab',go,'cr:'+x.it.id+':'+x.s.id+':'+x.f);
  });
}
function crStepCard(x){
  const f=CRF[x.f],it=x.it,s=x.s;
  return '<div class="card" style="border-left:4px solid '+f[2]+'"><div class="row sp"><b>'+E(it.title)+'</b><span class="chip" style="flex:0;white-space:nowrap;background:'+f[2]+';color:#fff">'+f[0]+' '+E(f[1])+'</span></div><div class="mu" style="margin-top:3px">'+(it.site?''+E(siteLbl(it.site)):'')+(it.area?' · '+E(it.area):'')+' · '+E(it.no||'')+'</div><div style="margin-top:6px"><b>'+E(CRW[s.w]||'During')+' stage: '+E(s.st)+'</b><br>'+E(s.t)+'</div>'+(it.note?'<div class="mu" style="margin-top:4px">🗣 Client: '+E(it.note.slice(0,140))+'</div>':'')+(s.done?'<div class="mu" style="margin-top:4px">✅ '+E(s.dName||'')+' · '+E(sbTime(s.dTs))+(s.dNote?' · '+E(s.dNote):'')+'</div>':'')+'<div class="row" style="margin-top:8px">'+(s.done?'':'<button class="p" data-act="crqdone" data-id="'+E(it.id)+'" data-sid="'+E(s.id)+'">✔ Mark done</button>')+'<button data-act="crqview" data-id="'+E(it.id)+'">👁 Open</button></div></div>';
}
function vCreq(){
  const sites=[...new Set((S.crq||[]).map(x=>x.site).concat(siteNames()))].filter(Boolean),all=crSteps(CRQ.site),c=k=>all.filter(x=>x.f===k).length;
  const sub=CRQ.sub;let body='';
  if(sub==='todo'){const L=all.filter(x=>x.f==='missed'||x.f==='now'||x.f==='soon');body=L.length?L.map(crStepCard).join(''):'<div class="card mu">Nothing to do right now. 🎉 Add the client\'s requests with ➕ – they will be reminded at the right stage.</div>'}
  else if(sub==='done'){const L=all.filter(x=>x.f==='done').sort((a,b)=>(b.s.dTs||0)-(a.s.dTs||0));body=L.length?L.map(crStepCard).join(''):'<div class="card mu">No completed steps yet.</div>'}
  else{const L=crAll().slice().sort((a,b)=>(b.ts||0)-(a.ts||0));body=L.length?L.map(it=>{const st=it.steps||[],dn=st.filter(s=>s.done).length,fl=st.map(s=>crFlag(it,s)),w=fl.includes('missed')?'missed':fl.includes('now')?'now':fl.includes('soon')?'soon':dn===st.length&&st.length?'done':'later',f=CRF[w];return '<div class="card" data-act="crqview" data-id="'+E(it.id)+'" style="cursor:pointer;border-left:4px solid '+f[2]+'"><div class="row sp"><b>'+E(it.title)+'</b><span class="chip" style="flex:0;white-space:nowrap;background:'+f[2]+';color:#fff">'+f[0]+' '+dn+'/'+st.length+'</span></div><div class="mu" style="margin-top:3px">'+E(it.no||'')+(it.site?' · '+E(siteLbl(it.site)):'')+(it.area?' · '+E(it.area):'')+(it.cat?' · '+E(it.cat):'')+((it.photos||[]).length?' · 📷 '+it.photos.length:'')+((it.files||[]).length?' · 📎 '+it.files.length:'')+'</div>'+(it.prod&&it.prod.n?'<div class="mu">📦 '+E([it.prod.n,it.prod.b,it.prod.m].filter(Boolean).join(' · '))+'</div>':'')+'</div>'}).join(''):'<div class="card mu">No client requirements recorded yet.</div>'}
  $('#view').innerHTML='<div class="card"><div class="row sp"><b>🎯 Client Requirements & Provisions</b><button class="p" data-act="crqnew" style="flex:0;white-space:nowrap">➕ New</button></div><div class="mu" style="margin-top:4px">Record what the client asked for (provisions, products, special work) once. The app reminds you at the right construction stage and records when it is done.</div><label>Site</label><select id="crq_site"><option value="">All sites</option>'+sites.map(n=>'<option value="'+E(n)+'"'+(n===CRQ.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select></div>'+
   '<div class="row" style="flex-wrap:wrap;margin-top:8px">'+[['todo','🔔 To do ('+(c('missed')+c('now')+c('soon'))+')'],['items','🗂 All requirements'],['done','✅ Done ('+c('done')+')']].map(x=>'<button data-act="crqsub" data-s="'+x[0]+'" class="'+(sub===x[0]?'p':'')+'">'+x[1]+'</button>').join('')+'</div>'+
   (sub==='todo'&&(c('missed')||c('now'))?'<div class="mu" style="margin:6px 2px">🔴 '+c('missed')+' missed · 🟠 '+c('now')+' do now · 🔵 '+c('soon')+' coming up</div>':'')+body;
  const sl=$('#crq_site');if(sl)sl.onchange=()=>{CRQ.site=sl.value;vCreq()};
}
function crView(id){
  const it=(S.crq||[]).find(q=>q.id===id);if(!it)return;document.querySelectorAll('.ov.crv').forEach(o=>o.remove());
  const p=it.prod||{},pl=[['Product',p.n],['Brand',p.b],['Model / size / colour',p.m],['Qty',p.q]].filter(x=>x[1]);
  const steps=(it.steps||[]).map(s=>{const f=CRF[crFlag(it,s)];return '<div style="margin-top:6px;padding:8px;border-radius:10px;border-left:4px solid '+f[2]+';background:var(--bg2,rgba(127,127,127,.12))"><div class="row sp"><b>'+E(CRW[s.w]||'During')+' · '+E(s.st)+'</b><span class="mu" style="flex:0;white-space:nowrap">'+f[0]+' '+E(f[1])+'</span></div><div>'+E(s.t)+'</div>'+(s.done?'<div class="mu">✅ '+E(s.dName||'')+' · '+E(sbTime(s.dTs))+(s.dNote?'<br>'+E(s.dNote):'')+'</div>'+cpImgs(s.dPh):'')+'<div class="row" style="margin-top:6px">'+(s.done?'<button data-act="crqundo" data-id="'+E(it.id)+'" data-sid="'+E(s.id)+'">↩ Undo</button>':'<button class="p" data-act="crqdone" data-id="'+E(it.id)+'" data-sid="'+E(s.id)+'">✔ Mark done</button>')+'</div></div>'}).join('');
  const d=document.createElement('div');d.className='ov crv';
  d.innerHTML='<div class="card" style="max-width:520px"><b>🎯 '+E(it.no||'')+' · '+E(it.title)+'</b><div class="mu" style="margin-top:4px">'+(it.site?''+E(siteLbl(it.site)):'')+(it.area?' · '+E(it.area):'')+(it.cat?' · '+E(it.cat):'')+'</div><div class="mu">Asked '+(it.told?E(dFmt(it.told)):'')+(it.via?' · by '+E(it.via):'')+' · recorded by '+E(it.byName||'')+'</div>'+(it.note?'<div style="white-space:pre-wrap;word-break:break-word;margin-top:8px">🗣 '+E(it.note)+'</div>':'')+(pl.length?'<div class="sc" style="margin-top:8px"><table>'+pl.map(x=>'<tr><td class="mu">'+E(x[0])+'</td><td>'+E(String(x[1]))+'</td></tr>').join('')+'</table></div>':'')+cpImgs(it.photos)+((it.files||[]).length?'<div class="row" style="flex-wrap:wrap;margin-top:6px">'+it.files.map((f,i)=>'<button data-act="crqfile" data-id="'+E(it.id)+'" data-fi="'+i+'">📎 '+E(f.name)+'</button>').join('')+'</div>':'')+'<div style="margin-top:10px"><b>Stage-wise work</b>'+steps+'</div><div class="row" style="flex-wrap:wrap;margin-top:12px"><button data-act="crqedit" data-id="'+E(it.id)+'">✏ Edit</button>'+(isA()?'<button data-act="crqdel" data-id="'+E(it.id)+'" style="color:#c62828">🗑 Delete</button>':'')+'</div><button id="crx" style="width:100%;margin-top:8px">Close</button></div>';
  document.body.appendChild(d);d.querySelector('#crx').onclick=()=>d.remove();ibPhFill();
}
function crForm(it){
  const stg=crStages(),ST=(it&&it.steps)||[];
  const row=s=>'<div class="crr" data-sid="'+E(s.id||'')+'" style="margin-top:6px;padding:6px;border:1px solid #8884;border-radius:8px"><select class="crs">'+stg.map(n=>'<option'+(n===s.st?' selected':'')+'>'+E(n)+'</option>').join('')+'</select><select class="crw">'+Object.keys(CRW).map(k=>'<option value="'+k+'"'+((s.w||'during')===k?' selected':'')+'>'+CRW[k]+' this stage</option>').join('')+'</select><input class="crt" placeholder="What must be done" value="'+E(s.t||'')+'"><button type="button" class="crxr" style="color:#c62828">✖ remove step</button></div>';
  const d=ovx('<b>'+(it?'✏ Edit requirement':'🎯 New client requirement')+'</b>'+(it?'':'<label>Start from a ready template</label><select id="cq_tp"><option value="">— Custom (no template) —</option>'+CRTPL.map((t,i)=>'<option value="'+i+'">'+E(t.n)+'</option>').join('')+'</select>')+'<label>Site</label>'+siteSel('cq_s',it?it.site:'')+'<label>Requirement (what client asked)</label><input id="cq_h" value="'+E(it?it.title:'')+'" placeholder="e.g. Wall clock with EB connection in hall"><label>Room / area</label><input id="cq_a" value="'+E(it?it.area||'':'')+'" placeholder="e.g. Hall – north wall"><label>Category</label><select id="cq_c">'+CRC.map(c=>'<option'+(it&&it.cat===c?' selected':'')+'>'+c+'</option>').join('')+'</select><label>Client\'s words / expectation / technical info</label><textarea id="cq_n" rows="3">'+E(it?it.note||'':'')+'</textarea><label>Asked on</label><input type="date" id="cq_d" value="'+E(it?it.told||today():today())+'"><label>Asked by (client name / via)</label><input id="cq_v" value="'+E(it?it.via||'':'')+'" placeholder="e.g. Mr. Kumar on site visit"><label>📦 Product (if client chose one)</label><input id="cq_pn" value="'+E(it&&it.prod?it.prod.n||'':'')+'" placeholder="Product name"><input id="cq_pb" value="'+E(it&&it.prod?it.prod.b||'':'')+'" placeholder="Brand"><input id="cq_pm" value="'+E(it&&it.prod?it.prod.m||'':'')+'" placeholder="Model / size / colour"><input id="cq_pq" value="'+E(it&&it.prod?it.prod.q||'':'')+'" placeholder="Qty"><label>Photos of product / reference (max 4)</label><input type="file" id="cq_ph" accept="image/*" multiple><label>Files – catalogue / drawing / PDF (max 8 MB each)</label><input type="file" id="cq_fl" multiple><label>🏗 Stage-wise work</label><div id="cq_st">'+(ST.length?ST.map(row).join(''):row({st:stg[0],w:'during',t:''}))+'</div><button type="button" id="cq_add" style="margin-top:6px">➕ Add another stage step</button>',it?'Save changes':'Save requirement',async d=>{
    const g=k=>d.querySelector('#cq_'+k).value.trim(),h=g('h');
    if(h.length<3){note('Write the requirement',1);return false}
    const steps=[...d.querySelectorAll('.crr')].map(r=>{const id=r.dataset.sid||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)),old=ST.find(s=>s.id===id)||{};return Object.assign({},old,{id,st:r.querySelector('.crs').value,w:r.querySelector('.crw').value,t:r.querySelector('.crt').value.trim()})}).filter(s=>s.t);
    if(!steps.length){note('Add at least one stage step',1);return false}
    try{
      note('Saving…');const ph=await cpUp(d.querySelector('#cq_ph').files),fl=d.querySelector('#cq_fl').files,fs=fl&&fl.length?await dpaUp([...fl].slice(0,3)):[];
      const id=it?it.id:'cq'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),mx=(S.crq||[]).reduce((m,x)=>Math.max(m,parseInt(String(x.no||'').replace(/\D/g,''))||0),0);
      const rec=Object.assign({},it||{},{id,no:it?it.no:'CR-'+String(mx+1).padStart(4,'0'),site:g('s'),title:h,area:g('a'),cat:g('c'),note:g('n'),told:g('d'),via:g('v'),prod:{n:g('pn'),b:g('pb'),m:g('pm'),q:g('pq')},photos:((it&&it.photos)||[]).concat(ph),files:((it&&it.files)||[]).concat(fs),steps,by:it?it.by:S.me.id,byName:it?it.byName:chMe(),ts:it?it.ts:Date.now()});
      await S.db.collection('crq').doc(id).set(rec);note('Saved '+rec.no+' – '+steps.length+' step(s)');
      setTimeout(()=>{if(S.tab==='creq')vCreq();if(document.querySelector('.ov.crv'))crView(id)},200);
    }catch(e){note('Could not save: '+(e.code||e.message),1);return false}
    return true;
  });
  const box=d.querySelector('#cq_st');
  d.querySelector('#cq_add').onclick=()=>box.insertAdjacentHTML('beforeend',row({st:stg[0],w:'during',t:''}));
  box.onclick=e=>{const b=e.target.closest('.crxr');if(b&&box.querySelectorAll('.crr').length>1)b.closest('.crr').remove()};
  const tp=d.querySelector('#cq_tp');if(tp)tp.onchange=()=>{const t=CRTPL[+tp.value];if(!t)return;if(!d.querySelector('#cq_h').value.trim())d.querySelector('#cq_h').value=t.n;d.querySelector('#cq_c').value=t.c;box.innerHTML=t.s.map(x=>row({st:x[0],w:x[1],t:x[2]})).join('')};
}
async function crqAct(a,b){
  if(a==='crqsub'){CRQ.sub=b.dataset.s;vCreq();return}
  if(S.role==='viewer')return;
  if(a==='crqnew'){crForm();return}
  const it=(S.crq||[]).find(q=>q.id===b.dataset.id);if(!it)return;
  const sv=async(o,m)=>{try{const n=Object.assign({},it,o);await S.db.collection('crq').doc(it.id).set(n);Object.assign(it,o);note(m);setTimeout(()=>{if(S.tab==='creq')vCreq();if(document.querySelector('.ov.crv'))crView(it.id)},150);return true}catch(e){note('Could not save: '+(e.code||e.message),1);return false}};
  if(a==='crqview'){crView(it.id);return}
  if(a==='crqedit'){document.querySelectorAll('.ov.crv').forEach(o=>o.remove());crForm(it);return}
  if(a==='crqfile'){const f=(it.files||[])[+b.dataset.fi];if(f)dpaView({files:it.files},+b.dataset.fi);return}
  if(a==='crqdel'){if(!isA())return;if(!(await cf('Delete '+it.no+' permanently?')))return;try{await S.db.collection('crq').doc(it.id).delete();document.querySelectorAll('.ov.crv').forEach(o=>o.remove());note('Deleted');if(S.tab==='creq')vCreq()}catch(e){note('Could not delete: '+(e.code||e.message),1)}return}
  const s=(it.steps||[]).find(q=>q.id===b.dataset.sid);if(!s)return;
  if(a==='crqundo'){if(!(await cf('Mark this step as NOT done?')))return;await sv({steps:it.steps.map(q=>q.id===s.id?Object.assign({},q,{done:false,dTs:0,dBy:'',dName:'',dNote:'',dPh:[]}):q)},'Moved back to pending');return}
  if(a==='crqdone'){
    ovx('<b>✔ Confirm work done</b><div class="mu">'+E(it.title)+'<br>'+E(CRW[s.w]||'')+' '+E(s.st)+' – '+E(s.t)+'</div><label>Note (where / what was done)</label><textarea id="cd_n" rows="2" placeholder="e.g. Conduit + box fixed at 4.5 ft height, hall north wall"></textarea><label>Photo proof (optional, max 4)</label><input type="file" id="cd_p" accept="image/*" multiple>','Yes, it is done',async d=>{
      let ph=[];try{const fl=d.querySelector('#cd_p').files;if(fl&&fl.length){note('Uploading photos…');ph=await cpUp(fl)}}catch(e){note('Photo failed: '+(e.message||e.code),1);return false}
      return await sv({steps:it.steps.map(q=>q.id===s.id?Object.assign({},q,{done:true,dTs:Date.now(),dBy:S.me.id,dName:chMe(),dNote:d.querySelector('#cd_n').value.trim(),dPh:ph}):q)},'Marked done ✔');
    });return}
}

