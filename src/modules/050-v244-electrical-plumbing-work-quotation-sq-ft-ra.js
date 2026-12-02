/* ===== v244: Electrical & Plumbing work quotation (sq.ft rate or point/piece rate · stage-wise payment · add-ons · terms) ===== */
const EQ={d:null,list:null,cur:'',sub:0};
const EQST=[['Roof-level pipeline work (initial)',10],['Concealed electrical conduit line',20],['Toilet inner (CPVC concealed) & outer (PVC open) pipeline',20],['Wiring work',20],['Light, fan & bathroom fittings – fixing',20],['Overall check, testing & finishing',10]];
const EQPSC=['Roof-level pipeline (initial)','Toilet inner pipeline – CPVC (concealed)','Outer pipeline – PVC (open)','Bathroom fittings fixing','Pressure / leak test of all lines','Overall check and finishing'];
const EQESC=['Concealed electrical conduit lines','Wiring for all points','Switch / socket boards fixing','Light and fan fittings fixing','DB / MCB box fitting','Testing and overall finishing'];
const EQTERMS=['The rate is for the full scope listed above. Works not listed are add-on works and are charged separately as per the add-on table.','Payment is released stage by stage, only after the stage is completed and verified by the Nachiyar site engineer.','Add-on works are paid at actuals after completion.','Any rework caused by wrong or late work by the contractor is at the contractor’s cost.','Changes asked by the client or the engineer after the work is done are an add-on and are charged extra.','The contractor must keep the site clean and protect other trades’ work.','The contractor is responsible for his own workers, tools and safety on site.','Workmanship warranty: leakage and wiring faults found after handover are rectified free of cost within the warranty period.','This quotation is valid for the number of days mentioned. Work starts only after written acceptance.'];
const EQPRE_A=['Motor erection','Temporary service line (EB)','Strip light fitting','Fan fitting (extra)','Extra light / switch point','Extra plumbing point','Geyser point','AC point','Overhead tank connection'];
const EQPRE_B=['Light point','Fan point','Switch / socket point','AC point','Geyser point','Bathroom CPVC point','Outer PVC line (per ft)','Kitchen plumbing point'];
const eqN=v=>Number(v)||0;
function eqNew(){return{date:today(),site:'',client:'',name:'',phone:'',mode:'sqft',a1:'',a2:'',a3:'',pr:'',er:'',mat:'lm',valid:30,pscope:EQPSC.join('\n'),escope:EQESC.join('\n'),stages:EQST.map(x=>({n:x[0],p:x[1]})),base:[],add:[],terms:EQTERMS.join('\n')}}
function eqCalc(d){
  const area=eqN(d.a1)+eqN(d.a2)+eqN(d.a3),pv=area*eqN(d.pr),ev=area*eqN(d.er),sq=d.mode==='sqft',bs=(d.base||[]).reduce((a,x)=>a+eqN(x.q)*eqN(x.r),0),addS=(d.add||[]).reduce((a,x)=>a+eqN(x.q)*eqN(x.r),0);
  const main=sq?pv+ev:bs,ps=(d.stages||[]).reduce((a,x)=>a+eqN(x.p),0);
  return{area,pv,ev,main,addS,total:main+addS,ps,st:(d.stages||[]).map(x=>Math.round(main*eqN(x.p))/100)};
}
function eqRow(l,x,i){
  const I=(f,w,ph,t)=>'<input data-ql="'+l+'" data-i="'+i+'" data-f="'+f+'" '+(t?'type="number" inputmode="decimal" step="any" ':'')+'value="'+E(x[f]==null?'':x[f])+'" placeholder="'+ph+'" style="flex:'+w+';min-width:0">';
  const rm='<button class="d" data-eq="rm" data-ql="'+l+'" data-i="'+i+'" style="flex:0;padding:5px 10px">✕</button>';
  if(l==='stages')return'<div class="eqr">'+I('n','1 1 100%','Stage name')+I('p','0 0 80px','%',1)+'<b data-ra="stages:'+i+'" style="flex:1;text-align:right"></b>'+rm+'</div>';
  return'<div class="eqr">'+I('d','1 1 100%','Work / item')+I('q','1 1 64px','Qty',1)+I('u','1 1 64px','Unit')+I('r','1 1 86px','Rate ₹',1)+'<b data-ra="'+l+':'+i+'" style="flex:1 1 90px;text-align:right"></b>'+rm+'</div>';
}
function eqDraw(){
  const d=EQ.d,h=l=>(d[l]||[]).map((x,i)=>eqRow(l,x,i)).join('')||'<div class="mu">None yet.</div>';
  [['stages','eq_stages'],['base','eq_base'],['add','eq_add']].forEach(([l,id])=>{const e=document.getElementById(id);if(e)e.innerHTML=h(l)});
}
function eqOut(){
  const r=document.getElementById('eqr');if(!r)return;const d=EQ.d,k=eqCalc(d),M=tlM,sq=d.mode==='sqft';
  r.querySelectorAll('.eq_sq').forEach(x=>x.style.display=sq?'':'none');r.querySelectorAll('.eq_pt').forEach(x=>x.style.display=sq?'none':'');
  r.querySelectorAll('[data-ra]').forEach(b=>{const[l,i]=b.dataset.ra.split(':');if(l==='stages')b.textContent=M(k.st[+i]||0);else{const x=(d[l]||[])[+i]||{};b.textContent=M(eqN(x.q)*eqN(x.r))}});
  const rr=(a,b,c)=>'<div class="rr"><span>'+a+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+b+'</b></div>';
  const o=document.getElementById('eq_out');
  o.innerHTML=(sq?rr('Built-up area',tlQ(k.area)+' sq.ft')+rr('Plumbing – '+tlQ(k.area)+' × ₹'+tlQ(eqN(d.pr)),M(k.pv))+rr('Electrical – '+tlQ(k.area)+' × ₹'+tlQ(eqN(d.er)),M(k.ev)):'')+
   rr('<b>Main work value</b>',M(k.main))+rr('Add-on works (separate)',M(k.addS))+'<div class="rr" style="font-size:1.05em"><span><b>Quotation total</b></span><b>'+M(k.total)+'</b></div>'+
   (Math.abs(k.ps-100)>.01?'<div class="mu" style="color:var(--rd);margin-top:6px">⚠ Stage % total is '+tlQ(k.ps)+' – it must be 100.</div>':'');
}
function eqText(d,k){
  const L=['*NACHIYAR CONSTRUCTION – Electrical & Plumbing quotation*','Site: '+(d.site||'-'),'Contractor: '+(d.name||'-'),'Date: '+dmy(d.date),''];
  if(d.mode==='sqft')L.push('Area '+tlQ(k.area)+' sq.ft','Plumbing @ Rs '+tlQ(eqN(d.pr))+' = Rs '+tlQ(k.pv),'Electrical @ Rs '+tlQ(eqN(d.er))+' = Rs '+tlQ(k.ev));
  L.push('*Main work: Rs '+tlQ(k.main)+'*','','Stage-wise payment:');
  d.stages.forEach((x,i)=>L.push((i+1)+'. '+x.n+' – '+tlQ(eqN(x.p))+'% = Rs '+tlQ(k.st[i])));
  if((d.add||[]).length){L.push('','Add-on works:');d.add.forEach(x=>L.push('- '+x.d+': '+tlQ(x.q)+' '+(x.u||'')+' × '+tlQ(x.r)+' = Rs '+tlQ(eqN(x.q)*eqN(x.r))))}
  L.push('','*Total: Rs '+tlQ(k.total)+'*');return L.join('\n');
}
async function eqPdf(){
  const d=EQ.d,k=eqCalc(d),P=Pdf(),W=P.W,T=(s,x,y,z,b,a,m)=>P.T(s,x,y,z,b,a,m),nx=(n)=>{if(P.y>P.H-(n||240))P.np()};
  const wrap=(s,mw,z)=>{P.x.font=z+'px Arial,"Noto Sans Tamil",sans-serif';const out=[];String(s).split('\n').forEach(par=>{let ln='';par.split(' ').forEach(w=>{const t=ln?ln+' '+w:w;if(ln&&P.x.measureText(t).width>mw){out.push(ln);ln=w}else ln=t});out.push(ln)});return out};
  note('Making PDF…');
  T('NACHIYAR CONSTRUCTION',W/2,P.y,46,1,'center');P.y+=44;T('ELECTRICAL & PLUMBING WORK QUOTATION',W/2,P.y,28,1,'center');P.y+=26;P.L();P.y+=42;
  [['To: '+(d.name||'-')+(d.phone?' · '+d.phone:''),'Date: '+dmy(d.date)],['Site: '+(d.site?sD(d.site):'-'),'Valid: '+(d.valid||30)+' days'],['Client: '+(d.client||'-'),'Material: '+(d.mat==='l'?'Labour only':'Labour + material')]].forEach(r=>{T(r[0],60,P.y,26,0,'left',640);T(r[1],720,P.y,26,0,'left',460);P.y+=40});
  P.L();P.y+=40;
  const sec=(t)=>{nx(300);T(t,60,P.y,28,1);P.y+=42};
  sec('1. Scope of work covered in the rate');
  [['Plumbing',d.pscope],['Electrical',d.escope]].forEach(([h,tx])=>{nx(260);T(h,60,P.y,24,1);P.y+=34;String(tx||'').split('\n').filter(x=>x.trim()).forEach(x=>{wrap('• '+x.trim(),1060,23).forEach(l=>{nx(200);T(l,80,P.y,23,0);P.y+=32})});P.y+=10});
  sec('2. Rate and value');
  if(d.mode==='sqft'){
    T('Work',60,P.y,22,1);T('Sq.ft',640,P.y,22,1,'right');T('Rate',900,P.y,22,1,'right');T('Amount',1180,P.y,22,1,'right');P.y+=12;P.L();P.y+=32;
    [['Plumbing',d.pr,k.pv],['Electrical',d.er,k.ev]].forEach(r=>{T(r[0],60,P.y,24,0);T(tlQ(k.area),640,P.y,24,0,'right');T(tlQ(eqN(r[1])),900,P.y,24,0,'right');T(tlQ(r[2]),1180,P.y,24,0,'right');P.y+=40});
  }else{
    T('Work / item',60,P.y,22,1);T('Qty',640,P.y,22,1,'right');T('Rate',900,P.y,22,1,'right');T('Amount',1180,P.y,22,1,'right');P.y+=12;P.L();P.y+=32;
    (d.base||[]).forEach(x=>{nx(200);T(x.d||'',60,P.y,23,0,'left',520);T(tlQ(x.q)+' '+(x.u||''),640,P.y,23,0,'right');T(tlQ(eqN(x.r)),900,P.y,23,0,'right');T(tlQ(eqN(x.q)*eqN(x.r)),1180,P.y,23,0,'right');P.y+=38});
  }
  P.L();P.y+=40;T('MAIN WORK VALUE',60,P.y,28,1);T('Rs '+tlQ(k.main),1180,P.y,28,1,'right');P.y+=60;
  sec('3. Stage-wise payment');
  T('Stage',60,P.y,22,1);T('%',800,P.y,22,1,'right');T('Amount',1180,P.y,22,1,'right');P.y+=12;P.L();P.y+=32;
  d.stages.forEach((x,i)=>{nx(200);T((i+1)+'. '+x.n,60,P.y,23,0,'left',700);T(tlQ(eqN(x.p)),800,P.y,23,0,'right');T(tlQ(k.st[i]),1180,P.y,23,0,'right');P.y+=38});
  P.L();P.y+=40;
  if((d.add||[]).length){sec('4. Add-on works (not covered in the rate – paid at actuals)');
    T('Work / item',60,P.y,22,1);T('Qty',640,P.y,22,1,'right');T('Rate',900,P.y,22,1,'right');T('Amount',1180,P.y,22,1,'right');P.y+=12;P.L();P.y+=32;
    d.add.forEach(x=>{nx(200);T(x.d||'',60,P.y,23,0,'left',520);T(tlQ(x.q)+' '+(x.u||''),640,P.y,23,0,'right');T(tlQ(eqN(x.r)),900,P.y,23,0,'right');T(tlQ(eqN(x.q)*eqN(x.r)),1180,P.y,23,0,'right');P.y+=38});
    P.L();P.y+=40;T('ADD-ON TOTAL',60,P.y,26,1);T('Rs '+tlQ(k.addS),1180,P.y,26,1,'right');P.y+=56}
  nx(200);T('QUOTATION TOTAL (main + add-ons)',60,P.y,30,1);T('Rs '+tlQ(k.total),1180,P.y,30,1,'right');P.y+=66;
  sec((d.add||[]).length?'5. Terms & conditions':'4. Terms & conditions');
  String(d.terms||'').split('\n').filter(x=>x.trim()).forEach((x,i)=>{wrap((i+1)+'. '+x.trim(),1090,22).forEach((l,j)=>{nx(200);T(l,j?100:60,P.y,22,0);P.y+=31});P.y+=6});
  if(P.y>P.H-220)P.np();const sy=Math.max(P.y+120,P.H-160);
  ['Accepted by contractor','Site Engineer','For Nachiyar Construction'].forEach((r,i)=>{P.x.fillRect(60+i*400,sy,340,2);T(r,60+i*400+170,sy+32,22,0,'center',340)});
  await pdfShow(P,'Quotation_'+(d.name||'elec_plumb').replace(/[^A-Za-z0-9]+/g,'_')+'_'+d.date+'.pdf','Quotation – '+(d.name||'Electrical & Plumbing'),(d.site||'')+' · Rs '+tlQ(k.total),eqText(d,k));
}
async function eqSave(){
  const d=EQ.d;if(!d.name&&!d.site)return note('Enter the contractor name or site first',1);
  let no=EQ.cur;if(!no){let mx=0;(EQ.list||[]).forEach(x=>{const m=/(\d+)$/.exec(x.no||'');if(m)mx=Math.max(mx,+m[1])});no='EQ-'+String(mx+1).padStart(4,'0')}
  const k=eqCalc(d),doc=Object.assign({},d,{id:no,no,total:Math.round(k.total*100)/100,main:Math.round(k.main*100)/100,byName:S.me.name,ts:Date.now()});
  try{await S.db.collection('elq').doc(no).set(doc);EQ.cur=no;note('Saved as '+no);eqDrawHead()}catch(e){note('Could not save: '+(e.code||e.message),1)}
}
async function eqAgr(){
  const d=EQ.d,k=eqCalc(d);
  if(!d.name||!d.site)return note('Contractor name and site are required to make an agreement',1);
  if(!(k.main>0))return note('Main work value is zero',1);
  if(Math.abs(k.ps-100)>.01)return note('Stage % must total 100 first',1);
  if(!(await cf('Create a work agreement for '+d.name+' at '+d.site+' – value ₹ '+tlQ(k.main)+', '+d.stages.length+' stages? (Add-on works are added as extras.)')))return;
  try{
    let no=nextCt();while((await S.db.collection('contr').doc(no).get()).exists)no='CT-'+String(+no.slice(3)+1).padStart(4,'0');
    const sq=d.mode==='sqft',area=k.area;
    const lines=sq?[{d:'Plumbing',a:area,r:eqN(d.pr)},{d:'Electrical',a:area,r:eqN(d.er)}]:(d.base||[]).map(x=>({d:x.d||'Item',a:eqN(x.q),r:eqN(x.r)}));
    const adj=(d.add||[]).filter(x=>eqN(x.q)*eqN(x.r)>0).map(x=>({d:x.d||'Add-on',a:Math.round(eqN(x.q)*eqN(x.r)*100)/100}));
    const rec={no,name:d.name,phone:d.phone||'',trade:'Electrician',site:d.site,scope:'Electrical & plumbing – quotation '+(EQ.cur||'(draft)'),basis:sq?'sqft':'piece',pm:'stage',limit:0,lines,lump:0,stages:d.stages.map(x=>({n:x.n,pct:eqN(x.p),adv:0})),pays:[],adj,status:'active',byName:S.me.name,ts:Date.now()};
    await S.db.collection('contr').doc(no).set(rec);note('Agreement '+no+' created – see Labour → Contractors')
  }catch(e){note('Could not create: '+(e.code||e.message),1)}
}
function eqDrawHead(){const e=document.getElementById('eq_no');if(e)e.textContent=EQ.cur?'Quotation '+EQ.cur:'New quotation (not saved yet)'}
function eqDrawList(){
  const el=document.getElementById('eq_list');if(!el)return;const L=(EQ.list||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
  el.innerHTML=L.length?L.map(x=>'<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--ln)"><span><b>'+E(x.no)+' · '+E(x.name||'')+'</b><br><span class="mu">'+E(x.site||'')+' · '+E(dmy(x.date))+' · '+tlM(x.total)+'</span></span><span class="row" style="flex:0;gap:6px"><button class="p" data-eq="open" data-id="'+E(x.id)+'" style="padding:5px 10px">Open</button><button class="d" data-eq="del" data-id="'+E(x.id)+'" style="padding:5px 10px">✕</button></span></div>').join(''):'<div class="mu">No saved quotations yet.</div>';
}
function vEq(){
  if(!EQ.d)EQ.d=eqNew();const d=EQ.d,sites=(typeof siteNames==='function'?siteNames():[]);
  const F=(l,k,t,ph,x)=>'<div><label>'+l+'</label><input data-eq="'+k+'"'+(t?' type="'+t+'"':'')+(t==='number'?' inputmode="decimal" step="any"':'')+' value="'+E(d[k]==null?'':d[k])+'"'+(ph?' placeholder="'+ph+'"':'')+'></div>';
  const chips=(a,l)=>'<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:6px">'+a.map(n=>'<button data-eq="chip" data-ql="'+l+'" data-n="'+E(n)+'" style="flex:0;white-space:nowrap;padding:5px 10px;font-size:12px">＋ '+E(n)+'</button>').join('')+'</div>';
  $('#view').innerHTML='<style>.eqr{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;padding:8px;border:1px solid var(--ln);border-radius:8px}.eqg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}</style><div id="eqr">'+
  '<div class="card"><b>⚡ Electrical &amp; Plumbing quotation</b><div class="mu" id="eq_no"></div><div class="mu">Quotation given to the electrician / plumber – a sq.ft rate (or point / piece rate), stage-wise payment, add-ons and terms.</div>'+
  '<div class="eqg" style="margin-top:8px"><div><label>Site</label><select data-eq="site"><option value="">—</option>'+sites.map(n=>'<option value="'+E(n)+'"'+(n===d.site?' selected':'')+'>'+E(n)+'</option>').join('')+'</select></div>'+F('Client name','client')+F('Contractor (electrician / plumber)','name')+F('Phone','phone')+F('Date','date','date')+F('Valid for (days)','valid','number')+
  '<div><label>Rate basis</label><select data-eq="mode"><option value="sqft"'+(d.mode==='sqft'?' selected':'')+'>Sq.ft rate (building area)</option><option value="point"'+(d.mode==='point'?' selected':'')+'>Point / piece rate</option></select></div>'+
  '<div><label>Rate includes</label><select data-eq="mat"><option value="lm"'+(d.mat==='lm'?' selected':'')+'>Labour + material</option><option value="l"'+(d.mat==='l'?' selected':'')+'>Labour only</option></select></div></div></div>'+
  '<div class="card eq_sq"><b>📐 Sq.ft rate</b><div class="eqg" style="margin-top:8px">'+F('Ground floor (sq.ft)','a1','number')+F('First floor (sq.ft)','a2','number')+F('Other area (sq.ft)','a3','number','head room etc.')+'<div></div>'+F('Plumbing rate (₹ / sq.ft)','pr','number')+F('Electrical rate (₹ / sq.ft)','er','number')+'</div></div>'+
  '<div class="card eq_pt"><b>🔢 Point / piece rate items</b><div class="mu">Each item × its rate. Tap a name below to add it.</div><div id="eq_base"></div>'+chips(EQPRE_B,'base')+'<button data-eq="add" data-ql="base" style="width:100%;margin-top:8px">＋ Add item</button></div>'+
  '<div class="card"><details><summary><b>📋 Scope covered in the rate</b> <span class="mu">(tap to edit)</span></summary><label>Plumbing (one per line)</label><textarea data-eq="pscope" rows="6">'+E(d.pscope)+'</textarea><label>Electrical (one per line)</label><textarea data-eq="escope" rows="6">'+E(d.escope)+'</textarea></details></div>'+
  '<div class="card"><b>💰 Stage-wise payment</b><div class="mu">Percent of the main work value. Total must be 100.</div><div id="eq_stages"></div><button data-eq="add" data-ql="stages" style="width:100%">＋ Add stage</button></div>'+
  '<div class="card"><b>➕ Add-on works</b><div class="mu">Works not covered in the rate – paid at actuals.</div><div id="eq_add"></div>'+chips(EQPRE_A,'add')+'<button data-eq="add" data-ql="add" style="width:100%;margin-top:8px">＋ Add item</button></div>'+
  '<div class="card"><details><summary><b>📜 Terms &amp; conditions</b> <span class="mu">(tap to edit – one per line)</span></summary><textarea data-eq="terms" rows="12">'+E(d.terms)+'</textarea></details></div>'+
  '<div class="card"><b>Summary</b><div id="eq_out" style="margin-top:6px"></div><div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="p" data-eq="save">💾 Save</button><button data-eq="pdf">📄 Quotation PDF</button><button data-eq="agr">📑 Make work agreement</button><button class="d" data-eq="new">New</button></div></div>'+
  '<div class="card"><b>💾 Saved quotations</b><div id="eq_list"></div></div></div>';
  const r=document.getElementById('eqr');eqDraw();eqDrawHead();
  const upd=ev=>{const t=ev.target;if(t.dataset.ql&&t.dataset.f){(EQ.d[t.dataset.ql][+t.dataset.i])[t.dataset.f]=t.value}else if(t.dataset.eq&&!['add','rm','chip','save','pdf','agr','new','open','del'].includes(t.dataset.eq)){EQ.d[t.dataset.eq]=t.value}else return;eqOut()};
  r.addEventListener('input',upd);r.addEventListener('change',upd);
  r.addEventListener('click',async ev=>{
    const b=ev.target.closest('button[data-eq]');if(!b)return;const a=b.dataset.eq,l=b.dataset.ql;
    if(a==='add'){EQ.d[l].push(l==='stages'?{n:'',p:0}:{d:'',q:1,u:'',r:''});eqDraw();eqOut()}
    else if(a==='chip'){EQ.d[l].push({d:b.dataset.n,q:1,u:l==='add'?'LS':'nos',r:''});eqDraw();eqOut()}
    else if(a==='rm'){EQ.d[l].splice(+b.dataset.i,1);eqDraw();eqOut()}
    else if(a==='save')eqSave();else if(a==='pdf')eqPdf();else if(a==='agr')eqAgr();
    else if(a==='new'){if(!(await cf('Clear this quotation and start a new one?')))return;EQ.d=eqNew();EQ.cur='';vEq()}
    else if(a==='open'){const x=(EQ.list||[]).find(q=>q.id===b.dataset.id);if(!x)return;EQ.d=Object.assign(eqNew(),JSON.parse(JSON.stringify(x)));EQ.cur=x.id;vEq();window.scrollTo({top:0})}
    else if(a==='del'){if(!(await cf('Delete saved quotation '+b.dataset.id+'?')))return;try{await S.db.collection('elq').doc(b.dataset.id).delete();if(EQ.cur===b.dataset.id){EQ.cur='';eqDrawHead()}note('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}}
  });
  eqOut();eqDrawList();
  if(!EQ.sub){EQ.sub=1;try{S.db.collection('elq').onSnapshot(sn=>{EQ.list=sn.docs.map(q=>q.data());if(S.tab==='elq')eqDrawList()},e=>{})}catch(e){EQ.sub=0}}
}

