/* ===== Site Estimator (package vs client extras, BOQ, labour bill, profit) – admin only; data in sest/q_* ===== */
const ESX={db:()=>S.db,me:()=>S.me,dl:()=>S.dl,cache:()=>S.sest||(S.sest={}),
 del:id=>{try{S.db.collection('sest').doc(id).delete();delete (S.sest||{})[id]}catch(e){}},
 sites:()=>{try{return siteNames()}catch(e){return[]}},loc:n=>{try{return siteLoc(n)}catch(e){return''}},
 clients:()=>{try{return cnAll().filter(c=>c.group==='client')}catch(e){return[]}},
 async ai(kind){const t=ESQ.aiText(kind);if(!t.trim())return note('Nothing to review yet',1);const ti=kind==='L'?'Labour bill review':kind==='B'?'BOQ review':'Quotation review';
  const ask=kind==='L'?'Check this labour contractor bill: arithmetic, extra works that look missing or double-counted, rates that look too high or low for Tamil Nadu, and whether advances are handled properly.':kind==='B'?'Check this BOQ: quantities and material per unit area/volume that look unrealistic (cement bags per cft, steel kg per m3, bricks per sqft, plaster mortar, etc.), missing items for the scope, and unit mistakes.':'Check this extra-works quotation to a client: items that look missing, wrong quantities or units, margins that look too low or too high, arithmetic, and wording that could cause a dispute. Suggest 2-3 clarifications to ask the client.';
  note('AI is reviewing…');const r=await aiCall(sm=>sm(AIROLE+' '+ask+' Reply in Tamil with English technical terms, short bullet points, most important first.\n\n'+t.slice(0,7000),{cache:false}));if(r&&r.text)aiOut('✨ '+ti,r.text)}};
