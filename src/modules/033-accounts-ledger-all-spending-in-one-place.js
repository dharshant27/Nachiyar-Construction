/* ================= ACCOUNTS LEDGER (all spending in one place) ================= */
const AHEADS=['Recurring bill','Material','Opening balance','Labour – wages','Site expense','Rental','Contractor','Staff expense','Petrol allowance'];
function acEntries(){
  const out=[],add=o=>out.push(Object.assign({cost:0,paid:0,party:'',ref:'',mode:'',sub:'',desc:''},o));
  S.V.forEach(v=>{
    const c=calc(v);
    add({date:v.date,site:v.site,head:'Material',sub:(v.items||[]).map(i=>i.n).filter(Boolean).slice(0,3).join(', '),party:v.vendor,ref:v.no,desc:'Bill '+(v.bill||'-'),cost:c.total});
    (v.pays||[]).forEach(p=>add({date:p.d||v.date,site:v.site,head:'Material',party:v.vendor,ref:v.no,desc:'Payment',mode:p.m,paid:num(p.a)}));
  });
  S.vob.forEach(o=>{if(!o.date)return;
    if(Array.isArray(o.pays)&&o.pays.length){const c=num(o.orig);if(c>0)add({date:o.date,site:'',head:'Opening balance',party:o.vendor,ref:'OPENING',desc:'Old balance brought forward'+(o.note?' · '+o.note:''),cost:c,ob:1});o.pays.forEach(p=>{if(num(p.a))add({date:p.d||o.date,site:'',head:'Opening balance',party:o.vendor,ref:p.ref||'PAYMENT',desc:p.adv?'Advance paid to vendor':'Payment against old balance',mode:p.m,paid:num(p.a)})})}
    else{const a=num(o.amt);if(a)add({date:o.date,site:'',head:'Opening balance',party:o.vendor,ref:'OPENING',desc:'Old balance brought forward'+(o.note?' · '+o.note:''),cost:a>0?a:0,paid:a<0?-a:0,ob:1})}});
  (S.cob||[]).forEach(x=>{if(!x.date||!x.con)return;const a=num(x.amt);if(a)add({date:x.date,site:'',head:'Opening balance',party:'Labour – '+x.con,ref:'OPENING',desc:'Contractor old balance'+(x.site?' – '+x.site:'')+(x.note?' · '+x.note:''),cost:a>0?a:0,paid:a<0?-a:0,ob:1})});
  S.ls.forEach(d=>{
    const c=shc(d),lp='Labour – '+d.site;
    if(c.wages)add({date:d.date,site:d.site,head:'Labour – wages',party:lp,ref:d.key?d.date:'',desc:R(c.heads)+' labour',cost:c.wages});
    (d.adv||[]).forEach(x=>{if(num(x.a)>0)add({date:d.date,site:d.site,head:'Labour – wages',party:lp,desc:'Advance given'+(x.c?' – '+x.c:'')+(x.d?' · '+x.d:''),ref:x.ref||'',paid:num(x.a),mode:x.m||'Cash'})});
    (d.oth||[]).forEach(x=>{if(num(x.a)){add({date:d.date,site:d.site,head:'Site expense',party:'Site cash – '+d.site,desc:x.d,cost:num(x.a)});add({date:d.date,site:d.site,head:'Site expense',party:'Site cash – '+d.site,desc:x.d,paid:num(x.a),mode:'Cash'})}});
    (d.rent||[]).forEach(x=>{if(num(x.a)){add({date:d.date,site:d.site,head:'Rental',party:'Site cash – '+d.site,desc:x.d,cost:num(x.a)});add({date:d.date,site:d.site,head:'Rental',party:'Site cash – '+d.site,desc:x.d,paid:num(x.a),mode:'Cash'})}});
  });
  S.lp.forEach(p=>add({date:p.date,site:p.site||'',head:'Labour – wages',party:'Labour – '+(p.site||p.con||'Contractor'),desc:(p.con?'Contractor pay – '+p.con:'Weekly salary')+(p.note?' · '+p.note:''),paid:num(p.amt),mode:p.mode}));
  (S.py||[]).filter(x=>x.status==='paid').forEach(x=>{const dt=x.paidOn||x.month+'-28',nt=pyNet(x);if(nt>0){add({date:dt,site:'',head:'Staff salary',party:x.name,desc:'Salary '+mLbl(x.month),cost:nt});add({date:dt,site:'',head:'Staff salary',party:x.name,desc:'Salary '+mLbl(x.month),paid:nt,mode:x.mode||'Bank'})}});
  S.ct.forEach(c=>{
    const k=ctCalc(c);
    (c.stages||[]).forEach((st,i)=>{if(st.ver)add({date:st.verDate||c.ts&&new Date(c.ts).toISOString().slice(0,10),site:c.site,head:'Contractor',party:c.name,ref:c.no,desc:'Stage: '+st.n,cost:k.stages[i].amt})});
    (c.adj||[]).forEach(x=>add({date:x.date||'',site:c.site,head:'Contractor',party:c.name,ref:c.no,desc:x.d,cost:num(x.a)}));
    (c.pays||[]).forEach(p=>add({date:p.date,site:c.site,head:'Contractor',party:c.name,ref:c.no,desc:(p.type==='advance'?'Advance':'Payment')+(c.stages[p.si]?' – '+c.stages[p.si].n:''),paid:num(p.amt),mode:p.mode}));
  });
  pcL().filter(x=>x.kind==='spend').forEach(x=>{const d={date:x.date,site:x.site||'',head:'Staff expense',sub:x.cat||'',party:x.name,ref:'PETTY',desc:'Petty cash – '+(x.cat||'')+(x.desc?' – '+x.desc:'')};add(Object.assign({},d,{cost:num(x.amt)}));add(Object.assign({},d,{paid:num(x.amt),mode:'Petty cash'}))});
  (S.oe||[]).forEach(x=>{if(!(num(x.amt)>0))return;const d={date:x.date,site:x.site||'',head:'Expense – '+oeCl(x.cat).replace(/^\S+\s/,'').replace(' expense',''),sub:x.head||'',party:x.payee||x.head||'Expense',ref:x.ref||'EXP',desc:(x.head||'Expense')+(x.desc?' – '+x.desc:'')};add(Object.assign({},d,{cost:num(x.amt)}));add(Object.assign({},d,{paid:num(x.amt),mode:x.mode||'Cash'}))});
  (S.rbi||[]).forEach(b=>{if(!(num(b.amt)>0))return;const d={site:b.site||'',head:'Recurring bill',sub:b.name,party:b.party||b.name,ref:'AUTO',desc:b.name+' – '+(b.per||b.date)};add(Object.assign({},d,{date:b.date,cost:num(b.amt)}));if(b.status==='paid')add(Object.assign({},d,{date:b.paidDate||b.date,paid:num(b.amt),mode:b.mode||'',desc:b.name+' – paid'+(b.ref?' · '+b.ref:'')}))});
  S.cl.forEach(c=>{
    const head=c.kind==='fuel'?'Petrol allowance':'Staff expense';
    add({date:c.date,site:c.site||'',head,sub:c.cat||'',party:pName(c.byId,c.byName),ref:c.no,desc:c.kind==='fuel'?(c.desc||'')+' · '+R(c.km)+' km':(c.cat||'')+' – '+(c.desc||''),cost:num(c.amt)});
    clPays(c).forEach(x=>{if(num(x.amt)>0)add({date:x.date||c.date,site:c.site||'',head,party:pName(c.byId,c.byName),ref:c.no,desc:c.status==='paid'&&clPays(c).length===1?'Claim paid':'Claim payment',paid:num(x.amt),mode:x.mode})});
  });
  return out.filter(e=>e.date).sort((a,b)=>a.date.localeCompare(b.date)||(b.ob?1:0)-(a.ob?1:0)||(a.paid?1:0)-(b.paid?1:0));
}
function acFilter(L,F,skipParty){
  return L.filter(e=>(!F.site||e.site===F.site)&&(!F.head||e.head===F.head)&&(skipParty||!F.party||e.party===F.party)&&(!F.from||e.date>=F.from)&&(!F.to||e.date<=F.to)&&(!F.type||(F.type==='cost'?e.cost>0:e.paid>0)));
}
const acSum=l=>l.reduce((t,e)=>{t.c+=e.cost;t.p+=e.paid;return t},{c:0,p:0});
function acFilterBar(L,showParty,showHead,showType){
  const F=S.ac,sel=(k,l,opts)=>'<div><label>'+l+'</label><select data-acf="'+k+'"><option value="">All</option>'+opts.map(o=>'<option value="'+E(o)+'"'+(F[k]===o?' selected':'')+'>'+E(k==='site'?siteLbl(o):o)+'</option>').join('')+'</select></div>';
  const sites=[...new Set(L.map(e=>e.site).filter(Boolean))].sort(),parties=[...new Set(L.map(e=>e.party).filter(Boolean))].sort();
  return'<div class="card"><div class="g2">'+sel('site','Site',sites)+(showHead?sel('head','Head',AHEADS):'')+(showParty?sel('party','Party',parties):'')+(showType?'<div><label>Type</label><select data-acf="type"><option value="">All</option><option value="cost"'+(F.type==='cost'?' selected':'')+'>Cost (bills)</option><option value="paid"'+(F.type==='paid'?' selected':'')+'>Payments</option></select></div>':'')+'<div><label>From</label><input type="date" data-acf="from" value="'+E(F.from)+'"></div><div><label>To</label><input type="date" data-acf="to" value="'+E(F.to)+'"></div></div></div>';
}
function acLabourPending(){
  const F=S.ac,inR=d=>(!F.from||d>=F.from)&&(!F.to||d<=F.to),sm=(l,f)=>l.reduce((t,x)=>t+num(f(x)),0);
  const m={},g=k=>m[k]=m[k]||{k,sites:new Set(),days:0,heads:0,w:0,a:0,p:0};
  S.ls.filter(d=>inR(d.date)&&(!F.site||d.site===F.site)).forEach(d=>{const c=shc(d),con=shCon(d),o=g(con||'Site: '+sD(d.site));o.sites.add(d.site);o.days++;o.heads+=num(c.heads);o.w+=num(c.wages);o.a+=num(c.adv)});
  S.lp.filter(x=>inR(x.date||'')&&(!F.site||!x.site||x.site===F.site)).forEach(x=>{const o=g(x.con||'Site: '+(x.site||'-'));if(x.site)o.sites.add(x.site);o.p+=num(x.amt)});
  const L=Object.values(m).map(o=>Object.assign(o,{b:o.w-o.a-o.p})).sort((a,b)=>b.b-a.b);
  const sites=[...new Set(S.ls.map(d=>d.site).filter(Boolean))].sort();
  const bar='<div class="card"><div class="g2"><div><label>Site</label><select data-acf="site"><option value="">All</option>'+sites.map(x=>'<option value="'+E(x)+'"'+(F.site===x?' selected':'')+'>'+E(siteLbl(x))+'</option>').join('')+'</select></div><div></div><div><label>From</label><input type="date" data-acf="from" value="'+E(F.from)+'"></div><div><label>To</label><input type="date" data-acf="to" value="'+E(F.to)+'"></div></div></div>';
  const W=sm(L,x=>x.w),A=sm(L,x=>x.a),P=sm(L,x=>x.p),B=W-A-P;
  const kp='<div class="kp"><div class="k"><span>Wages earned</span><b>₹ '+R(W)+'</b></div><div class="k"><span>Advance + paid</span><b>₹ '+R(A+P)+'</b></div><div class="k warn"><span>Pending salary</span><b>₹ '+R(B)+'</b></div></div>';
  const tb='<div class="card"><b>👷 Labour salary pending</b><div class="sc"><table><tr><th>Contractor / Site</th><th>Site</th><th class="r">Man-days</th><th class="r">Wages</th><th class="r">Advance</th><th class="r">Paid</th><th class="r">Pending</th></tr>'+(L.length?L.map(o=>'<tr><td>'+E(o.k)+(o.k.indexOf('Site: ')===0?'':'<br><span class="mu">'+E(conDes(o.k)||'')+'</span>')+'</td><td>'+E([...o.sites].join(', '))+'</td><td class="r">'+R(o.heads)+'</td><td class="r">'+R(o.w)+'</td><td class="r">'+R(o.a)+'</td><td class="r">'+R(o.p)+'</td><td class="r"><b style="color:'+(o.b<0?'var(--gr)':'var(--rd)')+'">'+R(o.b)+'</b></td></tr>').join('')+'<tr style="border-top:2px solid var(--ln)"><td colspan="2"><b>Total</b></td><td class="r"><b>'+R(sm(L,x=>x.heads))+'</b></td><td class="r"><b>'+R(W)+'</b></td><td class="r"><b>'+R(A)+'</b></td><td class="r"><b>'+R(P)+'</b></td><td class="r"><b>'+R(B)+'</b></td></tr>':'<tr><td colspan="7" class="mu">No labour entries</td></tr>')+'</table></div><div class="mu">Pending = Wages − Advance − Paid. Negative (green) = paid ahead. Where a sheet has no contractor, it is grouped by site.</div></div>';
  return bar+kp+tb;
}
function acStaffClaims(){
  const F=S.ac,pn=c=>pName(c.byId,c.byName),sm=(l,f)=>l.reduce((t,x)=>t+num(f(x)),0);
  const wt=(S.clreqs||[]).filter(r=>r.status==='pending'&&r.data&&(r.type||'add')==='add').map(r=>Object.assign({},r.data,{no:'(request)',byName:r.byName,byId:r.byId,__w:1}));
  const pcs=pcL().filter(x=>x.kind==='spend').map(x=>({no:'PETTY',kind:'exp',cat:x.cat||'Petty cash',desc:x.desc||'',amt:x.amt,date:x.date,site:x.site||'',byId:x.pid||'',byName:x.name,__pc:1}));
  const base=S.cl.concat(wt,pcs),pd=c=>c.__w?0:c.__pc?num(c.amt):clPaid(c),rm=c=>c.__w?num(c.amt):c.__pc?0:clRem(c);
  const stt=c=>c.__w?'Waiting approval':c.__pc?'Paid – petty cash':rm(c)<=0.5?'Paid':pd(c)>0?'Part paid':'Not paid';
  const people=[...new Map(base.filter(c=>c.byId).map(c=>[c.byId,pn(c)])).entries()].sort((a,b)=>String(a[1]).localeCompare(String(b[1])));
  const sites=[...new Set(base.map(c=>c.site).filter(Boolean))].sort();
  const L=base.filter(c=>(!F.site||c.site===F.site)&&(!F.cp||c.byId===F.cp)&&(!F.ck||(F.ck==='fuel'?c.kind==='fuel':c.kind!=='fuel'))&&(!F.cs||(F.cs==='due'?rm(c)>0.5:rm(c)<=0.5))&&(!F.from||c.date>=F.from)&&(!F.to||c.date<=F.to)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const o=(v,t,k)=>'<option value="'+v+'"'+(F[k]===v?' selected':'')+'>'+E(t)+'</option>';
  const bar='<div class="card"><div class="g2"><div><label>Person</label><select data-acf="cp"><option value="">All staff</option>'+people.map(x=>o(x[0],x[1],'cp')).join('')+'</select></div><div><label>Type</label><select data-acf="ck">'+o('','All','ck')+o('fuel','⛽ Petrol allowance','ck')+o('exp','🧾 Daily expenses','ck')+'</select></div><div><label>Status</label><select data-acf="cs">'+o('','All','cs')+o('due','Not paid / pending','cs')+o('paid','Paid','cs')+'</select></div><div><label>Site</label><select data-acf="site"><option value="">All</option>'+sites.map(x=>'<option value="'+E(x)+'"'+(F.site===x?' selected':'')+'>'+E(siteLbl(x))+'</option>').join('')+'</select></div><div><label>From</label><input type="date" data-acf="from" value="'+E(F.from)+'"></div><div><label>To</label><input type="date" data-acf="to" value="'+E(F.to)+'"></div></div></div>';
  const T=sm(L,c=>c.amt),P=sm(L,pd),Rm=sm(L,rm);
  const pf=L.filter(c=>c.kind==='fuel'),ex=L.filter(c=>c.kind!=='fuel');
  const kp='<div class="kp"><div class="k"><span>Total claimed</span><b>₹ '+R(T)+'</b></div><div class="k"><span>Paid</span><b>₹ '+R(P)+'</b></div><div class="k warn"><span>To pay</span><b>₹ '+R(Rm)+'</b></div></div>';
  const m={};L.forEach(c=>{const k=c.byId||c.byName||'-';(m[k]=m[k]||[]).push(c)});
  const ks=Object.keys(m).sort((a,b)=>sm(m[b],rm)-sm(m[a],rm));
  const tp='<div class="card"><b>👤 Person-wise</b><div class="sc"><table><tr><th>Person</th><th class="r">Petrol</th><th class="r">Daily exp.</th><th class="r">Total</th><th class="r">Paid</th><th class="r">To pay</th></tr>'+(ks.length?ks.map(k=>{const l=m[k];return'<tr><td><a href="#" data-act="acpick" data-p="'+E(k)+'">'+E(pn(l[0]))+'</a></td><td class="r">'+R(sm(l.filter(c=>c.kind==='fuel'),c=>c.amt))+'</td><td class="r">'+R(sm(l.filter(c=>c.kind!=='fuel'),c=>c.amt))+'</td><td class="r">'+R(sm(l,c=>c.amt))+'</td><td class="r">'+R(sm(l,pd))+'</td><td class="r"><b>'+R(sm(l,rm))+'</b></td></tr>'}).join('')+'<tr style="border-top:2px solid var(--ln)"><td><b>Total</b></td><td class="r"><b>'+R(sm(pf,c=>c.amt))+'</b></td><td class="r"><b>'+R(sm(ex,c=>c.amt))+'</b></td><td class="r"><b>'+R(T)+'</b></td><td class="r"><b>'+R(P)+'</b></td><td class="r"><b>'+R(Rm)+'</b></td></tr>':'<tr><td colspan="6" class="mu">No claims for this filter</td></tr>')+'</table></div></div>';
  const td='<div class="card"><b>📋 Claim details ('+L.length+')</b><div class="sc"><table><tr><th>Date</th><th>Person</th><th>Type</th><th>Site</th><th>Details</th><th class="r">Amount</th><th class="r">Paid</th><th class="r">To pay</th><th>Status</th></tr>'+(L.length?L.map(c=>'<tr><td>'+E(dmy(c.date))+'</td><td>'+E(pn(c))+'</td><td>'+(c.kind==='fuel'?'⛽ Petrol':E(c.cat||'Expense'))+'</td><td>'+E(sD(c.site||''))+'</td><td>'+E(c.kind==='fuel'?[num(c.km)?R(c.km)+' km':'',c.vehicle,c.desc].filter(Boolean).join(' · '):(c.desc||''))+'</td><td class="r">'+R(num(c.amt))+'</td><td class="r">'+R(pd(c))+'</td><td class="r">'+R(rm(c))+'</td><td>'+stt(c)+'</td></tr>').join('')+'<tr style="border-top:2px solid var(--ln)"><td colspan="5"><b>Total</b></td><td class="r"><b>'+R(T)+'</b></td><td class="r"><b>'+R(P)+'</b></td><td class="r"><b>'+R(Rm)+'</b></td><td></td></tr>':'<tr><td colspan="9" class="mu">No claims</td></tr>')+'</table></div><div class="mu">Petrol allowance, daily expense claims and petty-cash spends of staff (petty cash is already paid). “Waiting approval” claims are counted in To pay.</div></div>';
  return bar+kp+tp+td;
}
function vAccounts(){
  if(!isA()){$('#view').innerHTML='<div class="card mu">Accounts is available to the admin only.</div>';return}
  const F=S.ac,all=acEntries();
  const subs=[['sum','📊 Summary'],['book','📒 Ledger'],['party','🏪 Party statement'],['ob','🏦 Old balance'],['chq','🧾 Cheque book'],['pc','💼 Petty cash'],['lbp','👷 Labour pending'],['sx','🧾 Staff claims'],['rb','🔁 Auto bills']];
  let body='';
  if(F.sub==='sum'){
    const L=acFilter(all,F,true),T=acSum(L);
    const byHead={},bySite={},byParty={};
    L.forEach(e=>{const h=byHead[e.head]=byHead[e.head]||{c:0,p:0};h.c+=e.cost;h.p+=e.paid;const s2=bySite[e.site||'(no site)']=bySite[e.site||'(no site)']||{};s2[e.head]=(s2[e.head]||0)+e.cost;s2._p=(s2._p||0)+e.paid;const p=byParty[e.party||'-']=byParty[e.party||'-']||{c:0,p:0};p.c+=e.cost;p.paid=0;p.p+=e.paid});
    const heads=AHEADS.filter(h=>byHead[h]);
    const owe=Object.entries(byParty).map(([k,v])=>({k,c:v.c,p:v.p,b:v.c-v.p})).filter(x=>Math.abs(x.b)>.004).sort((a,b)=>b.b-a.b);
    body=acFilterBar(all,false,false,false)+
    '<div class="kp"><div class="k"><span>Total cost</span><b>₹ '+R(T.c)+'</b></div><div class="k"><span>Paid out</span><b>₹ '+R(T.p)+'</b></div><div class="k warn"><span>Outstanding</span><b>₹ '+R(T.c-T.p)+'</b></div></div>'+
    '<div class="card"><b>Cost by head</b><div class="sc"><table><tr><th>Head</th><th class="r">Cost</th><th class="r">Paid</th><th class="r">Outstanding</th></tr>'+heads.map(h=>'<tr><td>'+E(h)+'</td><td class="r">'+R(byHead[h].c)+'</td><td class="r">'+R(byHead[h].p)+'</td><td class="r"><b>'+R(byHead[h].c-byHead[h].p)+'</b></td></tr>').join('')+'<tr><td><b>Total</b></td><td class="r"><b>'+R(T.c)+'</b></td><td class="r"><b>'+R(T.p)+'</b></td><td class="r"><b>'+R(T.c-T.p)+'</b></td></tr></table></div></div>'+
    '<div class="card"><b>Site-wise cost</b><div class="sc"><table><tr><th>Site</th>'+heads.map(h=>'<th class="r">'+E(h.replace('Labour – ','Lab. '))+'</th>').join('')+'<th class="r">Total cost</th><th class="r">Paid</th><th class="r">Outstanding</th></tr>'+Object.keys(bySite).sort().map(k=>{const r=bySite[k],t=heads.reduce((a,h)=>a+(r[h]||0),0);return'<tr><td>'+E(k)+'</td>'+heads.map(h=>'<td class="r">'+(r[h]?R(r[h]):'–')+'</td>').join('')+'<td class="r"><b>'+R(t)+'</b></td><td class="r">'+R(r._p||0)+'</td><td class="r"><b>'+R(t-(r._p||0))+'</b></td></tr>'}).join('')+'<tr style="border-top:2px solid var(--ln)"><td><b>Total</b></td>'+heads.map(h=>'<td class="r"><b>'+R(Object.values(bySite).reduce((a,r)=>a+(r[h]||0),0))+'</b></td>').join('')+'<td class="r"><b>'+R(T.c)+'</b></td><td class="r"><b>'+R(T.p)+'</b></td><td class="r"><b>'+R(T.c-T.p)+'</b></td></tr></table></div></div>'+
    (owe.length?'<div class="card"><b>Who is owed / advances given</b><div class="sc"><table><tr><th>Party</th><th class="r">Cost</th><th class="r">Paid</th><th class="r">Balance</th></tr>'+owe.slice(0,25).map(x=>'<tr><td><a href="#" data-act="acparty" data-p="'+E(x.k)+'">'+E(x.k)+'</a></td><td class="r">'+R(x.c)+'</td><td class="r">'+R(x.p)+'</td><td class="r"><b style="color:'+(x.b<0?'var(--gr)':'var(--rd)')+'">'+R(x.b)+'</b></td></tr>').join('')+(owe.length>25?'<tr><td class="mu" colspan="4">Top 25 of '+owe.length+' parties shown – totals below are for all.</td></tr>':'')+'<tr style="border-top:2px solid var(--ln)"><td><b>Total (all parties)</b></td><td class="r"><b>'+R(owe.reduce((a,x)=>a+x.c,0))+'</b></td><td class="r"><b>'+R(owe.reduce((a,x)=>a+x.p,0))+'</b></td><td class="r"><b>'+R(owe.reduce((a,x)=>a+x.b,0))+'</b></td></tr></table></div><div class="tot" style="margin-top:8px"><div class="tl"><span>Total still to pay (parties with balance)</span><b style="color:var(--rd)">₹ '+R(owe.filter(x=>x.b>0).reduce((a,x)=>a+x.b,0))+'</b></div><div class="tl"><span>Total advance paid ahead</span><b style="color:var(--gr)">₹ '+R(-owe.filter(x=>x.b<0).reduce((a,x)=>a+x.b,0))+'</b></div><div class="tl"><span>Net balance</span><b>₹ '+R(owe.reduce((a,x)=>a+x.b,0))+'</b></div></div><div class="mu">Positive = still to pay. Negative = advance paid ahead of work or bill.</div></div>':'');
  }else if(F.sub==='book'){
    const L=acFilter(all,F),T=acSum(L),rows=L.slice(-500);
    body=acFilterBar(all,true,true,true)+'<div class="kp"><div class="k"><span>Entries</span><b>'+L.length+'</b></div><div class="k"><span>Cost</span><b>₹ '+R(T.c)+'</b></div><div class="k"><span>Paid</span><b>₹ '+R(T.p)+'</b></div></div>'+
    '<div class="card"><div class="row sp"><b>📒 Ledger (all heads)</b><span class="row" style="flex:0"><button data-act="accsv">⬇ CSV</button><button data-act="acpdf">⬇ PDF</button></span></div>'+(L.length>500?'<div class="mu">Showing the latest 500 of '+L.length+'. Narrow the dates, or download all.</div>':'')+'<div class="sc"><table><tr><th>Date</th><th>Site</th><th>Head</th><th>Party</th><th>Particulars</th><th class="r">Cost</th><th class="r">Paid</th></tr>'+
    rows.map(e=>'<tr><td>'+E(dmy(e.date))+'</td><td>'+E(sD(e.site))+'</td><td>'+E(e.head)+'</td><td>'+E(e.party)+'</td><td>'+E([e.ref,e.desc,e.mode].filter(Boolean).join(' · '))+'</td><td class="r">'+(e.cost?R(e.cost):'')+'</td><td class="r">'+(e.paid?R(e.paid):'')+'</td></tr>').join('')+'<tr><td colspan="5"><b>Total</b></td><td class="r"><b>'+R(T.c)+'</b></td><td class="r"><b>'+R(T.p)+'</b></td></tr></table></div></div>';
  }else if(F.sub==='rb'){
    body=rbTab();
  }else if(F.sub==='lbp'){
    body=acLabourPending();
  }else if(F.sub==='sx'){
    body=acStaffClaims();
  }else if(F.sub==='pc'){
    body=pcTab();
  }else if(F.sub==='chq'){
    body=chqTab();
  }else if(F.sub==='ob'){
    body=vobTab();
  }else{
    const base=acFilter(all,F,true),parties=[...new Set(base.map(e=>e.party).filter(Boolean))].sort();
    const bal={};base.forEach(e=>{const p=bal[e.party]=bal[e.party]||{c:0,p:0};p.c+=e.cost;p.p+=e.paid});
    const P=F.pp;
    let sel='';
    if(P){
      const L=base.filter(e=>e.party===P);let run=0;const T=acSum(L);
      sel='<div class="card"><div class="row sp"><b>'+E(P)+'</b><span class="row" style="flex:0">'+(vend().some(x=>low(x.name)===low(P))?'<button class="p" data-act="vpm" data-v="'+E(P)+'">💸 Pay</button>':'')+'<button data-act="acpcsv">⬇ CSV</button><button data-act="acppdf">⬇ PDF</button></span></div><div class="sc"><table><tr><th>Date</th><th>Site</th><th>Particulars</th><th class="r">Cost</th><th class="r">Paid</th><th class="r">Balance</th></tr>'+
      L.map(e=>{run+=e.cost-e.paid;return'<tr><td>'+E(dmy(e.date))+'</td><td>'+E(sD(e.site))+'</td><td>'+E([e.head,e.ref,e.desc,e.mode].filter(Boolean).join(' · '))+'</td><td class="r">'+(e.cost?R(e.cost):'')+'</td><td class="r">'+(e.paid?R(e.paid):'')+'</td><td class="r">'+R(run)+'</td></tr>'}).join('')+'<tr><td colspan="3"><b>Closing balance</b></td><td class="r"><b>'+R(T.c)+'</b></td><td class="r"><b>'+R(T.p)+'</b></td><td class="r"><b>'+R(T.c-T.p)+'</b></td></tr></table></div></div>';
    }
    body=acFilterBar(all,false,false,false)+'<div class="card"><label>Party</label><select data-acf="pp"><option value="">Choose…</option>'+parties.map(p=>'<option'+(P===p?' selected':'')+'>'+E(p)+'</option>').join('')+'</select><div class="mu">Vendors, labour (per site), contractors, staff claims and site cash.</div></div>'+
    (sel||'<div class="card"><b>All parties</b><div class="sc"><table><tr><th>Party</th><th class="r">Cost</th><th class="r">Paid</th><th class="r">Balance</th></tr>'+parties.map(p=>'<tr><td><a href="#" data-act="acparty" data-p="'+E(p)+'">'+E(p)+'</a></td><td class="r">'+R(bal[p].c)+'</td><td class="r">'+R(bal[p].p)+'</td><td class="r"><b>'+R(bal[p].c-bal[p].p)+'</b></td></tr>').join('')+'</table></div></div>');
  }
  $('#view').innerHTML='<div class="row" style="margin-top:9px">'+subs.map(x=>'<button data-act="acsub" data-s="'+x[0]+'" class="'+(F.sub===x[0]?'p':'')+'">'+x[1]+'</button>').join('')+'</div>'+body;
}
function acRows(party){
  const F=S.ac,L=party?acFilter(acEntries(),F,true).filter(e=>e.party===party):acFilter(acEntries(),F);let run=0;
  return{head:party?['Date','Site','Head','Ref','Particulars','Cost','Paid','Balance']:['Date','Site','Head','Party','Ref','Particulars','Cost','Paid'],T:acSum(L),
    rows:L.map(e=>{run+=e.cost-e.paid;return party?[e.date,e.site,e.head,e.ref,e.desc,e.cost||'',e.paid||'',Math.round(run*100)/100]:[e.date,e.site,e.head,e.party,e.ref,e.desc+(e.mode?' ('+e.mode+')':''),e.cost||'',e.paid||'']})};
}
async function acExport(kind,party){
  const d=acRows(party),name=(party?'statement_'+party.replace(/[^A-Za-z0-9]+/g,'_'):'ledger')+'_'+today();
  if(kind==='csv'){
    if(!S.dl)return note('Download not available here',1);
    const data='﻿'+[d.head].concat(d.rows).map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n');
    try{await S.dl.save({filename:name+'.csv',data})}catch(e){if(e.code!=='declined')note('Download failed: '+(e.code||e.message),1)}
  }else{
    note('Making PDF…');
    const rows=d.rows.map(r=>r.map((x,i)=>typeof x==='number'||(i>=r.length-3&&x!==''&&!isNaN(x))?R(x):x));
    await repPdf(d.head,rows,{t:d.T.c,p:d.T.p},party?'ACCOUNT STATEMENT - '+party:'NACHIYAR CONSTRUCTION - ACCOUNTS LEDGER',name+'.pdf');
  }
}



