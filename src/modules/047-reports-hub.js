/* ================= REPORTS HUB ================= */
S.rv={id:'',f:{site:'',from:'',to:'',q:''}};
const RPG=[
 ['💼 Money & payments','fin',[['pay_out','Payments made'],['oexp','Expenses (site / office / other)'],['head','Spending by head'],['site_cost','Site-wise cost & paid'],['party_out','Outstanding by party'],['monthly','Month-wise summary'],['mode','Payments by mode']]],
 ['🧾 Purchases & vendors','fin',[['vch','Purchase vouchers (group & filter)'],['vend_bal','Vendor balances summary'],['vend_pay','Vendor payments made'],['mat','Material-wise purchase'],['po','Purchase orders'],['chq','Cheque register']]],
 ['👷 Labour & contractors','fin',[['lab_day','Daily labour & site expenses'],['lab_pay','Weekly labour payments'],['ct_sum','Contractor summary'],['ct_stmt','Contractor statement – day by day (one contractor)'],['ct_week','Contractor pay sheet – Saturday (daily-basis)'],['ct_acct','Contractor account – wages, advance, paid'],['ct_site','Contractor × site (daily-basis)'],['ct_all','Contractor – total due (daily + stage)'],['ct_stage','Stage-wise contract payments (site-wise)'],['ct_pay','Contractor payments']]],
 ['🏗 Site activity','all',[['dwr','Daily work reports'],['visits','Site visits & travel time'],['ck','Checklist results'],['store','Store room movements'],['indent','Material indents'],['latt','Labour attendance (daily)'],['store_rec','Store: purchased vs received vs issued'],['phototl','Site photo timeline'],['gantt','Stage timeline (planned vs actual)']]],
 ['📌 Tasks & people','all',[['tasks','Task list'],['task_by','Tasks by person'],['claims','Claims & expenses'],['cl_pet','Petrol allowance – paid & pending'],['cl_exp','Daily expenses – paid & not paid'],['cl_person','Claims – person-wise to pay'],['cl_stmt','Staff statement – one person (petrol + expenses)'],['petty','Petty cash'],['leave','Leave & overtime'],['wq','Work requests'],['apr','Pending approvals']]],
 ['🧠 Smart insights','fin',[['budget','Site budget vs actual'],['age','Vendor ageing (how long unpaid)'],['fcast','Payments due – next 30 days'],['gst','GST summary'],['vdue','Vendor bills due (credit days)']]],
 ['💰 Client billing & profit','fin',[['profit','Site profit'],['cxs','Suspense – client expenses (site-wise)'],['cxl','Suspense ledger – paid for client (date-wise)'],['cvar','Variations & extra works register'],['cvsite','Site-wise variation summary'],['pnl','Profit & loss – month wise'],['daybook','Day book (cash & bank in / out)'],['payroll','Staff payroll sheet'],['bstm','Bank / UPI payments applied'],['ctret','Contractor retention & TDS'],['cbill','Client stage bills']]],
 ['🛡 Quality, safety & assets','all',[['snag','Snag / punch list'],['safe','Safety log'],['eqp','Tools & machinery'],['docx','Documents & expiry'],['lead','Enquiries & follow-ups'],['warr','Handover & warranty'],['capr','Client approvals'],['quot','Quotations']]],
 ['🛠 Management tools','adm',[['score','Staff scorecard'],['day','Day summary (share on WhatsApp)'],['audit','Activity log (who changed what)'],['backup','💾 Full data backup (download)']]]
];
const rpCan=g=>g==='all'||(g==='adm'?isA():(isA()||pm('rpt')));
const rpName=id=>{for(const g of RPG)for(const x of g[2])if(x[0]===id)return x[1];return'Report'};
const rpDay=ts=>ts?new Date(ts).toISOString().slice(0,10):'';
const sbOf=site=>(S.sb||[]).find(b=>low(b.site)===low(site));
function sbRows(){
  const cost={},paid={};try{acEntries().forEach(e=>{const k=low(e.site||'');if(!k)return;cost[k]=(cost[k]||0)+e.cost;paid[k]=(paid[k]||0)+e.paid})}catch(e){}
  const names=new Map();(S.sb||[]).forEach(b=>names.set(low(b.site),b.site));Object.keys(cost).forEach(k=>{if(!names.has(k)){const n=siteNames().find(x=>low(x)===k);if(n)names.set(k,n)}});
  return[...names.entries()].map(([k,n])=>{const b=sbOf(n),bud=b?num(b.budget):0,sp=cost[k]||0;return{site:n,budget:bud,spent:sp,paid:paid[k]||0,pct:bud>0?sp/bud*100:null}}).sort((a,b)=>(b.pct==null?-1:b.pct)-(a.pct==null?-1:a.pct));
}
function sbEdit(){
  if(!(isA()||pm('fin')))return;
  const L=siteNames();
  ovx('<b>✏ Site budgets</b><div class="mu">Enter the planned total cost for each site (₹). Leave blank for none. You get alerts at 90% and 100%.</div><div style="max-height:55vh;overflow:auto">'+L.map((n,i)=>'<label>'+E(n)+'</label><input data-sb="'+i+'" inputmode="decimal" value="'+(sbOf(n)?num(sbOf(n).budget):'')+'">').join('')+'</div>','Save budgets',async d=>{
    try{for(let i=0;i<L.length;i++){const v=num(d.querySelector('[data-sb="'+i+'"]').value),k=skey(L[i]),old=sbOf(L[i]);
      if(v>0&&(!old||num(old.budget)!==v)){const kk=old?(old.k||k):k;await S.db.collection('sbud').doc(kk).set({k:kk,site:L[i],budget:v,ts:Date.now(),by:S.me.name})}
      else if(!(v>0)&&old)await S.db.collection('sbud').doc(old.k||k).delete()}
      note('Budgets saved')}catch(e){note('Could not save: '+(e.code||e.message),1);return false}
    setTimeout(()=>{if(S.tab==='report'&&S.rv.id==='budget')vRepOne()},300);return true});
}
function vendAge(){
  const m={},T=Date.now();
  S.V.forEach(v=>{const b=calc(v).bal;if(b<=0.5)return;const age=Math.max(0,Math.round((T-new Date((v.date||today())+'T00:00:00'))/864e5)),o=m[v.vendor]=m[v.vendor]||{b:[0,0,0,0],n:0,ob:0};o.b[age<=30?0:age<=60?1:age<=90?2:3]+=b;o.n++});
  S.vob.forEach(x=>{if(num(x.amt)>0){const o=m[x.vendor]=m[x.vendor]||{b:[0,0,0,0],n:0,ob:0};o.ob+=num(x.amt)}});
  return m;
}
function smartList(){
  const L=[];
  try{sbRows().filter(r=>r.pct!=null&&r.pct>=90).forEach(r=>L.push({ic:r.pct>=100?'🚨':'⚠️',tx:r.site+(r.pct>=100?' crossed its budget ('+Math.round(r.pct)+'%)':' has used '+Math.round(r.pct)+'% of its budget'),go:'budget',sev:r.pct>=100?2:1}))}catch(e){}
  try{const m=vendAge();let t=0,n=0;Object.keys(m).forEach(k=>{const x=m[k].b[2]+m[k].b[3];if(x>0){t+=x;n++}});if(n)L.push({ic:'🕒',tx:'₹ '+R(t).replace(/\.00$/,'')+' owed to '+n+' vendor(s) for over 60 days',go:'age',sev:1})}catch(e){}
  try{const c=chqDue();if(c.length)L.push({ic:'🧾',tx:c.length+' cheque(s) due / overdue',tab:'accounts',sev:c.some(x=>x.od)?2:1})}catch(e){}
  try{if(isA()||pm('fin')){let od=0,amt=0;const cm=cbCostMap();cbSites().forEach(n=>{const m=cbSum(n,cm);od+=m.od.length;m.od.forEach(b=>amt+=num(b.amt)-cbRec(b))});if(od)L.push({ic:'💰',tx:od+' client bill(s) overdue – '+money0(amt)+' to collect',tab:'cbill',sev:2});const vd=vdueRows().filter(x=>x.left<=2);if(vd.length)L.push({ic:'🗓',tx:vd.length+' vendor bill(s) due within 2 days / overdue – '+money0(vd.reduce((a,x)=>a+x.bal,0)),go:'vdue',sev:vd.some(x=>x.left<0)?2:1})}}catch(e){}
  try{const pm1=photoMiss();if(pm1.length)L.push({ic:'📷',tx:'No site photo today: '+pm1.map(x=>x.site).join(', '),tab:'gallery',sev:1});const ck1=ckMiss();if(ck1.length)L.push({ic:'📋',tx:'Checklist not filled today: '+ck1.join(', '),tab:'checklist',sev:1});const ip=(S.ind||[]).filter(x=>x.status==='pending').length;if(ip&&indCan())L.push({ic:'📝',tx:ip+' material indent(s) waiting for approval',tab:'indent',sev:1})}catch(e){}
  try{if(S.cvr){const pc=S.cvr.filter(x=>x.status==='pending'&&cvCan(x)).length;if(pc)L.push({ic:'🔁',tx:pc+' variation / extra work waiting for your approval',tab:'cvar',sev:1});if(isA()||pm('fin'))cbSites().forEach(n=>{const b=num(cvSet0(n).free),m=cvSum(n);if(b>0&&m.free+m.pfree>b)L.push({ic:'🎁',tx:n+': free-of-cost works exceed the free budget by '+money0(m.free+m.pfree-b),tab:'cvar',sev:2})});if(isA()||pm('fin')){const w=S.cvr.filter(x=>(x.status==='approved')&&!x.cok&&Date.now()-(x.ts||0)>3*864e5).length;if(w)L.push({ic:'🔁',tx:w+' approved variation(s) still waiting for client confirmation',tab:'cvar',sev:1});const ub=S.cvr.filter(x=>x.cok&&!x.billed&&cvAmt(x)>0&&(x.status==='approved'||x.status==='done')).length;if(ub)L.push({ic:'💰',tx:ub+' client-approved extra work(s) not yet billed',tab:'cvar',sev:2})}}}catch(e){}
  try{const ld=(S.rg.lead||[]).filter(RGC.lead.al).length;if(ld&&(isA()||pm('fin')))L.push({ic:'📞',tx:ld+' enquiry follow-up(s) due',tab:'lead',sev:1});const qx=(S.rg.quot||[]).filter(RGC.quot.al).length;if(qx)L.push({ic:'📝',tx:qx+' quotation(s) past validity date',tab:'quot',sev:1});const cp=(S.rg.capr||[]).filter(RGC.capr.al).length;if(cp)L.push({ic:'✅',tx:cp+' client approval(s) waiting more than 3 days',tab:'capr',sev:1});const wr=(S.rg.warr||[]).filter(RGC.warr.al).length;if(wr)L.push({ic:'🏠',tx:wr+' project warranty ending within 30 days',tab:'warr',sev:1})}catch(e){}
  try{const sn=(S.rg.snag||[]).filter(RGC.snag.al).length;if(sn)L.push({ic:'🔧',tx:sn+' snag item(s) past fix-by date',tab:'snag',sev:1});const dx=(S.rg.docx||[]).filter(RGC.docx.al).length;if(dx)L.push({ic:'📁',tx:dx+' document(s) expired / expiring in 30 days',tab:'docx',sev:1});const sf=(S.rg.safe||[]).filter(RGC.safe.al).length;if(sf)L.push({ic:'🦺',tx:sf+' open safety incident(s) / near miss',tab:'safe',sev:2})}catch(e){}
  try{const o=(S.tk||[]).filter(t=>tkVis(t)&&tkSt(t).overdue).length;if(o)L.push({ic:'📌',tx:o+' task(s) overdue',go:'tasks',sev:1})}catch(e){}
  try{const a=ibAll().length;if(a&&isA())L.push({ic:'🗂',tx:a+' item(s) waiting for approval',tab:'inbox',sev:1})}catch(e){}
  return L.sort((a,b)=>b.sev-a.sev);
}
