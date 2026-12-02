/* ================= MATERIAL CALCULATOR ================= */
const BR=[
 {n:'Wirecut / table-moulded brick (9×4×3 in)',nm:'Bricks',l:228.6,w:101.6,h:76.2},
 {n:'Red brick (230×110×75 mm)',nm:'Red bricks',l:230,w:110,h:75},
 {n:'Fly ash brick (230×110×75 mm)',nm:'Fly ash bricks',l:230,w:110,h:75},
 {n:'Modular brick (190×90×90 mm)',nm:'Bricks',l:190,w:90,h:90},
 {n:'Concrete block (400 long × 200 high)',nm:'Concrete blocks',l:400,h:200,f:1},
 {n:'AAC block (600 long × 200 high)',nm:'AAC blocks',l:600,h:200,f:1},
 {n:'Custom size',nm:'Bricks',l:230,w:110,h:75}];
const PL=[{n:'Internal wall – 12 mm, 1:5',th:12,ratio:'1:5'},{n:'External wall – 20 mm, 1:4',th:20,ratio:'1:4'},{n:'Ceiling – 10 mm, 1:4',th:10,ratio:'1:4'},{n:'Custom',th:12,ratio:'1:5'}];
const GR=[['M7.5','1:4:8'],['M10','1:3:6'],['M15','1:2:4'],['M20','1:1.5:3'],['M25','1:1:2']];
const EL=[['Footing',60],['Column',170],['Beam',130],['Slab',90],['PCC / other',0]];
const TS=[['2 × 2 ft',609.6,609.6],['1 × 1 ft',304.8,304.8],['2 × 4 ft',609.6,1219.2],['600 × 600 mm',600,600],['800 × 800 mm',800,800],['300 × 300 mm',300,300],['Custom',600,600]];
const RAT=[['1:3','1:3'],['1:4','1:4'],['1:5','1:5'],['1:6','1:6'],['1:8','1:8']];
const M3CFT=35.3147,CEM=0.0347,SQFT=0.092903;
const CD=()=>({brick:{L:'',H:'',n:'1',t:'9',tu:'in',open:'',pr:'0',bl:'228.6',bw:'101.6',bh:'76.2',j:'10',ratio:'1:5',wb:'5',wm:'10'},
 plaster:{L:'',H:'',n:'1',sides:'1',direct:'',open:'',pt:'0',th:'12',ratio:'1:5',w:'10'},
 conc:{el:'3',L:'',W:'',D:'5',du:'in',n:'1',grade:'3',w:'5'},
 tile:{L:'',W:'',n:'1',ts:'0',tl:'609.6',tw:'609.6',w:'7',box:'',bed:'25',ratio:'1:4',wm:'10'},
 steel:{mode:'w',bar:'12',rows:[{d:'12',n:'',len:'12',lu:'m'}],rd:'12',kg:''}});
