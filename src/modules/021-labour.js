/* ================= LABOUR ================= */
const DEFLT=['Mason – Male (கொத்தனார்)','Mason – Female','Helper – Male','Helper – Female (பொம்பளையாள்)','Centering','Bar bender','Carpenter','Electrician','Plumber','Painter','Daily wage (other)'].map(n=>({n,r:0}));
const ltypes=()=>S.ltypes.length?S.ltypes:DEFLT;
const lsk=site=>Array.from(String(site||'').trim().toLowerCase()).map(c=>c.charCodeAt(0).toString(36)).join('');
const lbRK=(site,con)=>con&&site?'c_'+lsk(con)+'__'+lsk(site):con?'c_'+lsk(con):site?lsk(site):'';
/* rate lookup: contractor@site > contractor > site > default */
const lrateIn=(L,n,site,con)=>{const ks=[con&&site&&lbRK(site,con),con&&lbRK('',con),site&&lbRK(site,'')].filter(Boolean);for(const k of ks){const o=(L[k]||[]).find(x=>x.n===n);if(o&&num(o.r)>0)return num(o.r)}const t=ltypes().find(x=>x.n===n);return t?num(t.r):0};
const lrate=(n,site,con)=>lrateIn(S.lsr||{},n,site,con);
const lbCon=()=>(($('#lb_con')||{}).value||(S.lab.form&&S.lab.form.con)||'').trim();
const lbSite=()=>(($('#lb_site')||{}).value||(S.lab.form&&S.lab.form.site)||'').trim();
const lbPrice=d=>Object.assign({},d,{rows:(d.rows||[]).map(x=>Object.assign({},x,{r:num(x.r)>0?x.r:lrate(x.t,d.site,d.con||shCon(d)||x.c)}))});
const lkey=(d,st)=>d+'_'+Array.from(String(st||'').trim().toLowerCase()).map(c=>c.charCodeAt(0).toString(36)).join('');
const sumA=(a,f)=>(a||[]).reduce((t,x)=>t+f(x),0);
function addDays(d,n){const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function shc(d){const heads=sumA(d.rows,r=>num(r.n)),wages=sumA(d.rows,r=>num(r.n)*num(r.r)),oth=sumA(d.oth,x=>num(x.a)),rent=sumA(d.rent,x=>num(x.a)),adv=sumA(d.adv,x=>num(x.a));return{heads,wages,oth,rent,adv,cost:wages+oth+rent}}
const shortT=t=>String(t||'').split(' (')[0];
const dmy=d=>{const x=new Date(d+'T00:00:00');return isNaN(x)?d:x.toLocaleDateString('en-IN',{day:'2-digit',month:'short'})};
function lbRows(rows){return(rows||[]).map(r=>({c:r.c,t:r.t,n:r.n,r:r.r}))}
function vLabour(){
  const L=S.lab,A=isA();if(!L.week)L.week=weekOf(today());
  if(L.form)return vLabForm();
  if(S.ctv.form)return vCtForm();
  const subs=A?[['daily','📝 Daily'],['cpay','💵 Contractor pay'],['week','📅 Weekly salary'],['sum','📊 Site summary'],['ct','🏗 Contractors'],['rates','⚙️ Rates']]:[['daily','📝 Daily'],['ct','🏗 Contractors']];
  const body=L.sub==='ct'?vCtBody():L.sub==='cpay'&&A?lbConPay():L.sub==='week'&&A?lbWeek():L.sub==='sum'&&A?lbSum():L.sub==='rates'&&A?lbRates():lbDaily();
  $('#view').innerHTML='<div class="row" style="margin-top:9px">'+subs.map(x=>'<button data-act="lbsub" data-s="'+x[0]+'" class="'+(L.sub===x[0]?'p':'')+'">'+x[1]+'</button>').join('')+'</div>'+body;
}
/* ---- v159: labour advance made (daily, site-wise & contractor-wise) ---- */
function lbAdvAll(){const o=[];(S.ls||[]).forEach(d=>(d.adv||[]).forEach((x,i)=>{if(num(x.a)>0)o.push({key:d.key,i,date:d.date,site:d.site,con:x.c||shCon(d)||'(No contractor)',a:num(x.a),m:x.m||'Cash',d:x.d||'',ref:x.ref||''})}));return o.sort((a,b)=>b.date.localeCompare(a.date))}
function lbAdvCard(){
  if(!isA())return'';
  const L=S.lab,mo=L.am||today().slice(0,7),all=lbAdvAll().filter(x=>x.date.slice(0,7)===mo),by=f=>{const m={};all.forEach(x=>{const k=f(x);m[k]=(m[k]||0)+x.a});return Object.keys(m).sort((a,b)=>m[b]-m[a]).map(k=>[k,m[k]])};
  const tot=all.reduce((t,x)=>t+x.a,0);
  return'<div class="card"><div class="row sp"><b>💰 Advance made</b><button class="p" data-act="lbadv" style="flex:0;white-space:nowrap">➕ Advance made</button></div><div class="mu" style="margin-top:4px">Money given in advance to a contractor / labour team – any day, any site. It adjusts in their pay sheet and shows in the Accounts ledger.</div>'+
  '<div class="row" style="margin-top:8px;align-items:center"><span class="mu" style="flex:0">Month</span><input type="month" data-lbf="am" value="'+E(mo)+'"></div>'+
  (all.length?'<div class="kp" style="margin-top:8px"><div class="k"><span>Advance this month</span><b>₹ '+R(tot)+'</b></div><div class="k"><span>Entries</span><b>'+all.length+'</b></div></div>'+
  '<b style="display:block;margin-top:8px">Contractor-wise</b>'+by(x=>x.con).map(r=>'<div class="rr"><span>'+E(r[0])+'</span><b>₹ '+R(r[1])+'</b></div>').join('')+
  '<b style="display:block;margin-top:8px">Site-wise</b>'+by(x=>x.site).map(r=>'<div class="rr"><span>'+E(r[0])+'</span><b>₹ '+R(r[1])+'</b></div>').join('')+
  '<b style="display:block;margin-top:8px">Day by day</b>'+all.map(x=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(dmy(x.date))+' · '+E(sD(x.site))+' · <b>'+E(x.con)+'</b><br><span class="mu">'+E(x.m)+(x.d?' · '+E(x.d):'')+(x.ref?' · '+E(x.ref):'')+'</span></span><span style="flex:0;white-space:nowrap"><b>₹ '+R(x.a)+'</b> <button class="d" data-act="lbadvdel" data-k="'+E(x.key)+'" data-i="'+x.i+'" style="padding:4px 10px;min-height:32px">🗑</button></span></div>').join(''):'<div class="mu" style="margin-top:8px">No advance entered in this month.</div>')+'</div>';
}
function lbAdvForm(){
  if(!isA())return;
  const cons=conNames();if(!cons.length)return note('No contractors yet – add them in Masters → Contractors',1);
  const sites=siteNames();if(!sites.length)return note('No sites yet – add them in Masters',1);
  const d=ovx('<b>💰 Advance made</b><div class="g2"><div><label>Date</label><input id="av_d" type="date" value="'+today()+'"></div><div><label>Amount ₹</label><input id="av_a" inputmode="decimal" placeholder="e.g. 5000"></div></div><label>Contractor type</label><select id="av_t">'+dsgOpts('')+'</select><label>Contractor / team leader</label><select id="av_c"><option value="">— choose —</option>'+cons.map(n=>'<option>'+E(n)+'</option>').join('')+'</select><label>Site</label><select id="av_s"><option value="">— choose —</option>'+sites.map(n=>'<option value="'+E(n)+'">'+E(siteLbl(n))+'</option>').join('')+'</select><div class="mu" id="av_h"></div><label class="row" style="gap:8px;align-items:center"><input type="checkbox" id="av_all" style="flex:none;width:auto"> Show all sites &amp; contractors</label><div class="g2"><div><label>Mode</label><select id="av_m">'+MODES.filter(x=>x!=='Credit').map(m=>'<option>'+m+'</option>').join('')+'</select></div><div><label>Ref (UTR / cheque no.)</label><input id="av_r"></div></div><label>Purpose / note (optional)</label><input id="av_n" placeholder="e.g. weekly advance, festival advance">','💾 Save advance',async d=>{
    const dt=d.querySelector('#av_d').value,a=num(d.querySelector('#av_a').value),site=d.querySelector('#av_s').value,con=d.querySelector('#av_c').value;
    if(!dt){note('Choose the date',1);return false}if(!(a>0)){note('Enter the advance amount',1);return false}if(!site||!con){note('Choose site and contractor',1);return false}
    const key=lkey(dt,site),ex=(S.ls||[]).find(x=>x.key===key),base=ex?clone(ex):{date:dt,site,con,rows:[],oth:[],rent:[],adv:[],rem:''};
    base.adv=(base.adv||[]).slice();base.adv.push({d:d.querySelector('#av_n').value.trim(),a:Math.round(a*100)/100,c:con,m:d.querySelector('#av_m').value,ref:d.querySelector('#av_r').value.trim()});
    if(!base.con&&!(base.rows||[]).length)base.con=con;
    try{await S.db.collection('labour').doc(key).set(Object.assign({},base,{key,byName:ex?ex.byName||S.me.name:S.me.name,byId:ex?ex.byId||S.me.id:S.me.id,apprBy:S.me.name,ts:Date.now()}));note('Advance ₹ '+R(a)+' saved for '+con+' · '+site);return true}
    catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
  d.querySelector('#av_c').onchange=()=>lbAdvRefresh('c');d.querySelector('#av_s').onchange=()=>lbAdvRefresh('s');d.querySelector('#av_t').onchange=()=>lbAdvRefresh('t');d.querySelector('#av_all').onchange=()=>lbAdvRefresh('a');
}
async function lbAdvDel(k,i){
  if(!isA())return;const ex=(S.ls||[]).find(x=>x.key===k);if(!ex)return;
  if(!(await cf('Delete this advance entry?')))return;
  const a=(ex.adv||[]).slice();a.splice(+i,1);
  try{await S.db.collection('labour').doc(k).update({adv:a});note('Advance deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}
}
function lbDaily(){
  const A=isA(),L=S.lab;
  const pend=A?S.lreq.filter(r=>r.status==='pending').sort((a,b)=>(a.ts||0)-(b.ts||0)):[];
  const mine=!A?S.lreq.filter(r=>r.byId===S.me.id):[];
  const rj=A?S.lreq.filter(r=>r.status==='rejected'):[];
  const sites=[...new Set(S.ls.map(d=>d.site))].sort();
  const dcs=[...new Map(S.ls.flatMap(d=>[shCon(d),...(d.rows||[]).map(r=>r.c)]).filter(Boolean).map(n=>[lcK(n),n])).values()].sort((a,b)=>a.localeCompare(b)),dk=lcK(L.dcon),dhit=d=>lcK(shCon(d))===dk||(d.rows||[]).some(r=>lcK(shCon(d)||r.c)===dk);
  let l=(A?S.ls:S.ls.filter(d=>d.byId===S.me.id)).filter(d=>(!L.site||d.site===L.site)&&(!dk||dhit(d))).sort((a,b)=>b.date.localeCompare(a.date)||String(a.site).localeCompare(b.site)).slice(0,dk?300:60);
  const dsum=dk?l.reduce((t,d)=>{(d.rows||[]).forEach(r=>{if(lcK(shCon(d)||r.c)===dk){t.n+=num(r.n);t.w+=num(r.n)*num(r.r)}});t.s.add(d.site);return t},{n:0,w:0,s:new Set()}):null;
  const card=(d,req)=>{const c=shc(d);return (shCon(d)?'<span class="mu">👷 '+E(shCon(d))+(conDes(shCon(d))?' · '+E(conDes(shCon(d))):'')+'</span><br>':'')+d.rows.map(r=>num(r.n)+' '+E(shortT(r.t))).join(' · ')+(true?'<br><span class="mu">Wages ₹ '+R(c.wages)+(c.oth?' · Other ₹ '+R(c.oth):'')+(c.rent?' · Rental ₹ '+R(c.rent):'')+(c.adv?' · Advance ₹ '+R(c.adv):'')+'</span>':(c.oth||c.rent||c.adv?'<br><span class="mu">'+(c.oth?'Other ₹ '+R(c.oth)+' ':'')+(c.rent?'Rental ₹ '+R(c.rent)+' ':'')+(c.adv?'Advance ₹ '+R(c.adv):'')+'</span>':''))};
  return'<div class="card"><div class="row sp"><b>👷 Daily labour &amp; site expenses</b></div><div class="mu">Enter the total number of labour by type for each site every day – no individual names needed.</div>'+(pm('lab')?'<button class="p" data-act="lbnew" style="width:100%;margin-top:8px">➕ Today\'s labour sheet</button>':'')+
  (A&&ltypes().every(t=>!num(t.r))?'<div class="mu" style="color:var(--or);margin-top:6px">⚠ Daily wage rates are not set yet – open the ⚙️ Rates tab.</div>':'')+'</div>'+lbAdvCard()+
  (pend.length?'<div class="card" style="border:2px solid var(--or)"><div class="row sp"><b>⏳ Waiting for approval ('+pend.length+')</b><button class="g" data-act="lbappall" style="flex:0;white-space:nowrap">✔ Approve all</button></div>'+pend.map(r=>'<div data-lid="'+E(r.id)+'" style="padding:8px 0;border-bottom:1px solid var(--ln)"><div class="row sp"><b>'+E(r.data.site)+' · '+E(r.data.date)+'</b><span class="mu" style="flex:0;white-space:nowrap">'+E(pName(r.byId||r.by,r.byName))+'</span></div><div>'+card(lbPrice(r.data))+'</div>'+(S.ls.some(d=>d.key===r.key)?'<div class="mu" style="color:var(--or)">Replaces the sheet already saved for this day</div>':'')+'<div class="row" style="margin-top:6px"><button class="p" data-act="lbapp">✔ Approve</button><button class="d" data-act="lbrej">✖ Reject</button></div></div>').join('')+'</div>':'')+
  (mine.length?'<div class="card"><b>📤 My sheets</b>'+mine.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(r.data.date)+' · '+E(r.data.site)+' · '+sumA(r.data.rows,x=>num(x.n))+' labour<br><span class="mu">'+(r.status==='rejected'?'❌ Rejected'+(r.note?': '+E(r.note):''):'⏳ Waiting for admin')+'</span></span><button class="d" data-act="lbcan" data-lid="'+E(r.id)+'" style="flex:0;padding:5px 10px">'+(r.status==='rejected'?'Dismiss':'Cancel')+'</button></div>').join('')+'</div>':'')+
  (rj.length?'<div class="card"><b>❌ Rejected</b>'+rj.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(pName(r.byId||r.by,r.byName))+' · '+E(r.data.site)+' · '+E(r.data.date)+'<br><span class="mu">'+E(r.note||'')+'</span></span><button class="d" data-act="lbcan" data-lid="'+E(r.id)+'" style="flex:0;padding:5px 10px">Remove</button></div>').join('')+'</div>':'')+
  (A?'<div class="card"><label>Site</label><select data-lbf="site"><option value="">All sites</option>'+sites.map(x=>'<option value="'+E(x)+'"'+(L.site===x?' selected':'')+'>'+E(siteLbl(x))+'</option>').join('')+'</select><label>Contractor</label><select data-lbf="dcon"><option value="">All contractors</option>'+dcs.map(n=>'<option value="'+E(n)+'"'+(lcK(L.dcon)===lcK(n)?' selected':'')+'>'+E(n)+(conDes(n)?' · '+E(conDes(n)):'')+'</option>').join('')+'</select>'+(dsum?'<div class="mu" style="margin-top:8px">👷 <b>'+E(L.dcon)+'</b> · '+l.length+' sheet(s) · '+dsum.s.size+' site(s) · '+R(dsum.n)+' labour · wages ₹ '+R(dsum.w)+'</div>':'')+'</div>':'')+
  (l.length?l.map(d=>'<div class="card" data-lk="'+E(d.key)+'"><div class="row sp"><b>'+E(d.date)+' · '+E(sD(d.site))+'</b><b style="flex:0;white-space:nowrap">'+R(shc(d).heads)+' labour</b></div><div>'+card(d)+'</div><div class="mu">By '+E(pName(d.byId||d.by,d.byName))+'</div><div class="row" style="margin-top:6px">'+(pm('lab')?'<button data-act="lbedit">'+(A?'Open / Edit':'Update')+'</button>':'')+(A?'<button class="d" data-act="lbdel">Delete</button>':'')+'</div></div>').join(''):'<div class="card mu">No labour sheets yet.</div>');
}
const lbConSel=(cls,v,list)=>'<select class="'+cls+'"><option value="">— Contractor (by trade) —</option>'+conOpts(v,list)+'</select>';
/* ---- v160: contractor <-> site link (filters each other in forms) ---- */
const lk_=x=>String(x||'').trim().toLowerCase();
/* ---- v161: vendor display (company first), searchable vendor select, designation filter ---- */
const vMeta=n=>{const k=String(n||'').trim().toLowerCase();return k?vend().find(x=>String(x.name||'').trim().toLowerCase()===k)||null:null};
const vLbl=n=>{const m=vMeta(n),c=m&&String(m.company||'').trim();return c||n};
const vQ=n=>{const m=vMeta(n)||{};return (n+' '+(m.company||'')+' '+(m.loc||'')+' '+(m.phone||'')).toLowerCase()};
function vendSel(id,sel,names){
  const all=names.slice().sort((a,b)=>vLbl(a).localeCompare(vLbl(b))).map(n=>({v:n,l:vLbl(n)+((vMeta(n)||{}).loc?' · '+vMeta(n).loc:''),q:vQ(n)}));
  return'<input data-vsf="'+id+'" placeholder="🔎 Search vendor (company / place)" autocomplete="off" style="margin-bottom:6px"><select id="'+id+'" data-all="'+E(JSON.stringify(all))+'">'+all.map(o=>'<option value="'+E(o.v)+'"'+(sel&&o.v.toLowerCase()===String(sel).toLowerCase()?' selected':'')+'>'+E(o.l)+'</option>').join('')+'</select>';
}
function vendSelFilter(inp){
  const sel=document.getElementById(inp.dataset.vsf);if(!sel)return;let all=[];try{all=JSON.parse(sel.dataset.all||'[]')}catch(_){}
  const q=inp.value.trim().toLowerCase(),cur=sel.value,l=all.filter(o=>!q||o.q.includes(q));
  sel.innerHTML=l.length?l.map(o=>'<option value="'+E(o.v)+'"'+(o.v===cur?' selected':'')+'>'+E(o.l)+'</option>').join(''):'<option value="">No match</option>';
  if(l.length&&!l.some(o=>o.v===cur))sel.value=l[0].v;
  sel.dispatchEvent(new Event('change',{bubbles:true}));
}
function vChip(inp){
  const cb=inp.closest&&inp.closest('.cb');if(!cb)return;let c=cb.parentNode.querySelector(':scope>.vchip');const m=vMeta(inp.value),lbl=m&&String(m.company||'').trim();
  if(!lbl){if(c)c.remove();return}if(!c){c=document.createElement('div');c.className='mu vchip';c.style.marginTop='4px';cb.after(c)}
  c.innerHTML='🏪 <b>'+E(lbl)+'</b>'+(m.loc?' · '+E(m.loc):'');
}
const dsgList=()=>[...new Set(CONDES.concat(conts().map(x=>x.desig).filter(Boolean),conNames().map(conDes).filter(Boolean)))].filter(x=>x!=='Other').sort();
const dsgOpts=v=>'<option value="">— All types —</option>'+dsgList().map(d=>'<option'+(d===v?' selected':'')+'>'+E(d)+'</option>').join('');
const consOfType=t=>conNames().filter(n=>!t||conDes(n)===t);
const sitesOfType=t=>{const m=new Map();consOfType(t).forEach(c=>(conSites(c)||[]).forEach(s=>m.set(lk_(s),s)));return m.size?[...m.values()]:null};

function conSites(c){
  const k=lk_(c);if(!k)return null;const m=conts().find(x=>lk_(x.name)===k),set=new Map(),add=s=>{s=String(s||'').trim();if(s)set.set(s.toLowerCase(),s)};
  (S.ct||[]).forEach(x=>{if(lk_(x.name)===k)add(x.site)});
  if(m&&Array.isArray(m.sites)&&m.sites.length)m.sites.forEach(add);
  else(S.ls||[]).forEach(d=>{if(lk_(shCon(d))===k||(d.adv||[]).some(a=>lk_(a.c)===k))add(d.site)});
  return set.size?[...set.values()]:null;
}
const conSiteOk=(c,s)=>!s||!c||!conSites(c)||conSites(c).some(x=>lk_(x)===lk_(s));
function siteCons(site){
  if(!lk_(site))return null;const r=conNames().filter(c=>{const l=conSites(c);return l&&l.some(x=>lk_(x)===lk_(site))});return r.length?r:null;
}
const siteLoc=n=>{const L=(S.M&&S.M.siteLoc)||{},k=Object.prototype.hasOwnProperty.call(L,n)?n:Object.keys(L).find(x=>lk_(x)===lk_(n));return k?String(L[k]||'').trim():''};
const siteAddr=n=>{const l=siteLoc(n);if(l)return l.slice(0,45);const i=(S.sinfo||{})[skey(n)]||{};return String(i.address||'').replace(/\s+/g,' ').trim().slice(0,45)};
const siteLbl=n=>n+(siteAddr(n)?' · 📍'+siteAddr(n):'');
const sD=n=>{n=String(n==null?'':n);const a=n&&siteAddr(n);return a?n+' · '+a:n};
const lbConList=site=>{const d=window.__lbD||'';if(window.__lbAll)return d?consOfType(d):null;let l=siteCons(site);if(d){const f=(l||conNames()).filter(n=>conDes(n)===d);l=f.length?f:consOfType(d)}return l};
function lbConRefresh(){
  const sel=$('#lb_con');if(!sel)return;const cur=sel.value,l=lbConList(lbSite());let names=l;
  if(names&&cur&&!names.some(x=>lk_(x)===lk_(cur)))names=names.concat([cur]);
  sel.innerHTML='<option value="">— Contractor (by trade) —</option>'+conOpts(cur,names);
  if(cur&&![...sel.options].some(o=>o.value===cur))sel.value='';
}
function lbHint(){
  const h=$('#lb_hint');if(!h)return;const site=lbSite(),con=($('#lb_con')||{}).value,all=!!window.__lbAll,sc=siteCons(site),cs=conSites(con);
  let t='';
  if(all)t='Showing all sites & contractors · <a href="#" data-act="lbfall">Show only linked</a>';
  else if(sc||cs)t=(sc?'👷 '+sc.length+' contractor(s) linked to this site. ':'')+(cs&&!site?'📍 '+cs.length+' site(s) linked to this contractor. ':'')+'<a href="#" data-act="lbfall">Show all</a>';
  else t='No links known yet – showing everything. Link sites to contractors in Masters → Contractors → 🔗 Site links.';
  if(site&&con&&!conSiteOk(con,site))t='<span style="color:var(--rd)">⚠ '+E(con)+' has no contract / work at '+E(site)+' – check before saving.</span> '+t;
  h.innerHTML=t;
}
function lbAdvRefresh(which){
  const d=document.querySelector('.ov');if(!d)return;const ss=d.querySelector('#av_s'),cs=d.querySelector('#av_c'),ts=d.querySelector('#av_t'),all=d.querySelector('#av_all').checked,hint=d.querySelector('#av_h');
  const t=ts.value,curS=ss.value,curC=cs.value,ph='<option value="">— choose —</option>';
  if(which==='s'||which==='t'||which==='a'){
    let l=consOfType(t);if(!all){const sc=siteCons(curS);if(sc){const f=l.filter(n=>sc.some(x=>lk_(x)===lk_(n)));if(f.length)l=f}}
    cs.innerHTML=ph+l.map(n=>'<option>'+E(n)+'</option>').join('');cs.value=l.includes(curC)?curC:'';
  }
  if(which==='c'||which==='t'||which==='a'){
    const cc=cs.value;let l=siteNames();
    if(!all){const x=conSites(cc)||(cc?null:sitesOfType(t));if(x)l=x}
    if(curS&&!l.some(x=>lk_(x)===lk_(curS))&&all)l=l.concat([curS]);
    ss.innerHTML=ph+l.map(n=>'<option value="'+E(n)+'">'+E(siteLbl(n))+'</option>').join('');ss.value=l.includes(curS)?curS:'';
  }
  const ok=conSiteOk(cs.value,ss.value);hint.innerHTML=ok?(cs.value&&conDes(cs.value)?'<span class="mu">'+E(conDes(cs.value))+'</span>':''):'<span style="color:var(--rd)">⚠ '+E(cs.value)+' has no contract / work at '+E(ss.value)+'</span>';
}
function conLinkForm(){
  if(!pm('ms_c'))return;const cons=conNames().map(n=>({name:n}));if(!cons.length)return note('No contractors yet – add them first',1);const sites=siteNames();
  let cur=cons[0].name;
  const body=c=>{const ls=conSites(c)||[];return sites.map(n=>'<label class="row" style="gap:8px;align-items:center;padding:4px 0"><input type="checkbox" class="cl_s" value="'+E(n)+'" style="flex:none;width:auto"'+(ls.some(x=>lk_(x)===lk_(n))?' checked':'')+'> <span>'+E(n)+(siteAddr(n)?'<br><span class="mu">📍 '+E(siteAddr(n))+'</span>':'')+'</span></label>').join('')};
  const d=ovx('<b>🔗 Contractor ↔ Site links</b><div class="mu">Tick the sites where this contractor has been given work. In labour sheets and advances, choosing the contractor will show only these sites (and choosing a site shows only its contractors).</div><label>Contractor</label><select id="cl_c">'+cons.map(x=>'<option>'+E(x.name)+'</option>').join('')+'</select><div id="cl_l" style="max-height:40vh;overflow:auto;margin-top:6px">'+body(cur)+'</div>','💾 Save links',async d=>{
    const c=d.querySelector('#cl_c').value,sel=[...d.querySelectorAll('.cl_s:checked')].map(x=>x.value);
    S.M.contractor=conts().map(x=>Object.assign({},x));let m=S.M.contractor.find(x=>lk_(x.name)===lk_(c));if(!m){m={name:c};S.M.contractor.push(m)}
    m.sites=sel;
    if(await saveM('contractor')){note(sel.length?c+' linked to '+sel.length+' site(s)':c+' – links cleared (auto from contracts & labour entries)');return true}return false;
  });
  d.querySelector('#cl_c').onchange=e=>{d.querySelector('#cl_l').innerHTML=body(e.target.value)};
}

document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='lb_con')window.__lbc=t.value});
function lbRefreshRates(){if(!S.lab.form)return;const site=lbSite(),con=lbCon();$$('#lrows .lrow').forEach(r=>{const lr=r.querySelector('.lr'),t=r.querySelector('.lt');if(lr&&t&&!lr.dataset.m)lr.value=lrate(t.value,site,con)});try{lbUpd()}catch(_){}}
document.addEventListener('change',e=>{const t=e.target;if(t&&(t.id==='lb_con'||t.id==='lb_site'))setTimeout(lbRefreshRates,150)});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('lr'))t.dataset.m=1});
const lbRow=r=>{r=r||{};const A=isA();return'<div class="it lrow"><div class="row"><select class="lt">'+ltypes().map(t=>'<option'+(t.n===r.t?' selected':'')+'>'+E(t.n)+'</option>').join('')+'</select><input class="ln" type="number" min="0" step="any" inputmode="decimal" placeholder="Nos" value="'+E(r.n==null?'':r.n)+'" style="max-width:90px"><button class="d" data-act="lbrm" style="flex:0">✕</button></div>'+
  ('<div class="g2"><div><label>Rate ₹ / day (edit if different)</label><input class="lr"'+(r.r!=null?' data-m="1"':'')+' type="number" min="0" step="any" inputmode="decimal" value="'+E(r.r==null?lrate(r.t||ltypes()[0].n,lbSite(),lbCon()):r.r)+'"></div><div><label>Amount ₹</label><input class="la" readonly></div></div>')+'</div>'};
