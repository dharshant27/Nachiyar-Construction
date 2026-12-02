/* ================= ACCESS CONTROL & APPROVALS ================= */
function effPerm(uid){const mine=uid===S.me.id&&S.me.h?S.perms['e:'+S.me.h]:null;return permFill(Object.assign({},FB,S.perms['*']||{},mine||{},S.perms[uid]||{}))}
function roleFix(){
  if(!S.rawAdm||S.isOwn||!S.me)return;
  const p=(S.me.h&&S.perms['e:'+S.me.h])||(S.me.id&&S.perms[S.me.id]),want=(p&&p._t==='Admin')?'admin':'user';
  if(S.role!==want){S.role=want;try{const w=$('#who');if(w)w.textContent=S.me.name+' · '+(want==='admin'?'Admin':'Limited user')+' · live'}catch(e){}}
}
function setPerm(){roleFix();S.perm=S.role==='viewer'?permFill({add:false,edit:false,del:false,fin:true,all:true,sites:true,contacts:true,cclient:false}):effPerm(S.me.id);S.off=!isA()&&(S.perm._off===true||S.perm._lk===false);accUpd()}
function vis(){return(isA()||S.role==='viewer'||pm('all'))?S.V:S.V.filter(v=>v.byId&&v.byId===S.me.id)}
function pendCount(){return S.reqs.filter(r=>r.status==='pending').length+S.preqs.filter(r=>r.status==='pending').length}
const rid=()=>'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function reqBadge(r){return r.type==='add'?'🆕 New':r.type==='edit'?'✏️ Edit':'🗑 Delete'}
function showHtml(html){const d=document.createElement('div');d.className='ov';d.innerHTML='<div class="card" style="max-width:520px">'+html+'<button id="hx" style="width:100%;margin-top:10px">Close</button></div>';document.body.appendChild(d);d.querySelector('#hx').onclick=()=>d.remove()}
function vSum(v){
  const c=calc(v);
  return'<b>'+E(v.no||'New voucher')+' · '+E(v.date)+'</b><div>'+E(v.vendor)+' → '+E(sD(v.site))+(v.location?' ('+E(v.location)+')':'')+'</div><div class="mu">Bill '+E(v.bill||'-')+(v.vehicle?' · '+E(v.vehicle):'')+'</div>'+
  '<div class="sc"><table><tr><th>Material</th><th class="r">Qty</th><th class="r">Rate</th><th class="r">Amount</th></tr>'+(v.items||[]).map(i=>'<tr><td>'+E(i.n)+(i.b?' ('+E(i.b)+')':'')+'</td><td class="r">'+E(i.q)+' '+E(i.u)+'</td><td class="r">'+R(i.r)+'</td><td class="r">'+R(num(i.q)*num(i.r))+'</td></tr>').join('')+'</table></div>'+
  '<div class="tot"><div class="tl"><span>Total</span><b>₹ '+R(c.total)+'</b></div><div class="tl"><span>Paid</span><b>₹ '+R(c.paid)+'</b></div><div class="tl big"><span>Balance</span><b>₹ '+R(c.bal)+'</b></div></div>'+
  (()=>{const vb=(isA()||pm('fin'))?vendBal(v.vendor,v.no):null;return vb&&vb.has?'<div class="tot"><div class="tl"><span>Old balance</span><b>₹ '+R(vb.open)+'</b></div><div class="tl"><span>Earlier bills pending</span><b>₹ '+R(vb.other)+'</b></div><div class="tl big"><span>Overall balance with this bill</span><b>₹ '+R(vb.prev+c.bal)+'</b></div></div>':''})()+
  ((v.pays||[]).length?'<div class="mu" style="margin-top:6px">Payments: '+v.pays.map(p=>E(p.d)+' '+E(p.m)+' ₹'+R(p.a)+proofLinks(p)+(p.sent?' ✔sent':'')).join(' · ')+'</div>':'')+(v.rem?'<div class="mu">Remarks: '+E(v.rem)+'</div>':'');
}
async function putReq(r){const id=rid();await S.db.collection('requests').doc(id).set(Object.assign({status:'pending',byId:S.me.id,byName:S.me.name,ts:Date.now()},r));return id}
async function submitReq(o,c){
  const isNew=!(S.cur&&S.cur.no);
  if(isNew&&!pm('add'))return note('You do not have permission to add vouchers',1);
  if(!isNew&&!pm('edit'))return note('You do not have permission to edit vouchers',1);
  if(!isNew&&S.reqs.some(r=>r.status==='pending'&&r.byId===S.me.id&&r.no===S.cur.no&&r.type==='edit'))return note('You already have a pending edit request for '+S.cur.no+'. Cancel it first.',1);
  const old=isNew?null:S.V.find(v=>v.no===S.cur.no);
  S.saving=true;
  try{
    await putReq({type:isNew?'add':'edit',no:isNew?'':S.cur.no,data:Object.assign({},o,{no:isNew?'':S.cur.no}),vendor:o.vendor,site:o.site,date:o.date,total:c.total,paid:c.paid,baseTs:old?(old.ts||0):0,oldTotal:old?(old.total||0):0,oldPaid:old?(old.paid||0):0});
    S.cur=null;S.photos=[];note('Sent to admin for approval');go('list');
  }catch(e){note('Could not send: '+(e.code||e.message)+' – this usually means the app was shared with you as View only. Ask admin to share it as Contributor.',1)}
  finally{S.saving=false}
}
async function reqDelete(v){
  if(!pm('del'))return note('You do not have permission to delete',1);
  if(S.reqs.some(r=>r.status==='pending'&&r.byId===S.me.id&&r.no===v.no&&r.type==='delete'))return note('Delete already requested for '+v.no,1);
  if(!(await cf('Ask the admin to delete '+v.no+'?')))return;
  try{await putReq({type:'delete',no:v.no,vendor:v.vendor,site:v.site,date:v.date,total:v.total,paid:v.paid,data:null});note('Delete request sent to admin')}
  catch(e){note('Could not send: '+(e.code||e.message),1)}
}
async function mastersFrom(o){
  let ch=false;
  const add=(k,x)=>{if(x&&!(S.M[k]||[]).some(y=>low(y.name||y)===low(x))){S.M[k]=(S.M[k]||[]).slice();S.M[k].push(x);ch=true}};
  add('site',o.site);add('location',o.location);(o.items||[]).forEach(i=>{add('material',i.n);add('brand',i.b)});
  if(o.vendor&&!vend().some(y=>low(y.name)===low(o.vendor))){S.M.vendor=vend().slice();S.M.vendor.push({name:o.vendor,phone:o.phone});ch=true}
  if(ch)await saveMq();
}
async function saveMq(){const d={};['site','location','material','brand','vendor'].forEach(x=>{if(S.M[x])d[x]=S.M[x]});try{await S.db.doc('masters/main').update(d)}catch(e){await S.db.doc('masters/main').set(S.M)}}
async function reqAct(a,r){
  if(a==='rqv'){
    if(r.type==='delete'){const v=S.V.find(x=>x.no===r.no);showHtml('<div class="mu">Request to DELETE this voucher</div>'+(v?vSum(v)+vwPhotos(v.photos):'<div>Voucher not found (already deleted?)</div>'));ibPhFill();return}
    showHtml('<div class="mu">'+(r.type==='edit'?'Requested NEW version of '+E(r.no)+' (current total ₹ '+R(r.oldTotal)+')':'New voucher – number is given on approval')+' · by '+E(pName(r.byId||r.by,r.byName))+'</div>'+vSum(r.data)+vwPhotos((r.data||{}).photos));ibPhFill();return;
  }
  if(a==='rqe'){
    const o=clone(r.data);
    if(r.type==='add'){o.no=null;o.by=r.byName;o.byId=r.byId}else{const v=S.V.find(x=>x.no===r.no);if(!v)return note('Voucher '+r.no+' no longer exists – reject this request',1);o.by=v.by;o.byId=v.byId}
    S.cur=o;S.reqId=r.id;S.photos=[];S.tok++;go('form');loadPh(o.photos);return;
  }
  if(a==='rqr'){
    const x=await dlg('<b>Reject request</b><label>Reason (the requester will see it)</label><input>');if(x===null)return;
    try{await S.db.collection('requests').doc(r.id).update({status:'rejected',note:x[0]||'',decidedBy:S.me.name,decidedTs:Date.now()});note('Rejected')}catch(e){note('Failed: '+(e.code||e.message),1)}
    return;
  }
  if(a==='rqa'){
    try{
      if(r.type==='delete'){
        const v=S.V.find(x=>x.no===r.no);
        if(!(await cf('Approve deletion of '+r.no+'? This cannot be undone.')))return;
        if(v){await S.db.collection('vouchers').doc(r.no).delete();for(const p of v.photos||[]){try{await S.db.collection('photos').doc(p.id).delete()}catch(e){}}}
        await S.db.collection('requests').doc(r.id).delete();note('Deleted '+r.no);return;
      }
      const o=clone(r.data),c=calc(o);let no=r.no,by=r.byName,byId=r.byId;
      if(r.type==='add'){no=nextNo();while((await S.db.collection('vouchers').doc(no).get()).exists)no='NC-'+String(+no.slice(3)+1).padStart(4,'0')}
      else{
        const v=S.V.find(x=>x.no===no);if(!v)return note('Voucher '+no+' no longer exists – reject this request',1);
        if((v.ts||0)!==(r.baseTs||0)&&!(await cf('This voucher was changed after the request was made. Overwrite it with the request?')))return;
        by=v.by;byId=v.byId;
      }
      const rec=Object.assign({},o,{no,total:c.total,paid:c.paid,bal:c.bal,status:c.status,by,byId,editedBy:r.byName+' ✔ '+S.me.name,ts:Date.now()});
      await S.db.collection('vouchers').doc(no).set(rec);
      await mastersFrom(o);
      await S.db.collection('requests').doc(r.id).delete();
      note('Approved → '+no);
    }catch(e){note('Approve failed: '+(e.code||e.message),1)}
  }
}
function reqCard(r){
  const when=new Date(r.ts||0).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
  const line=r.type==='delete'?'Delete '+E(r.no)+' · '+E(r.vendor)+' → '+E(sD(r.site))+' · ₹ '+R(r.total):
    r.type==='edit'?'Edit '+E(r.no)+' · '+E(r.vendor)+' → '+E(sD(r.site))+'<br><span class="mu">Total ₹ '+R(r.oldTotal)+' → ₹ '+R(r.total)+' · Paid ₹ '+R(r.oldPaid)+' → ₹ '+R(r.paid)+'</span>':
    'New voucher · '+E(r.vendor)+' → '+E(sD(r.site))+' · ₹ '+R(r.total)+' (paid ₹ '+R(r.paid)+')';
  return'<div class="card" data-rid="'+E(r.id)+'"><div class="row sp"><b>'+reqBadge(r)+'</b><span class="mu" style="flex:0;white-space:nowrap">'+E(pName(r.byId||r.by,r.byName))+' · '+E(when)+'</span></div><div style="margin-top:4px">'+line+'</div>'+
  '<div class="row" style="margin-top:8px"><button data-act="rqv">Review</button><button class="p" data-act="rqa">✔ Approve</button><button class="d" data-act="rqr">✖ Reject</button>'+(r.type!=='delete'?'<button data-act="rqe">Open &amp; edit</button>':'')+'</div></div>';
}
function vReq(){
  const PP=S.preqs.filter(r=>r.status==='pending').sort((a,b)=>(a.ts||0)-(b.ts||0)),PR=S.preqs.filter(r=>r.status==='rejected');
  const P=S.reqs.filter(r=>r.status==='pending').sort((a,b)=>(a.ts||0)-(b.ts||0)),Rj=S.reqs.filter(r=>r.status==='rejected');
  $('#view').innerHTML='<div class="card"><b>✅ Requests waiting for your approval</b><div class="mu">Limited users cannot change real records. Whatever they add, edit or delete arrives here first.</div></div>'+
  (PP.length?'<div class="card"><b>🛒 Purchase order requests</b></div>'+PP.map(preqCard).join(''):'')+(P.length?'<div class="card"><b>🧾 Voucher requests</b></div>'+P.map(reqCard).join(''):'')+(!P.length&&!PP.length?'<div class="card mu">No requests waiting. 🎉</div>':'')+(PR.length?'<div class="card"><b>❌ Rejected orders</b>'+PR.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+preqKind(r)+' '+E(r.no||'')+' · '+E(pName(r.byId||r.by,r.byName))+'<br><span class="mu">'+E(r.note||'')+'</span></span><button class="d" data-act="pqx" data-pid="'+E(r.id)+'" style="flex:0;padding:5px 10px">Remove</button></div>').join('')+'</div>':'')+
  (Rj.length?'<div class="card"><b>❌ Rejected</b>'+Rj.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+reqBadge(r)+' '+E(r.no||'')+' · '+E(r.vendor||'')+' · '+E(pName(r.byId||r.by,r.byName))+'<br><span class="mu">'+E(r.note||'')+'</span></span><button class="d" data-act="rqx" data-rid="'+E(r.id)+'" style="flex:0;padding:5px 10px">Remove</button></div>').join('')+'</div>':'');
}
const PKEYS=[['contacts','Open Contacts (call / message)'],['cclient','See client contacts'],['sites','View site plans, drawings & specifications'],['spec','Enter site specifications (needs admin approval)'],['prog','Update site progress dates & photos'],['task','Allot & verify tasks (senior engineer)'],['lab','Enter daily labour & site expenses'],['claim','Submit expense & petrol claims'],['clappr','Approve / reject staff claims'],['clpay','Pay approved claims (accounts)'],['crx','Record client-paid expenses (claim back from client)'],['ct_c','Add contacts'],['ct_e','Edit contacts'],['ct_d','Delete contacts'],['ms_v','Open Masters (vendor, site, material lists)'],['ms_c','Add to Masters'],['ms_d','Remove from Masters'],['po','Create purchase orders (needs approval)'],['recv','Record goods received (needs verification)'],['add','Add vouchers (goes for approval)'],['edit','Request edits / payments'],['del','Request deletes'],['dsh','See Dashboard'],['ldg','See Ledger'],['rpt','See Reports'],['all','See all vouchers (otherwise only their own)']];
const PX={dsh:p=>!!p.fin,ldg:p=>!!p.fin,rpt:p=>!!p.fin,ck_v:p=>!!p.sites,ck_c:p=>!!p.sites,dr_v:p=>!!p.sites,dr_c:p=>!!p.sites,dr_d:p=>!!p.sites,dwr_v:()=>true,dwr_c:()=>true,gl_v:()=>true,gl_c:()=>true,gl_d:()=>true,st_v:()=>true,st_c:()=>true,st_e:()=>true,st_d:()=>true,ct_c:()=>false,ct_e:()=>false,ct_d:()=>false,ms_v:()=>false,ms_c:()=>false,ms_d:()=>false};
function permFill(p){Object.keys(PX).forEach(k=>{if(p[k]===undefined)p[k]=PX[k](p)});return p}
const pcan=k=>S.role!=='viewer'&&pm(k);
const MAT=[['Vouchers',{v:'all',c:'add',e:'edit',d:'del'},[]],['Orders (PO)',{c:'po'},[['recv','Receive goods']]],['Claims',{c:'claim'},[]],['Labour',{c:'lab'},[]],['Sites & specs',{v:'sites',e:'spec'},[['prog','Update progress']]],['Contacts',{v:'contacts',c:'ct_c',e:'ct_e',d:'ct_d'},[['cclient','Client contacts']]],['Masters (vendor · site · material)',{v:'ms_v',c:'ms_c',d:'ms_d'},[]],['Tasks',{},[['task','Allot & verify']]],['Leave & permission',{},[['lvap','Approve requests']]],['Dashboard',{v:'dsh'},[]],['Ledger',{v:'ldg'},[]],['Reports',{v:'rpt'},[]],['Checklist',{v:'ck_v',c:'ck_c'},[]],['Client report',{v:'dwr_v',c:'dwr_c'},[]],['Gallery',{v:'gl_v',c:'gl_c',d:'gl_d'},[]],['Drawing',{v:'dr_v',c:'dr_c',d:'dr_d'},[]],['Store room',{v:'st_v',c:'st_c',e:'st_e',d:'st_d'},[]]];
const matKeys=()=>{const o=[];MAT.forEach(r=>{Object.values(r[1]).forEach(k=>o.push(k));r[2].forEach(x=>o.push(x[0]))});return o};
function permTable(p,ids){
  const cell=(r,c)=>{const k=r[1][c];return'<td style="text-align:center">'+(k?'<input type="checkbox" style="width:20px;min-height:20px" data-pu="'+E(ids)+'" data-pk="'+k+'"'+(p[k]?' checked':'')+'>':'<span class="mu">–</span>')+'</td>'};
  return'<div class="mu" style="margin-bottom:4px">↔ Swipe the table sideways to see Create · Edit · Delete · Others</div><div class="sc"><table style="min-width:470px;font-size:12px"><tr><th>Module</th><th>Full</th><th>View</th><th>Create</th><th>Edit</th><th>Delete</th><th>Others</th></tr>'+MAT.map(r=>{
    const ks=Object.values(r[1]).concat(r[2].map(x=>x[0])),all=ks.every(k=>p[k]),some=ks.some(k=>p[k]);
    return'<tr><td style="font-weight:600;white-space:normal;min-width:82px;max-width:100px">'+E(r[0])+'</td><td style="text-align:center"><input type="checkbox" style="width:20px;min-height:20px" data-pufull="'+E(ids)+'" data-keys="'+ks.join(',')+'"'+(all?' checked':'')+(some&&!all?' data-part="1"':'')+'></td>'+cell(r,'v')+cell(r,'c')+cell(r,'e')+cell(r,'d')+'<td>'+(r[2].length?r[2].map(x=>'<label style="display:flex;gap:6px;align-items:center;font-weight:normal;font-size:12px;margin:0"><input type="checkbox" style="width:18px;min-height:18px" data-pu="'+E(ids)+'" data-pk="'+x[0]+'"'+(p[x[0]]?' checked':'')+'>'+x[1]+'</label>').join(''):'<span class="mu">–</span>')+'</td></tr>'}).join('')+'</table></div><div class="mu" style="margin-top:6px">Vouchers: <b>View</b> = see everyone’s vouchers (otherwise only their own). Staff <b>Create / Edit / Delete</b> on vouchers, orders and specs go to the admin as requests. A ticked <b>Full</b> turns on every option in that row.</div>'}
