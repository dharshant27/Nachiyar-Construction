/* ===== Budget planner (day / week / month) ===== */
const BP={mode:'week',d:'',site:'',open:null};
try{BP.open=localStorage.getItem('bp_open')}catch(e){}
function bpRange(){const d=BP.d||(BP.d=today());if(BP.mode==='day')return[d,d];if(BP.mode==='week'){const dw=new Date(dUTC(d)).getUTCDay(),a=dAdd(d,-((dw+6)%7));return[a,dAdd(a,6)]}const y=+d.slice(0,4),m=+d.slice(5,7);return[d.slice(0,8)+'01',d.slice(0,8)+String(new Date(Date.UTC(y,m,0)).getUTCDate()).padStart(2,'0')]}
function bpLabour(a,b){const T=today(),ok=x=>!BP.site||low(x.site)===low(BP.site),from=dAdd(T,-28);let tot=0;(S.ls||[]).forEach(d=>{if(d.date>=from&&d.date<T&&ok(d))tot+=shc(d).cost});const avg=tot/28,day={};let est=0;
  for(let x=a;x<=b;x=dAdd(x,1)){let v;if(x<=T){v=0;(S.ls||[]).forEach(d=>{if(d.date===x&&ok(d))v+=shc(d).cost});day[x]={v,e:false}}else{v=avg;day[x]={v,e:true}}est+=v}
  return{total:est,day,avg}}
