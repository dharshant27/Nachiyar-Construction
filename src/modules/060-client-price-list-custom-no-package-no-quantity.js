/* ===== Client Price List (custom, no package, no quantity – pick products & variants) ===== */
const CPV={L:null,id:'',pick:0,sel:new Set(),q:'',grp:'',cat:'',pcat:'',err:''};
async function cpLoad(force){
  if(CPV.L&&!force)return;
  if(!PLV.L){try{const g=await S.db.collection('plist').get();PLV.L=(g.docs||[]).map(d=>d.data()).filter(x=>x&&x.id)}catch(e){PLV.L=PLV.L||[]}}
  if(!PLV.G){try{const g2=await S.db.collection('plm').doc('cfg').get();if(g2.exists){const c=g2.data().groups;if(Array.isArray(c)&&c.length)PLV.G=c.map(o=>[o.n,Array.isArray(o.c)?o.c:[]])}}catch(e){}}
  try{const g=await S.db.collection('cpl').get();CPV.L=(g.docs||[]).map(d=>d.data()).filter(x=>x&&x.id);CPV.err=''}
  catch(e){CPV.err=e.code||e.message||'error';if(!CPV.L)CPV.L=[]}
  if(S.tab==='cplist'&&!document.querySelector('.ov'))vCp();
}
const cpDoc=()=>(CPV.L||[]).find(d=>d.id===CPV.id);
async function cpSave(d){d.ts=Date.now();d.by=S.me.name;await S.db.collection('cpl').doc(d.id).set(d);const i=(CPV.L||[]).findIndex(z=>z.id===d.id);if(i<0)CPV.L.push(d);else CPV.L[i]=d}
function plVars(r){
  const out=[],seen=new Set();
  PKN.forEach((n,i)=>{const b=(r.br||[])[i]||'',p=(r.pr||[])[i],sp=(r.sp||[])[i]||'',sz=(r.sz||[])[i]||'';if(!b&&!num(p))return;const key=[low(b),low(sz),num(p)].join('|');if(seen.has(key))return;seen.add(key);out.push({k:'p'+i,b,sp,sz,p:num(p)?num(p):'',tag:n})});
  (r.alt||[]).forEach((a,j)=>{const key=[low(a.b),'',num(a.p)].join('|');if(seen.has(key))return;seen.add(key);out.push({k:'a'+j,b:a.b,sp:'',sz:'',p:num(a.p)?num(a.p):'',tag:'Alt'})});
  if(!out.length){const sp=(r.sp||[]).find(Boolean)||'',sz=(r.sz||[]).find(Boolean)||'';out.push({k:'x',b:'',sp,sz,p:'',tag:''})}
  return out;
}
const cpVL=v=>(v.b||v.sp||'Standard')+(v.sz?' · '+v.sz:'')+' · '+(num(v.p)?'₹ '+plFm(v.p):'no rate');
function vCp(){
  astVis();
  if(!isA()){$('#view').innerHTML='<div class="card mu">Client price list admin-க்கு மட்டும்.</div>';return}
  if(!CPV.L){$('#view').innerHTML='<div class="card mu">⏳ Loading…</div>';cpLoad();return}
  const d=cpDoc();
  if(CPV.id&&!d){CPV.id=''}
  if(CPV.pick&&d)return cpPickV(d);
  if(d)return cpDetail(d);
  let h='<div class="card"><div class="row sp"><b>🧾 Client Price List</b><button data-cp="ref" style="flex:0;white-space:nowrap">🔄</button></div><div class="mu" style="margin-top:4px">Package இல்லாம, quantity இல்லாம – client-க்கு / site-க்கு தனியா custom price list. Price list-ல இருந்து product + variant (brand) தேர்ந்தெடுத்தா இங்க சேரும்; அப்புறம் மாத்தலாம், PDF / WhatsApp share பண்ணலாம்.</div><div class="row" style="margin-top:8px"><button class="p" data-cp="new">➕ New client price list</button></div>'+(CPV.err?'<div class="mu" style="color:var(--rd)">⚠ '+E(CPV.err)+'</div>':'')+'</div>';
  const L=(CPV.L||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
  h+=L.length?L.map(x=>'<div class="card" data-cp="open" data-id="'+E(x.id)+'" style="margin:8px 0;cursor:pointer"><div class="row sp"><b>'+E(x.name)+'</b><span class="mu">'+(x.rows||[]).length+' items</span></div><div class="mu">'+(x.site?'📍 '+E(x.site)+' · ':'')+'Updated '+E(dFmt(new Date(x.ts||Date.now()).toISOString().slice(0,10)))+'</div></div>').join(''):'<div class="card mu">இன்னும் list இல்ல. ➕ New client price list அழுத்துங்க.</div>';
  $('#view').innerHTML=h;
}
function cpRows(d){const q=low(CPV.q),cs=CPV.cat?[CPV.cat]:null,ix=c=>{const i=plCats().indexOf(c);return i<0?99:i};return(d.rows||[]).filter(r=>(!cs||cs.includes(r.cat))&&(!q||low([r.cat,r.item,r.b,r.sp,r.sz].join(' ')).includes(q))).sort((a,b)=>ix(a.cat)-ix(b.cat)||String(a.item).localeCompare(b.item))}
function cpDetail(d){
  const cats=[...new Set((d.rows||[]).map(r=>r.cat))].sort((a,b)=>plCats().indexOf(a)-plCats().indexOf(b));
  const chip=(a,k,l,on)=>'<button data-cp="'+a+'" data-k="'+E(k)+'" class="'+(on?'p':'')+'" style="flex:0 0 auto;white-space:nowrap;min-height:34px;padding:4px 10px">'+l+'</button>';
  let h='<div class="card"><div class="row sp"><b>🧾 '+E(d.name)+'</b><button data-cp="back" style="flex:0;white-space:nowrap">← Lists</button></div><div class="mu" style="margin-top:2px">'+(d.site?'📍 '+E(d.site)+' · ':'')+(d.rows||[]).length+' items</div>'+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="p" data-cp="add" style="flex:0;white-space:nowrap">➕ Add products</button><button class="p" data-cp="pdf" style="flex:0;white-space:nowrap">📄 PDF / Share'+(CPV.cat?' – '+E(CPV.cat):'')+'</button><button data-cp="cust" style="flex:0;white-space:nowrap">✍ Custom item</button><button data-cp="ren" style="flex:0;white-space:nowrap">✏ Rename / delete</button></div>'+
   '<input id="cp_q" placeholder="🔍 Search in this list" value="'+E(CPV.q)+'" style="margin-top:8px">'+
   (cats.length?'<div class="row" style="margin-top:8px;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding-bottom:4px">'+chip('cat','','All',!CPV.cat)+cats.map(c=>chip('cat',c,E(c),CPV.cat===c)).join('')+'</div>':'')+'</div>';
  const L=cpRows(d);let lc='';
  h+=L.length?L.map(r=>{let o='';if(r.cat!==lc){lc=r.cat;o='<div style="margin:14px 2px 2px;font-weight:700;color:var(--navy,#16315e)">'+E(lc)+'</div>'}
    return o+'<div class="card" data-cp="edit" data-id="'+E(r.id)+'" style="margin:6px 0;padding:10px;cursor:pointer"><div class="row sp" style="align-items:flex-start"><div style="min-width:0"><b>'+E(r.item)+'</b><div class="mu">'+[r.b,r.sp,r.sz].filter(Boolean).map(E).join(' · ')+(r.note?'<br>'+E(r.note):'')+'</div></div><div style="text-align:right;flex:0 0 auto;font-weight:700">'+plPr(r.p,r.unit)+'</div></div></div>'}).join(''):'<div class="card mu">Items இல்ல. ➕ Add products அழுத்துங்க.</div>';
  $('#view').innerHTML=h;
}
function cpPickV(d){
  const x=CPV,have=new Map();(d.rows||[]).forEach(r=>{const k=r.pid+'|'+(r.vk||'');have.set(k,1)});
  const chip=(a,k,l,on)=>'<button data-cp="'+a+'" data-k="'+E(k)+'" class="'+(on?'p':'')+'" style="flex:0 0 auto;white-space:nowrap;min-height:34px;padding:4px 10px">'+l+'</button>';
  const cc={};(PLV.L||[]).forEach(r=>cc[r.cat]=(cc[r.cat]||0)+1);
  const grps=plG(),cg=grps.find(g=>g[0]===x.grp);
  let h='<div class="card"><div class="row sp"><b>➕ Add products – '+E(d.name)+'</b><button data-cp="pback" style="flex:0;white-space:nowrap">Cancel</button></div><div class="mu" style="margin-top:4px">ஒவ்வொரு product-க்கும் கீழ brand / variant rates இருக்கு. தேவையானதைத் தொடுங்க (பல variants-உம் தேர்ந்தெடுக்கலாம்), அப்புறம் Add.</div>'+
   '<input id="cp_pq" placeholder="🔍 Search product / brand" value="'+E(x.q)+'" style="margin-top:8px">'+
   '<div class="row" style="margin-top:8px;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding-bottom:4px">'+chip('pgrp','','All',!x.grp)+grps.filter(g=>g[1].some(c=>cc[c])).map(g=>chip('pgrp',g[0],E(g[0]),x.grp===g[0])).join('')+'</div>'+
   (cg?'<div class="row" style="margin-top:6px;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding-bottom:4px">'+chip('pcat','','All '+E(cg[0]),!x.pcat)+cg[1].filter(c=>cc[c]).map(c=>chip('pcat',c,E(c),x.pcat===c)).join('')+'</div>':'')+
   '<div class="row" style="margin-top:8px"><button class="p" data-cp="padd" id="cp_addb" style="flex:1">✔ Add selected ('+x.sel.size+')</button><button data-cp="aisug" id="cp_aib" style="flex:0;white-space:nowrap">✨ AI suggest</button></div></div><div id="cp_pl"></div>';
  $('#view').innerHTML=h;cpPickList(d);
}
function cpPickList(d){
  const box=$('#cp_pl');if(!box)return;const x=CPV,q=low(x.q),g=plG().find(z=>z[0]===x.grp),cs=x.pcat?[x.pcat]:g?g[1]:null,have=new Set((d.rows||[]).map(r=>r.pid+'|'+(r.vk||'')));
  const L=(PLV.L||[]).filter(r=>(!cs||cs.includes(r.cat))&&(!q||low([r.item,r.cat,(r.br||[]).join(' '),(r.alt||[]).map(a=>a.b).join(' ')].join(' ')).includes(q))).sort((a,b)=>{const i=plCats().indexOf(a.cat),j=plCats().indexOf(b.cat);return(i<0?99:i)-(j<0?99:j)||(a.o||0)-(b.o||0)});
  let h='',lc='';
  L.forEach(r=>{if(r.cat!==lc){lc=r.cat;h+='<div style="margin:14px 2px 2px;font-weight:700;color:var(--navy,#16315e)">'+E(lc)+'</div>'}
    h+='<div class="card" style="margin:6px 0;padding:10px"><b>'+E(r.item)+'</b> <span class="mu">/ '+E(r.unit)+'</span><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">'+plVars(r).map(v=>{const k=r.id+'|'+v.k,inl=have.has(k),on=x.sel.has(k);return '<button data-cp="v" data-k="'+E(k)+'" class="'+(on||inl?'p':'')+'"'+(inl?' disabled':'')+' style="flex:0 0 auto;text-align:left;min-height:34px;padding:4px 10px;'+(inl?'opacity:.55':'')+'">'+(inl?'✔ ':'')+E(cpVL(v))+'</button>'}).join('')+'</div></div>'});
  box.innerHTML=h||'<div class="card mu">Products இல்ல.</div>';
}
function cpText(d,L){let t='*PRICE LIST – '+d.name+'*\nNachiyar Construction\n',lc='';L.forEach(r=>{if(r.cat!==lc){lc=r.cat;t+='\n*'+lc+'*\n'}t+='• '+r.item+((r.b||r.sp)?' – '+[r.b,r.sp].filter(Boolean).join(' '):'')+(r.sz?' ('+r.sz+')':'')+' : '+plPr(r.p,r.unit).replace(/&amp;/g,'&')+'\n'});return t}
async function cpPdf(){
  const d=cpDoc(),L=d?cpRows(d):[];if(!L.length)return note('Items இல்ல',1);
  note('PDF தயாராகுது…');
  const P=Pdf(false),W=P.W,H=P.H,LIM=H-125,cw=W-120,f=[.32,.34,.16,.18],cx=[60,60+cw*.32,60+cw*.66],rx=W-60,w=i=>cw*f[i]-14;
  P.T('PRICE LIST',60,P.y+36,40,1);P.y+=58;P.T(d.name+(d.site?'  ·  '+d.site:'')+(CPV.cat?'  ·  '+CPV.cat:''),60,P.y+26,28,0);P.y+=36;P.T('Date '+dFmt(today())+'  ·  '+L.length+' item(s)',60,P.y+22,22,0);P.y+=34;P.L();P.y+=18;
  const head=()=>{['ITEM','BRAND / MATERIAL','SIZE'].forEach((s,i)=>P.T(s,cx[i],P.y+20,19,1));P.T('RATE',rx,P.y+20,19,1,'right');P.y+=30;P.x.fillStyle='#c8d0dc';P.x.fillRect(60,P.y,cw,1.5);P.y+=6};
  let lc='',lg='';
  for(const r of L){
    const it=dcWrapL(P.x,r.item,22,w(0),1,3),bs=dcWrapL(P.x,[r.b,r.sp,r.note].filter(Boolean).join(' · '),20,w(1),0,4),sz=dcWrapL(P.x,r.sz||'',20,w(2),0,3),rh=Math.max(it.length*30,bs.length*28,sz.length*28,30)+14;
    if(P.y+rh+(r.cat!==lc?50:0)>LIM){P.np();lc=''}
    if(r.cat!==lc){lc=r.cat;P.y+=10;P.T(lc.toUpperCase(),60,P.y+24,24,1);P.y+=34;head()}
    it.forEach((s,i)=>P.T(s,cx[0],P.y+22+i*30,22,1));bs.forEach((s,i)=>P.T(s,cx[1],P.y+22+i*28,20,0));sz.forEach((s,i)=>P.T(s,cx[2],P.y+22+i*28,20,0));
    P.T(plPr(r.p,r.unit).replace(/&amp;/g,'&'),rx,P.y+22,22,1,'right');P.y+=rh;P.x.fillStyle='#e3e8ef';P.x.fillRect(60,P.y-6,cw,1.2);
  }
  P.y+=14;if(P.y+60>LIM)P.np();P.T('Rates are indicative and subject to change as per market. Final selection as approved by client.',60,P.y+22,17,0,'left',cw);
  await pdfShow(P,'Price-List-'+d.name.replace(/[^A-Za-z0-9]+/g,'_')+'.pdf','Price list',d.name,cpText(d,L));
}
async function cpRowEdit(r){
  const d=cpDoc();if(!d)return;
  const v=await dlg('<b>'+E(r.item)+'</b><label>Brand</label><input value="'+E(r.b)+'"><label>Material / type</label><input value="'+E(r.sp)+'"><label>Size</label><input value="'+E(r.sz)+'"><label>Rate ₹ / '+E(r.unit)+'</label><input inputmode="decimal" value="'+E(r.p)+'"><label>Note</label><input value="'+E(r.note||'')+'"><label>Action</label><select><option value="k">Keep</option><option value="d">🗑 Remove from this list</option></select>');
  if(!v)return;
  if(v[5]==='d')d.rows=d.rows.filter(z=>z.id!==r.id);else{r.b=v[0];r.sp=v[1];r.sz=v[2];const p=v[3].replace(/[₹,\s]/g,'');r.p=p===''?'':(isFinite(+p)?+p:'');r.note=v[4]}
  await cpSave(d);note('Saved');vCp();
}
document.addEventListener('click',async e=>{
  if(S.tab!=='cplist')return;const b=e.target.closest('[data-cp]');if(!b)return;e.preventDefault();e.stopPropagation();
  const a=b.dataset.cp,d=cpDoc(),k=b.dataset.k;
  try{
    if(!isA())return;
    if(a==='ref'){CPV.L=null;vCp()}
    else if(a==='new'){const v=await dlg('<b>New client price list</b><label>Client / list name</label><input placeholder="e.g. Rengarajan – Client price list"><label>Site (optional)</label><select><option value="">—</option>'+siteNames().map(n=>'<option value="'+E(n)+'">'+E(siteLbl(n))+'</option>').join('')+'</select>');if(!v||!v[0])return;const n={id:'cp'+Date.now().toString(36),name:v[0],site:v[1],rows:[],ts:Date.now(),by:S.me.name};await cpSave(n);CPV.id=n.id;CPV.cat='';CPV.q='';vCp()}
    else if(a==='open'){CPV.id=b.dataset.id;CPV.cat='';CPV.q='';vCp()}
    else if(a==='back'){CPV.id='';vCp()}
    else if(a==='cat'){CPV.cat=k||'';vCp()}
    else if(a==='pdf')cpPdf();
    else if(a==='add'&&d){CPV.pick=1;CPV.sel=new Set();CPV.q='';CPV.grp='';CPV.pcat='';vCp()}
    else if(a==='aisug'&&d)cpAiSuggest(d);
    else if(a==='pback'){CPV.pick=0;CPV.q='';vCp()}
    else if(a==='pgrp'){CPV.grp=k||'';CPV.pcat='';vCp()}
    else if(a==='pcat'){CPV.pcat=k||'';vCp()}
    else if(a==='v'){if(CPV.sel.has(k))CPV.sel.delete(k);else CPV.sel.add(k);b.classList.toggle('p',CPV.sel.has(k));const ab=$('#cp_addb');if(ab)ab.textContent='✔ Add selected ('+CPV.sel.size+')'}
    else if(a==='padd'&&d){
      if(!CPV.sel.size)return note('Variant தேர்ந்தெடுங்க',1);
      let n=0;for(const key of CPV.sel){const [pid,vk]=key.split('|'),r=(PLV.L||[]).find(z=>z.id===pid);if(!r)continue;const v=plVars(r).find(z=>z.k===vk);if(!v)continue;if(d.rows.some(z=>z.pid===pid&&z.vk===vk))continue;
        d.rows.push({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),pid,vk,cat:r.cat,item:r.item,unit:r.unit,b:v.b,sp:v.sp,sz:v.sz,p:v.p,note:'',});n++}
      await cpSave(d);CPV.pick=0;CPV.sel=new Set();CPV.q='';vCp();note(n+' items added')}
    else if(a==='edit'&&d){const r=d.rows.find(z=>z.id===b.dataset.id);if(r)cpRowEdit(r)}
    else if(a==='cust'&&d){const v=await dlg('<b>Custom item</b><label>Category</label><select>'+plCats().map(c=>'<option>'+E(c)+'</option>').join('')+'</select><label>Item</label><input><label>Unit</label><input><label>Brand</label><input><label>Material / type</label><input><label>Size</label><input><label>Rate ₹</label><input inputmode="decimal">');if(!v||!v[1])return;const p=v[6].replace(/[₹,\s]/g,'');d.rows.push({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),pid:'',vk:'',cat:v[0],item:v[1],unit:v[2],b:v[3],sp:v[4],sz:v[5],p:p===''?'':(isFinite(+p)?+p:''),note:''});await cpSave(d);vCp()}
    else if(a==='ren'&&d){const v=await dlg('<b>List</b><label>Name</label><input value="'+E(d.name)+'"><label>Action</label><select><option value="k">Save name</option><option value="d">🗑 Delete this list</option></select>');if(!v)return;if(v[1]==='d'){if(!(await cf('Delete list "'+d.name+'" ('+d.rows.length+' items)?')))return;await S.db.collection('cpl').doc(d.id).delete();CPV.L=CPV.L.filter(z=>z.id!==d.id);CPV.id='';vCp();return}if(v[0]){d.name=v[0];await cpSave(d);vCp()}}
  }catch(err){note('Price list: '+(err.code||err.message||'error'),1)}
},true);
document.addEventListener('input',e=>{const t=e.target;if(!t||S.tab!=='cplist')return;
  if(t.id==='cp_q'){CPV.q=t.value;clearTimeout(cpDetail.t);cpDetail.t=setTimeout(()=>{const d=cpDoc();if(d&&!CPV.pick){const p=t.selectionStart;cpDetail(d);const n=$('#cp_q');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(_){}}}},250)}
  else if(t.id==='cp_pq'){CPV.q=t.value;clearTimeout(cpPickList.t);cpPickList.t=setTimeout(()=>{const d=cpDoc();if(d)cpPickList(d)},200)}
});