const UL=()=>S.calc.unit==='ft'?'ft':'m',AL=()=>S.calc.unit==='ft'?'sq ft':'sq m';
function lenM(x,u){return num(x)*({ft:.3048,m:1,in:.0254,mm:.001}[u]||1)}
function areaM(x){return num(x)*(S.calc.unit==='ft'?SQFT:1)}
function csM(dry,r){const p=String(r).split(':').map(Number),t=p.reduce((a,b)=>a+b,0);return{cement:dry*p[0]/t/CEM,sand:dry*p[1]/t*M3CFT,agg:p[2]?dry*p[2]/t*M3CFT:0}}
function rCem(q){return{n:'Cement',u:'Bag',q,hint:'buy '+Math.ceil(q-1e-9)+' bags (50 kg)'}}
function rSand(q){return{n:S.calc.sand,u:'Cft',q,hint:'≈ '+(q/100).toFixed(2)+' unit (100 cft) · ≈ '+(q/M3CFT*1.6).toFixed(2)+' tonne'}}
function cBrick(v){
  const n=num(v.n)||1,t=lenM(v.t,v.tu),area=Math.max(0,lenM(v.L,S.calc.unit)*lenM(v.H,S.calc.unit)*n-areaM(v.open)),V=area*t;
  const p=BR[+v.pr]||BR[6],j=num(v.j)/1000,bl=num(v.bl)/1000,bh=num(v.bh)/1000,bw=p.f?t:num(v.bw)/1000;
  const den=(bl+j)*(bw+j)*(bh+j);
  if(!(V>0)||!(den>0)||!(bl>0&&bw>0&&bh>0))return null;
  const N=V/den,wet=Math.max(0,V-N*bl*bw*bh),dry=wet*1.27*(1+num(v.wm)/100),m=csM(dry,v.ratio);
  return{label:'Brick work · '+v.L+'×'+v.H+' '+UL()+(n>1?' × '+n:'')+' · '+v.t+' '+v.tu+' thick',
    info:['Wall volume '+V.toFixed(2)+' m³ ('+(V*M3CFT).toFixed(1)+' cft)','Wet mortar '+wet.toFixed(3)+' m³ → dry '+dry.toFixed(3)+' m³ (incl. '+num(v.wm)+'% wastage)'],
    rows:[{n:p.nm,u:'Nos',q:N*(1+num(v.wb)/100),hint:'incl. '+num(v.wb)+'% wastage'},rCem(m.cement),rSand(m.sand)],
    note:'Bricks = wall volume ÷ (brick + joint) volume. Dry mortar = wet × 1.27.'};
}
function cPlaster(v){
  const n=num(v.n)||1,direct=num(v.direct)>0,area=direct?areaM(v.direct):Math.max(0,(lenM(v.L,S.calc.unit)*lenM(v.H,S.calc.unit)*n-areaM(v.open))*(+v.sides||1));
  const V=area*num(v.th)/1000;if(!(V>0))return null;
  const dry=V*1.27*(1+num(v.w)/100),m=csM(dry,v.ratio);
  return{label:'Plastering · '+(direct?v.direct+' '+AL():v.L+'×'+v.H+' '+UL()+(n>1?' × '+n:'')+(+v.sides===2?' both sides':''))+' · '+v.th+' mm '+v.ratio,
    info:['Plaster area '+(area/(S.calc.unit==='ft'?SQFT:1)).toFixed(1)+' '+AL()+' · wet volume '+V.toFixed(3)+' m³','Dry mortar '+dry.toFixed(3)+' m³ (incl. '+num(v.w)+'% wastage)'],
    rows:[rCem(m.cement),rSand(m.sand)],
    note:'Dry mortar = wet × 1.27. Uneven walls need more – raise wastage %.'};
}
function cConc(v){
  const n=num(v.n)||1,wet=lenM(v.L,S.calc.unit)*lenM(v.W,S.calc.unit)*lenM(v.D,v.du)*n;if(!(wet>0))return null;
  const g=GR[+v.grade]||GR[3],el=EL[+v.el]||EL[4],dry=wet*(1+num(v.w)/100)*1.54,m=csM(dry,g[1]);
  const rows=[rCem(m.cement),rSand(m.sand),{n:'Aggregate',u:'Cft',q:m.agg,hint:'≈ '+(m.agg/100).toFixed(2)+' unit (100 cft)'}];
  if(el[1]>0)rows.push({n:'Steel',u:'Kg',q:wet*el[1],est:false,hint:'rough thumb rule ('+el[1]+' kg/m³) – use drawing'});
  return{label:'Concrete '+g[0]+' · '+el[0]+' · '+v.L+'×'+v.W+' '+UL()+' × '+v.D+' '+v.du+(n>1?' × '+n:''),
    info:['Concrete volume '+wet.toFixed(3)+' m³ ('+(wet*M3CFT).toFixed(1)+' cft) – ready-mix order ≈ '+(wet*(1+num(v.w)/100)).toFixed(2)+' m³','Mix '+g[0]+' = '+g[1]+' · dry volume = wet × 1.54 (incl. '+num(v.w)+'% wastage)'],
    rows,note:'Nominal mix (cement : sand : aggregate). Steel is not added to the estimate.'};
}
function cTile(v){
  const n=num(v.n)||1,a=lenM(v.L,S.calc.unit)*lenM(v.W,S.calc.unit)*n,ta=num(v.tl)*num(v.tw)/1e6;
  if(!(a>0)||!(ta>0))return null;
  const cnt=a/ta*(1+num(v.w)/100),box=num(v.box);
  const rows=[{n:'Tiles',u:'Nos',q:cnt,hint:box>0?'≈ '+Math.ceil(cnt/box-1e-9)+' boxes of '+box:'incl. '+num(v.w)+'% wastage'}];
  const info=['Area '+(a/(S.calc.unit==='ft'?SQFT:1)).toFixed(1)+' '+AL()+' · tile '+num(v.tl)+'×'+num(v.tw)+' mm'];
  if(num(v.bed)>0){const dry=a*num(v.bed)/1000*1.27*(1+num(v.wm)/100),m=csM(dry,v.ratio);rows.push(rCem(m.cement),rSand(m.sand));info.push('Bedding mortar '+num(v.bed)+' mm, '+v.ratio)}
  return{label:'Tiles · '+v.L+'×'+v.W+' '+UL()+(n>1?' × '+n:'')+' · '+num(v.tl)+'×'+num(v.tw)+' mm',info,rows,note:'Set bedding thickness to 0 to skip cement and sand.'};
}
const DIA=[6,8,10,12,16,20,25,32,40];
const wpm=d=>d*d/162;
function cSteel(v){
  const bar=num(v.bar)||12;
  if(v.mode==='b'){
    const d=+v.rd,kg=num(v.kg);if(!(kg>0))return null;const len=kg/wpm(d);
    return{label:'TMT '+d+' mm · '+kg+' kg',info:[d+' mm bar = '+wpm(d).toFixed(3)+' kg per metre · '+(wpm(d)*bar).toFixed(2)+' kg per '+bar+' m bar'],
      rows:[{n:'Steel '+d+' mm',u:'Kg',q:kg,hint:'≈ '+(kg/1000).toFixed(3)+' tonne'},{n:'Total length',u:'m',q:len,est:false,hint:'≈ '+Math.round(len/.3048)+' ft'},{n:'Bars of '+bar+' m',u:'Nos',q:len/bar,est:false,hint:'full bars – always rounded up'}],
      note:'Length = weight ÷ (d² ÷ 162).'};
  }
  const g={};
  v.rows.forEach(r=>{const d=+r.d,n=num(r.n),L=num(r.len)*(r.lu==='ft'?.3048:1);if(!(n>0&&L>0))return;g[d]=g[d]||{kg:0,len:0,n:0};g[d].kg+=n*L*wpm(d);g[d].len+=n*L;g[d].n+=n});
  const ds=Object.keys(g).map(Number).sort((a,b)=>a-b);if(!ds.length)return null;
  const total=ds.reduce((x,d)=>x+g[d].kg,0);
  const rows=ds.map(d=>({n:'Steel '+d+' mm',u:'Kg',q:g[d].kg,hint:g[d].n+' bars · '+g[d].len.toFixed(1)+' m · '+wpm(d).toFixed(3)+' kg/m ≈ '+(g[d].len/bar).toFixed(1)+' bars of '+bar+' m'}));
  rows.push({n:'Total steel',u:'Kg',q:total,est:false,hint:'≈ '+(total/1000).toFixed(3)+' tonne'});
  return{label:'TMT steel · '+ds.map(d=>d+' mm').join(', ')+' · '+total.toFixed(0)+' kg',info:['Weight per metre = d² ÷ 162 (d in mm)'],rows,note:'Theoretical weight – actual bar weight differs by a few % (IS 1786 tolerance), so check weighment at delivery.'};
}
function steelRef(bar){return'<div class="card"><b>TMT weight chart</b><div class="sc"><table><tr><th>Dia</th><th class="r">kg / m</th><th class="r">kg / '+bar+' m bar</th><th class="r">Bars / tonne</th></tr>'+DIA.map(d=>'<tr><td>'+d+' mm</td><td class="r">'+wpm(d).toFixed(3)+'</td><td class="r">'+(wpm(d)*bar).toFixed(2)+'</td><td class="r">'+(1000/(wpm(d)*bar)).toFixed(1)+'</td></tr>').join('')+'</table></div></div>'}
function sForm(v){
  const dsel=(a,val)=>'<select data-sr="'+a+'">'+DIA.map(d=>'<option value="'+d+'"'+(String(val)===String(d)?' selected':'')+'>'+d+' mm</option>').join('')+'</select>';
  const ni=(a,val)=>'<input type="number" min="0" step="any" inputmode="decimal" data-sr="'+a+'" value="'+E(val)+'">';
  const mode='<div class="pr"><button data-act="smode" data-m="w" class="'+(v.mode==='w'?'on':'')+'">Bars → Weight</button><button data-act="smode" data-m="b" class="'+(v.mode==='b'?'on':'')+'">Weight → Bars</button></div>';
  if(v.mode==='b')return mode+'<div class="g2"><div><label>Bar diameter</label>'+dsel('rev:d',v.rd)+'</div><div><label>Weight needed (kg)</label>'+ni('rev:kg',v.kg)+'</div></div>'+cfNum('bar','Standard bar length (m)',v);
  return mode+v.rows.map((r,i)=>'<div class="it"><div class="g2"><div><label>Diameter</label>'+dsel(i+':d',r.d)+'</div><div><label>No. of bars</label>'+ni(i+':n',r.n)+'</div></div><div class="g2"><div><label>Length of each bar</label>'+ni(i+':len',r.len)+'</div><div><label>Unit</label><select data-sr="'+i+':lu"><option value="m"'+(r.lu==='m'?' selected':'')+'>metres</option><option value="ft"'+(r.lu==='ft'?' selected':'')+'>feet</option></select></div></div>'+(v.rows.length>1?'<button class="d" data-act="srdel" data-i="'+i+'" style="margin-top:6px">Remove</button>':'')+'</div>').join('')+
    '<button class="g" data-act="sradd" style="margin-top:8px;width:100%">＋ Add another diameter</button>'+cfNum('bar','Standard bar length (m) – for bar count',v);
}
function srSet(t){const v=S.calc.v.steel,p=t.dataset.sr.split(':'),i=p[0],k=p[1];if(i==='rev'){if(k==='d')v.rd=t.value;else v.kg=t.value}else v.rows[+i][k]=t.value;drawCalc()}
const CF={brick:cBrick,plaster:cPlaster,conc:cConc,tile:cTile,steel:cSteel};
function calcCur(){const c=S.calc;return CF[c.type](c.v[c.type])}
function cfNum(k,label,v,ph){return'<div><label>'+label+'</label><input type="number" min="0" step="any" inputmode="decimal" data-cf="'+k+'" value="'+E(v[k])+'" placeholder="'+E(ph||'')+'"></div>'}
function cfSel(k,label,v,opts){return'<div><label>'+label+'</label><select data-cf="'+k+'">'+opts.map(o=>'<option value="'+E(o[0])+'"'+(String(v[k])===String(o[0])?' selected':'')+'>'+E(o[1])+'</option>').join('')+'</select></div>'}
function cfTh(k,uk,label,v){return'<div><label>'+label+'</label><div class="row" style="flex-wrap:nowrap"><input type="number" min="0" step="any" inputmode="decimal" data-cf="'+k+'" value="'+E(v[k])+'"><select data-cf="'+uk+'" style="flex:0 0 78px">'+['in','mm','ft','m'].map(u=>'<option'+(v[uk]===u?' selected':'')+'>'+u+'</option>').join('')+'</select></div></div>'}
function cForm(t,v){
  const u=UL(),a=AL();
  if(t==='steel')return sForm(v);
  if(t==='brick')return'<div class="g2">'+cfNum('L','Wall length ('+u+')',v,'10')+cfNum('H','Wall height ('+u+')',v,'10')+'</div><div class="g2">'+cfNum('n','No. of such walls',v)+cfTh('t','tu','Wall thickness',v)+'</div>'+cfNum('open','Deduct doors / windows ('+a+')',v)+
    cfSel('pr','Brick / block type',v,BR.map((b,i)=>[i,b.n]))+'<div class="g3">'+cfNum('bl','Length mm',v)+(BR[+v.pr].f?'<div><label>Width mm</label><input disabled value="= wall thickness"></div>':cfNum('bw','Width mm',v))+cfNum('bh','Height mm',v)+'</div>'+
    '<div class="g2">'+cfNum('j','Mortar joint mm',v)+cfSel('ratio','Mortar mix',v,RAT)+'</div><div class="g2">'+cfNum('wb','Brick wastage %',v)+cfNum('wm','Mortar wastage %',v)+'</div>';
  if(t==='plaster')return'<div class="g2">'+cfNum('L','Wall length ('+u+')',v,'10')+cfNum('H','Wall height ('+u+')',v,'10')+'</div><div class="g2">'+cfNum('n','No. of such walls',v)+cfSel('sides','Plaster on',v,[[1,'One side'],[2,'Both sides']])+'</div>'+
    '<div class="g2">'+cfNum('open','Deduct openings ('+a+')',v)+cfNum('direct','Or total area ('+a+')',v)+'</div>'+cfSel('pt','Work type',v,PL.map((p,i)=>[i,p.n]))+'<div class="g3">'+cfNum('th','Thickness mm',v)+cfSel('ratio','Mix',v,RAT)+cfNum('w','Wastage %',v)+'</div>';
  if(t==='conc')return cfSel('el','Element',v,EL.map((e,i)=>[i,e[0]]))+'<div class="g2">'+cfNum('L','Length ('+u+')',v)+cfNum('W','Width ('+u+')',v)+'</div><div class="g2">'+cfTh('D','du','Depth / thickness',v)+cfNum('n','Nos (same size)',v)+'</div>'+
    '<div class="g2">'+cfSel('grade','Concrete grade',v,GR.map((g,i)=>[i,g[0]+' ('+g[1]+')']))+cfNum('w','Wastage %',v)+'</div>';
  return'<div class="g2">'+cfNum('L','Length ('+u+')',v,'10')+cfNum('W','Width ('+u+')',v,'10')+'</div><div class="g2">'+cfNum('n','No. of such rooms',v)+cfSel('ts','Tile size',v,TS.map((x,i)=>[i,x[0]]))+'</div>'+
    '<div class="g2">'+cfNum('tl','Tile length mm',v)+cfNum('tw','Tile width mm',v)+'</div><div class="g2">'+cfNum('w','Tile wastage %',v)+cfNum('box','Tiles per box (optional)',v)+'</div>'+
    '<div class="g3">'+cfNum('bed','Bedding mm (0=skip)',v)+cfSel('ratio','Mix',v,RAT)+cfNum('wm','Mortar wastage %',v)+'</div>';
}
function vCalc(){
  const c=S.calc;if(!c.v)c.v=CD();
  const T=[['brick','🧱 Brick Work'],['plaster','🪣 Plastering'],['conc','🏗 Concrete'],['tile','🔲 Tiles'],['steel','⚙️ TMT Steel']];
  $('#view').innerHTML='<div class="card"><button class="g" data-act="ctlopen" style="width:100%">🧰 More civil calculators &amp; site tools →</button></div><div class="card"><div class="pr">'+T.map(x=>'<button data-act="ctype" data-t="'+x[0]+'" class="'+(c.type===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
  (c.type==='steel'?'':'<div class="pr"><button data-act="cunit" data-u="ft" class="'+(c.unit==='ft'?'on':'')+'">Feet</button><button data-act="cunit" data-u="m" class="'+(c.unit==='m'?'on':'')+'">Metres</button></div>'+
  '<label>Sand name (for estimate / voucher)</label><select data-cg="sand">'+['M-Sand','Sand'].map(x=>'<option'+(c.sand===x?' selected':'')+'>'+x+'</option>').join('')+'</select>')+
  '<div style="margin-top:6px">'+cForm(c.type,c.v[c.type])+'</div></div><div id="cres"></div><div id="cest"></div>';
  drawCalc();drawEst();
}
function fmtQ(r){return r.u==='Nos'?Math.ceil(r.q-1e-9).toLocaleString('en-IN'):r.u==='Bag'?r.q.toFixed(2):r.q.toFixed(1)}
function drawCalc(){drawCalc0();const b=$('#cres');if(b&&S.calc.type==='steel')b.insertAdjacentHTML('beforeend',steelRef(num(S.calc.v.steel.bar)||12))}
function drawCalc0(){
  const b=$('#cres');if(!b)return;const r=calcCur();
  if(!r){b.innerHTML='<div class="card mu">Enter the measurements above to see the quantities.</div>';return}
  b.innerHTML='<div class="card"><b>Material required</b>'+r.rows.map(x=>'<div class="rr"><span>'+E(x.n)+(x.hint?'<small>'+E(x.hint)+'</small>':'')+'</span><b>'+fmtQ(x)+' '+E(x.u)+'</b></div>').join('')+
  '<div class="mu" style="margin-top:8px">'+r.info.map(E).join('<br>')+'</div><button class="g" data-act="cadd" style="width:100%;margin-top:10px">➕ Add to estimate</button><div class="mu" style="margin-top:8px">'+E(r.note)+' This is an estimate – actual use varies with site conditions and workmanship.</div></div>';
}
function cfSet(t){
  const c=S.calc,v=c.v[c.type],k=t.dataset.cf;v[k]=t.value;let re=false;
  if(c.type==='brick'&&k==='pr'&&+t.value<BR.length-1){const p=BR[+t.value];v.bl=p.l;v.bh=p.h;if(p.w)v.bw=p.w;re=true}
  if(c.type==='plaster'&&k==='pt'&&+t.value<PL.length-1){const p=PL[+t.value];v.th=p.th;v.ratio=p.ratio;re=true}
  if(c.type==='tile'&&k==='ts'&&+t.value<TS.length-1){const p=TS[+t.value];v.tl=p[1];v.tw=p[2];re=true}
  if(re||k==='pr')vCalc();else drawCalc();
}
/* ---- estimate basket ---- */
function estLoad(){try{const x=JSON.parse(localStorage.getItem('nc_est')||'[]');if(Array.isArray(x))S.est=x}catch(e){}}
function estSave(){try{localStorage.setItem('nc_est',JSON.stringify(S.est))}catch(e){}}
function estAgg(){const m={};S.est.forEach(e=>e.items.forEach(i=>{const k=i.n+'|'+i.u;m[k]=m[k]||{n:i.n,u:i.u,q:0};m[k].q+=i.q}));return Object.values(m)}
function drawEst(){
  const b=$('#cest');if(!b)return;
  if(!S.est.length){b.innerHTML='<div class="card mu">📝 My estimate is empty. Calculate something and tap “Add to estimate” – the total of everything you add collects here and can become a voucher.</div>';return}
  b.innerHTML='<div class="card"><b>📝 My estimate – total to buy</b><div class="sc"><table><tr><th>Material</th><th class="r">Needed</th><th class="r">Buy</th><th>Unit</th></tr>'+
  estAgg().map(a=>'<tr><td>'+E(a.n)+'</td><td class="r">'+(a.u==='Nos'?Math.round(a.q):a.q.toFixed(1))+'</td><td class="r"><b>'+Math.ceil(a.q-1e-9)+'</b></td><td>'+E(a.u)+'</td></tr>').join('')+'</table></div>'+
  '<div style="margin-top:8px">'+S.est.map((e,i)=>'<div class="row sp" style="padding:5px 0;border-bottom:1px solid var(--ln)"><span class="mu">'+E(e.label)+'</span><button class="d" data-act="cestdel" data-i="'+i+'" style="flex:0;padding:4px 10px">✕</button></div>').join('')+'</div>'+
  '<div class="row" style="margin-top:10px"><button class="p" data-act="cestvou">🧾 Create voucher from this</button><button class="d" data-act="cestclr">Clear all</button></div></div>';
}
function estToVoucher(){
  const agg=estAgg();if(!agg.length)return;
  S.cur={date:today(),items:agg.map(a=>({n:a.n,u:a.u,q:String(Math.ceil(a.q-1e-9)),r:'',b:''})),pays:[],rem:'From estimate: '+S.est.map(e=>e.label).join('; ')};
  S.photos=[];S.tok++;go('form');note('Voucher filled from estimate – add site, vendor and rates');
}

