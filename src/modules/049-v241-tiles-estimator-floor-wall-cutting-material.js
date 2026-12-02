/* ===== v241: Tiles Estimator (floor / wall / cutting · material + labour · client-rate difference · labour bill · purchase list) ===== */
const TLROOMS=["Living / Hall","Dining","Portico","Verandah","Kitchen","Bathroom 1","Bathroom 2","Bathroom 3","Bedroom 1","Bedroom 2","Master Bedroom","Small Bedroom","Kids Bedroom","Pooja Room","Balcony","Utility / Wash Area","Staircase","Main Entrance","Others","Customized"];
const TL={d:null,list:null,cur:'',sub:0};
const TLF={room:'Living / Hall',cname:'',mode:'floor',spec:'',fspec:'',wspec:'',length:'',breadth:'',height:'',coverage:'4',doorw:0,doorh:0,doorn:1,windoww:0,windowh:0,windown:0,ventw:0,venth:0,ventn:0,cuton:'no',plen:'2',cpv:1,cmr:0,clm:'rft',clr:0,fmr:0,flr:0,wmr:0,wlr:0,cfm:'',cfl:'',cwm:'',cwl:'',ccm:'',ccl:''};
const tlM=n=>'₹'+(Number(n)||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const tlQ=n=>(Math.round((Number(n)||0)*100)/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
function tlNew(){return{project:'',client:'',contractor:'',site:'',date:today(),adv:0,ded:0,wast:0,cmp:0,entries:[Object.assign({},TLF)]}}
/* pure calculation of one room entry (values as in the form) -> display rows */
function tlRows(o){
  const n=k=>Number(o[k])||0,cl=(k,ours)=>(o[k]===''||o[k]==null)?ours:(Number(o[k])||0);
  const floorOn=o.mode==='floor'||o.mode==='both',wallOn=o.mode==='wall'||o.mode==='both';
  const L=n('length'),B=n('breadth'),H=n('height'),name=(o.room==='Customized'||o.room==='Others')?(o.cname||'Custom Room'):o.room,fsp=String(o.fspec||o.spec||'').trim(),wsp=String(o.wspec||o.spec||'').trim();
  const fq=floorOn?L*B:0,per=2*(L+B);let wq=0;const cv=Number(o.coverage)||4;
  if(wallOn){const run=cv===4?2*(L+B):cv===3?L+2*B:Math.max(L,B);const op=n('doorw')*n('doorh')*n('doorn')+n('windoww')*n('windowh')*n('windown')+n('ventw')*n('venth')*n('ventn');wq=Math.max(0,run*H-op)}
  let rft=0,pcs=0;
  if(floorOn&&o.cuton==='yes'){rft=per;const pc=o.plen==='custom'?Math.max(.01,n('cpv')):Number(o.plen)||2;pcs=Math.ceil(rft/pc-1e-9)}
  const rows=[];
  if(floorOn)rows.push({k:'f',room:name,spec:fsp,comp:'Floor tiles',qty:fq,unit:'sq.ft',mat:fq*n('fmr'),lab:fq*n('flr'),lrate:n('flr'),cmat:fq*cl('cfm',n('fmr')),clab:fq*cl('cfl',n('flr'))});
  if(wallOn)rows.push({k:'w',room:name,spec:wsp,comp:(cv===4?'Four':cv===3?'Three':'Two')+'-side wall tiles',qty:wq,unit:'sq.ft',mat:wq*n('wmr'),lab:wq*n('wlr'),lrate:n('wlr'),cmat:wq*cl('cwm',n('wmr')),clab:wq*cl('cwl',n('wlr'))});
  if(rft>0){const byR=o.clm==='rft',lr=n('clr'),clr=cl('ccl',lr);rows.push({k:'c',room:name,spec:fsp,comp:'Edge cutting ('+pcs+' pcs)',qty:rft,pcs,unit:'r.ft',mat:pcs*n('cmr'),lab:byR?rft*lr:pcs*lr,lrate:lr,lunit:byR?'r.ft':'pc',cmat:pcs*cl('ccm',n('cmr')),clab:byR?rft*clr:pcs*clr})}
  rows.forEach(r=>{r.tot=r.mat+r.lab;r.ctot=r.cmat+r.clab});
  return{name,fq,wq,rft,pcs,rows,total:rows.reduce((a,r)=>a+r.tot,0)};
}
function tlAll(d){
  const res=d.entries.map(tlRows),rows=[].concat(...res.map(r=>r.rows)),S0=k=>rows.reduce((a,r)=>a+r[k],0);
  const fm=rows.filter(r=>r.k==='f').reduce((a,r)=>a+r.mat,0),wm=rows.filter(r=>r.k==='w').reduce((a,r)=>a+r.mat,0),cm=rows.filter(r=>r.k==='c').reduce((a,r)=>a+r.mat,0);
  const lab=S0('lab'),grand=fm+wm+cm+lab,cli=S0('ctot'),adv=Number(d.adv)||0,ded=Number(d.ded)||0,w=Number(d.wast)||0;
  const g={};rows.forEach(r=>{const key=(r.spec||'(tile size not entered)')+'|'+r.k;const x=g[key]=g[key]||{spec:r.spec||'(tile size not entered)',k:r.k,qty:0,pcs:0,mat:0};x.qty+=r.qty;x.pcs+=r.pcs||0;x.mat+=r.mat});
  const buy=Object.values(g).map(x=>{const pq=x.k==='c'?Math.ceil(x.pcs*(1+w/100)-1e-9):Math.round(x.qty*(1+w/100)*100)/100;return{spec:x.spec,comp:x.k==='f'?'Floor tiles':x.k==='w'?'Wall tiles':'Cutting pieces',unit:x.k==='c'?'pcs':'sq.ft',net:x.k==='c'?x.pcs:x.qty,buy:pq,val:x.mat*(1+w/100)}});
  return{res,rows,fm,wm,cm,lab,grand,cli,diff:cli-grand,pct:grand>0?(cli-grand)/grand*100:0,adv,ded,bal:grand-adv-ded,labBal:lab-adv-ded,buy,buyVal:buy.reduce((a,x)=>a+x.val,0),w};
}
function tlEntryHtml(){
  const N=(l,k,ph)=>'<div><label>'+l+'</label><input class="tl_'+k+'" type="number" min="0" step=".01" inputmode="decimal"'+(ph?' placeholder="'+ph+'"':'')+'></div>';
  const SEL=(l,k,o,c)=>'<div'+(c?' class="'+c+'"':'')+'><label>'+l+'</label><select class="tl_'+k+'">'+o.map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join('')+'</select></div>';
  const W=(l,k,ph)=>'<div class="tlw">'+N(l,k,ph).slice(5);
  return'<div class="tlh"><b class="tln"></b><button class="d" data-tl="rm" style="flex:0;padding:5px 12px">Remove</button></div>'+
  '<div class="tlg"><div><label>Room / Location</label><select class="tl_room">'+TLROOMS.map(x=>'<option>'+E(x)+'</option>').join('')+'</select></div>'+
  '<div class="tlcr"><label>Custom room name</label><input class="tl_cname" placeholder="Enter room name"></div>'+
  SEL('Calculation type','mode',[['floor','Floor only'],['wall','Wall only'],['both','Wall + Floor']])+
  '<div class="tlf"><label>Floor tile size / brand / model</label><input class="tl_fspec" placeholder="e.g. 2×2 ft / 600×1200 mm"></div><div class="tlw"><label>Wall tile size / brand / model</label><input class="tl_wspec" placeholder="e.g. 1×2 ft / 300×600 mm"></div></div>'+
  '<div class="tls">ROOM DIMENSIONS (FEET)</div><div class="tlg">'+N('Room length','length','e.g. 14')+N('Room breadth','breadth','e.g. 10')+
  W('Wall tile height','height','e.g. 7')+SEL('Wall coverage','coverage',[['4','All four sides'],['3','Three sides'],['2','Two sides']],'tlw')+'</div>'+
  '<div class="tlw"><div class="tls">WALL OPENING DEDUCTIONS</div><div class="tlg3">'+N('Door width (ft)','doorw')+N('Door height (ft)','doorh')+N('Door nos.','doorn')+N('Window width (ft)','windoww')+N('Window height (ft)','windowh')+N('Window nos.','windown')+N('Vent. width (ft)','ventw')+N('Vent. height (ft)','venth')+N('Vent. nos.','ventn')+'</div></div>'+
  '<div class="tlf"><div class="tls">FLOOR EDGE / SIDE CUTTING (AUTO FROM ROOM PERIMETER)</div><div class="tlg">'+
  SEL('Cutting required?','cuton',[['no','No'],['yes','Yes']])+SEL('Cutting piece length','plen',[['2','2 feet piece'],['1','1 feet piece'],['custom','Custom length']])+
  '<div class="tlcp"><label>Custom piece length (ft)</label><input class="tl_cpv" type="number" min=".01" step=".01"></div>'+
  N('Cutting material rate (₹ / piece)','cmr')+SEL('Cutting labour billing','clm',[['rft','Per r.ft'],['piece','Per piece']])+N('Cutting labour rate (₹ / unit)','clr')+'</div></div>'+
  '<div class="tls">OUR RATES – MATERIAL &amp; LABOUR (cost)</div>'+
  '<div class="tlg tlf">'+N('Floor tile material (₹/sq.ft)','fmr')+N('Floor fixing labour (₹/sq.ft)','flr')+'</div>'+
  '<div class="tlg tlw">'+N('Wall tile material (₹/sq.ft)','wmr')+N('Wall fixing labour (₹/sq.ft)','wlr')+'</div>'+
  '<div class="tlcl"><div class="tls" style="color:var(--or)">CLIENT FIXED RATES – leave blank = same as ours</div>'+
  '<div class="tlg tlf">'+N('Client: floor material (₹/sq.ft)','cfm')+N('Client: floor labour (₹/sq.ft)','cfl')+'</div>'+
  '<div class="tlg tlw">'+N('Client: wall material (₹/sq.ft)','cwm')+N('Client: wall labour (₹/sq.ft)','cwl')+'</div>'+
  '<div class="tlg tlf">'+N('Client: cutting material (₹/piece)','ccm')+N('Client: cutting labour (₹/unit)','ccl')+'</div></div>'+
  '<div class="tlc"><div><small>Floor quantity</small><b class="o_f"></b></div><div><small>Net wall quantity</small><b class="o_w"></b></div><div><small>Cutting perimeter / pieces</small><b class="o_c"></b></div><div><small>Room total (our rates)</small><b class="o_t"></b></div><div class="tlcl"><small>Room total (client rates)</small><b class="o_ct"></b></div><div class="tlcl"><small>Difference (client − ours)</small><b class="o_df"></b></div></div>';
}
function tlGet(e){const o={};Object.keys(TLF).forEach(k=>{const x=e.querySelector('.tl_'+k);o[k]=x?x.value:TLF[k]});return o}
function tlSet(e,o){Object.keys(TLF).forEach(k=>{const x=e.querySelector('.tl_'+k);if(x)x.value=o&&o[k]!==undefined?o[k]:TLF[k]})}
function tlAddEntry(o){const w=document.getElementById('tl_entries');if(!w)return;const e=document.createElement('div');e.className='tle';e.innerHTML=tlEntryHtml();w.appendChild(e);tlSet(e,o||TLF);return e}
function tlRead(){
  const r=document.getElementById('tlr');if(!r)return TL.d;const g=s=>(r.querySelector(s)||{}).value;
  const d=TL.d;d.project=g('#tl_project')||'';d.client=g('#tl_client')||'';d.contractor=g('#tl_contractor')||'';d.site=g('#tl_site')||'';d.date=g('#tl_date')||today();d.cmp=g('#tl_cmp')==='1'?1:0;d.adv=Number(g('#tl_adv'))||0;d.ded=Number(g('#tl_ded'))||0;d.wast=Number(g('#tl_wast'))||0;
  d.entries=[...r.querySelectorAll('.tle')].map(tlGet);return d;
}
function tlCalc(){
  const r=document.getElementById('tlr');if(!r)return;const d=tlRead(),cmp=!!d.cmp;
  [...r.querySelectorAll('.tle')].forEach((e,i)=>{
    const o=d.entries[i],fl=o.mode==='floor'||o.mode==='both',wl=o.mode==='wall'||o.mode==='both',R1=tlRows(o),sh=(s,on)=>e.querySelectorAll(s).forEach(x=>x.style.display=on?'':'none');
    sh('.tlw',wl);sh('.tlf',fl);sh('.tlcl',cmp);sh('.tlcr',o.room==='Customized'||o.room==='Others');sh('.tlcp',fl&&o.cuton==='yes'&&o.plen==='custom');
    // cutting inputs only when cutting is on
    e.querySelectorAll('.tl_plen,.tl_cmr,.tl_clm,.tl_clr').forEach(x=>{const p=x.parentElement;if(p)p.style.display=(fl&&o.cuton==='yes')?'':'none'});
    // client cutting rates only with cutting
    ['ccm','ccl'].forEach(k=>{const p=e.querySelector('.tl_'+k).parentElement;if(p)p.style.display=(cmp&&fl&&o.cuton==='yes')?'':'none'});
    e.querySelector('.tln').textContent='Room entry '+(i+1)+' – '+R1.name;
    const t=R1.rows.reduce((a,x)=>a+x.tot,0),ct=R1.rows.reduce((a,x)=>a+x.ctot,0);
    e.querySelector('.o_f').textContent=tlQ(R1.fq)+' sq.ft';e.querySelector('.o_w').textContent=tlQ(R1.wq)+' sq.ft';e.querySelector('.o_c').textContent=tlQ(R1.rft)+' r.ft / '+R1.pcs+' pcs';
    e.querySelector('.o_t').textContent=tlM(t);e.querySelector('.o_ct').textContent=tlM(ct);const df=ct-t;const x=e.querySelector('.o_df');x.textContent=(df>0?'+ ':df<0?'− ':'')+tlM(Math.abs(df));x.style.color=df>0?'var(--gr)':df<0?'var(--rd)':'';
  });
  tlOut(tlAll(d),d);
}
function tlOut(A,d){
  const cmp=!!d.cmp,el=document.getElementById('tl_out');if(!el)return;
  const rr=(a,b,c)=>'<div class="rr"><span>'+a+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+b+'</b></div>';
  const th=(cmp?'<th class="r">Client</th><th class="r">Diff.</th>':'');
  const sgn=v=>(v>0?'+ ':v<0?'− ':'')+tlM(Math.abs(v));
  let h=rr('Floor material',tlM(A.fm))+rr('Wall material',tlM(A.wm))+rr('Cutting material',tlM(A.cm))+rr('All labour',tlM(A.lab))+'<div class="rr" style="font-size:1.05em"><span><b>Grand total (our rates)</b></span><b>'+tlM(A.grand)+'</b></div>'+
    rr('Advance / paid',tlM(A.adv))+rr('Other deduction',tlM(A.ded))+rr('Balance payable',tlM(A.bal),'var(--ac)');
  if(cmp)h+='<div class="card" style="margin:10px 0 0;border:2px solid var(--or)"><b>⚖ Client rate difference</b>'+rr('Our cost (material + labour)',tlM(A.grand))+rr('Client price (fixed rates)',tlM(A.cli))+rr(A.diff>=0?'Excess / margin (client − ours)':'Short (client − ours)',sgn(A.diff)+(A.grand>0?' · '+tlQ(A.pct)+'%':''),A.diff>=0?'var(--gr)':'var(--rd)')+'<div class="mu">Blank client rate = same as our rate, so it adds no difference.</div></div>';
  h+='<div class="sc" style="margin-top:10px"><table><tr><th>Room</th><th>Component</th><th class="r">Qty</th><th>Unit</th><th class="r">Material</th><th class="r">Labour</th><th class="r">Total</th>'+th+'</tr>'+
   (A.rows.length?A.rows.map(r=>'<tr><td>'+E(r.room)+'</td><td>'+E(r.comp)+'</td><td class="r">'+tlQ(r.qty)+'</td><td>'+r.unit+'</td><td class="r">'+tlM(r.mat)+'</td><td class="r">'+tlM(r.lab)+'</td><td class="r">'+tlM(r.tot)+'</td>'+(cmp?'<td class="r">'+tlM(r.ctot)+'</td><td class="r" style="color:'+(r.ctot-r.tot>0?'var(--gr)':r.ctot-r.tot<0?'var(--rd)':'inherit')+'">'+sgn(r.ctot-r.tot)+'</td>':'')+'</tr>').join(''):'<tr><td colspan="'+(cmp?9:7)+'">Add a room entry to begin.</td></tr>')+'</table></div>';
  h+='<div class="card" style="margin:12px 0 0"><b>👷 Labour bill – '+E(d.contractor||'tile layer')+'</b>'+rr('Total labour',tlM(A.lab))+rr('Less advance / paid',tlM(A.adv))+rr('Less other deduction',tlM(A.ded))+rr('Labour payable',tlM(A.labBal),'var(--ac)')+'<div class="mu">Labour only. (“Balance payable” above is on the full material + labour total.)</div></div>';
  h+='<div class="card" style="margin:12px 0 0"><b>🛒 Material to purchase</b>'+(A.buy.length?'<div class="sc"><table><tr><th>Tile</th><th>Item</th><th class="r">Net qty</th><th class="r">Buy qty</th><th class="r">Value</th></tr>'+A.buy.map(x=>'<tr><td>'+E(x.spec)+'</td><td>'+x.comp+'</td><td class="r">'+tlQ(x.net)+' '+x.unit+'</td><td class="r">'+tlQ(x.buy)+' '+x.unit+'</td><td class="r">'+tlM(x.val)+'</td></tr>').join('')+'<tr><td colspan="4"><b>Total material value</b></td><td class="r"><b>'+tlM(A.buyVal)+'</b></td></tr></table></div>':'<div class="mu">Nothing yet.</div>')+'<div class="mu">Buy qty includes the wastage % above ('+tlQ(A.w)+'%). Value = material rate × buy qty.</div></div>';
  el.innerHTML=h;
}
function tlText(d,A){
  const L=['*NACHIYAR CONSTRUCTION – Tiles estimate*',(d.project?'Project: '+d.project:''),(d.client?'Client: '+d.client:''),'Date: '+dmy(d.date),''].filter(x=>x!==''||0);
  A.rows.forEach(r=>L.push(r.room+' – '+r.comp+': '+tlQ(r.qty)+' '+r.unit+' = Rs '+tlQ(r.tot)));
  L.push('','Material: Rs '+tlQ(A.fm+A.wm+A.cm),'Labour: Rs '+tlQ(A.lab),'*Total: Rs '+tlQ(A.grand)+'*');
  if(d.cmp)L.push('Client price: Rs '+tlQ(A.cli),(A.diff>=0?'Excess: Rs ':'Short: Rs ')+tlQ(Math.abs(A.diff)));
  return L.join('\n');
}
async function tlPdf(kind){
  const d=tlRead(),A=tlAll(d),P=Pdf(),W=P.W,T=(s,x,y,z,b,a,m)=>P.T(s,x,y,z,b,a,m),ttl=kind==='lab'?'LABOUR BILL – TILE WORK':kind==='mat'?'MATERIAL PURCHASE LIST – TILES':'TILES WORK ESTIMATE';
  note('Making PDF…');
  T('NACHIYAR CONSTRUCTION',W/2,P.y,46,1,'center');P.y+=44;T(ttl,W/2,P.y,28,1,'center');P.y+=26;P.L();P.y+=42;
  [['Project: '+(d.project||'-'),'Date: '+dmy(d.date)],['Client: '+(d.client||'-'),kind==='lab'?'Tile layer: '+(d.contractor||'-'):'Site: '+(d.site?sD(d.site):'-')]].forEach(r=>{T(r[0],60,P.y,26,0,'left',620);T(r[1],700,P.y,26,0,'left',480);P.y+=40});
  P.L();P.y+=36;
  const nx=()=>{if(P.y>P.H-260){P.np()}};
  if(kind==='mat'){
    T('Tile',60,P.y,22,1);T('Item',500,P.y,22,1);T('Net qty',800,P.y,22,1,'right');T('Buy qty',990,P.y,22,1,'right');T('Value',1180,P.y,22,1,'right');P.y+=12;P.L();P.y+=32;
    A.buy.forEach(x=>{nx();T(x.spec,60,P.y,22,0,'left',420);T(x.comp,500,P.y,22,0,'left',230);T(tlQ(x.net)+' '+x.unit,800,P.y,22,0,'right');T(tlQ(x.buy)+' '+x.unit,990,P.y,22,0,'right');T('Rs '+tlQ(x.val),1180,P.y,22,0,'right');P.y+=38});
    P.L();P.y+=38;T('Wastage allowed: '+tlQ(A.w)+'%',60,P.y,24,0);T('TOTAL MATERIAL VALUE   Rs '+tlQ(A.buyVal),1180,P.y,28,1,'right');P.y+=60;
  }else{
    const lab=kind==='lab';
    T('Room / work',60,P.y,22,1);T('Qty',lab?640:620,P.y,22,1,'right');T('Unit',660,P.y,22,1);
    if(lab){T('Rate',900,P.y,22,1,'right');T('Labour',1180,P.y,22,1,'right')}else{T('Material',860,P.y,22,1,'right');T('Labour',1020,P.y,22,1,'right');T('Total',1180,P.y,22,1,'right')}
    P.y+=12;P.L();P.y+=32;
    A.rows.forEach(r=>{nx();T(r.room+' – '+r.comp,60,P.y,22,0,'left',lab?500:480);T(tlQ(r.qty),lab?640:620,P.y,22,0,'right');T(r.unit,660,P.y,22,0);
      if(lab){T(tlQ(r.lrate)+'/'+(r.lunit||r.unit),900,P.y,22,0,'right');T(tlQ(r.lab),1180,P.y,22,0,'right')}else{T(tlQ(r.mat),860,P.y,22,0,'right');T(tlQ(r.lab),1020,P.y,22,0,'right');T(tlQ(r.tot),1180,P.y,22,0,'right')}P.y+=38});
    P.L();P.y+=40;
    const tot=lab?[['Total labour',A.lab],['Less advance / paid',-A.adv],['Less other deduction',-A.ded],['LABOUR PAYABLE',A.labBal,1]]:[['Floor material',A.fm],['Wall material',A.wm],['Cutting material',A.cm],['All labour',A.lab],['GRAND TOTAL',A.grand,1],['Less advance / paid',-A.adv],['Less other deduction',-A.ded],['BALANCE PAYABLE',A.bal,1]];
    tot.forEach(r=>{nx();T(r[0],640,P.y,r[2]?30:25,r[2]);T((r[1]<0?'- ':'')+'Rs '+tlQ(Math.abs(r[1])),1180,P.y,r[2]?30:25,r[2],'right');P.y+=46});
    if(!lab&&d.cmp){P.y+=14;nx();T('Client rate comparison',60,P.y,28,1);P.y+=40;T('Room / work',60,P.y,22,1);T('Our cost',760,P.y,22,1,'right');T('Client',970,P.y,22,1,'right');T('Difference',1180,P.y,22,1,'right');P.y+=12;P.L();P.y+=32;
      A.rows.forEach(r=>{nx();T(r.room+' – '+r.comp,60,P.y,22,0,'left',560);T(tlQ(r.tot),760,P.y,22,0,'right');T(tlQ(r.ctot),970,P.y,22,0,'right');T((r.ctot-r.tot<0?'- ':r.ctot-r.tot>0?'+ ':'')+tlQ(Math.abs(r.ctot-r.tot)),1180,P.y,22,0,'right');P.y+=38});
      P.L();P.y+=40;[['Our cost',A.grand],['Client price',A.cli],[A.diff>=0?'EXCESS / MARGIN':'SHORT',Math.abs(A.diff),1]].forEach(r=>{T(r[0],640,P.y,r[2]?30:25,r[2]);T('Rs '+tlQ(r[1]),1180,P.y,r[2]?30:25,r[2],'right');P.y+=46})}
  }
  if(P.y>P.H-200)P.np();const sy=Math.max(P.y+110,P.H-150);
  (kind==='lab'?['Tile layer','Site Engineer','Accounts / Owner']:['Prepared by','Checked by','Approved by']).forEach((r,i)=>{P.x.fillRect(60+i*400,sy,340,2);T(r,60+i*400+170,sy+32,22,0,'center',340)});
  await pdfShow(P,'Tiles_'+kind+'_'+(d.project||d.client||'estimate').replace(/[^A-Za-z0-9]+/g,'_')+'_'+d.date+'.pdf',ttl,(d.project||d.client||''),tlText(d,A));
}
async function tlSave(){
  const d=tlRead();if(!d.project&&!d.client)return note('Enter the project or client name first',1);
  const A=tlAll(d);let no=TL.cur;
  if(!no){let mx=0;(TL.list||[]).forEach(x=>{const m=/(\d+)$/.exec(x.no||'');if(m)mx=Math.max(mx,+m[1])});no='TL-'+String(mx+1).padStart(4,'0')}
  const doc={id:no,no,project:d.project,client:d.client,contractor:d.contractor,site:d.site,date:d.date,adv:d.adv,ded:d.ded,wast:d.wast,cmp:d.cmp,entries:d.entries,grand:Math.round(A.grand*100)/100,cli:Math.round(A.cli*100)/100,lab:Math.round(A.lab*100)/100,byName:S.me.name,ts:Date.now()};
  try{await S.db.collection('tilest').doc(no).set(doc);TL.cur=no;note('Saved as '+no)}catch(e){note('Could not save: '+(e.code||e.message),1)}
}
function tlDrawList(){
  const el=document.getElementById('tl_list');if(!el)return;const L=(TL.list||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
  el.innerHTML=L.length?L.map(x=>'<div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--ln)"><span><b>'+E(x.no)+' · '+E(x.project||x.client||'')+'</b><br><span class="mu">'+E(dmy(x.date))+(x.client&&x.project?' · '+E(x.client):'')+' · '+tlM(x.grand)+(x.cmp?' · client '+tlM(x.cli):'')+'</span></span><span class="row" style="flex:0;gap:6px"><button class="p" data-tl="open" data-id="'+E(x.id)+'" style="padding:5px 10px">Open</button><button class="d" data-tl="del" data-id="'+E(x.id)+'" style="padding:5px 10px">✕</button></span></div>').join(''):'<div class="mu">No saved estimates yet.</div>';
}
function vTiles(){
  if(!TL.d)TL.d=tlNew();const d=TL.d,sites=(typeof siteNames==='function'?siteNames():[]);
  $('#view').innerHTML='<style>.tlg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.tlg3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.tle{border:1px solid var(--ln);border-radius:10px;padding:10px;margin:10px 0}.tlh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.tls{font-size:11px;font-weight:700;opacity:.75;margin:10px 0 6px}.tlc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px;padding:8px;border-radius:8px;background:rgba(80,160,100,.12)}.tlc small{display:block;font-size:10px;opacity:.7}</style><div id="tlr">'+
  '<div class="card"><b>🔲 Tiles Estimator</b><div class="mu">Room-wise floor / wall / cutting – material and labour separate. Turn on “Client rate comparison” to see excess or short against the rate fixed with the client.</div>'+
  '<div class="tlg" style="margin-top:8px"><div><label>Project / site</label><input id="tl_project" value="'+E(d.project)+'" placeholder="Project name"></div><div><label>Client name</label><input id="tl_client" value="'+E(d.client)+'" placeholder="Client name"></div><div><label>Tile layer / contractor</label><input id="tl_contractor" value="'+E(d.contractor)+'" placeholder="Name"></div><div><label>Date</label><input id="tl_date" type="date" value="'+E(d.date)+'"></div>'+
  '<div><label>Site (optional)</label><select id="tl_site"><option value="">—</option>'+sites.map(n=>'<option value="'+E(n)+'"'+(n===d.site?' selected':'')+'>'+E(n)+'</option>').join('')+'</select></div><div><label>Client rate comparison</label><select id="tl_cmp"><option value="0"'+(d.cmp?'':' selected')+'>Off</option><option value="1"'+(d.cmp?' selected':'')+'>On – client fixed rates</option></select></div></div></div>'+
  '<div class="card"><div class="row sp"><b>Room-wise work entries</b><button class="p" data-tl="add" style="flex:0;white-space:nowrap">＋ Add room</button></div><div id="tl_entries"></div><button class="p" data-tl="add" style="width:100%">＋ Add room</button></div>'+
  '<div class="card"><b>Estimate summary</b><div class="tlg" style="margin:8px 0"><div><label>Advance / previous payment (₹)</label><input id="tl_adv" type="number" min="0" inputmode="decimal" value="'+(d.adv||0)+'"></div><div><label>Other deduction (₹)</label><input id="tl_ded" type="number" min="0" inputmode="decimal" value="'+(d.ded||0)+'"></div><div><label>Wastage for purchase (%)</label><input id="tl_wast" type="number" min="0" step=".1" inputmode="decimal" value="'+(d.wast||0)+'"></div></div><div id="tl_out"></div>'+
  '<div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="p" data-tl="save">💾 Save estimate</button><button data-tl="pdf" data-k="est">📄 Estimate PDF</button><button data-tl="pdf" data-k="lab">👷 Labour bill PDF</button><button data-tl="pdf" data-k="mat">🛒 Purchase list PDF</button><button class="d" data-tl="new">New estimate</button></div></div>'+
  '<div class="card"><b>💾 Saved estimates</b><div id="tl_list"></div></div></div>';
  d.entries.forEach(o=>tlAddEntry(o));
  const r=document.getElementById('tlr');
  r.addEventListener('input',tlCalc);r.addEventListener('change',tlCalc);
  r.addEventListener('click',async ev=>{
    const b=ev.target.closest('[data-tl]');if(!b)return;const a=b.dataset.tl;
    if(a==='add'){tlRead();const e=tlAddEntry(TLF);tlCalc();if(e)e.scrollIntoView({behavior:'smooth',block:'start'})}
    else if(a==='rm'){const w=document.querySelectorAll('.tle');if(w.length<2)return note('Keep at least one room entry',1);b.closest('.tle').remove();tlCalc()}
    else if(a==='save')tlSave();
    else if(a==='pdf')tlPdf(b.dataset.k);
    else if(a==='new'){if(!(await cf('Clear this estimate and start a new one?')))return;TL.d=tlNew();TL.cur='';vTiles()}
    else if(a==='open'){const x=(TL.list||[]).find(q=>q.id===b.dataset.id);if(!x)return;TL.d={project:x.project||'',client:x.client||'',contractor:x.contractor||'',site:x.site||'',date:x.date||today(),adv:x.adv||0,ded:x.ded||0,wast:x.wast||0,cmp:x.cmp?1:0,entries:(x.entries&&x.entries.length?x.entries:[TLF]).map(o=>Object.assign({},TLF,o))};TL.cur=x.id;vTiles();window.scrollTo({top:0})}
    else if(a==='del'){if(!(await cf('Delete saved estimate '+b.dataset.id+'?')))return;try{await S.db.collection('tilest').doc(b.dataset.id).delete();if(TL.cur===b.dataset.id)TL.cur='';note('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}}
  });
  tlCalc();tlDrawList();
  if(!TL.sub){TL.sub=1;try{S.db.collection('tilest').onSnapshot(sn=>{TL.list=sn.docs.map(q=>q.data());if(S.tab==='tiles')tlDrawList()},e=>{})}catch(e){TL.sub=0}}
}

