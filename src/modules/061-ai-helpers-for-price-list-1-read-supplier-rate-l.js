/* ===== AI helpers for Price List: (1) read supplier rate list photo / PDF → update rates, (2) suggest products for a client requirement ===== */
const PAI={rows:null,busy:0,msg:'',files:0};
function plAiErr(x){return x&&x.code==='not_granted'?'AI permission was not granted':x&&x.code==='rate_limited'?'AI is busy – try again in a minute':(x&&x.code==='no_images')?'Image reading is not enabled in this view':'AI failed: '+((x&&(x.message||x.code))||'error')}
function plJson(t){
  t=String(t||'').replace(/```(?:json)?/gi,'');const i=t.indexOf('[');if(i<0)return[];t=t.slice(i);
  try{const j=t.lastIndexOf(']');return JSON.parse(t.slice(0,j+1))}catch(e){}
  const k=t.lastIndexOf('}');if(k<0)return[];try{return JSON.parse(t.slice(0,k+1)+']')}catch(e){return[]}
}
async function plAiBlobs(files){
  const out=[];
  for(const f of files){
    if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name||'')){
      const L=await pdfLib(),pdf=await L.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;
      for(let i=1;i<=Math.min(pdf.numPages,8);i++){const pg=await pdf.getPage(i),v0=pg.getViewport({scale:1}),sc=Math.min(2.5,1800/Math.max(v0.width,v0.height)),v=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;out.push(await new Promise(r=>c.toBlob(r,'image/jpeg',.88)))}
    }else{
      const u=URL.createObjectURL(f),im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Could not read image'));i.src=u});
      const r=Math.min(1,2000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);out.push(await new Promise(rs=>c.toBlob(rs,'image/jpeg',.88)));
    }
  }
  return out;
}
const PAI_P=items=>'You read a supplier / dealer rate list (photo or PDF page) for building materials in India (Tamil Nadu). Extract every product line that has a clearly printed rate.\nReturn ONLY a JSON array, no commentary. Each element: {"t":printed product text,"b":brand or "","s":size / grade / spec or "","u":unit as printed (kg, bag, pcs, m, length, sq.ft, sheet, coil...) or "","r":rate as a plain number,"m":id of the matching ITEM below or "","n":short note such as "excl. GST" or "MRP 520" or ""}.\nRules: copy only what is printed – never guess, convert or compute a rate. Skip lines without a clear rate. If both MRP and dealer / net rate are shown use the net rate in r and put the MRP in n. Set m only when the product is clearly the same item AND size (e.g. TMT 12 mm, wire 1.5 sq.mm, plywood 18 mm); otherwise m is "". Keep the output compact.\nITEMS (id | name | unit):\n'+items;
async function plAiRun(files,tgt){
  if(!S.smp)return note('AI is not available in this view',1);
  if(PAI.busy)return note('AI already running',1);
  PAI.busy=1;PLV.ai=1;PAI.rows=null;PAI.msg='⏳ Reading the file…';vPl();
  try{
    let lim=null;try{lim=S.smp.limits?await S.smp.limits():null}catch(x){}
    if(lim&&lim.images===false)throw Object.assign(new Error('x'),{code:'no_images'});
    const bl=await plAiBlobs(files),items=(PLV.L||[]).map(r=>r.id+' | '+r.item+' | '+r.unit).join('\n'),all=[];
    for(let i=0;i<bl.length;i+=3){
      PAI.msg='⏳ AI is reading page '+(i+1)+'–'+Math.min(bl.length,i+3)+' of '+bl.length+'… (20–40 sec each)';vPl();
      const r=await S.smp(PAI_P(items),{images:bl.slice(i,i+3),modelTier:'complex',cache:false});
      all.push(...plJson(r&&r.text));
    }
    PAI.rows=all.filter(z=>z&&(z.t||z.s)&&num(z.r)).map((z,i)=>{const m=(PLV.L||[]).find(r=>r.id===z.m);return{i,t:String(z.t||''),b:String(z.b||''),s:String(z.s||''),u:String(z.u||''),r:num(z.r),n:String(z.n||''),mi:m?m.id:'',nc:m?m.cat:plCats()[0],on:!!m,tg:tgt}});
    PAI.msg=PAI.rows.length?'':'Rates எதுவும் படிக்க முடியல – தெளிவான photo-வோட மறுபடி முயற்சி பண்ணுங்க.';
  }catch(x){PAI.msg='✖ '+plAiErr(x);PAI.rows=[]}
  finally{PAI.busy=0}
  vPl();
}
function plAiOpen(){
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML='<div class="card"><b>✨ AI – read supplier rate list</b><div class="mu" style="margin-top:4px">Supplier-ஓட rate list photo(s) அல்லது PDF தேர்ந்தெடுங்க. AI படிச்சு rates-ஐ உங்க price list items-ஓட match பண்ணும். நீங்க சரிபார்த்து OK சொன்னப்புறம்தான் எதுவும் மாறும்.</div><label>Photo / PDF (பல தேர்ந்தெடுக்கலாம்)</label><input type="file" id="pa_f" accept="image/*,application/pdf,.pdf" multiple><label>📷 Camera</label><input type="file" id="pa_c" accept="image/*" capture="environment"><label>Rates போடுற இடம்</label><select id="pa_t">'+PKN.map((n,i)=>'<option value="p'+i+'">'+n+' package rate</option>').join('')+'<option value="alt">Variant / alternative brand</option></select><div class="row" style="margin-top:10px"><button class="p" id="pa_ok">Read with AI</button><button id="pa_no">Cancel</button></div></div>';
  document.body.appendChild(ov);
  ov.querySelector('#pa_no').onclick=()=>ov.remove();
  ov.querySelector('#pa_ok').onclick=()=>{const fs=[...ov.querySelector('#pa_f').files,...ov.querySelector('#pa_c').files];if(!fs.length)return note('File தேர்ந்தெடுங்க',1);const t=ov.querySelector('#pa_t').value;ov.remove();plAiRun(fs,t)};
}
function plAiView(){
  const rows=PAI.rows,sel=PAI.busy||!rows;
  let h='<div class="card"><div class="row sp"><b>✨ AI rate list review</b><button data-pa="close" style="flex:0;white-space:nowrap">← Price List</button></div>';
  if(PAI.busy||!rows){$('#view').innerHTML=h+'<div class="mu" style="margin-top:8px">'+E(PAI.msg||'⏳')+'</div></div>';return}
  if(!rows.length){$('#view').innerHTML=h+'<div class="mu" style="margin-top:8px">'+E(PAI.msg)+'</div></div>';return}
  const opts='<option value="">➕ New item</option>'+plCats().map(c=>'<optgroup label="'+E(c)+'">'+(PLV.L||[]).filter(r=>r.cat===c).sort((a,b)=>(a.o||0)-(b.o||0)).map(r=>'<option value="'+E(r.id)+'">'+E(r.item)+' ('+E(r.unit)+')</option>').join('')+'</optgroup>').join('');
  const tg=PKN.map((n,i)=>'<option value="p'+i+'">'+n+' package</option>').join('')+'<option value="alt">Variant (alt brand)</option>';
  const on=rows.filter(r=>r.on).length;
  h+='<div class="mu" style="margin-top:4px">'+rows.length+' lines படிச்சிருக்கு · '+on+' selected. ⚠ AI தப்பா படிக்கலாம் – ஒவ்வொரு rate-ஐயும் சரிபாருங்க; சரியில்லாததை uncheck பண்ணுங்க.</div><div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="p" data-pa="apply" style="flex:0;white-space:nowrap">✔ Apply selected</button><button data-pa="all1" style="flex:0;white-space:nowrap">Select matched</button><button data-pa="all0" style="flex:0;white-space:nowrap">Clear all</button></div></div>';
  rows.forEach(r=>{h+='<div class="card" style="margin:8px 0;padding:10px"><label style="display:flex;gap:8px;align-items:flex-start;margin:0"><input type="checkbox" data-pa="on" data-i="'+r.i+'" '+(r.on?'checked':'')+' style="width:auto;margin-top:3px"><span><b>'+E(r.t||r.s)+'</b><br><span class="mu">Supplier: '+E([r.b,r.s,r.u].filter(Boolean).join(' · '))+' · <b>₹ '+plFm(r.r)+'</b>'+(r.n?' · '+E(r.n):'')+'</span></span></label>'+
    '<label>Price list item</label><select data-pa="mi" data-i="'+r.i+'">'+opts.replace('value="'+E(r.mi)+'"','value="'+E(r.mi)+'" selected')+'</select>'+
    (r.mi?'':'<label>Category for new item</label><select data-pa="nc" data-i="'+r.i+'">'+plCats().map(c=>'<option'+(c===r.nc?' selected':'')+'>'+E(c)+'</option>').join('')+'</select>')+
    '<div class="g2" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label>Brand</label><input data-pa="b" data-i="'+r.i+'" value="'+E(r.b)+'"></div><div><label>Size</label><input data-pa="s" data-i="'+r.i+'" value="'+E(r.s)+'"></div><div><label>Rate ₹</label><input data-pa="r" data-i="'+r.i+'" inputmode="decimal" value="'+E(r.r)+'"></div><div><label>Put into</label><select data-pa="tg" data-i="'+r.i+'">'+tg.replace('value="'+r.tg+'"','value="'+r.tg+'" selected')+'</select></div></div></div>'});
  $('#view').innerHTML=h;
}
async function plAiApply(){
  const rows=(PAI.rows||[]).filter(r=>r.on&&num(r.r));if(!rows.length)return note('Rows தேர்ந்தெடுங்க',1);
  let ow=0,nw=0,up=0;
  rows.forEach(r=>{const it=r.mi&&(PLV.L||[]).find(z=>z.id===r.mi);if(!it)nw++;else if(r.tg==='alt')up++;else{const x=+r.tg.slice(1);if(num((it.pr||[])[x])&&num(it.pr[x])!==num(r.r))ow++;else up++}});
  if(!(await cf('Apply '+rows.length+' rates? ('+up+' புதிய / variant, '+ow+' ஏற்கனவே இருக்கும் rate மாற்றம், '+nw+' புது items). பழைய rates-ஐ மாத்துவீங்க என்பதை உறுதி செய்யுங்க.')))return;
  note('Updating…');let n=0,k=(PLV.L||[]).reduce((m,z)=>Math.max(m,z.o||0),0);
  for(const r of rows){
    let it=r.mi&&(PLV.L||[]).find(z=>z.id===r.mi);
    if(!it){it={id:'pl'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),cat:r.nc,item:(r.t||r.s).slice(0,80),unit:r.u,br:['','','',''],sp:['','','',''],sz:['','','',''],pr:['','','',''],note:'AI import',sc:'',alt:[],o:++k,ts:Date.now(),by:S.me.name};PLV.L.push(it)}
    it=Object.assign({},it,{br:(it.br||['','','','']).slice(),sz:(it.sz||['','','','']).slice(),pr:(it.pr||['','','','']).slice(),alt:(it.alt||[]).slice()});
    if(r.tg==='alt'){const a=it.alt.findIndex(z=>low(z.b)===low(r.b||r.t));const e={b:r.b||r.t,p:num(r.r)};if(a<0)it.alt.push(e);else it.alt[a]=e}
    else{const x=+r.tg.slice(1);if(r.b)it.br[x]=r.b;if(r.s)it.sz[x]=r.s;it.pr[x]=num(r.r)}
    it.ts=Date.now();it.by=S.me.name;await S.db.collection('plist').doc(it.id).set(it);const i=PLV.L.findIndex(z=>z.id===it.id);if(i<0)PLV.L.push(it);else PLV.L[i]=it;n++;
  }
  PAI.rows=null;PLV.ai=0;vPl();note(n+' rates updated ✅');
}
async function cpAiSuggest(d){
  if(!S.smp)return note('AI is not available in this view',1);
  const v=await dlg('<b>✨ AI suggest products</b><div class="mu">Client requirement-ஐ எழுதுங்க (உதாரணம்: 2 BHK, 2 toilets, premium finish, wooden windows). AI price list-ல இருந்து தேவையான products-ஐ தேர்ந்தெடுக்கும்.</div><label>Requirement</label><input placeholder="e.g. 3 BHK, 3 toilets, modular kitchen, UPVC windows"><label>Variant level</label><select><option value="">First variant</option>'+PKN.map(n=>'<option>'+n+'</option>').join('')+'</select>');
  if(!v||!v[0])return;
  CPV.ai=1;const ab=$('#cp_aib');if(ab)ab.textContent='⏳ AI thinking…';
  try{
    const items=(PLV.L||[]).map(r=>r.id+' | '+r.cat+' | '+r.item+' | '+r.unit).join('\n');
    const r=await S.smp('You help a residential construction company in Madurai, India prepare a client material price list. Client requirement: "'+v[0]+'".\nFrom the ITEMS below choose the products this client would need to see rates for (typical residential scope for this requirement; include relevant categories like civil, doors, windows, tiles, plumbing, electrical, paint, interior only if implied). Return ONLY a JSON array of item ids (strings), at most 60, no commentary.\nITEMS (id | category | name | unit):\n'+items,{modelTier:'default',cache:false});
    const ids=plJson(String((r&&r.text)||'').replace(/^[^\[]*/,'')).filter(z=>typeof z==='string'),have=new Set((d.rows||[]).map(z=>z.pid+'|'+(z.vk||'')));let n=0;
    ids.forEach(id=>{const it=(PLV.L||[]).find(z=>z.id===id);if(!it)return;const vs=plVars(it),pick=(v[1]&&vs.find(q=>q.tag===v[1]))||vs[0];if(!pick)return;const key=it.id+'|'+pick.k;if(have.has(key))return;CPV.sel.add(key);n++});
    note(n?n+' products suggested – check செய்து Add அழுத்துங்க':'AI-ஆல suggest பண்ண முடியல',!n);
  }catch(x){note(plAiErr(x),1)}
  CPV.ai=0;const dd=cpDoc();if(dd&&CPV.pick)vCp();
}
document.addEventListener('click',async e=>{
  if(S.tab!=='plist')return;const b=e.target.closest('[data-pa]');if(!b||b.tagName==='INPUT'||b.tagName==='SELECT')return;e.preventDefault();e.stopPropagation();
  try{if(!isA())return;const a=b.dataset.pa;
    if(a==='close'){PLV.ai=0;PAI.rows=null;vPl()}
    else if(a==='apply')plAiApply();
    else if(a==='all1'){(PAI.rows||[]).forEach(r=>r.on=!!r.mi);plAiView()}
    else if(a==='all0'){(PAI.rows||[]).forEach(r=>r.on=false);plAiView()}
  }catch(err){note('AI: '+(err.message||err.code||'error'),1)}
},true);
document.addEventListener('change',e=>{const t=e.target;if(!t||S.tab!=='plist'||!t.dataset||!t.dataset.pa||!PAI.rows)return;const r=PAI.rows[+t.dataset.i];if(!r)return;const f=t.dataset.pa;
  if(f==='on')r.on=t.checked;else if(f==='mi'){r.mi=t.value;if(t.value)r.on=true;plAiView()}else if(f==='r')r.r=num(t.value);else if(['b','s','tg','nc'].includes(f))r[f]=t.value});

