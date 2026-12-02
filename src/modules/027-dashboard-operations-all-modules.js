/* ================= DASHBOARD – OPERATIONS (all modules) ================= */
function dsRunning(){return siteNames().filter(n=>((S.sinfo[skey(n)]||{}).status||'Running')==='Running')}
function dsAttn(){
  const L=[],A=isA(),keys=tabKeys(),has=k=>keys.includes(k),fin=A||pm('fin');
  const add=(sev,ic,tx,site,act,attrs)=>L.push({sev,ic,tx,site,act,attrs:attrs||''});
  const run=dsRunning(),all=siteNames();
  all.forEach(n=>{
    const H=hubStats(n),sa=' data-s="'+E(n)+'"',run1=run.includes(n);
    if(H.tasks_overdue&&has('tasks'))add('r','⏰',H.tasks_overdue+' task(s) overdue',n,'hubgo',sa+' data-m="tasks"');
    if(H.checklist_issues&&has('checklist'))add('r','⚠',H.checklist_issues+' checklist issue(s) today',n,'hubgo',sa+' data-m="checklist"');
    if(run1&&has('dwr')){
      const s=H.client_report_today,r=dwGet(n,today());
      if(s==='none')add('o','📣','Today\'s client report not made',n,'hubgo',sa+' data-m="dwr"');
      else if(s==='rejected')add('o','↩','Client report sent back – needs correction',n,'hubgo',sa+' data-m="dwr"');
      else if(s==='pending'&&A)add('o','⏳','Client report waiting for your approval',n,'hubgo',sa+' data-m="dwr"');
      else if(s==='approved'&&r&&!dwSent(r))add('o','📲','Approved report not sent to client',n,'hubgo',sa+' data-m="dwr"');
    }
    if(H.stages_behind)add('o','📅',H.stages_behind+' stage(s) behind plan',n,'hubopen',sa);
    if(H.open_orders&&has('po'))add('o','🛒',H.open_orders+' order(s) to receive',n,'hubgo',sa+' data-m="po"');
  });
  if(A||has('tasks')){const v=canAllot()?S.tk.filter(t=>tkVis(t)&&tkSt(t).status==='done').length:0;if(v)add('o','✔',v+' task(s) done – waiting for your verification','','dashgo',' data-m="tasks" data-p="verify"')}
  if(has('store')){const n=stLowCount();if(n)add('o','📦',n+' store item(s) below minimum stock','','dashgo',' data-m="store" data-p="low"')}
  if(A){
    chqDue().forEach(c=>add(c.od?'r':'o','🧾',(c.od?'Cheque date passed – update status: ':'Cheque due '+(c.dd===0?'today':'in '+c.dd+' day(s)')+': ')+(c.vendor||'')+' ₹'+R(c.amt)+' ('+(c.bank||'')+' '+(c.no||'')+')','','dashgo',' data-m="accounts" data-p="chq"'));
    const p=pendCount();if(p)add('o','✅',p+' voucher / order change request(s) pending','','dashgo',' data-m="req"');
    const l=S.lreq.filter(r=>r.status==='pending').length+S.ctreq.filter(r=>r.status==='pending').length;if(l)add('o','👷',l+' labour / contractor request(s) pending','','dashgo',' data-m="labour"');
    const c=S.clreqs.filter(r=>r.status==='pending').length;if(c)add('o','💸',c+' claim(s) pending','','dashgo',' data-m="claims"');
    const sp=S.sreq.filter(r=>r.status==='pending').length;if(sp)add('o','📋',sp+' specification request(s) pending','','dashgo',' data-m="sites"');
  }
  L.sort((a,b)=>(a.sev==='r'?0:1)-(b.sev==='r'?0:1));
  return L;
}
let _dsc=[0,0];const dsCount=()=>{const t=Date.now();if(t-_dsc[0]<3000)return _dsc[1];let n=0;try{n=dsAttn().length}catch(e){}_dsc=[t,n];return n};
function dsFeed(){
  const F=[],sv=n=>n?' · '+n:'';
  S.te.filter(e=>e.k==='done').forEach(e=>{const t=S.tk.find(x=>x.id===e.task);if(t&&tkVis(t))F.push({ts:e.ts,ic:'✔',tx:'Task done: '+t.t,site:t.site,by:e.n||nameOf(e.by)})});
  S.dwr.forEach(r=>{F.push({ts:r.ts||0,ic:'📣',tx:'Client report '+({draft:'saved',pending:'submitted',approved:'approved',rejected:'sent back'}[dwState(r)]||''),site:r.site,by:r.editBy||r.byName});});
  const byD={};S.gal.forEach(g=>{const k=g.site+'|'+(g.day||isoD(new Date(g.ts)));(byD[k]=byD[k]||{ts:0,n:0,site:g.site,by:g.byName});byD[k].n++;byD[k].ts=Math.max(byD[k].ts,g.ts||0)});
  Object.values(byD).forEach(x=>F.push({ts:x.ts,ic:'🖼',tx:x.n+' photo(s) added',site:x.site,by:x.by}));
  S.stx.forEach(t=>F.push({ts:t.ts||0,ic:t.type==='out'?'📤':t.type==='in'?'📥':'🔢',tx:(t.type==='out'?'Issued ':t.type==='in'?'Stock in ':'Count: ')+t.qty+' '+(t.unit||'')+' '+t.iname,site:t.site||'',by:t.byName}));
  vis().forEach(v=>{const ts=v.ts||new Date((v.date||'')+'T12:00:00').getTime();if(ts)F.push({ts,ic:'🧾',tx:'Voucher '+v.no+' – '+(v.vendor||''),site:v.site,by:v.by})});
  S.ckp.forEach(p=>{const n=Object.keys(p.st||{}).length;if(n)F.push({ts:Math.max(0,...Object.values(p.st).map(x=>x.ts||0)),ic:'📋',tx:'Checklist updated ('+n+' item(s) marked)',site:p.site,by:''})});
  return F.filter(x=>x.ts).sort((a,b)=>b.ts-a.ts).slice(0,14);
}
function vDashOps(){
  const A=isA(),fin=A||pm('dsh'),run=dsRunning(),d=today(),keys=tabKeys(),H=run.map(hubStats);
  const sum=k=>H.reduce((t,x)=>t+(x[k]||0),0);
  const attn=dsAttn(),red=attn.filter(x=>x.sev==='r').length;
  const heads=S.ls.filter(x=>x.date===d).reduce((t,x)=>t+shc(x).heads,0);
  const rpt=run.filter(n=>{const s=dwState(dwGet(n,d));return s==='approved'||s==='pending'}).length,sent=run.filter(n=>{const r=dwGet(n,d);return r&&dwState(r)==='approved'&&dwSent(r)}).length;
  const avgP=(()=>{const a=H.filter(x=>x.progress_percent!=null);return a.length?Math.round(a.reduce((t,x)=>t+x.progress_percent,0)/a.length):null})();
  const k=(lb,v,sub,cls,m)=>'<button class="tile" '+(m?'data-act="dashgo" data-m="'+m+'"':'')+' style="min-height:78px"><b style="font-size:22px;font-family:var(--ser);'+(cls==='r'?'color:var(--rd)':cls==='g'?'color:var(--gr)':'')+'">'+v+'</b><b style="font-size:12px">'+lb+'</b><small>'+sub+'</small></button>';
  let h='<div class="card"><div class="row sp"><b>🏗 Work dashboard</b><span class="mu" style="flex:0;white-space:nowrap">'+E(dFmt(d))+'</span></div><div class="mu">Live status of every running site and module.</div></div>';
  h+='<div class="tiles" style="margin-top:10px">'+
    k('Running sites',run.length,'of '+siteNames().length+' sites','',keys.includes('sites')?'sites':'')+
    k('Needs attention',attn.length,red?red+' urgent':'all clear',red?'r':attn.length?'':'g','')+
    k('Open tasks',sum('tasks_open'),sum('tasks_overdue')?sum('tasks_overdue')+' overdue':'none overdue',sum('tasks_overdue')?'r':'',keys.includes('tasks')?'tasks':'')+
    k('Checklist issues',sum('checklist_issues'),'today, all sites',sum('checklist_issues')?'r':'g',keys.includes('checklist')?'checklist':'')+
    (keys.includes('dwr')?k('Client reports',rpt+'/'+run.length,'made today · '+sent+' sent',rpt<run.length?'':'g','dwr'):'')+
    k('Labour today',heads,'man-days entered','',keys.includes('labour')?'labour':'')+
    (keys.includes('store')?k('Low stock',stLowCount(),'store items','' ,'store'):'')+
    (keys.includes('po')?k('Orders to receive',sum('open_orders'),'ordered, not received','' ,'po'):'')+
    k('Avg progress',avgP==null?'–':avgP+'%','running sites with a plan','','')+
  '</div>';
  h+='<div class="card" style="margin-top:10px"><div class="row sp"><b>🔔 Needs attention</b><span class="mu" style="flex:0">'+attn.length+'</span></div>'+
    (attn.length?attn.slice(0,25).map(x=>'<div class="rr" data-act="'+x.act+'"'+x.attrs+' style="cursor:pointer"><span>'+x.ic+' <b>'+E(sD(x.site||'All sites'))+'</b><small style="'+(x.sev==='r'?'color:var(--rd)':'')+'">'+E(x.tx)+'</small></span><span class="mu" style="flex:0">›</span></div>').join('')+(attn.length>25?'<div class="mu" style="text-align:center">+'+(attn.length-25)+' more</div>':''):'<div class="ok" style="margin-top:8px">✓ Nothing needs attention right now.</div>')+'</div>';
  h+='<div class="card"><b>🏗 Site-wise status</b>'+(run.length?run.map((n,i)=>{const x=H[i],rs=x.client_report_today,rl={none:'Report ✗',draft:'Report draft',pending:'Report ⏳',approved:'Report ✓',rejected:'Report ↩'}[rs];
    return'<div style="border-top:1px solid var(--ln);margin-top:8px;padding-top:8px;cursor:pointer" data-act="hubopen" data-s="'+E(n)+'"><div class="row sp"><b>'+E(n)+'</b><span class="mu" style="flex:0;white-space:nowrap">'+(x.progress_percent==null?'No plan':x.progress_percent+'% built')+'</span></div>'+
    (x.progress_percent!=null?'<div class="bar"><i style="width:'+x.progress_percent+'%"></i></div>':'')+
    '<div class="row" style="margin-top:6px;gap:5px"><span class="b '+(x.tasks_overdue?'Unpaid':'Paid')+'" style="flex:0;white-space:nowrap">📌 '+x.tasks_open+' open'+(x.tasks_overdue?' · '+x.tasks_overdue+' late':'')+'</span><span class="b '+(x.checklist_issues?'Unpaid':'Paid')+'" style="flex:0;white-space:nowrap">📋 '+x.checklist_technical+'%'+(x.checklist_issues?' · ⚠'+x.checklist_issues:'')+'</span><span class="b '+(rs==='approved'?'Paid':rs==='none'?'Unpaid':'Partial')+'" style="flex:0;white-space:nowrap">📣 '+rl.replace('Report ','')+'</span>'+(fin?'<span class="b Partial" style="flex:0;white-space:nowrap">₹ '+R(x.voucher_balance)+' due</span>':'')+'</div></div>'}).join(''):'<div class="mu" style="margin-top:6px">No running sites.</div>')+'</div>';
  const F=dsFeed();
  h+='<div class="card"><b>🕒 Recent activity</b>'+(F.length?F.map(x=>'<div class="rr"><span>'+x.ic+' '+E(x.tx)+'<small>'+E((x.site?x.site+' · ':'')+(x.by||'')+(x.by||x.site?' · ':'')+tkTm(x.ts))+'</small></span></div>').join(''):'<div class="mu" style="margin-top:6px">No activity yet.</div>')+'</div>';
  $('#view').innerHTML=dashTabs()+h;
}
