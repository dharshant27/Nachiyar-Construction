/* ===== One-tap balances: client & vendor ===== */
function balClient(){
  const m={};(S.cb||[]).filter(b=>b.t==='b'&&b.status==='raised').forEach(b=>{const o=m[b.site]=m[b.site]||{s:b.site,bill:0,rec:0,od:0};o.bill+=num(b.amt);o.rec+=cbRec(b);const bal=num(b.amt)-cbRec(b);if(b.due&&b.due<today()&&bal>0.5)o.od+=bal});
  const L=Object.values(m).map(o=>Object.assign(o,{bal:o.bill-o.rec})).filter(o=>o.bal>0.5).sort((a,b)=>b.bal-a.bal);
  return{L,tot:L.reduce((t,o)=>t+o.bal,0),od:L.reduce((t,o)=>t+o.od,0)};
}
function balVendor(){
  const m={};S.V.forEach(v=>{const b=calc(v).bal;if(b>0.5){const o=m[v.vendor]=m[v.vendor]||{v:v.vendor,bill:0,old:0,n:0};o.bill+=b;o.n++}});
  (S.vob||[]).forEach(x=>{if(!x.vendor||!(num(x.amt)>0))return;const o=m[x.vendor]=m[x.vendor]||{v:x.vendor,bill:0,old:0,n:0};o.old+=num(x.amt)});
  const L=Object.values(m).map(o=>Object.assign(o,{bal:o.bill+o.old})).filter(o=>o.bal>0.5).sort((a,b)=>b.bal-a.bal);
  return{L,tot:L.reduce((t,o)=>t+o.bal,0)};
}
function balHome(){
  try{if(!(isA()||pm('fin'))||S.role==='viewer'||isCl()||S.off)return'';
    const c=balClient(),v=balVendor();
    return'<div class="g2" style="margin-top:10px"><button class="tile" data-act="balc" style="min-height:84px;text-align:left"><small>Client balance · to collect</small><b style="font-size:21px;font-family:var(--ser);color:var(--rd)">₹ '+R(c.tot).replace(/\.00$/,'')+'</b><small>'+c.L.length+' site(s)'+(c.od>0.5?' · <span style="color:var(--rd)">₹ '+R(c.od).replace(/\.00$/,'')+' overdue</span>':'')+'</small></button>'+
    '<button class="tile" data-act="balv" style="min-height:84px;text-align:left"><small>Vendor balance · to pay</small><b style="font-size:21px;font-family:var(--ser);color:#c97a00">₹ '+R(v.tot).replace(/\.00$/,'')+'</b><small>'+v.L.length+' vendor(s)</small></button></div>'
  }catch(e){return''}
}
function balOpen(kind){
  const cl=kind==='c',D=cl?balClient():balVendor(),o=document.createElement('div');o.className='ov';
  const rows=D.L.map(x=>cl?'<div class="rr" data-act="balgo" data-k="'+E(x.s)+'" style="cursor:pointer"><span><b>'+E(sD(x.s))+'</b><small>Billed ₹ '+R(x.bill).replace(/\.00$/,'')+' · Received ₹ '+R(x.rec).replace(/\.00$/,'')+(x.od>0.5?' · <span style="color:var(--rd)">overdue ₹ '+R(x.od).replace(/\.00$/,'')+'</span>':'')+'</small></span><b style="flex:0;white-space:nowrap;color:var(--rd)">₹ '+R(x.bal).replace(/\.00$/,'')+'</b></div>':'<div class="rr" data-act="balgo" data-k="'+E(x.v)+'" style="cursor:pointer"><span><b>'+E(x.v)+'</b><small>'+x.n+' bill(s) unpaid'+(x.old?' · old balance ₹ '+R(x.old).replace(/\.00$/,''):'')+'</small></span><b style="flex:0;white-space:nowrap;color:#c97a00">₹ '+R(x.bal).replace(/\.00$/,'')+'</b></div>').join('');
  o.innerHTML='<div class="card" style="max-width:560px;width:100%;max-height:90vh;overflow:auto"><div class="row sp"><b>'+(cl?'👥 Client balance – to collect':'🏪 Vendor balance – to pay')+'</b><button id="balx" style="flex:0;white-space:nowrap">✕ Close</button></div>'+
    '<div class="tl" style="margin-top:8px"><span>Total '+(cl?'to collect':'to pay')+'</span><b style="color:'+(cl?'var(--rd)':'#c97a00')+'">₹ '+R(D.tot)+'</b></div>'+(cl&&D.od>0.5?'<div class="tl"><span>of which overdue</span><b style="color:var(--rd)">₹ '+R(D.od)+'</b></div>':'')+
    '<div class="mu" style="margin:6px 0">'+(cl?'Raised bills not yet received, site-wise. Tap a site to open its billing.':'Unpaid material bills + old balances, vendor-wise. Tap to open the vendor ledger.')+'</div>'+(rows||'<div class="ok">✓ Nothing pending.</div>')+'</div>';
  o.addEventListener('click',e=>{if(e.target.closest('#balx')||e.target===o){o.remove();return}const r=e.target.closest('[data-act="balgo"]');if(r){const k=r.dataset.k;o.remove();if(cl){CB.site=k;go('cbill')}else{try{if(typeof LG!=='undefined'&&LG)LG.v=k}catch(x){}go('ledger')}}});
  document.body.appendChild(o);
}

