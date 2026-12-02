/* ===== Dashboard charts: sales, purchase, expense ===== */
const bzCHC={s:'#5b9bff',c:'#34c98b',p:'#f5b546',l:'#b07cff',o:'#f06a6a',k:'#4fd1d9'};
function bzChMonths(n){const a=[],t=new Date();t.setDate(1);for(let i=n-1;i>=0;i--){const d=new Date(t.getFullYear(),t.getMonth()-i,1);a.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'))}return a}
const bzChML=k=>['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+k.slice(5)-1]+(k.slice(5)==='01'?" '"+k.slice(2,4):'');
const bzChShort=v=>{v=num(v);const a=Math.abs(v);return(v<0?'-':'')+(a>=1e7?(a/1e7).toFixed(2).replace(/\.?0+$/,'')+'Cr':a>=1e5?(a/1e5).toFixed(1).replace(/\.0$/,'')+'L':a>=1e3?(a/1e3).toFixed(1).replace(/\.0$/,'')+'k':String(Math.round(a)))};
const bzChDay=(x)=>{const d=x.date||x.d||'';if(/^\d{4}-\d{2}/.test(d))return d.slice(0,7);return x.ts?new Date(x.ts).toISOString().slice(0,7):''};
function bzChData(n){
  const M=bzChMonths(n),z=()=>Object.fromEntries(M.map(m=>[m,0])),D={M,sale:z(),coll:z(),pur:z(),purPaid:z(),lab:z(),oth:z(),clm:z(),site:{}};
  const add=(o,m,v)=>{if(m in o)o[m]+=num(v)};
  (S.cb||[]).forEach(b=>{if(b.t&&b.t!=='b')return;add(D.sale,(b.due&&/^\d{4}-\d{2}/.test(b.due)?b.due:(b.ts?new Date(b.ts).toISOString():'')).slice(0,7),b.amt);(b.rec||[]).forEach(r=>add(D.coll,String(r.d||'').slice(0,7),r.a))});
  S.V.forEach(v=>{const c=calc(v),m=bzChDay(v);add(D.pur,m,c.total);add(D.purPaid,m,c.paid);if(m in D.pur){const s=v.site||'—';(D.site[s]=D.site[s]||{p:0,l:0}).p+=c.total}});
  S.ls.forEach(d=>{const c=shc(lbPrice(d)),m=bzChDay(d),t=c.wages+c.oth+c.rent;add(D.lab,m,t);if(m in D.lab){const s=d.site||'—';(D.site[s]=D.site[s]||{p:0,l:0}).l+=t}});
  (S.oe||[]).forEach(e=>add(D.oth,bzChDay(e),e.amt));
  (S.cl||[]).forEach(c=>{if(c.status!=='rejected')add(D.clm,bzChDay(c),c.amt)});
  return D;
}
function bzChBars(M,series,title){
  const W=340,H=190,pl=34,pb=24,pt=10,iw=W-pl-6,ih=H-pb-pt,mx=Math.max(1,...series.flatMap(s=>s.v)),nice=(()=>{const p=Math.pow(10,Math.floor(Math.log10(mx)));return([1,2,4,8,10].find(k=>k*p>=mx)||10)*p})(),gw=iw/M.length,bw=Math.min(18,(gw-6)/series.length);
  let g='';for(let i=0;i<=4;i++){const y=pt+ih-ih*i/4;g+='<line x1="'+pl+'" x2="'+(W-4)+'" y1="'+y+'" y2="'+y+'" stroke="currentColor" opacity=".13"/><text x="'+(pl-4)+'" y="'+(y+3)+'" text-anchor="end" font-size="9" fill="currentColor" opacity=".65">'+bzChShort(nice*i/4)+'</text>'}
  M.forEach((m,i)=>{const x0=pl+gw*i+(gw-bw*series.length)/2;series.forEach((s,j)=>{const v=s.v[i],h=ih*v/nice;g+='<rect x="'+(x0+bw*j)+'" y="'+(pt+ih-h)+'" width="'+(bw-1.5)+'" height="'+Math.max(h,v>0?1.5:0)+'" rx="2.5" fill="'+s.c+'"><title>'+E(bzChML(m)+' · '+s.n+': ₹ '+R(v))+'</title></rect>'});g+='<text x="'+(pl+gw*i+gw/2)+'" y="'+(H-8)+'" text-anchor="middle" font-size="9" fill="currentColor" opacity=".7">'+E(bzChML(m))+'</text>'});
  return'<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto;display:block" role="img" aria-label="'+E(title)+'">'+g+'</svg><div class="row" style="gap:12px;flex-wrap:wrap;margin-top:4px">'+series.map(s=>'<span class="mu" style="flex:0;white-space:nowrap"><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:'+s.c+';margin-right:5px"></i>'+E(s.n)+' · ₹ '+bzChShort(s.v.reduce((a,b)=>a+b,0))+'</span>').join('')+'</div>';
}
function bzChDonut(parts){
  const T=parts.reduce((t,p)=>t+p.v,0);if(!T)return'<div class="mu">No expense data in this period.</div>';
  const r=54,cx=70,cy=70,C=2*Math.PI*r;let off=0,s='';
  parts.forEach(p=>{const l=C*p.v/T;s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+p.c+'" stroke-width="22" stroke-dasharray="'+l+' '+(C-l)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 '+cx+' '+cy+')"><title>'+E(p.n+': ₹ '+R(p.v))+'</title></circle>';off+=l});
  return'<div class="row" style="align-items:center;gap:14px;flex-wrap:wrap"><svg viewBox="0 0 140 140" style="width:140px;height:140px;flex:0 0 140px">'+s+'<text x="70" y="66" text-anchor="middle" font-size="9" fill="currentColor" opacity=".7">Total</text><text x="70" y="82" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">'+bzChShort(T)+'</text></svg><div style="flex:1;min-width:140px">'+parts.map(p=>'<div class="row sp" style="padding:4px 0"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:'+p.c+';margin-right:6px"></i>'+E(p.n)+'</span><b style="flex:0;white-space:nowrap">₹ '+bzChShort(p.v)+' <span class="mu">'+Math.round(p.v/T*100)+'%</span></b></div>').join('')+'</div></div>';
}
function bzChHBars(items,c){
  const mx=Math.max(1,...items.map(x=>x.v));
  return items.map(x=>'<div style="margin-top:8px"><div class="row sp"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+E(x.n)+'</span><b style="flex:0;white-space:nowrap">₹ '+bzChShort(x.v)+'</b></div><div style="height:9px;border-radius:5px;background:rgba(127,127,127,.18);margin-top:3px"><i style="display:block;height:100%;width:'+Math.max(2,x.v/mx*100)+'%;border-radius:5px;background:'+c+'"></i></div></div>').join('')||'<div class="mu">No data.</div>';
}
function vDashCharts(){
  const n=S.dv.cm||6,D=bzChData(n),M=D.M,V=k=>M.map(m=>D[k][m]),sum=k=>V(k).reduce((a,b)=>a+b,0);
  const exp=sum('pur')+sum('lab')+sum('oth')+sum('clm'),sale=sum('sale'),coll=sum('coll');
  const sites=Object.entries(D.site).map(([k,v])=>({n:sD(k),v:v.p+v.l})).sort((a,b)=>b.v-a.v).slice(0,7);
  const kp=(l,v,c)=>'<div class="tile" style="min-height:70px"><b style="font-size:19px;font-family:var(--ser);color:'+c+'">₹ '+bzChShort(v)+'</b><b style="font-size:12px">'+l+'</b></div>';
  const mexp=M.map(m=>D.pur[m]+D.lab[m]+D.oth[m]+D.clm[m]);
  $('#view').innerHTML=dashTabs()+'<div class="card"><div class="row sp"><b>📊 Business charts</b><span class="mu" style="flex:0;white-space:nowrap">last '+n+' months</span></div><div class="pr">'+[3,6,12].map(x=>'<button data-act="chm" data-n="'+x+'" class="'+(n===x?'on':'')+'">'+x+' months</button>').join('')+'</div>'+
  '<div class="tiles" style="margin-top:8px">'+kp('Sales (billed)',sale,bzCHC.s)+kp('Collected',coll,bzCHC.c)+kp('Total expenses',exp,bzCHC.o)+kp('Balance to collect',Math.max(0,sale-coll),bzCHC.p)+'</div></div>'+
  '<div class="card"><b>💰 Sales vs Expenses</b><div class="mu" style="margin-bottom:6px">Billed to clients, money received, and total spend each month</div>'+bzChBars(M,[{n:'Sales (billed)',c:bzCHC.s,v:V('sale')},{n:'Collected',c:bzCHC.c,v:V('coll')},{n:'Expenses',c:bzCHC.o,v:mexp}],'Sales vs expenses')+'</div>'+
  '<div class="card"><b>🧱 Purchase (material vouchers)</b><div class="mu" style="margin-bottom:6px">Bill value vs amount paid</div>'+bzChBars(M,[{n:'Purchase',c:bzCHC.p,v:V('pur')},{n:'Paid',c:bzCHC.c,v:V('purPaid')}],'Purchase')+'</div>'+
  '<div class="card"><b>🧾 Where the money goes</b><div class="mu" style="margin-bottom:8px">Expense split for the period</div>'+bzChDonut([{n:'Material',c:bzCHC.p,v:sum('pur')},{n:'Labour',c:bzCHC.l,v:sum('lab')},{n:'Other expenses',c:bzCHC.o,v:sum('oth')},{n:'Staff claims',c:bzCHC.k,v:sum('clm')}].filter(x=>x.v>0))+'</div>'+
  '<div class="card"><b>🏗 Site-wise spend</b><div class="mu">Material + labour, top sites</div>'+bzChHBars(sites,bzCHC.s)+'</div>';
}
