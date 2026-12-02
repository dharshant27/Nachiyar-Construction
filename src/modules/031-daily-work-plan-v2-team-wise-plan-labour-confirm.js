/* ===== Daily Work Plan v2: team-wise plan -> labour confirmation -> start/done/cancel (with reason) -> client update ===== */
S.wp=[];const WP={d:'',f:'all'};
const WPTEAMS=[['🧱','Mason / Building'],['⚡','Electrical'],['🚿','Plumbing'],['🪚','Carpenter'],['🔲','Tiles / Granite'],['🎨','Painting'],['⛓','Steel / Bar bending'],['🏗','Centering / Shuttering'],['🤝','Contractor'],['🛠','Other']];
const WPREAS=['Labour did not come','Material not available','Plan changed – other team came','Rain / weather','Client request','Machine / equipment issue','Other'];
const WPST={planned:['Planned','#c97a00'],confirmed:['Labour confirmed','#1565c0'],started:['In progress','#2e7d32'],done:['Completed','#2e7d32'],cancelled:['Cancelled','#c62828'],off:['No work','#777']};
const wpN=s=>low(String(s||'')).replace(/\b(mr|mrs|ms|site|nagar|nagar)\b\.?/g,'').replace(/[^a-z0-9]/g,'');
function wpLev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function wpMatch(txt){
  const k=wpN(txt);if(k.length<3)return'';let best='',bs=99;
  siteNames().forEach(n=>{[wpN(n),wpN(siteAddr(n)||'')].forEach(c=>{if(c.length<3)return;let s=99;if(c===k)s=0;else if(c.length>=4&&k.length>=4&&(c.includes(k)||k.includes(c)))s=1;else{const d=wpLev(c,k);if(d<=Math.max(1,Math.floor(Math.min(c.length,k.length)/5)))s=1+d}if(s<bs){bs=s;best=n}})});
  return best;
}
function wpGuess(t){t=low(t);
  if(/electr|wiring|conduit|switch|light|eb\b/.test(t))return'Electrical';if(/plumb|pipe|sump|septic|tank|bathroom|\bcp\b/.test(t))return'Plumbing';if(/carpent|door|frame|window|cupboard|cupboard|wood|plywood/.test(t))return'Carpenter';
  if(/tile|granite|marble|floor finish|flooring/.test(t))return'Tiles / Granite';if(/paint|putty|primer|emulsion/.test(t))return'Painting';if(/rebar|steel|bar bend|\brcc\b.*bar|lintel rebar/.test(t))return'Steel / Bar bending';
  if(/shutter|centering|deshuter|de-shut|column shoe|concrete|slab/.test(t))return'Centering / Shuttering';if(/brick|mason|plaster|block|kappi|demolition|soil|cuddap|consolidation|elevation|wall/.test(t))return'Mason / Building';return'Other'}
