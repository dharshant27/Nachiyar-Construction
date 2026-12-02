/* ================= REPORTS ================= */
function vRepV(){
  const r=S.rep,o=(a,v)=>'<option value="'+E(v)+'"'+(r[a]===v?' selected':'')+'>'+E(v||'All')+'</option>';
  const sites=[...new Set(vis().map(v=>v.site))].sort(),vs=[...new Set(vis().map(v=>v.vendor))].sort();
  $('#view').innerHTML='<div class="row" style="margin-top:9px"><button data-act="rpback" style="flex:0;white-space:nowrap">‹ All reports</button></div><div class="card"><div class="g2"><div><label>Site</label><select data-rep="site">'+o('site','')+sites.map(s=>o('site',s)).join('')+'</select></div><div><label>Vendor</label><select data-rep="vendor">'+o('vendor','')+vs.map(s=>o('vendor',s)).join('')+'</select></div></div>'+
  '<div class="g3"><div><label>Status</label><select data-rep="status">'+['','Unpaid','Partial','Paid','Overpaid'].map(s=>o('status',s)).join('')+'</select></div><div><label>From</label><input data-rep="from" type="date" value="'+E(r.from)+'"></div><div><label>To</label><input data-rep="to" type="date" value="'+E(r.to)+'"></div></div>'+
  '<label>Group by</label><select data-rep="by">'+[['vendor','Vendor-wise'],['site','Site-wise'],['material','Material-wise'],['month','Month-wise'],['none','Voucher list']].map(x=>'<option value="'+x[0]+'"'+(r.by===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></div><div id="rout"></div>';
  drawRep();
}

