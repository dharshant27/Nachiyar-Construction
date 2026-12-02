/* ===== v76: client billing, vendor due, registers, timeline ===== */
S.cb=[];S.vc=[];S.rg={snag:[],safe:[],eqp:[],docx:[],lead:[],warr:[],capr:[],quot:[],tmpl:[],bplan:[]};
const dDays=(a,b)=>Math.round((dUTC(b)-dUTC(a))/864e5);
const money0=x=>'₹ '+R(x).replace(/\.00$/,'');
/* ---- Client billing & site profit ---- */
const CB={site:''};
const cbCon=site=>{const d=(S.cb||[]).find(x=>x.t==='c'&&low(x.site)===low(site));return d?num(d.contract):0};
const cbBills=site=>(S.cb||[]).filter(x=>x.t==='b'&&(!site||low(x.site)===low(site))).sort((a,b)=>(a.o||0)-(b.o||0));
const cbRec=b=>(b.rec||[]).reduce((s,r)=>s+num(r.a),0);
const CBSTD=[['Advance / booking',10],['Foundation',15],['Plinth beam',15],['Ground floor roof',20],['First floor roof',20],['Plastering & flooring',10],['Finishing & handover',10]];
function cbCostMap(){const c={},p={};try{acEntries().forEach(e=>{const k=low(e.site||'');if(!k)return;c[k]=(c[k]||0)+e.cost;p[k]=(p[k]||0)+e.paid})}catch(e){}return{c,p}}
function cbSum(site,cm){
  cm=cm||cbCostMap();const bl=cbBills(site).filter(b=>b.status==='raised'),billed=bl.reduce((s,b)=>s+num(b.amt),0),rec=bl.reduce((s,b)=>s+cbRec(b),0),con=cbCon(site),cost=cm.c[low(site)]||0,paid=cm.p[low(site)]||0;
  const od=bl.filter(b=>b.due&&b.due<today()&&num(b.amt)-cbRec(b)>0.5);
  return{con,billed,rec,due:billed-rec,cost,paid,profit:billed-cost,mg:billed>0?(billed-cost)/billed*100:null,od,cash:rec-paid};
}
function cbSites(){const m=new Map();siteNames().forEach(n=>m.set(low(n),n));(S.cb||[]).forEach(x=>{if(x.site&&!m.has(low(x.site)))m.set(low(x.site),x.site)});return[...m.values()]}
function vCbill(){
  const sites=cbSites();if(!CB.site||!sites.includes(CB.site))CB.site=sites[0]||'';
  const cm=cbCostMap(),s=CB.site,m=cbSum(s,cm),bl=cbBills(s),can=isA()||pm('fin');
  if(!can){$('#view').innerHTML='<div class="card mu">You do not have permission to view client billing.</div>';return}
  const kv=(a,b,c)=>'<div class="tl"><span>'+a+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+b+'</b></div>';
  let h='<div class="card"><label>Site</label><select data-cbs>'+sites.map(n=>'<option value="'+E(n)+'"'+(n===s?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select>'+siteLinks(s,'cbill')+'</div>';
  h+='<div class="card"><div class="row sp"><b>'+E(s||'—')+'</b><button data-act="cblcon" style="flex:0;white-space:nowrap">✏ Contract value</button></div><button class="p" data-act="cbpr" style="width:100%;margin-top:6px">📈 Client-wise Project Collection (PDF)</button><button data-act="cbprd" style="width:100%;margin-top:6px">📑 …with stage-wise details</button><button class="p" data-act="cbstm" style="width:100%;margin-top:6px">📊 Client Statement – all clients (PDF)</button><button class="g" data-act="cprof" style="width:100%;margin-top:6px">🏢 Company details (for invoices)</button><button class="p" data-act="cblzoho" style="width:100%;margin-top:6px">📥 Import invoices & payments from Zoho Books</button><div class="tot" style="margin-top:8px">'+kv('Contract value',m.con?money0(m.con):'not set')+kv('Billed to client',money0(m.billed))+kv('Received',money0(m.rec),'var(--ok,#2e7d32)')+kv('To collect',money0(m.due),m.due>0?'#c62828':'')+kv('Cost so far (ledger)',money0(m.cost))+kv('Paid out so far',money0(m.paid))+kv('Profit on billing (billed − cost)',money0(m.profit),m.profit<0?'#c62828':'var(--ok,#2e7d32)')+kv('Margin',m.mg==null?'—':m.mg.toFixed(1)+'%')+kv('Cash position (received − paid out)',money0(m.cash),m.cash<0?'#c62828':'')+(m.con?kv('Unbilled contract',money0(m.con-m.billed)):'')+(cvSum(s).net?kv('Variations approved (see Variations)',money0(cvSum(s).net)):'')+'</div></div>';
  h+='<h2 class="hd">Stage bills</h2>';
  h+=bl.length?bl.map(b=>{const r=cbRec(b),bal=num(b.amt)-r,od=b.status==='raised'&&b.due&&b.due<today()&&bal>0.5;
    return'<div class="card"><div class="row sp"><b>'+E(b.name)+(b.pct?' <span class="mu">('+b.pct+'%)</span>':'')+'</div><b>'+money0(b.amt)+'</b></div><div class="mu">'+(b.status==='raised'?'Raised '+dFmt(b.raisedOn)+(b.due?' · due '+dFmt(b.due):''):'Not raised yet')+'</div>'+(b.status==='raised'?'<div class="mu">Received '+money0(r)+' · Balance <b style="color:'+(bal>0.5?'#c62828':'#2e7d32')+'">'+money0(bal)+'</b>'+(od?' · <b style="color:#c62828">OVERDUE '+dDays(b.due,today())+' day(s)</b>':'')+'</div>':'')+(b.rec&&b.rec.length?'<div class="mu">'+b.rec.map(x=>dFmt(x.d)+' ₹'+R(x.a).replace(/\.00$/,'')+(x.m?' ('+E(x.m)+')':'')).join(' · ')+'</div>':'')+
      '<div class="row" style="margin-top:6px">'+(b.status!=='raised'?'<button class="p" data-act="cblraise" data-id="'+b.id+'">Raise bill</button>':(bal>0.5?'<button class="p" data-act="cblrec" data-id="'+b.id+'">+ Payment received</button>':'<span class="mu">✔ Fully received</span>'))+(b.status==='raised'?'<button data-act="cblwa" data-id="'+b.id+'" style="flex:0">📲</button><button data-act="cblinv" data-id="'+b.id+'" style="flex:0;white-space:nowrap">📄 Invoice'+(b.inv?' '+E(String(b.inv).replace(/^INV-0*/,'#')):'')+'</button>'+((b.rec||[]).some(q=>q.ph&&q.ph.length)?'<button data-act="clphv" data-ph="'+E((b.rec||[]).flatMap(q=>q.ph||[]).join(','))+'" style="flex:0;white-space:nowrap">🧾 Proofs</button>':'')+(b.rec&&b.rec.length?'<button data-act="cblrcp" data-id="'+b.id+'" style="flex:0;white-space:nowrap">🧾 Receipt</button>':''):'')+'<button data-act="cbledit" data-id="'+b.id+'" style="flex:0">✏</button><button data-act="cbldel" data-id="'+b.id+'" style="flex:0">🗑</button></div></div>'}).join(''):'<div class="card mu">No stage bills yet. Set the contract value, then tap “Add standard stages”.</div>';
  h+='<div class="row"><button class="p" data-act="cbladd">➕ Add stage bill</button><button data-act="cblstd">Add standard stages (by %)</button></div>';
  h+='<h2 class="hd">All sites – profit</h2><div class="card"><div class="sc"><table><tr><th>Site</th><th class="r">Billed</th><th class="r">Received</th><th class="r">Cost</th><th class="r">Profit</th></tr>'+sites.map(n=>{const x=cbSum(n,cm);return'<tr><td>'+E(n)+'</td><td class="r">'+R(x.billed)+'</td><td class="r">'+R(x.rec)+'</td><td class="r">'+R(x.cost)+'</td><td class="r" style="color:'+(x.profit<0?'#c62828':'inherit')+'">'+R(x.profit)+'</td></tr>'}).join('')+'</table></div><button class="g" data-act="rpgo" data-id="profit" style="width:100%;margin-top:8px">📊 Open profit report</button></div>';
  $('#view').innerHTML=h;
}

