/* ===== Site Material Plan (package vs client selection → approvals → live on site) ===== */
const MPV={L:null,site:'',err:'',cat:''};
async function mpLoad(force){
  if(MPV.L&&!force)return;
  if(!PLV.L){try{const g=await S.db.collection('plist').get();PLV.L=(g.docs||[]).map(d=>d.data()).filter(x=>x&&x.id)}catch(e){PLV.L=PLV.L||[]}}
  try{const g=await S.db.collection('msp').get();MPV.L=(g.docs||[]).map(d=>d.data()).filter(x=>x&&x.id);MPV.err=''}
  catch(e){MPV.err=e.code||e.message||'error';if(!MPV.L)MPV.L=[]}
  if(S.tab==='mplan'&&!document.querySelector('.ov'))vMp();
}
const mpSite=()=>MPV.site||(siteNames()[0]||'');
const mpDoc=()=>(MPV.L||[]).find(d=>d.site===mpSite());
const mpN=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
const mpQ=r=>({pq:mpN(r.pq),cq:(r.cq===''||r.cq==null)?mpN(r.pq):mpN(r.cq),pp:mpN(r.pp),cp:(r.cp===''||r.cp==null)?mpN(r.pp):mpN(r.cp)});
function mpCalc(r){const q=mpQ(r),base=Math.min(q.cq,q.pq);return{pv:q.pq*q.pp,cv:q.cq*q.cp,up:base*(q.cp-q.pp),ex:Math.max(0,q.cq-q.pq)*q.cp,rd:-Math.max(0,q.pq-q.cq)*q.pp,d:q.cq*q.cp-q.pq*q.pp,q}}
function mpSum(rows){return rows.reduce((s,r)=>{const c=mpCalc(r);s.pv+=c.pv;s.cv+=c.cv;s.up+=c.up;s.ex+=c.ex;s.rd+=c.rd;s.d+=c.d;return s},{pv:0,cv:0,up:0,ex:0,rd:0,d:0})}
const mpM=v=>(v<0?'−':'')+'₹ '+plFm(Math.abs(Math.round(v*100)/100));
const mpDS=v=>Math.abs(v)<.005?'<span class="mu">no change</span>':'<b style="color:'+(v>0?'var(--rd,#c0392b)':'var(--gr,#12803e)')+'">'+(v>0?'+':'−')+' ₹ '+plFm(Math.abs(v))+'</b>';
const mpCa=(d,c)=>(d.ca&&d.ca[c])||{};
const mpLive=(d,c)=>!!mpCa(d,c).l;
function mpTouch(d,c){const o=mpCa(d,c);if(!o.l&&(o.c||o.o))d.ca=Object.assign({},d.ca,{[c]:{}})}
async function mpSave(d){d.ts=Date.now();d.by=S.me.name;await S.db.collection('msp').doc(d.id).set(d);const i=(MPV.L||[]).findIndex(z=>z.id===d.id);if(i<0)MPV.L.push(d);else MPV.L[i]=d}
async function mpEnsure(){let d=mpDoc();if(d)return d;const inf=(S.sinfo&&S.sinfo[skey(mpSite())])||{};d={id:'mp'+Date.now().toString(36),site:mpSite(),pkg:PKGS[inf.pkg]?inf.pkg:'Standard',rows:[],ca:{},ts:Date.now(),by:S.me.name};await mpSave(d);return d}
function mpCard(d,r,adm,live){
  const c=mpCalc(r),q=c.q,lk=live||!adm;
  const pk='<div class="mu">Package: '+E(r.pb||'—')+' · '+(q.pp?'₹ '+plFm(q.pp)+' / '+E(r.unit):'no rate')+'</div>';
  const cl=(r.cb||(r.cp!==''&&r.cp!=null&&mpN(r.cp)!==q.pp))?'<div class="mu" style="color:var(--navy,#16315e)">Client: '+E(r.cb||'(same brand)')+' · ₹ '+plFm(q.cp)+' / '+E(r.unit)+'</div>':'';
  const pu=mpN(r.pu),bal=q.cq-pu;
  const pur=live?'<div class="row sp" style="margin-top:6px"><span class="mu">Purchased '+pu+' / '+q.cq+' · '+(pu>q.cq?'<b style="color:var(--rd,#c0392b)">over by '+(pu-q.cq)+' – claim from client</b>':'balance '+bal)+'</span>'+(adm?'<button data-mp="buy" data-id="'+E(r.id)+'" style="flex:0;white-space:nowrap;min-height:30px;padding:2px 10px">🛒 Purchase</button>':'')+'</div>':'';
  if(!adm)return '<div class="card" style="margin:6px 0;padding:10px"><b>'+E(r.item)+'</b><div class="mu">'+E(r.cb||r.pb||'—')+'</div><div class="mu">Qty '+q.cq+' '+E(r.unit)+'</div>'+pur+'</div>';
  return '<div class="card" style="margin:6px 0;padding:10px"><div class="row sp" style="align-items:flex-start"><div style="min-width:0;cursor:pointer" data-mp="edit" data-id="'+E(r.id)+'"><b>'+E(r.item)+'</b>'+pk+cl+(r.note?'<div class="mu">'+E(r.note)+'</div>':'')+'</div><div style="text-align:right;flex:0 0 auto">'+mpDS(c.d)+'<div class="mu">'+mpM(c.cv)+'</div></div></div>'+
   '<div class="row" style="margin-top:6px;gap:8px"><label style="flex:1;margin:0">Package qty<input class="mp_q" data-f="pq" data-id="'+E(r.id)+'" inputmode="decimal" value="'+E(r.pq==null?'':r.pq)+'"'+(lk?' disabled':'')+'></label><label style="flex:1;margin:0">Client qty<input class="mp_q" data-f="cq" data-id="'+E(r.id)+'" inputmode="decimal" placeholder="same" value="'+E(r.cq==null?'':r.cq)+'"'+(lk?' disabled':'')+'></label></div>'+
   (q.cq>q.pq&&q.pq>=0&&q.cq?'<div class="mu" style="margin-top:4px">Excess '+(q.cq-q.pq)+' '+E(r.unit)+' → '+mpM(c.ex)+'</div>':'')+pur+'</div>';
}
function vMp(){
  astVis();const adm=isA();
  if(!MPV.L){$('#view').innerHTML='<div class="card mu">⏳ Loading material plan…</div>';mpLoad();return}
  const sites=siteNames(),site=mpSite(),d=mpDoc(),rows=(d&&d.rows)||[];
  let h='<div class="card"><div class="row sp"><b>📋 Site Material Plan</b><button data-mp="ref" style="flex:0;white-space:nowrap">🔄</button></div>'+
   '<div class="mu" style="margin-top:4px">Package rates vs client selection → variation. Category வாரியா Client OK + Office OK ஆனதும் 🚀 Upload to site – அப்புறம் site-ல material list-ஆ தெரியும்.</div>'+
   '<label>Site</label><select id="mp_site">'+sites.map(n=>'<option value="'+E(n)+'"'+(n===site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select>';
  if(!adm){
    const lc=[...new Set(rows.map(r=>r.cat))].filter(c=>mpLive(d,c));
    h+='</div>'+(lc.length?lc.map(c=>'<div style="margin:14px 2px 2px;font-weight:700">'+E(c)+'</div>'+rows.filter(r=>r.cat===c).map(r=>mpCard(d,r,false,true)).join('')).join(''):'<div class="card mu">இந்த site-க்கு approved material list இன்னும் upload ஆகல.</div>');
    $('#view').innerHTML=h;return}
  const pkg=(d&&d.pkg)||'Standard';
  h+='<label>Package</label><select id="mp_pkg">'+PKN.map(n=>'<option'+(n===pkg?' selected':'')+'>'+n+'</option>').join('')+'</select>'+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="p" data-mp="pick" style="flex:0;white-space:nowrap">➕ Add items from price list</button><button data-mp="pdf" style="flex:0;white-space:nowrap">📄 Variation PDF / Share</button></div>';
  if(rows.length){const s=mpSum(rows);
    h+='<div class="tot" style="margin-top:10px"><div class="tl"><span>Package value</span><b>'+mpM(s.pv)+'</b></div><div class="tl"><span>Client selection value</span><b>'+mpM(s.cv)+'</b></div><div class="tl"><span>↳ Brand / quality upgrade</span><b>'+mpM(s.up)+'</b></div><div class="tl"><span>↳ Excess quantity</span><b>'+mpM(s.ex)+'</b></div><div class="tl"><span>↳ Reduced quantity (credit)</span><b>'+mpM(s.rd)+'</b></div><div class="tl big"><span>Net variation</span><b>'+mpDS(s.d)+'</b></div></div>'}
  h+=(MPV.err?'<div class="mu" style="color:var(--rd)">⚠ '+E(MPV.err)+'</div>':'')+'</div>';
  if(!rows.length)h+='<div class="card mu">Items இல்ல. ➕ Add items from price list அழுத்தி இந்த site-க்கு வேண்டிய materials தேர்ந்தெடுங்க.</div>';
  const cats=[...new Set(rows.map(r=>r.cat))].sort((a,b)=>{const i=plCats().indexOf(a),j=plCats().indexOf(b);return(i<0?99:i)-(j<0?99:j)});
  cats.forEach(c=>{const rs=rows.filter(r=>r.cat===c),s=mpSum(rs),a=mpCa(d,c),live=!!a.l;
    h+='<div class="card" style="margin-top:12px"><div class="row sp"><b>'+E(c)+'</b><span>'+mpDS(s.d)+'</span></div><div class="mu">'+E(plGrpOf(c))+' · '+rs.length+' items · Package '+mpM(s.pv)+' → Client '+mpM(s.cv)+'</div>'+
     '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'+
     (live?'<span class="b po-approved" style="flex:0;white-space:nowrap">🚀 Live on site</span><button data-mp="unl" data-k="'+E(c)+'" style="flex:0;white-space:nowrap;min-height:32px">🔓 Unlock to revise</button>':
      '<button data-mp="cok" data-k="'+E(c)+'" class="'+(a.c?'p':'')+'" style="flex:0;white-space:nowrap;min-height:32px">'+(a.c?'✔':'☐')+' Client OK</button><button data-mp="ook" data-k="'+E(c)+'" class="'+(a.o?'p':'')+'" style="flex:0;white-space:nowrap;min-height:32px">'+(a.o?'✔':'☐')+' Office OK</button><button data-mp="up" data-k="'+E(c)+'" class="'+(a.c&&a.o?'p':'')+'" style="flex:0;white-space:nowrap;min-height:32px">🚀 Upload to site</button>')+'</div></div>'+rs.map(r=>mpCard(d,r,true,live)).join('')});
  $('#view').innerHTML=h;
}
async function mpPick(){
  const d=await mpEnsure(),pk=d.pkg||'Standard',x=Math.max(0,PKN.indexOf(pk)),have=new Set(d.rows.map(r=>r.pid)),sel=new Set();
  const cats=plCats().filter(c=>(PLV.L||[]).some(r=>r.cat===c));
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML='<div class="card"><b>➕ Add items – '+E(pk)+' package</b><label>Category</label><select id="mpk_c">'+cats.map(c=>'<option>'+E(c)+'</option>').join('')+'</select><input id="mpk_q" placeholder="🔍 search" style="margin-top:6px"><div id="mpk_l" style="max-height:46vh;overflow:auto;margin-top:8px"></div><div class="row" style="margin-top:10px"><button class="p" id="mpk_ok">Add selected</button><button id="mpk_no">Cancel</button></div></div>';
  document.body.appendChild(ov);
  const draw=()=>{const c=ov.querySelector('#mpk_c').value,q=low(ov.querySelector('#mpk_q').value);ov.querySelector('#mpk_l').innerHTML=(PLV.L||[]).filter(r=>r.cat===c&&(!q||low(r.item).includes(q))).sort((a,b)=>(a.o||0)-(b.o||0)).map(r=>{const p=(r.pr||[])[x];return '<label style="display:flex;gap:8px;align-items:flex-start;margin:6px 0"><input type="checkbox" data-id="'+E(r.id)+'" '+(have.has(r.id)?'disabled checked':(sel.has(r.id)?'checked':''))+' style="width:auto;margin-top:3px"><span><b>'+E(r.item)+'</b><br><span class="mu">'+[(r.br||[])[x],(r.sz||[])[x]].filter(Boolean).map(E).join(' · ')+' · '+plPr(p,r.unit)+'</span></span></label>'}).join('')||'<div class="mu">No items</div>'};
  draw();
  ov.querySelector('#mpk_c').onchange=draw;ov.querySelector('#mpk_q').oninput=draw;
  ov.querySelector('#mpk_l').onchange=e=>{const t=e.target;if(t&&t.dataset&&t.dataset.id){t.checked?sel.add(t.dataset.id):sel.delete(t.dataset.id)}};
  ov.querySelector('#mpk_no').onclick=()=>ov.remove();
  ov.querySelector('#mpk_ok').onclick=async()=>{
    const add=[...sel].map(id=>(PLV.L||[]).find(r=>r.id===id)).filter(Boolean);ov.remove();if(!add.length)return;
    add.forEach(r=>d.rows.push({id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),pid:r.id,cat:r.cat,item:r.item,unit:r.unit,pb:[(r.br||[])[x],(r.sp||[])[x],(r.sz||[])[x]].filter(Boolean).join(' · '),pp:(r.pr||[])[x]===''?'':(r.pr||[])[x],pq:'',cq:'',cb:'',cp:'',note:'',pu:0,ph:[]}));
    add.forEach(r=>mpTouch(d,r.cat));await mpSave(d);note(add.length+' items added');vMp()};
}
async function mpEdit(r){
  const d=mpDoc();if(!d||mpLive(d,r.cat))return note('Live ஆன category – முதல்ல 🔓 Unlock பண்ணுங்க',1);
  const pl=(PLV.L||[]).find(z=>z.id===r.pid),alts=(pl&&pl.alt)||[];
  const v=await dlg('<b>'+E(r.item)+'</b><div class="mu">Package: '+E(r.pb||'—')+' · '+plPr(r.pp,r.unit)+'</div><label>Package qty</label><input inputmode="decimal" value="'+E(r.pq)+'"><label>Client qty (blank = same as package)</label><input inputmode="decimal" value="'+E(r.cq)+'">'+
   (alts.length?'<label>Pick client option</label><select><option value="">— custom / none —</option>'+alts.map((a,i)=>'<option value="'+i+'">'+E(a.b)+(num(a.p)?' – ₹'+plFm(a.p):'')+'</option>').join('')+'</select>':'<input type="hidden" value="">')+
   '<label>Client brand / material (if different)</label><input value="'+E(r.cb)+'"><label>Client rate ₹ (blank = package rate)</label><input inputmode="decimal" value="'+E(r.cp)+'"><label>Note</label><input value="'+E(r.note||'')+'"><label>Action</label><select><option value="k">Keep</option><option value="d">🗑 Remove from plan</option></select>');
  if(!v)return;
  if(v[6]==='d'){d.rows=d.rows.filter(z=>z.id!==r.id);await mpSave(d);return vMp()}
  r.pq=v[0]===''?'':mpN(v[0]);r.cq=v[1]===''?'':mpN(v[1]);r.cb=v[3];r.cp=v[4]===''?'':mpN(v[4]);r.note=v[5];
  if(v[2]!==''&&alts[+v[2]]){const a=alts[+v[2]];r.cb=a.b;if(num(a.p))r.cp=mpN(a.p)}
  mpTouch(d,r.cat);await mpSave(d);note('Saved');vMp();
}
function mpText(d,L){
  const s=mpSum(L);let t='*MATERIAL SELECTION & VARIATION – '+d.site+'*\nPackage: '+d.pkg+'\n',lc='';
  L.forEach(r=>{if(r.cat!==lc){lc=r.cat;t+='\n*'+lc+'*\n'}const c=mpCalc(r);t+='• '+r.item+' – pkg '+c.q.pq+(r.pb?' ('+r.pb+')':'')+(r.cb||c.q.cq!==c.q.pq||c.q.cp!==c.q.pp?' | client '+c.q.cq+(r.cb?' ('+r.cb+')':'')+' @₹'+plFm(c.q.cp):'')+' : '+(c.d>0?'+':c.d<0?'−':'')+'₹ '+plFm(Math.abs(c.d))+'\n'});
  return t+'\nPackage value: '+mpM(s.pv)+'\nClient selection: '+mpM(s.cv)+'\n*Net variation: '+(s.d>=0?'+':'')+mpM(s.d)+'*';
}
async function mpPdf(){
  const d=mpDoc();if(!d||!d.rows.length)return note('Items இல்ல',1);
  const L=d.rows.slice().sort((a,b)=>{const i=plCats().indexOf(a.cat),j=plCats().indexOf(b.cat);return(i<0?99:i)-(j<0?99:j)});
  note('PDF தயாராகுது…');
  const P=Pdf(false),W=P.W,H=P.H,LIM=H-125,cw=W-120,f=[.24,.24,.24,.14,.14],cx=[60,60+cw*.24,60+cw*.48],rx=[0,0,0,60+cw*.84,W-60],w=i=>cw*f[i]-14;
  P.T('MATERIAL SELECTION & VARIATION',60,P.y+36,36,1);P.y+=56;
  P.T(d.site+'  ·  '+d.pkg+' package',60,P.y+26,28,0);P.y+=36;P.T('Date '+dFmt(today())+'  ·  '+L.length+' item(s)',60,P.y+22,22,0);P.y+=34;P.L();P.y+=18;
  const head=()=>{['ITEM','PACKAGE (OUR SCOPE)','CLIENT SELECTION'].forEach((s,i)=>P.T(s,cx[i],P.y+20,18,1));P.T('PACKAGE ₹',rx[3],P.y+20,18,1,'right');P.T('DIFFERENCE',rx[4],P.y+20,18,1,'right');P.y+=30;P.x.fillStyle='#c8d0dc';P.x.fillRect(60,P.y,cw,1.5);P.y+=6};
  let lc='';const cs=()=>{};
  for(const r of L){
    const c=mpCalc(r),q=c.q,it=dcWrapL(P.x,r.item,22,w(0),1,3),pk=dcWrapL(P.x,(r.pb||'—')+' · Qty '+q.pq+' '+r.unit+' @ ₹'+plFm(q.pp),20,w(1),0,4),cl=dcWrapL(P.x,(r.cb||'Same brand')+' · Qty '+q.cq+' '+r.unit+' @ ₹'+plFm(q.cp),20,w(2),0,4);
    const rh=Math.max(it.length*30,pk.length*27,cl.length*27,30)+14;
    if(P.y+rh+(r.cat!==lc?50:0)>LIM){P.np();lc=''}
    if(r.cat!==lc){const rs=L.filter(z=>z.cat===r.cat),s=mpSum(rs);lc=r.cat;P.y+=10;P.T(lc.toUpperCase()+'  (net '+(s.d>=0?'+':'−')+' ₹ '+plFm(Math.abs(s.d))+')',60,P.y+24,23,1);P.y+=34;head()}
    it.forEach((s,i)=>P.T(s,cx[0],P.y+22+i*30,22,1));pk.forEach((s,i)=>P.T(s,cx[1],P.y+22+i*27,20,0));cl.forEach((s,i)=>P.T(s,cx[2],P.y+22+i*27,20,0));
    P.T('₹ '+plFm(c.pv),rx[3],P.y+22,21,0,'right');P.T((c.d>0?'+':c.d<0?'−':'')+' ₹ '+plFm(Math.abs(c.d)),rx[4],P.y+22,21,1,'right');
    P.y+=rh;P.x.fillStyle='#e3e8ef';P.x.fillRect(60,P.y-6,cw,1.2);
  }
  const s=mpSum(L);if(P.y+190>LIM)P.np();P.y+=14;
  [['Package value',s.pv],['Client selection value',s.cv],['Brand / quality upgrade',s.up],['Excess quantity',s.ex],['Reduced quantity (credit)',s.rd]].forEach(a=>{P.T(a[0],60,P.y+24,22,0);P.T(mpM(a[1]),W-60,P.y+24,22,0,'right');P.y+=34});
  P.T('NET VARIATION',60,P.y+32,28,1);P.T((s.d>=0?'+ ':'')+mpM(s.d),W-60,P.y+32,28,1,'right');P.y+=56;
  P.T('Positive = additional amount payable by client; negative = credit. Subject to final approval.',60,P.y+20,17,0,'left',cw);
  await pdfShow(P,'Material-Variation-'+d.site.replace(/[^A-Za-z0-9]+/g,'_')+'.pdf','Variation statement',d.site+' – '+d.pkg,mpText(d,L));
}
document.addEventListener('click',async e=>{
  if(S.tab!=='mplan')return;const b=e.target.closest('[data-mp]');if(!b)return;e.preventDefault();e.stopPropagation();
  const a=b.dataset.mp,d=mpDoc(),r=d&&b.dataset.id&&d.rows.find(z=>z.id===b.dataset.id),k=b.dataset.k;
  try{
    if(a==='ref'){MPV.L=null;vMp();return}
    if(!isA())return;
    if(a==='pick')mpPick();
    else if(a==='pdf')mpPdf();
    else if(a==='edit'&&r)mpEdit(r);
    else if(d&&(a==='cok'||a==='ook')){const o=Object.assign({},mpCa(d,k));if(a==='cok')o.c=!o.c;else o.o=!o.o;d.ca=Object.assign({},d.ca,{[k]:o});await mpSave(d);vMp()}
    else if(d&&a==='up'){const o=mpCa(d,k);if(!(o.c&&o.o))return note('Client OK + Office OK இரண்டும் வேணும்',1);if(!(await cf('"'+k+'" approved materials-ஐ '+d.site+' site-க்கு upload பண்ணவா? Site staff-க்கு brand + qty தெரியும் (rates தெரியாது).')))return;d.ca=Object.assign({},d.ca,{[k]:Object.assign({},o,{l:true,lts:Date.now(),lby:S.me.name})});await mpSave(d);vMp();note('Uploaded to site 🚀')}
    else if(d&&a==='unl'){if(!(await cf('"'+k+'" unlock பண்ணி revise பண்ணவா? Client & Office approvals reset ஆகும்; site-ல இருந்து நீங்கும்.')))return;d.ca=Object.assign({},d.ca,{[k]:{}});await mpSave(d);vMp()}
    else if(d&&a==='buy'&&r){const v=await dlg('<b>🛒 Purchase – '+E(r.item)+'</b><div class="mu">Approved qty '+mpQ(r).cq+' · purchased so far '+mpN(r.pu)+'</div><label>Qty purchased now</label><input inputmode="decimal"><label>Bill / PO no. (optional)</label><input>');if(!v||!mpN(v[0]))return;r.pu=mpN(r.pu)+mpN(v[0]);r.ph=(r.ph||[]).concat([{q:mpN(v[0]),ref:v[1],d:today(),by:S.me.name}]);await mpSave(d);vMp();note('Purchase recorded')}
  }catch(err){note('Material plan: '+(err.code||err.message||'error'),1)}
},true);
document.addEventListener('change',async e=>{
  const t=e.target;if(!t||S.tab!=='mplan')return;
  try{
    if(t.id==='mp_site'){MPV.site=t.value;vMp()}
    else if(t.id==='mp_pkg'&&isA()){const d=await mpEnsure();if(d.pkg===t.value)return;if(d.rows.length&&!(await cf('Package மாத்தினா existing items-ஓட package rates மாறாது (snapshot). Package label மட்டும் மாறும். தொடரவா?'))){vMp();return}d.pkg=t.value;await mpSave(d);vMp()}
    else if(t.classList&&t.classList.contains('mp_q')&&isA()){const d=mpDoc(),r=d&&d.rows.find(z=>z.id===t.dataset.id);if(!r||mpLive(d,r.cat))return;r[t.dataset.f]=t.value.trim()===''?'':mpN(t.value);mpTouch(d,r.cat);await mpSave(d);vMp()}
  }catch(err){note('Material plan: '+(err.code||err.message||'error'),1)}
});