function wpParse(t){
  const out=[];String(t||'').split(/\r?\n/).forEach(l=>{l=l.replace(/\*/g,'').trim();if(!l)return;const m=l.match(/^(.+?)\s+[-–—:]\s+(.+)$/)||l.match(/^([^-–—:]{2,40}?)\s*[-–—:]\s*(.+)$/);
    if(m)out.push({raw:m[1].trim(),text:m[2].trim()});else if(out.length)out[out.length-1].text+=' '+l});
  return out.map(o=>Object.assign(o,{site:wpMatch(o.raw),team:wpGuess(o.text)}));
}
const wpDay=()=>WP.d||today();
const wpNow=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const wpTm=t=>t?new Date(t).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false}):'';
const wpNorm=e=>Object.assign({team:'General',who:'',lab:0,status:e.off?'off':'planned',reason:'',note:''},e,{text:e.text||''});
const wpTl=x=>x.team+(x.who?' ('+x.who+')':'');
const wpIc=t=>{const f=WPTEAMS.find(q=>q[1]===t);return f?f[0]:'🛠'};
function wpEnt(d,site){return(S.wp||[]).filter(x=>x.date===d&&(!site||low(x.site)===low(site))).map(wpNorm)}
async function wpPut(e){await S.db.collection('wplan').doc(e.id).set(e);S.wp=(S.wp||[]).filter(x=>x.id!==e.id).concat([e])}
const wpNewId=()=>'wi'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function wpBase(site,team,who,text,lab,d){const ts=Date.now();return{id:wpNewId(),date:d||wpDay(),site,team,who:who||'',text,lab:num(lab),status:'planned',late:(d||wpDay())===today()&&wpNow()>=600,byId:S.me.id,byName:S.me.name,ts,tPlan:ts}}
function wpOver(e){return e.date===today()&&e.status==='planned'&&wpNow()>=630}
function wpEntHtml(x){
  const st=WPST[x.status]||WPST.planned,over=wpOver(x),open=x.date<today()&&['planned','confirmed','started'].includes(x.status);
  const meta=[x.lab?'👷 Labour '+x.lab:'','planned by '+E(x.byName||'')+(x.tPlan?' '+wpTm(x.tPlan):''),x.tConf?'confirmed '+wpTm(x.tConf)+(x.bConf?' by '+E(x.bConf):''):'',x.tStart?'started '+wpTm(x.tStart):'',x.tDone?'done '+wpTm(x.tDone):'',x.late?'➕ added later':''].filter(Boolean).join(' · ');
  const B=(k,l,c)=>'<button data-act="wpa" data-k="'+k+'" data-id="'+E(x.id)+'" '+(c?'class="'+c+'" ':'')+'style="flex:0;white-space:nowrap;min-height:34px;padding:4px 10px">'+l+'</button>';
  let b='';
  if(x.status==='planned')b=B('conf','✅ Labour came – Confirm','p')+B('can','✖ Cancel');
  else if(x.status==='confirmed')b=B('start','▶ Started','p')+B('can','✖ Cancel');
  else if(x.status==='started')b=B('done','✔ Done','p')+B('can','✖ Cancel');
  else b=B('reopen','↩ Reopen');
  b+=B('edit','✏')+((isA()||x.byId===S.me.id)?B('del','🗑'):'');
  return'<div style="border-top:1px solid #8884;padding:8px 0"><div class="row sp" style="flex-wrap:nowrap"><b>'+wpIc(x.team)+' '+E(wpTl(x))+'</b><span style="flex:0;white-space:nowrap;color:'+st[1]+';font-weight:700">'+st[0]+'</span></div>'+
   (x.status==='off'?'':'<div style="margin-top:2px">'+E(x.text)+'</div>')+(x.status==='cancelled'?'<div style="color:#c62828;margin-top:2px">❌ Reason: '+E(x.reason||'-')+(x.note?' – '+E(x.note):'')+(x.moved?' · moved to tomorrow':'')+'</div>':'')+(x.status==='off'&&x.reason?'<div class="mu">'+E(x.reason)+'</div>':'')+
   (over?'<div style="color:#c62828;font-weight:700;margin-top:2px">⚠ 10:30 passed – did the labour come? Confirm or cancel</div>':'')+(open?'<div style="color:#c97a00;margin-top:2px">⚠ Not closed – mark Done or Cancel</div>':'')+
   '<div class="mu" style="margin-top:2px">'+meta+'</div><div class="row" style="margin-top:6px;flex-wrap:wrap;gap:6px">'+b+'</div></div>';
}
function vWplan(){
  const d=wpDay(),all=wpEnt(d),flt=WP.f,pass=x=>flt==='all'||(flt==='conf'&&(wpOver(x)||x.status==='planned'))||(flt==='run'&&['confirmed','started'].includes(x.status))||(flt==='done'&&x.status==='done')||(flt==='can'&&x.status==='cancelled');
  const cnt=k=>all.filter(x=>x.status===k).length,m=wpNow(),isT=d===today();
  const ph=!isT?'':m<420?'Planning opens at 7:00':m<600?'🟢 Planning time (till 10:00)':m<630?'🟡 Confirm labour (till 10:30)':'🔴 After 10:30 – pending ones need a decision';
  const sites=[...new Set(all.map(x=>x.site))].sort((a,b)=>String(a).localeCompare(b)),names=siteNames(),without=names.filter(n=>!all.some(x=>low(x.site)===low(n)));
  const chip=(k,l)=>'<button data-act="wpf" data-k="'+k+'" class="'+(flt===k?'on':'')+'" style="white-space:nowrap">'+l+'</button>';
  let h='<div class="card"><div class="row sp"><button data-act="wpd" data-n="-1" style="flex:0">‹</button><b>📋 Daily Work Plan · '+E(dFmt(d))+(isT?' <span class="mu">(today)</span>':d>today()?' <span class="mu">(plan ahead)</span>':'')+'</b><button data-act="wpd" data-n="1" style="flex:0">›</button></div>'+
   (ph?'<div class="mu" style="margin-top:4px">'+ph+'</div>':'')+
   '<div class="mu" style="margin-top:4px">Planned '+cnt('planned')+' · Confirmed '+cnt('confirmed')+' · In progress '+cnt('started')+' · Done '+cnt('done')+' · Cancelled '+cnt('cancelled')+'</div>'+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="p" data-act="wpe">➕ Add team work</button><button data-act="wpp">📝 Paste WhatsApp</button><button data-act="wps">📲 Share all</button>'+(d!==today()?'<button data-act="wpt" style="flex:0">Today</button>':'')+'</div>'+
   '<div class="pr" style="margin-top:8px;flex-wrap:wrap">'+chip('all','All')+chip('conf','⚠ To confirm')+chip('run','▶ Running')+chip('done','✔ Done')+chip('can','❌ Cancelled')+'</div></div>';
  let shown=0;
  sites.forEach(s=>{const L=all.filter(x=>low(x.site)===low(s)&&pass(x)).sort((a,b)=>(a.tPlan||0)-(b.tPlan||0));if(!L.length)return;shown++;
    h+='<div class="card"><div class="row sp"><b>'+E(sD(s))+'</b><div class="row" style="flex:0;gap:6px"><button data-act="wpe" data-s="'+E(s)+'" style="flex:0;white-space:nowrap">➕ Team</button><button data-act="wpc" data-s="'+E(s)+'" style="flex:0;white-space:nowrap">📣 Client</button></div></div>'+L.map(wpEntHtml).join('')+'</div>'});
  if(!shown)h+='<div class="card mu">'+(all.length?'Nothing in this filter.':'No work planned for this day yet. Tap “➕ Add team work”, or paste the WhatsApp update.')+'</div>';
  if(flt==='all'&&without.length)h+='<div class="card"><b>No plan yet</b><div class="mu">Tap a site to add a team’s work.</div><div class="pr" style="flex-wrap:wrap;margin-top:6px">'+without.map(n=>'<button data-act="wpe" data-s="'+E(n)+'">'+E(n)+'</button>').join('')+'</div></div>';
  $('#view').innerHTML=h;
}
function wpIcon(st){return{planned:'⏳',confirmed:'👷',started:'▶',done:'✅',cancelled:'❌',off:'⏸'}[st]||''}
function wpText(){const d=wpDay(),all=wpEnt(d),sites=[...new Set(all.map(x=>x.site))].sort();let t='*Daily Site Work Plan – '+dFmt(d)+'*\n';
  sites.forEach(s=>{t+='\n*'+s+'*\n'+all.filter(x=>low(x.site)===low(s)).map(x=>wpIcon(x.status)+' '+wpTl(x)+(x.status==='off'?' – no work':' – '+x.text)+(x.status==='cancelled'?' [Cancelled: '+x.reason+(x.note?' – '+x.note:'')+']':x.status==='done'?' [Done]':x.status==='started'?' [In progress]':x.status==='confirmed'?' [Labour confirmed]':'')).join('\n')+'\n'});
  if(!sites.length)t+='\nNo plan entered.';return t}
