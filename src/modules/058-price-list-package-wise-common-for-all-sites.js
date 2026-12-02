/* ===== Price List (package-wise, common for all sites) ===== */
const PLG0=[['Civil Work',['Civil & Structure','Waterproofing & Chemicals']],['Doors & Windows',['Doors','Windows & Ventilators','Door & Window Hardware']],['Flooring & Tiles',['Flooring & Tiles']],['Painting',['Paint & Putty']],['Plumbing',['Plumbing – Pipes','Plumbing – Sanitary & CP']],['Electrical',['Electrical – Wires & Materials','Lighting & Fans']],['MS & Metal Work',['MS Grill, Gate & Handrail']],['Interior Work',['Plywood, MDF & Laminates','Cupboard & Kitchen Hardware','Interior & Cupboard']],['Elevation & Extras',['Elevation & Extras']]];
const plG=()=>PLV.G||PLG0;
const plGI=()=>{if(!PLV.G)PLV.G=PLG0.map(g=>[g[0],g[1].slice()]);return PLV.G};
const plCats=()=>plG().flatMap(g=>g[1]);
const plGrpOf=c=>(plG().find(g=>g[1].includes(c))||['Other'])[0];
async function plSaveG(){await S.db.collection('plm').doc('cfg').set({id:'cfg',groups:plG().map(g=>({n:g[0],c:g[1]})),ts:Date.now()})}
/* [category, item, unit, PK item name to prefill from] */
const PLS=[
['Civil & Structure','Cement','bag (50 kg)','Cement'],['Civil & Structure','TMT steel 8 mm','kg','Steel'],['Civil & Structure','TMT steel 10 mm','kg','Steel'],['Civil & Structure','TMT steel 12 mm','kg','Steel'],['Civil & Structure','TMT steel 16 mm','kg','Steel'],['Civil & Structure','TMT steel 20 mm','kg','Steel'],['Civil & Structure','Binding wire','kg'],['Civil & Structure','M-Sand (hard)','ton','Sand'],['Civil & Structure','P-Sand (plastering)','ton'],['Civil & Structure','Aggregate 20 mm','ton','Aggregate'],['Civil & Structure','Aggregate 40 mm','ton','Aggregate'],['Civil & Structure','Fly ash brick','pcs','Bricks'],['Civil & Structure','Chamber brick','pcs'],['Civil & Structure','Wirecut brick','pcs'],['Civil & Structure','Ready mix concrete M20','cu.m'],['Civil & Structure','Shuttering / centering material','sq.ft'],
['Waterproofing & Chemicals','Bitumen coat (basement)','litre','Water Proofing'],['Waterproofing & Chemicals','Terrace waterproofing chemical','litre'],['Waterproofing & Chemicals','Toilet waterproofing chemical','litre'],['Waterproofing & Chemicals','Anti-termite / pest control','sq.ft','Pest Control'],['Waterproofing & Chemicals','Tile adhesive','bag'],['Waterproofing & Chemicals','Tile grout / epoxy','kg'],['Waterproofing & Chemicals','Bonding agent','litre'],
['Paint & Putty','Wall putty','kg','Putty'],['Paint & Putty','Primer','litre','Primer'],['Paint & Putty','Interior emulsion','litre','Interior Emulsion'],['Paint & Putty','Exterior emulsion','litre','Exterior Emulsion'],['Paint & Putty','Enamel paint (grill / wood)','litre','Grill & Wood work'],['Paint & Putty','Wood polish / PU','litre','Main Door Finish'],['Paint & Putty','Wall texture','sq.ft'],['Paint & Putty','Roof / terrace paint','litre'],
['Doors','Main door','no.','Main door'],['Doors','Main door frame','no.'],['Doors','Bedroom door','no.','Bed room doors'],['Doors','Bedroom door frame','no.'],['Doors','Toilet door','no.','Toilet doors'],['Doors','Toilet door frame','no.'],['Doors','Pooja / kitchen door','no.'],['Doors','Door hardware set (hinges, bolt, stopper)','set'],['Doors','Main door lock','set'],['Doors','Bedroom door lock','set'],['Doors','Toilet latch','set'],
['Windows & Ventilators','UPVC sliding window','sq.ft','Windows'],['Windows & Ventilators','UPVC open-type window','sq.ft'],['Windows & Ventilators','UPVC ventilator','sq.ft','Toilet Ventilator'],['Windows & Ventilators','Wooden window 4 x 3','no.'],['Windows & Ventilators','Wooden window 4 x 4','no.'],['Windows & Ventilators','Wooden window 4 x 5','no.'],['Windows & Ventilators','Wooden window 5 x 4','no.'],['Windows & Ventilators','Wooden window 6 x 5','no.'],['Windows & Ventilators','Wooden ventilator 2 x 2','no.'],['Windows & Ventilators','Kitchen ventilator','no.','Kitchen Ventilator'],['Windows & Ventilators','Window MS grill','kg'],['Windows & Ventilators','Window MS grill','sq.ft'],['Windows & Ventilators','Mosquito net','sq.ft'],
['MS Grill, Gate & Handrail','MS grill work','kg'],['MS Grill, Gate & Handrail','MS grill work','sq.ft'],['MS Grill, Gate & Handrail','Main gate (MS angle / pipe)','sq.ft','Portico Gate'],['MS Grill, Gate & Handrail','Main gate – laser design','sq.ft'],['MS Grill, Gate & Handrail','Wicket gate','no.'],['MS Grill, Gate & Handrail','Staircase MS handrail','r.ft'],['MS Grill, Gate & Handrail','Staircase SS handrail','r.ft'],['MS Grill, Gate & Handrail','Glass + SS handrail','r.ft'],['MS Grill, Gate & Handrail','Terrace T-angle','no.'],['MS Grill, Gate & Handrail','Compound wall grill','sq.ft'],
['Flooring & Tiles','Floor tile (hall / rooms)','sq.ft','Flooring Material'],['Flooring & Tiles','Kitchen wall tile','sq.ft','Kitchen wall'],['Flooring & Tiles','Toilet wall tile','sq.ft','Tiles for Toilet wall'],['Flooring & Tiles','Toilet floor tile (anti-skid)','sq.ft','Tiles for Toilet floor'],['Flooring & Tiles','Portico / parking tile','sq.ft','Parking Floor'],['Flooring & Tiles','Step tile (tread & riser)','set','Stair case tread & riser'],['Flooring & Tiles','Terrace tile','pcs','Terrace flooring'],['Flooring & Tiles','Skirting tile','r.ft'],['Flooring & Tiles','Granite – kitchen top','sq.ft','Granite for kitchen table top'],['Flooring & Tiles','Highlighter / elevation tile','sq.ft'],
['Plumbing – Pipes','CPVC pipe 1 inch','length','Internal plumbing line'],['Plumbing – Pipes','CPVC pipe 1.25 inch','length'],['Plumbing – Pipes','CPVC pipe 1.5 inch','length'],['Plumbing – Pipes','CPVC pipe 2 inch','length'],['Plumbing – Pipes','UPVC / PVC pipe 1 inch','length','External plumbing line'],['Plumbing – Pipes','UPVC / PVC pipe 1.25 inch','length'],['Plumbing – Pipes','UPVC / PVC pipe 1.5 inch','length'],['Plumbing – Pipes','UPVC / PVC pipe 2 inch','length'],['Plumbing – Pipes','SWR drainage pipe 2.5 inch','length','Sanitary Delivery Line'],['Plumbing – Pipes','SWR drainage pipe 3 inch','length'],['Plumbing – Pipes','SWR drainage pipe 4 inch','length'],['Plumbing – Pipes','Pipe fittings (elbow / tee / socket)','pcs'],['Plumbing – Pipes','Over head tank 1000 L','no.','Over Head Tank'],['Plumbing – Pipes','Manhole / inspection chamber cover','no.'],
['Plumbing – Sanitary & CP','EWC (western closet)','pcs','EWC (European water closet)'],['Plumbing – Sanitary & CP','Indian closet','pcs','Indian Toilet'],['Plumbing – Sanitary & CP','Wash basin','pcs','Wash basin'],['Plumbing – Sanitary & CP','Pillar cock','pcs'],['Plumbing – Sanitary & CP','Bib cock – long body','pcs'],['Plumbing – Sanitary & CP','Bib cock – short body','pcs'],['Plumbing – Sanitary & CP','Angle valve','pcs'],['Plumbing – Sanitary & CP','Kitchen tap (sink cock)','pcs'],['Plumbing – Sanitary & CP','Health faucet','pcs'],['Plumbing – Sanitary & CP','Shower set','pcs','Shower'],['Plumbing – Sanitary & CP','Hand shower','pcs'],['Plumbing – Sanitary & CP','Kitchen sink (SS)','pcs','SS sink in kitchen'],['Plumbing – Sanitary & CP','Floor drain / jali','pcs'],['Plumbing – Sanitary & CP','Toilet accessories set','set','Accessories'],['Plumbing – Sanitary & CP','Mirror','pcs'],
['Electrical – Wires & Materials','Wire 1.0 sq.mm','coil (90 m)','Wire'],['Electrical – Wires & Materials','Wire 1.5 sq.mm','coil (90 m)','Wire'],['Electrical – Wires & Materials','Wire 2.5 sq.mm','coil (90 m)','Wire'],['Electrical – Wires & Materials','Wire 4 sq.mm','coil (90 m)','Wire'],['Electrical – Wires & Materials','Conduit pipe','length','Conduit pipe'],['Electrical – Wires & Materials','Switch (6A)','pcs','Switches'],['Electrical – Wires & Materials','Switch plate / modular cover','pcs'],['Electrical – Wires & Materials','Socket 6A','pcs'],['Electrical – Wires & Materials','Socket 16A','pcs'],['Electrical – Wires & Materials','MCB','pcs'],['Electrical – Wires & Materials','DB box','no.'],['Electrical – Wires & Materials','ELCB / RCCB','no.'],['Electrical – Wires & Materials','Earthing kit','set'],['Electrical – Wires & Materials','CCTV camera set','set','Security'],
['Lighting & Fans','LED bulb 9W','pcs'],['Lighting & Fans','LED batten / tube light','pcs'],['Lighting & Fans','Panel light','pcs'],['Lighting & Fans','Spot / down light','pcs'],['Lighting & Fans','Cove strip light','m'],['Lighting & Fans','Wall light','pcs'],['Lighting & Fans','Outdoor / gate lamp','pcs'],['Lighting & Fans','Chandelier','pcs'],['Lighting & Fans','Ceiling fan','pcs'],['Lighting & Fans','Exhaust fan','pcs'],
['Interior & Cupboard','TV unit','no.','TV unit'],['Interior & Cupboard','Pooja unit','no.','Pooja unit'],['Interior & Cupboard','Modular kitchen','sq.ft','Modular Kitchen'],['Interior & Cupboard','Bedroom wardrobe','sq.ft','Bed room Wardrobe'],['Interior & Cupboard','False ceiling (POP / gypsum)','sq.ft','False ceiling'],['Interior & Cupboard','Open shelves / loft','sq.ft'],
['Elevation & Extras','Elevation design','lump sum','Elevation Design'],['Elevation & Extras','Elevation finish','sq.ft','Elevation finish'],['Elevation & Extras','Stone cladding','sq.ft'],['Elevation & Extras','Name board','no.'],['Door & Window Hardware','Door hinge (butt hinge) 4 inch','pcs'],['Door & Window Hardware','Tower bolt','pcs'],['Door & Window Hardware','Aldrop / latch','pcs'],['Door & Window Hardware','Door stopper','pcs'],['Door & Window Hardware','Door closer','pcs'],['Door & Window Hardware','Main door handle set','set'],['Door & Window Hardware','Door eye / viewer','pcs'],['Door & Window Hardware','Window stay / friction hinge','pair'],['Door & Window Hardware','Window latch','pcs'],['Plywood, MDF & Laminates','Commercial plywood (MR) 6 mm','sheet 8x4'],['Plywood, MDF & Laminates','Commercial plywood (MR) 9 mm','sheet 8x4'],['Plywood, MDF & Laminates','Commercial plywood (MR) 12 mm','sheet 8x4'],['Plywood, MDF & Laminates','Commercial plywood (MR) 18 mm','sheet 8x4'],['Plywood, MDF & Laminates','BWR / BWP plywood 6 mm','sheet 8x4'],['Plywood, MDF & Laminates','BWR / BWP plywood 9 mm','sheet 8x4'],['Plywood, MDF & Laminates','BWR / BWP plywood 12 mm','sheet 8x4'],['Plywood, MDF & Laminates','BWR / BWP plywood 18 mm','sheet 8x4'],['Plywood, MDF & Laminates','Marine plywood 18 mm','sheet 8x4'],['Plywood, MDF & Laminates','Block board 19 mm','sheet 8x4'],['Plywood, MDF & Laminates','Flush door shutter','sq.ft'],['Plywood, MDF & Laminates','Plain MDF 6 mm','sheet 8x4'],['Plywood, MDF & Laminates','Plain MDF 9 mm','sheet 8x4'],['Plywood, MDF & Laminates','Plain MDF 12 mm','sheet 8x4'],['Plywood, MDF & Laminates','Plain MDF 18 mm','sheet 8x4'],['Plywood, MDF & Laminates','HDHMR board 8 mm','sheet 8x4'],['Plywood, MDF & Laminates','HDHMR board 12 mm','sheet 8x4'],['Plywood, MDF & Laminates','HDHMR board 18 mm','sheet 8x4'],['Plywood, MDF & Laminates','Pre-laminated MDF 8 mm','sheet 8x4'],['Plywood, MDF & Laminates','Pre-laminated MDF 12 mm','sheet 8x4'],['Plywood, MDF & Laminates','Pre-laminated MDF 18 mm','sheet 8x4'],['Plywood, MDF & Laminates','Pre-laminated particle board 18 mm','sheet 8x4'],['Plywood, MDF & Laminates','Laminate / mica 0.8 mm','sheet 8x4'],['Plywood, MDF & Laminates','Laminate / mica 1.0 mm','sheet 8x4'],['Plywood, MDF & Laminates','High-gloss / acrylic laminate','sheet 8x4'],['Plywood, MDF & Laminates','Veneer sheet','sq.ft'],['Plywood, MDF & Laminates','PVC edge band','m'],['Plywood, MDF & Laminates','Adhesive (Fevicol type)','kg'],['Plywood, MDF & Laminates','Back panel / BWP 6 mm','sheet 8x4'],['Plywood, MDF & Laminates','Mirror / glass shutter','sq.ft'],['Cupboard & Kitchen Hardware','Cupboard hinge – normal','pcs'],['Cupboard & Kitchen Hardware','Cupboard hinge – soft close','pcs'],['Cupboard & Kitchen Hardware','Drawer channel – telescopic 12 inch','pair'],['Cupboard & Kitchen Hardware','Drawer channel – telescopic 16 inch','pair'],['Cupboard & Kitchen Hardware','Drawer channel – telescopic 20 inch','pair'],['Cupboard & Kitchen Hardware','Soft-close drawer (tandem box)','set'],['Cupboard & Kitchen Hardware','Cupboard handle – SS / zinc','pcs'],['Cupboard & Kitchen Hardware','Cupboard handle – profile / G-handle','m'],['Cupboard & Kitchen Hardware','Knob','pcs'],['Cupboard & Kitchen Hardware','Sliding wardrobe wheel set (roller)','set'],['Cupboard & Kitchen Hardware','Sliding wardrobe top & bottom track / channel','set'],['Cupboard & Kitchen Hardware','Wardrobe hanging rod','pcs'],['Cupboard & Kitchen Hardware','Wardrobe pull-down / lift','set'],['Cupboard & Kitchen Hardware','Pull-out basket','pcs'],['Cupboard & Kitchen Hardware','Corner unit','set'],['Cupboard & Kitchen Hardware','Cutlery tray','pcs'],['Cupboard & Kitchen Hardware','Tall unit','set'],['Cupboard & Kitchen Hardware','Plate / cup rack','set'],['Cupboard & Kitchen Hardware','Magnet catch / touch latch','pcs'],['Cupboard & Kitchen Hardware','Gas stay / flap stay','pair'],['Cupboard & Kitchen Hardware','Cupboard lock','pcs'],['Cupboard & Kitchen Hardware','Door stopper (cupboard)','pcs'],['Cupboard & Kitchen Hardware','Hettich / Ebco fitting set (modular kitchen)','set'],['Cupboard & Kitchen Hardware','LED profile light (cupboard / kitchen)','m']
];
const PLV={L:null,G:null,pk:'Standard',grp:'',cat:'',q:'',all:1,qm:0,qty:{},cfg:0,err:''};
const plFm=v=>R(v).replace(/\.00$/,'');
const plPr=(v,u)=>num(v)?'₹ '+plFm(v)+(u?' / '+E(u):''):'—';
async function plLoad(force){
  if(PLV.L&&!force)return;
  try{const g=await S.db.collection('plist').get();PLV.L=(g.docs||[]).map(d=>d.data()).filter(x=>x&&x.id);PLV.err=''}
  catch(e){PLV.err=e.code||e.message||'error';if(!PLV.L)PLV.L=[]}
  try{const g2=await S.db.collection('plm').doc('cfg').get();if(g2.exists){const c=g2.data().groups;if(Array.isArray(c)&&c.length)PLV.G=c.map(o=>[o.n,Array.isArray(o.c)?o.c:[]])}}catch(e){}
  if(S.tab==='plist'&&!document.querySelector('.ov'))vPl();
}
const plX=()=>Math.max(0,PKN.indexOf(PLV.pk));
function plParse(s){const m=/Rs\.?\s*([\d,]+)(?:\s*\/\s*([A-Za-z.]+))?/.exec(String(s||''));return m?{p:+m[1].replace(/,/g,''),u:(m[2]&&m[2]!=='-')?m[2]:''}:null}
async function plSeed(){
  if(!(await cf('Starter list load பண்ணவா? ('+PLS.length+' items – brand/size/rate package brochure-ல இருக்கறது மட்டும் நிரப்பப்படும்; மத்த rates காலி. ஏற்கனவே இருக்கும் items மாறாது.)')))return;
  const have=new Set((PLV.L||[]).map(r=>low(r.cat+'|'+r.item+'|'+r.unit))),docs=[];let k=(PLV.L||[]).reduce((m,r)=>Math.max(m,r.o||0),0);
  PLS.forEach(a=>{
    if(have.has(low(a[0]+'|'+a[1]+'|'+a[2])))return;
    const br=['','','',''],sp=['','','',''],sz=['','','',''],pr=['','','',''];let unit=a[2];
    const p=a[3]&&PK.find(z=>z.i===a[3]);
    if(p){for(let i=0;i<4;i++){br[i]=p.b[i]&&String(p.b[i])!=='0'?p.b[i]:'';sp[i]=p.s[i]&&String(p.s[i])!=='0'?p.s[i]:'';sz[i]=p.d[i]&&String(p.d[i])!=='0'?p.d[i]:'';const r=plParse(p.r[i]);if(r){pr[i]=r.p;if(r.u&&i===0)unit=r.u}}
      if(br.some(Boolean)&&!sp.some(Boolean)){}
    }
    docs.push({id:'pl'+Date.now().toString(36)+(++k).toString(36),cat:a[0],item:a[1],unit,br,sp,sz,pr,note:'',o:k,ts:Date.now(),by:S.me.name});
  });
  if(!docs.length)return note('எல்லா starter items-உம் ஏற்கனவே இருக்கு');
  note('Loading '+docs.length+' items…');
  for(let i=0;i<docs.length;i+=10)await Promise.all(docs.slice(i,i+10).map(d=>S.db.collection('plist').doc(d.id).set(d)));
  PLV.L=(PLV.L||[]).concat(docs);note(docs.length+' items added');vPl();
}
const PLSC=[['','Our scope (in package)'],['client','Client scope'],['opt','Optional upgrade']];
const plScL=k=>(PLSC.find(z=>z[0]===(k||''))||PLSC[0])[1];
const plAltS=a=>(a||[]).map(z=>z.b+(num(z.p)?' = '+z.p:'')).join('; ');
const plAltP=s=>String(s||'').split(/[;\n]/).map(z=>z.trim()).filter(Boolean).map(z=>{const m=z.split('=');return{b:m[0].trim(),p:m.length>1?(+m[1].replace(/[₹,\s]/g,'')||''):''}}).filter(z=>z.b);
const plAltT=a=>(a||[]).map(z=>z.b+(num(z.p)?' ₹'+plFm(z.p):'')).join(', ');
function plCats_(){const g=plG().find(z=>z[0]===PLV.grp);return PLV.cat?[PLV.cat]:g?g[1]:null}
function plRows(){
  const q=low(PLV.q),x=plX(),cs=plCats_(),ix=c=>{const i=plCats().indexOf(c);return i<0?99:i};
  return (PLV.L||[]).filter(r=>(!cs||cs.includes(r.cat))&&(!q||low([r.cat,r.item,r.unit,(r.br||[])[x],(r.sp||[])[x],(r.sz||[])[x],plAltT(r.alt)].join(' ')).includes(q))&&(PLV.all||num((r.pr||[])[x])))
   .sort((a,b)=>ix(a.cat)-ix(b.cat)||(a.o||0)-(b.o||0)||String(a.item).localeCompare(b.item));
}
const plAmt=r=>num(PLV.qty[r.id])*num((r.pr||[])[plX()]);
function plTot(){const L=plRows().filter(r=>num(PLV.qty[r.id]));return{n:L.length,t:L.reduce((s,r)=>s+plAmt(r),0)}}
function plCard(r){
  const x=plX(),br=(r.br||[])[x],sp=(r.sp||[])[x],sz=(r.sz||[])[x],pr=(r.pr||[])[x],q=PLV.qty[r.id];
  return '<div class="card" data-pl="edit" data-id="'+E(r.id)+'" style="margin:6px 0;padding:10px;cursor:pointer"><div class="row sp" style="align-items:flex-start"><div style="min-width:0"><b>'+E(r.item)+'</b>'+(r.sc?' <span class="b" style="font-size:11px">'+E(plScL(r.sc))+'</span>':'')+'<div class="mu" style="margin-top:2px">'+[br,sp,sz].filter(Boolean).map(E).join(' · ')+(r.alt&&r.alt.length?'<br>Alt: '+E(plAltT(r.alt)):'')+(r.note?'<br>'+E(r.note):'')+'</div></div><div style="text-align:right;flex:0 0 auto"><div style="font-weight:700;color:'+(num(pr)?'var(--navy,#16315e)':'var(--mu,#889)')+'">'+plPr(pr,r.unit)+'</div>'+
   (PLV.qm?'<input class="pl_qty" data-id="'+E(r.id)+'" inputmode="decimal" placeholder="Qty" value="'+(q?E(q):'')+'" style="width:72px;margin-top:4px;text-align:right"><div class="mu pl_amt">'+(num(q)&&num(pr)?'₹ '+plFm(num(q)*num(pr)):'')+'</div>':'')+'</div></div></div>';
}
function plTotH(){const t=plTot();return PLV.qm?'<div class="tot" style="margin-top:8px"><div class="tl big"><span>Total ('+t.n+' items with qty)</span><b id="pl_tot">₹ '+plFm(t.t)+'</b></div></div>':''}
function plList(){
  const box=$('#pl_list');if(!box)return;const L=plRows();
  if(!L.length){box.innerHTML='<div class="mu" style="padding:12px 4px">'+((PLV.L||[]).length?'இந்த filter-ல items இல்ல.':'Price list காலியா இருக்கு. மேல "Load starter items" அழுத்துங்க.')+'</div>';return}
  let h='',lc='',lg='';L.forEach(r=>{const g=plGrpOf(r.cat);if(g!==lg){lg=g;h+='<div style="margin:16px 2px 0;font-weight:800;font-size:16px;color:var(--navy,#16315e)">'+E(g)+'</div>'}if(r.cat!==lc){lc=r.cat;h+='<div style="margin:8px 2px 2px;font-weight:700;color:var(--mu,#667)">'+E(lc)+'</div>'}h+=plCard(r)});box.innerHTML=h;
}
function plScope(){return PLV.cat||PLV.grp||'Full list'}
function vPl(){
  astVis();
  if(!isA()){$('#view').innerHTML='<div class="card mu">Price list admin-க்கு மட்டும்.</div>';return}
  if(!PLV.L){$('#view').innerHTML='<div class="card mu">⏳ Loading price list…</div>';plLoad();return}
  if(PLV.ai){plAiView();return}
  if(PLV.cfg){plCfg();return}
  const x=plX(),n=PLV.L.length,np=PLV.L.filter(r=>num((r.pr||[])[x])).length;
  const chip=(a,k,l,on)=>'<button data-pl="'+a+'" data-k="'+E(k)+'" class="'+(on?'p':'')+'" style="flex:0 0 auto;white-space:nowrap;min-height:34px;padding:4px 10px">'+l+'</button>';
  const cc={};PLV.L.forEach(r=>cc[r.cat]=(cc[r.cat]||0)+1);
  const gc=g=>g[1].reduce((s,c)=>s+(cc[c]||0),0),known=plCats(),oth=Object.keys(cc).filter(k=>!known.includes(k));
  const grps=plG().concat(oth.length?[['Other',oth]]:[]),cg=grps.find(g=>g[0]===PLV.grp);
  let h='<div class="card"><div class="row sp"><b>💰 Price List</b><button data-pl="ref" style="flex:0;white-space:nowrap">🔄</button></div>'+
   '<div class="mu" style="margin-top:4px">Package வாரியா material / brand / size / rate – எல்லா sites-க்கும் common. Work group / category தேர்ந்தெடுத்து அதை மட்டும் PDF / WhatsApp-ல share பண்ணலாம்.</div>'+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'+PKN.map(k=>chip('pk',k,k+' · ₹'+PKGS[k],PLV.pk===k)).join('')+'</div>'+
   '<div class="mu" style="margin-top:6px">'+PLV.pk+': '+n+' items · '+np+' priced · '+(n-np)+' price இல்ல</div>'+
   '<input id="pl_q" placeholder="🔍 Search – item, brand, size…" value="'+E(PLV.q)+'" style="margin-top:8px">'+
   '<div class="mu" style="margin-top:8px">Work group</div><div class="row" style="flex-wrap:nowrap;overflow-x:auto;gap:6px;padding-bottom:4px">'+chip('grp','','All ('+n+')',!PLV.grp)+grps.filter(g=>gc(g)).map(g=>chip('grp',g[0],E(g[0])+' ('+gc(g)+')',PLV.grp===g[0])).join('')+'</div>'+
   (cg?'<div class="row" style="margin-top:6px;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding-bottom:4px">'+chip('cat','','All '+E(cg[0]),!PLV.cat)+cg[1].filter(c=>cc[c]).map(c=>chip('cat',c,E(c)+' ('+cc[c]+')',PLV.cat===c)).join('')+'</div>':'')+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'+chip('all','1','All items',PLV.all)+chip('all','0','Priced only',!PLV.all)+chip('qm',PLV.qm?'0':'1','🧮 Qty & total',PLV.qm)+'</div>'+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="p" data-pl="pdf" style="flex:0;white-space:nowrap">📄 PDF / Share – '+E(plScope())+'</button><button class="p" data-pl="add" style="flex:0;white-space:nowrap">➕ Add item</button><button data-pl="cfg" style="flex:0;white-space:nowrap">⚙ Groups / categories</button><button data-pl="mp" style="flex:0;white-space:nowrap">📋 Site material plan</button><button data-pl="cpl" style="flex:0;white-space:nowrap">🧾 Client price list</button><button class="p" data-pl="ai" style="flex:0;white-space:nowrap">✨ AI: read rate list</button><button data-pl="seed" style="flex:0;white-space:nowrap">🧰 Load starter items</button>'+(PLV.qm?'<button data-pl="qclr" style="flex:0;white-space:nowrap">Clear qty</button>':'')+'</div>'+
   plTotH()+(PLV.err?'<div class="mu" style="color:var(--rd)">⚠ '+E(PLV.err)+'</div>':'')+'</div><div id="pl_list"></div>';
  $('#view').innerHTML=h;plList();
}
function plCfg(){
  const G=plG(),cc={};(PLV.L||[]).forEach(r=>cc[r.cat]=(cc[r.cat]||0)+1);
  let h='<div class="card"><div class="row sp"><b>⚙ Work groups & categories</b><button data-pl="cback" style="flex:0;white-space:nowrap">← Back</button></div><div class="mu" style="margin-top:4px">Group = Civil, Plumbing, Electrical… ; Category = அதுக்குள்ள பிரிவு. உங்களுக்கு வேண்டியதை add / rename பண்ணலாம்.</div><div class="row" style="margin-top:8px"><button class="p" data-pl="gadd">➕ New group</button></div></div>';
  G.forEach((g,i)=>{h+='<div class="card"><div class="row sp"><b>'+E(g[0])+'</b><span style="display:flex;gap:6px"><button data-pl="gren" data-i="'+i+'" style="flex:0">✏</button><button data-pl="gdel" data-i="'+i+'" style="flex:0">🗑</button></span></div>'+
    g[1].map((c,j)=>'<div class="row sp" style="margin-top:6px"><span>'+E(c)+' <span class="mu">('+(cc[c]||0)+')</span></span><span style="display:flex;gap:6px"><button data-pl="cren" data-i="'+i+'" data-j="'+j+'" style="flex:0">✏</button><button data-pl="cdel" data-i="'+i+'" data-j="'+j+'" style="flex:0">🗑</button></span></div>').join('')+
    '<div class="row" style="margin-top:8px"><button data-pl="cadd" data-i="'+i+'">➕ Category in '+E(g[0])+'</button></div></div>'});
  $('#view').innerHTML=h;
}
async function plCfgAct(a,b){
  const G=plGI(),i=+b.dataset.i,j=+b.dataset.j,cnt=c=>(PLV.L||[]).filter(r=>r.cat===c).length;
  if(a==='gadd'){const v=await dlg('<b>New work group</b><input placeholder="e.g. Landscaping">');if(!v||!v[0])return;if(G.some(g=>low(g[0])===low(v[0])))return note('Already இருக்கு',1);G.push([v[0],[]])}
  else if(a==='gren'){const v=await dlg('<b>Rename group</b><input value="'+E(G[i][0])+'">');if(!v||!v[0])return;G[i][0]=v[0];if(PLV.grp)PLV.grp=''}
  else if(a==='gdel'){if(G[i][1].some(c=>cnt(c)))return note('Group-ல items இருக்கு – முதல்ல category-ஐ மாத்துங்க / items நீக்குங்க',1);if(!(await cf('Delete group "'+G[i][0]+'"?')))return;G.splice(i,1);PLV.grp='';PLV.cat=''}
  else if(a==='cadd'){const v=await dlg('<b>New category in '+E(G[i][0])+'</b><input placeholder="e.g. Glass & Aluminium">');if(!v||!v[0])return;if(plCats().some(c=>low(c)===low(v[0])))return note('Already இருக்கு',1);G[i][1].push(v[0])}
  else if(a==='cren'){const old=G[i][1][j],v=await dlg('<b>Rename category / move</b><input value="'+E(old)+'"><label>Group</label><select>'+G.map((g,k)=>'<option value="'+k+'"'+(k===i?' selected':'')+'>'+E(g[0])+'</option>').join('')+'</select>');if(!v||!v[0])return;const nk=+v[1],nn=v[0];
    if(nn!==old&&plCats().some(c=>low(c)===low(nn)))return note('Already இருக்கு',1);
    G[i][1].splice(j,1);G[nk][1].push(nn);
    if(nn!==old){const mine=(PLV.L||[]).filter(r=>r.cat===old);for(const r of mine){r.cat=nn;await S.db.collection('plist').doc(r.id).set(r)}}
    PLV.cat=''}
  else if(a==='cdel'){const c=G[i][1][j];if(cnt(c))return note('Category-ல '+cnt(c)+' items இருக்கு – முதல்ல நீக்குங்க / வேற category-க்கு மாத்துங்க',1);if(!(await cf('Delete category "'+c+'"?')))return;G[i][1].splice(j,1);PLV.cat=''}
  await plSaveG();vPl();note('Saved');
}
async function plForm(r){
  const nw=!r;r=r||{cat:PLV.cat||plCats()[0],item:'',unit:'',br:['','','',''],sp:['','','',''],sz:['','','',''],pr:['','','',''],note:'',sc:'',alt:[]};
  const g=(a,i)=>E((a||[])[i]||'');
  let h='<b>'+(nw?'➕ Add':'✏ Edit')+' price item</b><label>Category</label><select>'+plG().map(gp=>'<optgroup label="'+E(gp[0])+'">'+gp[1].map(c=>'<option'+(c===r.cat?' selected':'')+'>'+E(c)+'</option>').join('')+'</optgroup>').join('')+(plCats().includes(r.cat)?'':'<option selected>'+E(r.cat)+'</option>')+'</select>'+
   '<label>Item (e.g. Wire 1.5 sq.mm, Plywood BWR 18 mm, Main door)</label><input value="'+E(r.item)+'"><label>Unit (pcs / m / kg / sq.ft / r.ft / sheet / bag / length / set)</label><input value="'+E(r.unit)+'">';
  PKN.forEach((n,i)=>{h+='<div style="margin-top:12px;padding-top:6px;border-top:1px solid #e3e8ef"><b>'+n+'</b></div><label>Brand</label><input value="'+g(r.br,i)+'"><label>Material / type / grade</label><input value="'+g(r.sp,i)+'"><label>Size / dimension</label><input value="'+g(r.sz,i)+'"><label>Rate ₹ (per unit)</label><input inputmode="decimal" value="'+g(r.pr,i)+'">'});
  h+='<label style="margin-top:12px">Note</label><input value="'+E(r.note||'')+'"><label>Scope</label><select>'+PLSC.map(z=>'<option value="'+z[0]+'"'+(z[0]===(r.sc||'')?' selected':'')+'>'+z[1]+'</option>').join('')+'</select><label>Variants / alternative brands (Brand = rate; Brand = rate)</label><input placeholder="Finolex = 1650; Havells = 1900" value="'+E(plAltS(r.alt))+'">';
  const v=await dlg(h);if(!v)return;
  const item=(v[1]||'').trim();if(!item)return note('Item name வேணும்',1);
  const d=Object.assign({},r,{id:r.id||'pl'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),cat:v[0],item,unit:(v[2]||'').trim(),br:[],sp:[],sz:[],pr:[],note:(v[19]||'').trim(),sc:v[20]||'',alt:plAltP(v[21]),ts:Date.now(),by:S.me.name});
  if(nw)d.o=(PLV.L||[]).reduce((m,z)=>Math.max(m,z.o||0),0)+1;
  for(let i=0;i<4;i++){const b=3+i*4;d.br.push((v[b]||'').trim());d.sp.push((v[b+1]||'').trim());d.sz.push((v[b+2]||'').trim());const p=(v[b+3]||'').replace(/[₹,\s]/g,'');d.pr.push(p===''?'':(isFinite(+p)?+p:''))}
  await S.db.collection('plist').doc(d.id).set(d);
  const i=(PLV.L||[]).findIndex(z=>z.id===d.id);if(i<0)PLV.L.push(d);else PLV.L[i]=d;note('Saved');vPl();
}
function plText(L){
  const x=plX(),qm=PLV.qm;let t='*PRICE LIST – '+PLV.pk+' package (₹'+PKGS[PLV.pk]+'/sq.ft)*\n'+(PLV.cat||PLV.grp?plScope()+'\n':'')+'Nachiyar Construction\n',lc='',tot=0;
  L.forEach(r=>{if(r.cat!==lc){lc=r.cat;t+='\n*'+lc+'*\n'}const q=num(PLV.qty[r.id]);t+='• '+r.item+((r.br||[])[x]?' – '+r.br[x]:'')+((r.sz||[])[x]?' ('+r.sz[x]+')':'')+' : '+plPr((r.pr||[])[x],r.unit).replace(/&amp;/g,'&')+(qm&&q?' × '+q+' = ₹ '+plFm(q*num((r.pr||[])[x])):'')+(r.sc?' ['+plScL(r.sc)+']':'')+'\n';if(qm&&q)tot+=q*num((r.pr||[])[x])});
  if(qm&&tot)t+='\n*TOTAL: ₹ '+plFm(tot)+'*';
  return t;
}
async function plPdf(){
  const x=plX(),qm=PLV.qm;let L=plRows().filter(r=>qm?num(PLV.qty[r.id]):(num((r.pr||[])[x])||PLV.all));
  if(!L.length)return note(qm?'Qty போட்ட items இல்ல':'Print பண்ண items இல்ல',1);
  note('PDF தயாராகுது…');
  const P=Pdf(false),W=P.W,H=P.H,LIM=H-125,cw=W-120;
  const f=qm?[.27,.27,.13,.13,.08,.12]:[.30,.32,.18,.20];
  const cx=[60];f.reduce((s,v,i)=>{s+=v;if(i<f.length-1)cx.push(60+cw*s);return s},0);
  const rx=qm?[0,0,0,60+cw*(.27+.27+.13+.13),60+cw*(.27+.27+.13+.13+.08),W-60]:[0,0,0,W-60];
  const w=i=>cw*f[i]-14;
  P.T('PRICE LIST',60,P.y+36,40,1);P.y+=58;
  P.T(PLV.pk+' Package  ·  ₹ '+plFm(PKGS[PLV.pk])+' / sq.ft'+(PLV.cat||PLV.grp?'  ·  '+plScope():'  ·  Full list'),60,P.y+26,28,0);P.y+=36;
  P.T('Date '+dFmt(today())+'  ·  '+L.length+' item(s)',60,P.y+22,22,0);P.y+=34;P.L();P.y+=18;
  const hd=qm?['ITEM','BRAND / MATERIAL','SIZE','RATE','QTY','AMOUNT']:['ITEM','BRAND / MATERIAL','SIZE','RATE'];
  const head=()=>{hd.forEach((s,i)=>{if(i>=3)P.T(s,rx[i],P.y+20,19,1,'right');else P.T(s,cx[i],P.y+20,19,1)});P.y+=30;P.x.fillStyle='#c8d0dc';P.x.fillRect(60,P.y,cw,1.5);P.y+=6};
  let lc='',lg='',gt=0,st=0,sn=0;
  const sub=()=>{if(qm&&sn){P.T('Sub-total – '+lc,60,P.y+22,20,1);P.T('₹ '+plFm(st),W-60,P.y+22,22,1,'right');P.y+=38}st=0;sn=0};
  for(const r of L){
    const q=num(PLV.qty[r.id]),pr=num((r.pr||[])[x]),it=dcWrapL(P.x,r.item+(r.sc?' ('+plScL(r.sc)+')':''),22,w(0),1,3),alt=r.alt&&r.alt.length?'Alt: '+plAltT(r.alt):'';
    const bs=dcWrapL(P.x,[(r.br||[])[x],(r.sp||[])[x]].filter(Boolean).join(' · ')+(alt?' · '+alt:''),20,w(1),0,4),sz=dcWrapL(P.x,(r.sz||[])[x]||'',20,w(2),0,3);
    const rh=Math.max(it.length*30,bs.length*28,sz.length*28,30)+14,hh=(r.cat!==lc?50:0)+(plGrpOf(r.cat)!==lg?50:0);
    if(P.y+hh+rh>LIM){P.np();lc='';lg=''}
    if(r.cat!==lc){sub();const g=plGrpOf(r.cat);P.y+=10;if(g!==lg){lg=g;P.T(g.toUpperCase(),60,P.y+26,28,1);P.y+=40}lc=r.cat;P.T(lc,60,P.y+22,23,1);P.y+=32;head()}
    it.forEach((s,i)=>P.T(s,cx[0],P.y+22+i*30,22,1));bs.forEach((s,i)=>P.T(s,cx[1],P.y+22+i*28,20,0));sz.forEach((s,i)=>P.T(s,cx[2],P.y+22+i*28,20,0));
    P.T(plPr(pr,r.unit).replace(/&amp;/g,'&'),rx[3],P.y+22,21,1,'right');
    if(qm){P.T(String(q),rx[4],P.y+22,21,0,'right');P.T(pr?'₹ '+plFm(q*pr):'—',rx[5],P.y+22,21,1,'right');st+=q*pr;gt+=q*pr;sn++}
    P.y+=rh;P.x.fillStyle='#e3e8ef';P.x.fillRect(60,P.y-6,cw,1.2);
  }
  sub();
  if(qm){if(P.y+80>LIM)P.np();P.y+=8;P.T('TOTAL',60,P.y+30,28,1);P.T('₹ '+plFm(gt),W-60,P.y+30,28,1,'right');P.y+=50}
  P.y+=10;if(P.y+60>LIM)P.np();
  P.T('Rates as per the selected package specification; alternative brands may vary in cost. Subject to change as per market and final design.',60,P.y+22,17,0,'left',cw);
  await pdfShow(P,'Price-List-'+PLV.pk+(PLV.cat||PLV.grp?'-'+plScope().replace(/[^A-Za-z0-9]+/g,'_'):'')+'.pdf','Price list',PLV.pk+' – '+plScope(),plText(L));
}
document.addEventListener('click',async e=>{
  if(S.tab!=='plist'||e.target.closest('.pl_qty'))return;
  const b=e.target.closest('[data-pl]');if(!b)return;e.preventDefault();e.stopPropagation();
  const a=b.dataset.pl,r=b.dataset.id&&(PLV.L||[]).find(z=>z.id===b.dataset.id);
  try{
    if(!isA())return;
    if(a==='pk'){PLV.pk=b.dataset.k;vPl()}
    else if(a==='grp'){PLV.grp=b.dataset.k||'';PLV.cat='';vPl()}
    else if(a==='cat'){PLV.cat=b.dataset.k||'';vPl()}
    else if(a==='all'){PLV.all=b.dataset.k==='1'?1:0;vPl()}
    else if(a==='qm'){PLV.qm=b.dataset.k==='1'?1:0;vPl()}
    else if(a==='qclr'){PLV.qty={};vPl()}
    else if(a==='ref'){PLV.L=null;vPl()}
    else if(a==='cfg'){PLV.cfg=1;vPl()}
    else if(a==='cback'){PLV.cfg=0;vPl()}
    else if(/^(gadd|gren|gdel|cadd|cren|cdel)$/.test(a))await plCfgAct(a,b);
    else if(a==='add')plForm(null);
    else if(a==='edit'&&r){const m=await dlg('<b>'+E(r.item)+'</b><div class="mu">'+E(PLV.pk)+': '+plPr((r.pr||[])[plX()],r.unit)+'</div><label>Action</label><select><option value="e">✏ Edit</option><option value="d">🗑 Delete</option></select>');if(!m)return;if(m[0]==='d'){if(!(await cf('Delete "'+r.item+'" from price list?')))return;await S.db.collection('plist').doc(r.id).delete();PLV.L=PLV.L.filter(z=>z.id!==r.id);vPl();note('Deleted')}else plForm(r)}
    else if(a==='mp'){const g=document.createElement('button');g.dataset.act='tab';g.dataset.t='mplan';document.body.appendChild(g);g.click();g.remove()}
    else if(a==='cpl'){const g=document.createElement('button');g.dataset.act='tab';g.dataset.t='cplist';document.body.appendChild(g);g.click();g.remove()}
    else if(a==='ai')plAiOpen();
    else if(a==='seed')plSeed();
    else if(a==='pdf')plPdf();
  }catch(err){note('Price list: '+(err.code||err.message||'error'),1)}
},true);
document.addEventListener('input',e=>{
  const t=e.target;if(!t||S.tab!=='plist')return;
  if(t.id==='pl_q'){PLV.q=t.value;clearTimeout(plList.t);plList.t=setTimeout(plList,200)}
  else if(t.classList&&t.classList.contains('pl_qty')){const v=num(t.value);if(v)PLV.qty[t.dataset.id]=v;else delete PLV.qty[t.dataset.id];
    const r=(PLV.L||[]).find(z=>z.id===t.dataset.id),pr=r?num((r.pr||[])[plX()]):0,am=t.parentNode.querySelector('.pl_amt');if(am)am.textContent=v&&pr?'₹ '+plFm(v*pr):'';
    const tt=$('#pl_tot');if(tt)tt.textContent='₹ '+plFm(plTot().t)}
});

