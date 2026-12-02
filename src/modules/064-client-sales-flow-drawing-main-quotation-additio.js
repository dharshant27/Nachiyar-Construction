/* ===== Client Sales Flow: drawing -> main quotation -> additional work / variants -> stage + split-up payments -> commitments ===== */
const SF={site:''};
const sfRef=()=>{if(S.tab==='sflow'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vSflow()};
const SFQT=['Main quotation','Additional / excess work','Package variant'];
const sfX=site=>(S.cb||[]).filter(x=>x.t==='x'&&low(x.site)===low(site)).sort((a,b)=>(a.o||0)-(b.o||0)||(a.ts||0)-(b.ts||0));
const sfQ=(site,main)=>(S.rg.quot||[]).filter(r=>low(r.site)===low(site)&&(((r.qtype||SFQT[0])===SFQT[0])===main)).sort((a,b)=>(a.ts||0)-(b.ts||0));
function sfSum(site){
  const mb=cbBills(site),x=sfX(site),con=cbCon(site),mS=mb.reduce((s,b)=>s+num(b.amt),0),mR=mb.reduce((s,b)=>s+cbRec(b),0),xS=x.reduce((s,b)=>s+num(b.amt),0),xR=x.reduce((s,b)=>s+cbRec(b),0);
  const cv=cvSum(site),aq=sfQ(site,false).filter(r=>r.status==='accepted'),aqV=aq.reduce((s,r)=>s+quTotal(r).tot,0),addV=Math.max(0,cv.net)+aqV;
  const mainC=Math.max(con,mS),addC=Math.max(addV,xS),tot=mainC+addC,rec=mR+xR;
  const items=[];mb.forEach(b=>items.push({k:'Main',name:b.name,amt:num(b.amt),rec:cbRec(b),due:b.status==='raised'?b.due:'',raised:b.status==='raised'}));x.forEach(b=>items.push({k:'Additional',name:b.name,amt:num(b.amt),rec:cbRec(b),due:b.due||'',raised:true}));
  items.forEach(i=>{i.bal=i.amt-i.rec;i.od=!!i.due&&i.due<today()&&i.bal>0.5});
  return{con,mS,mR,xS,xR,addV,mainC,addC,tot,rec,bal:tot-rec,unM:Math.max(0,con-mS),unA:Math.max(0,addV-xS),items,od:items.filter(i=>i.od),cv,aq};
}
function vSflow(){
  if(!(isA()||pm('fin'))){$('#view').innerHTML='<div class="card mu">You do not have permission to view this.</div>';return}
  const sites=cbSites();if(!SF.site||!sites.includes(SF.site))SF.site=sites[0]||'';CB.site=SF.site;
  const s=SF.site,m=sfSum(s),kv=(a,b,c)=>'<div class="tl"><span>'+a+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+b+'</b></div>',chip=(t,c)=>'<span class="chip '+(c||'pending')+'" style="flex:0;white-space:nowrap">'+E(t)+'</span>',hd=(n,t)=>'<h2 class="hd">'+n+' '+t+'</h2>';
  const qRow=r=>{const t=quTotal(r);return'<div class="card"><div class="row sp"><b>'+(r.qno?E(quNo(r))+' · ':'')+E(r.title||'Quotation')+'</b>'+chip(r.status,r.status==='accepted'?'approved':r.status==='rejected'?'rejected':'pending')+'</div><div class="mu">'+E([r.qtype||SFQT[0],r.client,'₹ '+R(t.tot),r.valid&&'valid till '+dFmt(r.valid)].filter(Boolean).join(' · '))+'</div><div class="row" style="margin-top:6px;flex-wrap:wrap"><button data-act="sflqp" data-id="'+E(r.id)+'" style="flex:0;white-space:nowrap">📄 PDF</button>'+(r.status==='accepted'?(r.billed?'<span class="mu" style="align-self:center">✔ In client billing</span>':'<button class="p" data-act="sflqb" data-id="'+E(r.id)+'" style="flex:0;white-space:nowrap">🧾 Create billing & stage bills</button>'):'')+(r.status==='draft'?'<button data-act="sflqs" data-s="sent" data-id="'+E(r.id)+'" style="flex:0;white-space:nowrap">📤 Mark sent</button>':'')+(r.status==='sent'?'<button class="p" data-act="sflqs" data-s="accepted" data-id="'+E(r.id)+'" style="flex:0;white-space:nowrap">✔ Client accepted</button><button data-act="sflqs" data-s="rejected" data-id="'+E(r.id)+'" style="flex:0;white-space:nowrap">✖ Rejected</button>':'')+'</div></div>'};
  const payRow=(b,x)=>{const r=cbRec(b),bal=num(b.amt)-r,od=b.due&&b.due<today()&&bal>0.5;return'<div class="card"><div class="row sp"><b>'+E(b.name)+'</b><b>'+money0(b.amt)+'</b></div><div class="mu">'+(x?(b.due?'Due '+dFmt(b.due):'No due date'):(b.status==='raised'?'Raised '+dFmt(b.raisedOn)+(b.due?' · due '+dFmt(b.due):''):'Not raised yet'))+' · Received '+money0(r)+' · Balance <b style="color:'+(bal>0.5?'#c62828':'#2e7d32')+'">'+money0(bal)+'</b>'+(od?' · <b style="color:#c62828">OVERDUE '+dDays(b.due,today())+' day(s)</b>':'')+'</div>'+(b.rec&&b.rec.length?'<div class="mu">'+b.rec.map(y=>dFmt(y.d)+' ₹'+R(y.a).replace(/\.00$/,'')+(y.m?' ('+E(y.m)+')':'')).join(' · ')+'</div>':'')+
    '<div class="row" style="margin-top:6px;flex-wrap:wrap">'+(x?(bal>0.5?'<button class="p" data-act="sflrec" data-id="'+b.id+'">+ Payment received</button>':'<span class="mu">✔ Fully received</span>')+'<button data-act="sfledit" data-id="'+b.id+'" style="flex:0">✏</button><button data-act="sfldel" data-id="'+b.id+'" style="flex:0">🗑</button>':(b.status!=='raised'?'<button class="p" data-act="cblraise" data-id="'+b.id+'">Raise bill</button>':(bal>0.5?'<button class="p" data-act="cblrec" data-id="'+b.id+'">+ Payment received</button>':'<span class="mu">✔ Fully received</span>')))+'</div></div>'};
  let h='<div class="card"><label>Site</label><select data-sfs>'+sites.map(n=>'<option value="'+E(n)+'"'+(n===s?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select><div class="mu" style="margin-top:6px">Flow: ① Drawing → ② Main quotation → ③ Additional / excess work &amp; package variants → ④ Stage payments → ⑤ Additional-work split-up payments → ⑥ Payment commitments</div></div>';
  h+=hd('⑥','Payment commitments – '+E(s))+'<div class="card"><div class="tot">'+kv('Main contract (stage payments)',money0(m.mainC))+kv('Additional / excess work agreed',money0(m.addC))+kv('<b>Total commitment</b>','<b>'+money0(m.tot)+'</b>')+kv('Received so far',money0(m.rec),'var(--ok,#2e7d32)')+kv('<b>Balance to collect</b>','<b>'+money0(m.bal)+'</b>',m.bal>0.5?'#c62828':'')+(m.od.length?kv('Overdue now',money0(m.od.reduce((t,i)=>t+i.bal,0)),'#c62828'):'')+(m.unM>0.5?kv('Main contract not yet in stage bills',money0(m.unM),'#c26a00'):'')+(m.unA>0.5?kv('Additional work not yet split into payments',money0(m.unA),'#c26a00'):'')+'</div>'+
    '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button data-act="sflwa">💬 WhatsApp statement</button><button data-act="sflpdf">📄 PDF statement</button></div></div>';
  const up=m.items.filter(i=>i.bal>0.5).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
  h+='<div class="card"><b>Payments still to come</b>'+(up.length?'<div class="sc"><table><tr><th>When</th><th>What</th><th class="r">Balance ₹</th></tr>'+up.map(i=>'<tr><td'+(i.od?' style="color:#c62828"><b>':'>')+(i.due?dFmt(i.due):'<span class="mu">not dated</span>')+(i.od?'</b>':'')+'</td><td>'+E(i.name)+'<div class="mu">'+i.k+'</div></td><td class="r">'+R(i.bal)+'</td></tr>').join('')+'</table></div>':'<div class="mu" style="margin-top:6px">Nothing pending.</div>')+'</div>';
  const dr=(S.dpa||[]).filter(d=>low(d.site)===low(s)).sort((a,b)=>(b.ts||0)-(a.ts||0));
  h+=hd('①','Drawings for the client')+(dr.length?dr.map(d=>{const t=DAT[d.st]||['',''],c=((d.stages||{}).client||{}).st==='approved';return'<div class="card"><div class="row sp"><b>'+E(d.title||'Drawing')+' <span class="mu">v'+(d.ver||1)+'</span></b><span class="b '+t[1]+'" style="flex:0;white-space:nowrap">'+t[0]+'</span></div><div class="mu">'+E(d.ty||'')+(c?' · ✔ client approved':'')+'</div></div>'}).join(''):'<div class="card mu">No drawing sent for approval for this site yet.</div>')+'<button class="g" data-act="tab" data-t="dpa" style="width:100%">✏️ Open Drawing approvals</button>';
  const mq=sfQ(s,true);h+=hd('②','Main quotation')+(mq.length?mq.map(qRow).join(''):'<div class="card mu">No main quotation yet.</div>')+'<button class="p" data-act="sflq" data-ty="0" style="width:100%">➕ New main quotation</button>';
  const aq=sfQ(s,false),cvl=m.cv.all;
  h+=hd('③','Additional / excess work &amp; package variants')+(aq.length?aq.map(qRow).join(''):'')+(cvl.length?'<div class="card"><b>Variations / extra works</b>'+cvl.map(x=>'<div class="tl"><span>'+E(x.title||'Extra work')+' <span class="mu">('+E(x.status)+(x.cok?' · client agreed':'')+')</span></span><b>'+money0(cvAmt(x))+'</b></div>').join('')+'<button class="g" data-act="tab" data-t="cvar" style="width:100%;margin-top:6px">🔁 Open Variations</button></div>':'')+(!aq.length&&!cvl.length?'<div class="card mu">No additional work or variant quotation yet.</div>':'')+
    '<div class="row" style="flex-wrap:wrap"><button class="p" data-act="sflq" data-ty="1">➕ Additional work quotation</button><button class="p" data-act="sflq" data-ty="2">➕ Package variant quotation</button></div>';
  const mb=cbBills(s);h+=hd('④','Main stage payments')+(mb.length?mb.map(b=>payRow(b,0)).join(''):'<div class="card mu">No stage bills yet. Open Client Billing, set the contract value and add the stages.</div>')+'<button class="g" data-act="tab" data-t="cbill" style="width:100%">💰 Open Client Billing (contract value, add stages)</button>';
  const xs=sfX(s);h+=hd('⑤','Additional work – split-up payments')+(xs.length?xs.map(b=>payRow(b,1)).join(''):'<div class="card mu">No split-up payments yet.</div>')+'<div class="row" style="flex-wrap:wrap"><button class="p" data-act="sflsplit">➕ Split an additional work into payments</button><button data-act="sfladd">➕ Single payment</button></div>';
  h+='<h2 class="hd">All sites – commitments</h2><div class="card"><div class="sc"><table><tr><th>Site</th><th class="r">Committed</th><th class="r">Received</th><th class="r">Balance</th></tr>'+sites.map(n=>{const y=sfSum(n);return'<tr><td>'+E(siteLbl(n))+'</td><td class="r">'+R(y.tot)+'</td><td class="r">'+R(y.rec)+'</td><td class="r"><b>'+R(y.bal)+'</b></td></tr>'}).join('')+'</table></div></div>';
  $('#view').innerHTML=h;
}
function sfText(s){
  const m=sfSum(s),cp=S.cp||{};
  const L=['*'+(cp.name||'Nachiyar Construction')+' – Payment schedule*','Site: '+sD(s),''];
  const sec=(t,k)=>{const a=m.items.filter(i=>i.k===k);if(!a.length)return;L.push('*'+t+'*');a.forEach(i=>L.push('• '+i.name+' – ₹'+R(i.amt).replace(/\.00$/,'')+(i.rec>0.5?' (received ₹'+R(i.rec).replace(/\.00$/,'')+')':'')+(i.bal>0.5?(i.due?' – due '+dFmt(i.due):''):' ✔')));L.push('')};
  sec('Main stage payments','Main');sec('Additional work payments','Additional');
  L.push('Total commitment: ₹'+R(m.tot).replace(/\.00$/,''),'Received: ₹'+R(m.rec).replace(/\.00$/,''),'*Balance: ₹'+R(m.bal).replace(/\.00$/,'')+'*');
  if(m.od.length)L.push('','Overdue: ₹'+R(m.od.reduce((t,i)=>t+i.bal,0)).replace(/\.00$/,''));
  return L.join('\n');
}
async function sfPdf(s){
  const m=sfSum(s),P=Pdf(),W=P.W,cp=S.cp||{};
  P.T((cp.name||'NACHIYAR CONSTRUCTION').toUpperCase(),W/2,P.y,42,1,'center');P.y+=34;
  const ad=[cp.addr,cp.phone&&'Ph: '+cp.phone].filter(Boolean).join('   |   ');if(ad){P.T(ad,W/2,P.y,22,0,'center',W-120);P.y+=18}
  P.L();P.y+=46;P.T('PAYMENT COMMITMENT STATEMENT',60,P.y,34,1);P.T('Date: '+dFmt(today()),W-60,P.y,24,0,'right');P.y+=42;
  P.T('Site: '+sD(s),60,P.y,26,0,'left',W-120);P.y+=40;P.L();P.y+=34;
  const hdr=()=>{P.T('Payment',60,P.y,22,1);P.T('Due',640,P.y,22,1);P.T('Amount',860,P.y,22,1,'right');P.T('Received',1010,P.y,22,1,'right');P.T('Balance',W-60,P.y,22,1,'right');P.y+=14;P.L();P.y+=34};
  for(const[t,k]of[['Main stage payments','Main'],['Additional work payments','Additional']]){
    const a=m.items.filter(i=>i.k===k);if(!a.length)continue;if(P.y>P.H-200)P.np();P.T(t,60,P.y,26,1);P.y+=40;hdr();
    a.forEach(i=>{if(P.y>P.H-140){P.np();hdr()}P.T(i.name,60,P.y,22,0,'left',560);P.T(i.due?dFmt(i.due):'-',640,P.y,22);P.T(R(i.amt),860,P.y,22,0,'right');P.T(R(i.rec),1010,P.y,22,0,'right');P.T(R(i.bal),W-60,P.y,22,0,'right');P.y+=38});P.y+=24}
  if(P.y>P.H-260)P.np();P.L();P.y+=36;
  const tr=(a,b,bold)=>{P.T(a,1010,P.y,24,bold,'right');P.T(b,W-60,P.y,24,bold,'right');P.y+=38};
  tr('Total commitment Rs',R(m.tot),1);tr('Received Rs',R(m.rec));tr('BALANCE Rs',R(m.bal),1);
  if(m.unM>0.5||m.unA>0.5){P.y+=10;P.T('Note: ₹'+R(m.unM+m.unA)+' of agreed work is not yet scheduled into payments.',60,P.y,22,0,'left',W-120)}
  await savePdf('Payment_Statement_'+String(s).replace(/[^\w]+/g,'_').slice(0,30)+'.pdf',P);
}
async function sflAct(a,b){
  if(S.role==='viewer'||!(isA()||pm('fin')))return note('No permission',1);
  const s=SF.site,col=S.db.collection('cbill'),id0=b.dataset.id,x=(S.cb||[]).find(q=>q.id===id0&&q.t==='x'),done=m=>{note(m);setTimeout(sfRef,300)};
  try{
  if(a==='sflq'){quEdit(null,{site:s,qtype:SFQT[+b.dataset.ty||0]});return}
  if(a==='sflqp'){const r=(S.rg.quot||[]).find(q=>q.id===id0);if(r)quPdf(r);return}
  if(a==='sflqb'){const r=(S.rg.quot||[]).find(q=>q.id===id0);if(!r)return;const tot=quTotal(r).tot,site=r.site;if(!(tot>0))return note('Quotation total is zero',1);if(!site)return note('This quotation has no site',1);
    const ex=cbCon(site);if(!(await cf('Use ₹ '+R(tot)+' as the contract value of '+site+' and create the stage bills (by standard %)?'+(ex?' Existing contract ₹ '+R(ex)+' will be replaced.':''))))return;
    try{await S.db.collection('cbill').doc('c_'+skey(site)).set({id:'c_'+skey(site),t:'c',site,contract:tot,qid:r.id,ts:Date.now()});
    const have=new Set(cbBills(site).map(q=>low(q.name)));let o=cbBills(site).length,n=0;
    for(const[nm,p]of CBSTD){if(have.has(low(nm)))continue;o++;n++;const id='b'+Date.now().toString(36)+n;await S.db.collection('cbill').doc(id).set({id,t:'b',site,name:nm,pct:p,amt:Math.round(tot*p/100),due:'',status:'planned',o,rec:[],qid:r.id,ts:Date.now()})}
    await S.db.collection('rg_quot').doc(r.id).update({billed:Date.now()});done('Contract ₹ '+R(tot).replace(/\.00$/,'')+' set · '+n+' stage bill(s) created – see Client Billing')}catch(e){note('Could not save: '+(e.code||e.message),1)}return}
  if(a==='sflqs'){const r=(S.rg.quot||[]).find(q=>q.id===id0);if(!r)return;const st=b.dataset.s;await S.db.collection('rg_quot').doc(r.id).update({status:st,trail:(r.trail||[]).concat([{s:st,by:chMe(),ts:Date.now()}])});done('Marked '+st);return}
  if(a==='sflwa'){const t=sfText(s),d=showHtml('<b>💬 Payment schedule – '+E(s)+'</b><div class="mu" style="margin-top:4px">Check the message, then open WhatsApp and choose the client.</div><textarea id="sf_ta" rows="12" style="width:100%;margin-top:8px">'+E(t)+'</textarea><a id="sf_wa" class="p" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t)+'" style="display:block;text-align:center;margin-top:8px;padding:10px;border-radius:10px;text-decoration:none">Open WhatsApp</a>');
    const ta=document.querySelector('#sf_ta');if(ta)ta.oninput=()=>{document.querySelector('#sf_wa').href='https://wa.me/?text='+encodeURIComponent(ta.value)};return}
  if(a==='sflpdf'){note('Making PDF…');await sfPdf(s);return}
  const srcs=()=>{const o=[];sfSum(s).cv.all.filter(v=>(v.status==='approved'||v.status==='done')&&cvAmt(v)>0).forEach(v=>o.push({n:v.title||'Extra work',a:cvAmt(v),l:'Variation: '+(v.title||'Extra work')}));sfQ(s,false).filter(r=>r.status==='accepted').forEach(r=>o.push({n:r.title||'Quotation',a:Math.round(quTotal(r).tot),l:'Quotation: '+(r.title||'')}));return o};
  if(a==='sflsplit'){const S0=srcs();
    const d=ovx('<b>Split an additional work into payments</b><div class="mu">'+E(siteLbl(s))+'</div><label>Work</label><select id="sf_src"><option value="">Other / type manually</option>'+S0.map((o,i)=>'<option value="'+i+'">'+E(o.l)+' – ₹'+R(o.a).replace(/\.00$/,'')+'</option>').join('')+'</select><label>Work name</label><input id="sf_n"><label>Total amount ₹</label><input id="sf_a" inputmode="decimal"><label>Split in % (comma separated, total 100)</label><input id="sf_p" value="50,30,20"><label>First payment due on (optional)</label><input type="date" id="sf_d"><label>Gap between payments (days)</label><input id="sf_g" inputmode="numeric" value="15">','Create payments',async d=>{
      const n=d.querySelector('#sf_n').value.trim(),tot=num(d.querySelector('#sf_a').value),ps=d.querySelector('#sf_p').value.split(',').map(num).filter(v=>v>0),d0=d.querySelector('#sf_d').value,g=Math.round(num(d.querySelector('#sf_g').value))||15;
      if(!n||!(tot>0))return note('Enter work name and total amount',1)&&false;if(!ps.length||Math.abs(ps.reduce((t,v)=>t+v,0)-100)>0.01)return note('Percentages must add up to 100',1)&&false;
      let used=0,o=sfX(s).length;for(let i=0;i<ps.length;i++){const amt=i===ps.length-1?Math.round(tot-used):Math.round(tot*ps[i]/100);used+=amt;o++;const id='x'+Date.now().toString(36)+i;await col.doc(id).set({id,t:'x',site:s,name:n+' – '+(i+1)+'/'+ps.length+' ('+ps[i]+'%)',amt,due:d0?dAdd(d0,g*i):'',o,rec:[],ts:Date.now()+i})}
      done(ps.length+' payments created');return true});
    d.querySelector('#sf_src').onchange=e=>{const o=S0[+e.target.value];if(o){d.querySelector('#sf_n').value=o.n;d.querySelector('#sf_a').value=Math.round(o.a)}};return}
  if(a==='sfladd'){ovx('<b>Additional work payment</b><label>What for</label><input id="sf_n" placeholder="e.g. Extra compound wall – advance"><label>Amount ₹</label><input id="sf_a" inputmode="decimal"><label>Due date (optional)</label><input type="date" id="sf_d">','Add',async d=>{const n=d.querySelector('#sf_n').value.trim(),v=num(d.querySelector('#sf_a').value);if(!n||!(v>0)){note('Enter name and amount',1);return false}const id='x'+Date.now().toString(36);await col.doc(id).set({id,t:'x',site:s,name:n,amt:v,due:d.querySelector('#sf_d').value||'',o:sfX(s).length+1,rec:[],ts:Date.now()});done('Added');return true});return}
  if(!x)return;
  if(a==='sflrec'){const bal=num(x.amt)-cbRec(x);ovx('<b>Payment received – '+E(x.name)+'</b><label>Amount ₹</label><input id="sf_a" inputmode="decimal" value="'+Math.round(bal)+'"><label>Date</label><input type="date" id="sf_d" value="'+today()+'"><label>Mode</label><select id="sf_m"><option>Bank</option><option>Cash</option><option>Cheque</option><option>UPI</option></select>','Save',async d=>{const v=num(d.querySelector('#sf_a').value);if(!(v>0)){note('Enter amount',1);return false}await col.doc(x.id).update({rec:(x.rec||[]).concat([{d:d.querySelector('#sf_d').value||today(),a:v,m:d.querySelector('#sf_m').value}])});done('Payment recorded');return true});return}
  if(a==='sfledit'){ovx('<b>Edit – '+E(x.name)+'</b><label>Name</label><input id="sf_n" value="'+E(x.name)+'"><label>Amount ₹</label><input id="sf_a" inputmode="decimal" value="'+num(x.amt)+'"><label>Due date</label><input type="date" id="sf_d" value="'+E(x.due||'')+'">','Save',async d=>{const v=num(d.querySelector('#sf_a').value),n=d.querySelector('#sf_n').value.trim();if(!n||!(v>0)){note('Enter name and amount',1);return false}await col.doc(x.id).update({name:n,amt:v,due:d.querySelector('#sf_d').value||''});done('Saved');return true});return}
  if(a==='sfldel'){if(!(await cf('Delete payment "'+x.name+'"?')))return;await col.doc(x.id).delete();done('Deleted')}
  }catch(e){note('Could not save: '+(e.code||e.message),1)}
}