function wpClientText(site,d){
  const co=(S.cp&&S.cp.name)||'Nachiyar Construction',ent=wpEnt(d,site),run=ent.filter(x=>['confirmed','started','done'].includes(x.status)),pend=ent.filter(x=>x.status==='planned'),can=ent.filter(x=>x.status==='cancelled'),tm=wpEnt(dAdd(d,1),site).filter(x=>['planned','confirmed'].includes(x.status));
  let t='*'+co+' – Daily Work Update*\nSite: '+sD(site)+'\nDate: '+dFmt(d)+'\n';
  if(!ent.length||ent.every(x=>x.status==='off'))t+='\nNo work today.'+((ent[0]&&ent[0].reason)?' ('+ent[0].reason+')':'')+'\n';
  if(run.length)t+='\n✅ *Work today*\n'+run.map(x=>'• '+wpTl(x)+' – '+x.text+' → '+({done:'Completed',started:'In progress',confirmed:'Labour on site'}[x.status])).join('\n')+'\n';
  if(pend.length)t+='\n⏳ *Planned – not started yet*\n'+pend.map(x=>'• '+wpTl(x)+' – '+x.text).join('\n')+'\n';
  if(can.length)t+='\n❌ *Not done today*\n'+can.map(x=>'• '+wpTl(x)+' – '+x.text+'\n   Reason: '+x.reason+(x.note?' – '+x.note:'')+(x.moved?' (moved to tomorrow)':'')).join('\n')+'\n';
  if(tm.length)t+='\n📅 *Tomorrow’s plan*\n'+tm.map(x=>'• '+wpTl(x)+' – '+x.text).join('\n')+'\n';
  return t.trim();
}
function wpOverlay(html){const o=document.createElement('div');o.className='ov';o.innerHTML=html;document.body.appendChild(o);return o}
function wpForm(site,id){
  const x=id?wpNorm((S.wp||[]).find(q=>q.id===id)||{}):null,names=siteNames(),ts=WPTEAMS.map(q=>q[1]);if(x&&!ts.includes(x.team))ts.push(x.team);
  const cn=[...new Set((S.ct||[]).map(c=>c.name).filter(Boolean))],sel=x?x.site:site||'';
  const o=wpOverlay('<div class="card" style="max-width:520px;width:100%;max-height:92vh;overflow:auto"><div class="row sp"><b>'+(x?'✏ Edit work':'➕ Add team work')+' · '+E(dFmt(x?x.date:wpDay()))+'</b><button id="wpx" style="flex:0;white-space:nowrap">✕</button></div>'+
   '<label>Site</label><select id="wf_s"><option value="">Choose site…</option>'+names.concat(x&&!names.includes(x.site)?[x.site]:[]).map(n=>'<option value="'+E(n)+'"'+(low(n)===low(sel)?' selected':'')+'>'+E(n)+'</option>').join('')+'</select>'+
   '<label>Team</label><select id="wf_t">'+ts.map(t=>'<option'+(x&&x.team===t?' selected':'')+'>'+E(t)+'</option>').join('')+'</select>'+
   '<label>Team / contractor name (optional)</label><input id="wf_w" list="wf_dl" value="'+E(x?x.who:'')+'" placeholder="e.g. Murugan electrical"><datalist id="wf_dl">'+cn.map(n=>'<option value="'+E(n)+'">').join('')+'</datalist>'+
   '<label>Work to do</label><textarea id="wf_x" rows="3" placeholder="e.g. Conduit marking, first floor">'+E(x?x.text:'')+'</textarea>'+
   '<label>Labour expected (number)</label><input id="wf_l" type="number" inputmode="numeric" min="0" value="'+(x&&x.lab?x.lab:'')+'">'+
   '<div class="mu" style="margin-top:6px">Fix the plan by 10:00. If the labour has not arrived by 10:30, cancel it with a reason.</div>'+
   '<div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="p" id="wf_ok">Save</button>'+(x?'':'<button id="wf_more">Save & add another</button>')+'</div></div>');
  const save=async more=>{const s=o.querySelector('#wf_s').value,t=o.querySelector('#wf_t').value,w=o.querySelector('#wf_w').value.trim(),tx=o.querySelector('#wf_x').value.trim(),l=o.querySelector('#wf_l').value;
    if(!s)return note('Choose the site',1);if(!tx)return note('Type the work',1);
    try{if(x){await wpPut(Object.assign({},x,{site:s,team:t,who:w,text:tx,lab:num(l)}))}else await wpPut(wpBase(s,t,w,tx,l));note('Saved');
      if(more){o.querySelector('#wf_x').value='';o.querySelector('#wf_w').value='';o.querySelector('#wf_l').value='';o.querySelector('#wf_x').focus()}else{o.remove();vWplan()}}catch(er){note('Could not save: '+(er.code||er.message),1)}};
  o.addEventListener('click',e=>{const id2=e.target.id;if(e.target===o||id2==='wpx')o.remove();else if(id2==='wf_ok')save(false);else if(id2==='wf_more')save(true)});
}
function wpCancel(x){
  const o=wpOverlay('<div class="card" style="max-width:520px;width:100%"><div class="row sp"><b>✖ Cancel work</b><button id="wpx" style="flex:0;white-space:nowrap">✕</button></div><div class="mu">'+E(wpTl(x))+' – '+E(x.text)+'</div>'+
   '<label>Reason (required)</label><select id="wc_r"><option value="">Choose reason…</option>'+WPREAS.map(r=>'<option>'+E(r)+'</option>').join('')+'</select><label>Details (optional)</label><input id="wc_n" placeholder="e.g. Electrician sick, coming tomorrow">'+
   '<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="wc_m" style="width:auto"> Move this work to tomorrow</label>'+
   '<div class="row" style="margin-top:10px"><button class="p" id="wc_ok">Cancel this work</button></div></div>');
  o.addEventListener('click',async e=>{const id2=e.target.id;if(e.target===o||id2==='wpx'){o.remove();return}
    if(id2==='wc_ok'){const r=o.querySelector('#wc_r').value,n=o.querySelector('#wc_n').value.trim(),mv=o.querySelector('#wc_m').checked;if(!r)return note('Choose the reason',1);
      try{const t=Date.now();await wpPut(Object.assign({},x,{status:'cancelled',reason:r,note:n,tCan:t,bCan:S.me.name,moved:mv}));
        if(mv){const nb=wpBase(x.site,x.team,x.who,x.text,x.lab,dAdd(x.date,1));nb.from=x.id;nb.note='Moved from '+dFmt(x.date)+' ('+r+')';await wpPut(nb)}
        o.remove();note(mv?'Cancelled and moved to tomorrow':'Cancelled');vWplan()}catch(er){note('Could not save: '+(er.code||er.message),1)}}});
}
async function wpAction(k,id){
  const x=(S.wp||[]).find(q=>q.id===id);if(!x)return;const e=wpNorm(x),t=Date.now();
  try{
    if(k==='conf'){await wpPut(Object.assign({},e,{status:'confirmed',tConf:t,bConf:S.me.name}));note('Labour confirmed')}
    else if(k==='start'){await wpPut(Object.assign({},e,{status:'started',tStart:t,bStart:S.me.name,tConf:e.tConf||t,bConf:e.bConf||S.me.name}));note('Work started')}
    else if(k==='done'){await wpPut(Object.assign({},e,{status:'done',tDone:t,bDone:S.me.name}));note('Marked done')}
    else if(k==='can')return wpCancel(e);
    else if(k==='reopen'){await wpPut(Object.assign({},e,{status:'planned',reason:'',note:e.note,moved:false}));note('Back to planned')}
    else if(k==='edit')return wpForm('',id);
    else if(k==='del'){if(!(await cf('Delete this plan entry?')))return;await S.db.collection('wplan').doc(id).delete();S.wp=S.wp.filter(q=>q.id!==id)}
    vWplan();
  }catch(er){note('Could not save: '+(er.code||er.message),1)}
}
function wpPaste(){
  let rows=null;const o=wpOverlay('');
  const draw=()=>{const names=siteNames(),ts=WPTEAMS.map(q=>q[1]);
    o.innerHTML='<div class="card" style="max-width:560px;width:100%;max-height:92vh;overflow:auto"><div class="row sp"><b>📝 Paste WhatsApp update</b><button id="wpx" style="flex:0;white-space:nowrap">✕</button></div><div class="mu">One line per site, like “Kochadai - Elevation work”. Site and team are matched for you – change if wrong. Entries are for '+E(dFmt(wpDay()))+'.</div>'+
    (rows?rows.map((r,i)=>'<div class="card" style="margin-top:8px"><div class="mu">“'+E(r.raw)+'”</div><select data-pi="'+i+'"><option value="">❓ Choose site</option>'+names.map(n=>'<option value="'+E(n)+'"'+(n===r.site?' selected':'')+'>'+E(n)+'</option>').join('')+'</select><select data-pq="'+i+'">'+ts.map(t=>'<option'+(t===r.team?' selected':'')+'>'+E(t)+'</option>').join('')+'</select><input data-pt="'+i+'" value="'+E(r.text)+'"></div>').join('')+'<div class="row" style="margin-top:10px"><button class="p" id="wpok">Save '+rows.length+' line(s)</button><button id="wpbk">Back</button></div>'
    :'<textarea id="wpta" rows="9" placeholder="Karupayurani - Door frame fixing&#10;Thanakankullam - soil consolidation work&#10;Kochadai - Elevation work"></textarea><button class="p" id="wpgo" style="width:100%;margin-top:8px">Next – check sites</button>')+'</div>'};
  draw();
  o.addEventListener('change',e=>{const t=e.target;if(t.dataset.pi!=null)rows[+t.dataset.pi].site=t.value;if(t.dataset.pq!=null)rows[+t.dataset.pq].team=t.value});
  o.addEventListener('input',e=>{const t=e.target;if(t.dataset.pt!=null)rows[+t.dataset.pt].text=t.value});
  o.addEventListener('click',async e=>{const id=e.target.id;if(e.target===o||id==='wpx'){o.remove();return}
    if(id==='wpgo'){const r=wpParse(o.querySelector('#wpta').value);if(!r.length)return note('Nothing to read – use “site - work” lines',1);rows=r;draw()}
    else if(id==='wpbk'){rows=null;draw()}
    else if(id==='wpok'){const ok=rows.filter(r=>r.site&&r.text.trim()),bad=rows.length-ok.length;
      if(bad&&!(await cf(bad+' line(s) have no site or text and will be skipped. Continue?')))return;
      try{for(const r of ok)await wpPut(wpBase(r.site,r.team,'',r.text.trim(),0));o.remove();note(ok.length+' entr'+(ok.length===1?'y':'ies')+' saved');vWplan()}catch(er){note('Could not save: '+(er.code||er.message),1)}}});
}
function wpShareBox(title,t,pdfFn){
  const o=wpOverlay('<div class="card" style="max-width:540px;width:100%;max-height:92vh;overflow:auto"><div class="row sp"><b>'+title+'</b><button id="wpx" style="flex:0;white-space:nowrap">✕</button></div><div class="mu">You can edit the text before sharing.</div><textarea id="wpc" rows="14">'+E(t)+'</textarea><div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="p" id="wpsh">📲 Share (WhatsApp)</button><button id="wpcp">📋 Copy</button>'+(pdfFn?'<button id="wppd">📄 PDF</button>':'')+'</div></div>');
  o.addEventListener('click',async e=>{const id=e.target.id,v=()=>o.querySelector('#wpc').value;if(e.target===o||id==='wpx'){o.remove();return}
    if(id==='wpsh'){try{if(!navigator.share)throw 0;await navigator.share({text:v()})}catch(er){if(er&&er.name==='AbortError')return;o.querySelector('#wpc').select();note('Copy the selected text and paste it in WhatsApp',1)}}
    else if(id==='wpcp'){const a=o.querySelector('#wpc');a.select();try{await navigator.clipboard.writeText(v());note('Copied')}catch(er){try{document.execCommand('copy');note('Copied')}catch(x){note('Press and hold to copy',1)}}}
    else if(id==='wppd')pdfFn()});
}
function wpClient(site){
  const d=wpDay(),ent=wpEnt(d,site);
  wpShareBox('📣 Client update · '+E(sD(site)),wpClientText(site,d),async()=>{
    const rows=ent.map(x=>[wpTl(x),x.text||'-',(WPST[x.status]||WPST.planned)[0]+(x.status==='cancelled'?' – '+x.reason+(x.note?' ('+x.note+')':''):'')]);
    if(!rows.length)return note('No work entries for this site/day',1);
    note('Making PDF…');await repPdf(['Team','Work','Status'],rows,'Site: '+sD(site)+'   Date: '+dFmt(d),'DAILY WORK UPDATE - '+site,'work_update_'+low(site).replace(/\W+/g,'_')+'_'+d+'.pdf')});
}
function wpAct(a,b){
  if(a==='wpd'){WP.d=dAdd(wpDay(),+b.dataset.n);vWplan()}
  else if(a==='wpt'){WP.d='';vWplan()}
  else if(a==='wpf'){WP.f=b.dataset.k;vWplan()}
  else if(a==='wpe')wpForm(b.dataset.s||'');
  else if(a==='wpa')wpAction(b.dataset.k,b.dataset.id);
  else if(a==='wpp')wpPaste();
  else if(a==='wps')wpShareBox('📲 Share plan',wpText());
  else if(a==='wpc')wpClient(b.dataset.s);
  else if(a==='wph'){go('wplan')}
}
function wpHome(){
  try{if(S.role==='viewer'||isCl()||S.off)return'';const d=today(),L=wpEnt(d),n=k=>L.filter(x=>x.status===k).length,over=L.filter(wpOver).length;
    return'<button class="tile" data-act="wph" style="width:100%;min-height:64px;text-align:left;margin-top:10px'+(over?';border-left:4px solid var(--rd)':'')+'"><small>📋 Today’s work plan</small><b style="font-size:17px">'+(L.length?'Planned '+n('planned')+' · Running '+(n('confirmed')+n('started'))+' · Done '+n('done')+' · Cancelled '+n('cancelled'):'Not planned yet')+'</b>'+(over?'<small style="color:var(--rd)">⚠ '+over+' not confirmed after 10:30</small>':'<small>Tap to plan / confirm</small>')+'</button>'
  }catch(e){return''}
}
function wpNotes(add){
  try{if(S.role==='viewer'||isCl()||!S.me.id)return;const d=today(),L=wpEnt(d).filter(wpOver);if(L.length)add('r','📋',L.length+' work plan(s) not confirmed after 10:30','Labour came? '+L.slice(0,3).map(x=>sD(x.site)+' – '+wpTl(x)).join(', '),'tab',' data-t="wplan"','wp1:'+d)}catch(e){}
}

