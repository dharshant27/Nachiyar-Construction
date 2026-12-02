/* ===== Brand Library: shared catalogue storage (PDF / images / camera / links) → crop → site design ===== */
Object.assign(DCV,{tab:'site',lid:'',lq:'',lbr:'',lkd:'',lcat:'',B:null,pdfc:{}});
const DCK=[['cat','📘 Brand catalogue'],['ref','📸 Site reference / photo'],['net','🌐 Online / Pinterest idea']];
const dcK=k=>(DCK.find(z=>z[0]===k)||DCK[0])[1];
function dcTabs(){return'<div class="row" style="gap:6px;margin-bottom:8px"><button data-dca="lbtab" data-k="site" class="'+(DCV.tab!=='lib'?'p':'')+'">🏗 Site designs</button><button data-dca="lbtab" data-k="lib" class="'+(DCV.tab==='lib'?'p':'')+'">📚 Brand library</button></div>'}
const libUrl=u=>{u=String(u||'').trim();return/^[a-z][a-z0-9+.-]*:/i.test(u)?u:'https://'+u};
async function libSave(x){await S.db.collection('dclib').doc(x.id).set(x)}
function vLib(){
  if(DCV.lid){vLibDoc();return}
  const can=isA()||pcan('dr_c'),B=DCV.B||[],brands=[...new Set(B.map(x=>x.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  const chip=(a,k,l,on)=>'<button data-dca="'+a+'" data-k="'+E(k)+'" class="'+(on?'p':'')+'" style="flex:0 0 auto;white-space:nowrap;min-height:34px;padding:4px 10px">'+l+'</button>';
  const cnt={};B.forEach(x=>cnt[x.cat]=(cnt[x.cat]||0)+1);
  $('#view').innerHTML='<div class="card">'+dcTabs()+'<div class="row sp"><b>📚 Brand catalogue library</b><button data-dca="ref" style="flex:0;white-space:nowrap">🔄</button></div>'+
    '<div class="mu" style="margin-top:4px">எல்லா brand catalogue PDF, photos, camera pics, online links – ஒரே இடத்துல. Client-க்கு share பண்ணி, அவங்க select பண்ணினதை ✂ crop பண்ணி site design-ஆ சேர்க்கலாம்.</div>'+
    '<input id="lb_q" placeholder="🔍 Search – brand, product, name…" value="'+E(DCV.lq)+'" style="margin-top:8px">'+
    '<div class="g2"><div><label>Brand</label><select id="lb_br"><option value="">All brands</option>'+brands.map(b=>'<option value="'+E(b)+'"'+(b===DCV.lbr?' selected':'')+'>'+E(b)+'</option>').join('')+'</select></div><div><label>Type</label><select id="lb_kd"><option value="">All types</option>'+DCK.map(k=>'<option value="'+k[0]+'"'+(k[0]===DCV.lkd?' selected':'')+'>'+k[1]+'</option>').join('')+'</select></div></div>'+
    (can?'<div class="row" style="margin-top:8px"><button class="p" data-dca="lbnew">➕ New catalogue</button></div>':'')+'</div>'+
    '<div class="card"><div class="mu" style="margin-bottom:4px">Product ▸ scroll →</div><div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch">'+chip('lbcat','',' All',!DCV.lcat)+dcM().map(c=>chip('lbcat',c[0],c[1]+' '+c[2]+(cnt[c[0]]?' ('+cnt[c[0]]+')':''),DCV.lcat===c[0])).join('')+'</div></div><div id="lb_list"></div>';
  libList();
}
function libList(){
  const el=$('#lb_list');if(!el)return;
  const can=isA()||pcan('dr_c'),q=low(DCV.lq),ci=k=>dcM().findIndex(c=>c[0]===k);
  const L=(DCV.B||[]).filter(x=>(!DCV.lcat||x.cat===DCV.lcat)&&(!DCV.lbr||x.brand===DCV.lbr)&&(!DCV.lkd||x.kind===DCV.lkd)&&(!q||low([x.title,x.brand,x.note,dcCat(x.cat)[2],(x.links||[]).map(l=>(l.t||'')+' '+l.u).join(' ')].join(' ')).includes(q))).sort((a,b)=>ci(a.cat)-ci(b.cat)||(a.brand||'').localeCompare(b.brand||'')||(a.title||'').localeCompare(b.title||''));
  if(!DCV.B){el.innerHTML='<div class="card mu">⏳ Loading…</div>';return}
  if(!L.length){el.innerHTML='<div class="card mu">Catalogue எதுவும் இல்லை. ➕ New catalogue அழுத்தி brand PDF / photos / link சேருங்க.</div>';return}
  let h='',last='';
  L.forEach(x=>{const c=dcCat(x.cat);if(c[0]!==last){h+='<div style="margin:14px 2px 4px;font-weight:800;font-size:16px;border-bottom:2px solid var(--ln);padding-bottom:2px">'+c[1]+' '+E(c[2])+'</div>';last=c[0]}h+=libCard(x,can)});
  el.innerHTML=h;dcFill(el);
}
function libCard(x,can){
  const c=dcCat(x.cat),F=x.files||[],im=F.find(f=>f.k==='img'),np=F.filter(f=>f.k==='pdf').length,ni=F.filter(f=>f.k==='img').length,nl=(x.links||[]).length;
  return'<div class="card" style="padding:10px"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:flex-start">'+dcThumb(im&&im.ph,72,'',np?'📕':c[1])+
    '<div style="flex:1;min-width:0"><b>'+E(x.title)+'</b><div class="mu">'+(x.brand?'🏷 <b>'+E(x.brand)+'</b> · ':'')+E(dcK(x.kind))+'</div><div style="font-size:13px">'+(np?'📕 '+np+' PDF  ':'')+(ni?'🖼 '+ni+' image(s)  ':'')+(nl?'🔗 '+nl+' link(s)':'')+(!np&&!ni&&!nl?'<span class="mu">Empty – add files</span>':'')+'</div>'+(x.note?'<div class="mu" style="font-size:12px">'+E(x.note)+'</div>':'')+'</div></div>'+
    '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="p" data-dca="lbopen" data-id="'+E(x.id)+'">📂 Open</button><button data-dca="lbshare" data-id="'+E(x.id)+'">📤 Share</button>'+(can?'<button data-dca="lbedit" data-id="'+E(x.id)+'">✏ Edit</button><button class="d" data-dca="lbdel" data-id="'+E(x.id)+'">🗑</button>':'')+'</div></div>';
}
function vLibDoc(){
  const x=(DCV.B||[]).find(y=>y.id===DCV.lid);if(!x){DCV.lid='';vLib();return}
  const can=isA()||pcan('dr_c'),c=dcCat(x.cat),F=x.files||[],Lk=x.links||[];
  let h='<div class="card">'+dcTabs()+'<div class="row sp"><b>'+E(x.title)+'</b><button data-dca="lbback" style="flex:0;white-space:nowrap">‹ Library</button></div><div class="mu">'+(x.brand?'🏷 <b>'+E(x.brand)+'</b> · ':'')+c[1]+' '+E(c[2])+' · '+E(dcK(x.kind))+'</div>'+(x.note?'<div style="margin-top:4px">'+E(x.note)+'</div>':'')+
    '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'+(can?'<button class="p" data-dca="lbcam" data-id="'+E(x.id)+'">📷 Camera</button><button data-dca="lbfile" data-id="'+E(x.id)+'">🖼 Image / PDF</button><button data-dca="lblink" data-id="'+E(x.id)+'">🔗 Add link</button><button data-dca="lbedit" data-id="'+E(x.id)+'">✏ Details</button>':'')+'<button data-dca="lbshare" data-id="'+E(x.id)+'">📤 Share ticked / all</button></div></div>';
  if(Lk.length&&can)h+='<div class="card" style="border-left:4px solid var(--or)"><b>📥 PDF-ஐ app-க்குள்ள சேர்க்க</b><div class="mu" style="margin-top:4px">1) கீழ உள்ள link-ல <b>↗ Open link</b> தொடுங்க – browser-ல PDF திறக்கும்.<br>2) PDF-ஐ <b>Share → Save to Files</b> (iPhone) / Download (Android) பண்ணுங்க.<br>3) இங்க திரும்பி வந்து <b>🖼 Image / PDF</b> அழுத்தி அந்த files-ஐ (பல PDF-ஐ ஒரே தடவையில) தேர்ந்தெடுங்க.<br>இந்த app screen-ல இருந்து வேற website-ல இருந்து நேரா download பண்ண அனுமதி இல்ல.</div></div>';
  if(!F.length&&!Lk.length)h+='<div class="card mu">இன்னும் எதுவும் இல்லை. 📷 Camera / 🖼 Image / PDF / 🔗 link சேருங்க.</div>';
  F.forEach((f,i)=>{h+='<div class="card" style="padding:10px"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center">'+dcThumb(f.k==='img'?f.ph:'',64,'',f.k==='pdf'?'📕':'🖼')+'<div style="flex:1;min-width:0;word-break:break-word"><b>'+E(f.name||'file')+'</b><div class="mu" style="font-size:12px">'+(f.k==='pdf'?'PDF':'Image')+(f.size?' · '+fsize(f.size):'')+'</div></div><label style="display:flex;gap:4px;align-items:center;font-weight:normal;flex:0"><input type="checkbox" data-lbsel="'+i+'" style="width:auto">Share</label></div>'+
    '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button data-dca="lbview" data-id="'+E(x.id)+'" data-i="'+i+'">👁 Open</button>'+(can?'<button class="p" data-dca="lbcrop" data-id="'+E(x.id)+'" data-i="'+i+'">✂ Crop → site design</button><button class="d" data-dca="lbrmf" data-id="'+E(x.id)+'" data-i="'+i+'">🗑</button>':'')+'</div></div>'});
  Lk.forEach((l,i)=>{h+='<div class="card" style="padding:10px"><div style="word-break:break-all"><b>🔗 '+E(l.t||l.u)+'</b>'+(l.t?'<div class="mu" style="font-size:12px">'+E(l.u)+'</div>':'')+'</div><div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'+'<a class="fb" href="'+E(libUrl(l.u))+'" target="_blank" rel="noopener noreferrer" style="flex:0 0 auto;padding:10px 16px;min-height:40px;box-sizing:border-box;text-decoration:none;background:var(--pa);color:var(--bl)">↗ Open link</a><button data-dca="lbcp" data-id="'+E(x.id)+'" data-i="'+i+'">📋 Copy</button>'+(can?'<button class="d" data-dca="lbrml" data-id="'+E(x.id)+'" data-i="'+i+'">🗑</button>':'')+'</div></div>'});
  $('#view').innerHTML=h;dcFill($('#view'));
}
async function libUpFile(f){
  const isImg=/^image\//.test(f.type||'')||/\.(jpe?g|png|webp|heic|heif|gif)$/i.test(f.name||''),isPdf=/pdf/i.test(f.type||'')||/\.pdf$/i.test(f.name||'');
  if(isImg){const u=await shrink(f),id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await S.db.collection('photos').doc(id).set({data:u,by:S.me.name,ts:Date.now(),dcat:1,lib:1});DCV.img[id]=u;return{k:'img',name:f.name||'photo.jpg',ph:id,size:f.size||0}}
  if(!isPdf)throw new Error((f.name||'File')+' – PDF அல்லது image மட்டும்');
  if(!f.size)throw new Error(f.name+' is empty');if(f.size>20*1048576)throw new Error(f.name+' is larger than 20 MB – link-ஆ சேருங்க');
  let r=null,chunk=null;
  if(S.as){try{const bl=await upBlob(f),up=S.as.upload(bl);r=await Promise.race([up,new Promise((_,rj)=>setTimeout(()=>rj(Object.assign(new Error('Upload is taking too long – check the network'),{code:'timeout'})),180000))]);if(!r||!r.id)throw new Error('Upload did not return an id')}catch(e1){if((e1&&e1.code)==='timeout'||f.size>DPMAX)throw e1;r=null}}
  if(!r){const fm=await dpaUp([f]);chunk=fm[0];r={id:'',sizeBytes:f.size,contentType:chunk.type}}
  return{k:'pdf',name:f.name,size:r.sizeBytes||f.size,type:'application/pdf',assetId:r.id||'',url:r.url||'',chunk:chunk||null};
}
async function libDropFile(f){
  try{if(f.k==='img'&&f.ph){await S.db.collection('photos').doc(f.ph).delete();delete DCV.img[f.ph]}
    else{if(f.chunk){for(let i=0;i<(f.chunk.n||0);i++){try{await S.db.collection('dpf').doc(f.chunk.id+'_'+i).delete()}catch(_){}}}if(f.assetId&&S.as&&S.as.delete){try{await S.as.delete(f.assetId)}catch(_){}}}}catch(e){}
}
function libPick(cam,cb){
  const i=document.createElement('input');i.type='file';i.accept=cam?'image/*':'image/*,application/pdf,.pdf';if(cam)i.setAttribute('capture','environment');else i.multiple=true;i.style.display='none';
  i.onchange=()=>{const fs=[...i.files];i.remove();if(fs.length)cb(fs)};document.body.appendChild(i);i.click();
}
async function libAddFiles(x,fs){
  if(DCV.busy)return note('Wait – previous upload running',1);DCV.busy=true;let ok=0;
  try{for(let i=0;i<fs.length;i++){note('Uploading '+(fs[i].name||'photo')+' ('+(i+1)+'/'+fs.length+')…');try{x.files=(x.files||[]).concat([await libUpFile(fs[i])]);ok++}catch(e){note('✖ '+(e.message||e.code||'upload failed'),1)}}
    if(ok){x.uts=Date.now();await libSave(x);note(ok+' file(s) added')}}
  catch(e){note('Could not save: '+(e.code||e.message),1)}
  finally{DCV.busy=false}
  if(S.tab==='dcat')vLib();
}
function libForm(x){
  const nw=!x,brands=[...new Set((DCV.B||[]).map(z=>z.brand).concat((DCV.L||[]).map(z=>z.brand)).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  x=x||{kind:'cat',cat:DCV.lcat||dcM()[0][0],files:[],links:[]};
  ovx('<b>'+(nw?'➕ New catalogue':'✏ Catalogue details')+'</b>'+
    '<label>Catalogue name</label><input id="lb_t" value="'+E(x.title||'')+'" placeholder="e.g. Greenlam Mica 2026, Kajaria Floor Tiles">'+
    '<div class="g2"><div><label>Brand</label><input id="lb_b" list="lb_bl" value="'+E(x.brand||'')+'" placeholder="Greenlam / Hindware…"><datalist id="lb_bl">'+brands.map(b=>'<option value="'+E(b)+'">').join('')+'</datalist></div><div><label>Product</label><select id="lb_c">'+dcM().map(c=>'<option value="'+E(c[0])+'"'+(c[0]===x.cat?' selected':'')+'>'+c[1]+' '+E(c[2])+'</option>').join('')+'</select></div></div>'+
    '<label>Type</label><select id="lb_k">'+DCK.map(k=>'<option value="'+k[0]+'"'+(k[0]===x.kind?' selected':'')+'>'+k[1]+'</option>').join('')+'</select>'+
    '<label>Note</label><input id="lb_n" value="'+E(x.note||'')+'" placeholder="e.g. dealer contact, price list valid till…">'+
    (nw?'<label>Link (online catalogue / Pinterest) – optional</label><input id="lb_l" placeholder="https://…"><label>PDF / images (you can pick many)</label><input type="file" id="lb_f" accept="image/*,application/pdf,.pdf" multiple><label>📷 Take photo now</label><input type="file" id="lb_cm" accept="image/*" capture="environment">':''),
    'Save',async o=>{
      if(DCV.busy)return false;const g=i=>o.querySelector('#'+i).value.trim();
      if(!g('lb_t')){note('Catalogue name போடுங்க',1);return false}
      const d=Object.assign({},x,{title:g('lb_t'),brand:g('lb_b'),cat:g('lb_c'),kind:g('lb_k'),note:g('lb_n'),files:x.files||[],links:x.links||[]});
      if(nw){d.id='lb'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);d.ts=Date.now();d.by=S.me.id||'';d.byName=S.me.name||'';const l=g('lb_l');if(l)d.links.push({u:libUrl(l),t:''})}
      d.uts=Date.now();
      try{
        await libSave(d);const i=(DCV.B||[]).findIndex(z=>z.id===d.id);if(i>=0)DCV.B[i]=d;else(DCV.B=DCV.B||[]).push(d);
        if(nw){const fs=[...(o.querySelector('#lb_f').files||[]),...(o.querySelector('#lb_cm').files||[])];if(fs.length){o.remove();await libAddFiles(d,fs);return true}}
        note('Saved');if(S.tab==='dcat')vLib();return true;
      }catch(e){note('Could not save: '+(e.code||e.message),1);return false}
    });
}
async function libShare(x){
  const sel=[...document.querySelectorAll('[data-lbsel]')].filter(c=>c.checked).map(c=>+c.dataset.lbsel);
  const fl=(x.files||[]).filter((f,i)=>!sel.length||sel.includes(i));
  let t='*'+x.title+'*'+(x.brand?'\n🏷 '+x.brand:'')+'\n'+dcCat(x.cat)[1]+' '+dcCat(x.cat)[2]+(x.note?'\n'+x.note:'');
  (x.links||[]).forEach(l=>t+='\n🔗 '+(l.t?l.t+': ':'')+l.u);
  try{
    const files=[];
    for(const f of fl){
      if(f.k==='img'){const u=await dcPh(f.ph);if(!u)continue;const bl=await (await fetch(u)).blob();files.push(new File([bl],(f.name||'photo').replace(/\.[^.]+$/,'')+'.jpg',{type:bl.type||'image/jpeg'}))}
      else{const bl=f.chunk?await dpaBlob(f.chunk):await (await fetch(await dcUrl(f))).blob();files.push(new File([bl],f.name||'catalogue.pdf',{type:'application/pdf'}))}
    }
    if(files.length&&navigator.canShare&&navigator.canShare({files})){await navigator.share({files,text:t,title:x.title});return}
    if(files.length)note('Direct file share இந்த view-ல இல்ல – text மட்டும் வருது. Files-ஐ Open → Save பண்ணி WhatsApp-ல attach பண்ணுங்க',1);
  }catch(e){if(e&&e.name==='AbortError')return}
  await dcShare(t);
}
async function libView(x,f){
  if(f.k==='pdf'){dcOpen(Object.assign({title:x.title,cat:x.brand||''},f));return}
  const u=await dcPh(f.ph);if(!u)return note('Image கிடைக்கல',1);showHtml('<b>'+E(f.name||'')+'</b><img src="'+E(u)+'" alt="" style="width:100%;border-radius:10px;margin-top:8px">');
}
function libCropUI(cfg){
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML='<div class="card" style="max-width:900px;width:100%"><div class="row sp"><b style="word-break:break-all">✂ '+E(cfg.title||'')+'</b><button id="lc_x" style="flex:0;white-space:nowrap">✕ Close</button></div>'+
    '<div class="mu">Select the design: drag on the picture (corners = resize, inside = move). Small design-க்கு ➕ zoom பண்ணுங்க. Scroll பண்ண "✋ Scroll" மாத்துங்க.</div>'+
    '<div class="row" style="margin-top:6px;flex-wrap:wrap;gap:6px;align-items:center">'+(cfg.pages>1?'<button id="lc_pp" style="flex:0;min-height:34px">◀</button><input id="lc_pi" inputmode="numeric" value="1" style="width:56px;text-align:center"><span class="mu">/ '+cfg.pages+'</span><button id="lc_pn" style="flex:0;min-height:34px">▶</button>':'')+
    '<button id="lc_zm" style="flex:0;min-height:34px">➖</button><span id="lc_zt" class="mu" style="min-width:44px;text-align:center">100%</span><button id="lc_zp" style="flex:0;min-height:34px">➕</button><button id="lc_md" style="flex:0;white-space:nowrap;min-height:34px">✂ Select mode</button></div>'+
    '<div id="lc_b" style="margin-top:8px;height:56vh;overflow:auto;background:#8883;border-radius:8px;-webkit-overflow-scrolling:touch"><div class="mu" id="lc_ld" style="padding:30px;text-align:center">⏳ Loading…</div><canvas id="lc_c" style="display:none;touch-action:none;margin:0 auto"></canvas></div>'+
    '<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="p" id="lc_ok">✂ Use selection</button><button id="lc_full">Use full image</button></div></div>';
  document.body.appendChild(ov);
  const $$=s=>ov.querySelector(s),box=$$('#lc_b'),cv=$$('#lc_c');
  let src=null,page=1,zoom=1,sel=null,mode='sel',drag=null;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const draw=()=>{if(!src)return;const bw=Math.max(240,box.clientWidth-8),W=Math.floor(bw*zoom),H=Math.floor(W*src.height/src.width);cv.width=Math.floor(W*dpr);cv.height=Math.floor(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';
    const g=cv.getContext('2d');g.drawImage(src,0,0,cv.width,cv.height);
    if(sel){const x0=Math.min(sel.x0,sel.x1)*cv.width,x1=Math.max(sel.x0,sel.x1)*cv.width,y0=Math.min(sel.y0,sel.y1)*cv.height,y1=Math.max(sel.y0,sel.y1)*cv.height;
      g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,cv.width,y0);g.fillRect(0,y1,cv.width,cv.height-y1);g.fillRect(0,y0,x0,y1-y0);g.fillRect(x1,y0,cv.width-x1,y1-y0);
      g.strokeStyle='#ffd400';g.lineWidth=3*dpr;g.strokeRect(x0,y0,x1-x0,y1-y0);g.fillStyle='#ffd400';const s=11*dpr;[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].forEach(p=>g.fillRect(p[0]-s/2,p[1]-s/2,s,s))}
    $$('#lc_zt').textContent=Math.round(zoom*100)+'%'};
  const load=async p=>{$$('#lc_ld').style.display='block';cv.style.display='none';try{src=await cfg.load(p);page=p;sel=null;$$('#lc_ld').style.display='none';cv.style.display='block';draw();const pi=$$('#lc_pi');if(pi)pi.value=p}catch(e){$$('#lc_ld').innerHTML='<span style="color:var(--rd)">Could not load ('+E(e.message||e.code||'error')+')</span>'}};
  const pt=e=>{const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height)),r]};
  cv.addEventListener('pointerdown',e=>{if(mode!=='sel'||!src)return;e.preventDefault();const[fx,fy,r]=pt(e),tx=18/r.width,ty=18/r.height;
    if(sel){const x0=Math.min(sel.x0,sel.x1),x1=Math.max(sel.x0,sel.x1),y0=Math.min(sel.y0,sel.y1),y1=Math.max(sel.y0,sel.y1);
      const near=(a,b)=>Math.abs(fx-a)<tx&&Math.abs(fy-b)<ty;
      if(near(x0,y0))drag={t:'r',ax:x1,ay:y1};else if(near(x1,y0))drag={t:'r',ax:x0,ay:y1};else if(near(x0,y1))drag={t:'r',ax:x1,ay:y0};else if(near(x1,y1))drag={t:'r',ax:x0,ay:y0};
      else if(fx>x0&&fx<x1&&fy>y0&&fy<y1)drag={t:'m',ox:fx-x0,oy:fy-y0,w:x1-x0,h:y1-y0}}
    if(!drag)drag={t:'n',ax:fx,ay:fy};
    try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(!drag)return;e.preventDefault();const[fx,fy]=pt(e);
    if(drag.t==='n'||drag.t==='r')sel={x0:drag.ax,y0:drag.ay,x1:fx,y1:fy};
    else{const nx=Math.max(0,Math.min(1-drag.w,fx-drag.ox)),ny=Math.max(0,Math.min(1-drag.h,fy-drag.oy));sel={x0:nx,y0:ny,x1:nx+drag.w,y1:ny+drag.h}}
    draw()});
  const end=()=>{drag=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  $$('#lc_x').onclick=()=>ov.remove();
  $$('#lc_zm').onclick=()=>{zoom=Math.max(.5,zoom/1.4);draw()};$$('#lc_zp').onclick=()=>{zoom=Math.min(6,zoom*1.4);draw()};
  $$('#lc_md').onclick=()=>{mode=mode==='sel'?'scroll':'sel';cv.style.touchAction=mode==='sel'?'none':'auto';$$('#lc_md').textContent=mode==='sel'?'✂ Select mode':'✋ Scroll mode'};
  if(cfg.pages>1){const go=p=>{p=Math.max(1,Math.min(cfg.pages,p||1));load(p)};$$('#lc_pp').onclick=()=>go(page-1);$$('#lc_pn').onclick=()=>go(page+1);$$('#lc_pi').onchange=e=>go(parseInt(e.target.value,10))}
  const use=async full=>{
    if(!src)return;let x0=0,y0=0,x1=1,y1=1;
    if(!full){if(!sel||Math.abs(sel.x1-sel.x0)<.02||Math.abs(sel.y1-sel.y0)<.02)return note('முதல்ல design உள்ள பகுதியை select பண்ணுங்க',1);x0=Math.min(sel.x0,sel.x1);x1=Math.max(sel.x0,sel.x1);y0=Math.min(sel.y0,sel.y1);y1=Math.max(sel.y0,sel.y1)}
    const sx=Math.round(x0*src.width),sy=Math.round(y0*src.height),sw=Math.max(1,Math.round((x1-x0)*src.width)),sh=Math.max(1,Math.round((y1-y0)*src.height));
    const c=document.createElement('canvas');c.width=sw;c.height=sh;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,sw,sh);g.drawImage(src,sx,sy,sw,sh,0,0,sw,sh);
    try{const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));const u=await shrink(new File([bl],'crop.jpg',{type:'image/jpeg'}));ov.remove();cfg.onUse(u,page)}catch(e){note('Crop failed: '+(e.message||e.code||'error'),1)}};
  $$('#lc_ok').onclick=()=>use(false);$$('#lc_full').onclick=()=>use(true);
  load(1);
}
async function libPdfBytes(f){
  if(f.chunk){const bl=await dpaBlob(f.chunk);return new Uint8Array(await bl.arrayBuffer())}
  const r=await fetch(await dcUrl(f));if(!r.ok)throw new Error('File not reachable ('+r.status+')');return new Uint8Array(await r.arrayBuffer());
}
async function libCropStart(x,f){
  try{
    if(f.k==='img'){const u=await dcPh(f.ph);if(!u)return note('Image கிடைக்கல',1);const im=await dcLoadImg(u);if(!im)return note('Image open ஆகலை',1);
      libCropUI({title:f.name,pages:1,load:async()=>im,onUse:u2=>libImport(u2,x,'')});return}
    note('PDF open ஆகுது…');const L=await pdfLib(),key=f.chunk?f.chunk.id:(f.assetId||f.url||f.name);let pdf=DCV.pdfc[key];
    if(!pdf){pdf=await L.getDocument({data:await libPdfBytes(f)}).promise;DCV.pdfc[key]=pdf}
    libCropUI({title:f.name,pages:pdf.numPages,load:async p=>{const pg=await pdf.getPage(p),v0=pg.getViewport({scale:1}),sc=Math.min(3,2200/Math.max(v0.width,v0.height)),v=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:g,viewport:v}).promise;return c},onUse:(u2,p)=>libImport(u2,x,'p.'+p)});
  }catch(e){note('Open ஆகலை: '+(e.message||e.code||'error')+(f.k==='pdf'?' – network check பண்ணுங்க':''),1)}
}
function libImport(u,x,pg){
  dcForm({cat:x.cat||dcM()[0][0],item:'',site:DCV.site||'',st:'prop',src:x.kind==='ref'?'site':x.kind==='net'?'net':'cat',mode:'rtb',ph:[],brand:x.brand||'',srcName:((x.title||'')+(pg?' '+pg:'')).trim()},'',[u]);
}
async function libFetchPdf(x,l){
  const u=libUrl(l.u),ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),150000);
  try{
    let r;try{r=await fetch(u,{signal:ctl.signal})}catch(e){throw new Error(e&&e.name==='AbortError'?'Download is taking too long':'Website direct download-ஐ அனுமதிக்கல')}
    if(!r.ok)throw new Error('HTTP '+r.status);const bl=await r.blob();
    const hd=new Uint8Array(await bl.slice(0,5).arrayBuffer());if(String.fromCharCode.apply(null,hd)!=='%PDF-')throw new Error('PDF file இல்ல (website page வருது)');
    let nm='catalogue.pdf';try{nm=decodeURIComponent(u.split('#')[0].split('?')[0].split('/').pop()||nm)}catch(_){}
    const f=new File([bl],/\.pdf$/i.test(nm)?nm:nm+'.pdf',{type:'application/pdf'});
    x.files=(x.files||[]).concat([await libUpFile(f)]);l.saved=1;
  }finally{clearTimeout(tm)}
}
async function libSavePdfs(x,idx){
  if(DCV.busy)return note('Wait – previous upload running',1);DCV.busy=true;let ok=0,bad=[];
  try{
    for(const i of idx){const l=x.links[i];note('📥 Downloading '+(ok+bad.length+1)+'/'+idx.length+' … '+(l.t||l.u).slice(0,40));
      try{await libFetchPdf(x,l);ok++;x.uts=Date.now();await libSave(x)}catch(e){bad.push((l.t||l.u).slice(0,30)+': '+(e.message||e.code||'failed'))}}
    if(ok&&!bad.length)note('✅ '+ok+' PDF app-ல சேர்ந்தாச்சு');
    else if(ok)note('✅ '+ok+' சேர்ந்தது · ✖ '+bad.length+' ஆகல – '+bad[0]+'. அவற்றுக்கு ↗ Open → download → 🖼 Image / PDF',1);
    else note('✖ '+bad[0]+'. ↗ Open → phone-ல download → 🖼 Image / PDF பயன்படுத்துங்க',1);
  }finally{DCV.busy=false}
  if(S.tab==='dcat')vLib();
}
async function libAct(a,b){
  const x=b.dataset.id&&(DCV.B||[]).find(y=>y.id===b.dataset.id),i=+b.dataset.i,can=isA()||pcan('dr_c');
  if(a==='lbtab'){DCV.tab=b.dataset.k==='lib'?'lib':'site';DCV.lid='';vCat();return}
  if(a==='lbcat'){DCV.lcat=b.dataset.k||'';vLib();return}
  if(a==='lbnew'){if(can)libForm(null);return}
  if(a==='lbback'){DCV.lid='';vLib();return}
  if(!x)return;
  if(a==='lbopen'){DCV.lid=x.id;vLib()}
  else if(a==='lbedit'){if(can)libForm(x)}
  else if(a==='lbshare')libShare(x);
  else if(a==='lbdel'){if(!can||!(await cf('Delete catalogue "'+x.title+'" with all its files?')))return;for(const f of x.files||[])await libDropFile(f);await S.db.collection('dclib').doc(x.id).delete();DCV.B=DCV.B.filter(y=>y.id!==x.id);DCV.lid='';note('Deleted');vLib()}
  else if(a==='lbcam'){if(can)libPick(true,fs=>libAddFiles(x,fs))}
  else if(a==='lbfile'){if(can)libPick(false,fs=>libAddFiles(x,fs))}
  else if(a==='lblink'){if(!can)return;const r=await dlg('<b>🔗 Add link</b><label>Link (URL)</label><input placeholder="https://…"><label>Title (optional)</label><input placeholder="e.g. Kajaria online catalogue">');if(!r||!(r[0]||'').trim())return;x.links=(x.links||[]).concat([{u:libUrl(r[0]),t:(r[1]||'').trim()}]);x.uts=Date.now();await libSave(x);note('Link added');vLib()}
  else if(a==='lbview'){const f=(x.files||[])[i];if(f)libView(x,f)}
  else if(a==='lbcrop'){const f=(x.files||[])[i];if(can&&f)libCropStart(x,f)}
  else if(a==='lbrmf'){const f=(x.files||[])[i];if(!can||!f||!(await cf('Remove "'+(f.name||'file')+'" from this catalogue?')))return;await libDropFile(f);x.files.splice(i,1);x.uts=Date.now();await libSave(x);vLib()}
  else if(a==='lbsave'){if(can&&x.links[i])libSavePdfs(x,[i])}
  else if(a==='lbsaveall'){if(can){const ix=[];x.links.forEach((l,k)=>{if(/\.pdf([?#]|$)/i.test(l.u)&&!l.saved)ix.push(k)});if(ix.length)libSavePdfs(x,ix)}}
  else if(a==='lbgo'){const l=(x.links||[])[i];if(l)window.open(libUrl(l.u),'_blank','noopener')}
  else if(a==='lbcp'){const l=(x.links||[])[i];if(l){try{await navigator.clipboard.writeText(l.u);note('Link copied')}catch(e){note(l.u)}}}
  else if(a==='lbrml'){if(!can||!(await cf('Remove this link?')))return;x.links.splice(i,1);x.uts=Date.now();await libSave(x);vLib()}
}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='lb_q'&&S.tab==='dcat'){DCV.lq=e.target.value;clearTimeout(libList.t);libList.t=setTimeout(libList,200)}});
document.addEventListener('change',e=>{const t=e.target;if(!t||S.tab!=='dcat')return;if(t.id==='lb_br'){DCV.lbr=t.value;libList()}else if(t.id==='lb_kd'){DCV.lkd=t.value;libList()}});

