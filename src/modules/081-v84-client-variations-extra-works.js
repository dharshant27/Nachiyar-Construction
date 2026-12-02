/* ===== v84: client variations / extra works ===== */
S.cvr=[];
const VRV={site:'',st:'act'};
const VRK={extra:'➕ Extra work',upgrade:'🔄 Brand / rate change',omit:'➖ Omission (credit)',change:'📐 Dimension / height change'};
const VRC=['Compound wall','Septic tank','Sump / water tank','Staircase (model / spiral)','Headroom / mumty','Basement height','Roof / ceiling height','Tiles / flooring','Electrical','Plumbing / sanitary','Paint / putty','Doors & windows','Elevation / front design','False ceiling','Waterproofing','Borewell / gate / grill','Other'];
const VRU=['sq.ft','Rft','Nos','Cft','Ltr','Kg','Ft','LS'];
const VRI={excl:'Extra – chargeable',incl:'Included in package',free:'Given FREE by us (value shown)',part:'Part free – our allowance, client pays balance'};
const VRS={draft:'Draft',pending:'Waiting for office',approved:'Approved',rejected:'Rejected',cancelled:'Cancelled',done:'Work done'};
const cvVal=x=>(x.lines||[]).reduce((t,l)=>t+num(l.q)*(num(l.cr)-num(l.pr)),0);
const cvAmt=x=>{const v=cvVal(x);return x.incl==='incl'||x.incl==='free'?0:x.incl==='part'?(v>0?Math.max(0,v-num(x.allow)):v):v};
const cvFree=x=>x.incl==='free'?Math.max(0,cvVal(x)):x.incl==='part'?Math.min(num(x.allow),Math.max(0,cvVal(x))):0;
S.cvs=[];const cvSet0=site=>(S.cvs||[]).find(x=>low(x.site)===low(site))||{};
const cvGross=x=>(x.lines||[]).reduce((t,l)=>t+num(l.q)*num(l.cr),0);
const cvCan=x=>aprCan('cvar',x.by,x.site||'',Math.abs(cvAmt(x)),null,x.step||0);
const cvWait=x=>{const r=aprRule('cvar',x.by,x.site||'',Math.abs(cvAmt(x)));if(!r)return'Admin';const L=aprSteps(r),n=Math.min(x.step||0,L.length-1);return aprStepNames(L[n],x.by)+(L.length>1?' – level '+(n+1)+' of '+L.length:'')};
function cvSum(site){
  const L=(S.cvr||[]).filter(x=>low(x.site)===low(site)&&!['rejected','cancelled'].includes(x.status));
  const ok=L.filter(x=>x.status==='approved'||x.status==='done'),conf=ok.filter(x=>x.cok);
  const f=a=>a.reduce((t,x)=>t+cvAmt(x),0);
  return{all:L,pend:L.filter(x=>x.status==='pending').length,net:f(conf),netOk:f(ok),unb:conf.filter(x=>!x.billed&&cvAmt(x)>0).reduce((t,x)=>t+cvAmt(x),0),cost:ok.reduce((t,x)=>t+num(x.cost),0),waitC:ok.filter(x=>!x.cok).length,free:ok.reduce((t,x)=>t+cvFree(x),0),fcost:ok.filter(x=>cvFree(x)>0).reduce((t,x)=>t+num(x.cost),0),pfree:L.filter(x=>x.status==='pending').reduce((t,x)=>t+cvFree(x),0)};
}
function cvLine(v){
  v=v||{};const u=v.u||'sq.ft';
  return'<div class="it" data-cvl><div class="row" style="flex-wrap:nowrap"><input class="cl_d" placeholder="Work / item" value="'+E(v.d||'')+'" style="flex:3"><select class="cl_u" style="flex:1.2">'+VRU.map(x=>'<option'+(x===u?' selected':'')+'>'+x+'</option>').join('')+'</select></div><div class="g3"><input class="cl_l" inputmode="decimal" placeholder="Length" value="'+E(v.l||'')+'"><input class="cl_b" inputmode="decimal" placeholder="Breadth" value="'+E(v.b||'')+'"><input class="cl_h" inputmode="decimal" placeholder="Height / depth" value="'+E(v.h||'')+'"></div><div class="g3"><input class="cl_q" inputmode="decimal" placeholder="Qty (auto from L×B×H)" value="'+E(v.q||'')+'"><input class="cl_pr" inputmode="decimal" placeholder="Package rate" value="'+E(v.pr||'')+'"><input class="cl_cr" inputmode="decimal" placeholder="Client rate" value="'+E(v.cr||'')+'"></div><div class="g2"><input class="cl_pb" placeholder="Package brand" value="'+E(v.pb||'')+'"><input class="cl_cb" placeholder="Client’s brand" value="'+E(v.cb||'')+'"></div><button class="d cl_x" type="button" style="margin-top:6px;min-height:34px">Remove line</button></div>';
}
function cvRead(d){
  return[...d.querySelectorAll('[data-cvl]')].map(r=>{const g=c=>r.querySelector('.'+c).value.trim(),l=num(g('cl_l')),b=num(g('cl_b')),h=num(g('cl_h'));let q=num(g('cl_q'));if(!q){const p=[l,b,h].filter(x=>x>0);if(p.length)q=Math.round(p.reduce((a,x)=>a*x,1)*100)/100}
    return{d:g('cl_d'),u:g('cl_u'),l:g('cl_l'),b:g('cl_b'),h:g('cl_h'),q:q||0,pr:num(g('cl_pr')),cr:num(g('cl_cr')),pb:g('cl_pb'),cb:g('cl_cb')}}).filter(l=>l.d&&(l.q||l.cr||l.pr||l.cb));
}
function cvForm(x){
  const e=x||{lines:[{}],kind:'extra',incl:'excl',reqBy:'client',cat:'Other',site:VRV.site};
  const dd=ovx('<b>'+(x?'✏ Edit':'➕ New')+' variation / extra work</b><div style="max-height:62vh;overflow:auto;padding-right:2px"><label>Site</label>'+siteSel('cv_s',e.site)+'<label>Type</label><select id="cv_k">'+Object.keys(VRK).map(k=>'<option value="'+k+'"'+(e.kind===k?' selected':'')+'>'+VRK[k]+'</option>').join('')+'</select><label>Category</label><select id="cv_c">'+VRC.map(c=>'<option'+(e.cat===c?' selected':'')+'>'+c+'</option>').join('')+'</select><label>Title</label><input id="cv_t" placeholder="e.g. Compound wall 60 ft – client change" value="'+E(e.title||'')+'"><div class="g2"><div><label>Asked by</label><select id="cv_r"><option value="client"'+(e.reqBy==='client'?' selected':'')+'>Client</option><option value="office"'+(e.reqBy==='office'?' selected':'')+'>Our office</option></select></div><div><label>Package status</label><select id="cv_i">'+Object.keys(VRI).map(k=>'<option value="'+k+'"'+(e.incl===k?' selected':'')+'>'+VRI[k]+'</option>').join('')+'</select></div></div><label>Free allowance ₹ (only for “Part free”)</label><input id="cv_al" inputmode="decimal" value="'+(num(e.allow)||'')+'"><div class="mu" style="margin-top:4px">Value = qty × (client rate − package rate). For a new extra leave package rate 0. For an omission leave client rate 0 (credit).</div><div id="cv_offer" class="tot" style="margin-top:8px"></div><div id="cv_lines">'+(e.lines&&e.lines.length?e.lines:[{}]).map(cvLine).join('')+'</div><label>Our estimated cost ₹ (for margin)</label><input id="cv_x" inputmode="decimal" value="'+(num(e.cost)||'')+'"><label>Notes / dimensions detail</label><textarea id="cv_n" rows="2">'+E(e.note||'')+'</textarea></div>',
   x&&x.status!=='draft'?'Save changes':(isA()?'Save & approve':'Submit for approval'),
   async d=>cvSave(d,x,false),
   [{l:'＋ Add line',c:'g',f:d=>{d.querySelector('#cv_lines').insertAdjacentHTML('beforeend',cvLine());return false}},{l:'Quick pick',c:'',f:d=>{const v=prompt?null:null;return false}}].slice(0,1).concat(x?[]:[{l:'Save draft',c:'',f:d=>cvSave(d,x,true)}]))
  dd.addEventListener('click',e=>{const b=e.target.closest('.cl_x');if(b){const w=b.closest('[data-cvl]');if(document.querySelectorAll('.ov [data-cvl]').length>1)w.remove()}
    const o=e.target.closest('[data-cvo]');if(o){dd.querySelector('#cv_i').value=o.dataset.cvo;dd.querySelector('#cv_al').value=o.dataset.al||'';}setTimeout(()=>cvOffer(dd,x),0)});
  dd.addEventListener('input',()=>cvOffer(dd,x));dd.addEventListener('change',()=>cvOffer(dd,x));cvOffer(dd,x);
}
async function cvSave(d,x,draft){
  const g=i=>d.querySelector('#'+i).value.trim(),lines=cvRead(d),site=g('cv_s'),title=g('cv_t');
  if(!site||!title||!lines.length){note('Choose site, write a title and at least one line',1);return false}
  const o={site,kind:g('cv_k'),cat:g('cv_c'),title,reqBy:g('cv_r'),incl:g('cv_i'),allow:num(g('cv_al')),lines,cost:num(g('cv_x')),note:g('cv_n')};
  const tmp=Object.assign({},o),amt=cvAmt(tmp);
  try{
    if(x){const st=draft?'draft':(isA()?'approved':'pending');await S.db.collection('cvar').doc(x.id).update(Object.assign(o,{status:x.status==='draft'&&draft?'draft':st,step:0,cok:null,trail:(x.trail||[]).concat([{n:chMe(),t:Date.now(),s:'edited'}]).slice(-20),ts:Date.now()}))}
    else{const n=(S.cvr||[]).filter(q=>low(q.site)===low(site)).length+1,id='cv'+Date.now().toString(36),no='V-'+String(n).padStart(3,'0');
      await S.db.collection('cvar').doc(id).set(Object.assign(o,{id,no,status:draft?'draft':(isA()?'approved':'pending'),step:0,by:S.me.id,byName:chMe(),ts:Date.now(),trail:[{n:chMe(),t:Date.now(),s:'created'}],cok:null,billed:''}))}
    VRV.site=site;note(draft?'Draft saved':(isA()?'Saved & approved':'Sent to office for approval'));setTimeout(()=>{if(S.tab==='cvar')vCvar()},250)
  }catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  return true;
}
function vCvar(){
  const sites=siteNames();if(!VRV.site||!sites.includes(VRV.site))VRV.site=sites[0]||'';const s=VRV.site,m=cvSum(s),con=(typeof cbCon==='function')?cbCon(s):0;
  const L=(S.cvr||[]).filter(x=>low(x.site)===low(s)&&(VRV.st==='all'||(VRV.st==='act'?!['done','cancelled','rejected'].includes(x.status):x.status===VRV.st))).sort((a,b)=>(b.ts||0)-(a.ts||0));
  const kv=(a,b,c)=>'<div class="tl"><span>'+a+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+b+'</b></div>',can=isA()||pm('fin');
  let h='<div class="card"><label>Site</label><select data-cvs>'+sites.map(n=>'<option value="'+E(n)+'"'+(n===s?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select>'+siteLinks(s,'cvar')+'<div class="tot" style="margin-top:8px">'+(can?kv('Package contract value',con?money0(con):'not set')+kv('Variations – office approved + client OK',money0(m.net),m.net<0?'#c62828':'#12803e')+(con?kv('Revised contract value',money0(con+m.net)):'')+kv('Not yet billed to client',money0(m.unb),m.unb>0?'#c62828':''):'')+kv('Waiting for office approval',m.pend)+kv('Approved – waiting for client OK',m.waitC)+(can&&m.cost?kv('Our estimated cost of variations',money0(m.cost)):'')+'</div><div class="row" style="margin-top:8px"><button class="p" data-act="cvxadd">➕ New variation</button><button data-act="cvxspec">📋 Specification</button></div></div>'+cvFreeCard(s,m,con,can)+'<div class="row"><button class="g" data-act="cvxstmt">🎁 Client value statement</button></div>';
  h+='<div class="sl"><button data-act="cvxst" data-s="act" class="'+(VRV.st==='act'?'here':'')+'">Open</button>'+['pending','approved','done','rejected','all'].map(k=>'<button data-act="cvxst" data-s="'+k+'" class="'+(VRV.st===k?'here':'')+'">'+(k==='all'?'All':VRS[k])+'</button>').join('')+'</div>';
  h+=L.length?L.map(x=>{const a=cvAmt(x),cl={draft:'pending',pending:'pending',approved:'approved',done:'verified',rejected:'rejected',cancelled:'rejected'}[x.status];
    const own=x.by===S.me.id||isA();
    return'<div class="card"><div class="row sp"><b>'+E(x.no)+' · '+E(x.title)+'</b><span class="chip '+cl+'" style="flex:0;white-space:nowrap">'+E(VRS[x.status]||x.status)+'</span></div><div class="mu">'+E(VRK[x.kind]||'')+' · '+E(x.cat||'')+' · asked by '+(x.reqBy==='office'?'office':'client')+' · <b>'+E(VRI[x.incl]||'')+'</b></div>'+
    '<div class="sc" style="margin-top:6px"><table><tr><th>Item</th><th class="r">Qty</th><th class="r">Pkg ₹</th><th class="r">Client ₹</th><th>Brand</th></tr>'+(x.lines||[]).map(l=>'<tr><td>'+E(l.d)+((l.l||l.b||l.h)?'<div class="mu">'+[l.l&&'L '+l.l,l.b&&'B '+l.b,l.h&&'H '+l.h].filter(Boolean).join(' × ')+'</div>':'')+'</td><td class="r">'+E(l.q)+' '+E(l.u)+'</td><td class="r">'+(num(l.pr)?R(l.pr).replace(/\.00$/,''):'-')+'</td><td class="r">'+(num(l.cr)?R(l.cr).replace(/\.00$/,''):'-')+'</td><td>'+E(l.pb&&l.cb?l.pb+' → '+l.cb:(l.cb||l.pb||''))+'</td></tr>').join('')+'</table></div>'+(x.incl==='free'||x.incl==='part'?'<div class="tl"><span>🎁 Free value given</span><b style="color:#12803e">'+money0(cvFree(x))+'</b></div>':'')+
    (can?'<div class="tl big"><span>'+(x.incl==='free'?'Client pays':x.incl==='part'?'Client pays (after free allowance)':a<0?'Credit to client':'Client price')+'</span><b style="color:'+(a<0?'#c62828':'inherit')+'">'+money0(a)+'</b></div>'+(num(x.cost)&&x.incl!=='incl'?'<div class="mu">Our cost ₹ '+R(x.cost).replace(/\.00$/,'')+' · margin ₹ '+R(a-num(x.cost)).replace(/\.00$/,'')+'</div>':num(x.cost)?'<div class="mu">Our cost ₹ '+R(x.cost).replace(/\.00$/,'')+'</div>':''):'')+
    (x.note?'<div class="mu">'+E(x.note)+'</div>':'')+(x.status==='pending'?'<div class="mu">⏳ Waiting: <b>'+E(cvWait(x))+'</b></div>':'')+(x.decNote?'<div class="mu">'+E(x.decName||'')+': '+E(x.decNote)+'</div>':'')+
    (x.cok?'<div class="mu" style="color:#12803e">✔ Client OK: '+E(x.cok.by||'')+' · '+dFmt(x.cok.d)+' ('+E(x.cok.m||'')+')'+(x.cok.n?' – '+E(x.cok.n):'')+'</div>':(x.status==='approved'||x.status==='done'?'<div class="mu" style="color:#b45d00">⚠ Client’s confirmation not recorded yet</div>':''))+
    (x.billed?'<div class="mu">🧾 Added to client billing</div>':'')+'<div class="mu" style="font-size:.8em">'+E(pName(x.byId||x.by,x.byName))+' · '+dT(x.ts)+'</div>'+
    '<div class="row" style="margin-top:6px">'+(x.status==='draft'&&own?'<button class="p" data-act="cvxsub" data-id="'+x.id+'">Submit</button>':'')+(x.status==='pending'&&cvCan(x)?'<button class="p" data-act="cvxapp" data-id="'+x.id+'">✔ Approve</button><button class="d" data-act="cvxrej" data-id="'+x.id+'">✖ Reject</button>':'')+((x.status==='approved'||x.status==='done')&&!x.cok&&(own||can)?'<button class="g" data-act="cvxcok" data-id="'+x.id+'">✔ Client agreed</button>':'')+(x.status==='approved'&&x.cok?'<button data-act="cvxdone" data-id="'+x.id+'">Work done</button>':'')+(can&&x.cok&&!x.billed&&a>0&&(x.status==='approved'||x.status==='done')?'<button class="p" data-act="cvxbill" data-id="'+x.id+'">🧾 Add to billing</button>':'')+((x.status==='approved'||x.status==='done')&&x.cok&&(x.lines||[]).some(l=>l.cb)&&(isA()||pm('spec'))?'<button data-act="cvxapplyspec" data-id="'+x.id+'">📋 Update spec</button>':'')+'</div>'+
    '<div class="row" style="margin-top:6px"><button data-act="cvxwa" data-id="'+x.id+'" style="flex:0">📲</button><button data-act="cvxpdf" data-id="'+x.id+'" style="flex:0">📄</button>'+(own&&x.status!=='done'?'<button data-act="cvxedit" data-id="'+x.id+'" style="flex:0">✏</button>':'')+((isA()||(own&&['draft','pending'].includes(x.status)))?'<button data-act="cvxdel" data-id="'+x.id+'" style="flex:0">🗑</button>':'')+'</div></div>'}).join(''):'<div class="card mu">No variations here. Tap ➕ when the client asks for a change or an extra work.</div>';
  h+='<button class="g" data-act="rpgo" data-id="cvsite" style="width:100%">📊 Site-wise variation report</button>';
  $('#view').innerHTML=h;
}
async function cvxAct(a,b){
  if(S.role==='viewer')return;
  if(a==='cvxadd'){cvForm(null);return}
  if(a==='cvxst'){VRV.st=b.dataset.s;vCvar();return}
  if(a==='cvxset'){cvSetEdit();return}
  if(a==='cvxstmt'){cvStmtOpen();return}
  if(a==='cvxspec'){S.sh.site=VRV.site;S.sh.sub='sp';S.sh.all=false;S.sh.edit=null;S.sh.sped=null;go('sites');return}
  const x=(S.cvr||[]).find(q=>q.id===b.dataset.id);if(!x)return;const col=S.db.collection('cvar'),own=x.by===S.me.id||isA();
  const up=async(o,m)=>{try{await col.doc(x.id).update(Object.assign({ts:Date.now(),trail:(x.trail||[]).concat([{n:chMe(),t:Date.now(),s:m}]).slice(-20)},o));note(m);setTimeout(()=>{if(S.tab==='cvar')vCvar()},250)}catch(e){note('Could not update: '+(e.code||e.message),1)}};
  if(a==='cvxedit'){if(own)cvForm(x);return}
  if(a==='cvxsub'){await up({status:isA()?'approved':'pending',step:0},isA()?'Approved':'Sent for approval');return}
  if(a==='cvxapp'){if(x.status!=='pending'||!cvCan(x))return;const r=aprRule('cvar',x.by,x.site||'',Math.abs(cvAmt(x))),n=r?aprSteps(r).length:1,st=x.step||0;
    if(!isA()&&st<n-1){await up({step:st+1},'Approved – sent to next level');return}await up({status:'approved',decName:chMe(),decNote:'Approved',decTs:Date.now()},'Approved');return}
  if(a==='cvxrej'){if(x.status!=='pending'||!cvCan(x))return;ovx('<b>Reject variation</b><label>Reason</label><input id="cv_rn">','Reject',async d=>{const n=d.querySelector('#cv_rn').value.trim();if(!n){note('Write the reason',1);return false}await up({status:'rejected',decName:chMe(),decNote:n,decTs:Date.now()},'Rejected');return true});return}
  if(a==='cvxcok'){ovx('<b>Client confirmation – '+E(x.no)+'</b><div class="mu">'+E(x.title)+(isA()||pm('fin')?' · '+money0(cvAmt(x)):'')+'</div><label>Who confirmed (client name)</label><input id="cv_cn"><label>How</label><select id="cv_cm"><option>WhatsApp message</option><option>Signed paper</option><option>Phone call</option><option>In person at site</option><option>E-mail</option></select><label>Date</label><input type="date" id="cv_cd" value="'+today()+'"><label>Note</label><input id="cv_cx">','Record',async d=>{await up({cok:{by:d.querySelector('#cv_cn').value.trim()||'Client',m:d.querySelector('#cv_cm').value,d:d.querySelector('#cv_cd').value||today(),n:d.querySelector('#cv_cx').value.trim(),rec:chMe()}},'Client confirmation recorded');return true});return}
  if(a==='cvxdone'){await up({status:'done'},'Marked work done');return}
  if(a==='cvxbill'){if(!(isA()||pm('fin')))return;const amt=cvAmt(x);if(!(amt>0))return note('Nothing to bill',1);if(!(await cf('Add '+money0(amt)+' to client billing for '+x.site+'?')))return;
    try{const id='b'+Date.now().toString(36)+'v',o=(typeof cbBills==='function'?cbBills(x.site).length:0)+1;await S.db.collection('cbill').doc(id).set({id,t:'b',site:x.site,name:'Extra: '+x.title+' ('+x.no+')',pct:0,amt,due:'',status:'planned',o,rec:[],cv:x.id,ts:Date.now()});await up({billed:id},'Added to client billing')}catch(e){note('Could not add: '+(e.code||e.message),1)}return}
  if(a==='cvxapplyspec'){const k=skey(x.site),rows=((S.sspec[k]||{}).rows||[]).map(r=>Object.assign({},r));let n=0;
    (x.lines||[]).filter(l=>l.cb).forEach(l=>{const t=low(l.d),i=rows.findIndex(r=>low(r.i)&&(low(r.i)===t||t.includes(low(r.i))||low(r.i).includes(t)));if(i>=0){rows[i].b=l.cb;rows[i].r=((rows[i].r||'')+' [Client change '+x.no+(l.pb?', was '+l.pb:'')+']').trim();n++}else{rows.push({c:x.cat||'Client change',i:l.d,s:'',b:l.cb,d:[l.l,l.b,l.h].filter(Boolean).join('×'),r:'Client change '+x.no+(l.pb?' (package: '+l.pb+')':'')});n++}});
    if(!(await cf('Update the site specification with '+n+' change(s) from '+x.no+'?')))return;
    try{await S.db.collection('sitespec').doc(k).set({site:x.site,rows,ts:Date.now(),by:chMe()+' (variation '+x.no+')'});note('Specification updated')}catch(e){note('Could not update: '+(e.code||e.message),1)}return}
  if(a==='cvxdel'){if(!(isA()||(own&&['draft','pending'].includes(x.status))))return;if(!(await cf('Delete '+x.no+'?')))return;try{await col.doc(x.id).delete();note('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}return}
  if(a==='cvxwa'){const t='*'+((S.cp&&S.cp.name)||'Nachiyar Construction')+'*\nVariation '+x.no+' – '+sD(x.site)+'\n'+x.title+'\n'+(x.lines||[]).map(l=>'• '+l.d+': '+l.q+' '+l.u+(num(l.cr)?' @ ₹'+l.cr:'')+(l.cb?' ('+l.cb+')':'')).join('\n')+((isA()||pm('fin'))&&cvAmt(x)?'\n'+(cvAmt(x)<0?'Credit: ':'Additional cost: ')+'₹ '+R(Math.abs(cvAmt(x))).replace(/\.00$/,''):'')+(cvFree(x)>0?'\n🎁 Complimentary value: ₹ '+R(cvFree(x)).replace(/\.00$/,'')+' (free of cost)':'')+'\nPlease confirm to proceed. Thank you.';try{window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}catch(e){note('Could not open WhatsApp',1)}return}
  if(a==='cvxpdf'){const rows=(x.lines||[]).map((l,i)=>[i+1,l.d+(l.cb?' ('+(l.pb?l.pb+' -> ':'')+l.cb+')':''),l.q,l.u,R(num(l.cr)-num(l.pr)),R(num(l.q)*(num(l.cr)-num(l.pr)))]);await repPdf(['#','Description','Qty','Unit','Rate diff Rs','Amount Rs'],rows,(typeof cpLine==='function'?cpLine()+'   ':'')+'Site: '+sD(x.site)+'   '+(VRI[x.incl]||'')+'   Total Rs '+R(cvAmt(x)),'VARIATION '+x.no+' - '+x.title,'variation_'+x.no+'.pdf')}
}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.cvs!==undefined){VRV.site=t.value;if(S.tab==='cvar')vCvar()}});

function cvOffer(d,x){
  const o=d.querySelector('#cv_offer');if(!o)return;const L=cvRead(d),V=L.reduce((t,l)=>t+l.q*(l.cr-l.pr),0),site=d.querySelector('#cv_s').value,m=cvSum(site),st=cvSet0(site),bud=num(st.free),cost=num(d.querySelector('#cv_x').value);
  let used=m.free+m.pfree;if(x&&['approved','done','pending'].includes(x.status))used-=cvFree(x);const Rm=bud-used,f=v=>money0(v);
  if(!(V>0)){o.innerHTML='<div class="mu">Enter quantity and rates – you will see how much this is worth and your options (free / part free / chargeable).</div>';return}
  const part=Math.max(0,Math.min(Rm,V)),btn=(k,al,t)=>'<button type="button" data-cvo="'+k+'" data-al="'+al+'" class="'+(d.querySelector('#cv_i').value===k?'p':'')+'" style="min-height:34px;padding:6px 10px;font-size:12px;margin-top:4px">'+t+'</button>';
  const H='<div class="tl"><span>🎁 Value of this work</span><b>'+f(V)+'</b></div>'+(cost?'<div class="tl"><span>Our cost</span><b>'+f(cost)+'</b></div>':'')+'<div class="tl"><span>Site free budget remaining</span><b style="color:'+(bud&&Rm<V?'#b45d00':'inherit')+'">'+(bud?f(Rm):'not set')+'</b></div><div class="mu" style="margin-top:6px"><b>Options</b></div>'+
  '<div class="mu">A) Fully free → uses '+f(V)+(bud?(V>Rm?' · <b style="color:#c62828">exceeds budget by '+f(V-Rm)+'</b>':' · budget left '+f(Rm-V)):'')+'</div>'+btn('free','','Give fully free')+
  '<div class="mu" style="margin-top:6px">B) Part free → we give '+f(part)+' free, client pays '+f(V-part)+'</div>'+btn('part',Math.round(part),'Free '+f(part)+' + client pays rest')+
  '<div class="mu" style="margin-top:6px">C) Chargeable → client pays '+f(V)+(cost?' · margin '+f(V-cost):'')+'</div>'+btn('excl','','Client pays full');
  if(o._h!==H){o._h=H;o.innerHTML=H}
}
function cvFreeCard(s,m,con,can){
  const st=cvSet0(s),a=num(st.area),bud=num(st.free),rem=bud-m.free,pct=bud>0?Math.min(100,m.free/bud*100):0,kv=(x,y,c)=>'<div class="tl"><span>'+x+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+y+'</b></div>';
  return'<div class="card"><div class="row sp"><b>🎁 Free-of-cost value (complimentary)</b><button data-act="cvxset" style="flex:0;white-space:nowrap">⚙ Settings</button></div><div class="tot" style="margin-top:8px">'+(a?kv('Built-up area',a+' sq.ft')+(can&&con?kv('Package rate per sq.ft','₹ '+R(con/a).replace(/\.00$/,'')):''):'<div class="mu">Set built-up area in ⚙ Settings to see per-sq.ft values.</div>')+kv('Free budget for this site',bud?money0(bud):'not set')+kv('Free value given (approved)',money0(m.free),'#12803e')+(m.pfree?kv('Free value waiting approval',money0(m.pfree),'#b45d00'):'')+(bud?kv('Free budget remaining',money0(rem),rem<0?'#c62828':''):'')+(can&&m.fcost?kv('Our actual cost of the free items',money0(m.fcost)):'')+(a&&m.free?kv('Free value per sq.ft','₹ '+R(m.free/a).replace(/\.00$/,'')):'')+(a&&can&&con?kv('Total value to client per sq.ft (package + free + extras)','₹ '+R((con+m.free+Math.max(0,m.net))/a).replace(/\.00$/,'')):'')+'</div>'+(bud?'<div class="bar"><i style="width:'+pct+'%;background:'+(rem<0?'#c62828':'var(--gr)')+'"></i></div>':'')+'</div>';
}
function cvSetEdit(){
  if(!(isA()||pm('fin')))return;const site=VRV.site,st=cvSet0(site);
  ovx('<b>⚙ '+E(site)+' – value settings</b><label>Built-up area (sq.ft)</label><input id="cs_a" inputmode="decimal" value="'+(num(st.area)||'')+'"><label>Free-of-cost budget ₹ (maximum value of free works you are willing to give)</label><input id="cs_f" inputmode="decimal" value="'+(num(st.free)||'')+'"><div class="mu">Tip: many builders keep 1–2% of the contract value.</div>','Save',async d=>{
    try{const id=skey(site);await S.db.collection('cvset').doc(id).set({id,site,area:num(d.querySelector('#cs_a').value),free:num(d.querySelector('#cs_f').value),ts:Date.now()});note('Saved');setTimeout(()=>{if(S.tab==='cvar')vCvar()},300)}catch(e){note('Could not save: '+(e.code||e.message),1);return false}return true});
}
function cvStmt(site){
  const m=cvSum(site),con=cbCon(site),ok=m.all.filter(x=>x.status==='approved'||x.status==='done'),R0=x=>'Rs '+R(x).replace(/\.00$/,''),rows=[],tx=[];
  if(con){rows.push(['Package contract value',R0(con)]);tx.push('Package contract value: '+R0(con))}
  const fr=ok.filter(x=>cvFree(x)>0);if(fr.length){rows.push(['COMPLIMENTARY WORKS (free of cost)','']);tx.push('\n*Complimentary works (free of cost)*');fr.forEach(x=>{rows.push(['  '+x.title+(x.incl==='part'?' (free allowance)':''),'FREE - value '+R0(cvFree(x))]);tx.push('• '+x.title+' – FREE (value '+R0(cvFree(x))+')'+(x.incl==='part'?' – balance '+R0(cvAmt(x))+' payable':''))});rows.push(['Total complimentary value',R0(m.free)]);tx.push('Total complimentary value: '+R0(m.free))}
  const ch=ok.filter(x=>cvAmt(x)!==0);if(ch.length){rows.push(['ADDITIONAL / CHANGES (payable)','']);tx.push('\n*Additional works / changes*');ch.forEach(x=>{rows.push(['  '+x.title,R0(cvAmt(x))]);tx.push('• '+x.title+': '+R0(cvAmt(x)))});const t=ch.reduce((a,x)=>a+cvAmt(x),0);rows.push(['Net additional amount',R0(t)]);tx.push('Net additional amount: '+R0(t));if(con){rows.push(['Revised contract value',R0(con+t)]);tx.push('Revised contract value: '+R0(con+t))}}
  return{rows,text:'*'+((S.cp&&S.cp.name)||'Nachiyar Construction')+'*\nClient value statement – '+site+'\n'+tx.join('\n'),free:m.free};
}
function cvStmtOpen(){
  const site=VRV.site,t=cvStmt(site);
  ovx('<b>🎁 Client value statement – '+E(site)+'</b><div class="mu">Shows the client what was given free (with its value) and what is payable.</div><div class="sc" style="margin-top:8px"><table>'+(t.rows.length?t.rows.map(r=>'<tr><td'+(r[1]===''?' colspan="2"><b>'+E(r[0])+'</b>':'>'+E(r[0]))+'</td>'+(r[1]===''?'':'<td class="r">'+E(r[1])+'</td>')+'</tr>').join(''):'<tr><td>No approved variations yet.</td></tr>')+'</table></div>','Close',()=>true,[{l:'📲 WhatsApp',c:'g',f:()=>{try{window.open('https://wa.me/?text='+encodeURIComponent(t.text),'_blank')}catch(e){note('Could not open WhatsApp',1)}return false}},{l:'📄 PDF',c:'',f:async()=>{await repPdf(['Particulars','Amount'],t.rows,(typeof cpLine==='function'?cpLine()+'   ':'')+'Site: '+sD(site),'CLIENT VALUE STATEMENT - '+site,'value_statement_'+low(site).replace(/\W+/g,'_')+'.pdf');return false}}]);
}
function cvSpecCard(site){
  const m=cvSum(site);if(!m.all.length&&!(tabKeys().includes('cvar')))return'';
  const inc=m.all.filter(x=>x.incl==='incl'),exc=m.all.filter(x=>x.incl==='excl'),fr=m.all.filter(x=>x.incl==='free'||x.incl==='part');
  return'<div class="card"><div class="row sp"><b>🔁 Variations from package</b><button data-act="hubgo" data-m="cvar" data-s="'+E(site)+'" style="flex:0;white-space:nowrap">Open ›</button></div>'+(m.all.length?'<div class="mu" style="margin-top:4px">'+m.all.length+' item(s) · '+m.pend+' waiting for approval'+(m.waitC?' · '+m.waitC+' waiting for client OK':'')+'</div>'+(exc.length?'<div style="margin-top:6px"><b>Extra (not in package):</b> '+exc.map(x=>E(x.title)).join(' · ')+'</div>':'')+(inc.length?'<div style="margin-top:4px"><b>Included in package:</b> '+inc.map(x=>E(x.title)).join(' · ')+'</div>':'')+(fr.length?'<div style="margin-top:4px"><b>Given free (value):</b> '+fr.map(x=>E(x.title)+' ₹'+R(cvFree(x)).replace(/\.00$/,'')).join(' · ')+'</div>':''):'<div class="mu" style="margin-top:4px">No client changes or extra works recorded for this site yet.</div>')+'</div>';
}