const lbOth=(o,k)=>{o=o||{};return'<div class="it lrow"><div class="row"><input class="od" placeholder="Details" value="'+E(o.d||'')+'"><input class="oa" type="number" min="0" step="any" inputmode="decimal" placeholder="₹" value="'+E(o.a==null?'':o.a)+'" style="max-width:110px"><button class="d" data-act="lbrm" style="flex:0">✕</button></div>'+(k==='o'||k==='r'?'<div class="mu" style="margin-top:2px">Added to the contractor\'s balance</div>':'')+'</div>'};
function vLabForm(){
  const v=S.lab.form,A=isA();
  const sec=(k,t,hint,arr)=>'<div class="sec">'+t+'</div><div class="mu">'+hint+'</div><div id="lo_'+k+'">'+(arr&&arr.length?arr:[{}]).map(x=>lbOth(x,k)).join('')+'</div><button class="g" data-act="lbaddo" data-k="'+k+'" style="margin-top:6px;width:100%">＋ Add</button>';
  $('#view').innerHTML='<div class="card" id="lbfm">'+(A?'':'<div class="mu" style="color:var(--or)">Your sheet is sent to the admin for approval.</div>')+
  '<div class="sec">Site &amp; Date</div><div class="g2"><div><label>Date</label><input id="lb_date" type="date" value="'+E(v.date)+'"></div><div><label>Site</label>'+cbx('site','','lb_site',v.site,'Choose or type')+'</div></div>'+
  '<label>Contractor type (optional filter)</label><select id="lb_dsg">'+dsgOpts(window.__lbD||'')+'</select><label>Contractor (team leader for this site today)</label>'+lbConSel('', v.con||shCon(v)||lastCon(v.site)||window.__lbc||'', (()=>{let l=lbConList(v.site);const c=v.con||shCon(v);if(l&&c&&!l.some(x=>lk_(x)===lk_(c)))l=l.concat([c]);return l})()).replace('<select class="">','<select id="lb_con">')+'<div class="mu" id="lb_hint" style="margin-top:4px"></div><div class="mu">One contractor leads the whole team (mason, helpers, etc.) – no need to choose per person.</div>'+
  '<div id="lbnote" class="mu" style="color:var(--or)">'+(v.loaded?'Existing sheet loaded – saving replaces it.':'')+'</div>'+
  '<div class="sec">Labour today (total numbers by type)</div><div class="mu">Enter the number of people for each type (mason, helper…). Half day = 0.5.</div><div id="lrows">'+(v.rows&&v.rows.length?v.rows:[{}]).map(lbRow).join('')+'</div><button class="g" data-act="lbaddrow" style="margin-top:6px;width:100%">＋ Add labour type</button>'+
  sec('o','Other / site expenses','Tea, transport, small items…',v.oth&&v.oth.map(x=>x))+sec('r','Rental materials','Scaffolding, centering sheets, machine rent…',v.rent&&v.rent.map(x=>x))+sec('a','Advance given today','To the contractor above – for what',v.adv&&v.adv.map(x=>x))+
  '<label>Remarks</label><textarea id="lb_rem" rows="2">'+E(v.rem||'')+'</textarea><div class="tot" id="lbtot"></div>'+
  '<div class="row" style="margin-top:12px"><button class="p" data-act="lbsave">'+(A?'💾 Save sheet':'📤 Send for approval')+'</button><button data-act="lbback">Back</button></div></div>';
  lbUpd();lbHint();
}
function lbCollect(){
  const g=id=>(($('#'+id)||{}).value||'').trim();
  const oth=k=>$$('#lo_'+k+' .lrow').map(r=>{const o={d:r.querySelector('.od').value.trim(),a:r.querySelector('.oa').value},pc=r.querySelector('.op');o.p=1;return o}).filter(x=>num(x.a)>0||x.d);
  return{date:g('lb_date'),site:g('lb_site'),con:g('lb_con'),rem:g('lb_rem'),
    rows:$$('#lrows .lrow').map(r=>{const t=r.querySelector('.lt').value,lr=r.querySelector('.lr');return{t,n:r.querySelector('.ln').value,r:lr?lr.value:String(lrate(t,g('lb_site'),g('lb_con')))}}).filter(x=>num(x.n)>0),
    oth:oth('o'),rent:oth('r'),adv:oth('a')};
}
function lbUpd(){
  if(!$('#lbtot'))return;
  $$('#lrows .lrow').forEach(r=>{const a=r.querySelector('.la');if(a)a.value=R(num(r.querySelector('.ln').value)*num(r.querySelector('.lr').value))});
  const c=shc(lbCollect());
  $('#lbtot').innerHTML='<div class="tl big"><span>Total labour</span><b>'+R(c.heads)+'</b></div>'+'<div class="tl"><span>Wages</span><b>₹ '+R(c.wages)+'</b></div><div class="tl"><span>Other + Rental</span><b>₹ '+R(c.oth+c.rent)+'</b></div><div class="tl"><span>Advance given</span><b>₹ '+R(c.adv)+'</b></div>';
}
function lbOpen(d){S.lab.form=d?clone(d):{date:today(),rows:[{}]};if(d)S.lab.form.loaded=true;S.lab.form.origKey=d?d.key:null;vLabour()}
function lbLoadIfExists(){
  const o=lbCollect(),k=o.site&&o.date?lkey(o.date,o.site):'';if(!k)return;
  const ex=S.ls.find(d=>d.key===k&&(isA()||d.byId===S.me.id));
  if(ex){S.lab.form=Object.assign(clone(ex),{loaded:true});vLabForm()}
  else if(S.lab.form.loaded){S.lab.form=Object.assign(o,{loaded:false});vLabForm()}
}
async function lbSave(){
  if(S.saving)return;if(!pm('lab'))return note('No permission',1);
  const o=lbCollect();
  if(!o.date||!o.site)return note('Date and Site are required',1);
  if(!o.rows.length&&!o.oth.length&&!o.rent.length&&!o.adv.length)return note('Enter the labour numbers or an expense',1);
  if(o.rows.some(r=>!num(r.n)))return note('Check the labour numbers',1);
  if(o.rows.length||o.adv.length){if(!conNames().length)return note('No contractors yet. Ask the admin to add them in Masters → Contractors.',1);if(!o.con)return note('Choose the contractor (team leader)',1)}
  [...o.oth,...o.rent,...o.adv].forEach(x=>{x.a=num(x.a)});
  const key=lkey(o.date,o.site);
  S.saving=true;
  try{
    if(isA())await S.db.collection('labour').doc(key).set(Object.assign({},o,{key,byName:S.me.name,byId:S.me.id,apprBy:S.me.name,ts:Date.now()}));
    else await S.db.collection('labreq').doc('l_'+String(S.me.id).slice(-8)+'_'+key).set({status:'pending',key,data:o,byId:S.me.id,byName:S.me.name,ts:Date.now()});
    if(isA()){try{await mastersFrom({site:o.site,items:[]})}catch(e){}}
    S.lab.form=null;note(isA()?'Sheet saved':'Sent to admin for approval');vLabour();
  }catch(e){note('Could not save: '+(e.code||e.message),1)}
  finally{S.saving=false}
}
async function lbApprove(r){
  await S.db.collection('labour').doc(r.key).set(Object.assign({},lbPrice(r.data),{key:r.key,byName:r.byName,byId:r.byId,apprBy:S.me.name,ts:Date.now()}));
  await S.db.collection('labreq').doc(r.id).delete();
}
async function lbAct(a,id){
  try{
    if(a==='lbapp'){await lbApprove(S.lreq.find(r=>r.id===id));note('Approved')}
    else if(a==='lbappall'){const l=S.lreq.filter(r=>r.status==='pending');if(!l.length)return;if(!(await cf('Approve all '+l.length+' sheet(s)?')))return;for(const r of l)await lbApprove(r);note('Approved '+l.length)}
    else if(a==='lbrej'){const v=await dlg('<b>Reject sheet</b><label>Reason</label><input>');if(v===null)return;await S.db.collection('labreq').doc(id).update({status:'rejected',note:v[0]||'',decidedBy:S.me.name});note('Rejected')}
    else if(a==='lbcan'){await S.db.collection('labreq').doc(id).delete();note('Removed')}
    else if(a==='lbdel'){if(!(await cf('Delete this labour sheet?')))return;await S.db.collection('labour').doc(id).delete();note('Deleted')}
  }catch(e){note('Failed: '+(e.code||e.message),1)}
}
/* ---- weekly salary ---- */
function lbWeekData(W,siteF){
  const end=addDays(W,6),m={};
  const get=x=>m[x]=m[x]||{site:x,heads:0,wages:0,oth:0,rent:0,adv:0,prev:0,paid:0,days:{},types:{}};
  S.ls.forEach(d=>{
    if(siteF&&d.site!==siteF)return;
    const c=shc(d),w=weekOf(d.date);
    if(w<W){get(d.site).prev+=c.wages-c.adv}
    else if(w===W){const o=get(d.site);o.heads+=c.heads;o.wages+=c.wages;o.oth+=c.oth;o.rent+=c.rent;o.adv+=c.adv;o.days[d.date]=c;(d.rows||[]).forEach(r=>{const t=o.types[r.t]=o.types[r.t]||{n:0,a:0};t.n+=num(r.n);t.a+=num(r.n)*num(r.r)})}
  });
  S.lp.forEach(p=>{if(p.con)return;if(siteF&&p.site!==siteF)return;if(p.week<W)get(p.site).prev-=num(p.amt);else if(p.week===W)get(p.site).paid+=num(p.amt)});
  Object.values(m).forEach(o=>{o.due=o.prev+o.wages-o.adv-o.paid});
  return Object.values(m).filter(o=>o.heads||o.wages||o.adv||o.paid||Math.abs(o.prev)>.004).sort((a,b)=>a.site.localeCompare(b.site));
}
function lbWeek(){
  const L=S.lab,W=L.week,end=addDays(W,6),sat=addDays(W,5);
  const sites=[...new Set(S.ls.map(d=>d.site))].sort();
  const D=lbWeekData(W,L.site),T=D.reduce((t,o)=>{['heads','wages','oth','rent','adv','prev','paid','due'].forEach(k=>t[k]+=o[k]);return t},{heads:0,wages:0,oth:0,rent:0,adv:0,prev:0,paid:0,due:0});
  const TY={},DY={};D.forEach(o=>{Object.entries(o.types).forEach(([k,v])=>{const t=TY[k]=TY[k]||{n:0,a:0};t.n+=v.n;t.a+=v.a});Object.entries(o.days).forEach(([k,c])=>{const d=DY[k]=DY[k]||{heads:0,wages:0,oth:0,rent:0,adv:0};['heads','wages','oth','rent','adv'].forEach(x=>d[x]+=c[x])})});
  const pays=S.lp.filter(p=>!p.con&&p.week===W&&(!L.site||p.site===L.site));
  return'<div class="card"><div class="row sp"><button data-act="lbwk" data-d="-7" style="flex:0">◀</button><div style="text-align:center;flex:3"><b>'+dmy(W)+' – '+dmy(end)+'</b><div class="mu">Payday: Saturday '+dmy(sat)+'</div></div><button data-act="lbwk" data-d="7" style="flex:0">▶</button></div>'+
  '<label>Site</label><select data-lbf="site"><option value="">All sites</option>'+sites.map(x=>'<option value="'+E(x)+'"'+(L.site===x?' selected':'')+'>'+E(siteLbl(x))+'</option>').join('')+'</select><label>Contractor</label><select data-lbf="wcon"><option value="">All contractors</option>'+lbWkCons(W).map(o=>'<option value="'+E(o.name)+'"'+(lcK(L.wcon)===lcK(o.name)?' selected':'')+'>'+E(o.name)+'</option>').join('')+'</select></div>'+
  (L.wcon?lbCtStmt(L.wcon,W):lbCtSheet(W))+(L.wcon?'':(D.length?'<div class="card"><b>💰 Saturday salary – advance adjusted</b><div class="sc"><table><tr><th>Site</th><th class="r">Labour<br>(man-days)</th><th class="r">Wages</th><th class="r">Advance</th><th class="r">Previous<br>balance</th><th class="r">Paid</th><th class="r">PAY NOW</th><th></th></tr>'+
    D.map(o=>'<tr><td>'+E(sD(o.site))+'</td><td class="r">'+R(o.heads)+'</td><td class="r">'+R(o.wages)+'</td><td class="r">'+R(o.adv)+'</td><td class="r">'+R(o.prev)+'</td><td class="r">'+R(o.paid)+'</td><td class="r"><b>'+R(o.due)+'</b></td><td>'+(o.due>.004?'<button class="g" data-act="lbpay" data-site="'+E(o.site)+'" data-due="'+Math.round(o.due*100)/100+'" style="padding:4px 8px">Pay</button>':'')+'</td></tr>').join('')+
    '<tr><td><b>Total</b></td><td class="r"><b>'+R(T.heads)+'</b></td><td class="r"><b>'+R(T.wages)+'</b></td><td class="r"><b>'+R(T.adv)+'</b></td><td class="r"><b>'+R(T.prev)+'</b></td><td class="r"><b>'+R(T.paid)+'</b></td><td class="r"><b>'+R(T.due)+'</b></td><td></td></tr></table></div>'+
    '<div class="mu">Pay now = previous balance + this week wages − advances − already paid. A negative number means more advance was given than earned (carried to next week).</div><button data-act="lbcsv" style="margin-top:6px">⬇ Excel (CSV)</button></div>'+
    '<div class="card"><b>👷 Labour by type</b><div class="sc"><table><tr><th>Type</th><th class="r">Man-days</th><th class="r">Amount</th></tr>'+Object.entries(TY).map(([k,v])=>'<tr><td>'+E(shortT(k))+'</td><td class="r">'+R(v.n)+'</td><td class="r">'+R(v.a)+'</td></tr>').join('')+'</table></div></div>'+
    '<div class="card"><b>📆 Day by day</b><div class="sc"><table><tr><th>Date</th><th class="r">Labour</th><th class="r">Wages</th><th class="r">Other</th><th class="r">Rental</th><th class="r">Advance</th></tr>'+Object.keys(DY).sort().map(k=>{const c=DY[k];return'<tr><td>'+dmy(k)+'</td><td class="r">'+R(c.heads)+'</td><td class="r">'+R(c.wages)+'</td><td class="r">'+R(c.oth)+'</td><td class="r">'+R(c.rent)+'</td><td class="r">'+R(c.adv)+'</td></tr>'}).join('')+'<tr><td><b>Total</b></td><td class="r"><b>'+R(T.heads)+'</b></td><td class="r"><b>'+R(T.wages)+'</b></td><td class="r"><b>'+R(T.oth)+'</b></td><td class="r"><b>'+R(T.rent)+'</b></td><td class="r"><b>'+R(T.adv)+'</b></td></tr></table></div><div class="tl big"><span>Week site cost (wages + other + rental)</span><b>₹ '+R(T.wages+T.oth+T.rent)+'</b></div></div>':'<div class="card mu">No labour entries for this week.</div>')+
  (pays.length?'<div class="card"><b>🧾 Payments this week</b>'+pays.map(p=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(sD(p.site))+' · ₹ '+R(p.amt)+'<br><span class="mu">'+E(p.date)+' · '+E(p.mode||'')+(p.ref?' · '+E(p.ref):'')+(p.note?' · '+E(p.note):'')+proofLinks(p)+'</span></span><button class="d" data-act="lbpdel" data-id="'+E(p.id)+'" style="flex:0;padding:5px 10px">Delete</button></div>').join('')+'</div>':''));
}
function lbPayForm(o){
  const d=ovx('<b>'+o.title+'</b><div class="mu">'+o.hint+'</div><div class="g2"><div><label>Amount paid ₹</label><input id="lp_a" type="number" step="any" inputmode="decimal" value="'+o.due+'"></div><div><label>Date</label><input id="lp_d" type="date" value="'+today()+'"></div></div><label>Mode</label><select id="lp_m">'+MODES.filter(x=>x!=='Credit').map(m=>'<option>'+m+'</option>').join('')+'</select><label>Reference (UTR / UPI / cheque no.)</label><input id="lp_r">'+(o.con?'<label>Site (optional)</label>'+siteSel('lp_s',''):'')+'<label>Payment proof – screenshot or PDF</label><label class="btn g" style="display:inline-block;padding:8px 12px;border:1px dashed var(--bd,#999);border-radius:10px;cursor:pointer">📎 Attach screenshot / PDF<input type="file" id="lp_f" accept="image/*,application/pdf" hidden></label> <span class="mu" id="lp_fs"></span><label>Note</label><input id="lp_n">','OK',async d=>{
    const g=k=>d.querySelector('#lp_'+k).value.trim(),amt=Math.round(num(g('a'))*100)/100,mode=g('m');
    if(!(amt>0)){note('Enter an amount',1);return false}
    if(d.__busy){note('Please wait – the proof is still uploading',1);return false}
    if(mode!=='Cash'&&!d.__proof){note('Attach the payment screenshot or PDF first',1);return false}
    try{const id='lp'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
      const doc=Object.assign({week:S.lab.week,amt,date:g('d')||today(),mode,ref:g('r'),note:g('n'),by:S.me.name,ts:Date.now()},o.con?{con:o.con,site:(d.querySelector('#lp_s')||{}).value||''}:{site:o.site},d.__proof||{});
      await S.db.collection('lpay').doc(id).set(doc);note('Payment saved');return true}
    catch(e){note('Failed: '+(e.code||e.message),1);return false}
  });
  const fi=d.querySelector('#lp_f'),fs=d.querySelector('#lp_fs');
  fi.onchange=async()=>{const f=fi.files[0];try{fi.value=''}catch(_){}if(!f||d.__busy)return;d.__busy=1;fs.style.color='';fs.textContent='⏳ Uploading…';
    try{d.__proof=await proofUpload(f,{vendor:o.con||o.site,date:d.querySelector('#lp_d').value,mode:d.querySelector('#lp_m').value,ref:d.querySelector('#lp_r').value.trim()});fs.innerHTML='✔ Attached'+(d.__proof.pf&&PPC[d.__proof.pf]?' <img src="'+PPC[d.__proof.pf]+'" alt="" style="max-height:56px;vertical-align:middle;border-radius:6px">':' '+E(d.__proof.pn||''))}
    catch(x){d.__proof=null;fs.style.color='var(--rd)';fs.textContent='✖ '+(x.message||'Upload failed')+' – choose again'}
    finally{d.__busy=0}};
}
async function lbPay(site,due){lbPayForm({title:'Pay labour – '+E(site),hint:'Week '+dmy(S.lab.week)+' · balance ₹ '+R(due),due,site})}

