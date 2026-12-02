/* ================= COMBO BOXES ================= */
function cbx(k,cls,id,val,ph){
  return'<div class="cb"><div class="row"><input '+(id?'id="'+id+'" ':'')+'class="'+cls+'" data-l="'+k+'" autocomplete="off" placeholder="'+E(ph)+'" value="'+E(val)+'"><button type="button" data-act="dd" style="flex:0">▾</button></div><div class="opts"></div></div>';
}
function showO(inp,all){
  const box=inp.closest('.cb').querySelector('.opts'),s=all?'':low(inp.value);
  const isV=inp.dataset.l==='vendor';let l=srcL(inp.dataset.l).filter(x=>!s||x.toLowerCase().includes(s)||(inp.dataset.l==='site'&&siteAddr(x).toLowerCase().includes(s))||(isV&&vQ(x).includes(s)));
  if(isV)l.sort((a,b)=>vLbl(a).localeCompare(vLbl(b)));
  if(inp.id==='lb_site'&&!window.__lbAll){const cs=conSites(($('#lb_con')||{}).value)||(($('#lb_con')||{}).value?null:sitesOfType(window.__lbD||''));if(cs){const f=l.filter(x=>cs.some(y=>lk_(y)===lk_(x)));if(f.length)l=f}}
  box.innerHTML=l.length?l.map(x=>'<div class="opt" data-v="'+E(x)+'">'+E(isV?vLbl(x):x)+(isV&&(vMeta(x)||{}).loc?'<span class="mu"> · '+E(vMeta(x).loc)+'</span>':'')+(inp.dataset.l==='site'&&siteAddr(x)?'<span class="mu"> · 📍'+E(siteAddr(x))+'</span>':'')+'</div>').join(''):'<div class="mu">No saved names – type to add</div>';
  box.style.display='block';
}
function hideO(){$$('.opts').forEach(o=>{o.style.display='none'})}

