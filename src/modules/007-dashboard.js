/* ================= DASHBOARD ================= */
function dashRange(){
  const d=S.dash,t=new Date(),y=t.getFullYear(),m=t.getMonth(),p=n=>String(n).padStart(2,'0'),f=(a,b,c)=>a+'-'+p(b+1)+'-'+p(c);
  if(d.period==='month')return[f(y,m,1),f(y,m,new Date(y,m+1,0).getDate())];
  if(d.period==='last')return[f(m?y:y-1,m?m-1:11,1),f(m?y:y-1,m?m-1:11,new Date(y,m,0).getDate())];
  if(d.period==='7'){const a=new Date(t);a.setDate(a.getDate()-6);return[f(a.getFullYear(),a.getMonth(),a.getDate()),today()]}
  if(d.period==='fy'){const fy=m>=3?y:y-1;return[f(fy,3,1),f(fy+1,2,31)]}
  if(d.period==='custom')return[d.from,d.to];
  return['',''];
}
function dashData(){
  const d=S.dash,[fr,to]=dashRange();
  return vis().filter(v=>(!d.site||v.site===d.site)&&(!d.vendor||v.vendor===d.vendor)&&(!d.status||calc(v).status===d.status)&&(!fr||v.date>=fr)&&(!to||v.date<=to));
}
function vDashPay(){
  const d=S.dash,o=(k,v)=>'<option value="'+E(v)+'"'+(d[k]===v?' selected':'')+'>'+E(v||'All')+'</option>';
  const sites=[...new Set(vis().map(v=>v.site).filter(Boolean))].sort(),vs=[...new Set(vis().map(v=>v.vendor).filter(Boolean))].sort();
  const P=[['all','All time'],['7','Last 7 days'],['month','This month'],['last','Last month'],['fy','This FY'],['custom','Custom']];
  $('#view').innerHTML='<div id="dk"></div><div class="card"><b>Filters</b><div class="pr">'+P.map(x=>'<button data-act="dper" data-p="'+x[0]+'" class="'+(d.period===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
  (d.period==='custom'?'<div class="g2"><div><label>From</label><input type="date" data-dash="from" value="'+E(d.from)+'"></div><div><label>To</label><input type="date" data-dash="to" value="'+E(d.to)+'"></div></div>':'')+
  '<div class="g3"><div><label>Site</label><select data-dash="site">'+o('site','')+sites.map(x=>o('site',x)).join('')+'</select></div><div><label>Vendor</label><select data-dash="vendor">'+o('vendor','')+vs.map(x=>o('vendor',x)).join('')+'</select></div><div><label>Status</label><select data-dash="status">'+['','Unpaid','Partial','Paid','Overpaid'].map(x=>o('status',x)).join('')+'</select></div></div>'+
  '<div class="row" style="margin-top:8px"><button data-act="dreset">Reset filters</button></div></div><div id="dbody"></div>';
  drawDash();
}
function drawDash(){
  if(!$('#dk'))return;
  const l=dashData(),d=S.dash;
  let T={t:0,p:0},st={Paid:0,Partial:0,Unpaid:0,Overpaid:0};
  l.forEach(v=>{const c=calc(v);T.t+=c.total;T.p+=c.paid;st[c.status]++});
  const bal=T.t-T.p,pct=T.t>0?Math.min(100,Math.max(0,T.p/T.t*100)):0;
  $('#dk').innerHTML='<div class="kp"><div class="k kb"><small>Overall Purchase</small><b>₹ '+R(T.t)+'</b></div><div class="k kg"><small>Overall Paid</small><b>₹ '+R(T.p)+'</b></div><div class="k kr"><small>Overall Balance</small><b>₹ '+R(bal)+'</b></div></div>'+
  '<div class="card"><div class="tl"><span class="mu">Paid '+pct.toFixed(0)+'% of purchase</span><span class="mu">'+l.length+' voucher(s)</span></div><div class="bar"><i style="width:'+pct+'%"></i></div>'+
  '<div class="k2"><div><b>'+st.Paid+'</b>Paid</div><div><b>'+st.Partial+'</b>Partial</div><div><b>'+st.Unpaid+'</b>Unpaid</div><div><b>'+st.Overpaid+'</b>Overpaid</div></div></div>';
  const grp=(key)=>{const m={};l.forEach(v=>{const c=calc(v),k=v[key]||'-';m[k]=m[k]||{n:0,t:0,p:0};m[k].n++;m[k].t+=c.total;m[k].p+=c.paid});return Object.keys(m).map(k=>({k,n:m[k].n,t:m[k].t,p:m[k].p,b:m[k].t-m[k].p}))};
  const tbl=(title,rows,lim)=>'<div class="card"><b>'+title+'</b><div class="sc"><table><tr><th></th><th class="r">Bills</th><th class="r">Purchase</th><th class="r">Paid</th><th class="r">Balance</th></tr>'+(rows.length?rows.slice(0,lim).map(r=>'<tr><td>'+E(r.k)+'</td><td class="r">'+r.n+'</td><td class="r">'+R(r.t)+'</td><td class="r">'+R(r.p)+'</td><td class="r"><b>'+R(r.b)+'</b></td></tr>').join(''):'<tr><td colspan="5" class="mu">No data</td></tr>')+'</table></div></div>';
  const mon={};l.forEach(v=>{const k=(v.date||'').slice(0,7);if(k){mon[k]=(mon[k]||0)+calc(v).total}});
  const mk=Object.keys(mon).sort().slice(-6),mx=Math.max(1,...mk.map(k=>mon[k]));
  const mat={};l.forEach(v=>(v.items||[]).forEach(i=>{const k=i.n||'-';mat[k]=mat[k]||{n:0,t:0,p:0};mat[k].n++;mat[k].t+=num(i.q)*num(i.r)}));
  const matRows=Object.keys(mat).map(k=>({k,n:mat[k].n,t:mat[k].t,p:0,b:0})).sort((a,b)=>b.t-a.t).slice(0,5);
  const pend=l.map(v=>({v,c:calc(v)})).filter(x=>x.c.bal>0).sort((a,b)=>b.c.bal-a.c.bal).slice(0,5);
  const rec=l.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.ts||0)-(a.ts||0)).slice(0,5);
  $('#dbody').innerHTML=
  tbl('🏪 Vendor-wise (highest balance first)',grp('vendor').sort((a,b)=>b.b-a.b),8)+
  tbl('🏗 Site-wise',grp('site').sort((a,b)=>b.t-a.t),8)+
  '<div class="card"><b>📅 Monthly purchase (last 6 months)</b>'+(mk.length?'<div class="mb">'+mk.map(k=>'<div><span>'+Math.round(mon[k]/1000)+'k</span><i style="height:'+Math.max(2,mon[k]/mx*85)+'%"></i><span>'+k.slice(2)+'</span></div>').join('')+'</div>':'<div class="mu" style="margin-top:6px">No data</div>')+'</div>'+
  '<div class="card"><b>🧱 Top materials by value</b><div class="sc"><table><tr><th>Material</th><th class="r">Entries</th><th class="r">Amount</th></tr>'+(matRows.length?matRows.map(r=>'<tr><td>'+E(r.k)+'</td><td class="r">'+r.n+'</td><td class="r">'+R(r.t)+'</td></tr>').join(''):'<tr><td colspan="3" class="mu">No data</td></tr>')+'</table></div></div>'+
  '<div class="card"><b>⏳ Biggest pending bills</b>'+(pend.length?pend.map(x=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(x.v.no)+' · '+E(x.v.vendor)+'<br><span class="mu">'+E(x.v.date)+' · '+E(x.v.site)+'</span></span><b style="color:var(--rd);flex:0;white-space:nowrap">₹ '+R(x.c.bal)+'</b></div>').join(''):'<div class="mu" style="margin-top:6px">No pending bills 🎉</div>')+'</div>'+
  '<div class="card"><b>🕒 Recent vouchers</b>'+(rec.length?rec.map(v=>{const c=calc(v);return'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(v.no)+' · '+E(v.vendor)+'<br><span class="mu">'+E(v.date)+' · '+E(sD(v.site))+'</span></span><span style="flex:0;text-align:right;white-space:nowrap">₹ '+R(c.total)+'<br><span class="b '+c.status+'">'+c.status+'</span></span></div>'}).join(''):'<div class="mu" style="margin-top:6px">No vouchers</div>')+'</div>';
}