const PYS={p:'month'};
function pyRows(kind){
  const L=[];
  if(kind==='r'){(S.cb||[]).forEach(b=>{if(b.t!=='b')return;(b.rec||[]).forEach(r=>L.push({d:String(r.d||'').slice(0,10),a:num(r.a),who:b.site,sub:b.name,m:r.m||'',c:'bill'}))})}
  else{
    S.V.forEach(v=>(v.pays||[]).forEach(p=>L.push({d:String(p.d||'').slice(0,10),a:num(p.a),who:v.vendor||'-',sub:(v.site||'')+' · '+(v.no||''),m:p.m||'',c:'vendor'})));
    (S.lp||[]).forEach(p=>L.push({d:String(p.date||'').slice(0,10),a:num(p.amt),who:p.con||p.site||'Labour',sub:p.site||'',m:p.mode||'',c:'labour'}));
    (S.ct||[]).forEach(c=>(c.pays||[]).forEach(p=>L.push({d:String(p.date||'').slice(0,10),a:num(p.amt),who:c.name||'Contractor',sub:(c.site||'')+' · '+(p.type||''),m:p.mode||'',c:'contractor'})));
    (S.cl||[]).forEach(c=>(clPays(c)||[]).forEach(p=>L.push({d:String(p.date||'').slice(0,10),a:num(p.amt),who:c.byName||'Staff',sub:(c.desc||c.cat||'Claim')+' · '+(c.no||''),m:p.mode||'',c:'claim'})));
    (S.oe||[]).forEach(e=>L.push({d:String(e.date||'').slice(0,10),a:num(e.amt),who:e.payee||e.head||'Expense',sub:(e.site||'')+(e.desc?' · '+e.desc:''),m:e.mode||'',c:'expense'}));
  }
  return L.filter(x=>x.a>0&&/^\d{4}-\d{2}-\d{2}$/.test(x.d));
}
function pyFilter(L,p){const t=today();return L.filter(x=>p==='all'||(p==='today'?x.d===t:p==='7'?x.d>=dAdd(t,-6)&&x.d<=t:x.d.slice(0,7)===t.slice(0,7)))}
const PYC={bill:['🧾','Client'],vendor:['🏪','Vendors'],labour:['👷','Labour'],contractor:['🧱','Contractors'],claim:['💸','Staff claims'],expense:['💵','Expenses']};
function balPayHome(){
  try{if(!(isA()||pm('fin'))||S.role==='viewer'||isCl()||S.off)return'';
    const m=t=>pyFilter(pyRows(t),'month').reduce((s,x)=>s+x.a,0),td=t=>pyFilter(pyRows(t),'today').reduce((s,x)=>s+x.a,0);
    const r=m('r'),pm_=m('m');
    return'<div class="g2" style="margin-top:10px"><button class="tile" data-act="bpr" style="min-height:84px;text-align:left"><small>Payment received · this month</small><b style="font-size:21px;font-family:var(--ser);color:var(--gr)">₹ '+R(r).replace(/\.00$/,'')+'</b><small>Today ₹ '+R(td('r')).replace(/\.00$/,'')+'</small></button>'+
    '<button class="tile" data-act="bpm" style="min-height:84px;text-align:left"><small>Payment made · this month</small><b style="font-size:21px;font-family:var(--ser);color:var(--rd)">₹ '+R(pm_).replace(/\.00$/,'')+'</b><small>Today ₹ '+R(td('m')).replace(/\.00$/,'')+'</small></button></div>'
  }catch(e){return''}
}
function balPayOpen(kind){
  const rc=kind==='r';let o=document.getElementById('pyov');if(o)o.remove();o=document.createElement('div');o.id='pyov';o.className='ov';
  const draw=()=>{
    const all=pyRows(kind),L=pyFilter(all,PYS.p).sort((a,b)=>b.d.localeCompare(a.d)||b.a-a.a),tot=L.reduce((s,x)=>s+x.a,0),by={};L.forEach(x=>by[x.c]=(by[x.c]||0)+x.a);
    const P=[['today','Today'],['7','7 days'],['month','This month'],['all','All']];
    o.innerHTML='<div class="card" style="max-width:560px;width:100%;max-height:90vh;overflow:auto"><div class="row sp"><b>'+(rc?'📥 Payment received':'📤 Payment made')+'</b><button id="pyx" style="flex:0;white-space:nowrap">✕ Close</button></div>'+
    '<div class="pr" style="margin-top:6px">'+P.map(x=>'<button data-py="'+x[0]+'" class="'+(PYS.p===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
    '<div class="tl" style="margin-top:6px"><span><b>Total '+(rc?'received':'paid')+'</b> <span class="mu">('+L.length+' entries)</span></span><b style="color:'+(rc?'var(--gr)':'var(--rd)')+'">₹ '+R(tot)+'</b></div>'+
    (!rc&&Object.keys(by).length?'<div class="mu" style="margin:4px 0">'+Object.keys(by).sort((a,b)=>by[b]-by[a]).map(k=>PYC[k][0]+' '+PYC[k][1]+' ₹ '+R(by[k]).replace(/\.00$/,'')).join(' · ')+'</div>':'')+
    (L.length?L.slice(0,100).map(x=>'<div class="rr"><span>'+(PYC[x.c]?PYC[x.c][0]+' ':'')+'<b>'+E(sD(x.who))+'</b><small>'+E(dFmt(x.d))+(x.sub?' · '+E(x.sub):'')+(x.m?' · '+E(x.m):'')+'</small></span><b style="flex:0;white-space:nowrap">₹ '+R(x.a).replace(/\.00$/,'')+'</b></div>').join('')+(L.length>100?'<div class="mu" style="text-align:center">+'+(L.length-100)+' more – narrow the period</div>':''):'<div class="mu" style="margin-top:8px">No payments in this period.</div>')+'</div>';
  };
  o.addEventListener('click',e=>{if(e.target.closest('#pyx')||e.target===o){o.remove();return}const b=e.target.closest('[data-py]');if(b){PYS.p=b.dataset.py;draw()}});
  document.body.appendChild(o);draw();
}

const SBV={st:''};
function sbvData(){
  const m={};(vis()||[]).forEach(v=>{const b=calc(v).bal;if(b<=0.5)return;const k=v.byId||v.byName||'?',nm=v.by||v.byName||'Unknown';const s=m[k]=m[k]||{k,nm,tot:0,V:{}};const o=s.V[v.vendor]=s.V[v.vendor]||{v:v.vendor,bal:0,n:0};o.bal+=b;o.n++;s.tot+=b});
  return Object.values(m).map(s=>Object.assign(s,{L:Object.values(s.V).sort((a,b)=>b.bal-a.bal)})).sort((a,b)=>b.tot-a.tot);
}
function sbvHome(){
  try{if(S.role==='viewer'||isCl()||S.off)return'';
    const D=sbvData(),t=D.reduce((a,s)=>a+s.tot,0),adm=isA()||pm('fin')||pm('all');
    return'<button class="tile" data-act="sbv" style="width:100%;min-height:70px;text-align:left;margin-top:10px"><small>'+(adm?'Staff-wise vendor balance':'My vendor balance')+' · to pay</small><b style="font-size:21px;font-family:var(--ser);color:#c97a00">₹ '+R(t).replace(/\.00$/,'')+'</b><small>'+(adm?D.length+' staff · ':'')+D.reduce((a,s)=>a+s.L.length,0)+' vendor(s)</small></button>'
  }catch(e){return''}
}
function sbvOpen(){
  let o=document.getElementById('sbvov');if(o)o.remove();o=document.createElement('div');o.id='sbvov';o.className='ov';
  const adm=isA()||pm('fin')||pm('all');
  const draw=()=>{
    const all=sbvData(),D=SBV.st?all.filter(s=>s.k===SBV.st):all,t=D.reduce((a,s)=>a+s.tot,0);
    o.innerHTML='<div class="card" style="max-width:560px;width:100%;max-height:90vh;overflow:auto"><div class="row sp"><b>👤 '+(adm?'Staff-wise vendor balance':'My vendor balance')+'</b><button id="sbvx" style="flex:0;white-space:nowrap">✕ Close</button></div>'+
    (adm&&all.length>1?'<div class="pr" style="margin-top:6px"><button data-sb="" class="'+(SBV.st?'':'on')+'">All staff</button>'+all.map(s=>'<button data-sb="'+E(s.k)+'" class="'+(SBV.st===s.k?'on':'')+'">'+E(s.nm)+'</button>').join('')+'</div>':'')+
    '<div class="tl" style="margin-top:8px"><span>Total to pay</span><b style="color:#c97a00">₹ '+R(t)+'</b></div>'+
    (D.length?D.map(s=>'<div style="margin-top:10px"><div class="tl"><span><b>👤 '+E(s.nm)+'</b></span><b>₹ '+R(s.tot).replace(/\.00$/,'')+'</b></div>'+s.L.map(x=>'<div class="rr" data-act="balgo" data-k="'+E(x.v)+'" style="cursor:pointer"><span><b>'+E(x.v)+'</b><small>'+x.n+' unpaid bill(s)</small></span><b style="flex:0;white-space:nowrap;color:#c97a00">₹ '+R(x.bal).replace(/\.00$/,'')+'</b></div>').join('')+'</div>').join(''):'<div class="ok">✓ Nothing pending.</div>')+
    (adm?'<div class="mu" style="margin-top:8px">Unpaid bills by the staff who entered them. Old opening balances have no staff, so they show only in the overall Vendor balance.</div>':'')+'</div>';
  };
  o.addEventListener('click',e=>{if(e.target.closest('#sbvx')||e.target===o){o.remove();return}const b=e.target.closest('[data-sb]');if(b){SBV.st=b.dataset.sb;draw();return}const r=e.target.closest('[data-act="balgo"]');if(r){const k=r.dataset.k;o.remove();try{if(typeof LG!=='undefined'&&LG)LG.v=k}catch(x){}go('ledger')}});
  document.body.appendChild(o);draw();
}

