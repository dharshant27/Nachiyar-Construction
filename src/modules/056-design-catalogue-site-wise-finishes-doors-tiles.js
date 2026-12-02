/* ===== Design Catalogue (site-wise finishes: doors, tiles, colours, ceilings, fixtures …) ===== */
const DCC=[
['door','🚪','Doors',['Main door','Main door frame','Main door lock / handle','Bedroom door','Bathroom / toilet door','Pooja door','Kitchen door','Balcony / sliding door','Side fixture (sidelite)']],
['win','🪟','Windows',['Window design','Window grill','UPVC / aluminium window','Ventilator']],
['paint','🎨','Paint & Colour',['Interior wall colour','Accent wall','Ceiling colour','Exterior colour','Texture / wall design','Wallpaper']],
['floor','🔲','Flooring & Tiles',['Floor tile','Skirting','Parking tile','Balcony tile','Granite / marble flooring','Tile pattern / layout']],
['wtile','🧱','Wall Tiles & Cladding',['Toilet wall tile','Kitchen dado','Wall cladding','Highlighter tile']],
['ceil','⬜','Ceiling',['False ceiling design','Cove lighting','POP design']],
['toil','🚽','Toilet & Sanitary',['Closet / EWC','Wash basin','Faucet / tap','Shower / diverter','Health faucet','Mirror','Accessories','Geyser']],
['kit','🍳','Kitchen',['Platform granite','Sink','Modular cabinet','Chimney / hob','Backsplash tile','Kitchen tap']],
['cup','🗄','Cupboards & Wardrobe',['Wardrobe shutter sheet','Loft','Inside layout','Handles','TV unit','Shoe rack','Pooja unit']],
['stair','🪜','Staircase & Handrail',['Staircase tile / granite','Handrail design','Baluster','Step nosing']],
['gate','🚧','Gates & Grills',['Main gate','Wicket gate','Security / safety gate','Balcony grill','Compound wall grill','Staircase grill']],
['elev','🏠','Elevation',['Elevation design','Elevation stone / tile','Parapet design','Pergola','Name board']],
['light','💡','Lighting & Electrical',['Light fixture','Chandelier','Wall light','Outdoor light','Switches & plates','Fan','Smart / automation']],
['lam','🪵','Laminates, Plywood & MDF',['Laminate / veneer','Plywood / block board','MDF / HDHMR','Mica / sunmica','Edge band']],
['hw','🔩','Hardware & Locks',['Door lock','Handle / knob','Hinges & channels','Kitchen hardware','Glass fittings']],
['wire','🔌','Wires & Switches',['Modular switches','Wires & cables','MCB / DB box']],
['furn','🛋','Furniture & Others',['Curtain / blinds','Furniture','Decor','Solar / water tank','Other']]
];
const DCR=['Main door','Hall','Master Bedroom','Bedroom 1','Bedroom 2','Bedroom 3','Kitchen','Dining','Pooja','Toilet 1','Toilet 2','Toilet 3','Staircase','Balcony','Parking','Sit-out','Elevation','Compound','Terrace','All rooms'];
const DCS=[['prop','Proposed'],['fin','Client finalised'],['ord','Ordered'],['inst','Installed']];
const DCM=[['cat','Catalogue'],['show','Showroom visit'],['cli','Client photo (WhatsApp)'],['net','Online / Internet'],['site','Seen at another site']];
const DCV={site:'',view:'cat',cat:'',sub:'',st:'',q:'',L:null,M:null,mst:0,err:'',img:{},busy:false};
const dcM=()=>DCV.M||DCC;
const dcCat=k=>dcM().find(c=>c[0]===k)||[k||'x','📦',k||'Other',[]];
const dcMI=()=>{if(!DCV.M)DCV.M=DCC.map(c=>[c[0],c[1],c[2],c[3].slice()]);return DCV.M};
async function dcSaveM(){await S.db.collection('dcm').doc('cfg').set({id:'cfg',cats:dcM().map(c=>({k:c[0],i:c[1],n:c[2],s:c[3]})),ts:Date.now()})}
const dcSt=k=>(DCS.find(x=>x[0]===k)||DCS[0])[1];
const dcSrc=k=>(DCM.find(x=>x[0]===k)||[0,''])[1];
async function dcLoad(force){
  if(DCV.L&&!force)return;
  try{const g=await S.db.collection('dcat').get();DCV.L=(g.docs||[]).map(d=>d.data()).filter(x=>x&&x.id);DCV.err=''}
  catch(e){DCV.err=e.code||e.message||'error';if(!DCV.L)DCV.L=[]}
  try{const g3=await S.db.collection('dclib').get();DCV.B=(g3.docs||[]).map(d=>d.data()).filter(x=>x&&x.id)}catch(e){if(!DCV.B)DCV.B=[]}
  try{const g2=await S.db.collection('dcm').doc('cfg').get();if(g2.exists){const c=g2.data().cats;if(Array.isArray(c)&&c.length)DCV.M=c.map(o=>[o.k,o.i||'📦',o.n,Array.isArray(o.s)?o.s:[]])}}catch(e){}
  if(S.tab==='dcat'&&!document.querySelector('.ov'))vCat();
}
function dcItems(noCat){
  const q=low(DCV.q),ci=k=>dcM().findIndex(c=>c[0]===k),si=x=>{const i=dcCat(x.cat)[3].indexOf(x.item);return i<0?99:i},ri=r=>{const i=DCR.findIndex(x=>low(x)===low(r));return i<0?99:i};
  return(DCV.L||[]).filter(x=>(!DCV.site||x.site===DCV.site)&&(noCat||!DCV.cat||x.cat===DCV.cat)&&(noCat||!DCV.sub||x.item===DCV.sub)&&(!DCV.st||(DCV.st==='fin'?x.st!=='prop':DCV.st==='pend'?x.st!=='inst':DCV.st==='var'?x.avr==='var':x.st===DCV.st))&&(!q||low([x.site,x.item,x.room,x.name,x.brand,x.model,x.size,x.rsize,x.spec,x.colour,x.ccode,x.ex,x.srcName,x.shop,x.note,x.ab,x.am,x.ac,x.avn,dcCat(x.cat)[2]].join(' ')).includes(q)))
    .sort((a,b)=>(a.site||'').localeCompare(b.site||'')||ci(a.cat)-ci(b.cat)||si(a)-si(b)||ri(a.room)-ri(b.room)||(a.ts||0)-(b.ts||0));
}
async function dcPh(id){
  if(DCV.img[id]!==undefined)return DCV.img[id];
  let u='';try{const sn=await S.db.collection('photos').doc(id).get();if(sn.exists)u=sn.data().data||''}catch(e){}
  DCV.img[id]=u;return u;
}
async function dcFill(root){
  const els=[...(root||document).querySelectorAll('[data-dcp]')];
  for(const el of els){const id=el.dataset.dcp,u=await dcPh(id);if(!el.isConnected)continue;
    if(u){const st=el.dataset.dcs||'width:84px;height:84px;object-fit:cover;border-radius:8px';el.outerHTML='<img src="'+E(u)+'" alt="" data-dca="img" data-id="'+E(id)+'" style="'+st+';cursor:pointer">'}else el.textContent='🖼'}
}
function dcTitle(x){return x.name||x.item||dcCat(x.cat)[2]}
function dcLine(x){return[x.brand,x.model,x.size&&'Size '+x.size,x.rsize&&'Site size '+x.rsize,x.colour,x.ccode&&'Code '+x.ccode].filter(Boolean).join(' · ')}
const dcAK=['ap','ab','am','ac','az','ash','adt','avr','avn','aby','auts'];
const dcN=s=>String(s==null?'':s).toLowerCase().replace(/[^a-z0-9]+/g,'');
function dcDiffs(x,a){
  const out=[],cmp=(l,e,v)=>{if(dcN(v)&&dcN(e)!==dcN(v))out.push(l+': '+(e||'—')+' → '+v)};
  cmp('Brand',x.brand,a.ab);cmp('Model / code',x.model,a.am);cmp('Colour / code',x.ccode||x.colour,a.ac);cmp('Size',x.rsize||x.size,a.az);
  return out;
}
function dcBadge(x){
  if(x.st==='inst')return x.avr==='var'?['⚠ Fixed – VARIANT','var(--rd)']:['✅ Fixed – matches','var(--gr)'];
  if(x.st&&x.st!=='prop')return['✔ '+dcSt(x.st),'var(--gr)'];
  return['⏳ '+dcSt(x.st),'var(--or)'];
}
function dcThumb(id,sz,cap,ic){
  return'<div style="text-align:center;flex:0 0 '+sz+'px">'+(id?'<div data-dcp="'+E(id)+'" data-dcs="width:'+sz+'px;height:'+sz+'px;object-fit:cover;border-radius:8px" style="width:'+sz+'px;height:'+sz+'px;border:1px dashed var(--ln);border-radius:8px;display:flex;align-items:center;justify-content:center">⏳</div>':'<div style="width:'+sz+'px;height:'+sz+'px;border:1px dashed var(--ln);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:24px">'+ic+'</div>')+(cap?'<div class="mu" style="font-size:11px">'+cap+'</div>':'')+'</div>';
}
function dcProgData(base){
  const by={};base.forEach(x=>{const b=by[x.cat]=by[x.cat]||{n:0,ok:0,v:0,pend:[]};b.n++;if(x.st==='inst'){b.ok++;if(x.avr==='var')b.v++}else b.pend.push(x)});
  return by;
}
function dcProg(base){
  if(!base.length)return'';
  const n=base.length,ok=base.filter(x=>x.st==='inst').length,vr=base.filter(x=>x.avr==='var').length,fin=base.filter(x=>x.st!=='prop').length,pct=Math.round(ok*100/n),by=dcProgData(base);
  return'<div class="card"><div class="row sp"><b>📊 Design completion</b><button data-dca="prog" style="flex:0;white-space:nowrap">💬 Share progress</button></div>'+
    '<div style="height:10px;border-radius:6px;background:var(--ln);margin:8px 0;overflow:hidden"><div style="width:'+pct+'%;height:100%;background:var(--gr)"></div></div>'+
    '<div style="font-size:14px"><b>'+pct+'%</b> fixed · ✅ '+ok+' / '+n+' fixed · ⚠ '+vr+' variant · 🔧 '+(n-ok)+' to fix · ✔ '+fin+' client-approved</div>'+
    '<div class="sc" style="margin-top:6px"><table><tr><th>Product</th><th class="r">Fixed</th><th class="r">To fix</th><th class="r">Variant</th></tr>'+
    dcM().filter(c=>by[c[0]]).map(c=>{const b=by[c[0]];return'<tr><td>'+c[1]+' '+E(c[2])+'</td><td class="r">'+b.ok+'/'+b.n+'</td><td class="r">'+(b.n-b.ok)+'</td><td class="r">'+(b.v?'<b style="color:var(--rd)">'+b.v+'</b>':'–')+'</td></tr>'}).join('')+'</table></div></div>';
}
function dcProgText(base){
  const site=DCV.site||'All sites',n=base.length,ok=base.filter(x=>x.st==='inst'),vr=ok.filter(x=>x.avr==='var'),pend=base.filter(x=>x.st!=='inst');
  const ln=x=>'• '+(x.room?x.room+' – ':'')+(x.item||dcCat(x.cat)[2])+(x.name?': '+x.name:'');
  let t='*Nachiyar Construction – Design completion*\n🏗 *'+site+'*\n✅ Fixed '+ok.length+' / '+n+' ('+Math.round(ok.length*100/Math.max(1,n))+'%)'+(vr.length?'  ⚠ Variant '+vr.length:'')+'\n';
  if(vr.length){t+='\n⚠ *Variants (client design vs fixed)*\n';vr.forEach(x=>{t+=ln(x)+' – '+(x.avn||dcDiffs(x,{ab:x.ab,am:x.am,ac:x.ac,az:x.az}).join('; ')||'variant')+'\n'})}
  if(pend.length){t+='\n🔧 *Pending to fix*\n';dcM().forEach(c=>{const l=pend.filter(x=>x.cat===c[0]);if(l.length){t+=c[1]+' '+c[2]+'\n';l.forEach(x=>t+=ln(x)+' ('+dcSt(x.st)+')\n')}})}
  if(ok.length){t+='\n✅ *Fixed*\n';ok.forEach(x=>t+=ln(x)+(x.adt?' ('+dFmt(x.adt)+')':'')+'\n')}
  return t;
}
function dcFix(x){
  const ex=[['Brand',x.brand],['Model',x.model],['Colour/code',[x.colour,x.ccode].filter(Boolean).join(' ')],['Size',x.rsize||x.size]].filter(r=>r[1]).map(r=>r[0]+': '+r[1]).join(' · ');
  const d=ovx('<b>🔧 Fixed / completed – '+E(dcTitle(x))+'</b>'+
    '<div class="note" style="margin-top:4px"><b>📐 Client expected</b><br>'+E(ex||'—')+'</div>'+
    ((x.ph||[]).length?'<div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">'+x.ph.slice(0,3).map(id=>dcThumb(id,64,'',''))+'</div>':'').replace(/,/g,'')+
    '<label>Fixed on (date)</label><input type="date" id="dc_ad" value="'+E(x.adt||today())+'">'+
    '<div class="mu" style="margin-top:6px">வாங்கி fit பண்ணினது வேற இருந்தா மட்டும் கீழ எழுதுங்க (காலியா விட்டா "same as expected").</div>'+
    '<div class="g2"><div><label>Actual brand</label><input id="dc_ab" value="'+E(x.ab||'')+'" placeholder="'+E(x.brand||'')+'"></div><div><label>Actual model / code</label><input id="dc_am" value="'+E(x.am||'')+'" placeholder="'+E(x.model||'')+'"></div></div>'+
    '<div class="g2"><div><label>Actual colour / code</label><input id="dc_ac" value="'+E(x.ac||'')+'" placeholder="'+E(x.ccode||x.colour||'')+'"></div><div><label>Actual size</label><input id="dc_az" value="'+E(x.az||'')+'" placeholder="'+E(x.rsize||x.size||'')+'"></div></div>'+
    '<label>Bought from (shop)</label><input id="dc_ash" value="'+E(x.ash||x.shop||'')+'">'+
    '<div id="dc_df" class="note" style="margin-top:8px;display:none"></div>'+
    '<label>Result</label><select id="dc_av"><option value="match"'+(x.avr!=='var'?' selected':'')+'>✅ Same as client design</option><option value="var"'+(x.avr==='var'?' selected':'')+'>⚠ Variant – different from client design</option></select>'+
    '<label>Variance note (what is different / why)</label><input id="dc_an" value="'+E(x.avn||'')+'" placeholder="e.g. same design not available, client agreed">'+
    '<label>Photos of what was fixed (up to 4)</label>'+((x.ap||[]).length?'<div class="row" style="flex-wrap:wrap;gap:6px">'+x.ap.map(id=>'<div style="text-align:center">'+dcThumb(id,64,'','')+'<label style="font-size:11px;font-weight:normal"><input type="checkbox" data-dcrma="'+E(id)+'" style="width:auto"> remove</label></div>').join('')+'</div>':'')+
    '<input type="file" id="dc_af" accept="image/*" multiple style="margin-top:6px">',
    'Save as fixed',async o=>{
      if(DCV.busy)return false;
      const g=i=>o.querySelector('#'+i).value.trim(),rm=[...o.querySelectorAll('[data-dcrma]')].filter(b=>b.checked).map(b=>b.dataset.dcrma),files=[...(o.querySelector('#dc_af').files||[])],keep=(x.ap||[]).filter(i=>!rm.includes(i));
      if(!keep.length&&!files.length){note('Fit பண்ணின photo attach பண்ணுங்க',1);return false}
      if(keep.length+files.length>4){note('Maximum 4 photos',1);return false}
      DCV.busy=true;note('Saving… photos upload ஆகுது');
      try{
        const ap=keep.slice();
        for(const f of files){try{const u=await shrink(f),id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await S.db.collection('photos').doc(id).set({data:u,by:S.me.name,ts:Date.now(),dcat:1,act:1,site:x.site});DCV.img[id]=u;ap.push(id)}catch(e){note('Photo failed ('+f.name+'): '+(e.message||e.code||''),1)}}
        if(!ap.length){DCV.busy=false;note('Photo upload ஆகலை – மறுபடி try பண்ணுங்க',1);return false}
        const a={ab:g('dc_ab'),am:g('dc_am'),ac:g('dc_ac'),az:g('dc_az')},df=dcDiffs(x,a);let avr=g('dc_av');if(df.length&&avr==='match'&&!g('dc_an'))avr='var';
        const n=Object.assign({},x,a,{ap,ash:g('dc_ash'),adt:g('dc_ad')||today(),avr,avn:g('dc_an')||(avr==='var'?df.join('; '):''),aby:S.me.name||'',auts:Date.now(),st:'inst',uts:Date.now(),fts:x.fts||Date.now()});
        await S.db.collection('dcat').doc(x.id).set(n);
        for(const r of rm){try{await S.db.collection('photos').doc(r).delete();delete DCV.img[r]}catch(e){}}
        DCV.L[DCV.L.findIndex(y=>y.id===x.id)]=n;DCV.busy=false;note(avr==='var'?'Saved – marked as VARIANT':'Saved – fixed ✅');setTimeout(()=>{if(S.tab==='dcat')vCat()},30);return true;
      }catch(e){DCV.busy=false;note('Could not save: '+(e.code||e.message),1);return false}
    });
  const upd=()=>{const a={ab:d.querySelector('#dc_ab').value,am:d.querySelector('#dc_am').value,ac:d.querySelector('#dc_ac').value,az:d.querySelector('#dc_az').value},df=dcDiffs(x,a),b=d.querySelector('#dc_df');
    if(df.length){b.style.display='block';b.innerHTML='<b>⚠ Differences from client design</b><br>'+df.map(E).join('<br>');d.querySelector('#dc_av').value='var'}else b.style.display='none'};
  ['dc_ab','dc_am','dc_ac','dc_az'].forEach(i=>d.querySelector('#'+i).addEventListener('input',upd));upd();
  dcFill(d);
}
function dcCard(x,can,showSite){
  const c=dcCat(x.cat),p=(x.ph||[])[0],n=(x.ph||[]).length,fin=x.st&&x.st!=='prop';
  return'<div class="card" style="padding:10px"><div class="row" style="gap:10px;align-items:flex-start;flex-wrap:nowrap">'+
    '<div style="flex:0 0 auto;display:flex;gap:6px">'+dcThumb(p,x.ap&&x.ap.length?72:84,x.ap&&x.ap.length?'Expected':(n>1?'+'+(n-1)+' more':''),c[1])+(x.ap&&x.ap.length?dcThumb(x.ap[0],72,'Fixed',''):'')+'</div>'+
    '<div style="flex:1;min-width:0"><b>'+E(dcTitle(x))+'</b><div class="mu">'+c[1]+' '+E(x.item||c[2])+(x.room?' · 📍 '+E(x.room):'')+(showSite&&x.site?' · 🏗 '+E(x.site):'')+'</div>'+
    (dcLine(x)?'<div style="font-size:13px">'+E(dcLine(x))+'</div>':'')+
    '<div class="mu" style="font-size:12px">'+E(dcSrc(x.src))+(x.srcName?': '+E(x.srcName):'')+(x.shop?' · 🏪 '+E(x.shop):'')+(x.mode?' · '+(x.mode==='cust'?'Customised':'Ready to buy'):'')+(num(x.price)?' · ₹'+R(x.price)+(x.unit?' / '+E(x.unit):''):'')+'</div>'+
    '<div style="margin-top:4px"><span style="padding:2px 8px;border-radius:10px;font-size:12px;font-weight:700;background:'+dcBadge(x)[1]+';color:#fff">'+E(dcBadge(x)[0])+'</span>'+(x.st==='inst'&&x.adt?' <span class="mu" style="font-size:12px">'+dFmt(x.adt)+'</span>':'')+'</div>'+(x.st==='inst'&&x.avr==='var'?'<div style="font-size:12px;color:var(--rd)">'+E(x.avn||dcDiffs(x,x).join('; ')||'Different from client design')+'</div>':'')+'</div></div>'+
    '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button data-dca="view" data-id="'+E(x.id)+'">👁 View</button>'+'<button data-dca="shp" data-id="'+E(x.id)+'">📤 Share</button>'+(can?'<button data-dca="edit" data-id="'+E(x.id)+'">✏ Edit</button><button data-dca="fix" data-id="'+E(x.id)+'">'+(x.st==='inst'?'🔧 Fixed details':'🔧 Mark fixed')+'</button>'+(x.st==='inst'?'':'<button data-dca="fin" data-id="'+E(x.id)+'">'+(fin?'↩ Mark proposed':'✔ Finalise')+'</button>')+'<button data-dca="copy" data-id="'+E(x.id)+'">📋 Copy to site</button><button class="d" data-dca="del" data-id="'+E(x.id)+'">🗑</button>':'')+'</div></div>';
}
function dcList(){
  const el=$('#dc_list');if(!el)return;
  const can=isA()||pcan('dr_c'),L=dcItems();
  if(!L.length){el.innerHTML='<div class="card mu">இந்த filter-ல் எதுவும் இல்லை. ➕ Add design பட்டனை அழுத்தி முதல் item-ஐ சேருங்க.</div>';return}
  let h='',last='',lastS='';
  L.forEach(x=>{
    const g=(DCV.view==='room'?(x.room||'— no room —'):dcCat(x.cat)[1]+' '+dcCat(x.cat)[2])+(DCV.site?'':' · '+(x.site||'—'));
    if(g!==last){h+='<div style="margin:14px 2px 4px;font-weight:800;font-size:16px;border-bottom:2px solid var(--ln);padding-bottom:2px">'+E(g)+'</div>';last=g;lastS=''}
    if(DCV.view!=='room'&&(x.item||'')!==lastS){h+='<div class="mu" style="margin:8px 2px 2px;font-weight:700">▸ '+E(x.item||'—')+'</div>';lastS=x.item||''}
    h+=dcCard(x,can,!DCV.site);
  });
  el.innerHTML=h;dcFill(el);
}
function vCat(){
  astVis();
  if(!DCV.L){$('#view').innerHTML='<div class="card mu">⏳ Loading design catalogue…</div>';dcLoad();return}
  if(DCV.tab==='lib'){vLib();return}
  if(DCV.mst){dcMaster();return}
  const can=isA()||pcan('dr_c'),sites=siteNames(),base=(DCV.L||[]).filter(x=>!DCV.site||x.site===DCV.site),fin=base.filter(x=>x.st&&x.st!=='prop').length;
  const cnt={};base.forEach(x=>cnt[x.cat]=(cnt[x.cat]||0)+1);
  const chip=(a,k,l,on)=>'<button data-dca="'+a+'" data-k="'+E(k)+'" class="'+(on?'p':'')+'" style="flex:0 0 auto;white-space:nowrap;min-height:34px;padding:4px 10px">'+l+'</button>';
  const subs=DCV.cat?dcCat(DCV.cat)[3]:[],scnt={};base.filter(x=>x.cat===DCV.cat).forEach(x=>scnt[x.item]=(scnt[x.item]||0)+1);
  let h='<div class="card">'+dcTabs()+'<div class="row sp"><b>🎨 Design Catalogue</b><button data-dca="ref" style="flex:0;white-space:nowrap">🔄</button></div>'+
    '<div class="mu" style="margin-top:4px">Site-wise finishes – door, tile, colour, ceiling, fixtures… client finalise பண்ணின design-ஐ photo + product details-ஓட save பண்ணி வையுங்க. அடுத்த work-க்கு முன்னாடி இங்கே பாத்து order பண்ணலாம்.</div>'+
    '<label>Site</label><select id="dc_site"><option value="">All sites</option>'+sites.map(n=>'<option value="'+E(n)+'"'+(n===DCV.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select>'+
    '<input id="dc_q" placeholder="🔍 Search – brand, room, colour, door…" value="'+E(DCV.q)+'" style="margin-top:8px">'+
    '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'+chip('view','cat','By category',DCV.view==='cat')+chip('view','room','By room',DCV.view==='room')+chip('st','','All status',!DCV.st)+chip('st','prop','⏳ Proposed',DCV.st==='prop')+chip('st','fin','✔ Client finalised',DCV.st==='fin')+chip('st','pend','🔧 To fix',DCV.st==='pend')+chip('st','inst','✅ Fixed',DCV.st==='inst')+chip('st','var','⚠ Variants',DCV.st==='var')+'</div>'+
    '<div class="mu" style="margin-top:6px">'+base.length+' item(s) · ✔ '+fin+' finalised</div>'+
    '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'+(can?'<button class="p" data-dca="add">➕ Add design</button>':'')+'<button data-dca="pdf">📄 PDF</button><button data-dca="wa">💬 WhatsApp text</button>'+(can?'<button data-dca="mst">⚙ Customise list</button>':'')+'</div></div>'+
    dcProg(base)+'<div class="card"><div class="mu" style="margin-bottom:4px">Product ▸ scroll →</div><div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch">'+chip('cat','',' All',!DCV.cat)+dcM().map(c=>chip('cat',c[0],c[1]+' '+c[2]+(cnt[c[0]]?' ('+cnt[c[0]]+')':''),DCV.cat===c[0])).join('')+'</div>'+
    (DCV.cat?'<div class="mu" style="margin:6px 0 4px">Sub-product ▸ scroll →</div><div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch">'+chip('sub','',' All',!DCV.sub)+subs.map(sb=>chip('sub',sb,E(sb)+(scnt[sb]?' ('+scnt[sb]+')':''),DCV.sub===sb)).join('')+'</div>':'')+'</div>'+
    (DCV.err?'<div class="card errc">Could not load some data ('+E(DCV.err)+')</div>':'')+'<div id="dc_list"></div>';
  $('#view').innerHTML=h;dcList();
}
function dcForm(x,pre,pend){
  pend=pend||[];
  x=x||{cat:DCV.cat||dcM()[0][0],item:DCV.sub||'',site:pre||DCV.site||'',st:'prop',src:'cat',mode:'rtb',ph:[]};
  const d=ovx('<b>'+(x.id?'✏ Edit design':'➕ Add design')+'</b>'+
    '<label>Site</label><select id="dc_s"><option value="">— choose site —</option>'+siteNames().map(n=>'<option value="'+E(n)+'"'+(n===x.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select>'+
    '<div class="g2"><div><label>Product</label><select id="dc_c">'+dcM().map(c=>'<option value="'+E(c[0])+'"'+(c[0]===x.cat?' selected':'')+'>'+c[1]+' '+E(c[2])+'</option>').join('')+'</select></div><div><label>Sub-product</label><select id="dc_is"></select></div></div>'+
    '<div id="dc_nw" style="display:none"><input id="dc_i" placeholder="New sub-product name" value="'+E(x.item||'')+'"><label style="display:flex;gap:8px;align-items:center;font-weight:normal;margin-top:4px"><input type="checkbox" id="dc_am" checked style="width:auto">Add to my list (next time dropdown-ல வரும்)</label></div>'+
    '<label>Room / location</label><input id="dc_r" list="dc_rl" value="'+E(x.room||'')+'" placeholder="e.g. Master Bedroom"><datalist id="dc_rl">'+DCR.map(r=>'<option value="'+E(r)+'">').join('')+'</datalist>'+
    '<label>Design / product name</label><input id="dc_n" value="'+E(x.name||'')+'" placeholder="e.g. Teak panel door – design D-12">'+
    '<div class="g2"><div><label>Brand</label><input id="dc_b" value="'+E(x.brand||'')+'"></div><div><label>Model / code</label><input id="dc_m" value="'+E(x.model||'')+'"></div></div>'+
    '<div class="g2"><div><label>Colour / shade name</label><input id="dc_k" value="'+E(x.colour||'')+'"></div><div><label>Shade / colour code</label><input id="dc_cc" value="'+E(x.ccode||'')+'"></div></div>'+
    '<div class="g2"><div><label>Product size (photo / catalogue)</label><input id="dc_z" value="'+E(x.size||'')+'" placeholder="e.g. 7×3.5 ft, 2×2 ft"></div><div><label>Required size at site</label><input id="dc_rz" value="'+E(x.rsize||'')+'" placeholder="e.g. opening 7\'×3\'6&quot;"></div></div>'+
    '<label>Specification (thickness, frame, material…)</label><input id="dc_sp" value="'+E(x.spec||'')+'" placeholder="e.g. 35 mm flush, 4×2 teak frame">'+
    '<label>Extra details (one per line – Label: value)</label><textarea id="dc_x" rows="3" style="width:100%" placeholder="Lock: Godrej mortise&#10;Hinges: 4 nos SS&#10;Finish: Melamine polish">'+E(x.ex||'')+'</textarea>'+
    '<div class="g2"><div><label>Type</label><select id="dc_t"><option value="rtb"'+(x.mode!=='cust'?' selected':'')+'>Ready to buy</option><option value="cust"'+(x.mode==='cust'?' selected':'')+'>Customised / made-to-order</option></select></div><div><label>Chosen from</label><select id="dc_o">'+DCM.map(m=>'<option value="'+m[0]+'"'+(m[0]===x.src?' selected':'')+'>'+m[1]+'</option>').join('')+'</select></div></div>'+
    '<label>Catalogue / showroom name (+ page no.)</label><input id="dc_sn" value="'+E(x.srcName||'')+'" placeholder="e.g. Greenlam catalogue p.34">'+
    '<label>Shop / showroom &amp; contact</label><input id="dc_sh" value="'+E(x.shop||'')+'" placeholder="Shop name, area, phone">'+
    '<div class="g2"><div><label>Approx. price ₹</label><input id="dc_p" inputmode="decimal" value="'+E(x.price||'')+'"></div><div><label>Per (unit)</label><input id="dc_u" value="'+E(x.unit||'')+'" placeholder="sq.ft / piece / set"></div></div>'+
    '<label>Quantity / area</label><input id="dc_q2" value="'+E(x.qty||'')+'" placeholder="e.g. 4 nos / 850 sq.ft">'+
    '<label>Status</label><select id="dc_st">'+DCS.map(s=>'<option value="'+s[0]+'"'+(s[0]===x.st?' selected':'')+'>'+s[1]+'</option>').join('')+'</select>'+
    '<label>Note</label><input id="dc_nt" value="'+E(x.note||'')+'" placeholder="Client remarks…">'+
    '<label>Photos (up to 6)</label>'+((x.ph||[]).length?'<div id="dc_ex" class="row" style="flex-wrap:wrap;gap:6px">'+x.ph.map(id=>'<div style="text-align:center"><div data-dcp="'+E(id)+'" data-dcs="width:64px;height:64px;object-fit:cover;border-radius:8px" style="width:64px;height:64px">⏳</div><label style="font-size:11px;font-weight:normal"><input type="checkbox" data-dcrm="'+E(id)+'" style="width:auto"> remove</label></div>').join('')+'</div>':'')+
    (pend.length?'<div class="mu" style="margin-top:4px">📎 Catalogue-ல இருந்து crop பண்ணின image:</div><div class="row" style="flex-wrap:wrap;gap:6px">'+pend.map((u,i)=>'<div style="text-align:center"><img src="'+E(u)+'" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:8px"><label style="font-size:11px;font-weight:normal"><input type="checkbox" data-dcpd="'+i+'" style="width:auto"> remove</label></div>').join('')+'</div>':'')+
    '<input type="file" id="dc_f" accept="image/*" multiple style="margin-top:6px">',
    'Save',async o=>{
      if(DCV.busy)return false;
      const g=i=>o.querySelector('#'+i).value.trim(),site=g('dc_s'),isNew=g('dc_is')==='__new',item=isNew?g('dc_i'):g('dc_is');
      if(!site){note('Choose the site',1);return false}if(!item&&!g('dc_n')){note('Choose the sub-product or enter the design name',1);return false}
      const rm=[...o.querySelectorAll('[data-dcrm]')].filter(b=>b.checked).map(b=>b.dataset.dcrm),files=[...(o.querySelector('#dc_f').files||[])];
      const rmP=[...o.querySelectorAll('[data-dcpd]')].filter(b=>b.checked).map(b=>b.dataset.dcpd),pk=pend.filter((u,i)=>!rmP.includes(String(i)));
      const keepIds=(x.ph||[]).filter(i=>!rm.includes(i));if(keepIds.length+files.length+pk.length>6){note('Maximum 6 photos per design',1);return false}
      DCV.busy=true;note('Saving… photos upload ஆகுது, wait பண்ணுங்க');
      try{
        const ph=keepIds.slice();
        for(const u of pk){try{const pid='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await S.db.collection('photos').doc(pid).set({data:u,by:S.me.name,ts:Date.now(),dcat:1,site});DCV.img[pid]=u;ph.push(pid)}catch(e){note('Cropped image save failed: '+(e.message||e.code||''),1)}}
        for(const f of files){try{const u=await shrink(f),id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await S.db.collection('photos').doc(id).set({data:u,by:S.me.name,ts:Date.now(),dcat:1,site});DCV.img[id]=u;ph.push(id)}catch(e){note('Photo failed ('+f.name+'): '+(e.message||e.code||''),1)}}
        const id=x.id||'dc'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),st=g('dc_st'),cat=g('dc_c');
        if(isNew&&item&&o.querySelector('#dc_am').checked&&(isA()||pcan('dr_c'))){const m=dcMI().find(c=>c[0]===cat);if(m&&!m[3].some(z=>low(z)===low(item))){m[3].push(item);try{await dcSaveM()}catch(e){}}}
        const doc={id,site,cat,item,room:g('dc_r'),name:g('dc_n'),brand:g('dc_b'),model:g('dc_m'),size:g('dc_z'),rsize:g('dc_rz'),spec:g('dc_sp'),colour:g('dc_k'),ccode:g('dc_cc'),ex:g('dc_x'),mode:g('dc_t'),src:g('dc_o'),srcName:g('dc_sn'),shop:g('dc_sh'),price:g('dc_p'),unit:g('dc_u'),qty:g('dc_q2'),st,note:g('dc_nt'),ph,by:x.by||S.me.id||'',byName:x.byName||S.me.name||'',ts:x.ts||Date.now(),uts:Date.now(),fts:st!=='prop'?(x.fts||Date.now()):0};
        if(x.id)dcAK.forEach(k=>{if(x[k]!==undefined)doc[k]=x[k]});
        await S.db.collection('dcat').doc(id).set(doc);
        for(const r of rm){try{await S.db.collection('photos').doc(r).delete();delete DCV.img[r]}catch(e){}}
        const i=DCV.L.findIndex(y=>y.id===id);if(i>=0)DCV.L[i]=doc;else DCV.L.push(doc);
        DCV.busy=false;note('Saved to catalogue');setTimeout(()=>{if(S.tab==='dcat')vCat()},30);return true;
      }catch(e){DCV.busy=false;note('Could not save: '+(e.code||e.message),1);return false}
    });
  const cs=d.querySelector('#dc_c'),is=d.querySelector('#dc_is'),nw=d.querySelector('#dc_nw');
  const fillIs=()=>{const subs=dcCat(cs.value)[3],cur=is.dataset.cur!==undefined?is.dataset.cur:x.item;is.innerHTML='<option value="">— choose —</option>'+subs.map(r=>'<option value="'+E(r)+'"'+(r===cur?' selected':'')+'>'+E(r)+'</option>').join('')+(cur&&!subs.includes(cur)&&cs.value===x.cat?'<option value="'+E(cur)+'" selected>'+E(cur)+'</option>':'')+'<option value="__new">➕ Other / new…</option>';nw.style.display=is.value==='__new'?'block':'none'};
  cs.onchange=()=>{is.dataset.cur='';fillIs()};is.onchange=()=>{nw.style.display=is.value==='__new'?'block':'none';if(is.value==='__new'){d.querySelector('#dc_i').value='';d.querySelector('#dc_i').focus()}};fillIs();
  dcFill(d);
}
function dcMaster(){
  const M=dcM(),cn={};(DCV.L||[]).forEach(x=>cn[x.cat]=(cn[x.cat]||0)+1);
  let h='<div class="card"><div class="row sp"><b>⚙ Customise products & sub-products</b><button data-dca="mback" style="flex:0;white-space:nowrap">‹ Back</button></div><div class="mu" style="margin-top:4px">இங்க ஒரு தடவை list set பண்ணினா போதும் – Add design-ல dropdown-ஆ வரும். Product (Door) கீழ sub-product (Main door, Bedroom door…) சேர்க்கலாம், பேர் மாத்தலாம், நீக்கலாம்.</div><div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="p" data-dca="mnp">➕ New product</button><button data-dca="mreset">↺ Add missing defaults</button></div></div>';
  M.forEach((c,i)=>{
    h+='<div class="card"><div class="row sp"><b>'+c[1]+' '+E(c[2])+'</b><span class="mu">'+(cn[c[0]]||0)+' design(s)</span></div><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:6px">'+
      (c[3].length?c[3].map((s,j)=>'<span style="display:inline-flex;gap:2px;align-items:center;border:1px solid var(--ln);border-radius:14px;padding:2px 2px 2px 10px;font-size:13px">'+E(s)+'<button data-dca="mes" data-i="'+i+'" data-j="'+j+'" style="min-height:26px;padding:0 6px;flex:0">✏</button><button class="d" data-dca="mds" data-i="'+i+'" data-j="'+j+'" style="min-height:26px;padding:0 6px;flex:0">✖</button></span>').join(''):'<span class="mu">No sub-products yet</span>')+'</div>'+
      '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button data-dca="mas" data-i="'+i+'">➕ Sub-product</button><button data-dca="mep" data-i="'+i+'">✏ Rename</button><button data-dca="mup" data-i="'+i+'">⬆</button><button data-dca="mdn" data-i="'+i+'">⬇</button><button class="d" data-dca="mdp" data-i="'+i+'">🗑 Product</button></div></div>';
  });
  $('#view').innerHTML=h;
}
async function dcMAct(a,b){
  const i=+b.dataset.i,j=+b.dataset.j;
  if(a==='mst'){DCV.mst=1;vCat();return}
  if(a==='mback'){DCV.mst=0;vCat();return}
  const M=dcMI(),c=M[i];
  if(a==='mnp'){const r=await dlg('<b>➕ New product</b><label>Name</label><input placeholder="e.g. Pooja Room"><label>Icon (emoji, optional)</label><input placeholder="🛕">');if(!r||!(r[0]||'').trim())return;M.push(['x'+Date.now().toString(36),(r[1]||'').trim()||'📦',r[0].trim(),[]])}
  else if(a==='mreset'){DCC.forEach(d=>{let m=M.find(z=>z[0]===d[0]);if(!m){M.push([d[0],d[1],d[2],d[3].slice()]);return}d[3].forEach(s=>{if(!m[3].some(z=>low(z)===low(s)))m[3].push(s)})})}
  else if(a==='mas'){const r=await dlg('<b>➕ Sub-product under '+E(c[2])+'</b><input placeholder="e.g. Pooja room door">');if(!r||!(r[0]||'').trim())return;if(c[3].some(z=>low(z)===low(r[0])))return note('Already in the list',1);c[3].push(r[0].trim())}
  else if(a==='mes'){const r=await dlg('<b>✏ Rename sub-product</b><input value="'+E(c[3][j])+'">');if(!r||!(r[0]||'').trim())return;const old=c[3][j],nw=r[0].trim();c[3][j]=nw;const mine=(DCV.L||[]).filter(x=>x.cat===c[0]&&x.item===old);for(const x of mine){x.item=nw;try{await S.db.collection('dcat').doc(x.id).set(x)}catch(e){}}}
  else if(a==='mds'){if(!(await cf('Remove "'+c[3][j]+'" from the list? (existing designs keep their name)')))return;c[3].splice(j,1)}
  else if(a==='mep'){const r=await dlg('<b>✏ Rename product</b><label>Name</label><input value="'+E(c[2])+'"><label>Icon</label><input value="'+E(c[1])+'">');if(!r||!(r[0]||'').trim())return;c[2]=r[0].trim();c[1]=(r[1]||'').trim()||c[1]}
  else if(a==='mup'){if(i>0){M.splice(i-1,0,M.splice(i,1)[0])}}
  else if(a==='mdn'){if(i<M.length-1){M.splice(i+1,0,M.splice(i,1)[0])}}
  else if(a==='mdp'){const n=(DCV.L||[]).filter(x=>x.cat===c[0]).length;if(n)return note(c[2]+'-ல '+n+' design(s) இருக்கு – முதல்ல அவற்றை delete பண்ணுங்க',1);if(!(await cf('Delete product "'+c[2]+'" and its sub-products list?')))return;M.splice(i,1);if(DCV.cat===c[0]){DCV.cat='';DCV.sub=''}}
  try{await dcSaveM();note('List saved')}catch(e){note('Could not save list: '+(e.code||e.message),1)}
  vCat();
}
function dcText(L){
  if(!L.length)return'';
  const by={};L.forEach(x=>{(by[x.site||'—']=by[x.site||'—']||[]).push(x)});
  let t='*Nachiyar Construction – Design & Finishes*\n';
  Object.keys(by).forEach(s=>{t+='\n🏗 *'+s+'*\n';let lc='';by[s].forEach(x=>{const c=dcCat(x.cat);if(c[0]!==lc){t+='\n'+c[1]+' *'+c[2]+'*\n';lc=c[0]}
    t+='• '+(x.room?x.room+' – ':'')+(x.item?x.item+': ':'')+dcTitle(x)+(dcLine(x)?' ('+dcLine(x)+')':'')+(x.spec?' – '+x.spec:'')+(x.srcName?' [📖 '+x.srcName+']':'')+(x.shop?' [🏪 '+x.shop+']':'')+' – '+dcSt(x.st)+(x.st==='inst'?(x.avr==='var'?' ⚠ VARIANT: '+(x.avn||'different from client design'):' ✅ matches client design'):'')+'\n'+(x.ex?x.ex.split('\n').filter(z=>z.trim()).map(z=>'   ◦ '+z.trim()+'\n').join(''):'')})});
  return t;
}
function dcDraw(x,im,px,py,w,h){const r=Math.max(w/im.width,h/im.height),sw=w/r,sh=h/r;x.save();x.beginPath();x.rect(px,py,w,h);x.clip();x.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,px,py,w,h);x.restore();x.strokeStyle='#cfd6df';x.lineWidth=2;x.strokeRect(px,py,w,h)}
function dcWrapL(x,s,z,mw,b,max){
  x.font=(b?'bold ':'')+z+'px Arial,"Noto Sans Tamil",sans-serif';const out=[];let cur='';
  String(s||'').split(/\s+/).filter(Boolean).forEach(w=>{const t=cur?cur+' '+w:w;if(cur&&x.measureText(t).width>mw){out.push(cur);cur=w}else cur=t});
  if(cur)out.push(cur);return out.slice(0,max||4);
}
function dcLoadImg(u){return new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=u})}
async function dcPdf(L0){
  const L=L0||dcItems();if(!L.length)return note('Print பண்ண items இல்ல',1);
  note('PDF தயாராகுது…');
  const P=Pdf(false),W=P.W,H=P.H,LIM=H-125,site=L0?(L0[0].site||'Site'):(DCV.site||'All sites');
  P.T('DESIGN & FINISHES CATALOGUE',60,P.y+36,40,1);P.y+=58;
  P.T(site+(!L0&&DCV.cat?' · '+dcCat(DCV.cat)[2]+(DCV.sub?' ▸ '+DCV.sub:''):'')+(!L0&&DCV.st?' · '+(DCV.st==='fin'?'Finalised':dcSt(DCV.st)):''),60,P.y+26,28,0);P.y+=36;
  P.T('Date '+dFmt(today())+'  ·  '+L.length+' item(s)  ·  '+L.filter(x=>x.st&&x.st!=='prop').length+' finalised',60,P.y+22,22,0);P.y+=34;P.L();P.y+=22;
  let ls='',lc='';
  for(const x of L){
    const ids=(x.ph||[]).slice(0,x.ap&&x.ap.length?1:2).map(i=>[i,x.ap&&x.ap.length?'EXPECTED':'']).concat((x.ap||[]).slice(0,1).map(i=>[i,'FIXED'])),ims=[],caps=[];for(const [id,cp] of ids){const u=await dcPh(id);if(u){const im=await dcLoadImg(u);if(im){ims.push(im);caps.push(cp)}}}
    const iw=210,ih=160,tx=60+(ims.length?ims.length*(iw+10)+6:0),mw=W-60-tx;
    const lines=[];
    dcWrapL(P.x,dcTitle(x),26,mw,1,2).forEach(s=>lines.push([s,26,1]));
    dcWrapL(P.x,(x.room?x.room+' · ':'')+(x.item||'')+' · '+dcSt(x.st),22,mw,0,2).forEach(s=>lines.push([s,22,0]));
    if(dcLine(x))dcWrapL(P.x,dcLine(x),22,mw,0,3).forEach(s=>lines.push([s,22,0]));
    if(x.spec)dcWrapL(P.x,'Spec: '+x.spec,20,mw,0,2).forEach(s=>lines.push([s,20,0]));
    (x.ex||'').split('\n').filter(z=>z.trim()).slice(0,6).forEach(z=>dcWrapL(P.x,'• '+z.trim(),20,mw,0,1).forEach(t=>lines.push([t,20,0])));
    dcWrapL(P.x,dcSrc(x.src)+(x.srcName?': '+x.srcName:'')+(x.shop?' · '+x.shop:''),20,mw,0,2).forEach(s=>lines.push([s,20,0]));
    const pr=(x.mode==='cust'?'Customised':'Ready to buy')+(num(x.price)?' · Rs '+R(x.price)+(x.unit?' / '+x.unit:''):'')+(x.qty?' · Qty '+x.qty:'');
    lines.push([pr,20,0]);
    if(x.st==='inst'){const fx=[x.adt&&'Fixed '+dFmt(x.adt),x.ab,x.am,x.ac,x.az].filter(Boolean).join(' · ');dcWrapL(P.x,(x.avr==='var'?'VARIANT – ':'Matches client design – ')+fx+(x.avn?' – '+x.avn:''),20,mw,1,3).forEach(s=>lines.push([s,20,1]))}
    if(x.note)dcWrapL(P.x,'Note: '+x.note,20,mw,0,2).forEach(s=>lines.push([s,20,0]));
    const th=lines.reduce((t,l)=>t+l[1]+8,0),bh=Math.max(ims.length?ih:0,th)+26,hd=((x.site||'')!==ls&&!DCV.site?60:0)+(x.cat!==lc||(x.site||'')!==ls?48:0);
    if(P.y+hd+bh>LIM){P.np();ls='\u0000';lc=''}
    const nh=((x.site||'')!==ls&&!DCV.site),nc=(x.cat!==lc||(x.site||'')!==ls);
    if(nh){P.T(x.site||'—',60,P.y+30,30,1);P.y+=46}
    if(nc){P.T(dcCat(x.cat)[2].toUpperCase(),60,P.y+24,24,1);P.y+=34}
    ls=x.site||'';lc=x.cat;
    ims.forEach((im,i)=>{const px=60+i*(iw+10);dcDraw(P.x,im,px,P.y,iw,ih);if(caps[i]){P.x.fillStyle=caps[i]==='FIXED'?(x.avr==='var'?'rgba(192,57,43,.9)':'rgba(18,128,62,.9)'):'rgba(18,35,70,.88)';P.x.fillRect(px,P.y+ih-28,iw,28);P.x.fillStyle='#fff';P.x.font='bold 17px Arial,sans-serif';P.x.textAlign='left';P.x.fillText(caps[i],px+8,P.y+ih-9)}});
    let yy=P.y+22;lines.forEach(l=>{P.T(l[0],tx,yy,l[1],l[2],'left',mw);yy+=l[1]+8});
    P.y+=bh;P.x.fillStyle='#e3e8ef';P.x.fillRect(60,P.y-12,W-120,1.5);
  }
  await pdfShow(P,'Design-Catalogue-'+site.replace(/[^A-Za-z0-9]+/g,'_')+'.pdf','Design catalogue',site,dcText(L));
}
function dcActView(x){
  if(x.st!=='inst')return'';
  const rows=[['Fixed on',x.adt?dFmt(x.adt):''],['Actual brand',x.ab],['Actual model / code',x.am],['Actual colour / code',x.ac],['Actual size',x.az],['Bought from',x.ash],['Fixed / updated by',x.aby]].filter(r=>r[1]),df=dcDiffs(x,x);
  return'<div class="mu" style="margin-top:10px"><b>🔧 ACTUALLY FIXED</b></div>'+((x.ap||[]).length?'<div style="margin-top:6px">'+x.ap.map(id=>'<div data-dcp="'+E(id)+'" data-dcs="width:100%;border-radius:10px;margin-bottom:8px" style="min-height:60px">⏳</div>').join('')+'</div>':'')+
    '<div class="note" style="margin-top:6px;border-left:4px solid '+(x.avr==='var'?'var(--rd)':'var(--gr)')+'"><b>'+(x.avr==='var'?'⚠ VARIANT – different from client design':'✅ Matches client design')+'</b>'+(x.avn?'<br>'+E(x.avn):'')+(df.length&&!x.avn?'<br>'+df.map(E).join('<br>'):'')+'</div>'+
    (rows.length?'<div class="sc" style="margin-top:6px"><table>'+rows.map(r=>'<tr><td class="mu">'+E(r[0])+'</td><td>'+E(String(r[1]))+'</td></tr>').join('')+'</table></div>':'');
}
async function dcView(x){
  const c=dcCat(x.cat),rows=[['Site',x.site],['Product',c[1]+' '+c[2]],['Sub-product',x.item],['Room / location',x.room],['Design / product',x.name],['Brand',x.brand],['Model / code',x.model],['Product size',x.size],['Required size at site',x.rsize],['Specification',x.spec],['Colour / shade',x.colour],['Colour code',x.ccode],['Type',x.mode==='cust'?'Customised / made-to-order':'Ready to buy'],['Chosen from',dcSrc(x.src)],['Catalogue / showroom',x.srcName],['Shop & contact',x.shop],['Approx. price',num(x.price)?'₹'+R(x.price)+(x.unit?' / '+x.unit:''):''],['Quantity / area',x.qty],['Status',dcSt(x.st)],['Note',x.note],['Added by',x.byName]].filter(r=>r[1]);
  const o=showHtml('<b>'+E(dcTitle(x))+'</b> <span style="padding:2px 8px;border-radius:10px;font-size:12px;font-weight:700;background:'+dcBadge(x)[1]+';color:#fff">'+E(dcBadge(x)[0])+'</span>'+(x.st==='inst'?'<div class="mu" style="margin-top:6px"><b>📐 EXPECTED – client design</b></div>':'')+((x.ph||[]).length?'<div style="margin-top:8px">'+x.ph.map(id=>'<div data-dcp="'+E(id)+'" data-dcs="width:100%;border-radius:10px;margin-bottom:8px" style="min-height:60px">⏳</div>').join('')+'</div>':'<div class="mu" style="margin-top:6px">No photos</div>')+'<div class="sc" style="margin-top:6px"><table>'+rows.map(r=>'<tr><td class="mu">'+E(r[0])+'</td><td>'+E(String(r[1]))+'</td></tr>').join('')+'</table></div>'+(x.ex?'<div class="note" style="margin-top:6px"><b>Extra details</b><br>'+E(x.ex).replace(/\n/g,'<br>')+'</div>':'')+dcActView(x)+'<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="p" data-dca="shp" data-id="'+E(x.id)+'">📤 Share photo + details</button><button data-dca="shr" data-id="'+E(x.id)+'">💬 Text only</button><button data-dca="pdf1" data-id="'+E(x.id)+'">📄 PDF</button>'+((isA()||pcan('dr_c'))?'<button data-dca="fix" data-id="'+E(x.id)+'">'+(x.st==='inst'?'🔧 Fixed details':'🔧 Mark fixed')+'</button><button data-dca="edit" data-id="'+E(x.id)+'">✏ Edit</button><button class="d" data-dca="del" data-id="'+E(x.id)+'">🗑 Delete</button>':'')+'</div>');
  dcFill(document);
}
async function dcShare(t){
  try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e&&e.name==='AbortError')return}
  dcShareBox(t);
}
function dcShareBox(t){
  showHtml('<b>📤 Share / Copy</b><div class="mu" style="margin-top:4px">Text-ஐ மாத்தலாம். கீழ உள்ள பட்டன்ல ஒண்ணை தொடுங்க.</div><textarea id="dcs_ta" rows="9" style="width:100%;margin-top:8px">'+E(t)+'</textarea>'+
    '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="p" id="dcs_cp">📋 Copy text</button>'+(navigator.share?'<button id="dcs_sh">📲 Share…</button>':'')+'</div>'+
    '<a class="fb" id="dcs_wa" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t)+'" style="display:block;margin-top:8px;text-decoration:none">💬 Open WhatsApp – choose client / group</a>');
  const d=[...document.querySelectorAll('.ov')].pop(),ta=d.querySelector('#dcs_ta');
  ta.oninput=()=>{d.querySelector('#dcs_wa').href='https://wa.me/?text='+encodeURIComponent(ta.value)};
  d.querySelector('#dcs_cp').onclick=async()=>{try{await navigator.clipboard.writeText(ta.value);note('Copied ✔ – WhatsApp-ல paste பண்ணுங்க')}catch(e){ta.focus();ta.select();try{ta.setSelectionRange(0,999999)}catch(_){}let ok=false;try{ok=document.execCommand('copy')}catch(_){}note(ok?'Copied ✔':'Text select ஆயிருக்கு – Copy தேர்ந்தெடுங்க',!ok)}};
  const sh=d.querySelector('#dcs_sh');if(sh)sh.onclick=async()=>{try{await navigator.share({text:ta.value})}catch(e){if(e&&e.name!=='AbortError')note('Share இந்த view-ல இல்ல – Copy அல்லது WhatsApp பயன்படுத்துங்க',1)}};
}
async function dcShareItem(x){
  const t=dcText([x]);
  try{
    const files=[];let k=0;
    for(const id of(x.ph||[]).slice(0,3).concat((x.ap||[]).slice(0,3))){const u=await dcPh(id);if(!u)continue;const r=await fetch(u),bl=await r.blob();files.push(new File([bl],(dcTitle(x).replace(/[^A-Za-z0-9]+/g,'_')||'design')+'_'+(++k)+'.jpg',{type:bl.type||'image/jpeg'}))}
    if(files.length&&navigator.canShare&&navigator.canShare({files})){await navigator.share({files,text:t,title:dcTitle(x)});return}
  }catch(e){if(e&&e.name==='AbortError')return}
  await dcShare(t);
}
async function dcCopy(x){
  ovx('<b>📋 Copy to another site</b><div class="mu">'+E(dcTitle(x))+'</div><label>Target site</label><select id="dc_cs"><option value="">— choose —</option>'+siteNames().filter(n=>n!==x.site).map(n=>'<option value="'+E(n)+'">'+E(siteLbl(n))+'</option>').join('')+'</select>','Copy',async o=>{
    const s=o.querySelector('#dc_cs').value;if(!s){note('Choose the site',1);return false}
    try{const ph=[];for(const id of x.ph||[]){const u=await dcPh(id);if(!u)continue;const nid='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await S.db.collection('photos').doc(nid).set({data:u,by:S.me.name,ts:Date.now(),dcat:1,site:s});DCV.img[nid]=u;ph.push(nid)}
      const id='dc'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),doc=Object.assign({},x,{id,site:s,ph,st:'prop',fts:0,ts:Date.now(),uts:Date.now(),by:S.me.id||'',byName:S.me.name||''});dcAK.forEach(k=>delete doc[k]);
      await S.db.collection('dcat').doc(id).set(doc);DCV.L.push(doc);note('Copied to '+s+' (as Proposed)');setTimeout(()=>{if(S.tab==='dcat')vCat()},30);return true}
    catch(e){note('Could not copy: '+(e.code||e.message),1);return false}
  });
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-dca]');if(!b)return;e.preventDefault();e.stopPropagation();
  const a=b.dataset.dca,x=b.dataset.id&&(DCV.L||[]).find(y=>y.id===b.dataset.id),can=isA()||pcan('dr_c');
  try{
    if(a.startsWith('lb')){await libAct(a,b);return}
    if(a==='cat'){DCV.cat=b.dataset.k||'';DCV.sub='';vCat()}
    else if(a==='sub'){DCV.sub=b.dataset.k||'';vCat()}
    else if(a==='st'){DCV.st=b.dataset.k||'';vCat()}
    else if(a==='view'&&!x){DCV.view=b.dataset.k||'cat';vCat()}
    else if(a==='view'&&x)dcView(x);
    else if(a==='ref'){DCV.L=null;DCV.img={};vCat()}
    else if(a==='add'){if(can)dcForm(null)}
    else if(a==='edit'){if(can&&x){const ov=b.closest('.ov');if(ov)ov.remove();dcForm(x)}}
    else if(a==='fin'){if(!can||!x)return;const f=x.st&&x.st!=='prop',n=Object.assign({},x,{st:f?'prop':'fin',fts:f?0:Date.now(),uts:Date.now()});await S.db.collection('dcat').doc(x.id).set(n);DCV.L[DCV.L.findIndex(y=>y.id===x.id)]=n;vCat()}
    else if(a==='copy'){if(can&&x)dcCopy(x)}
    else if(a==='shp'&&x)dcShareItem(x);
    else if(a==='fix'){if(can&&x){const ov=b.closest('.ov');if(ov)ov.remove();dcFix(x)}}
    else if(a==='prog'){const L=(DCV.L||[]).filter(y=>!DCV.site||y.site===DCV.site);if(!L.length)return note('Items இல்ல',1);dcShare(dcProgText(L))}
    else if(a==='pdf1'&&x)dcPdf([x]);
    else if(/^m[a-z]+$/.test(a)&&can&&['mst','mback','mnp','mreset','mas','mes','mds','mep','mup','mdn','mdp'].includes(a))dcMAct(a,b);
    else if(a==='del'){if(!can||!x)return;{const ov=b.closest('.ov');if(ov)ov.remove()}if(!(await cf('Delete "'+dcTitle(x)+'" from catalogue (photos also)?')))return;for(const id of (x.ph||[]).concat(x.ap||[])){try{await S.db.collection('photos').doc(id).delete();delete DCV.img[id]}catch(_){}}await S.db.collection('dcat').doc(x.id).delete();DCV.L=DCV.L.filter(y=>y.id!==x.id);vCat();note('Deleted')}
    else if(a==='pdf')dcPdf();
    else if(a==='wa'){const L=dcItems();if(!L.length)return note('Items இல்ல',1);dcShare(dcText(L))}
    else if(a==='shr'&&x)dcShare(dcText([x]));
    else if(a==='img'){const u=await dcPh(b.dataset.id);if(u&&!b.closest('.ov'))showHtml('<img src="'+E(u)+'" alt="" style="width:100%;border-radius:10px">')}
  }catch(err){note('Catalogue: '+(err.code||err.message||'error'),1)}
},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='dc_q'&&S.tab==='dcat'){DCV.q=e.target.value;clearTimeout(dcList.t);dcList.t=setTimeout(dcList,200)}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='dc_site'&&S.tab==='dcat'){DCV.site=e.target.value;vCat()}});