function dashTabs(){const s=S.dv.sub;return'<div class="pr" style="margin-top:10px"><button data-act="dsub" data-k="ops" class="'+(s==='ops'?'on':'')+'">🏗 Work</button><button data-act="dsub" data-k="pay" class="'+(s==='pay'?'on':'')+'">💰 Payments</button>'+((isA()||pm('fin'))?'<button data-act="dsub" data-k="chart" class="'+(s==='chart'?'on':'')+'">📊 Charts</button>':'')+'</div>'}
function vDash(){if(S.dv.sub==='chart'&&(isA()||pm('dsh'))){vDashCharts();return}if(S.dv.sub==='pay'){vDashPay();$('#view').insertAdjacentHTML('afterbegin',dashTabs())}else vDashOps()}
function dashGo(b){
  const m=b.dataset.m,p=b.dataset.p;
  if(m==='tasks'){S.tkv.f={who:canAllot()?'all':'mine',st:p==='verify'?'done':'open',site:'',day:'all'};S.tkv.sel=null;S.tkv.form=null}
  else if(m==='store'){S.st.sub='stock';S.st.low=p==='low'}
  else if(m==='accounts'&&(p==='chq'||p==='rb')){S.ac.sub=p}
  else if(m==='dwr'){S.dw.date=today();S.dw.sub=isA()?'ap':'rep';S.dw.fk=''}
  go(m);
}