function bpItems(a,b){
  const T=today(),cur=a<=T&&T<=b,ok=s=>!BP.site||!s||low(s)===low(BP.site),okS=s=>!BP.site||low(s||'')===low(BP.site);
  const out=[],inn=[];
  const put=(L,c,dt,w,p,amt,od)=>{if(!(amt>0.5))return;let d=dt;if(d){if(d>=a&&d<=b){}else if(cur&&d<T){od=true;d=T}else return}else{if(!cur)return;d=T}L.push({c,d,w,p,amt,od:!!od||(dt&&dt<T)})};
  vdueRows().forEach(x=>{if(okS(x.v.site))put(out,'Vendor bills (credit due)',x.dd,'Bill '+(x.v.no||''),x.v.vendor,x.bal)});
  (S.chq||[]).forEach(c=>{if((c.st||'issued')==='issued'&&c.date&&okS(c.site))put(out,'Cheques issued',c.date,'Cheque '+(c.bank||'')+' #'+(c.no||''),c.vendor,num(c.amt))});
  (S.rbi||[]).forEach(r=>{if(r.status!=='paid'&&r.date&&okS(r.site))put(out,'Recurring bills',r.date,'Recurring bill',r.name,num(r.amt))});
  (S.ct||[]).forEach(c=>{if(!okS(c.site))return;let k;try{k=ctCalc(c)}catch(e){return}k.stages.forEach((s,i)=>{if((c.stages[i]||{}).ver&&s.due>0.5)put(out,'Contractor stages (verified, unpaid)',null,(c.name||c.no)+' – '+((c.stages[i]||{}).n||''),c.name||'',s.due)})});
  (S.cl||[]).forEach(c=>{if(c.status==='approved'&&okS(c.site))put(out,'Staff claims (approved, unpaid)',null,'Claim '+(c.no||''),c.byName||'',clRem(c))});
  (S.py||[]).forEach(x=>{if(x.status==='paid'||BP.site)return;const nm=new Date(Date.UTC(+x.month.slice(0,4),+x.month.slice(5,7),1)).toISOString().slice(0,10).slice(0,8)+'05';put(out,'Staff salary (assumed paid on the 5th)',nm,'Salary '+mLbl(x.month),x.name,pyNet(x))});
  (S.rg.bplan||[]).forEach(r=>{if(r.status==='done'||!okS(r.site))return;put(/^Receipt/.test(r.type||'')?inn:out,'Planned items',r.date,r.desc||'',r.party||'',num(r.amt))});
  cbBills().forEach(x=>{if(x.status==='raised'&&okS(x.site)&&x.due)put(inn,'Client bills due',x.due,(x.name||'Stage bill'),x.site,num(x.amt)-cbRec(x))});
  const lb=bpLabour(a,b);
  let noDue=0;S.V.forEach(v=>{const bl=calc(v).bal;if(bl>0.5&&!(vcDays(v.vendor)>0)&&okS(v.site))noDue+=bl});
  let cnd=0;cbBills().forEach(x=>{if(x.status==='raised'&&okS(x.site)&&!x.due)cnd+=Math.max(0,num(x.amt)-cbRec(x))});
  return{out,inn,lb,noDue,cnd,cur};
}
function bpData(){const[a,b]=bpRange(),I=bpItems(a,b),outT=I.out.reduce((s,x)=>s+x.amt,0)+I.lb.total,inT=I.inn.reduce((s,x)=>s+x.amt,0),op=num(BP.open);return{a,b,I,outT,inT,op,close:op+inT-outT}}
function vBplan(){
  if(!(isA()||pm('fin'))){$('#view').innerHTML='<div class="card mu">Budget planner is for admin / finance users.</div>';return}
  const D=bpData(),I=D.I,T=today(),sites=siteNames();
  const lbl=BP.mode==='day'?dFmt(D.a):BP.mode==='week'?dFmt(D.a)+' – '+dFmt(D.b):new Date(dUTC(D.a)).toLocaleDateString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'});
  let h='<div class="card"><b>💼 Budget planner</b><div class="mu">What money is needed and what is already committed – by day, week or month.</div><div class="row" style="margin-top:8px">'+['day','week','month'].map(m=>'<button '+(BP.mode===m?'class="p" ':'')+'data-act="bplm" data-m="'+m+'">'+{day:'Day',week:'Week',month:'Month'}[m]+'</button>').join('')+'</div><div class="row sp" style="margin-top:8px"><button data-act="bplp" style="flex:0">◀</button><b style="text-align:center;flex:1">'+E(lbl)+'</b><button data-act="bpln" style="flex:0">▶</button></div><div class="row" style="margin-top:6px"><button data-act="bplt">Today</button><select data-bp="site"><option value="">All sites</option>'+sites.map(n=>'<option value="'+E(n)+'"'+(n===BP.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select></div><label>Cash / bank balance available now ₹ (optional)</label><input data-bp="open" inputmode="decimal" value="'+E(BP.open||'')+'" placeholder="e.g. 250000"></div>';
  const kv=(a2,b2,c)=>'<div class="tl"><span>'+a2+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+b2+'</b></div>';
  h+='<div class="card"><div class="tot">'+kv('💸 Money needed (out)',money0(D.outT),'#c62828')+kv('📥 Money expected (in)',money0(D.inT),'#2e7d32')+(BP.open?kv('Opening balance',money0(D.op)):'')+kv('Net for the period',money0(D.inT-D.outT),D.inT-D.outT<0?'#c62828':'#2e7d32')+(BP.open?kv('Closing balance',money0(D.close),D.close<0?'#c62828':'#2e7d32'):'')+'</div>'+(BP.open&&D.close<0?'<div style="color:#c62828;margin-top:6px"><b>⚠ Shortfall ₹ '+R(-D.close)+'</b> – arrange this amount or move some payments.</div>':'')+(!BP.open?'<div class="mu" style="margin-top:6px">Enter the available balance above to see the closing balance and any shortfall.</div>':'')+'</div>';
  const grp={};I.out.forEach(x=>{(grp[x.c]=grp[x.c]||[]).push(x)});
  const cats=Object.keys(grp);
  h+='<div class="card"><b>📤 Commitments – money going out</b>'+cats.map(c=>{const L=grp[c].sort((x,y)=>x.d.localeCompare(y.d)),t=L.reduce((s,x)=>s+x.amt,0);return'<details class="gsec" style="margin-top:6px"><summary><b>'+E(c)+'</b> · '+L.length+' · ₹ '+R(t)+'</summary><div style="padding:4px 12px 10px">'+L.map(x=>'<div class="row sp" style="padding:5px 0;border-bottom:1px solid var(--ln)"><span>'+E(x.w)+(x.p?' · '+E(x.p):'')+'<br><span class="mu">'+dFmt(x.d)+(x.od?' · <b style="color:#c62828">overdue / due now</b>':'')+'</span></span><b style="white-space:nowrap">₹ '+R(x.amt)+'</b></div>').join('')+'</div></details>'}).join('')+
    '<details class="gsec" style="margin-top:6px"><summary><b>Labour wages (estimate)</b> · ₹ '+R(I.lb.total)+'</summary><div style="padding:4px 12px 10px" class="mu">Past days: actual labour sheets. Coming days: average daily labour cost of the last 4 weeks (₹ '+R(I.lb.avg)+' per day).</div></details>'+(cats.length?'':'<div class="mu" style="margin-top:6px">No dated commitments in this period.</div>')+'</div>';
  if(I.inn.length)h+='<div class="card"><b>📥 Expected receipts</b>'+I.inn.sort((x,y)=>x.d.localeCompare(y.d)).map(x=>'<div class="row sp" style="padding:5px 0;border-bottom:1px solid var(--ln)"><span>'+E(x.w)+(x.p?' · '+E(x.p):'')+'<br><span class="mu">'+dFmt(x.d)+(x.od?' · <b style="color:#c62828">overdue – follow up</b>':'')+'</span></span><b style="white-space:nowrap">₹ '+R(x.amt)+'</b></div>').join('')+'</div>';
  if(BP.mode!=='day'){const day={};for(let x=D.a;x<=D.b;x=dAdd(x,1))day[x]={o:0,i:0,e:false};I.out.forEach(x=>{if(day[x.d])day[x.d].o+=x.amt});I.inn.forEach(x=>{if(day[x.d])day[x.d].i+=x.amt});Object.keys(day).forEach(k=>{const l=I.lb.day[k];if(l){day[k].o+=l.v}});
    let run=D.op;const rows=Object.keys(day).map(k=>{const d=day[k];run+=d.i-d.o;return{k,d,run}}).filter(r=>BP.mode==='week'||r.d.o>0.5||r.d.i>0.5||r.k===T);
    h+='<div class="card"><b>📅 Day-wise plan</b><div class="sc"><table><tr><th>Day</th><th class="r">Out ₹</th><th class="r">In ₹</th>'+(BP.open?'<th class="r">Balance ₹</th>':'')+'</tr>'+rows.map(r=>'<tr'+(r.k===T?' style="background:#fff7e0"':'')+'><td>'+new Date(dUTC(r.k)).toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short',timeZone:'UTC'})+'</td><td class="r">'+(r.d.o>0.5?R(r.d.o):'–')+'</td><td class="r">'+(r.d.i>0.5?R(r.d.i):'–')+'</td>'+(BP.open?'<td class="r" style="color:'+(r.run<0?'#c62828':'inherit')+'">'+R(r.run)+'</td>':'')+'</tr>').join('')+'</table></div></div>'}
  const mine=(S.rg.bplan||[]).filter(r=>r.status!=='done').sort((x,y)=>(x.date||'').localeCompare(y.date||''));
  h+='<div class="card"><div class="row sp"><b>📝 My planned items</b><button class="p" data-act="rgadd" data-k="bplan" style="flex:0;white-space:nowrap">➕ Add</button></div><div class="mu">Add anything not in the app yet – a big material purchase, rent, EMI, advance, or an expected client payment.</div>'+(mine.length?mine.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+(/^Receipt/.test(r.type||'')?'📥 ':'📤 ')+E(r.desc||'')+(r.party?' · '+E(r.party):'')+'<br><span class="mu">'+dFmt(r.date)+(r.site?' · '+E(sD(r.site)):'')+'</span></span><span style="text-align:right;white-space:nowrap"><b>₹ '+R(num(r.amt))+'</b><br><button data-act="rgdn" data-k="bplan" data-id="'+r.id+'" style="min-height:28px;padding:2px 8px;flex:0">✔</button><button data-act="rgedit" data-k="bplan" data-id="'+r.id+'" style="min-height:28px;padding:2px 8px;flex:0">✏</button><button class="d" data-act="rgdel" data-k="bplan" data-id="'+r.id+'" style="min-height:28px;padding:2px 8px;flex:0">🗑</button></span></div>').join(''):'<div class="mu" style="margin-top:6px">Nothing added yet.</div>')+'</div>';
  if(I.noDue>0.5||I.cnd>0.5)h+='<div class="card mu">Not counted above (no due date): '+(I.noDue>0.5?'vendor balances ₹ '+R(I.noDue)+' (set credit days in Reports → Vendor bills due)':'')+(I.noDue>0.5&&I.cnd>0.5?' · ':'')+(I.cnd>0.5?'client bills ₹ '+R(I.cnd)+' without a due date':'')+'.</div>';
  h+='<button class="g" data-act="bplpdf" style="width:100%">📄 Download this plan (PDF)</button><div class="mu" style="margin-top:6px">Plan is based on what is recorded in the app plus your planned items. Labour is an estimate.</div>';
  $('#view').innerHTML=h;
}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.bp===undefined||S.tab!=='bplan')return;if(t.dataset.bp==='site')BP.site=t.value;else{BP.open=t.value;try{localStorage.setItem('bp_open',t.value)}catch(_){}}vBplan()});
async function bplAct(a,b){
  if(a==='bplm'){BP.mode=b.dataset.m;vBplan();return}
  if(a==='bplt'){BP.d=today();vBplan();return}
  if(a==='bplp'||a==='bpln'){const s=a==='bpln'?1:-1,d=BP.d||today();if(BP.mode==='day')BP.d=dAdd(d,s);else if(BP.mode==='week')BP.d=dAdd(d,7*s);else{const y=+d.slice(0,4),m=+d.slice(5,7)-1+s,t=new Date(Date.UTC(y,m,1));BP.d=t.toISOString().slice(0,10)}vBplan();return}
  if(a==='bplpdf'){const D=bpData(),I=D.I,rows=[];I.out.concat([]).sort((x,y)=>x.d.localeCompare(y.d)).forEach(x=>rows.push([dFmt(x.d),'OUT',x.c+' – '+x.w+(x.p?' ('+x.p+')':''),R(x.amt)]));rows.push(['','OUT','Labour wages (estimate)',R(I.lb.total)]);I.inn.sort((x,y)=>x.d.localeCompare(y.d)).forEach(x=>rows.push([dFmt(x.d),'IN',x.c+' – '+x.w+(x.p?' ('+x.p+')':''),R(x.amt)]));
    const P=Pdf(),W=P.W;P.T('NACHIYAR CONSTRUCTION – BUDGET PLAN',W/2,P.y,38,1,'center');P.y+=40;
    P.T(dFmt(D.a)+(D.a!==D.b?' – '+dFmt(D.b):'')+(BP.site?'  |  '+BP.site:'  |  All sites'),W/2,P.y,26,0,'center');P.y+=36;
    P.T('Out Rs '+R(D.outT)+'     In Rs '+R(D.inT)+'     Net Rs '+R(D.inT-D.outT)+(BP.open?'     Closing Rs '+R(D.close):''),W/2,P.y,26,1,'center');P.y+=18;P.L();P.y+=40;
    const hd=()=>{P.T('Date',60,P.y,22,1);P.T('Type',230,P.y,22,1);P.T('Item',320,P.y,22,1);P.T('Amount',W-60,P.y,22,1,'right');P.y+=14;P.L();P.y+=34};hd();
    rows.forEach(r=>{if(P.y>P.H-90){P.np();hd()}P.T(r[0],60,P.y,21);P.T(r[1],230,P.y,21,1);P.T(r[2],320,P.y,21,0,'left',W-320-250);P.T(r[3],W-60,P.y,21,0,'right');P.y+=36});
    await savePdf('Budget_plan_'+D.a+'.pdf',P);return}
}