function ctAgg(from,to,site){
  const m={},lk=x=>String(x||'').trim().toLowerCase(),g=n=>{const k=lk(n)||'~';return m[k]=m[k]||{name:n||'(No contractor)',prev:0,days:0,heads:0,wages:0,adv:0,paid:0,add:0}};
  const slot=(d,a,fn)=>{if(!d)return;if(d<from)fn(g(a),0);else if(d<=to)fn(g(a),1)};
  (S.ls||[]).forEach(d=>{if(site&&d.site!==site)return;const dc=shCon(d);(d.rows||[]).forEach(r=>{const w=num(r.n)*num(r.r),ag=agrOf(dc||r.c,d.site);slot(d.date,dc||r.c,(o,c)=>{if(c)o.heads+=num(r.n);if(ag)return;if(c)o.wages+=w;else o.prev+=w})});(d.adv||[]).forEach(x=>{const a=num(x.a);if(agrOf(x.c||dc,d.site))return;slot(d.date,x.c||dc,(o,c)=>{if(c)o.adv+=a;else o.prev-=a})});if(dc&&!agrOf(dc,d.site))[...(d.oth||[]),...(d.rent||[])].forEach(x=>{const a=num(x.a);if(a>0)slot(d.date,dc,(o,c)=>{if(c){o.wages+=a;o.add+=a}else o.prev+=a})})});
  (S.lp||[]).forEach(p=>{if(!p.con)return;if(site&&p.site!==site)return;if(p.site&&agrOf(p.con,p.site))return;const a=num(p.amt);slot(p.date,p.con,(o,c)=>{if(c)o.paid+=a;else o.prev-=a})});
  if(!site)(S.cob||[]).forEach(x=>{const a=num(x.amt);if(a&&x.con)g(x.con).prev+=a});
  return Object.values(m).sort((a,b)=>String(a.name).toLowerCase().localeCompare(String(b.name).toLowerCase()));
}
function lbConPay(){
  const L=S.lab,W=L.week,end=addDays(W,6),sat=addDays(W,5),D=ctAgg(W,end,'').filter(o=>o.heads||o.wages||o.adv||o.paid||Math.abs(o.prev)>.004);
  const due=o=>o.prev+o.wages-o.adv-o.paid,T=D.reduce((t,o)=>{['prev','heads','wages','adv','paid'].forEach(k=>t[k]+=o[k]);t.due+=due(o);return t},{prev:0,heads:0,wages:0,adv:0,paid:0,due:0});
  const pays=(S.lp||[]).filter(p=>p.con&&p.week===W);
  return'<div class="card"><div class="row sp"><button data-act="lbwk" data-d="-7" style="flex:0">◀</button><div style="text-align:center;flex:3"><b>'+dmy(W)+' – '+dmy(end)+'</b><div class="mu">Payday: Saturday '+dmy(sat)+'</div></div><button data-act="lbwk" data-d="7" style="flex:0">▶</button></div><div class="mu" style="margin-top:6px">Contractor-wise: number of labour × rate, less the advance already given, less payments already made.</div></div>'+cobCard()+
  (D.length?'<div class="card"><b>💵 Contractor pay sheet</b><div class="sc"><table><tr><th>Contractor</th><th class="r">Previous<br>balance</th><th class="r">Man-days</th><th class="r">Wages</th><th class="r">Advance</th><th class="r">Paid</th><th class="r">PAY NOW</th><th></th></tr>'+D.map(o=>'<tr><td>'+E(o.name)+(conDes(o.name)?'<br><span class="mu">'+E(conDes(o.name))+'</span>':'')+'</td><td class="r">'+R(o.prev)+'</td><td class="r">'+R(o.heads)+'</td><td class="r">'+R(o.wages)+'</td><td class="r">'+R(o.adv)+'</td><td class="r">'+R(o.paid)+'</td><td class="r"><b>'+R(due(o))+'</b></td><td>'+(due(o)>.004?'<button class="g" data-act="lbcpay" data-con="'+E(o.name)+'" data-due="'+Math.round(due(o)*100)/100+'" style="padding:4px 8px">Pay</button>':'')+'</td></tr>').join('')+'<tr><td><b>Total</b></td><td class="r"><b>'+R(T.prev)+'</b></td><td class="r"><b>'+R(T.heads)+'</b></td><td class="r"><b>'+R(T.wages)+'</b></td><td class="r"><b>'+R(T.adv)+'</b></td><td class="r"><b>'+R(T.paid)+'</b></td><td class="r"><b>'+R(T.due)+'</b></td><td></td></tr></table></div><div class="mu">Pay now = previous balance + this week wages − advance − paid. A minus figure means more advance than earned; it carries to next week. Stage-wise contractors are paid from Labour → Contractors.</div></div>':'<div class="card mu">No contractor entries for this week.</div>')+
  (pays.length?'<div class="card"><b>🧾 Payments this week</b>'+pays.map(p=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+E(p.con)+' · ₹ '+R(p.amt)+'<br><span class="mu">'+E(p.date)+' · '+E(p.mode||'')+(p.ref?' · '+E(p.ref):'')+(p.site?' · '+E(sD(p.site)):'')+(p.note?' · '+E(p.note):'')+proofLinks(p)+'</span></span><button class="d" data-act="lbpdel" data-id="'+E(p.id)+'" style="flex:0;padding:5px 10px">Delete</button></div>').join('')+'</div>':'');
}
async function lbCPay(con,due){lbPayForm({title:'Pay contractor – '+E(con),hint:'Week '+dmy(S.lab.week)+' · balance ₹ '+R(due),due,con})}
function lbSum(){
  const L=S.lab,m={};
  const inR=d=>(!L.from||d>=L.from)&&(!L.to||d<=L.to);
  const get=x=>m[x]=m[x]||{site:x,heads:0,wages:0,oth:0,rent:0,adv:0,paid:0,days:0};
  S.ls.filter(d=>inR(d.date)).forEach(d=>{const c=shc(d),o=get(d.site);o.heads+=c.heads;o.wages+=c.wages;o.oth+=c.oth;o.rent+=c.rent;o.adv+=c.adv;o.days++});
  S.lp.filter(p=>!p.con&&inR(p.date)).forEach(p=>{get(p.site).paid+=num(p.amt)});
  const D=Object.values(m).sort((a,b)=>a.site.localeCompare(b.site)),T=D.reduce((t,o)=>{['heads','wages','oth','rent','adv','paid','days'].forEach(k=>t[k]+=o[k]);return t},{heads:0,wages:0,oth:0,rent:0,adv:0,paid:0,days:0});
  return'<div class="card"><b>📊 Site-wise labour cost</b><div class="g2"><div><label>From</label><input type="date" data-lbf="from" value="'+E(L.from)+'"></div><div><label>To</label><input type="date" data-lbf="to" value="'+E(L.to)+'"></div></div></div>'+
  '<div class="card"><div class="sc"><table><tr><th>Site</th><th class="r">Days</th><th class="r">Man-days</th><th class="r">Wages</th><th class="r">Other</th><th class="r">Rental</th><th class="r">Total cost</th><th class="r">Advance</th><th class="r">Paid</th><th class="r">Wages unpaid</th></tr>'+
  D.map(o=>'<tr><td>'+E(sD(o.site))+'</td><td class="r">'+o.days+'</td><td class="r">'+R(o.heads)+'</td><td class="r">'+R(o.wages)+'</td><td class="r">'+R(o.oth)+'</td><td class="r">'+R(o.rent)+'</td><td class="r"><b>'+R(o.wages+o.oth+o.rent)+'</b></td><td class="r">'+R(o.adv)+'</td><td class="r">'+R(o.paid)+'</td><td class="r">'+R(o.wages-o.adv-o.paid)+'</td></tr>').join('')+
  '<tr><td><b>Total</b></td><td class="r">'+T.days+'</td><td class="r"><b>'+R(T.heads)+'</b></td><td class="r"><b>'+R(T.wages)+'</b></td><td class="r"><b>'+R(T.oth)+'</b></td><td class="r"><b>'+R(T.rent)+'</b></td><td class="r"><b>'+R(T.wages+T.oth+T.rent)+'</b></td><td class="r"><b>'+R(T.adv)+'</b></td><td class="r"><b>'+R(T.paid)+'</b></td><td class="r"><b>'+R(T.wages-T.adv-T.paid)+'</b></td></tr></table></div><button data-act="lbcsv2" style="margin-top:6px">⬇ Excel (CSV)</button></div>';
}
function lbRates(){
  const rt=S.lab.rt||(S.lab.rt=clone(ltypes()));if(!S.lab.sr)S.lab.sr=clone(S.lsr||{});
  const st=S.lab.rsite||'',rc=S.lab.rcon||'',sn=siteNames(),cn=conNames(),k=lbRK(st,rc),ov=S.lab.sr[k]||[];
  const sel=(attr,v,list,lbl,fn)=>'<select '+attr+'="1"><option value="">'+lbl+'</option>'+list.map(x=>'<option value="'+E(x)+'"'+(lcK(v)===lcK(x)?' selected':'')+'>'+E(fn?fn(x):x)+'</option>').join('')+'</select>';
  const set=[];sn.forEach(x=>{if((S.lab.sr[lbRK(x,'')]||[]).length)set.push('🏗 '+x)});cn.forEach(c=>{if((S.lab.sr[lbRK('',c)]||[]).length)set.push('👷 '+c);sn.forEach(x=>{if((S.lab.sr[lbRK(x,c)]||[]).length)set.push('👷 '+c+' @ '+x)})});
  const head='<div class="card"><b>⚙️ Daily wage rates</b><div class="mu">Set rates for a <b>site</b>, for a <b>contractor</b>, or for one <b>contractor at one site</b>. The labour sheet picks automatically, most specific first: contractor @ site → contractor → site → default. Blank = use the next one. Supervisors can still change a rate for a worker.</div><label>Site</label>'+sel('data-lrsite',st,sn,'— All sites —',siteLbl)+'<label>Contractor</label>'+sel('data-lrcon',rc,cn,'— All contractors —')+(set.length?'<div class="mu" style="margin-top:8px">Custom rates set for: '+set.map(E).join(' · ')+'</div>':'<div class="mu" style="margin-top:8px">No site / contractor rates yet – everything uses the default.</div>')+'</div>';
  if(st||rc){
    const fb=n=>{const L=clone(S.lab.sr),ks=[];if(st&&rc){ks.push(lbRK('',rc),lbRK(st,''))}for(const q of ks){const o=(L[q]||[]).find(x=>x.n===n);if(o&&num(o.r)>0)return num(o.r)}const t=rt.find(x=>x.n===n);return t?num(t.r):0};
    return head+'<div class="card"><b>'+(rc&&st?E(rc)+' @ '+E(st):rc?'👷 '+E(rc):'🏗 '+E(st))+' – rates</b><div class="mu">Leave blank to use '+(rc&&st?'the contractor / site / default':'the default')+' rate shown in grey.</div>'+
    rt.map((t,i)=>{const o=ov.find(x=>x.n===t.n);return'<div class="row" style="margin-top:6px;align-items:center"><span style="flex:2">'+E(shortT(t.n))+'</span><input data-rsr="'+i+'" type="number" min="0" step="any" inputmode="decimal" placeholder="'+E(fb(t.n))+'" value="'+E(o&&num(o.r)>0?o.r:'')+'" style="max-width:110px"></div>'}).join('')+
    '<div class="row" style="margin-top:10px"><button class="p" data-act="lbrsave">💾 Save rates</button></div></div>'}
  return head+'<div class="card"><b>Default rate per labour type</b><div class="mu">Used when no site / contractor rate is set. Changing a rate affects new sheets only.</div>'+
  rt.map((t,i)=>'<div class="row" style="margin-top:6px"><input data-rn="'+i+'" value="'+E(t.n)+'"><input data-rr="'+i+'" type="number" min="0" step="any" inputmode="decimal" value="'+E(t.r)+'" style="max-width:110px"><button class="d" data-act="lbrdel" data-i="'+i+'" style="flex:0">✕</button></div>').join('')+
  '<div class="row" style="margin-top:10px"><button class="g" data-act="lbradd">＋ Add type</button><button class="p" data-act="lbrsave">💾 Save rates</button></div></div>';
}
async function lbCsv(kind){
  if(!S.dl)return note('Download not available here',1);
  let head,rows,name;
  if(kind==='wcon'){const W=S.lab.week;head=['Week','Contractor','Sites','Man-days','Wages (all sites)','Advance','Previous balance','Paid','Pay now'];rows=lbWkCons(W).map(o=>{const x=lbCtWeek(o.name,W);return[W,o.name,x.sites.map(q=>q.site).join(' / '),o.heads,o.wages,o.adv,o.prev,o.paid,x.due]});name='labour_contractors_week_'+W}
  else if(kind==='week'){const D=lbWeekData(S.lab.week,S.lab.site);head=['Week','Site','Man-days','Wages','Advance','Previous balance','Paid','Pay now'];rows=D.map(o=>[S.lab.week,o.site,o.heads,o.wages,o.adv,o.prev,o.paid,o.due]);name='labour_week_'+S.lab.week}
  else{const L=S.lab;head=['Date','Site','Labour','Wages','Other','Rental','Advance','Entered by'];rows=S.ls.filter(d=>(!L.from||d.date>=L.from)&&(!L.to||d.date<=L.to)).sort((a,b)=>a.date.localeCompare(b.date)).map(d=>{const c=shc(d);return[d.date,d.site,c.heads,c.wages,c.oth,c.rent,c.adv,d.byName]});name='labour_sheets_'+today()}
  const data='﻿'+[head].concat(rows).map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n');
  try{await S.dl.save({filename:name+'.csv',data})}catch(e){if(e.code!=='declined')note('Download failed: '+(e.code||e.message),1)}
}