/* ---- site location / map ---- */
const okUrl=u=>/^https?:\/\/[^\s<>"']+$/i.test(u||'');
function parseLL(t){
  t=String(t||'');let m=t.match(/@(-?\d{1,3}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)/)||t.match(/[?&](?:q|query|ll|destination)=(-?\d{1,3}(?:\.\d+)?)(?:,|%2C)\s*(-?\d{1,3}(?:\.\d+)?)/i)||t.match(/!3d(-?\d{1,3}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/)||t.match(/^\s*(-?\d{1,3}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if(!m)return null;const a=+m[1],b=+m[2];return Math.abs(a)<=90&&Math.abs(b)<=180?{lat:a,lng:b}:null;
}
function siteMap(inf){
  inf=inf||{};const ll=(inf.lat!==undefined&&inf.lat!==''&&inf.lng!==undefined&&inf.lng!=='')?inf.lat+','+inf.lng:'';
  let open=okUrl(inf.mapLink)?inf.mapLink:ll?'https://www.google.com/maps/search/?api=1&query='+ll:inf.address?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(inf.address):'';
  const dir=ll?'https://www.google.com/maps/dir/?api=1&destination='+ll:inf.address?'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(inf.address):'';
  return{open,dir,ll,pinned:!!(okUrl(inf.mapLink)||ll)};
}
function shLoc(site,k,inf){
  const A=isA(),M=siteMap(inf);
  if(S.sh.edit==='lc'&&A)return'<div class="card" id="lcfm"><div class="sec">📍 Location – '+E(site)+'</div><div class="mu" style="margin-top:6px">Google Maps app-ல் இடத்தைத் திறந்து → Share → Copy link → கீழே paste செய்யுங்கள். Coordinates-ம் தரலாம் (உதா: 9.9252, 78.1198).</div>'+
  '<label>Google Maps link</label><input id="lc_link" inputmode="url" placeholder="https://maps.app.goo.gl/…" value="'+E(inf.mapLink||'')+'">'+
  '<label>Coordinates (latitude, longitude) – optional</label><input id="lc_ll" placeholder="9.9252, 78.1198" value="'+E(M.ll?M.ll.replace(',',', '):'')+'">'+
  '<label>Landmark / how to reach</label><textarea id="lc_land" rows="3" placeholder="e.g. Opposite to temple, 2nd cross street">'+E(inf.landmark||'')+'</textarea>'+
  '<div class="row" style="margin-top:12px"><button class="p" data-act="shlcsave">💾 Save location</button><button data-act="shcancel">Cancel</button></div></div>';
  return'<div class="card"><div class="row sp"><b>📍 Site location</b>'+(A?'<button data-act="shlcedit" style="flex:0;white-space:nowrap">✏️ '+(M.pinned||inf.landmark?'Edit':'Add')+'</button>':'')+'</div>'+
  (M.pinned||inf.address||inf.landmark?'<div class="tot">'+(inf.address?'<div class="tl"><span>Address</span><b style="text-align:right">'+E(inf.address)+'</b></div>':'')+(M.ll?'<div class="tl"><span>Coordinates</span><b style="text-align:right">'+E(M.ll.replace(',',', '))+'</b></div>':'')+(inf.landmark?'<div class="mu" style="margin-top:6px">'+E(inf.landmark)+'</div>':'')+'</div>':'<div class="mu" style="margin-top:6px">'+(A?'Map location not added yet. Tap Add to pin it.':'Admin has not pinned the location yet.')+'</div>')+
  (M.open?'<div class="pr"><a class="ab p" href="'+E(M.open)+'" target="_blank" rel="noopener" style="flex:1;width:100%">🗺 Open in Maps</a>'+(M.dir?'<a class="ab g" href="'+E(M.dir)+'" target="_blank" rel="noopener" style="flex:1;width:100%">🧭 Directions</a>':'')+'</div><div class="pr"><button data-act="ccopy" data-v="'+E(M.open)+'">📋 Copy map link</button>'+(M.ll?'<button data-act="ccopy" data-v="'+E(M.ll.replace(',',', '))+'">📋 Copy coordinates</button>':'')+'</div>'+(M.pinned?'':'<div class="mu" style="margin-top:6px">Showing a search by address – pin an exact spot for accuracy.</div>'):'')+
  '</div>';
}
async function shSaveLoc(){
  const site=S.sh.site,g=id=>(($('#lc_'+id)||{}).value||'').trim();
  let link=g('link'),ll=g('ll'),land=g('land');
  if(link&&!okUrl(link))return note('Map link must start with http:// or https://',1);
  let p=ll?parseLL(ll):null;if(ll&&!p)return note('Coordinates look wrong – use: 9.9252, 78.1198',1);
  if(!p&&link)p=parseLL(link);
  const inf=S.sinfo[skey(site)]||{};
  const rec=Object.assign({},inf,{name:site,mapLink:link,lat:p?p.lat:'',lng:p?p.lng:'',landmark:land,ts:Date.now(),by:S.me.name});
  try{await S.db.collection('sites').doc(skey(site)).set(rec);S.sh.edit=null;note('Location saved');vSites()}catch(e){note('Could not save: '+(e.code||e.message),1)}
}
/* ---- drawings ---- */
function shDocs(site,k){
  const H=S.sh,A=isA();
  const all=S.sdocs.filter(d=>d.key===k),L=all.filter(d=>!H.cat||d.cat===H.cat).sort((a,b)=>(b.ts||0)-(a.ts||0));
  const cats=[...new Set(all.map(d=>d.cat))];
  return(A?'<div class="card"><b>⬆ Upload drawing / document</b>'+(S.as?'<div class="g2"><div><label>Category</label><select id="dc_cat">'+DCATS.map(c=>'<option>'+c+'</option>').join('')+'</select></div><div><label>Revision / note</label><input id="dc_rev" placeholder="e.g. Rev 2 – 12 Nov"></div></div><label>Title (optional – file name is used if empty)</label><input id="dc_title"><label for="dcf" class="fb" style="margin-top:8px">⬆ Choose PDF / image</label><input id="dcf" type="file" accept="application/pdf,image/*" multiple class="fh"><div id="dcs" class="mu" style="margin-top:6px'+(S.dcBad?';color:var(--rd)':'')+'">'+E(S.dcMsg||'PDF or image, up to 20 MB each.')+'</div>':'<div class="mu" style="color:var(--rd)">File upload is not available in this view (needs Editor access to the app).</div>')+'</div>':'')+
  (cats.length?'<div class="row" style="margin-top:9px"><button data-act="shcat" data-c="" class="'+(!H.cat?'p':'')+'" style="flex:0;white-space:nowrap">All ('+all.length+')</button>'+cats.map(c=>'<button data-act="shcat" data-c="'+E(c)+'" class="'+(H.cat===c?'p':'')+'" style="flex:0;white-space:nowrap">'+E(c)+'</button>').join('')+'</div>':'')+
  (L.length?L.map(d=>{const pdf=/pdf/i.test(d.type||d.name||'');return'<div class="card" data-doc="'+E(d.id)+'"'+(S.dcNew===d.id?' style="border:2px solid var(--ac)"':'')+'><div class="row sp"><b>'+(S.dcNew===d.id?'🆕 ':'')+(pdf?'📄 ':'🖼 ')+E(d.title)+'</b><span class="b po-approved" style="flex:0;white-space:nowrap">'+E(d.cat)+'</span></div><div class="mu">'+(d.rev?E(d.rev)+' · ':'')+E(d.name||'')+' · '+fsize(d.size||0)+' · '+E(new Date(d.ts||0).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}))+' · '+E(d.by||'')+'</div><div class="row" style="margin-top:6px"><button class="p" data-act="dcopen" style="flex:1">'+(pdf?'📖 Open':'🖼 View')+'</button><button data-act="dcdl">⬇ Download</button>'+(A?'<button class="d" data-act="dcdel">Delete</button>':'')+'</div></div>'}).join(''):'<div class="card mu">No drawings for this site yet.'+(A?' Upload the plan, elevation and other drawings above.':'')+'</div>');
}
async function upBlob(f){
  const n=String(f.name||'').toLowerCase(),M={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',jfif:'image/jpeg',webp:'image/webp',gif:'image/gif',svg:'image/svg+xml',mp4:'video/mp4',mov:'video/quicktime',csv:'text/csv',txt:'text/plain',json:'application/json',md:'text/markdown'};
  let t=M[(n.match(/\.([a-z0-9]+)$/)||[])[1]];
  if(!t){try{const h=new Uint8Array(await f.slice(0,8).arrayBuffer()),a=String.fromCharCode.apply(null,h);if(a.indexOf('%PDF')===0)t='application/pdf';else if(h[0]===0x89&&a.slice(1,4)==='PNG')t='image/png';else if(h[0]===0xFF&&h[1]===0xD8)t='image/jpeg'}catch(e){}}
  if(!t)t=f.type||'application/octet-stream';
  if(f.type===t)return f;
  try{return new Blob([f],{type:t})}catch(e){return f}
}
async function dcUpload(files){
  const site=S.sh.site,k=skey(site),st=(t,bad)=>{S.dcMsg=t;S.dcBad=!!bad;const e=$('#dcs');if(e){e.textContent=t;e.style.color=bad?'var(--rd)':''}};
  if(!S.as)return note('Upload not available in this view',1);
  if(S.dcBusy)return note('Please wait – the previous upload is still running',1);
  const g=id=>(($('#'+id)||{}).value||'').trim(),cat=g('dc_cat'),rev=g('dc_rev'),title=g('dc_title');
  S.dcBusy=1;let ok=0,bad=0;const n=files.length;
  try{
  for(let i=0;i<n;i++){
    const f=files[i],tag=n>1?' ('+(i+1)+'/'+n+')':'';
    if(f.size>20*1048576){bad++;st('✖ '+f.name+': larger than 20 MB',1);note(f.name+' is larger than 20 MB',1);continue}
    st('⏳ Uploading '+f.name+' · '+fsize(f.size)+tag+' – please wait, do not close…');
    try{
      let bl=null,r=null,chunk=null;
      try{
        bl=await upBlob(f);const up=S.as.upload(bl);
        r=await Promise.race([up,new Promise((_,rj)=>setTimeout(()=>rj(Object.assign(new Error('Upload is taking too long – check the network and try again'),{code:'timeout'})),180000))]);
        if(!r||!r.id)throw new Error('Upload did not return a file id – try again');
      }catch(e1){
        if((e1&&e1.code)==='timeout'||f.size>DPMAX)throw e1;
        st('⏳ Saving '+f.name+' in the safe store…');
        const fm=await dpaUp([f]);chunk=fm[0];r={id:'',sizeBytes:f.size,contentType:chunk.type};
      }
      const id='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
      const rec={id,site,key:k,cat,rev,title:(n===1&&title)||f.name.replace(/\.[^.]+$/,''),assetId:r.id||'',url:r.url||'',chunk:chunk||null,name:f.name,type:r.contentType||(bl&&bl.type)||f.type||'',size:r.sizeBytes||f.size,by:S.me.name,ts:Date.now()};
      st('💾 Saving '+f.name+'…');
      await S.db.collection('sitedocs').doc(id).set(rec);
      S.dcLoc=(S.dcLoc||[]).concat([rec]);S.sdocs=(S.sdocs||[]).filter(x=>x.id!==id).concat([rec]);S.dcNew=id;
      ok++;S.sh.cat='';vSites();
    }catch(e){bad++;st('✖ Failed: '+f.name+' – '+(e.code||e.message),1);note('Upload failed: '+(e.code||e.message),1)}
  }
  }finally{S.dcBusy=0}
  if(ok){st('✔ '+ok+' file(s) uploaded'+(bad?' · '+bad+' failed':'')+' – see the list below');note(ok+' file(s) uploaded');if($('#dc_title'))$('#dc_title').value='';try{const e=document.querySelector('[data-doc="'+S.dcNew+'"]');if(e)e.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}}
}
async function dcUrl(d){
  if(d.chunk){window.DCBU=window.DCBU||{};const k=d.chunk.id;if(!DCBU[k])DCBU[k]=URL.createObjectURL(await dpaBlob(d.chunk));return DCBU[k]}
  if(d.url)return d.url;
  try{if(S.as&&S.as.list){const r=await S.as.list(),x=((r&&r.assets)||[]).find(a=>a.id===d.assetId);if(x&&x.url)return x.url}}catch(e){}
  return '/_blob/'+d.assetId;
}
async function dcOpen(d){
  note('Opening…');let u;
  try{u=await dcUrl(d)}catch(e){return note((e&&e.message)||'Could not open the file',1)}
  const pdf=/pdf/i.test(d.type||d.name||'');
  if(pdf){pdfView(d.title||d.name||'PDF',d.cat||'',async()=>{if(d.chunk){const bl=await dpaBlob(d.chunk);return new Uint8Array(await bl.arrayBuffer())}const r=await fetch(u);if(!r.ok)throw new Error('File not reachable ('+r.status+')');return new Uint8Array(await r.arrayBuffer())},()=>dcDownload(d));return}
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML='<div class="card" style="max-width:720px;width:100%"><div class="row sp"><b style="word-break:break-all">'+E(d.title||d.name||'')+'</b><button id="dvx" style="flex:0;white-space:nowrap">✕ Close</button></div>'+
    (pdf?'<iframe id="dvf" src="'+E(u)+'" style="width:100%;height:68vh;border:0;border-radius:8px;margin-top:8px;background:#fff"></iframe>':'<div style="margin-top:8px;text-align:center"><img src="'+E(u)+'" alt="" style="max-width:100%;max-height:68vh;border-radius:8px"></div>')+
    '<div class="row" style="margin-top:8px"><a class="ab" href="'+E(u)+'" target="_blank" rel="noopener" style="flex:1;width:100%">↗ Open in browser</a></div><div class="mu" style="margin-top:6px">If the file does not show here, tap “Open in browser” or use Download.</div></div>';
  document.body.appendChild(ov);ov.querySelector('#dvx').onclick=()=>ov.remove();
}
async function dcDownload(d){
  if(d.chunk){try{const bl=await dpaBlob(d.chunk);if(!S.dl)return note('Saving files is not available in this view',1);await S.dl.save({filename:d.name||(d.title+'.pdf'),data:bl});return note('Download ready')}catch(e){if(e&&e.code==='declined')return;return note((e&&e.message)||'Could not save the file',1)}}
  const u=await dcUrl(d);
  if(!S.dl){window.open(u,'_blank');return note('Opened in browser – save from there')}
  try{note('Preparing download…');const r=await fetch(u);if(!r.ok)throw 0;const b=await r.blob();await S.dl.save({filename:d.name||(d.title+'.pdf'),data:b});note('Download ready')}
  catch(e){if(e&&e.code==='declined')return;try{window.open(u,'_blank')}catch(_){}note('Direct download failed – opened in browser instead',1)}
}
async function dcDelete(d){
  if(!(await cf('Delete "'+d.title+'"?')))return;
  try{await S.db.collection('sitedocs').doc(d.id).delete();S.dcLoc=(S.dcLoc||[]).filter(x=>x.id!==d.id);S.sdocs=(S.sdocs||[]).filter(x=>x.id!==d.id);vSites();try{if(d.chunk){for(let i=0;i<d.chunk.n;i++)S.db.collection('dpf').doc(d.chunk.id+'_'+i).delete().catch(()=>{})}else if(S.as&&d.assetId)await S.as.delete(d.assetId)}catch(e){}note('Deleted')}catch(e){note('Failed: '+(e.code||e.message),1)}
}
/* ---- specifications ---- */
const spRow=r=>{r=r||{};return'<div class="it spr"><div class="row"><input class="pc" list="spc" placeholder="Category" value="'+E(r.c||'')+'" style="max-width:140px"><input class="pi" placeholder="Item (e.g. Cement)" value="'+E(r.i||'')+'"><button class="d" data-act="sprm" style="flex:0">✕</button></div><div class="g2"><div><label>Specification / grade</label><input class="ps" value="'+E(r.s||'')+'"></div><div><label>Brand</label><input class="pb" value="'+E(r.b||'')+'"></div></div><div class="g2"><div><label>Size / dimension</label><input class="pd" value="'+E(r.d||'')+'"></div><div><label>Remarks</label><input class="pr" value="'+E(r.r||'')+'"></div></div></div>'};
function shSpec(site,k){
  const H=S.sh,A=isA(),rows=(S.sspec[k]||{rows:[]}).rows,canG=A||(pm('spec')&&pm('sites')),inf0=S.sinfo[k]||{};
  if(H.sped&&H.guide&&canG)return shGuide(site,k,rows);
  if(H.sped){
    return'<div class="card" id="spfm"><b>✏️ Edit specifications – '+E(site)+'</b><datalist id="spc">'+SPCATS.map(c=>'<option value="'+c+'">').join('')+'</datalist>'+
    '<div class="row" style="margin-top:8px"><button class="g" data-act="sptpl">📑 Load standard list</button><button data-act="sppaste">📋 Paste from Excel</button><button data-act="spcopy">⎘ Copy from another site</button></div></div>'+
    '<div id="sprows">'+(H.sped.length?H.sped:[{}]).map(spRow).join('')+'</div><button class="g" data-act="spadd" style="margin-top:8px;width:100%">＋ Add row</button>'+
    '<div class="row" style="margin-top:12px"><button class="p" data-act="spsave">💾 Save specifications</button><button data-act="spcancel">Cancel</button></div>';
  }
  const q=low(H.q2||''),L=rows.filter(r=>!q||low([r.c,r.i,r.s,r.b,r.d,r.r].join(' ')).includes(q));
  const groups=[];L.forEach(r=>{let g=groups.find(x=>x.c===(r.c||'Other'));if(!g)groups.push(g={c:r.c||'Other',r:[]});g.r.push(r)});
  return cvSpecCard(site)+'<div class="card"><div class="row sp"><b>📋 Specifications – '+E(site)+'</b></div><input id="spq" placeholder="🔎 Search specification" value="'+E(H.q2||'')+'" style="margin-top:8px"><div class="row" style="margin-top:8px">'+(canG?'<button class="p" data-act="spguide">📝 '+(A?'Guided entry':'Fill specification')+'</button>':'')+(A?'<button data-act="spedit">✏️ Edit rows / Excel</button>':'')+'<button data-act="spcsv">⬇ Excel (CSV)</button></div></div>'+pkCard(site,k,inf0,rows)+spReqCard(k,rows)+
  (groups.length?groups.map(g=>'<div class="card"><b>'+E(g.c)+'</b><div class="sc"><table><tr><th>Item</th><th>Specification</th><th>Brand</th><th>Size</th><th>Remarks</th></tr>'+g.r.map(r=>'<tr><td><b>'+E(r.i)+'</b></td><td>'+E(r.s)+'</td><td>'+E(r.b)+'</td><td>'+E(r.d)+'</td><td>'+E(r.r)+'</td></tr>').join('')+'</table></div></div>').join(''):'<div class="card mu">'+(rows.length?'No match.':'No specifications yet.'+(canG?' Tap “'+(A?'Guided entry':'Fill specification')+'” to enter the full house specification step by step'+(A?', or use Edit rows to paste from Excel.':'.'):''))+'</div>');
}
function spCollect(){return $$('#sprows .spr').map(r=>({c:r.querySelector('.pc').value.trim(),i:r.querySelector('.pi').value.trim(),s:r.querySelector('.ps').value.trim(),b:r.querySelector('.pb').value.trim(),d:r.querySelector('.pd').value.trim(),r:r.querySelector('.pr').value.trim()}))}
async function spSave(){
  const site=S.sh.site,rows=spCollect().filter(r=>r.i||r.s||r.b||r.d);
  if(JSON.stringify(rows).length>200000)return note('Too much data – remove some rows',1);
  try{await S.db.collection('sitespec').doc(skey(site)).set({site,rows,ts:Date.now(),by:S.me.name});S.sh.sped=null;note('Specifications saved');vSites()}catch(e){note('Could not save: '+(e.code||e.message),1)}
}
function spPasteDlg(){
  const d=document.createElement('div');d.className='ov';
  d.innerHTML='<div class="card" style="max-width:520px"><b>Paste from Excel</b><div class="mu">Copy rows in Excel (columns: Category, Item, Specification, Brand, Size, Remarks) and paste here.</div><textarea id="pst" rows="9" style="margin-top:6px"></textarea><div class="row" style="margin-top:10px"><button class="p" id="pok">Add rows</button><button id="pno">Cancel</button></div></div>';
  document.body.appendChild(d);d.querySelector('#pno').onclick=()=>d.remove();
  d.querySelector('#pok').onclick=()=>{
    const lines=d.querySelector('#pst').value.split(/\r?\n/).filter(l=>l.trim());
    const out=lines.map(l=>{const c=l.includes('\t')?l.split('\t'):l.split(',');return{c:(c[0]||'').trim(),i:(c[1]||'').trim(),s:(c[2]||'').trim(),b:(c[3]||'').trim(),d:(c[4]||'').trim(),r:(c[5]||'').trim()}}).filter(r=>r.i||r.s).filter(r=>!/^category$/i.test(r.c));
    d.remove();if(!out.length)return note('Nothing to add',1);
    S.sh.sped=spCollect().filter(r=>r.i||r.s||r.b||r.d).concat(out);vSites();note(out.length+' row(s) added – press Save');
  };
}
async function spCopy(){
  const here=low(S.sh.site),opts=Object.values(S.sspec).filter(x=>low(x.site)!==here&&x.rows&&x.rows.length);
  if(!opts.length)return note('No other site has specifications yet',1);
  const d=document.createElement('div');d.className='ov';
  d.innerHTML='<div class="card"><b>Copy specifications from</b><select id="cps" style="margin-top:8px">'+opts.map(x=>'<option value="'+E(skey(x.site))+'">'+E(sD(x.site))+' ('+x.rows.length+' rows)</option>').join('')+'</select><div class="mu">Rows are added to the list below; edit what differs, then Save.</div><div class="row" style="margin-top:10px"><button class="p" id="cok">Copy</button><button id="cno">Cancel</button></div></div>';
  document.body.appendChild(d);d.querySelector('#cno').onclick=()=>d.remove();
  d.querySelector('#cok').onclick=()=>{const x=S.sspec[d.querySelector('#cps').value];d.remove();if(!x)return;S.sh.sped=spCollect().filter(r=>r.i||r.s||r.b||r.d).concat(clone(x.rows));vSites();note('Copied – edit and Save')};
}
async function spCsv(){
  if(!S.dl)return note('Download not available here',1);
  const rows=(S.sspec[skey(S.sh.site)]||{rows:[]}).rows;
  const data='﻿'+[['Category','Item','Specification','Brand','Size','Remarks']].concat(rows.map(r=>[r.c,r.i,r.s,r.b,r.d,r.r])).map(r=>r.map(x=>'"'+String(x||'').replace(/"/g,'""')+'"').join(',')).join('\n');
  try{await S.dl.save({filename:'specs_'+S.sh.site.replace(/[^A-Za-z0-9]+/g,'_')+'_'+today()+'.csv',data})}catch(e){if(e.code!=='declined')note('Download failed: '+(e.code||e.message),1)}
}

