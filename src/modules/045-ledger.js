/* ================= LEDGER ================= */
function vLedger(){
  const m={};
  S.vob.forEach(x=>{m[x.vendor]=m[x.vendor]||{n:0,t:0,p:0,b:[]}});
  vis().forEach(v=>{const c=calc(v),k=v.vendor||'-';m[k]=m[k]||{n:0,t:0,p:0,b:[]};m[k].n++;m[k].t+=c.total;m[k].p+=c.paid;if(c.bal!==0)m[k].b.push([v,c])});
  vend().forEach(x=>{m[x.name]=m[x.name]||{n:0,t:0,p:0,b:[]}});
  Object.keys(m).forEach(k=>{m[k].o=vobOf(k)});const hasO=S.vob.length>0;
  const ks=Object.keys(m).sort((a,b)=>(m[b].o+m[b].t-m[b].p)-(m[a].o+m[a].t-m[a].p));
  $('#view').innerHTML='<div class="card"><div class="row sp"><b>Vendor Ledger – who to pay</b>'+(isA()?'<button class="p" data-act="vpm" style="flex:0;white-space:nowrap">💸 Payment made</button>':'')+'</div><input id="lg_q" data-lgq="1" placeholder="🔎 Search vendor (company / place)" value="'+E(S.lgq||'')+'" autocomplete="off" style="margin:8px 0"><div class="sc"><table><tr><th>Vendor</th>'+(hasO?'<th class="r">Old bal</th>':'')+'<th class="r">Bills</th><th class="r">Total</th><th class="r">Paid</th><th class="r">Balance</th></tr>'+
  ks.map(k=>'<tr data-q="'+E(vQ(k))+'"><td>'+E(vLbl(k))+'</td>'+(hasO?'<td class="r">'+(m[k].o?R(m[k].o):'–')+'</td>':'')+'<td class="r">'+m[k].n+'</td><td class="r">'+R(m[k].t)+'</td><td class="r">'+R(m[k].p)+'</td><td class="r"><b>'+R(m[k].o+m[k].t-m[k].p)+'</b></td></tr>').join('')+'</table></div></div>'+
  ks.filter(k=>m[k].b.length).map(k=>'<div class="card" data-q="'+E(vQ(k))+'"><div class="row sp"><span><b>'+E(vLbl(k))+'</b> <span class="mu">pending bills</span></span>'+(isA()?'<button class="p" data-act="vpm" data-v="'+E(k)+'" style="flex:0;white-space:nowrap">💸 Pay</button>':'')+'</div><div class="sc"><table><tr><th>Voucher</th><th>Date</th><th>Site</th><th>Bill</th><th class="r">Total</th><th class="r">Balance</th></tr>'+
  m[k].b.map(([v,c])=>'<tr><td>'+E(v.no)+'</td><td>'+E(v.date)+'</td><td>'+E(sD(v.site))+'</td><td>'+E(v.bill)+'</td><td class="r">'+R(c.total)+'</td><td class="r"><b>'+R(c.bal)+'</b></td></tr>').join('')+'</table></div></div>').join('');
  lgFilter();
}
function lgFilter(){const q=String(S.lgq||'').trim().toLowerCase();$$('#view [data-q]').forEach(e=>{e.style.display=!q||e.dataset.q.includes(q)?'':'none'})}

