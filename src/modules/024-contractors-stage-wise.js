/* ================= CONTRACTORS (stage-wise) ================= */
const TRADES=['Civil work contractor','Mason team','Carpenter','Painter','Plumber','Electrician','Tiles','Centering','Other'];
const STAGES=[['Foundation',15],['Basement',15],['Lintel level',15],['Roof level',20],['Plastering',20],['Finishing & handover',15]];
function nextCt(){let n=0;S.ct.forEach(c=>{const m=/(\d+)$/.exec(c.no||'');if(m)n=Math.max(n,+m[1])});return'CT-'+String(n+1).padStart(4,'0')}
const CTBU={sqft:'Sq.ft',cft:'Cu.ft',rft:'Run.ft',piece:'Qty'},CTBR={sqft:'Rate ₹/sq.ft',cft:'Rate ₹/cu.ft',rft:'Rate ₹/run.ft',piece:'Piece rate ₹'};
const CTBN={sqft:'Sq.ft × rate (measured area)',cft:'Cu.ft × rate (volume)',rft:'Running ft × rate (length)',piece:'Piece rate (each item measured)',lump:'Lump sum'};
const CTPM={stage:'Stage-wise payment',ask:'Weekly – as contractor asks (within limit)',att:'Daily attendance – weekly pay'};
const ctPm=c=>c.pm||((c.stages||[]).length?'stage':'att');
const ctBU=c=>CTBU[c.basis]||'Sq.ft';
const agrOf=(con,site)=>(S.ct||[]).find(c=>lcK(c.name)===lcK(con)&&c.site===site&&(c.status||'active')!=='closed'&&ctPm(c)!=='att');
function ctLab(c){
  const k=lcK(c.name);let adv=0,cost=0,heads=0;
  (S.ls||[]).forEach(d=>{if(d.site!==c.site)return;const dc=shCon(d);(d.rows||[]).forEach(r=>{if(lcK(dc||r.c)===k){heads+=num(r.n);cost+=num(r.n)*num(r.r)}});(d.adv||[]).forEach(x=>{if(lcK(x.c||dc)===k)adv+=num(x.a)})});
  const pay=(S.lp||[]).filter(p=>p.con&&lcK(p.con)===k&&p.site===c.site).reduce((t,p)=>t+num(p.amt),0);
  return{adv,pay,cost,heads,paid:adv+pay}
}
function ctWeekPaid(c,W){
  const end=addDays(W,6),k=lcK(c.name);let a=0;
  (c.pays||[]).forEach(p=>{if(String(p.date||'')>=W&&String(p.date||'')<=end)a+=num(p.amt)});
  (S.ls||[]).forEach(d=>{if(d.site!==c.site||d.date<W||d.date>end)return;const dc=shCon(d);(d.adv||[]).forEach(x=>{if(lcK(x.c||dc)===k)a+=num(x.a)})});
  (S.lp||[]).forEach(p=>{if(p.con&&lcK(p.con)===k&&p.site===c.site&&p.week===W)a+=num(p.amt)});
  return a
}
function ctCalc(c){
  const value=c.basis==='lump'?num(c.lump):sumA(c.lines,l=>num(l.a)*num(l.r));
  const adj=sumA(c.adj,x=>num(x.a)),payable=value+adj,pays=c.pays||[];
  const stages=(c.stages||[]).map((st,i)=>{
    const amt=Math.round(value*num(st.pct))/100,mine=pays.filter(p=>p.si===i),pa=sumA(mine.filter(p=>p.type==='advance'),p=>num(p.amt)),pb=sumA(mine.filter(p=>p.type!=='advance'),p=>num(p.amt));
    return{amt,adv:num(st.adv),paidAdv:pa,paidBal:pb,paid:pa+pb,due:amt-pa-pb,advDue:Math.max(0,num(st.adv)-pa)};
  });
  const paid0=sumA(pays,p=>num(p.amt)),adv=sumA(pays.filter(p=>p.type==='advance'),p=>num(p.amt)),lab=ctLab(c),pmx=ctPm(c),labPaid=pmx==='att'?0:lab.paid,paid=paid0+labPaid;
  return{value,adj,payable,stages,paid,paid0,labPaid,lab,pm:pmx,adv,bal:paid0-adv,balance:payable-paid,pct:payable>0?paid/payable*100:0,done:(c.stages||[]).filter(x=>x.ver).length,n:(c.stages||[]).length};
}
const ctBadge=st=>st.ver?'<span class="b po-verified">✔ Verified</span>':'<span class="b po-pending">In progress</span>';
function vCtBody(){
  const V=S.ctv,A=isA();
  if(V.sel){const c=S.ct.find(x=>x.no===V.sel);if(c)return A?ctDetail(c):ctUserDetail(c);V.sel=null}
  const sites=[...new Set(S.ct.map(c=>c.site))].sort(),F=V.f;
  const L=S.ct.filter(c=>(!F.site||c.site===F.site)&&(!F.status||(c.status||'active')===F.status));
  const pend=A?S.ctreq.filter(r=>r.status==='pending'&&r.kind!=='pay').sort((a,b)=>(a.ts||0)-(b.ts||0)):[];
  const mine=!A?S.ctreq.filter(r=>r.byId===S.me.id&&r.kind!=='pay'):[];
  const rows=L.map(c=>({c,k:ctCalc(c)}));
  const T=rows.reduce((t,r)=>{t.v+=r.k.payable;t.p+=r.k.paid;return t},{v:0,p:0});
  const bySite={},byCon={};
  rows.forEach(({c,k})=>{const a=bySite[c.site]=bySite[c.site]||{n:0,v:0,p:0};a.n++;a.v+=k.payable;a.p+=k.paid;const b=byCon[c.name]=byCon[c.name]||{n:0,v:0,p:0,sites:new Set()};b.n++;b.v+=k.payable;b.p+=k.paid;b.sites.add(c.site)});
  const filt='<div class="card"><div class="g2"><div><label>Site</label><select data-ctf="site"><option value="">All sites</option>'+sites.map(x=>'<option value="'+E(x)+'"'+(F.site===x?' selected':'')+'>'+E(siteLbl(x))+'</option>').join('')+'</select></div><div><label>Status</label><select data-ctf="status"><option value="">All</option><option value="active"'+(F.status==='active'?' selected':'')+'>Active</option><option value="closed"'+(F.status==='closed'?' selected':'')+'>Closed</option></select></div></div></div>';
  return'<div class="card"><div class="row sp"><b>🏗 Contractors – work agreements</b></div><div class="mu">One agreement per contractor per site: the bill (sq.ft / cu.ft / running ft / piece rate / lump sum) and how he is paid – <b>stage-wise</b>, <b>weekly as he asks</b>, or <b>daily attendance</b>. Daily attendance is still entered in Daily for record.</div>'+(A?'<button class="p" data-act="ctnew" style="width:100%;margin-top:8px">➕ New contractor / contract</button>':'')+'</div>'+
  (pend.length?'<div class="card" style="border:2px solid var(--or)"><b>⏳ Stage completion – verify ('+pend.length+')</b>'+pend.map(r=>{const c=S.ct.find(x=>x.no===r.no);const st=c&&c.stages[r.si];return'<div data-rid="'+E(r.id)+'" style="padding:8px 0;border-bottom:1px solid var(--ln)"><div class="row sp"><b>'+E(c?c.name:r.no)+' · '+E(c?c.site:'')+'</b><span class="mu" style="flex:0;white-space:nowrap">'+E(pName(r.byId||r.by,r.byName))+' · '+E(r.date)+'</span></div><div>Stage: <b>'+E(st?st.n:'?')+'</b> reported complete'+(r.note?'<br><span class="mu">'+E(r.note)+'</span>':'')+'</div><div class="row" style="margin-top:6px"><button class="p" data-act="ctrv">✔ Verify</button><button data-act="ctopen" data-no="'+E(r.no)+'">Open contract</button><button class="d" data-act="ctrr">✖ Reject</button></div></div>'}).join('')+'</div>':'')+
  (mine.length?'<div class="card"><b>📤 My completion reports</b>'+mine.map(r=>{const c=S.ct.find(x=>x.no===r.no),st=c&&c.stages[r.si];return'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(c?c.name:r.no)+' · '+E(st?st.n:'')+'<br><span class="mu">'+(r.status==='rejected'?'❌ Rejected'+(r.note?': '+E(r.note):''):'⏳ Waiting for admin')+'</span></span><button class="d" data-act="ctrx" data-rid="'+E(r.id)+'" style="flex:0;padding:5px 10px">'+(r.status==='rejected'?'Dismiss':'Cancel')+'</button></div>'}).join('')+'</div>':'')+
  filt+
  (A&&rows.length?'<div class="card"><b>🏠 Site-wise</b><div class="sc"><table><tr><th>Site</th><th class="r">Contracts</th><th class="r">Contract value</th><th class="r">Paid</th><th class="r">Balance</th><th class="r">Paid %</th></tr>'+Object.keys(bySite).sort().map(k=>{const a=bySite[k];return'<tr><td>'+E(k)+'</td><td class="r">'+a.n+'</td><td class="r">'+R(a.v)+'</td><td class="r">'+R(a.p)+'</td><td class="r"><b>'+R(a.v-a.p)+'</b></td><td class="r">'+(a.v>0?Math.round(a.p/a.v*100):0)+'%</td></tr>'}).join('')+'<tr><td><b>Total</b></td><td class="r">'+rows.length+'</td><td class="r"><b>'+R(T.v)+'</b></td><td class="r"><b>'+R(T.p)+'</b></td><td class="r"><b>'+R(T.v-T.p)+'</b></td><td class="r">'+(T.v>0?Math.round(T.p/T.v*100):0)+'%</td></tr></table></div></div>'+
   '<div class="card"><b>👷 Contractor-wise (limit vs taken)</b><div class="sc"><table><tr><th>Contractor</th><th class="r">Sites</th><th class="r">Contract limit</th><th class="r">Amount taken</th><th class="r">Balance</th><th class="r">Taken %</th></tr>'+Object.keys(byCon).sort().map(k=>{const b=byCon[k];return'<tr><td>'+E(k)+'</td><td class="r">'+b.sites.size+'</td><td class="r">'+R(b.v)+'</td><td class="r">'+R(b.p)+'</td><td class="r"><b>'+R(b.v-b.p)+'</b></td><td class="r">'+(b.v>0?Math.round(b.p/b.v*100):0)+'%</td></tr>'}).join('')+'</table></div><button data-act="ctcsv" style="margin-top:6px">⬇ Excel (CSV)</button></div>':'')+
  (rows.length?rows.map(({c,k})=>'<div class="card" data-ct="'+E(c.no)+'"><div class="row sp"><b>'+E(c.name)+'</b><span class="b po-'+((c.status||'active')==='closed'?'cancelled':'approved')+'" style="flex:0">'+((c.status||'active')==='closed'?'Closed':'Active')+'</span></div><div>'+E(c.trade)+' · '+E(sD(c.site))+'</div><div class="mu">'+E(CTPM[ctPm(c)])+(ctPm(c)==='stage'?' · Stages verified '+k.done+' / '+k.n:'')+(A?' · Contract ₹ '+R(k.payable)+' · Paid ₹ '+R(k.paid)+' · <b>Balance ₹ '+R(k.balance)+'</b>':'')+'</div>'+(A?'<div style="background:var(--pa);border-radius:6px;height:8px;margin:6px 0"><div style="background:var(--bl);height:8px;border-radius:6px;width:'+Math.min(100,k.pct)+'%"></div></div>':'')+'<button data-act="ctopen" data-no="'+E(c.no)+'">Open</button></div>').join(''):'<div class="card mu">No contracts yet.</div>');
}
function ctUserDetail(c){
  const pend=r=>S.ctreq.some(q=>q.kind!=='pay'&&q.status==='pending'&&q.no===c.no&&q.si===r&&q.byId===S.me.id);
  return'<div class="card"><button data-act="ctback" style="margin-bottom:8px">◀ Back</button><b>'+E(c.name)+'</b><div>'+E(c.trade)+' · '+E(sD(c.site))+'</div><div class="mu">'+E(c.scope||'')+'</div></div>'+
  (c.stages||[]).map((st,i)=>'<div class="card"><div class="row sp"><b>'+(i+1)+'. '+E(st.n)+'</b>'+ctBadge(st)+'</div>'+(!st.ver&&pm('lab')?(pend(i)?'<div class="mu">⏳ Completion reported – waiting for admin</div>':'<button class="g" data-act="ctreq" data-no="'+E(c.no)+'" data-si="'+i+'" style="margin-top:6px">✔ Work completed – request verification</button>'):'')+(pm('lab')?'<button data-act="ctpreq" data-no="'+E(c.no)+'" data-si="'+i+'" style="margin-top:6px">💰 Request payment</button>':'')+((S.ctreq||[]).some(q=>q.kind==='pay'&&q.status==='pending'&&q.no===c.no&&q.si===i&&q.byId===S.me.id)?'<div class="mu">⏳ A payment request is waiting for approval</div>':'')+'</div>').join('');
}
function ctDetail(c){
  const k=ctCalc(c),A=isA();
  const pays=(c.pays||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''));
  return'<div class="card"><button data-act="ctback" style="margin-bottom:8px">◀ Back</button><div class="row sp"><b style="font-size:17px">'+E(c.name)+'</b><span class="mu" style="flex:0">'+E(c.no)+'</span></div><div>'+E(c.trade)+' · '+E(sD(c.site))+(c.phone?' · '+E(c.phone):'')+'</div><div class="mu">'+E(c.scope||'')+'</div><div style="margin-top:4px"><span class="b po-approved">'+E(CTPM[ctPm(c)])+'</span></div>'+
  '<div class="row" style="margin-top:8px"><button data-act="ctedit">✏️ Edit contract</button><button class="p" data-act="ctbill">🧾 Bill / PDF</button><button class="g" data-act="ctsettle">🏁 Settle & close</button><button data-act="ctclose">'+((c.status||'active')==='closed'?'Reopen':'Close only')+'</button><button class="d" data-act="ctdel">Delete</button></div></div>'+
  '<div class="card"><b>🧮 Bill – '+E(CTBN[c.basis]||CTBN.sqft)+'</b>'+(c.basis==='lump'?'<div class="mu">Lump sum agreement</div>':'<div class="sc"><table><tr><th>Work</th><th class="r">'+E(ctBU(c))+'</th><th class="r">Rate</th><th class="r">Amount</th></tr>'+(c.lines||[]).map(l=>'<tr><td>'+E(l.d)+'</td><td class="r">'+R(l.a)+'</td><td class="r">'+R(l.r)+'</td><td class="r">'+R(num(l.a)*num(l.r))+'</td></tr>').join('')+'</table></div>')+
  '<div class="tot"><div class="tl"><span>Contract value</span><b>₹ '+R(k.value)+'</b></div>'+(c.adj&&c.adj.length?c.adj.map((x,i)=>'<div class="tl"><span>'+E(x.d)+' <a href="#" data-act="ctadjdel" data-i="'+i+'" style="color:var(--rd)">✕</a></span><b>'+(num(x.a)>=0?'+':'')+R(x.a)+'</b></div>').join('')+'<div class="tl"><span>Payable total</span><b>₹ '+R(k.payable)+'</b></div>':'')+''+(k.pm==='stage'?'<div class="tl"><span>Advance paid</span><b>₹ '+R(k.adv)+'</b></div><div class="tl"><span>Stage balances paid</span><b>₹ '+R(k.bal)+'</b></div>':'<div class="tl"><span>Payments recorded here</span><b>₹ '+R(k.paid0)+'</b></div>')+(k.labPaid?'<div class="tl"><span>Given on labour sheets / weekly pay (this site)</span><b>₹ '+R(k.labPaid)+'</b></div>':'')+'<div class="tl"><span>Total paid</span><b>₹ '+R(k.paid)+'</b></div><div class="tl big"><span>'+(k.balance<0?'Excess paid (to adjust)':'Remaining balance')+'</span><b>₹ '+R(Math.abs(k.balance))+'</b></div></div>'+
  '<div style="background:var(--pa);border-radius:6px;height:10px;margin:8px 0"><div style="background:var(--bl);height:10px;border-radius:6px;width:'+Math.min(100,k.pct)+'%"></div></div><div class="mu">'+Math.round(k.pct)+'% of the limit taken</div><button data-act="ctadj" style="margin-top:6px">± Extra work / maintenance bill / deduction</button></div>'+(k.pm!=='stage'?'<div class="card"><b>'+(k.pm==='ask'?'💰 Weekly payments – as contractor asks':'📆 Attendance – weekly pay')+'</b><div class="tot" style="margin-top:6px"><div class="tl"><span>Attendance so far (record)</span><b>'+R(k.lab.heads)+' man-days · ₹ '+R(k.lab.cost)+'</b></div>'+(k.pm==='ask'&&num(c.limit)>0?'<div class="tl"><span>Weekly limit</span><b>₹ '+R(c.limit)+'</b></div><div class="tl"><span>Paid this week</span><b>₹ '+R(ctWeekPaid(c,addDays(today(),-((new Date(today()+'T00:00:00').getDay()+6)%7))))+'</b></div>':'')+'</div>'+(k.pm==='ask'?'<div class="mu">Pay what he asks for (enter as Advance in Daily, or here). Attendance is not used for his pay; the agreement value is the limit.</div><button class="g" data-act="ctpay" data-k="other" data-si="-1" style="margin-top:6px">💰 Pay now (as requested)</button>':'<div class="mu">Weekly wages are calculated in Weekly salary from the daily attendance. The agreement value is for reference / final bill.</div>')+'</div>':'')+
  (c.stages||[]).map((st,i)=>{const x=k.stages[i];return'<div class="card" data-si="'+i+'"><div class="row sp"><b>'+(i+1)+'. '+E(st.n)+' ('+E(st.pct)+'%)</b>'+ctBadge(st)+'</div><div class="tot"><div class="tl"><span>Stage amount</span><b>₹ '+R(x.amt)+'</b></div><div class="tl"><span>Advance (planned ₹ '+R(x.adv)+')</span><b>paid ₹ '+R(x.paidAdv)+'</b></div><div class="tl"><span>Balance paid</span><b>₹ '+R(x.paidBal)+'</b></div><div class="tl big"><span>Due for this stage</span><b>₹ '+R(x.due)+'</b></div></div>'+
   (st.ver?'<div class="mu">Verified '+E(st.verDate||'')+' by '+E(st.verBy||'')+'</div>':'')+
   '<div class="row" style="margin-top:6px">'+(x.advDue>0?'<button class="g" data-act="ctpay" data-k="advance">💰 Pay advance ('+R(x.advDue)+')</button>':'<button data-act="ctpay" data-k="advance">💰 Advance</button>')+(!st.ver?'<button class="p" data-act="ctver">✔ Verify completion</button>':'<button data-act="ctunver">Undo verify</button>')+(x.due>0.004?'<button class="g" data-act="ctpay" data-k="balance">💰 Pay balance</button>':'')+'</div></div>'}).join('')+
  '<div class="card"><b>🧾 Payments</b>'+(pays.length?pays.map(p=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(p.date)+' · '+(p.type==='advance'?'Advance':p.type==='balance'?'Balance':'Payment')+' · '+E(p.si>=0&&c.stages[p.si]?c.stages[p.si].n:'General')+'<br><span class="mu">'+E(p.mode||'')+(p.note?' · '+E(p.note):'')+proofBtn(p.ph)+'</span></span><b style="flex:0;white-space:nowrap">₹ '+R(p.amt)+'</b><button class="d" data-act="ctpdel" data-id="'+E(p.id)+'" style="flex:0;padding:5px 10px">✕</button></div>').join(''):'<div class="mu">No payments yet.</div>')+'<button data-act="ctpay" data-k="other" data-si="-1" style="margin-top:8px">＋ General payment (not for a stage)</button></div>';
}
const ctBNow=()=>{const e=document.getElementById('ct_basis');return e?e.value:((S.ctv.form||{}).basis||'sqft')};
function ctRowLine(l,b){l=l||{};b=b||ctBNow();return'<div class="it ctr"><div class="row"><input class="cd" placeholder="Work (e.g. Brickwork)" value="'+E(l.d||'')+'"><button class="d" data-act="ctrm" style="flex:0">✕</button></div><div class="g3"><div><label class="lq">'+E(CTBU[b]||'Sq.ft')+'</label><input class="ca" type="number" min="0" step="any" inputmode="decimal" value="'+E(l.a==null?'':l.a)+'"></div><div><label class="lr">'+E(CTBR[b]||'Rate ₹/sq.ft')+'</label><input class="cr" type="number" min="0" step="any" inputmode="decimal" value="'+E(l.r==null?'':l.r)+'"></div><div><label>Amount</label><input class="cm" readonly></div></div></div>'}
function ctRowStage(st){st=st||{};return'<div class="it ctr"><div class="row"><input class="sn" placeholder="Stage name" value="'+E(st.n||'')+'"><button class="d" data-act="ctrm" style="flex:0">✕</button></div><div class="g3"><div><label>% of contract</label><input class="sp" type="number" min="0" step="any" inputmode="decimal" value="'+E(st.pct==null?'':st.pct)+'"></div><div><label>Advance ₹</label><input class="sa" type="number" min="0" step="any" inputmode="decimal" value="'+E(st.adv==null?'':st.adv)+'"></div><div><label>Stage ₹ / balance</label><input class="sm" readonly></div></div></div>'}
function vCtForm(){
  const v=S.ctv.form;
  $('#view').innerHTML='<div class="card" id="ctfm"><div class="sec">'+(v.no?'Edit contract '+E(v.no):'New contractor / contract')+'</div>'+
  '<div class="g2"><div><label>Contractor name</label><input id="ct_name" list="ct_names" value="'+E(v.name||'')+'"><datalist id="ct_names">'+conNames().map(n=>'<option value="'+E(n)+'">'+E(conDes(n))+'</option>').join('')+'</datalist></div><div><label>Phone</label><input id="ct_phone" value="'+E(v.phone||'')+'"></div></div>'+
  '<div class="g2"><div><label>Trade</label><select id="ct_trade">'+TRADES.map(t=>'<option'+(t===v.trade?' selected':'')+'>'+t+'</option>').join('')+'</select></div><div><label>Site</label>'+cbx('site','','ct_site',v.site,'Choose or type')+'</div></div>'+
  '<label>Scope of work</label><input id="ct_scope" value="'+E(v.scope||'')+'">'+
  '<div class="sec">1. How will he be paid?</div><select id="ct_pm">'+Object.keys(CTPM).map(x=>'<option value="'+x+'"'+((v.pm||(v.no?ctPm(v):'stage'))===x?' selected':'')+'>'+CTPM[x]+'</option>').join('')+'</select><div class="mu">Stage-wise: advance + balance after each verified stage. Weekly as asked: he asks an amount each week (10,000 / 25,000…) – attendance is not used, the agreement value is the limit. Daily attendance: labour × rate, paid weekly.</div><div id="ct_limw"'+((v.pm||'stage')==='ask'?'':' style="display:none"')+'><label>Weekly limit ₹ (optional – warns when exceeded)</label><input id="ct_lim" type="number" min="0" step="any" inputmode="decimal" value="'+E(v.limit==null?'':v.limit)+'"></div>'+
  '<div class="sec">2. Bill – rate basis</div><select id="ct_basis">'+Object.keys(CTBN).map(x=>'<option value="'+x+'"'+((v.basis||'sqft')===x?' selected':'')+'>'+CTBN[x]+'</option>').join('')+'</select>'+
  '<div id="ct_lines"'+(v.basis==='lump'?' style="display:none"':'')+'>'+(v.lines&&v.lines.length?v.lines:[{}]).map(l=>ctRowLine(l,v.basis)).join('')+'<button class="g" data-act="ctaddline" style="margin-top:6px;width:100%">＋ Add work line</button></div>'+
  '<div id="ct_lump"'+(v.basis==='lump'?'':' style="display:none"')+'><label>Lump sum ₹</label><input id="ct_lumpv" type="number" min="0" step="any" inputmode="decimal" value="'+E(v.lump==null?'':v.lump)+'"></div>'+
  '<div class="tot" id="ct_tot"></div>'+
  '<div id="ct_stw"'+((v.pm||(v.no?ctPm(v):'stage'))==='stage'?'':' style="display:none"')+'><div class="sec">3. Payment stages</div><div class="row"><button class="g" data-act="ctpreset" data-k="res">Residential building stages</button><button data-act="ctpreset" data-k="one">Single stage</button></div><div id="ct_stages">'+(v.stages&&v.stages.length?v.stages:[{}]).map(ctRowStage).join('')+'</div><button class="g" data-act="ctaddstage" style="margin-top:6px;width:100%">＋ Add stage</button><div class="mu" id="ct_pct"></div></div>'+
  '<div class="row" style="margin-top:12px"><button class="p" data-act="ctsave">💾 Save contract</button><button data-act="ctfcancel">Cancel</button></div></div>';
  ctUpd();
}
function ctFormCollect(){
  const g=id=>(($('#'+id)||{}).value||'').trim(),basis=g('ct_basis');
  return{name:g('ct_name'),phone:g('ct_phone'),trade:g('ct_trade'),site:g('ct_site'),scope:g('ct_scope'),basis,pm:g('ct_pm')||'stage',limit:g('ct_lim'),
    lines:$$('#ct_lines .ctr').map(r=>({d:r.querySelector('.cd').value.trim(),a:r.querySelector('.ca').value,r:r.querySelector('.cr').value})).filter(l=>l.d||num(l.a)),
    lump:g('ct_lumpv'),
    stages:$$('#ct_stages .ctr').map(r=>({n:r.querySelector('.sn').value.trim(),pct:r.querySelector('.sp').value,adv:r.querySelector('.sa').value})).filter(x=>x.n||num(x.pct))};
}
function ctUpd(){
  if(!$('#ct_tot'))return;
  const o=ctFormCollect();
  $$('#ct_lines .ctr').forEach(r=>{r.querySelector('.cm').value=R(num(r.querySelector('.ca').value)*num(r.querySelector('.cr').value))});
  const value=o.basis==='lump'?num(o.lump):sumA(o.lines,l=>num(l.a)*num(l.r)),sqft=sumA(o.lines,l=>num(l.a));
  $('#ct_tot').innerHTML=(o.basis==='lump'?'':'<div class="tl"><span>Total quantity</span><b>'+R(sqft)+' '+E((CTBU[o.basis]||'Sq.ft').toLowerCase())+'</b></div>')+'<div class="tl big"><span>Contract value</span><b>₹ '+R(value)+'</b></div>';
  let tp=0;$$('#ct_stages .ctr').forEach(r=>{const p=num(r.querySelector('.sp').value),a=num(r.querySelector('.sa').value),amt=Math.round(value*p)/100;tp+=p;r.querySelector('.sm').value=R(amt)+' / '+R(amt-a)});
  const e=$('#ct_pct');e.textContent='Stages total: '+Math.round(tp*100)/100+'% '+(Math.abs(tp-100)<.01?'✔':'– must be 100%');e.style.color=Math.abs(tp-100)<.01?'var(--gr)':'var(--rd)';
}
function ctPreset(k){
  const o=ctFormCollect();const st=k==='one'?[{n:'Full work',pct:100}]:STAGES.map(x=>({n:x[0],pct:x[1]}));
  S.ctv.form=Object.assign({},S.ctv.form,o,{stages:st});vCtForm();
}
async function ctSave(){
  if(S.saving)return;if(!isA())return;
  const o=ctFormCollect(),v=S.ctv.form;
  if(!o.name||!o.site)return note('Contractor name and Site are required',1);
  const value=o.basis==='lump'?num(o.lump):sumA(o.lines,l=>num(l.a)*num(l.r));
  const stg=o.pm==='stage';
  if(stg&&!(value>0))return note('Enter the work lines (quantity × rate) or a lump sum',1);
  if(stg&&(!o.stages.length||o.stages.some(x=>!x.n)))return note('Every stage needs a name',1);
  const tp=sumA(o.stages,x=>num(x.pct));if(stg&&Math.abs(tp-100)>.01)return note('Stage percentages must total 100 (now '+Math.round(tp*100)/100+')',1);
  if(stg&&o.stages.some(x=>num(x.adv)<0))return note('Advance cannot be negative',1);
  S.saving=true;
  try{
    let no=v.no||nextCt();if(!v.no)while((await S.db.collection('contr').doc(no).get()).exists)no='CT-'+String(+no.slice(3)+1).padStart(4,'0');
    const old=v.no?S.ct.find(c=>c.no===v.no):null;
    const stages=o.pm!=='stage'?[]:o.stages.map((x,i)=>Object.assign({},old&&old.stages&&old.stages[i]&&old.stages[i].n===x.n?old.stages[i]:{},{n:x.n,pct:num(x.pct),adv:num(x.adv)}));
    const rec=Object.assign({status:'active',pays:[],adj:[]},old||{},{no,name:o.name,phone:o.phone,trade:o.trade,site:o.site,scope:o.scope,basis:o.basis,pm:o.pm,limit:num(o.limit),lines:o.basis==='lump'?[]:o.lines.map(l=>({d:l.d,a:num(l.a),r:num(l.r)})),lump:o.basis==='lump'?num(o.lump):0,stages,byName:(old&&old.byName)||S.me.name,ts:Date.now()});
    await S.db.collection('contr').doc(no).set(rec);
    try{await mastersFrom({site:o.site,items:[]})}catch(e){}
    S.ctv.form=null;S.ctv.sel=no;note('Contract saved');vLabour();
  }catch(e){note('Could not save: '+(e.code||e.message),1)}
  finally{S.saving=false}
}
async function ctSet(no,patch){await S.db.collection('contr').doc(no).update(Object.assign({ts:Date.now()},patch))}
async function ctAct(a,x){
  const c=S.ct.find(q=>q.no===S.ctv.sel);
  try{
    if(a==='ctpay'){
      const si=x.si!==undefined?+x.si:-1,k=ctCalc(c),st=si>=0?k.stages[si]:null;
      if(st&&x.k==='balance'&&!c.stages[si].ver&&!(await cf('This stage is not verified yet. Pay the balance anyway?')))return;
      const def=st?(x.k==='advance'?st.advDue||st.adv:st.due):k.balance;
      const v=await dlg('<b>'+(x.k==='advance'?'Advance':x.k==='balance'?'Balance':'Payment')+' – '+E(c.name)+(st?' · '+E(c.stages[si].n):'')+'</b><label>Amount ₹</label><input type="number" step="any" value="'+(Math.max(0,Math.round(def*100)/100)||'')+'"><label>Date</label><input type="date" value="'+today()+'"><label>Mode</label>'+modeSel('Cash')+'<label>Note</label><input><label>📎 Payment screenshot / proof (optional)</label><input type="file" accept="image/*" multiple>');
      if(v===null)return;const amt=num(v[0]);if(!(amt>0))return note('Enter an amount',1);
      if(ctPm(c)==='ask'&&num(c.limit)>0){const dd=v[1]||today(),dow=(new Date(dd+'T00:00:00').getDay()+6)%7,wk=addDays(dd,-dow),sofar=ctWeekPaid(c,wk);if(sofar+amt>num(c.limit)+.005&&!(await cf('Weekly limit is ₹ '+R(c.limit)+'. Already paid this week ₹ '+R(sofar)+'; with this ₹ '+R(amt)+' it becomes ₹ '+R(sofar+amt)+'. Continue?')))return}
      if(amt>k.balance+0.005&&!(await cf('This exceeds the remaining balance of the contract (₹ '+R(k.balance)+'). Continue?')))return;
      const ph=await payPh(v.files[0],{contract:c.no});const p=Object.assign({id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),date:v[1]||today(),si,type:x.k,amt,mode:v[2],note:v[3],by:S.me.name},ph.length?{ph}:{});
      await ctSet(c.no,{pays:(c.pays||[]).concat([p])});note('Payment saved');
    }else if(a==='ctver'){
      const i=+x.si;if(!(await cf('Verify that "'+c.stages[i].n+'" is completed?')))return;
      const st=c.stages.map((s,j)=>j===i?Object.assign({},s,{ver:true,verDate:today(),verBy:S.me.name}):s);await ctSet(c.no,{stages:st});
      for(const r of S.ctreq.filter(q=>q.no===c.no&&q.si===i))await S.db.collection('ctreq').doc(r.id).delete();note('Stage verified');
    }else if(a==='ctunver'){const i=+x.si;const st=c.stages.map((s,j)=>j===i?Object.assign({},s,{ver:false}):s);await ctSet(c.no,{stages:st});note('Verification removed')}
    else if(a==='ctpdel'){if(!(await cf('Delete this payment?')))return;const dp=c.pays.find(p=>p.id===x.id);await ctSet(c.no,{pays:c.pays.filter(p=>p.id!==x.id)});if(dp&&dp.ph)await clDropPh(dp.ph);note('Deleted')}
    else if(a==='ctadj'){
      const v=await dlg('<b>Extra work (+) / deduction (−)</b><label>Description</label><input><label>Amount ₹ (use − for deduction)</label><input type="number" step="any">');if(v===null)return;
      if(!v[0]||!num(v[1]))return note('Enter description and amount',1);
      await ctSet(c.no,{adj:(c.adj||[]).concat([{d:v[0],a:num(v[1]),date:today()}])});note('Added');
    }else if(a==='ctadjdel'){await ctSet(c.no,{adj:c.adj.filter((_,i)=>i!==+x.i)})}
    else if(a==='ctsettle'){
      const k=ctCalc(c),bal=Math.round(k.balance*100)/100;
      if(bal>0.5){note('Balance ₹ '+R(bal)+' is still to be paid to '+c.name+'. Pay it first, then settle.',1);return}
      if(bal<-0.5){
        if(!(await cf('Excess paid ₹ '+R(-bal)+' to '+c.name+' on '+c.site+'. Close this agreement and carry the excess forward as an advance for his next project?')))return;
        const nid='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
        await S.db.collection('cob').doc(nid).set({id:nid,con:c.name,amt:Math.round(bal*100)/100,date:today(),site:c.site+' ('+c.no+' settled)',note:'Excess paid – carried forward as advance',by:S.me.id,byName:S.me.name,ts:Date.now()});
        await ctSet(c.no,{status:'closed',settled:{date:today(),amt:bal}});note('Settled. Excess ₹ '+R(-bal)+' carried forward as his advance.')}
      else{if(!(await cf('Accounts are clear. Close this agreement?')))return;await ctSet(c.no,{status:'closed',settled:{date:today(),amt:0}});note('Settled & closed')}
    }
    else if(a==='ctclose'){await ctSet(c.no,{status:(c.status||'active')==='closed'?'active':'closed'});note('Updated')}
    else if(a==='ctdel'){if(!(await cf('Delete contract '+c.no+' and all its payment records?')))return;await S.db.collection('contr').doc(c.no).delete();S.ctv.sel=null;note('Deleted')}
  }catch(e){note('Failed: '+(e.code||e.message),1)}
}
async function ctReqAct(a,id){
  try{
    const r=S.ctreq.find(q=>q.id===id);
    if(a==='ctrv'){const c=S.ct.find(q=>q.no===r.no);if(!c)return;const st=c.stages.map((s,j)=>j===r.si?Object.assign({},s,{ver:true,verDate:today(),verBy:S.me.name}):s);await ctSet(c.no,{stages:st});await S.db.collection('ctreq').doc(id).delete();note('Stage verified')}
    else if(a==='ctrr'){const v=await dlg('<b>Reject</b><label>Reason</label><input>');if(v===null)return;await S.db.collection('ctreq').doc(id).update({status:'rejected',note:v[0]||''});note('Rejected')}
    else if(a==='ctrx'){await S.db.collection('ctreq').doc(id).delete();note('Removed')}
  }catch(e){note('Failed: '+(e.code||e.message),1)}
}
async function ctPayOk(r){
  const c=S.ct.find(q=>q.no===r.no);if(!c)return note('Contract not found',1);
  const p={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),date:today(),si:r.si,type:r.type||'payment',amt:num(r.amt),mode:r.mode||'',note:(r.note?r.note+' · ':'')+'requested by '+(r.byName||''),by:S.me.name};
  await ctSet(c.no,{pays:(c.pays||[]).concat([p])});await S.db.collection('ctreq').doc(r.id).delete();note('Payment approved & recorded')
}
function ctPayReq(no,si){
  if(!pm('lab'))return;
  const c=S.ct.find(q=>q.no===no),stn=c&&c.stages&&c.stages[si]?c.stages[si].n:'';
  ovx('<b>💰 Request contractor payment</b><div class="mu">'+E(c?c.name:no)+(stn?' · '+E(stn):'')+'</div><label>Type</label><select id="cp_t"><option value="advance">Advance</option><option value="balance">Stage balance</option><option value="payment">Other payment</option></select><label>Amount ₹</label><input id="cp_a" inputmode="decimal"><label>Mode</label>'+modeSel('Cash','cp_m')+'<label>Note</label><input id="cp_n" placeholder="optional">','Send for approval',async d=>{
    const g=k=>d.querySelector('#cp_'+k).value.trim(),amt=num(g('a'));if(!(amt>0)){note('Enter the amount',1);return false}
    try{await S.db.collection('ctreq').doc('p'+Date.now().toString(36)+Math.random().toString(36).slice(2,4)).set({kind:'pay',status:'pending',no,si,type:g('t'),amt,mode:g('m'),note:g('n'),date:today(),byId:S.me.id,byName:S.me.name,ts:Date.now()});note('Payment request sent for approval')}
    catch(e){note('Could not send: '+(e.code||e.message),1);return false}
    return true});
}
async function ctUserReq(no,si){
  if(!pm('lab'))return;
  const v=await dlg('<b>Work completed – ask admin to verify</b><label>Note (optional)</label><input>');if(v===null)return;
  try{await S.db.collection('ctreq').doc('c_'+String(S.me.id).slice(-8)+'_'+no+'_'+si).set({status:'pending',no,si,note:v[0]||'',date:today(),byId:S.me.id,byName:S.me.name,ts:Date.now()});note('Sent to admin for verification')}
  catch(e){note('Could not send: '+(e.code||e.message),1)}
}
function ctText(c){
  const k=ctCalc(c);
  return'*NACHIYAR CONSTRUCTION – CONTRACTOR BILL*\n'+c.name+' ('+c.trade+')\nSite: '+sD(c.site)+'\n'+(c.basis==='lump'?'Lump sum':(c.lines||[]).map(l=>'• '+l.d+': '+R(l.a)+' '+ctBU(c).toLowerCase()+' × '+R(l.r)+' = '+R(num(l.a)*num(l.r))).join('\n'))+'\nContract value: Rs '+R(k.value)+(k.adj?'\nExtras/deductions: Rs '+R(k.adj):'')+'\nPayment: '+CTPM[k.pm]+'\n'+k.stages.map((x,i)=>(i+1)+'. '+c.stages[i].n+' ('+c.stages[i].pct+'%) Rs '+R(x.amt)+' – paid Rs '+R(x.paid)+(c.stages[i].ver?' ✔':'')).join('\n')+'\nPaid: Rs '+R(k.paid)+'\n*Balance: Rs '+R(k.balance)+'*';
}
async function ctPdf(c){
  note('Making PDF…');
  const k=ctCalc(c),P=Pdf(),W=P.W,T=(s,x,y,z,b,a,m)=>P.T(s,x,y,z,b,a,m);
  T('NACHIYAR CONSTRUCTION',W/2,P.y,46,1,'center');P.y+=44;T('CONTRACTOR BILL',W/2,P.y,28,1,'center');P.y+=26;P.L();P.y+=42;
  [['Contractor: '+c.name,'Contract: '+c.no],['Trade: '+c.trade,'Date: '+today()],['Site: '+sD(c.site),'Phone: '+(c.phone||'-')]].forEach((r,i)=>{T(r[0],60,P.y,i?26:30,!i,'left',600);T(r[1],700,P.y,26,0,'left',480);P.y+=40});
  if(c.scope){T('Scope: '+c.scope,60,P.y,24,0,'left',1120);P.y+=38}
  P.L();P.y+=40;
  if(c.basis!=='lump'){
    T('Bill – '+(CTBN[c.basis]||'Measured work'),60,P.y,26,1,'left',1120);P.y+=36;T('Work',60,P.y,24,1);T(ctBU(c),700,P.y,24,1,'right');T('Rate',900,P.y,24,1,'right');T('Amount',1180,P.y,24,1,'right');P.y+=14;P.L();P.y+=34;
    (c.lines||[]).forEach(l=>{if(P.y>P.H-300)P.np();T(l.d,60,P.y,24,0,'left',560);T(R(l.a),700,P.y,24,0,'right');T(R(l.r),900,P.y,24,0,'right');T(R(num(l.a)*num(l.r)),1180,P.y,24,0,'right');P.y+=38});
    P.L();P.y+=38;
  }
  T('CONTRACT VALUE',60,P.y,28,1);T('Rs '+R(k.value),1180,P.y,28,1,'right');P.y+=44;
  (c.adj||[]).forEach(x=>{T(x.d,60,P.y,24,0,'left',800);T((num(x.a)>=0?'+ ':'- ')+'Rs '+R(Math.abs(x.a)),1180,P.y,24,0,'right');P.y+=36});
  if(k.adj){T('PAYABLE TOTAL',60,P.y,26,1);T('Rs '+R(k.payable),1180,P.y,26,1,'right');P.y+=44}
  if(k.pm==='stage'){P.y+=10;T('Stage-wise payment',60,P.y,26,1);P.y+=38;
  T('Stage',60,P.y,22,1);T('%',560,P.y,22,1,'right');T('Amount',730,P.y,22,1,'right');T('Advance',880,P.y,22,1,'right');T('Balance',1030,P.y,22,1,'right');T('Status',1180,P.y,22,1,'right');P.y+=12;P.L();P.y+=32;
  k.stages.forEach((x,i)=>{if(P.y>P.H-300)P.np();const s=c.stages[i];T((i+1)+'. '+s.n,60,P.y,22,0,'left',440);T(s.pct,560,P.y,22,0,'right');T(R(x.amt),730,P.y,22,0,'right');T(R(x.paidAdv),880,P.y,22,0,'right');T(R(x.paidBal),1030,P.y,22,0,'right');T(s.ver?'Verified':'Pending',1180,P.y,22,0,'right');P.y+=36})}else{T('Payment method: '+CTPM[k.pm]+(num(c.limit)>0?' · weekly limit Rs '+R(c.limit):''),60,P.y,24,1,'left',1120);P.y+=44}
  P.L();P.y+=40;
  [['Total paid',k.paid],['BALANCE TO PAY',k.balance,1]].forEach(r=>{T(r[0],640,P.y,r[2]?30:25,r[2]);T('Rs '+R(r[1]),1180,P.y,r[2]?30:25,r[2],'right');P.y+=46});
  if((c.pays||[]).length){P.y+=10;T('Payments',60,P.y,26,1);P.y+=38;(c.pays||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(p=>{if(P.y>P.H-200)P.np();T(p.date+'   '+(p.type==='advance'?'Advance':p.type==='balance'?'Balance':'Other')+' - '+(p.si>=0&&c.stages[p.si]?c.stages[p.si].n:'General')+'   '+(p.mode||''),60,P.y,22,0,'left',900);T('Rs '+R(p.amt),1180,P.y,22,0,'right');P.y+=34})}
  if(P.y>P.H-200)P.np();
  const sy=Math.max(P.y+110,P.H-150);
  ['Contractor','Site Engineer','Accounts / Owner'].forEach((r,i)=>{P.x.fillRect(60+i*400,sy,340,2);T(r,60+i*400+170,sy+32,22,0,'center',340)});
  await savePdf('Bill_'+c.no+'_'+c.name.replace(/[^A-Za-z0-9]+/g,'_')+'.pdf',P);
}
function ctBill(c){
  const t=ctText(c),d=document.createElement('div');d.className='ov';
  d.innerHTML='<div class="card"><b>Bill – '+E(c.name)+'</b><button class="p" id="b1" style="width:100%;margin-top:8px">📄 Download PDF bill</button><button id="b2" style="width:100%;margin-top:8px">💬 Share as text</button><label>Or copy this text</label><textarea id="b3" rows="8" readonly>'+E(t)+'</textarea><button id="b5" style="width:100%;margin-top:8px">Close</button></div>';
  document.body.appendChild(d);
  d.querySelector('#b5').onclick=()=>d.remove();d.querySelector('#b1').onclick=()=>ctPdf(c);
  d.querySelector('#b2').onclick=async()=>{try{if(!navigator.share)throw 0;await navigator.share({text:t})}catch(e){d.querySelector('#b3').select();note('Copy the selected text',1)}};
  d.querySelector('#b3').onclick=e=>e.target.select();
}
async function ctCsv(){
  if(!S.dl)return note('Download not available here',1);
  const F=S.ctv.f,L=S.ct.filter(c=>(!F.site||c.site===F.site)&&(!F.status||(c.status||'active')===F.status));
  const head=['Contract','Site','Contractor','Trade','Contract value','Extras/deductions','Payable','Advance paid','Balances paid','Total paid','Balance','Taken %','Stages verified','Stages','Status'];
  const rows=L.map(c=>{const k=ctCalc(c);return[c.no,c.site,c.name,c.trade,k.value,k.adj,k.payable,k.adv,k.bal,k.paid,k.balance,Math.round(k.pct),k.done,k.n,c.status||'active']});
  const data='﻿'+[head].concat(rows).map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n');
  try{await S.dl.save({filename:'contractors_'+today()+'.csv',data})}catch(e){if(e.code!=='declined')note('Download failed: '+(e.code||e.message),1)}
}

