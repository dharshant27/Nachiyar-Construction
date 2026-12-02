/* ================= MASTERS ================= */
function vMasters(){
  const L=[['site','Sites'],['location','Locations'],['vendor','Vendors'],['contractor','Contractors (mestri / gang head)'],['material','Materials'],['brand','Brands']];
  $('#view').innerHTML='<div class="mu" style="margin:0 4px 6px">Masters · app v134</div>'+L.map(([k,t])=>{
    const items=k==='vendor'?vend():k==='contractor'?conts():(S.M[k]||[]);
    return'<div class="card"><b>'+t+'</b>'+(items.length>8?'<input data-chq="1" placeholder="🔎 Search '+E(t)+'" autocomplete="off" style="margin:6px 0">':'')+'<div>'+items.map((x,i)=>'<span class="chip"'+(pm('ms_c')?' data-act="medit" data-k="'+k+'" data-i="'+i+'"':'')+'>'+E(k==='vendor'&&x.company?x.company:(x.name||x))+(x.desig?' · '+E(x.desig):'')+(k!=='vendor'&&x.company?' · '+E(x.company):'')+(x.loc?' · 📍'+E(x.loc):'')+(k==='site'&&siteLoc(x)?' · 📍'+E(siteLoc(x)):'')+(x.addr?' · '+E(x.addr):'')+(x.phone?' · '+E(x.phone):'')+(x.gst?' · GST '+E(x.gst):'')+(pm('ms_d')?' <b data-act="mdel" data-k="'+k+'" data-i="'+i+'">✕</b>':'')+'</span>').join('')+'</div>'+(pm('ms_c')?'<div class="row" style="margin-top:6px"><button class="g" data-act="madd" data-k="'+k+'">＋ Add</button>'+(k==='contractor'?'<button class="g" data-act="clink">🔗 Site links</button>':'')+(k==='site'?'<button class="g" data-act="slink">📍 Link site ↔ location</button>':'')+'</div>':'')+'</div>';
  }).join('');
}
async function saveM(k){
  try{
    const d={};(k?[k]:Object.keys(S.M)).forEach(x=>{d[x]=S.M[x]});
    const tmo=new Promise((_,no)=>setTimeout(()=>no(Object.assign(new Error('The save is taking too long. Check the internet, then close the app and open it again from Claude (not from a browser link).'),{code:'timeout'})),15000));
    await Promise.race([(async()=>{try{await S.db.doc('masters/main').update(d)}catch(e){await S.db.doc('masters/main').set(S.M)}})(),tmo]);
    if(S.tab==='masters')vMasters();return true
  }catch(e){
    if(S.tab==='masters')vMasters();
    try{window.__mPull&&window.__mPull()}catch(_){}
    dlg('<b>⚠ Could not save</b><div class="mu" style="margin-top:6px">'+E(e.code||e.message||'error')+'</div><div class="mu">The list was not saved. Please try again.</div>');return false
  }
}
function siteLocForm(){
  if(!pm('ms_c'))return;const sites=(S.M.site||[]).slice(),locs=(S.M.location||[]).slice();
  if(!sites.length)return note('No sites yet – add them first',1);
  const row=n=>{const cur=siteLoc(n);return'<div class="sl_r" data-s="'+E(n)+'" style="padding:6px 0;border-bottom:1px solid var(--ln)"><b>'+E(n)+'</b><select class="sl_l" style="margin-top:4px"><option value="">— no location —</option>'+locs.map(l=>'<option'+(lk_(l)===lk_(cur)?' selected':'')+'>'+E(l)+'</option>').join('')+(cur&&!locs.some(l=>lk_(l)===lk_(cur))?'<option selected>'+E(cur)+'</option>':'')+'</select></div>'};
  const d=ovx('<b>📍 Link site ↔ location</b><div class="mu">Pick the location (town / area) for each client site. After this, the site name and its location show together everywhere – entries, reports, lists.</div><input id="sl_q" placeholder="🔎 Search site" style="margin-top:6px"><div id="sl_b" style="max-height:52vh;overflow:auto;margin-top:6px">'+sites.map(row).join('')+'</div>','💾 Save links',async d=>{
    const m=Object.assign({},S.M.siteLoc||{});
    d.querySelectorAll('.sl_r').forEach(r=>{const n=r.dataset.s,v=r.querySelector('.sl_l').value;Object.keys(m).forEach(k=>{if(lk_(k)===lk_(n))delete m[k]});if(v)m[n]=v});
    const bak=S.M.siteLoc;S.M.siteLoc=m;
    if(await saveM('siteLoc')){note('Site ↔ location links saved ('+Object.keys(m).length+')');try{nav()}catch(e){}return true}
    S.M.siteLoc=bak;return false;
  });
  d.querySelector('#sl_q').oninput=e=>{const q=lk_(e.target.value);d.querySelectorAll('.sl_r').forEach(r=>{r.style.display=!q||lk_(r.dataset.s).includes(q)?'':'none'})};
}
async function mAdd(k){
  if(!pm('ms_c'))return;
  const r=await dlg('<b>Add</b><label>Name</label><input>'+(k==='contractor'?'<label>Phone</label><input type="tel"><label>Designation (what type of contractor)</label><input list="con_des" placeholder="e.g. Civil contractor, Electrical contractor">'+conDl():'')+(k==='site'?'<label>Location (optional – pick or type)</label><input list="ma_loc" placeholder="e.g. Karupayurani"><datalist id="ma_loc">'+(S.M.location||[]).map(l=>'<option value="'+E(l)+'">').join('')+'</datalist>':'')+(k==='vendor'?'<label>Company name</label><input><label>Location</label><input><label>Address</label><input><label>Phone</label><input type="tel"><label>GST no</label><input><label>🏦 Opening balance ₹ (optional – old amount we owe this vendor; negative = advance paid)</label><input inputmode="decimal" placeholder="e.g. 45000"><label>Balance as on</label><input type="date" value="'+today()+'">':''));
  if(r===null)return;const n=r&&r[0];if(!n)return note('Type a name first, then press OK',1);
  note('Saving “'+n+'”…');
  if((k==='vendor'?vend():k==='contractor'?conts():(S.M[k]||[])).some(x=>low(x.name||x)===low(n)))return note('Already exists',1);
  S.M[k]=S.M[k]||[];
  if(k==='vendor'){S.M.vendor=vend().slice();S.M.vendor.push({name:n,company:(r[1]||'').trim(),loc:(r[2]||'').trim(),addr:(r[3]||'').trim(),phone:r[4]||'',gst:r[5]||''})}else if(k==='contractor'){S.M.contractor=conts().slice();S.M.contractor.push({name:n,phone:r[1]||'',desig:(r[2]||'').trim()})}else{S.M[k]=(S.M[k]||[]).slice();S.M[k].push(n)}
  if(k==='site'&&(r[1]||'').trim()){const lc=r[1].trim();S.M.siteLoc=Object.assign({},S.M.siteLoc||{},{[n]:lc});if(!(S.M.location||[]).some(l=>lk_(l)===lk_(lc))){S.M.location=(S.M.location||[]).concat([lc]);await saveM('location')}await saveM('siteLoc')}
  if(await saveM(k)){
    const ob=k==='vendor'?parseFloat(String(r[6]||'').replace(/,/g,'')):NaN;
    if(k==='vendor'&&!isNaN(ob)&&ob!==0){
      const dt=r[7]||today(),id='v'+skey(n);
      try{await S.db.collection('vob').doc(id).set({id,vendor:n,amt:Math.round(ob*100)/100,date:dt,note:'Opening balance (Masters)',by:S.me.id,byName:chMe(),ts:Date.now()});note('Added with opening balance ₹ '+R(ob))}
      catch(e){note('Vendor added, but opening balance not saved: '+(e.code||e.message),1)}
    }else note('Added');
  }
}
async function mRen(k,o,n){
  const same=(a,b)=>String(a||'').trim().toLowerCase()===o.toLowerCase();let c=0;
  const fix=async(col,list,f)=>{for(const d of list||[]){const u=f(d);if(u){try{await S.db.collection(col).doc(d.no||d.key||d.id).update(u);c++}catch(e){}}}};
  const itemsFix=(d)=>{const f=k==='material'?'n':'b';if(!Array.isArray(d.items)||!d.items.some(x=>same(x[f])))return null;return{items:d.items.map(x=>same(x[f])?Object.assign({},x,{[f]:n}):x)}};
  const fld=k==='vendor'?'vendor':k==='site'?'site':k==='location'?'location':null;
  const f=d=>{if(fld)return same(d[fld])?{[fld]:n}:null;return itemsFix(d)};
  await fix('vouchers',S.V,f);
  await fix('po',S.po,f);
  if(k==='vendor'){
    for(const[col,list,pre]of[['vob',S.vob,'v'],['vcred',S.vc,''],['vpay',S.vp,'']]){
      for(const d of list||[]){if(!same(d.vendor))continue;try{const id=pre+skey(n);await S.db.collection(col).doc(id).set(Object.assign({},d,{id,vendor:n}));if(d.id!==id)await S.db.collection(col).doc(d.id).delete();c++}catch(e){}}
    }
  }
  if(k==='contractor'){
    await fix('labour',S.ls,d=>{const ur=(d.rows||[]).some(x=>same(x.c)),ua=(d.adv||[]).some(x=>same(x.c)),uc=same(d.con);if(!ur&&!ua&&!uc)return null;const u={};if(uc)u.con=n;if(ur)u.rows=d.rows.map(x=>same(x.c)?Object.assign({},x,{c:n}):x);if(ua)u.adv=d.adv.map(x=>same(x.c)?Object.assign({},x,{c:n}):x);return u});
    await fix('lpay',S.lp,d=>same(d.con)?{con:n}:null);
    await fix('contr',S.ct,d=>same(d.name)?{name:n}:null);
  }
  if(k==='site'){
    const ok=skey(o),nk=skey(n),mv=async(col,keep)=>{try{const g=await S.db.collection(col).doc(ok).get();if(!g.exists)return;const d=g.data(),t=await S.db.collection(col).doc(nk).get();if(!(t&&t.exists))await S.db.collection(col).doc(nk).set(Object.assign({},d,{site:n,name:n,k:nk}));await S.db.collection(col).doc(ok).delete();c++}catch(e){}};
    await mv('sites');await mv('sitespec');
    /* every other record that carries a site name */
    for(const col of['claims','clreq','requests','poreq','specreq','pcash','labreq','labour','indent','rbi','rbt','gal','dwr','dwa','contr','ctreq','wreq','stx','lpay','leave','cvar','chq','cal','tasks','sitedocs','oexp','cxe','dpa','att','latt','ckt','ckp','draw','dcat','msp','cpl','cvset','ctset','cbill','rg_snag','rg_safe','rg_eqp','rg_docx','rg_lead','rg_warr','rg_quot','rg_tmpl','rg_capr','rg_bplan','dpf']){
      try{const g=await S.db.collection(col).get();for(const x of(g.docs||[])){const d=x.data();if(d&&same(d.site)){try{await S.db.collection(col).doc(x.id).update({site:n});c++}catch(e){}}}}catch(e){}
    }
    /* site progress stages + budget */
    try{const g=await S.db.collection('sprog').get();const hasNew=(g.docs||[]).some(x=>(x.data()||{}).k===nk&&x.id.indexOf('__meta')<0);for(const x of(g.docs||[])){const d=x.data();if(!d||!(same(d.site)||d.k===ok))continue;if(hasNew){await S.db.collection('sprog').doc(x.id).delete()}else{const nid=x.id.indexOf(ok)===0?nk+x.id.slice(ok.length):x.id;await S.db.collection('sprog').doc(nid).set(Object.assign({},d,{site:n,k:nk}));if(nid!==x.id)await S.db.collection('sprog').doc(x.id).delete()}c++}}catch(e){}
    try{const g=await S.db.collection('sbud').get();for(const x of(g.docs||[])){const d=x.data();if(d&&same(d.site)){const t=await S.db.collection('sbud').doc(nk).get();if(!(t&&t.exists))await S.db.collection('sbud').doc(nk).set(Object.assign({},d,{k:nk,site:n}));await S.db.collection('sbud').doc(x.id).delete();c++}}}catch(e){}
    /* contractor ↔ site links, location link */
    try{if((S.M.contractor||[]).some(x=>(x.sites||[]).some(z=>lk_(z)===lk_(o)))){S.M.contractor=conts().map(x=>Object.assign({},x,x.sites?{sites:[...new Set(x.sites.map(z=>lk_(z)===lk_(o)?n:z))]}:{}));await saveM('contractor')}}catch(e){}
  }
  return c;
}
async function mEdit(k,i){
  if(!pm('ms_c'))return;
  const isV=k==='vendor',isC=k==='contractor',arr=isV?vend():isC?conts():(S.M[k]||[]),v=arr[i];if(v===undefined)return;
  const q=x=>E(x||'').replace(/"/g,'&quot;'),oldN=(isV||isC)?v.name:v;
  const canRen=isA();
  const r=await dlg('<b>Edit</b><label>Name'+(canRen?'':' (only admin can rename)')+'</label><input value="'+q(oldN)+'"'+(canRen?'':' readonly')+'>'+(isC?'<label>Phone</label><input type="tel" value="'+q(v.phone)+'"><label>Designation (what type of contractor)</label><input list="con_des" value="'+q(v.desig)+'" placeholder="e.g. Civil contractor">'+conDl():'')+(isV?'<label>Company name</label><input value="'+q(v.company)+'"><label>Location</label><input value="'+q(v.loc)+'"><label>Address</label><input value="'+q(v.addr)+'"><label>Phone</label><input type="tel" value="'+q(v.phone)+'"><label>GST no</label><input value="'+q(v.gst)+'">':'')+(canRen?'<div class="mu" style="margin-top:6px">If you change the name, it is also changed in old bills and orders.</div>':''));
  if(r===null)return;const n=(r[0]||'').trim();if(!n)return note('Name cannot be empty',1);
  const ren=n!==oldN;
  const dupI=ren?arr.findIndex((x,j)=>j!==i&&low(x.name||x)===low(n)):-1;
  if(dupI>=0){
    if(!canRen)return note('“'+n+'” already exists',1);
    if(!(await cf('“'+n+'” already exists.\n\nMERGE “'+oldN+'” into “'+n+'”? All old entries of “'+oldN+'” (vouchers, orders, labour, claims, expenses…) will be moved to “'+n+'”, and “'+oldN+'” will be removed from this list.')))return;
    note('Merging…');
    if(isC||isV)S.M[k]=arr.map(x=>Object.assign({},x));else S.M[k]=arr.slice();
    S.M[k].splice(i,1);
    if(k==='site'&&S.M.siteLoc){const m=Object.assign({},S.M.siteLoc),ok=Object.keys(m).find(x=>lk_(x)===lk_(oldN)),nk=Object.keys(m).find(x=>lk_(x)===lk_(n));if(ok){if(!nk)m[n]=m[ok];delete m[ok];S.M.siteLoc=m;await saveM('siteLoc')}}
    if(!(await saveM(k)))return;
    note('Moving old entries…');const c=await mRen(k,oldN,n);note('Merged “'+oldN+'” into “'+n+'” · '+c+' record(s) moved');return;
  }
  if(isC){S.M.contractor=conts().map(x=>Object.assign({},x));S.M.contractor[i]=Object.assign({},S.M.contractor[i],{name:n,phone:r[1]||'',desig:(r[2]||'').trim()})}
  else if(isV){S.M.vendor=vend().map(x=>Object.assign({},x));S.M.vendor[i]=Object.assign({},S.M.vendor[i],{name:n,company:(r[1]||'').trim(),loc:(r[2]||'').trim(),addr:(r[3]||'').trim(),phone:r[4]||'',gst:r[5]||''})}
  else{S.M[k]=(S.M[k]||[]).slice();S.M[k][i]=n}
  note('Saving…');
  if(!(await saveM(k)))return;
  if(ren&&k==='site'&&S.M.siteLoc){const m=Object.assign({},S.M.siteLoc);const ok=Object.keys(m).find(x=>lk_(x)===lk_(oldN));if(ok){m[n]=m[ok];delete m[ok];S.M.siteLoc=m;await saveM('siteLoc')}}
  if(ren){note('Updating old records…');const c=await mRen(k,oldN,n);note('Saved · '+c+' old record(s) updated')}else note('Saved');
}
async function mDel(k,i){
  if(!pm('ms_d'))return;
  if(!(await cf('Remove from list? (Old vouchers keep their data)')))return;
  if(k==='vendor')S.M.vendor=vend().slice();else if(k==='contractor')S.M.contractor=conts().slice();
  S.M[k].splice(i,1);if(await saveM(k))note('Removed');
}