function puDraft(ids,keys,val,el){
  const D=S.pdd=S.pdd||{},o=D[ids]=D[ids]||{},card=el.closest('details');
  keys.forEach(k=>{o[k]=val;card.querySelectorAll('[data-pk="'+k+'"]').forEach(c=>c.checked=val)});
  card.querySelectorAll('[data-pufull]').forEach(f=>{const st=f.dataset.keys.split(',').map(k=>{const c=card.querySelector('[data-pk="'+k+'"]');return c?c.checked:false});f.checked=st.every(Boolean);f.indeterminate=!f.checked&&st.some(Boolean)});
  const bar=card.querySelector('.pbar');bar.hidden=false;bar.querySelector('b').textContent=Object.keys(o).length+' change(s) – not saved yet';
}
async function puSave(ids){
  const o=(S.pdd||{})[ids];if(!o)return;const list=ids.split('|'),bak=clone(S.perms);
  list.forEach(i=>{const base=S.perms[i]||(i==='*'?Object.assign({},FB,S.perms['*']||{}):effPerm(i));S.perms[i]=Object.assign({},base,o)});
  try{await savePerms();delete S.pdd[ids];note('Access saved')}catch(e){S.perms=bak;note('Not allowed: '+(e.code||e.message),1);return}
  vUsers(true);
}
function puCancel(ids){if(S.pdd)delete S.pdd[ids];vUsers(true)}
/* v51: access ticks are drafted, saved with the Save bar */
async function togglePermMany(ids,keys,val){
  const list=String(ids).split('|'),bak=clone(S.perms);
  list.forEach(i=>{const base=S.perms[i]||(i==='*'?Object.assign({},FB,S.perms['*']||{}):effPerm(i)),o={};keys.forEach(k=>o[k]=val);S.perms[i]=Object.assign({},base,o)});
  try{await savePerms();note('Saved')}catch(e){S.perms=bak;note('Not allowed: '+(e.code||e.message),1)}
  vUsers();
}
const PRESETS={'Can view':['sites','contacts','dsh','ldg','rpt','all'],'Can edit':PKEYS.map(k=>k[0]),'Contributor':['contacts','sites','spec','prog','lab','claim','po','recv','add','edit'],'Senior Engineer':['contacts','cclient','sites','spec','prog','lab','claim','po','recv','add','edit','task','all'],'Junior Engineer':['contacts','sites','spec','prog','lab','claim','po','recv','add'],'Field Officer':['contacts','sites','prog','lab','claim','recv'],'Site Engineer':['contacts','sites','spec','prog','lab','claim','po','recv','add','edit'],'Site Supervisor':['contacts','sites','prog','lab','claim','recv'],'Jr. Draftsman':['contacts','sites','spec','prog','add'],'CRO':['contacts','cclient','sites','add','edit','task'],'CRE':['contacts','cclient','sites','add','edit'],'General Manager':PKEYS.map(k=>k[0]),'Creative Head':['contacts','cclient','sites','spec','prog','add','edit','task','all'],'Coordinator':['contacts','sites','prog','lab','recv','add','edit','task','all'],'Office Admin':['contacts','cclient','sites','claim','crx','po','add','edit','dsh','ldg','rpt','all'],'Accountant':['contacts','cclient','sites','claim','clpay','crx','po','add','edit','dsh','ldg','rpt','all'],'Claims Approver':['contacts','sites','claim','clappr','all'],'Manager':PKEYS.map(k=>k[0]),'Admin':PKEYS.map(k=>k[0]),'View only':['sites','contacts','dsh','ldg','rpt','all'],'Client (approvals only)':[],'Custom':[]};
const LVD={'Can view':'Viewer Access – can only view. Editing, uploading, deleting and saving are blocked.','Can edit':'Editor Access – can view, edit, modify, upload and save content and approve entries. Users, access and sharing stay with the Admin.','Contributor':'Contributor Access – can add records, upload photos, submit expenses and update site information. Cannot delete existing content; edits go to the Admin for approval.'};
const ACLN={'Can view':'Viewer','Can edit':'Editor','Contributor':'Contributor'};
const JOBR=['Site Engineer','Site Supervisor','Jr. Draftsman','CRO','CRE','Manager','General Manager','Creative Head','Coordinator','Office Admin'];
const jrMine=()=>{const t=S.perm&&S.perm._t;return JOBR.includes(t)?t:''};
const aidOf=h=>'AC-'+String(h||'0000000000').slice(0,8).toUpperCase();
const GP=new Set(['vouchers','po','sites','sprog','sitespec','masters','vcred','vpay','cbill','cprof','sbud','stx','sti','contacts','users','claims','ctr','cvar']);
const uLinkOf=h=>APP_URL+'#access='+aidOf(h);
function lvName(t){return ACLN[lvOf(t)]||''}
function accUpd(){
  try{
    const w=$('#who');if(!w||!S.me)return;let b=$('#accb'),i=$('#acci');
    if(!b){w.insertAdjacentHTML('afterend','<small id="acci" style="display:block"></small>');const nb=document.querySelector('.brand b');if(nb)nb.insertAdjacentHTML('afterend',' <span id="accb" style="display:inline-block;font-size:10px;font-weight:800;letter-spacing:.4px;padding:2px 7px;border-radius:99px;color:#fff;vertical-align:middle;white-space:nowrap"></span>');b=$('#accb');i=$('#acci')}
    if(!b)return;const t=S.perm&&S.perm._t,lv=S.role==='admin'?'Admin':S.role==='viewer'?'Viewer':lvName(t)||'';
    const unk=!S.me.id&&!S.me.h&&S.role!=='admin';
    const txt=unk?'LOGIN NOT IDENTIFIED':lv==='Admin'?'ADMIN':lv==='Editor'?'EDITOR ACCESS':lv==='Viewer'?'VIEWER ACCESS':lv==='Contributor'?'CONTRIBUTOR ACCESS':'ROLE · '+String(t||'Limited').toUpperCase();
    b.textContent=txt;b.style.background=lv==='Admin'||lv==='Editor'?'var(--ac,#1b6b3a)':lv==='Viewer'?'#6b7280':'var(--or,#c2640c)';
    const id=aidOf(S.me.h||S.me.id);
    if(unk){i.textContent='Ask the Admin to share this app to your own Claude e-mail (Contributor)';b.style.background='var(--rd,#b91c1c)';return}
    i.textContent=(jrMine()?jrMine()+' · ':'')+(lv==='Editor'?'Editor Access ID: ':lv==='Viewer'?'VIEW ONLY · Access ID: ':'Access ID: ')+id;
  }catch(e){}
}
function lkCheck(){
  if(S.lkChk||!S.me||!S.me.h||S.role==='admin')return;S.lkChk=1;
  try{const m=/[#&?]access=(AC-[0-9A-F]{8})/i.exec((location.hash||'')+'');if(m&&m[1].toUpperCase()!==aidOf(S.me.h))dlg('<b>⚠ This link belongs to another user</b><br><br>You are signed in as <b>'+E(S.me.email||S.me.name)+'</b>. Your access follows <b>your own sign-in only</b> – a link cannot give or change permissions. Ask the Admin for your own link.')}catch(e){}
}
const lvOf=t=>t==='Can edit'?'Can edit':(t==='Can view'||t==='View only')?'Can view':t==='Contributor'?'Contributor':'';
const presetPerm=n=>{const o=Object.fromEntries(PKEYS.map(k=>[k[0],false]));(PRESETS[n]||[]).forEach(k=>o[k]=true);o._t=n;return o};
async function ehash(e){e='nc|'+String(e||'').trim().toLowerCase();try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(e));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24)}catch(_){let h=5381;for(const c of e)h=((h<<5)+h+c.charCodeAt(0))>>>0;return'f'+h.toString(36)}}
async function loadProf(){try{const ids=S.users.map(u=>u.id);if(S.uapi&&ids.length){S.prof=await S.uapi.profiles(ids)||{};for(const u of S.users){const em=(S.prof[u.id]||{}).email;if(!u.h&&em)u.h=await ehash(em)}if(S.tab==='users')vUsers()}}catch(e){}}
const APP_URL='https://claude.ai/artifact/3g7QGRX9QZa6WDisB4Rg2n';
function uInvText(em,nm,lv,lk){return'Hi'+(nm?' '+nm:'')+',\nYou have been added to the *Nachiyar Construction Site & Accounts* app.\n'+(lv?'\n*Your access level: '+(ACLN[lv]||lv)+' Access*\n'+LVD[lv].replace(/^[^–]*– /,'')+'\n':'')+'\n1) Open your personal link: '+(lk||APP_URL)+'\n2) Sign in to Claude with this e-mail: *'+em+'*\n3) The app opens with your menu.\n\nIf it says *View only* or you cannot save, tell me – your access needs to be changed.'}
async function uInvite(em,nm,lv0){
  const hh=await ehash(em),lv=lv0||lvOf((S.perms['e:'+hh]||{})._t),shr=lv==='Can view'?'Can view':lv==='Can edit'?'Contributor (or Editor if they should also manage users and sharing)':'Contributor / Can contribute';
  const lk=uLinkOf(hh),t=uInvText(em,nm,lv,lk),d=ovx('<b>📲 Invite message</b><div class="mu" style="margin-top:4px"><b>Access level: '+E(ACLN[lv]?ACLN[lv]+' Access':'Custom role')+' · ID '+E(aidOf(hh))+'</b><br>Send this to '+E(nm||em)+'. The person must sign in to Claude with <b>'+E(em)+'</b>.</div><textarea rows="9" readonly onclick="this.select()" style="margin-top:8px">'+E(t)+'</textarea><a class="fb" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t)+'" style="display:block;margin-top:8px">💬 Send on WhatsApp</a><button id="ui_cp" style="width:100%;margin-top:8px">📋 Copy text</button><button id="ui_cl" style="width:100%;margin-top:8px">🔗 Copy Link</button><div class="note" style="margin-top:8px"><b>Also needed (once, on a computer):</b> App → Share → invite this e-mail at this level: <b>'+E(lv?shr:'Contributor / Can contribute')+'</b>.</div>','Close',()=>true);
  d.querySelector('#ui_cl').onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText(lk):Promise.reject()).then(()=>note('Link copied')).catch(()=>note(lk,1))};
  d.querySelector('#ui_cp').onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>note('Copied')).catch(()=>{d.querySelector('textarea').select();note('Select & copy the text',1)})};
}
async function savePerms(){await S.db.doc('access/perms').set({map:S.perms})}
function vUsers(force){
  if(!force&&((document.activeElement&&/^ua_/.test(document.activeElement.id||''))||(S.pdd&&Object.keys(S.pdd).length)))return;
  {const op={};document.querySelectorAll('details[data-uid]').forEach(d=>{if(d.open)op[d.dataset.uid]=1});S.uopen=op}
  const used=new Set(S.inv.map(i=>i.h)),rows=[{ids:['*'],name:'Default – everyone not listed below',def:1}];
  S.inv.forEach(i=>{const u=S.users.find(x=>x.h===i.h);rows.push({ids:['e:'+i.h].concat(u?[u.id]:[]),name:i.name||i.em,em:i.em,joined:!!u,inv:i})});
  S.users.filter(u=>u.id!==S.me.id&&!used.has(u.h)).forEach(u=>{const p=S.prof[u.id]||{};rows.push({ids:[u.id],uid:u.id,name:S.nm[u.id]||(u.name&&u.name!=='User'?u.name:p.name)||'Unnamed',em:p.email||'',joined:true})});
  const ro='<option value="">— choose role —</option>'+Object.keys(PRESETS).map(n=>'<option>'+n+'</option>').join('');
  $('#view').innerHTML='<div class="card"><b>👥 Users & access</b><div class="mu" style="margin-top:4px">Add each person by their e-mail, pick a role, and fine-tune the ticks. They sign in with <b>their own Claude account on that e-mail</b> – there is no separate password here. Then <b>invite the same e-mail from the app’s Share menu</b> (see the steps below). You always have full access. Real vouchers can be changed only by you; others send requests.</div></div>'+
  '<details class="gsec" open><summary><b>📘 How to give a person access (3 steps)</b></summary><div style="padding:6px 13px 13px"><div class="st"><b>1.</b> Below → <b>Add user</b> (e-mail + role). This sets what they see inside the app.</div><div class="st"><b>2.</b> On a <b>computer or laptop</b> (claude.ai in a browser or Claude Desktop – the phone app cannot change sharing): open this app → <b>Share</b> → type the same e-mail → <b>Invite</b> → choose the level that lets them <b>add data</b> (Contributor / Can contribute). “Can view” = they can only look, nothing saves.</div><div class="st"><b>3.</b> Send them the <b>📲 Invite message</b> (WhatsApp). They open the link and sign in to Claude with that e-mail.</div><div class="mu">If a person sees <b>View only</b> in the app header, step 2 was missed or set to “Can view”. Each person needs their own Claude account.</div></div></details>'+
  '<div class="card"><b>➕ Add user</b><label>Login e-mail</label><input id="ua_em" type="email" inputmode="email" autocomplete="off" placeholder="engineer@gmail.com"><label>Name</label><input id="ua_nm" placeholder="e.g. Karthik (site engineer)"><label>Access permission (required)</label><select id="ua_lv"><option value="Can view">Viewer Access</option><option value="Can edit">Editor Access</option><option value="Contributor" selected>Contributor Access</option></select><div class="mu" id="ua_ld" style="margin-top:4px">'+E(LVD['Contributor'])+'</div><label>Role (optional – overrides the ticks of the level)</label><select id="ua_rl"><option value="">— use the access level —</option>'+Object.keys(PRESETS).filter(n=>!LVD[n]).map(n=>'<option>'+n+'</option>').join('')+'</select><button class="p" data-act="uadd" style="margin-top:10px;width:100%">🔗 Add user &amp; Generate Sharing Link</button></div>'+
  rows.map(r=>{
    const p=Object.assign({},FB,S.perms['*']||{}),mix=r.ids.filter(i=>i!=='*').map(i=>S.perms[i]||{});mix.forEach(m=>Object.assign(p,m));
    permFill(p);const off=p._off===true,ids=r.ids.join('|'),mk=matKeys(),n=mk.filter(k=>p[k]).length;
    return'<div class="card"><div class="row sp"><b>'+E(r.name)+'</b>'+(r.def?'':'<span class="b '+(off?'po-cancelled':r.joined?'po-verified':'po-pending')+'" style="flex:0;white-space:nowrap">'+(off?'Disabled':r.joined?'Active':'Not signed in yet')+'</span>')+'</div>'+
    (r.em?'<div class="mu">'+E(r.em)+'</div>':'')+(r.uid?(()=>{const l=(S.att||[]).filter(a=>(a.uid||String(a.id||'').slice(11))===r.uid).sort((a,b)=>String(b.date||b.id).localeCompare(String(a.date||a.id)))[0];if(!l)return'<div class="mu">ID …'+E(r.uid.slice(-4))+' · no site visit yet</div>';const v=(l.visits||[]).slice().sort((a,b)=>b.in-a.in)[0];return'<div class="mu">ID …'+E(r.uid.slice(-4))+' · last seen '+E(dmy(l.date||String(l.id).slice(0,10)))+(v?' at '+E(sD(v.site))+' '+E(attTm(v.in)):'')+'</div>'})():'')+(r.def?'':'<div class="mu">Access level: <b>'+E(lvName(p._t)||'Custom')+'</b> · Role: <b>'+E(p._t||'Custom')+'</b></div><label style="margin-top:6px">Change access level (saved instantly, no new invite)</label><select data-ur="'+E(ids)+'" data-lvl="1"><option value="">— choose level —</option>'+['Can view','Can edit','Contributor'].map(n=>'<option value="'+n+'"'+(lvOf(p._t)===n?' selected':'')+'>'+ACLN[n]+' Access</option>').join('')+'</select><label style="margin-top:6px">Or pick a detailed role</label><select data-ur="'+E(ids)+'" style="margin-top:6px">'+ro+'</select>')+
    '<details class="gsec" data-uid="'+E(ids)+'"'+(S.uopen&&S.uopen[ids]?' open':'')+'><summary><b>Access ('+n+' of '+mk.length+' on)</b></summary><div style="padding:6px 13px 13px">'+permTable(p,ids)+'<div class="pbar" hidden style="position:sticky;bottom:72px;z-index:5;background:var(--card);border:2px solid var(--ac);border-radius:12px;padding:8px 10px;margin-top:10px;box-shadow:var(--sh)"><b style="display:block;margin-bottom:6px"></b><div class="row"><button class="p" data-act="pusave" data-ids="'+E(ids)+'">💾 Save access</button><button data-act="pucancel" data-ids="'+E(ids)+'">Cancel</button></div></div></div></details>'+
    (r.def?'':'<div class="row" style="margin-top:8px">'+(r.uid?'<button data-act="unm" data-id="'+E(r.uid)+'">✏️ Set name</button>':'')+'<button data-act="uoff" data-ids="'+E(ids)+'">'+(off?'✔ Enable access':'⛔ Disable access')+'</button><button class="d" data-act="udel" data-ids="'+E(ids)+'">🗑 Remove</button></div>'+(r.em?'<div class="mu" style="margin-top:6px">Access ID: <b>'+E(aidOf(r.inv?r.inv.h:''))+'</b> · Link: <b>'+(p._lk===false?'Deactivated':'Active')+'</b><br><span style="word-break:break-all">'+E(uLinkOf(r.inv?r.inv.h:''))+'</span></div><div class="row" style="margin-top:6px"><button data-act="ulc" data-h="'+E(r.inv?r.inv.h:'')+'">🔗 Copy Link</button><button data-act="ulk" data-ids="'+E(ids)+'">'+(p._lk===false?'✔ Activate link':'⛔ Deactivate link')+'</button></div><div class="row" style="margin-top:6px"><button data-act="uinv" data-em="'+E(r.em)+'" data-nm="'+E(r.name)+'">📲 Invite message</button></div>':''))+'</div>';
  }).join('');
}
async function togglePerm(ids,k,val){
  const list=String(ids).split('|'),bak=clone(S.perms);
  list.forEach(i=>{const base=S.perms[i]||(i==='*'?Object.assign({},FB,S.perms['*']||{}):effPerm(i));S.perms[i]=Object.assign({},base,{[k]:val})});
  try{await savePerms();note('Saved')}catch(e){S.perms=bak;note('Not allowed: '+(e.code||e.message),1)}
}
async function uAdd(){
  const em=($('#ua_em').value||'').trim().toLowerCase(),nm=($('#ua_nm').value||'').trim(),lv=$('#ua_lv').value,rl=$('#ua_rl').value||lv;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return note('Enter a valid e-mail address',1);
  const h=await ehash(em);if(S.inv.some(i=>i.h===h))return note('This e-mail is already added',1);
  try{S.perms['e:'+h]=presetPerm(rl);await savePerms();await S.db.collection('invites').doc(h).set({h,em,name:nm,lvl:lvOf(rl),ts:Date.now(),by:S.me.name});note('User added as '+(lvOf(rl)||rl)+'. Now invite '+em+' (see the message)');uInvite(em,nm,lvOf(rl))}
  catch(e){delete S.perms['e:'+h];note('Could not add: '+(e.code||e.message),1)}
  vUsers();
}
async function uNm(id){
  if(!isRA())return note('Only the Admin can set names',1);
  const r=await dlg('<b>✏️ Set name</b><div class="mu">This name is shown in tasks, reports and lists for this staff member.</div><label>Name</label><input value="'+E(S.nm[id]||'').replace(/"/g,'&quot;')+'">');
  if(r===null)return;const n=(r[0]||'').trim().slice(0,40);if(!n)return note('Type the name first',1);
  const bak=S.nm;S.nm=Object.assign({},S.nm,{[id]:n});
  try{await S.db.doc('access/names').set({map:S.nm});note('Name saved: '+n)}catch(e){S.nm=bak;note('Could not save: '+(e.code||e.message),1)}
  if(S.tab==='users')vUsers(true);else render();
}
async function uRole(ids,role){
  if(!role)return;const list=ids.split('|'),bak=clone(S.perms);
  list.forEach(i=>{const off=(S.perms[i]||{})._off===true;S.perms[i]=Object.assign(presetPerm(role),off?{_off:true}:{})});
  try{await savePerms();for(const i of list)if(i.startsWith('e:'))S.db.collection('invites').doc(i.slice(2)).update({lvl:lvOf(role)}).catch(()=>{});note((LVD[role]?'Access level set: ':'Role set: ')+role+(LVD[role]?' – no new invite needed':''))}catch(e){S.perms=bak;note('Not allowed: '+(e.code||e.message),1)}vUsers(true);
}
async function uLk(ids){
  if(!isRA())return note('Only the Admin can change links',1);
  const list=ids.split('|'),bak=clone(S.perms),off=!list.some(i=>(S.perms[i]||{})._lk===false);
  list.forEach(i=>{const b=S.perms[i]||effPerm(i);S.perms[i]=Object.assign({},b,{_lk:off?false:true})});
  try{await savePerms();note(off?'Link deactivated – this user is blocked':'Link activated')}catch(e){S.perms=bak;note('Not allowed: '+(e.code||e.message),1)}vUsers(true);
}
async function uOff(ids){
  const list=ids.split('|'),bak=clone(S.perms),off=!list.some(i=>(S.perms[i]||{})._off===true);
  list.forEach(i=>{const b=S.perms[i]||effPerm(i);S.perms[i]=Object.assign({},b,{_off:off})});
  try{await savePerms();note(off?'Access disabled':'Access enabled')}catch(e){S.perms=bak;note('Not allowed: '+(e.code||e.message),1)}vUsers(true);
}
async function uDel(ids){
  if(!(await cf('Remove this user and their access settings?')))return;
  const list=ids.split('|'),bak=clone(S.perms);
  try{list.forEach(i=>{delete S.perms[i]});await savePerms();for(const i of list){if(i.startsWith('e:'))await S.db.collection('invites').doc(i.slice(2)).delete();else if(i!=='*'){await S.db.collection('users').doc(i).delete();S.users=S.users.filter(u=>u.id!==i)}}note('User removed')}catch(e){S.perms=bak;note('Not allowed: '+(e.code||e.message),1)}vUsers();
}