const ESQ=(function(){
"use strict";
var VERSION=2;
var UNITS=["sqft","rft","cft","litre","nos","ls"];
var DEPTS=["Civil","Electrical","Plumbing","Carpentry","Painting","Flooring","Fabrication","Others"];
var MATS={cement:["Cement","bags"],msand:["M-Sand","cft"],psand:["P-Sand (plaster)","cft"],j20:["20mm Jelly","cft"],j40:["40mm Jelly","cft"],steel:["Steel (TMT)","kg"],brick:["Bricks","nos"],block:["Solid blocks","nos"],putty:["Wall putty","kg"],primer:["Primer","litre"],paint:["Paint","litre"],tile:["Tiles","sqft"],wp:["Waterproofing chem.","sqft"]};
var BTYPES={exc:"Excavation",pcc:"PCC",rcc:"RCC",wall:"Brick / Block work",plaster:"Plastering",tile:"Tile flooring",paint:"Painting",wp:"Waterproofing"};
var PCC_MIX={"1:4:8":[1,4,8,"j40"],"1:5:10":[1,5,10,"j40"],"1:3:6":[1,3,6,"j20"],"1:2:4":[1,2,4,"j20"]};
var RCC_MIX={"M20 (1:1.5:3)":[1,1.5,3],"M25 (1:1:2)":[1,1,2],"M15 (1:2:4)":[1,2,4]};
var MEMBERS=["Footing","Column","Beam","Slab","Lintel / Sunshade","Staircase"];
var WALLS={"Brick 9\"":{t:0.75,brick:1,mix:6,lab:"brick9"},"Brick 4.5\"":{t:0.375,brick:1,mix:4,lab:"brick45"},"Block 8\"":{t:0.667,mix:6,lab:"block8"},"Block 6\"":{t:0.5,mix:6,lab:"block6"},"Block 4\"":{t:0.333,mix:6,lab:"block4"}};
var PLASTERS={"Internal 12mm (1:4)":{mm:12,mix:4,lab:"plInt"},"External 20mm (1:5)":{mm:20,mix:5,lab:"plExt"},"Ceiling 10mm (1:3)":{mm:10,mix:3,lab:"plCeil"},"Waterproof 15mm (1:3)":{mm:15,mix:3,lab:"plExt"}};

function I(dept,name,kind,unit,a,b,c,d){ /* upg: pkg,cFit,lFit ; add: cLM,cL,lab,mat */
 return kind==="upg"?{dept:dept,name:name,kind:kind,unit:unit,pkg:a,cFit:b||0,lFit:c||0}:{dept:dept,name:name,kind:kind,unit:unit,cLM:a,cL:b,lab:c,mat:d}}
function library(){return[
 I("Civil","Compound wall","add","rft",1800,450,350,1100),I("Civil","Setback flooring","add","sqft",110,35,28,60),I("Civil","PCC (3 inch)","add","sqft",75,20,15,45),
 I("Civil","Septic tank","add","nos",65000,15000,12000,40000),I("Civil","Sump","add","litre",12,3,2.5,7),I("Civil","Overhead tank","add","litre",14,4,3,8),
 I("Civil","Head room","add","sqft",1800,400,320,1100),I("Civil","Parapet wall (extra)","add","rft",650,180,140,380),I("Civil","Portico / Sit-out","add","sqft",1600,380,300,1000),
 I("Civil","Elevation work","add","sqft",350,120,90,180),I("Civil","Extra plastering","add","sqft",55,22,18,25),I("Civil","Terrace waterproofing","add","sqft",65,20,15,40),
 I("Civil","Weathering course","add","sqft",85,25,20,50),I("Civil","Rain water harvesting","add","nos",18000,5000,4000,11000),I("Civil","Car parking paver","add","sqft",95,25,20,60),
 I("Electrical","Modular switch","upg","nos",90,0,0),I("Electrical","Switch plate","upg","nos",150,0,0),I("Electrical","LED light fitting","upg","nos",350,0,0),
 I("Electrical","Ceiling fan","upg","nos",1800,150,100),I("Electrical","Distribution board (DB)","upg","nos",2500,0,0),I("Electrical","Wire brand (per point)","upg","nos",650,0,0),
 I("Electrical","Extra light point","add","nos",1100,350,250,650),I("Electrical","Extra power point 16A","add","nos",1600,450,300,1000),I("Electrical","AC point","add","nos",3500,800,600,2200),
 I("Electrical","Inverter wiring","add","ls",12000,3000,2500,7500),I("Electrical","CCTV point","add","nos",1200,350,250,700),
 I("Plumbing","Western closet (EWC)","upg","nos",6500,800,600),I("Plumbing","Wash basin","upg","nos",3000,600,450),I("Plumbing","Kitchen sink","upg","nos",4500,600,450),
 I("Plumbing","Tap / faucet","upg","nos",900,150,100),I("Plumbing","Shower set","upg","nos",2200,300,200),I("Plumbing","Health faucet","upg","nos",600,100,80),
 I("Plumbing","Concealed diverter","upg","nos",4500,800,600),I("Plumbing","Water tank (per litre)","upg","litre",8,0,0),
 I("Plumbing","Extra plumbing point","add","nos",1500,400,300,900),I("Plumbing","Geyser point","add","nos",2200,500,400,1400),I("Plumbing","Washing machine point","add","nos",1800,450,350,1100),
 I("Plumbing","Solar heater line","add","ls",8000,2500,2000,5000),
 I("Carpentry","Main door","upg","nos",28000,1500,1200),I("Carpentry","Bedroom door","upg","nos",9500,800,600),I("Carpentry","Toilet door (PVC/WPC)","upg","nos",4500,500,400),
 I("Carpentry","Window","upg","sqft",450,40,30),I("Carpentry","Door hardware set","upg","nos",1500,200,150),
 I("Carpentry","Wardrobe","add","sqft",1400,450,350,900),I("Carpentry","Modular kitchen","add","rft",9000,2500,2000,6000),I("Carpentry","Loft","add","sqft",650,220,180,400),
 I("Carpentry","TV unit","add","sqft",1200,400,300,750),I("Carpentry","Pooja unit","add","ls",25000,7000,5500,16000),
 I("Painting","Interior paint","upg","sqft",18,0,0),I("Painting","Exterior paint","upg","sqft",22,0,0),I("Painting","Wood polish","upg","sqft",90,0,0),
 I("Painting","Texture paint","add","sqft",85,30,22,50),I("Painting","Extra putty coat","add","sqft",12,5,4,7),I("Painting","Exterior WP coating","add","sqft",30,10,8,18),
 I("Flooring","Granite flooring","upg","sqft",110,0,0),I("Flooring","Kitchen granite top","upg","rft",1500,0,0),I("Flooring","Staircase granite","upg","sqft",140,0,0),
 I("Flooring","Marble flooring","upg","sqft",150,0,0),I("Flooring","Wooden flooring","add","sqft",280,60,45,200),I("Flooring","Extra skirting","add","rft",90,30,25,50),
 I("Fabrication","Window grill","upg","sqft",220,0,0),I("Fabrication","Main gate","upg","sqft",450,0,0),I("Fabrication","Staircase railing","upg","rft",650,0,0),
 I("Fabrication","Terrace roofing sheet","add","sqft",220,60,45,150),I("Fabrication","Safety door grill","add","nos",12000,2500,2000,8000),I("Fabrication","Balcony railing","add","rft",1400,350,280,900)
];}
function boqDefaults(){return{
 mat:{cement:420,msand:65,psand:75,j20:55,j40:50,steel:68,brick:9,block:38,putty:22,primer:220,paint:300,tile:60,wp:45},
 lab:{exc:15,pcc:25,rcc:45,bb:10,cent:30,brick9:32,brick45:22,block8:28,block6:24,block4:20,plInt:22,plExt:28,plCeil:26,tile:35,paint:12,wp:15},
 k:{dryConc:1.54,dryMortar:1.33,bagCft:1.226,brickPerCft:12.5,blockPerSqft:1.1,brickMortar:0.30,blockMortar:0.12,wallWaste:5,tileBedMm:25,tileWaste:5,paintCov:120,primerCov:120,puttyKg:0.067,
  steel:{"Footing":80,"Column":180,"Beam":150,"Slab":90,"Lintel / Sunshade":110,"Staircase":100}}
};}
function defaults(){return{
 v:VERSION,savedAt:0,
 company:{name:"Your Company Name",phone:"",address:"",terms:"1. Rates valid for 30 days.\n2. Work starts after advance confirmation.\n3. Any change in drawing / specification will be charged extra."},
 rates:{basement:{pkgFt:4,cRate:180,lRate:45,mRate:110},tile:{pkgFloor:40,pkgWall:40,pkgWallHt:7,wastage:5,cLay:45,lLay:35},labourSqft:350,items:library(),boq:boqDefaults()},
 projects:[],cur:null
};}
function fill(t,d){for(var k in d){if(t[k]===undefined)t[k]=JSON.parse(JSON.stringify(d[k]));else if(d[k]&&typeof d[k]==="object"&&!Array.isArray(d[k])&&typeof t[k]==="object")fill(t[k],d[k])}return t}
function migrate(s){if(!s)return s;var D=defaults();
 if(!s.v||s.v<2){var names={};(s.rates.items||[]).forEach(function(x){x.dept=x.dept||"Civil";x.kind=x.kind||"add";names[x.name]=1});
  library().forEach(function(x){if(!names[x.name])s.rates.items.push(x)});
  (s.projects||[]).forEach(function(p){(p.items||[]).forEach(function(it){it.dept=it.dept||"Civil";it.kind=it.kind||"add"})});s.v=VERSION}
 fill(s,D);fill(s.rates,D.rates);(s.projects||[]).forEach(function(p){if(!p.boq)p.boq=[];if(p.boqMargin==null)p.boqMargin=15});return s}
function uid(){return Math.random().toString(36).slice(2,9)}
function newProject(n){var R=S.rates;return{
 id:uid(),client:{name:"",phone:"",site:"Site "+n,location:"",date:today()},
 pkg:{name:"Basic Package",rate:"",area:""},matMargin:0,credit:true,gst:0,discount:0,boqMargin:15,
 base:{on:true,hp:R.basement.pkgFt,hc:5,area:"",cRate:R.basement.cRate,lRate:R.basement.lRate,mRate:R.basement.mRate},
 tiles:[],items:[],boq:[],
 lab:{name:"",phone:"",rate:R.labourSqft,areas:[{label:"Ground floor",sqft:""}],autoBase:true,autoTiles:true,items:[],adv:[]}
};}

/* ---------- state ---------- */
var S=null,draftNote="",dirtyFlag=false,tab="project",DL=null,DP={},DR=0,saveT=0;
var HOST=document.createElement("div");var SR=HOST.attachShadow({mode:"open"});
function P(){for(var i=0;i<S.projects.length;i++)if(S.projects[i].id===S.cur)return S.projects[i];S.cur=S.projects[0].id;return S.projects[0]}

/* ---------- helpers ---------- */
function num(v){v=parseFloat(v);return isFinite(v)?v:0}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function rs(n){var neg=n<0;n=Math.round(Math.abs(n));return(neg?"− ":"")+"₹"+n.toLocaleString("en-IN")}
function rsP(n){var neg=n<0;n=Math.round(Math.abs(n));return(neg?"-":"")+"Rs. "+n.toLocaleString("en-IN")}
function q2(n){return(Math.round(n*100)/100).toLocaleString("en-IN")}
function q1(n){return(Math.round(n*10)/10).toLocaleString("en-IN")}
function root(k){return k==="P"?P():k==="R"?S.rates:S.company}
function setPath(path,val){var a=path.split("."),o=root(a.shift());for(var i=0;i<a.length-1;i++)o=o[a[i]];o[a[a.length-1]]=val}
function getPath(path){var a=path.split("."),o=root(a.shift());for(var i=0;i<a.length;i++){if(o==null)return"";o=o[a[i]]}return o}
function inp(path,label,o){o=o||{};var v=getPath(path);var t=o.text?'type="text"':'type="number" inputmode="decimal" step="any"';
 return'<label class="f'+(o.cls?" "+o.cls:"")+'"><span>'+label+'</span><input '+t+' data-p="'+path+'" value="'+esc(v)+'" placeholder="'+esc(o.ph||"")+'"></label>'}
function sel(path,label,opts){var v=getPath(path);return'<label class="f"><span>'+label+'</span><select data-p="'+path+'" data-rr="1">'+opts.map(function(x){return'<option'+(x==v?" selected":"")+'>'+esc(x)+'</option>'}).join("")+'</select></label>'}
function seg(path,opts){var v=getPath(path);return'<span class="seg">'+opts.map(function(x){return'<button data-act="seg" data-path="'+path+'" data-val="'+x[0]+'" class="'+(v===x[0]?"on":"")+'">'+x[1]+'</button>'}).join("")+'</span>'}
function chk(path,label){return'<label class="chk"><input type="checkbox" data-p="'+path+'" data-rr="1"'+(getPath(path)?" checked":"")+'> '+label+'</label>'}
function o(key,cls){return'<span class="o '+(cls||"")+'" data-o="'+key+'">–</span>'}

/* ---------- calculations ---------- */
function qtyOf(it){var L=num(it.L),B=num(it.B),D=num(it.D),n=it.n===""||it.n==null?1:num(it.n);var has=L||B||D;
 if(it.unit==="ls")return 1;if(it.unit==="nos")return it.n!==""&&it.n!=null?n:num(it.qty);
 if(!has)return num(it.qty);
 if(it.unit==="rft")return L*n;if(it.unit==="sqft")return L*B*n;if(it.unit==="cft")return L*B*D*n;if(it.unit==="litre")return L*B*D*28.3168*n;return num(it.qty)}
/* package vs client variant: pa/ca = package & client qty */
function variant(pa,ca,pkg,sel,w,mk,mode,credit,cFit,lFit,cX,lX){var ex=Math.max(0,ca-pa),pkgVal=pa*pkg*(1+w),selCost=ca*sel*(1+w);
 var lab=ex*cFit+ca*cX,labPay=ex*lFit+ca*lX,matCharge,cost;
 if(mode==="L"){matCharge=credit?-pkgVal:0;cost=-pkgVal+labPay}else{matCharge=selCost*mk-pkgVal;cost=selCost-pkgVal+labPay}
 return{pa:pa,ca:ca,ex:ex,req:ca*(1+w),matCharge:matCharge,lab:lab,charge:matCharge+lab,cost:cost,labPay:labPay}}
function calcTile(t,p){var pa,ca;
 if(t.kind==="floor"){var a=Math.max(0,num(t.L)*num(t.W)-num(t.ded));pa=t.pkgInc===false?0:a;ca=a}
 else{var per=num(t.per)||2*(num(t.L)+num(t.W));pa=t.pkgInc===false?0:Math.max(0,per*num(t.hp)-num(t.ded));ca=Math.max(0,per*num(t.hc)-num(t.ded))}
 return variant(pa,ca,num(t.pkg),num(t.sel),num(t.wastage)/100,1+num(p.matMargin)/100,t.mode,p.credit,num(t.cLay),num(t.lLay),num(t.xLay),num(t.xLay))}
function calcItem(it,p){if(it.kind==="upg"){var ca=num(it.cq),pa=it.pq===""||it.pq==null?ca:num(it.pq);
  var r=variant(pa,ca,num(it.pkg),num(it.sel),0,1+num(p.matMargin)/100,it.mode,p.credit,num(it.cFit),num(it.lFit),num(it.cX),num(it.lX));r.q=ca;return r}
 var q=qtyOf(it),rate=it.mode==="L"?num(it.cL):num(it.cLM);return{q:q,rate:rate,charge:q*rate,cost:q*(num(it.lab)+(it.mode==="L"?0:num(it.mat))),labPay:q*num(it.lab)}}
/* BOQ */
function boqDims(r){var a=num(r.a),b=num(r.b),c=num(r.c);
 if(r.type==="pcc")return[a,b,c/12];
 if(r.type==="rcc"){var m=r.mem;if(m==="Column"||m==="Beam"||m==="Lintel / Sunshade")return[a/12,b/12,c];if(m==="Slab"||m==="Staircase")return[a,b,c/12];return[a,b,c]}
 return[a,b,c]}
function boqLabels(r){if(r.type==="exc")return["Length ft","Breadth ft","Depth ft"];if(r.type==="pcc")return["Length ft","Breadth ft","Thickness inch"];
 if(r.type==="rcc"){var m=r.mem;if(m==="Column")return["Width inch","Depth inch","Height ft"];if(m==="Beam"||m==="Lintel / Sunshade")return["Width inch","Depth inch","Length ft"];if(m==="Slab")return["Length ft","Breadth ft","Thickness inch"];if(m==="Staircase")return["Inclined length ft","Width ft","Waist inch"];return["Length ft","Breadth ft","Depth ft"]}
 if(r.type==="wall"||r.type==="plaster"||r.type==="paint")return["Length ft","Height ft"];return["Length ft","Breadth ft"]}
function mixQty(M,dry,c,s,a,sand,agg){var t=c+s+(a||0),K=S.rates.boq.k;M.cement=(M.cement||0)+dry*c/t/num(K.bagCft);M[sand]=(M[sand]||0)+dry*s/t;if(a)M[agg]=(M[agg]||0)+dry*a/t}
function calcBoq(r,p){var B=S.rates.boq,K=B.k,M={},n=r.n===""||r.n==null?1:num(r.n),d=boqDims(r),lab=0,extra=0,q,unit,steel=0,sh=0,info="";
 var vol=d[0]*d[1]*d[2]*n,area=Math.max(0,d[0]*d[1]*n-num(r.ded));
 switch(r.type){
 case"exc":q=num(r.q)||vol;unit="cft";lab=q*num(r.lab);break;
 case"pcc":q=num(r.q)||vol;unit="cft";var m=PCC_MIX[r.mix]||PCC_MIX["1:4:8"];mixQty(M,q*num(K.dryConc),m[0],m[1],m[2],"msand",m[3]);lab=q*num(r.lab);break;
 case"rcc":q=num(r.q)||vol;unit="cft";var g=RCC_MIX[r.mix]||RCC_MIX["M20 (1:1.5:3)"];mixQty(M,q*num(K.dryConc),g[0],g[1],g[2],"msand","j20");
  steel=q/35.3147*num(r.kgm);M.steel=steel;var mm=r.mem;
  if(num(r.sh))sh=num(r.sh);else if(mm==="Slab")sh=d[0]*d[1]*n;else if(mm==="Staircase")sh=d[0]*d[1]*n*1.25;else if(mm==="Column"||mm==="Footing")sh=2*(d[0]+d[1])*d[2]*n;else sh=(d[0]+2*d[1])*d[2]*n;
  lab=q*num(r.lab)+steel*num(r.bb)+sh*num(r.cent);info="Shuttering "+q1(sh)+" sqft";break;
 case"wall":q=num(r.q)||area;unit="sqft";var W=WALLS[r.wt]||WALLS["Brick 9\""],wv=q*W.t,ws=1+num(K.wallWaste)/100;
  if(W.brick){M.brick=wv*num(K.brickPerCft)*ws;mixQty(M,wv*num(K.brickMortar),1,W.mix,0,"msand")}else{M.block=q*num(K.blockPerSqft)*ws;mixQty(M,wv*num(K.blockMortar),1,W.mix,0,"msand")}
  lab=q*num(r.lab);info=q1(wv)+" cft masonry";break;
 case"plaster":q=num(r.q)||area;unit="sqft";var PL=PLASTERS[r.pt]||PLASTERS["Internal 12mm (1:4)"];mixQty(M,q*PL.mm/304.8*num(K.dryMortar),1,PL.mix,0,"psand");lab=q*num(r.lab);break;
 case"tile":q=num(r.q)||area;unit="sqft";var tw=1+num(r.w)/100;M.tile=q*tw;extra=M.tile*num(r.rate);mixQty(M,q*num(K.tileBedMm)/304.8*num(K.dryMortar),1,4,0,"msand");lab=q*num(r.lab);break;
 case"paint":q=num(r.q)||area;unit="sqft";M.paint=q*num(r.coats||2)/num(K.paintCov);M.primer=q/num(K.primerCov);if(r.putty)M.putty=q*num(K.puttyKg);lab=q*num(r.lab);
  extra=M.paint*num(r.rate);break;
 case"wp":q=num(r.q)||area;unit="sqft";M.wp=q;lab=q*num(r.lab);break}
 var mat=extra;for(var k in M){if(k==="tile"||(k==="paint"&&r.type==="paint"))continue;mat+=M[k]*num(B.mat[k])}
 var cost=(r.mode==="L"?0:mat)+lab,charge=cost*(1+num(p.boqMargin)/100);
 return{q:q,unit:unit,M:M,mat:mat,lab:lab,cost:cost,charge:r.toClient===false?0:charge,rawCharge:charge,info:info}}
function compute(){var p=P(),out={},c={tiles:[],items:[],labItems:[],boq:[],dept:{}};
 var b=p.base,bx=Math.max(0,num(b.hc)-num(b.hp)),bq=bx*num(b.area);
 c.base={ft:bx,q:bq,charge:b.on?bq*num(b.cRate):0,lab:b.on?bq*num(b.lRate):0,mat:b.on?bq*num(b.mRate):0};
 out["b.ft"]=q2(bx)+" ft";out["b.q"]=q2(bq);out["b.amt"]=rs(c.base.charge);
 var tT=0;p.tiles.forEach(function(t,i){var r=calcTile(t,p);c.tiles.push(r);tT+=r.charge;
  out["t"+i+".pa"]=q2(r.pa);out["t"+i+".ca"]=q2(r.ca);out["t"+i+".ex"]=q2(r.ex);out["t"+i+".req"]=q2(r.req);out["t"+i+".mat"]=rs(r.matCharge);out["t"+i+".lab"]=rs(r.lab);out["t"+i+".amt"]=rs(r.charge)});
 c.tileTotal=tT;
 var iT=0;p.items.forEach(function(it,i){var r=calcItem(it,p);c.items.push(r);iT+=r.charge;c.dept[it.dept]=(c.dept[it.dept]||0)+r.charge;
  out["i"+i+".amt"]=rs(r.charge);if(it.kind==="upg"){out["i"+i+".ex"]=q2(r.ex);out["i"+i+".mat"]=rs(r.matCharge);out["i"+i+".lab"]=rs(r.lab)}else{out["i"+i+".q"]=q2(r.q);out["i"+i+".r"]=rs(r.rate)}});
 c.itemTotal=iT;
 var bT=0,bC=0,AG={};p.boq.forEach(function(r,i){var x=calcBoq(r,p);c.boq.push(x);bT+=x.charge;bC+=x.cost;for(var k in x.M){AG[k]=(AG[k]||0)+x.M[k]}
  out["B"+i+".q"]=q2(x.q)+" "+x.unit;out["B"+i+".mat"]=rs(x.mat);out["B"+i+".lab"]=rs(x.lab);out["B"+i+".amt"]=rs(x.rawCharge);out["B"+i+".m"]=matLine(x.M)+(x.info?" · "+x.info:"")});
 c.boqTotal=bT;c.boqCost=bC;c.agg=AG;
 c.sub=c.base.charge+tT+iT+bT;c.disc=num(p.discount);c.taxable=c.sub-c.disc;c.gst=c.taxable*num(p.gst)/100;c.total=c.taxable+c.gst;
 out["pkgval"]=rs(num(p.pkg.rate)*num(p.pkg.area));out["q.base"]=rs(c.base.charge);out["q.tiles"]=rs(tT);out["q.boq"]=rs(bT);out["q.sub"]=rs(c.sub);out["q.disc"]=rs(-c.disc);out["q.gst"]=rs(c.gst);out["q.total"]=rs(c.total);
 DEPTS.forEach(function(dn){out["q.d."+dn]=rs(c.dept[dn]||0)});
 var bm=0,bl=0;c.boq.forEach(function(x,i){bm+=p.boq[i].mode==="L"?0:x.mat;bl+=x.lab});out["BQ.mat"]=rs(bm);out["BQ.lab"]=rs(bl);out["BQ.cost"]=rs(bC);out["BQ.cli"]=rs(bT);
 /* labour */
 var L=p.lab,area=0;L.areas.forEach(function(a){area+=num(a.sqft)});c.lArea=area;c.lBase=area*num(L.rate);
 var auto=[];if(L.autoBase&&b.on&&bq>0)auto.push({name:"Basement extra height ("+q2(bx)+" ft)",unit:"sqft·ft",q:bq,rate:num(b.lRate),amt:c.base.lab});
 if(L.autoTiles)p.tiles.forEach(function(t,i){var r=c.tiles[i];if(r.labPay>0)auto.push({name:"Tiles – "+(t.room||"Room")+(r.ex>0?" (extra "+q2(r.ex)+" sqft)":" (large tile)"),unit:"sqft",q:r.ex||r.ca,rate:r.ex?num(t.lLay):num(t.xLay),amt:r.labPay})});
 p.items.forEach(function(it,i){var r=c.items[i];if(it.toLab&&r.labPay>0)auto.push({name:(it.name||"Item")+(it.kind==="upg"?" (fitting)":""),unit:it.unit,q:it.kind==="upg"?(r.ex||r.ca):r.q,rate:it.kind==="upg"?r.labPay/((r.ex||r.ca)||1):num(it.lab),amt:r.labPay})});
 p.boq.forEach(function(r,i){var x=c.boq[i];if(r.toLab!==false&&x.lab>0)auto.push({name:"BOQ – "+(r.label||BTYPES[r.type]),unit:x.unit,q:x.q,rate:x.lab/(x.q||1),amt:x.lab})});
 c.auto=auto;var aT=0;auto.forEach(function(a){aT+=a.amt});c.autoTotal=aT;
 var mT=0;L.items.forEach(function(it,i){var q=qtyOf(it),a=q*num(it.rate);c.labItems.push({q:q,amt:a});mT+=a;out["l"+i+".q"]=q2(q);out["l"+i+".amt"]=rs(a)});c.manTotal=mT;
 var adv=0;L.adv.forEach(function(a){adv+=num(a.amt)});c.adv=adv;c.lGross=c.lBase+aT+mT;c.lNet=c.lGross-adv;
 out["L.area"]=q2(area)+" sqft";out["L.base"]=rs(c.lBase);out["L.auto"]=rs(aT);out["L.man"]=rs(mT);out["L.gross"]=rs(c.lGross);out["L.adv"]=rs(-adv);out["L.net"]=rs(c.lNet);
 c.out=out;return c}
function matLine(M){var s=[];for(var k in MATS)if(M[k])s.push(MATS[k][0].replace(/ \(.*\)/,"")+" "+q1(M[k])+" "+MATS[k][1]);return s.join(" · ")||"No material"}

/* ---------- rendering ---------- */
function render(){var p=P(),c=compute();
 var h='<header><div class="row1"><h1>Site Estimator<small>'+esc(S.company.name)+'</small></h1><button class="save'+(dirtyFlag?"":" clean")+'" data-act="save">'+(dirtyFlag?"● Save":"Saved")+'</button></div>'+
 '<div class="row2"><select data-act="pick">'+S.projects.map(function(x){return'<option value="'+x.id+'"'+(x.id===S.cur?" selected":"")+'>'+esc((x.client.site||"Site")+(x.client.name?" · "+x.client.name:""))+'</option>'}).join("")+'</select>'+
 '<button class="hb" data-act="newp">+ New</button><button class="hb" data-act="dup">Copy</button><button class="hb" data-act="delp">Delete</button></div></header>';
 var tabs=[["project","Project"],["client","Client Quote"],["boq","BOQ"],["labour","Labour"],["profit","Profit"],["rates","Rates"]];
 h+='<nav>'+tabs.map(function(t){return'<button data-act="tab" data-val="'+t[0]+'" class="'+(tab===t[0]?"on":"")+'">'+t[1]+'</button>'}).join("")+'</nav><main>';
 if(draftNote)h+='<div class="banner">'+draftNote+'</div>';
 h+=({project:vProject,client:vClient,boq:vBoq,labour:vLabour,profit:vProfit,rates:vRates})[tab](p,c);
 h+='</main>';
 if(tab==="client")h+='<div class="bar"><div class="grow"><div class="lbl">Client quotation total</div><div class="val" data-o="q.total"></div></div><button class="btn p" data-act="pdfQ">PDF</button><button class="btn" data-act="txtQ">Text</button><button class="btn" data-act="aiQ">✨ AI</button></div>';
 if(tab==="boq")h+='<div class="bar"><div class="grow"><div class="lbl">BOQ cost (material + labour)</div><div class="val" data-o="BQ.cost"></div></div><button class="btn p" data-act="pdfB">PDF</button><button class="btn" data-act="txtB">Text</button><button class="btn" data-act="aiB">✨ AI</button></div>';
 if(tab==="labour")h+='<div class="bar"><div class="grow"><div class="lbl">Balance payable to labour</div><div class="val" data-o="L.net"></div></div><button class="btn p" data-act="pdfL">PDF</button><button class="btn" data-act="txtL">Text</button><button class="btn" data-act="aiL">✨ AI</button></div>';
 R0.innerHTML=h;recalc(c)}
function recalc(c){c=c||compute();var els=R0.querySelectorAll("[data-o]");for(var i=0;i<els.length;i++){var k=els[i].getAttribute("data-o");if(k in c.out)els[i].textContent=c.out[k]}
 R0.querySelectorAll("[data-neg]").forEach(function(el){var k=el.getAttribute("data-neg");el.classList.toggle("neg",/−/.test(c.out[k]||""))})}

function vProject(p){
 return'<div class="card"><h2>Client & site</h2><div class="g g2" style="margin-bottom:8px"><label class="f"><span>Pick site (from Masters)</span><select data-act="pickSite"><option value="">— choose —</option>'+ESX.sites().map(function(s){return'<option>'+esc(s)+'</option>'}).join("")+'</select></label><label class="f"><span>Pick client (from Contacts)</span><select data-act="pickClient"><option value="">— choose —</option>'+ESX.clients().map(function(c,i){return'<option value="'+i+'">'+esc(c.name)+'</option>'}).join("")+'</select></label></div><div class="g">'+inp("P.client.name","Client name",{text:1})+inp("P.client.phone","Phone",{text:1})+inp("P.client.site","Site no. / name",{text:1})+inp("P.client.location","Location",{text:1})+'<label class="f"><span>Date</span><input type="date" data-p="P.client.date" value="'+esc(p.client.date)+'"></label></div></div>'+
 '<div class="card"><h2>Package</h2><div class="g">'+inp("P.pkg.name","Package name",{text:1})+inp("P.pkg.rate","Package rate ₹/sqft")+inp("P.pkg.area","Built-up area sqft")+'</div><p class="note">Package value (for reference): <b class="o" data-o="pkgval"></b>. The quotation only shows the <b>extra</b> over this package.</p></div>'+
 '<div class="card"><h2>Quotation settings</h2><div class="g">'+inp("P.matMargin","Margin on upgraded material %")+inp("P.boqMargin","Margin on BOQ items %")+inp("P.discount","Discount ₹")+inp("P.gst","GST %")+'</div>'+chk("P.credit","When client supplies material (Labour only), deduct the package material allowance from the quote")+'</div>'+
 '<div class="card"><h2>Company details <span class="tag">all sites</span></h2><div class="g">'+inp("C.name","Company name",{text:1})+inp("C.phone","Phone",{text:1})+inp("C.address","Address",{text:1})+'</div><label class="f" style="margin-top:8px"><span>Terms printed on quotation</span><textarea rows="4" data-p="C.terms">'+esc(S.company.terms)+'</textarea></label></div>'}

function vClient(p,c){var h='';
 h+='<div class="sec">A · Basement height</div><div class="card"><h2>Basement extra height<span class="sp"></span>'+seg("P.base.on",[[true,"On"],[false,"Off"]])+'</h2>';
 if(p.base.on)h+='<div class="g g2">'+inp("P.base.hp","Package height (ft)")+inp("P.base.hc","Client wants (ft)")+inp("P.base.area","Plinth area sqft")+inp("P.base.cRate","Client ₹ / sqft / ft")+'</div><details class="more"><summary>Cost rates (labour & material)</summary><div class="g g2">'+inp("P.base.lRate","Labour ₹ / sqft / ft")+inp("P.base.mRate","Material cost ₹ / sqft / ft")+'</div></details><div class="res">Extra: <b>'+o("b.ft")+'</b> Qty: <b>'+o("b.q")+'</b> sqft·ft<span class="amt">'+o("b.amt")+'</span></div>';
 h+='</div>';
 h+='<div class="sec">B · Tiles (room-wise)</div><div class="chips">'+[["Hall","floor"],["Kitchen","floor"],["Bedroom","floor"],["Toilet","floor"],["Toilet wall","wall"],["Kitchen wall","wall"],["Staircase","floor"],["Sit-out","floor"]].map(function(x){return'<button class="btn sm" data-act="addTile" data-val="'+x[0]+'|'+x[1]+'">+ '+x[0]+'</button>'}).join("")+'</div>';
 if(!p.tiles.length)h+='<p class="note">Floor = L × W. Wall = perimeter × height (package 7 ft vs client height).</p>';
 p.tiles.forEach(function(t,i){var P_="P.tiles."+i+".";
  h+='<div class="item"><div class="top">'+inp(P_+"room","Room",{text:1})+seg(P_+"kind",[["floor","Floor"],["wall","Wall"]])+'<button class="x" data-act="del" data-val="tiles|'+i+'">×</button></div>';
  h+='<div style="margin-bottom:8px">'+seg(P_+"mode",[["LM","Labour + Material"],["L","Labour only"]])+'</div><div class="g g2">'+inp(P_+"L","Length ft")+inp(P_+"W","Width ft");
  if(t.kind==="wall")h+=inp(P_+"per","Perimeter rft (optional)",{ph:"auto 2×(L+W)"})+inp(P_+"hp","Package height ft")+inp(P_+"hc","Client height ft");
  h+=inp(P_+"ded","Deduct door/window sqft")+inp(P_+"pkg","Package rate ₹/sqft")+inp(P_+"sel","Selected tile ₹/sqft")+inp(P_+"size","Tile size / brand",{text:1,ph:"2×2, Kajaria"})+'</div>';
  h+='<details class="more"><summary>Laying & wastage</summary><div class="g g2">'+inp(P_+"wastage","Wastage %")+inp(P_+"cLay","Client laying ₹/sqft (extra area)")+inp(P_+"lLay","Labour pay ₹/sqft (extra area)")+inp(P_+"xLay","Large-tile extra ₹/sqft (all area)")+'</div>'+chk(P_+"pkgInc","This area is included in the package")+'</details>';
  h+='<div class="res">Pkg <b>'+o("t"+i+".pa")+'</b> Client <b>'+o("t"+i+".ca")+'</b> Extra <b>'+o("t"+i+".ex")+'</b> sqft · Buy <b>'+o("t"+i+".req")+'</b> sqft<br>Material '+o("t"+i+".mat")+' · Labour '+o("t"+i+".lab")+'<span class="amt" data-neg="t'+i+'.amt">'+o("t"+i+".amt")+'</span></div></div>'});
 h+='<div class="sec">C · Department-wise upgrades & add-ons</div><p class="note"><b>Upgrade</b> = package item vs client-selected item (switch, closet, door…). <b>Add-on</b> = work not in the package.</p>'+itemPicker("addItem",true);
 DEPTS.forEach(function(dn){var idx=[];p.items.forEach(function(it,i){if(it.dept===dn)idx.push(i)});if(!idx.length)return;
  h+='<div class="dept">'+dn+'<span data-o="q.d.'+dn+'"></span></div>';
  idx.forEach(function(i){var it=p.items[i],P_="P.items."+i+".";
   h+='<div class="item"><div class="top">'+inp(P_+"name",(it.kind==="upg"?"Upgrade":"Add-on")+" · "+it.dept,{text:1})+'<button class="x" data-act="del" data-val="items|'+i+'">×</button></div><div style="margin-bottom:8px">'+seg(P_+"mode",[["LM","Labour + Material"],["L","Labour only"]])+'</div>';
   if(it.kind==="upg"){
    h+='<div class="g g2">'+inp(P_+"pq","Package qty",{ph:"same as client"})+inp(P_+"cq","Client qty ("+it.unit+")")+inp(P_+"pkg","Package rate ₹/"+it.unit)+inp(P_+"sel","Selected rate ₹/"+it.unit)+inp(P_+"brand","Brand / model",{text:1,ph:"e.g. Legrand Myrius"})+sel(P_+"dept","Department",DEPTS)+'</div>';
    h+='<details class="more"><summary>Fitting charges & labour bill</summary><div class="g g2">'+inp(P_+"cFit","Client fitting ₹ / extra "+it.unit)+inp(P_+"lFit","Labour pay ₹ / extra "+it.unit)+inp(P_+"cX","Client extra fitting ₹ / every "+it.unit)+inp(P_+"lX","Labour extra ₹ / every "+it.unit)+'</div>'+chk(P_+"toLab","Add fitting charges to the labour bill")+'</details>';
    h+='<div class="res">Extra qty <b>'+o("i"+i+".ex")+'</b> · Material '+o("i"+i+".mat")+' · Fitting '+o("i"+i+".lab")+'<span class="amt" data-neg="i'+i+'.amt">'+o("i"+i+".amt")+'</span></div></div>';
   }else{
    h+=dims(P_,it)+'<div class="g g2" style="margin-top:8px">'+inp(P_+"cLM","Client rate L+M ₹")+inp(P_+"cL","Client rate L only ₹")+sel(P_+"dept","Department",DEPTS)+'</div><details class="more"><summary>Our cost & labour bill</summary><div class="g g2">'+inp(P_+"lab","Labour pay ₹/"+it.unit)+inp(P_+"mat","Material cost ₹/"+it.unit)+'</div>'+chk(P_+"toLab","Add this to the labour bill")+'</details>'+
    '<div class="res">Qty <b>'+o("i"+i+".q")+'</b> '+esc(it.unit)+' × <b>'+o("i"+i+".r")+'</b><span class="amt">'+o("i"+i+".amt")+'</span></div></div>'}
  })});
 if(p.boq.length)h+='<div class="sec">D · BOQ-based items</div><div class="card"><p class="note" style="margin-top:0">From the BOQ tab (cost + '+num(p.boqMargin)+'% margin). Untick "Show in client quote" there to leave one out.</p><div class="res" style="border:0;margin:0;padding:0">BOQ items<span class="amt">'+o("q.boq")+'</span></div></div>';
 h+='<div class="sec">Summary</div><div class="card"><table class="tot"><tr><td>Basement extra height</td><td data-o="q.base"></td></tr><tr><td>Tiles upgrade / extra</td><td data-o="q.tiles"></td></tr>';
 DEPTS.forEach(function(dn){if(c.dept[dn]!==undefined)h+='<tr><td>'+dn+'</td><td data-o="q.d.'+dn+'"></td></tr>'});
 if(p.boq.length)h+='<tr><td>BOQ items</td><td data-o="q.boq"></td></tr>';
 h+='<tr class="sub"><td>Sub total</td><td data-o="q.sub"></td></tr><tr class="sub"><td>Discount</td><td data-o="q.disc"></td></tr><tr class="sub"><td>GST '+num(p.gst)+'%</td><td data-o="q.gst"></td></tr><tr class="big"><td>Total extra to client</td><td data-o="q.total"></td></tr></table></div>';
 return h}
function itemPicker(act,withCustom){var h='<div class="addrow" style="margin-bottom:10px"><select id="pre_'+act+'">';
 if(!withCustom)h+='<option value="">Custom work…</option>';
 DEPTS.forEach(function(dn){var opts=S.rates.items.map(function(x,i){return x.dept===dn&&(withCustom||x.kind==="add")?'<option value="i:'+i+'">'+(withCustom?(x.kind==="upg"?"⇄ ":"+ "):"")+esc(x.name)+' ('+x.unit+')</option>':""}).join("");
  if(withCustom)opts+='<option value="cu:'+dn+'">⇄ Custom upgrade…</option><option value="ca:'+dn+'">+ Custom add-on…</option>';if(opts)h+='<optgroup label="'+dn+'">'+opts+'</optgroup>'});
 return h+'</select><button class="btn p" data-act="'+act+'">+ Add</button></div>'}
function dims(P_,it){var u=it.unit,h='<div class="g g2">'+sel(P_+"unit","Unit",UNITS);
 if(u==="ls")return h+'</div><p class="note">Lump sum: qty = 1, enter amount as rate.</p>';
 if(u==="nos")return h+inp(P_+"n","Numbers")+'</div>';
 h+=inp(P_+"L","Length ft");if(u!=="rft")h+=inp(P_+"B","Breadth ft");if(u==="cft"||u==="litre")h+=inp(P_+"D","Depth ft");h+=inp(P_+"n","× Count",{ph:"1"})+inp(P_+"qty","or direct qty")+'</div>';
 if(u==="litre")h+='<p class="note">L × B × D (ft) × 28.32 = litres</p>';return h}

function vBoq(p,c){var h='<p class="note">Enter dimensions → material quantity, material cost and labour cost come automatically. Rates & constants are in the Rates tab.</p>';
 h+='<div class="sec">Quick templates (default sizes)</div><div class="chips">'+[["room","Room / Head room"],["cwall","Compound wall"],["sump","Sump"],["septic","Septic tank"],["footing","Column footings"]].map(function(x){return'<button class="btn sm" data-act="tpl" data-val="'+x[0]+'">+ '+x[1]+'</button>'}).join("")+'</div>';
 h+='<div class="sec">Add a single item</div><div class="addrow" style="margin-bottom:10px"><select id="pre_boq">'+Object.keys(BTYPES).map(function(k){return'<option value="'+k+'">'+BTYPES[k]+'</option>'}).join("")+'</select><button class="btn p" data-act="addBoq">+ Add</button></div>';
 var lastG=null;
 p.boq.forEach(function(r,i){var P_="P.boq."+i+".",L=boqLabels(r);
  if(r.group&&r.group!==lastG){h+='<div class="dept">'+esc(r.group)+'<button class="btn sm" data-act="delGroup" data-val="'+esc(r.group)+'">Remove group</button></div>'}lastG=r.group;
  h+='<div class="item"><div class="top">'+inp(P_+"label",BTYPES[r.type],{text:1})+'<button class="x" data-act="del" data-val="boq|'+i+'">×</button></div><div style="margin-bottom:8px">'+seg(P_+"mode",[["LM","Labour + Material"],["L","Labour only"]])+'</div><div class="g g2">';
  if(r.type==="pcc")h+=sel(P_+"mix","Mix",Object.keys(PCC_MIX));
  if(r.type==="rcc")h+=sel(P_+"mem","Member",MEMBERS)+sel(P_+"mix","Grade",Object.keys(RCC_MIX));
  if(r.type==="wall")h+=sel(P_+"wt","Wall type",Object.keys(WALLS));
  if(r.type==="plaster")h+=sel(P_+"pt","Plaster type",Object.keys(PLASTERS));
  h+=inp(P_+"a",L[0])+inp(P_+"b",L[1]);if(L[2])h+=inp(P_+"c",L[2]);h+=inp(P_+"n","Nos",{ph:"1"});
  if(r.type==="wall"||r.type==="plaster"||r.type==="tile"||r.type==="paint")h+=inp(P_+"ded","Deduct sqft");
  if(r.type==="tile")h+=inp(P_+"rate","Tile ₹/sqft")+inp(P_+"w","Wastage %");
  if(r.type==="paint")h+=inp(P_+"rate","Paint ₹/litre")+inp(P_+"coats","Coats");
  h+=inp(P_+"q","or direct "+(r.type==="exc"||r.type==="pcc"||r.type==="rcc"?"cft":"sqft"))+'</div>';
  if(r.type==="paint")h+=chk(P_+"putty","Include wall putty");
  h+='<details class="more"><summary>Labour rates & options</summary><div class="g g2">';
  var lu={exc:"cft",pcc:"cft",rcc:"cft"}[r.type]||"sqft";h+=inp(P_+"lab",(r.type==="rcc"?"Concrete labour":"Labour")+" ₹/"+lu);
  if(r.type==="rcc")h+=inp(P_+"bb","Bar bending ₹/kg")+inp(P_+"cent","Centering ₹/sqft")+inp(P_+"kgm","Steel kg per m³")+inp(P_+"sh","Shuttering sqft (override)");
  h+=inp(P_+"group","Group",{text:1})+'</div>'+chk(P_+"toClient","Show in client quote")+chk(P_+"toLab","Add labour to labour bill")+'</details>';
  h+='<div class="res"><span style="flex-basis:100%"><b>'+o("B"+i+".q")+'</b> · '+o("B"+i+".m")+'</span>Material '+o("B"+i+".mat")+' · Labour '+o("B"+i+".lab")+'<span class="amt">'+o("B"+i+".amt")+'</span></div></div>'});
 if(p.boq.length){var AG=c.agg,M=S.rates.boq.mat,tot=0;
  h+='<div class="sec">Material requirement (all BOQ items)</div><div class="card"><div class="scroll"><table class="pt"><tr><th>Material</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>';
  for(var k in MATS){if(!AG[k])continue;var amt=(k==="tile"||k==="paint")?null:AG[k]*num(M[k]);if(amt)tot+=amt;
   var qs=q1(AG[k])+" "+MATS[k][1];if(MATS[k][1]==="cft"&&AG[k]>=50)qs+=" ("+q2(AG[k]/100)+" unit)";if(k==="steel"&&AG[k]>=500)qs+=" ("+q2(AG[k]/1000)+" t)";
   h+='<tr><td>'+MATS[k][0]+'</td><td class="num">'+qs+'</td><td class="num">'+(amt===null?"per item":rs(num(M[k])))+'</td><td class="num">'+(amt===null?"–":rs(amt))+'</td></tr>'}
  h+='</table></div><p class="note">Tiles & paint are priced per item (rate you enter on the item). 1 unit = 100 cft.</p><table class="tot"><tr><td>Material cost</td><td data-o="BQ.mat"></td></tr><tr><td>Labour cost</td><td data-o="BQ.lab"></td></tr><tr class="sub"><td>Total cost</td><td data-o="BQ.cost"></td></tr><tr class="big"><td>To client (+'+num(p.boqMargin)+'%)</td><td data-o="BQ.cli"></td></tr></table></div>'}
 else h+='<p class="note">Start with a template — e.g. Room 12 × 10 × 10 gives brickwork, plastering, slab, painting and flooring with cement, sand, jelly, steel and bricks.</p>';
 return h}

function vLabour(p,c){var L=p.lab,h='';
 h+='<div class="card"><h2>Labour contractor</h2><div class="g">'+inp("P.lab.name","Name",{text:1})+inp("P.lab.phone","Phone",{text:1})+inp("P.lab.rate","Contract rate ₹/sqft")+'</div></div>';
 h+='<div class="sec">1 · Square-feet contract</div><div class="card">';
 L.areas.forEach(function(a,i){h+='<div style="display:flex;gap:6px;align-items:flex-end;margin-bottom:6px">'+inp("P.lab.areas."+i+".label","Floor / portion",{text:1})+inp("P.lab.areas."+i+".sqft","sqft")+'<button class="x" data-act="del" data-val="lab.areas|'+i+'">×</button></div>'});
 h+='<button class="btn sm" data-act="addArea">+ Floor</button><div class="res">Area <b>'+o("L.area")+'</b> × ₹'+num(L.rate)+'<span class="amt">'+o("L.base")+'</span></div></div>';
 h+='<div class="sec">2 · Extra over sqft rate (auto)</div><div class="card">'+chk("P.lab.autoBase","Basement extra height")+chk("P.lab.autoTiles","Tiles extra area / large tile")+'<p class="note">Upgrades/add-ons ticked "labour bill" and BOQ labour also come here.</p>';
 if(c.auto.length)h+='<div class="scroll"><table class="pt"><tr><th>Work</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>'+c.auto.map(function(a){return'<tr><td>'+esc(a.name)+'</td><td class="num">'+q2(a.q)+' '+esc(a.unit)+'</td><td class="num">'+rs(a.rate)+'</td><td class="num">'+rs(a.amt)+'</td></tr>'}).join("")+'</table></div>';
 else h+='<p class="note">Nothing yet.</p>';
 h+='<div class="res">Auto items<span class="amt">'+o("L.auto")+'</span></div></div>';
 h+='<div class="sec">3 · Additional labour works</div>'+itemPicker("addLab",false);
 L.items.forEach(function(it,i){var P_="P.lab.items."+i+".";h+='<div class="item"><div class="top">'+inp(P_+"name","Work",{text:1})+'<button class="x" data-act="del" data-val="lab.items|'+i+'">×</button></div>'+dims(P_,it)+'<div class="g g2" style="margin-top:8px">'+inp(P_+"rate","Labour rate ₹/"+it.unit)+'</div><div class="res">Qty <b>'+o("l"+i+".q")+'</b> '+esc(it.unit)+'<span class="amt">'+o("l"+i+".amt")+'</span></div></div>'});
 h+='<div class="sec">4 · Advances paid</div><div class="card">';
 L.adv.forEach(function(a,i){h+='<div style="display:flex;gap:6px;align-items:flex-end;margin-bottom:6px"><label class="f" style="flex:1.1"><span>Date</span><input type="date" data-p="P.lab.adv.'+i+'.date" value="'+esc(a.date)+'"></label>'+inp("P.lab.adv."+i+".note","Note",{text:1})+inp("P.lab.adv."+i+".amt","₹")+'<button class="x" data-act="del" data-val="lab.adv|'+i+'">×</button></div>'});
 h+='<button class="btn sm" data-act="addAdv">+ Advance</button></div>';
 h+='<div class="card"><table class="tot"><tr><td>Sqft contract</td><td data-o="L.base"></td></tr><tr><td>Auto extras</td><td data-o="L.auto"></td></tr><tr><td>Additional works</td><td data-o="L.man"></td></tr><tr class="sub"><td>Gross bill</td><td data-o="L.gross"></td></tr><tr class="sub"><td>Less advances</td><td data-o="L.adv"></td></tr><tr class="big"><td>Balance payable</td><td data-o="L.net"></td></tr></table></div>';
 return h}

function vProfit(p,c){var rows=[["Basement extra height",c.base.charge,c.base.lab+c.base.mat]];
 p.tiles.forEach(function(t,i){rows.push(["Tiles – "+(t.room||"Room")+(t.mode==="L"?" (L only)":""),c.tiles[i].charge,c.tiles[i].cost])});
 p.items.forEach(function(it,i){rows.push([(it.name||"Item")+(it.mode==="L"?" (L only)":""),c.items[i].charge,c.items[i].cost])});
 p.boq.forEach(function(r,i){if(r.toClient!==false)rows.push(["BOQ – "+(r.label||BTYPES[r.type]),c.boq[i].charge,c.boq[i].cost])});
 var tc=0,tk=0,h='<div class="card"><h2>Excess work margin</h2><p class="note">Client charge vs our labour + material cost. GST not included.</p><div class="scroll"><table class="pt"><tr><th>Work</th><th>Client</th><th>Cost</th><th>Margin</th></tr>';
 rows.forEach(function(r){if(!r[1]&&!r[2])return;tc+=r[1];tk+=r[2];var m=r[1]-r[2];h+='<tr><td>'+esc(r[0])+'</td><td class="num">'+rs(r[1])+'</td><td class="num">'+rs(r[2])+'</td><td class="num '+(m>=0?"pos":"negc")+'">'+rs(m)+'</td></tr>'});
 var m=tc-tk-c.disc;h+='<tr><td>Discount</td><td class="num">'+rs(-c.disc)+'</td><td></td><td class="num negc">'+rs(-c.disc)+'</td></tr><tr style="font-weight:700"><td>Total</td><td class="num">'+rs(tc-c.disc)+'</td><td class="num">'+rs(tk)+'</td><td class="num '+(m>=0?"pos":"negc")+'">'+rs(m)+'</td></tr></table></div>';
 if(tc-c.disc>0)h+='<p class="note">Margin on extras: <b>'+(m/(tc-c.disc)*100).toFixed(1)+'%</b></p>';
 h+='</div><div class="card"><h2>Labour position</h2><table class="tot"><tr><td>Total labour bill (gross)</td><td>'+rs(c.lGross)+'</td></tr><tr><td>Paid so far</td><td>'+rs(c.adv)+'</td></tr><tr class="big"><td>Balance</td><td>'+rs(c.lNet)+'</td></tr></table></div>';return h}

function vRates(){var R=S.rates,B=R.boq,h='<p class="note">Defaults used when you add a new site, room, item or BOQ row. Rows already added keep their own rates. <b>Sample values — update to your current rates.</b></p>';
 h+='<div class="card"><h2>Labour contract & basement</h2><div class="g g2">'+inp("R.labourSqft","Labour ₹/sqft")+inp("R.basement.pkgFt","Basement pkg height ft")+inp("R.basement.cRate","Basement client ₹/sqft/ft")+inp("R.basement.lRate","Basement labour ₹/sqft/ft")+inp("R.basement.mRate","Basement material ₹/sqft/ft")+'</div></div>';
 h+='<div class="card"><h2>Tiles</h2><div class="g g2">'+inp("R.tile.pkgFloor","Package floor tile ₹/sqft")+inp("R.tile.pkgWall","Package wall tile ₹/sqft")+inp("R.tile.pkgWallHt","Package wall height ft")+inp("R.tile.wastage","Wastage %")+inp("R.tile.cLay","Client laying ₹/sqft")+inp("R.tile.lLay","Labour pay ₹/sqft")+'</div></div>';
 h+='<div class="sec">Department items</div>';
 DEPTS.forEach(function(dn){var idx=[];R.items.forEach(function(x,i){if(x.dept===dn)idx.push(i)});
  h+='<details class="card rd"><summary><b>'+dn+'</b> <span class="tag">'+idx.length+'</span></summary>';
  idx.forEach(function(i){var x=R.items[i],P_="R.items."+i+".";
   h+='<div class="item"><div class="top">'+inp(P_+"name",x.kind==="upg"?"Upgrade item":"Add-on work",{text:1})+'<button class="x" data-act="del" data-val="R:items|'+i+'">×</button></div><div class="g g2">'+sel(P_+"unit","Unit",UNITS);
   if(x.kind==="upg")h+=inp(P_+"pkg","Package rate ₹")+inp(P_+"cFit","Client fitting ₹/extra")+inp(P_+"lFit","Labour fitting ₹/extra");
   else h+=inp(P_+"cLM","Client L+M ₹")+inp(P_+"cL","Client L only ₹")+inp(P_+"lab","Labour pay ₹")+inp(P_+"mat","Material cost ₹");
   h+='</div></div>'});
  h+='<button class="btn sm" data-act="addRate" data-val="'+dn+'|upg">+ Upgrade item</button> <button class="btn sm" data-act="addRate" data-val="'+dn+'|add">+ Add-on work</button></details>'});
 h+='<div class="sec">BOQ rates</div><div class="card"><h2>Material rates</h2><div class="g g2">'+Object.keys(MATS).map(function(k){return inp("R.boq.mat."+k,MATS[k][0]+" ₹/"+MATS[k][1].replace("bags","bag"))}).join("")+'</div></div>';
 var LL={exc:"Excavation ₹/cft",pcc:"PCC labour ₹/cft",rcc:"RCC concrete labour ₹/cft",bb:"Bar bending ₹/kg",cent:"Centering ₹/sqft",brick9:"Brick 9\" ₹/sqft",brick45:"Brick 4.5\" ₹/sqft",block8:"Block 8\" ₹/sqft",block6:"Block 6\" ₹/sqft",block4:"Block 4\" ₹/sqft",plInt:"Internal plaster ₹/sqft",plExt:"External plaster ₹/sqft",plCeil:"Ceiling plaster ₹/sqft",tile:"Tile laying ₹/sqft",paint:"Painting ₹/sqft",wp:"Waterproofing ₹/sqft"};
 h+='<div class="card"><h2>Labour rates</h2><div class="g g2">'+Object.keys(LL).map(function(k){return inp("R.boq.lab."+k,LL[k])}).join("")+'</div></div>';
 var KL={dryConc:"Concrete dry factor",dryMortar:"Mortar dry factor",bagCft:"Cement cft per bag",brickPerCft:"Bricks per cft",blockPerSqft:"Blocks per sqft face",brickMortar:"Brick mortar cft/cft",blockMortar:"Block mortar cft/cft",wallWaste:"Brick/block wastage %",tileBedMm:"Tile bed mortar mm",tileWaste:"Tile wastage %",paintCov:"Paint sqft / litre / coat",primerCov:"Primer sqft / litre",puttyKg:"Putty kg / sqft"};
 h+='<div class="card"><h2>Constants</h2><div class="g g2">'+Object.keys(KL).map(function(k){return inp("R.boq.k."+k,KL[k])}).join("")+'</div><div class="sec" style="margin-top:12px">Steel kg per m³ of concrete</div><div class="g g2">'+MEMBERS.map(function(m){return inp("R.boq.k.steel."+m,m)}).join("")+'</div></div>';
 h+='<div class="card"><h2>Backup</h2><p class="note">Everything is saved inside this page when you tap Save. You can also keep a backup copy.</p><button class="btn sm" data-act="exp">Export backup</button> <button class="btn sm" data-act="imp">Import backup</button> <button class="btn sm" data-act="resetLib">Restore sample library</button></div>';
 return h}

/* ---------- actions ---------- */
function dirty(path){dirtyFlag=true;if(path&&/^[RC]\./.test(path))DR=1;else{DP[S.cur]=1;if(!path)DR=1}var b=R0.querySelector(".save");if(b){b.textContent="● Save";b.classList.remove("clean")}clearTimeout(saveT);saveT=setTimeout(saveNow,1500)}
function dirtyAll(){S.projects.forEach(function(p){DP[p.id]=1});DR=1;dirty("x")}
function toast(t){var d=document.createElement("div");d.className="toast";d.textContent=t;SR.appendChild(d);setTimeout(function(){d.remove()},2200)}
function modal(html,onOk,okText){var m=document.createElement("div");m.className="modal";m.innerHTML='<div class="box">'+html+'<div class="acts"><button class="btn" data-m="no">Close</button>'+(onOk?'<button class="btn p" data-m="ok">'+(okText||"OK")+'</button>':"")+'</div></div>';
 m.addEventListener("click",function(e){var a=e.target.getAttribute("data-m");if(e.target===m||a==="no")m.remove();if(a==="ok"){if(onOk(m)!==false)m.remove()}});SR.appendChild(m);return m}
function newTile(room,kind){var T=S.rates.tile;return{room:room,kind:kind,mode:"LM",L:"",W:"",per:"",hp:kind==="wall"?T.pkgWallHt:"",hc:kind==="wall"?T.pkgWallHt:"",ded:"",pkg:kind==="wall"?T.pkgWall:T.pkgFloor,sel:"",size:"",wastage:T.wastage,cLay:T.cLay,lLay:T.lLay,xLay:"",pkgInc:true}}
function addItemFrom(v){var p=P(),x,it;
 if(v.indexOf("i:")===0)x=S.rates.items[+v.slice(2)];else x=v.indexOf("cu:")===0?I(v.slice(3),"","upg","nos",0,0,0):I(v.slice(3),"","add","sqft","","","","");
 if(x.kind==="upg")it={dept:x.dept,kind:"upg",name:x.name,unit:x.unit,mode:"LM",pq:"",cq:"",pkg:x.pkg,sel:"",brand:"",cFit:x.cFit,lFit:x.lFit,cX:"",lX:"",toLab:true};
 else it={dept:x.dept,kind:"add",name:x.name,unit:x.unit,mode:"LM",L:"",B:"",D:"",n:"",qty:"",cLM:x.cLM,cL:x.cL,lab:x.lab,mat:x.mat,toLab:true};
 p.items.push(it)}
function newBoq(type,o){var L=S.rates.boq.lab,K=S.rates.boq.k,r={type:type,label:BTYPES[type],group:"",mode:"LM",a:"",b:"",c:"",n:"",ded:"",q:"",toClient:true,toLab:true};
 if(type==="exc")r.lab=L.exc;if(type==="pcc"){r.mix="1:4:8";r.lab=L.pcc}
 if(type==="rcc"){r.mem="Slab";r.mix="M20 (1:1.5:3)";r.lab=L.rcc;r.bb=L.bb;r.cent=L.cent;r.sh=""}
 if(type==="wall"){r.wt="Brick 9\"";r.lab=L.brick9}if(type==="plaster"){r.pt="Internal 12mm (1:4)";r.lab=L.plInt}
 if(type==="tile"){r.rate=S.rates.boq.mat.tile;r.w=K.tileWaste;r.lab=L.tile}if(type==="paint"){r.rate=S.rates.boq.mat.paint;r.coats=2;r.putty=true;r.lab=L.paint}
 if(type==="wp")r.lab=L.wp;
 for(var k in o)r[k]=o[k];
 if(type==="rcc"&&r.kgm==null)r.kgm=K.steel[r.mem];
 if(type==="wall")r.lab=L[(WALLS[r.wt]||WALLS["Brick 9\""]).lab];if(type==="plaster")r.lab=L[(PLASTERS[r.pt]||PLASTERS["Internal 12mm (1:4)"]).lab];
 return r}
function R2(x){return Math.round(x*100)/100}
function template(kind,v){var rows=[],g;
 if(kind==="room"){var L=v.L,B=v.B,H=v.H;g="Room "+L+"×"+B+"×"+H;var per=2*(L+B);
  rows=[newBoq("wall",{label:"Walls 9\" brick",a:per,b:H,ded:40}),newBoq("plaster",{label:"Internal plaster",a:per,b:H,ded:40}),newBoq("plaster",{label:"External plaster",pt:"External 20mm (1:5)",a:R2(per+3),b:H,ded:40}),
   newBoq("rcc",{label:"Roof slab 5\"",mem:"Slab",a:L+1.5,b:B+1.5,c:5}),newBoq("rcc",{label:"Roof beams 9\"×12\"",mem:"Beam",a:9,b:12,c:per}),newBoq("plaster",{label:"Ceiling plaster",pt:"Ceiling 10mm (1:3)",a:L,b:B}),
   newBoq("pcc",{label:"Floor PCC 3\"",mix:"1:5:10",a:L,b:B,c:3}),newBoq("tile",{label:"Floor tiles",a:L,b:B}),newBoq("paint",{label:"Wall & ceiling paint",q:R2(per*H-40+L*B)})]}
 if(kind==="cwall"){var Ln=v.L,Hh=v.H;g="Compound wall "+Ln+" rft × "+Hh+" ft";
  rows=[newBoq("exc",{label:"Foundation excavation",a:Ln,b:2,c:2.5}),newBoq("pcc",{label:"Foundation PCC 4\"",mix:"1:5:10",a:Ln,b:2,c:4}),newBoq("wall",{label:"Foundation brick 9\"",a:Ln,b:2.5}),
   newBoq("rcc",{label:"Plinth beam 9\"×9\"",mem:"Beam",a:9,b:9,c:Ln}),newBoq("wall",{label:"Wall above ground 9\"",a:Ln,b:Hh}),newBoq("rcc",{label:"Pillars 9\"×9\" @10ft",mem:"Column",a:9,b:9,c:Hh+2.5,n:Math.ceil(Ln/10)+1}),
   newBoq("plaster",{label:"Plaster both sides",pt:"External 20mm (1:5)",a:Ln,b:Hh,n:2}),newBoq("paint",{label:"Paint both sides",a:Ln,b:Hh,n:2,putty:false})]}
 if(kind==="sump"||kind==="septic"){var Li,Bi,D;if(kind==="sump"){D=v.D;var s=Math.sqrt(v.lit/28.3168/D);Li=R2(s);Bi=R2(s);g="Sump "+v.lit+" L ("+Li+"×"+Bi+"×"+D+" ft)"}else{Li=v.L;Bi=v.B;D=v.D;g="Septic tank "+Li+"×"+Bi+"×"+D+" ft"}
  var Lo=R2(Li+1.5),Bo=R2(Bi+1.5);
  rows=[newBoq("exc",{label:"Excavation",a:R2(Lo+2),b:R2(Bo+2),c:R2(D+1)}),newBoq("pcc",{label:"Bed PCC 4\"",mix:"1:4:8",a:R2(Lo+1),b:R2(Bo+1),c:4}),newBoq("rcc",{label:"Base slab 6\"",mem:"Slab",a:Lo,b:Bo,c:6}),
   newBoq("wall",{label:"Side walls 9\" brick",a:R2(2*(Li+Bi)+3),b:D}),newBoq("plaster",{label:"Inside plaster (walls)",pt:"Waterproof 15mm (1:3)",a:R2(2*(Li+Bi)),b:D}),newBoq("plaster",{label:"Inside plaster (floor)",pt:"Waterproof 15mm (1:3)",a:Li,b:Bi}),
   newBoq("rcc",{label:"Top slab 5\"",mem:"Slab",a:Lo,b:Bo,c:5})];
  if(kind==="sump")rows.push(newBoq("wp",{label:"Waterproofing inside",q:R2(2*(Li+Bi)*D+Li*Bi)}));else rows.push(newBoq("wall",{label:"Baffle wall 4.5\"",wt:"Brick 4.5\"",a:Bi,b:R2(D-1)}))}
 if(kind==="footing"){g="Footings × "+v.n;rows=[newBoq("exc",{label:"Footing excavation",a:v.F+1,b:v.F+1,c:v.D,n:v.n}),newBoq("pcc",{label:"Footing PCC 4\"",mix:"1:4:8",a:v.F+0.5,b:v.F+0.5,c:4,n:v.n}),
  newBoq("rcc",{label:"Footing concrete",mem:"Footing",a:v.F,b:v.F,c:1,n:v.n}),newBoq("rcc",{label:"Column to plinth 9\"×12\"",mem:"Column",a:9,b:12,c:v.D,n:v.n})]}
 rows.forEach(function(r){r.group=g});return rows}
var TPL={room:[["L","Length ft",12],["B","Breadth ft",10],["H","Height ft",10]],cwall:[["L","Length rft",100],["H","Height above ground ft",5]],sump:[["lit","Capacity litres",10000],["D","Depth ft",6]],septic:[["L","Inside length ft",6],["B","Inside breadth ft",4],["D","Depth ft",5]],footing:[["n","No. of footings",12],["F","Footing size ft (square)",4],["D","Depth ft",5]]};
function fromPreset(act){var s=SR.getElementById("pre_"+act),v=s?s.value:"";
 if(act==="addItem"){if(v)addItemFrom(v);return}
 var x=v===""?{name:"",unit:"sqft",lab:""}:S.rates.items[+v.slice(2)];P().lab.items.push({name:x.name,unit:x.unit,L:"",B:"",D:"",n:"",qty:"",rate:x.lab})}

SR.addEventListener("input",function(e){var p=e.target.getAttribute&&e.target.getAttribute("data-p");if(!p||e.target.type==="checkbox"||e.target.tagName==="SELECT")return;setPath(p,e.target.value);dirty(p);recalc();
 if(p==="C.name"){var s=R0.querySelector("header h1 small");if(s)s.textContent=e.target.value}});
SR.addEventListener("change",function(e){var t=e.target;var ta=t.getAttribute("data-act");if(ta==="pickSite"||ta==="pickClient"){var pp=P();if(ta==="pickSite"&&t.value){pp.client.site=t.value;var lc=ESX.loc(t.value);if(lc)pp.client.location=lc}if(ta==="pickClient"&&t.value!==""){var cc=ESX.clients()[+t.value];if(cc){pp.client.name=cc.name;if(cc.phone)pp.client.phone=cc.phone;if(cc.site&&!pp.client.location&&!/^Site \d+$/.test(pp.client.site)===false)pp.client.site=cc.site}}dirty("P.client");render();return}if(t.getAttribute("data-act")==="pick"){S.cur=t.value;draftNote="";try{localStorage.setItem("esq_cur",S.cur)}catch(e){}render();return}
 var p=t.getAttribute("data-p");if(!p)return;if(t.type==="checkbox")setPath(p,t.checked);else setPath(p,t.value);
 var m=p.match(/^P\.boq\.(\d+)\.(mem|wt|pt)$/);if(m){var r=P().boq[+m[1]],K=S.rates.boq;if(m[2]==="mem")r.kgm=K.k.steel[r.mem];if(m[2]==="wt")r.lab=K.lab[WALLS[r.wt].lab];if(m[2]==="pt")r.lab=K.lab[PLASTERS[r.pt].lab]}
 dirty(p);if(t.getAttribute("data-rr")||t.tagName==="SELECT")render();else recalc()});
SR.addEventListener("click",function(e){var b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;var a=b.getAttribute("data-act"),v=b.getAttribute("data-val"),p=P();
 if(a==="tab"){tab=v;render();window.scrollTo(0,0);return}
 if(a==="seg"){var path=b.getAttribute("data-path");setPath(path,v==="true"?true:v==="false"?false:v);dirty();render();return}
 if(a==="addTile"){var z=v.split("|");p.tiles.push(newTile(z[0],z[1]));dirty();render();return}
 if(a==="addItem"||a==="addLab"){fromPreset(a);dirty();render();return}
 if(a==="addBoq"){p.boq.push(newBoq(SR.getElementById("pre_boq").value,{}));dirty();render();return}
 if(a==="tpl"){var f=TPL[v];var mm=modal('<h3 style="margin-top:0">'+b.textContent.replace("+ ","")+'</h3><div class="g g2">'+f.map(function(x){return'<label class="f"><span>'+x[1]+'</span><input type="number" inputmode="decimal" step="any" data-k="'+x[0]+'" value="'+x[2]+'"></label>'}).join("")+'</div><p class="note">Adds a group of BOQ rows with these sizes. You can edit every row after.</p>',function(m){var vals={};m.querySelectorAll("[data-k]").forEach(function(el){vals[el.getAttribute("data-k")]=num(el.value)});
   if(f.some(function(x){return!vals[x[0]]})){toast("Fill all sizes");return false}template(v,vals).forEach(function(r){p.boq.push(r)});dirty();render();toast("Added")},"Add rows");return}
 if(a==="delGroup"){p.boq=p.boq.filter(function(r){return r.group!==v});dirty();render();return}
 if(a==="addArea"){p.lab.areas.push({label:"Floor "+(p.lab.areas.length+1),sqft:""});dirty();render();return}
 if(a==="addAdv"){p.lab.adv.push({date:today(),note:"",amt:""});dirty();render();return}
 if(a==="addRate"){var z3=v.split("|");S.rates.items.push(z3[1]==="upg"?I(z3[0],"New item","upg","nos","","",""):I(z3[0],"New work","add","sqft","","","",""));dirty();render();return}
 if(a==="resetLib"){modal("<h3 style='margin-top:0'>Restore sample library?</h3><p class='note'>Adds back any sample items you deleted. Your edited items stay.</p>",function(){var names={};S.rates.items.forEach(function(x){names[x.name]=1});library().forEach(function(x){if(!names[x.name])S.rates.items.push(x)});dirty();render()},"Restore");return}
 if(a==="del"){var z2=v.split("|"),key=z2[0],arr;if(key.indexOf("R:")===0)arr=S.rates[key.slice(2)];else{arr=p;key.split(".").forEach(function(k){arr=arr[k]})}arr.splice(+z2[1],1);dirty();render();return}
 if(a==="newp"){var np=newProject(S.projects.length+1);S.projects.push(np);S.cur=np.id;tab="project";dirty();render();return}
 if(a==="dup"){var cp=JSON.parse(JSON.stringify(p));cp.id=uid();cp.client.site=(cp.client.site||"Site")+" (copy)";S.projects.push(cp);S.cur=cp.id;dirty();render();toast("Copied");return}
 if(a==="delp"){modal("<h3 style='margin-top:0'>Delete "+esc(p.client.site)+"?</h3><p class='note'>This removes the site's quotation, BOQ and labour bill.</p>",function(){ESX.del("q_"+p.id);delete DP[p.id];S.projects=S.projects.filter(function(x){return x.id!==p.id});if(!S.projects.length){var n=newProject(1);S.projects.push(n)}S.cur=S.projects[0].id;dirty();render()},"Delete");return}
 if(a==="save"){save();return}
 if(a==="aiQ"||a==="aiB"||a==="aiL"){ESX.ai(a.slice(2));return}if(a==="pdfQ"){pdf("Q");return}if(a==="pdfL"){pdf("L");return}if(a==="pdfB"){pdf("B");return}
 if(a==="txtQ"){showText(textQ());return}if(a==="txtL"){showText(textL());return}if(a==="txtB"){showText(textB());return}
 if(a==="exp"){var js=JSON.stringify(S);if(DL)DL.save({filename:"site-estimator-backup.json",data:js}).then(function(){toast("Backup saved")},function(err){if(err&&err.code!=="declined")showText(js)});else showText(js);return}
 if(a==="imp"){modal("<h3 style='margin-top:0'>Import backup</h3><input type='file' accept='.json,application/json' id='impf'><p class='note'>Replaces all sites and rates on this page.</p>",function(m){var f=m.querySelector("#impf").files[0];if(!f)return false;f.text().then(function(t){try{var d=JSON.parse(t);if(!d.projects)throw 0;S=migrate(d);dirtyAll();render();toast("Imported")}catch(x){toast("Not a valid backup file")}})},"Import");return}
});

/* ---------- save (database) ---------- */
function clean(o){return JSON.parse(JSON.stringify(o))}
function saveNow(){clearTimeout(saveT);var db=ESX.db();if(!db||!S)return;var ids=Object.keys(DP),dr=DR;DP={};DR=0;var jobs=[],who=ESX.me().name||"";
 ids.forEach(function(id){var p=S.projects.filter(function(x){return x.id===id})[0];if(!p)return;var d={q:1,p:clean(p),ts:Date.now(),by:who};jobs.push(db.collection("sest").doc("q_"+id).set(d).then(function(){ESX.cache()["q_"+id]=d}))});
 if(dr){var rd={q:1,rates:clean(S.rates),company:clean(S.company),ts:Date.now(),by:who};jobs.push(db.collection("sest").doc("q__rates").set(rd).then(function(){ESX.cache()["q__rates"]=rd}))}
 if(!jobs.length)return;var btn=R0.querySelector(".save");if(btn)btn.textContent="Saving…";
 Promise.all(jobs).then(function(){if(!Object.keys(DP).length&&!DR){dirtyFlag=false}var b=R0.querySelector(".save");if(b){b.textContent=dirtyFlag?"● Save":"Saved";if(!dirtyFlag)b.classList.add("clean")}},function(err){ids.forEach(function(id){DP[id]=1});if(dr)DR=1;toast("Save failed – tap Save to retry");var b=R0.querySelector(".save");if(b){b.textContent="● Save";b.classList.remove("clean")}})}
function save(){saveNow()}

/* ---------- outputs ---------- */
function showText(t){var m=modal('<h3 style="margin-top:0">Copy & share</h3><textarea readonly>'+esc(t)+'</textarea>',function(){var ta=m.querySelector("textarea");try{navigator.clipboard.writeText(t).then(function(){toast("Copied")},function(){ta.select();toast("Select all & copy")})}catch(x){ta.select()}return false},"Copy")}
function dimTxt(it){var u=it.unit;if(!(num(it.L)||num(it.B)||num(it.D)))return"";var s=[num(it.L)];if(u!=="rft")s.push(num(it.B));if(u==="cft"||u==="litre")s.push(num(it.D));var n=num(it.n);return s.join(" x ")+" ft"+(n>1?" x "+n:"")}
function boqDesc(r){var s=BTYPES[r.type];if(r.type==="pcc")s+=" "+r.mix;if(r.type==="rcc")s+=" "+r.mem+" "+String(r.mix).split(" ")[0];if(r.type==="wall")s=r.wt+" wall";if(r.type==="plaster")s="Plaster "+r.pt;return s}
function quoteRows(){var p=P(),c=compute(),rows=[],k=0;
 if(p.base.on&&c.base.q>0)rows.push([++k,"Basement extra height","Package "+num(p.base.hp)+" ft -> "+num(p.base.hc)+" ft (extra "+q2(c.base.ft)+" ft) on "+q2(num(p.base.area))+" sqft plinth",q2(c.base.q)+" sqft-ft",rsP(num(p.base.cRate)),rsP(c.base.charge)]);
 p.tiles.forEach(function(t,i){var r=c.tiles[i];if(!r.charge)return;var d=(t.kind==="wall"?"Wall tiles":"Floor tiles")+(t.size?" "+t.size:"")+"; "+(t.mode==="L"?"Labour only (client supplies tiles)":"Rs."+num(t.sel)+"/sqft selected vs Rs."+num(t.pkg)+" package");
  if(t.kind==="wall")d+="; height "+num(t.hp)+" ft -> "+num(t.hc)+" ft";if(r.ex>0)d+="; extra area "+q2(r.ex)+" sqft";
  rows.push([++k,"Tiles - "+(t.room||"Room"),d,q2(r.ca)+" sqft","",rsP(r.charge)])});
 DEPTS.forEach(function(dn){p.items.forEach(function(it,i){if(it.dept!==dn)return;var r=c.items[i];if(!r.charge)return;var d;
  if(it.kind==="upg"){d=dn+" upgrade; "+(it.mode==="L"?"client supplies, fixing only":"selected Rs."+num(it.sel)+(it.brand?" ("+it.brand+")":"")+" vs package Rs."+num(it.pkg));if(r.ex>0)d+="; "+q2(r.ex)+" extra "+it.unit;rows.push([++k,it.name||"Item",d,q2(r.ca)+" "+it.unit,"",rsP(r.charge)])}
  else{d=dn+" add-on; "+(it.mode==="L"?"Labour only":"Labour + Material");var dt=dimTxt(it);if(dt)d+="; "+dt;rows.push([++k,it.name||"Work",d,q2(r.q)+" "+it.unit,rsP(r.rate),rsP(r.charge)])}})});
 p.boq.forEach(function(r,i){var x=c.boq[i];if(!x.charge)return;rows.push([++k,r.label||BTYPES[r.type],boqDesc(r)+(r.mode==="L"?"; labour only":"; labour + material")+(r.group?"; "+r.group:""),q2(x.q)+" "+x.unit,rsP(x.charge/(x.q||1)),rsP(x.charge)])});
 return{rows:rows,c:c,p:p}}
function textQ(){var x=quoteRows(),p=x.p,c=x.c,co=S.company,t="*"+co.name+"*\nQUOTATION – EXTRA / ADDITIONAL WORKS\n";
 t+="Client: "+(p.client.name||"-")+"\nSite: "+(p.client.site||"-")+(p.client.location?", "+p.client.location:"")+"\nDate: "+p.client.date+"\nPackage: "+p.pkg.name+"\n\n";
 x.rows.forEach(function(r){t+=r[0]+". "+r[1]+"\n   "+r[2]+"\n   Qty "+r[3]+(r[4]?" @ "+r[4]:"")+" = *"+r[5]+"*\n"});
 t+="\nSub total: "+rsP(c.sub);if(c.disc)t+="\nDiscount: "+rsP(-c.disc);if(num(p.gst))t+="\nGST "+num(p.gst)+"%: "+rsP(c.gst);t+="\n*TOTAL: "+rsP(c.total)+"*\n";if(co.phone)t+="\n"+co.phone;return t}
function textL(){var p=P(),c=compute(),L=p.lab,t="*LABOUR BILL* – "+S.company.name+"\nSite: "+(p.client.site||"-")+"\nContractor: "+(L.name||"-")+"\n\n";
 L.areas.forEach(function(a){if(num(a.sqft))t+=a.label+": "+q2(num(a.sqft))+" sqft\n"});t+="Total "+q2(c.lArea)+" sqft x Rs."+num(L.rate)+" = "+rsP(c.lBase)+"\n\nExtra works:\n";
 c.auto.forEach(function(a){t+="- "+a.name+": "+q2(a.q)+" "+a.unit+" x Rs."+q2(a.rate)+" = "+rsP(a.amt)+"\n"});
 L.items.forEach(function(it,i){t+="- "+(it.name||"Work")+": "+q2(c.labItems[i].q)+" "+it.unit+" x Rs."+num(it.rate)+" = "+rsP(c.labItems[i].amt)+"\n"});
 t+="\nGross: "+rsP(c.lGross)+"\nAdvances: "+rsP(c.adv)+"\n*BALANCE: "+rsP(c.lNet)+"*";return t}
function aggRows(c){var M=S.rates.boq.mat,out=[];for(var k in MATS){var q=c.agg[k];if(!q)continue;var priced=!(k==="tile"||k==="paint");out.push([MATS[k][0],q1(q)+" "+MATS[k][1]+(MATS[k][1]==="cft"&&q>=50?" ("+q2(q/100)+" unit)":""),priced?rsP(num(M[k])):"per item",priced?rsP(q*num(M[k])):"-"])}return out}
function textB(){var p=P(),c=compute(),t="*BOQ – "+(p.client.site||"Site")+"*\n"+S.company.name+"\n\n";
 p.boq.forEach(function(r,i){var x=c.boq[i];t+=(i+1)+". "+(r.label||BTYPES[r.type])+" ("+boqDesc(r)+")\n   "+q2(x.q)+" "+x.unit+" · "+matLine(x.M)+(x.info?" · "+x.info:"")+"\n   Material "+rsP(x.mat)+" + Labour "+rsP(x.lab)+"\n"});
 t+="\n*Material requirement*\n";aggRows(c).forEach(function(r){t+="- "+r[0]+": "+r[1]+"\n"});
 var bm=0,bl=0;c.boq.forEach(function(x,i){bm+=p.boq[i].mode==="L"?0:x.mat;bl+=x.lab});t+="\nMaterial: "+rsP(bm)+"\nLabour: "+rsP(bl)+"\n*Total cost: "+rsP(c.boqCost)+"*";return t}
function ensurePdf(cb){if(window.jspdf&&window.jspdf.jsPDF&&window.jspdf.jsPDF.API&&window.jspdf.jsPDF.API.autoTable){cb(true);return}
 var add=function(u,f){var s=document.createElement("script");s.src=u;s.onload=f;s.onerror=function(){cb(false)};document.head.appendChild(s)};
 toast("Loading PDF tool…");add("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",function(){add("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js",function(){cb(true)})})}
function pdf(kind){ensurePdf(function(ok){if(!ok){toast("PDF tool could not load – use Text");return}pdf2(kind)})}
function pdf2(kind){
 var J=new window.jspdf.jsPDF({unit:"mm",format:"a4"}),p=P(),co=S.company,W=210,y=16;
 J.setFillColor(15,92,90);J.rect(0,0,W,26,"F");J.setTextColor(255);J.setFontSize(15);J.setFont("helvetica","bold");J.text(co.name||"",14,12);J.setFont("helvetica","normal");J.setFontSize(9);J.text([co.address,co.phone].filter(Boolean).join("  |  "),14,19);
 J.setTextColor(30);J.setFontSize(13);J.setFont("helvetica","bold");y=36;J.text(kind==="Q"?"QUOTATION - EXTRA / ADDITIONAL WORKS":kind==="B"?"BILL OF QUANTITIES (BOQ)":"LABOUR BILL",14,y);J.setFont("helvetica","normal");J.setFontSize(9.5);y+=7;
 var info=kind==="L"?[["Contractor",p.lab.name],["Phone",p.lab.phone],["Site",p.client.site+(p.client.location?", "+p.client.location:"")],["Date",today()]]:[["Client",p.client.name],["Phone",p.client.phone],["Site",p.client.site+(p.client.location?", "+p.client.location:"")],["Package",p.pkg.name+(num(p.pkg.area)?" ("+q2(num(p.pkg.area))+" sqft)":"")],["Date",p.client.date]];
 info.forEach(function(r){if(!r[1])return;J.setTextColor(110);J.text(r[0]+":",14,y);J.setTextColor(30);J.text(String(r[1]),40,y);y+=5});
 var head={fillColor:[15,92,90],textColor:255,fontStyle:"bold"},st={fontSize:9,cellPadding:2.2},foot;
 if(kind==="Q"){var x=quoteRows(),c=x.c;
  J.autoTable({startY:y+3,head:[["#","Work","Details","Qty","Rate","Amount"]],body:x.rows,headStyles:head,styles:st,columnStyles:{0:{cellWidth:8},1:{cellWidth:34,fontStyle:"bold"},3:{cellWidth:24},4:{cellWidth:22,halign:"right"},5:{cellWidth:26,halign:"right"}}});
  foot=[["Sub total",rsP(c.sub)]];if(c.disc)foot.push(["Discount",rsP(-c.disc)]);if(num(p.gst))foot.push(["GST "+num(p.gst)+"%",rsP(c.gst)]);foot.push(["TOTAL",rsP(c.total)])}
 else if(kind==="B"){var cb=compute(),body=p.boq.map(function(r,i){var xb=cb.boq[i];return[i+1,(r.label||BTYPES[r.type])+(r.group?"\n"+r.group:""),boqDesc(r)+"\n"+matLine(xb.M)+(xb.info?"; "+xb.info:""),q2(xb.q)+" "+xb.unit,rsP(r.mode==="L"?0:xb.mat),rsP(xb.lab),rsP(xb.cost)]});
  J.autoTable({startY:y+3,head:[["#","Item","Specification & materials","Qty","Material","Labour","Total"]],body:body,headStyles:head,styles:{fontSize:8,cellPadding:1.8},columnStyles:{0:{cellWidth:7},1:{cellWidth:32,fontStyle:"bold"},3:{cellWidth:20},4:{halign:"right",cellWidth:21},5:{halign:"right",cellWidth:19},6:{halign:"right",cellWidth:22}}});
  J.autoTable({startY:J.lastAutoTable.finalY+5,head:[["Material requirement","Quantity","Rate","Amount"]],body:aggRows(cb),headStyles:{fillColor:[201,130,43],textColor:255},styles:st,columnStyles:{2:{halign:"right"},3:{halign:"right"}}});
  var bm=0,bl=0;cb.boq.forEach(function(xx,i){bm+=p.boq[i].mode==="L"?0:xx.mat;bl+=xx.lab});foot=[["Material",rsP(bm)],["Labour",rsP(bl)],["TOTAL COST",rsP(cb.boqCost)]]}
 else{var c2=compute(),L=p.lab,body2=[];L.areas.forEach(function(a){if(num(a.sqft))body2.push([a.label,"Sqft contract",q2(num(a.sqft))+" sqft",rsP(num(L.rate)),rsP(num(a.sqft)*num(L.rate))])});
  c2.auto.forEach(function(a){body2.push([a.name,"Extra",q2(a.q)+" "+a.unit,rsP(a.rate),rsP(a.amt)])});L.items.forEach(function(it,i){body2.push([it.name||"Work","Additional"+(dimTxt(it)?" ("+dimTxt(it)+")":""),q2(c2.labItems[i].q)+" "+it.unit,rsP(num(it.rate)),rsP(c2.labItems[i].amt)])});
  J.autoTable({startY:y+3,head:[["Work","Type","Qty","Rate","Amount"]],body:body2,headStyles:head,styles:st,columnStyles:{3:{halign:"right"},4:{halign:"right"}}});
  var y2=J.lastAutoTable.finalY;if(L.adv.length){J.autoTable({startY:y2+4,head:[["Advance date","Note","Amount"]],body:L.adv.map(function(a){return[a.date,a.note,rsP(num(a.amt))]}),headStyles:{fillColor:[201,130,43],textColor:255},styles:st,columnStyles:{2:{halign:"right"}}})}
  foot=[["Gross bill",rsP(c2.lGross)],["Less advances",rsP(-c2.adv)],["BALANCE PAYABLE",rsP(c2.lNet)]]}
 J.autoTable({startY:J.lastAutoTable.finalY+3,body:foot,theme:"plain",styles:{fontSize:10,cellPadding:1.8},margin:{left:110},columnStyles:{1:{halign:"right"}},didParseCell:function(d){if(d.row.index===foot.length-1){d.cell.styles.fontStyle="bold";d.cell.styles.fontSize=11.5;d.cell.styles.textColor=[15,92,90]}}});
 y=J.lastAutoTable.finalY+10;if(y>250){J.addPage();y=20}
 if(kind==="Q"&&co.terms){J.setFontSize(9);J.setFont("helvetica","bold");J.text("Terms",14,y);J.setFont("helvetica","normal");J.text(J.splitTextToSize(co.terms,180),14,y+5);y+=10+co.terms.split("\n").length*4.5}
 if(kind!=="B"){J.setFontSize(9);J.text(kind==="Q"?"Client signature":"Contractor signature",14,Math.min(Math.max(y+14,260),285));J.text("For "+(co.name||""),150,Math.min(Math.max(y+14,260),285))}
 var fn=({Q:"Quotation_",L:"LabourBill_",B:"BOQ_"})[kind]+String(p.client.site||"site").replace(/[^\w]+/g,"_")+".pdf";
 var blob=J.output("blob");
 if(DL)DL.save({filename:fn,data:blob}).then(function(){toast("PDF ready")},function(err){if(err&&err.code!=="declined")toast("Could not save PDF – use Text")});
 else toast("Downloads not available here – use Text")}

/* ---------- boot ---------- */
var CSS="\n:host{display:block;--acc:var(--bl);--acc2:var(--ac);--ink:var(--tx);--mut:var(--mu);--line:var(--ln);--soft:var(--pa);--good:var(--gr);--bad:var(--rd)}\n*{box-sizing:border-box}\nbody{margin:0;background:var(--bg);color:var(--ink);font:15px/1.4 Inter,\"Noto Sans Tamil\",system-ui,Arial,sans-serif,system-ui,sans-serif;-webkit-text-size-adjust:100%}\n.num,.o{font-family:ui-monospace,Menlo,Consolas,monospace,ui-monospace,monospace;font-variant-numeric:tabular-nums}\nheader{background:linear-gradient(135deg,#0f2347,#1d4585);color:#fff;padding:12px 14px 10px;border-radius:16px;border-bottom:3px solid var(--acc2);margin-top:6px}\nheader .row1{display:flex;align-items:center;gap:8px}\nheader h1{font-size:17px;margin:0;flex:1;letter-spacing:.2px}\nheader h1 small{display:block;font-weight:400;font-size:12px;opacity:.8}\nheader .row2{display:flex;gap:6px;margin-top:8px}\nheader select{flex:1;min-width:0;padding:7px;border-radius:8px;border:0;font:inherit;font-size:14px}\n.hb{background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:8px;padding:7px 10px;font:inherit;font-size:13px;white-space:nowrap}\n.save{background:var(--acc2);color:#fff;border:0;border-radius:8px;padding:7px 12px;font:600 13px Inter,\"Noto Sans Tamil\",system-ui,Arial,sans-serif;white-space:nowrap}\n.save.clean{background:rgba(255,255,255,.18)}\nnav{display:flex;background:var(--card);border:1px solid var(--line);border-radius:12px;margin-top:10px;overflow-x:auto;position:static}\nnav button{flex:1;border:0;background:none;padding:11px 8px;font:500 13.5px Inter,\"Noto Sans Tamil\",system-ui,Arial,sans-serif;color:var(--mut);border-bottom:3px solid transparent;white-space:nowrap}\nnav button.on{color:var(--acc);border-color:var(--acc)}\nmain{max-width:860px;margin:0 auto;padding:10px 0 150px}\n.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:12px}\n.card h2{font-size:15px;margin:0 0 10px;display:flex;align-items:center;gap:8px}\n.card h2 .tag{font:500 11px Inter,\"Noto Sans Tamil\",system-ui,Arial,sans-serif;background:var(--soft);color:var(--acc);padding:2px 7px;border-radius:20px}\n.card h2 .sp{flex:1}\n.sec{font:600 12px Inter,\"Noto Sans Tamil\",system-ui,Arial,sans-serif;text-transform:uppercase;letter-spacing:.8px;color:var(--mut);margin:18px 2px 8px}\n.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}\n.g.g2{grid-template-columns:1fr 1fr}\n.f{display:flex;flex-direction:column;gap:3px;min-width:0}\n.f span{font-size:11.5px;color:var(--mut)}\n.f input,.f select,.f textarea{width:100%;padding:8px 9px;border:1px solid var(--line);border-radius:8px;font:inherit;font-size:15px;background:var(--card);color:var(--ink)}\n.f input:focus,.f select:focus,.f textarea:focus{outline:2px solid var(--acc);border-color:transparent;background:var(--card)}\n.item{border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:10px;background:var(--card)}\n.item .top{display:flex;gap:6px;align-items:flex-end;margin-bottom:8px}\n.item .top .f{flex:1}\n.x{border:0;background:var(--rdb);color:var(--bad);border-radius:8px;width:34px;height:36px;font-size:18px;flex:none}\n.seg{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden;flex:none}\n.seg button{border:0;background:var(--card);padding:7px 10px;font:500 12.5px Inter,\"Noto Sans Tamil\",system-ui,Arial,sans-serif;color:var(--mut)}\n.seg button.on{background:var(--acc);color:var(--bg)}\n.res{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:9px;padding-top:9px;border-top:1px dashed var(--line);font-size:12.5px;color:var(--mut)}\n.res b{color:var(--ink);font-weight:600}\n.res .amt{margin-left:auto;font-size:15px;color:var(--acc);font-weight:600}\n.res .amt.neg{color:var(--good)}\ndetails.more{margin-top:8px}\ndetails.more summary{font-size:12.5px;color:var(--acc);cursor:pointer;list-style:none}\ndetails.more summary::before{content:\"\u25b8 \"}details.more[open] summary::before{content:\"\u25be \"}\ndetails.more .g{margin-top:8px}\n.btn{border:1px solid var(--acc);background:var(--card);color:var(--acc);border-radius:9px;padding:8px 12px;font:500 13.5px Inter,\"Noto Sans Tamil\",system-ui,Arial,sans-serif}\n.btn.p{background:var(--acc);color:var(--bg)}\n.btn.sm{padding:6px 9px;font-size:12.5px}\n.chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}\n.addrow{display:flex;gap:6px;margin-top:4px}\n.addrow select{flex:1;min-width:0;padding:8px;border:1px solid var(--line);border-radius:8px;font:inherit;background:var(--card)}\n.tot{width:100%;border-collapse:collapse;font-size:14px}\n.tot td{padding:7px 2px;border-bottom:1px solid var(--line)}\n.tot td:last-child{text-align:right;font-family:ui-monospace,Menlo,Consolas,monospace,monospace}\n.tot tr.big td{font-weight:700;font-size:16px;border-bottom:0;color:var(--acc);padding-top:10px}\n.tot tr.sub td{color:var(--mut);font-size:13px}\n.chk{display:flex;align-items:center;gap:7px;font-size:13.5px;margin:6px 0}\n.chk input{width:18px;height:18px;accent-color:var(--acc)}\n.note{font-size:12.5px;color:var(--mut);margin:4px 2px 10px}\n.bar{position:fixed;left:0;right:0;bottom:calc(64px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line);padding:8px 72px 8px 14px;display:flex;align-items:center;gap:10px;z-index:35;box-shadow:0 -4px 14px rgba(0,0,0,.05)}\n.bar .lbl{font-size:12px;color:var(--mut)}\n.bar .val{font:600 19px ui-monospace,Menlo,Consolas,monospace,monospace;color:var(--acc)}\n.bar .grow{flex:1}\n.pt{width:100%;border-collapse:collapse;font-size:13px}\n.pt th,.pt td{padding:7px 4px;border-bottom:1px solid var(--line);text-align:right}\n.pt th:first-child,.pt td:first-child{text-align:left}\n.pt th{font-size:11.5px;color:var(--mut);font-weight:500}\n.pos{color:var(--good)}.negc{color:var(--bad)}\n.banner{background:var(--orb);border:1px solid var(--line);color:var(--or);border-radius:10px;padding:9px 11px;font-size:13px;margin-bottom:12px}\n.modal{position:fixed;inset:0;background:rgba(20,30,30,.45);display:flex;align-items:flex-end;justify-content:center;z-index:80}\n.modal .box{background:var(--card);color:var(--ink);border-radius:16px 16px 0 0;padding:16px;width:100%;max-width:560px;max-height:85vh;overflow:auto}\n.modal textarea{width:100%;height:50vh;font:12.5px ui-monospace,Menlo,Consolas,monospace,monospace;border:1px solid var(--line);border-radius:8px;padding:8px}\n.modal .acts{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}\n.toast{z-index:90;position:fixed;left:50%;bottom:150px;transform:translateX(-50%);background:var(--ink);color:#fff;padding:9px 14px;border-radius:20px;font-size:13px;z-index:30}\n.rt{width:100%;border-collapse:collapse}\n.rt td{padding:4px 3px;vertical-align:top}\n.rt input,.rt select{width:100%;padding:6px;border:1px solid var(--line);border-radius:6px;font:inherit;font-size:13.5px;background:var(--card)}\n.rt th{font-size:11px;color:var(--mut);font-weight:500;text-align:left;padding:3px}\n.scroll{overflow-x:auto}\n@media(min-width:700px){.g.g2{grid-template-columns:repeat(4,1fr)}}\n.dept{display:flex;align-items:center;justify-content:space-between;font:600 13px Inter,\"Noto Sans Tamil\",system-ui,Arial,sans-serif;color:var(--acc2);margin:14px 2px 6px;gap:8px}\n.dept span{font-family:ui-monospace,Menlo,Consolas,monospace,monospace;color:var(--ink)}\ndetails.rd summary{cursor:pointer;list-style:none;font-size:14.5px}\ndetails.rd[open] summary{margin-bottom:10px}\ndetails.rd summary .tag{font:500 11px Inter,\"Noto Sans Tamil\",system-ui,Arial,sans-serif;background:var(--soft);color:var(--acc);padding:2px 7px;border-radius:20px}\n\nbutton,input,select,textarea{font-family:inherit}input,select,textarea{color:var(--ink)}.f input,.f select,.f textarea,.addrow select,.rt input,.rt select{background:var(--card);color:var(--ink)}header select{color:#14213a;background:#fff}.modal textarea{background:var(--card);color:var(--ink)}";
SR.innerHTML="<style>"+CSS+"</style><div id=\"root\"></div>";var R0=SR.getElementById("root");
function loadState(){var docs=ESX.cache()||{},D=defaults(),rd=docs["q__rates"];S=D;if(rd&&rd.rates){S.rates=rd.rates;S.company=rd.company||S.company}
 var L=[];Object.keys(docs).forEach(function(k){if(k.indexOf("q_")===0&&k!=="q__rates"&&docs[k]&&docs[k].p&&docs[k].p.id)L.push(docs[k])});L.sort(function(a,b){return(a.ts||0)-(b.ts||0)});S.projects=L.map(function(x){return x.p});
 migrate(S);if(!S.projects.length){var p0=newProject(1);S.projects.push(p0);S.cur=p0.id;DP[p0.id]=1}
 var c="";try{c=localStorage.getItem("esq_cur")||""}catch(e){}if(c&&S.projects.some(function(x){return x.id===c}))S.cur=c;if(!S.cur)S.cur=S.projects[0].id}
function show(mount){DL=ESX.dl();if(!S||(!dirtyFlag&&!saveT))loadState();mount.innerHTML="";mount.appendChild(HOST);render()}
function aiText(kind){return kind==="L"?textL():kind==="B"?textB():textQ()}
return{show:show,flush:saveNow,aiText:aiText,P:function(){return S?P():null}};
})();
function vEstq(){const v=$('#view');if(!isRA()){v.innerHTML='<div class="card"><b>📐 Site Estimator</b><div class="mu" style="margin-top:6px">Admin only.</div></div>';return}
 if(!S.db){v.innerHTML='<div class="card mu">Loading…</div>';return}ESQ.show(v)}

