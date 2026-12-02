/* ================= CONTACTS ================= */
const CGRP=[['labour','👷 Labour'],['client','🤝 Clients'],['staff','🧑‍💼 Staff'],['vendor','🏪 Vendors'],['service','🧰 Service providers & others']];
const CROLE={labour:['Labour contractor / Mestri','Mason','Helper','Carpenter','Painter','Plumber','Electrician','Bar bender','Other'],client:['Owner','Family member','Representative','Other'],staff:['Site Engineer','Supervisor','Office Staff','Accountant','Other'],vendor:['Material supplier','Transport / Lorry','Machinery / JCB','Other'],service:['Soil test lab','Engineer / Consultant','Surveyor','Architect / Designer','Lawyer / Legal','Electrician (outside)','Other']};
function intl(x){let d=String(x||'').replace(/[^\d+]/g,'');if(!d)return'';if(d[0]==='+')return d.slice(1).replace(/\D/g,'');d=d.replace(/^0+/,'');return d.length===10?'91'+d:d}
function cLinks(c,msg){
  const m=encodeURIComponent(msg||''),p=intl(c.phone),w=intl(c.wa||c.phone);
  return{tel:p?'tel:+'+p:'',sms:p?'sms:+'+p+(msg?'?body='+m:''):'',wa:w?'https://wa.me/'+w+(msg?'?text='+m:''):'',mail:c.email?'mailto:'+c.email+(msg?'?body='+m:''):''};
}

/* Contacts = Masters (clients=sites, vendors, contractors) + Users (staff) + manually added; auto-merged */
function cnAll(){
  const real=(S.cn||[]).slice(),used=new Set(),out=[];
  const find=(g,id,name,site)=>{const k=lk_(name);let c=real.find(x=>!used.has(x.id)&&x.id===id);
    if(!c)c=real.find(x=>!used.has(x.id)&&x.group===g&&lk_(x.name)===k);
    if(!c&&g==='client'&&site)c=real.find(x=>!used.has(x.id)&&x.group==='client'&&lk_(x.site)===lk_(site));return c};
  const mk=(g,name,base)=>{name=String(name||'').trim();if(!name)return;const id='m_'+g+'_'+skey(name),o=find(g,id,name,base.site);
    const rec=Object.assign({role:'',phone:'',phone2:'',wa:'',email:'',site:'',address:'',notes:''},base);
    if(o){used.add(o.id);Object.keys(o).forEach(k=>{if(o[k]!==''&&o[k]!=null)rec[k]=o[k]})}
    rec.id=o?o.id:id;rec.group=g;rec.auto=1;rec.name=(o&&!/^m_/.test(String(o.id))&&o.name)?o.name:name;rec.mkey=id;out.push(rec)};
  try{(S.M.site||[]).forEach(n=>mk('client',n,{site:n,role:'Owner',address:siteLoc(n)||''}))}catch(e){}
  try{conts().forEach(c=>mk('labour',c.name,{phone:c.phone||'',role:c.desig||'Labour contractor / Mestri',notes:(c.sites&&c.sites.length?'Sites: '+c.sites.join(', '):'')}))}catch(e){}
  try{vend().forEach(v=>mk('vendor',v.name,{phone:v.phone||'',role:v.company||'Material supplier',address:[v.addr,v.loc].filter(Boolean).join(', ')}))}catch(e){}
  try{const seen=new Set();(S.inv||[]).forEach(i=>{const n=i.name||i.em;if(n){seen.add(i.h);mk('staff',n,{email:i.em||'',role:i.lvl==='admin'?'Admin':'Staff'})}});
    (S.users||[]).filter(u=>u.id!==(S.me&&S.me.id)&&!seen.has(u.h)).forEach(u=>{const n=(S.nm||{})[u.id]||((S.prof||{})[u.id]||{}).name||(u.name&&u.name!=='User'?u.name:'');if(n)mk('staff',n,{email:((S.prof||{})[u.id]||{}).email||'',role:'Staff'})})}catch(e){}
  const ph10=x=>String(x||'').replace(/\D/g,'').slice(-10);
  real.forEach(c=>{if(used.has(c.id))return;const k=lk_(c.name),p=ph10(c.phone);
    if(out.some(o=>o.group===c.group&&((k&&lk_(o.name)===k)||(p.length===10&&ph10(o.phone)===p&&lk_(o.site||'')===lk_(c.site||'')))))return;out.push(c)});
  return out;
}
const cVisible=()=>cnAll().filter(c=>isA()||c.group!=='client'||pm('cclient'));
function vContacts(){
  const C=S.cc;
  if(C.form)return cnForm();
  if(C.sel){const c=cnAll().find(x=>x.id===C.sel);if(c&&(isA()||c.group!=='client'||pm('cclient'))){$('#view').innerHTML=cDetail(c);return}C.sel=null}
  const vis=cVisible(),grps=CGRP.filter(g=>isA()||g[0]!=='client'||pm('cclient'));
  if(!grps.some(g=>g[0]===C.grp))C.grp=grps[0][0];
  const sites=[...new Set(vis.map(c=>c.site).filter(Boolean))].sort(),q=low(C.q);
  const L=vis.filter(c=>c.group===C.grp&&(!C.site||c.site===C.site)&&(!q||low([c.name,c.role,c.phone,c.site,c.email].join(' ')).includes(q))).sort((a,b)=>a.name.localeCompare(b.name));
  $('#view').innerHTML='<div class="card"><div class="row sp"><b>📇 Contacts</b>'+(pm('ct_c')?'<button class="p" data-act="cnew" style="flex:0;white-space:nowrap">➕ Add</button>':'')+'</div>'+
  '<div class="row" style="margin-top:8px">'+grps.map(g=>'<button data-act="cgrp" data-g="'+g[0]+'" class="'+(C.grp===g[0]?'p':'')+'">'+g[1]+' ('+vis.filter(c=>c.group===g[0]).length+')</button>').join('')+'</div>'+
  '<input id="cq" placeholder="🔎 Search name / role / phone" value="'+E(C.q)+'" style="margin-top:8px"><label>Site</label><select data-cf2="site"><option value="">All sites</option>'+sites.map(x=>'<option value="'+E(x)+'"'+(C.site===x?' selected':'')+'>'+E(siteLbl(x))+'</option>').join('')+'</select>'+
  ((pm('ct_c')||isA())?'<div class="row" style="margin-top:8px">'+(pm('ct_c')?'<button data-act="cpaste">📋 Paste from Excel</button>':'')+(isA()?'<button data-act="ccsv">⬇ Excel (CSV)</button>':'')+'</div>':'')+'</div>'+
  (L.length?L.map(c=>{const k=cLinks(c,'');return'<div class="card" data-cid="'+E(c.id)+'"><div class="row sp" style="flex-wrap:nowrap"><div style="flex:3;min-width:0"><b>'+E(c.name)+'</b><div class="mu">'+E(c.role||'')+(c.site?' · '+E(sD(c.site)):'')+'</div><div>'+E(c.phone||'')+'</div></div><div class="row" style="flex:0;flex-wrap:nowrap">'+(k.tel?'<a href="'+E(k.tel)+'" target="_blank" rel="noopener"><button class="g" style="padding:10px 12px">📞</button></a>':'')+(k.wa?'<a href="'+E(k.wa)+'" target="_blank" rel="noopener"><button class="g" style="padding:10px 12px">🟢</button></a>':'')+'<button data-act="copen" style="padding:10px 12px">›</button></div></div></div>'}).join(''):'<div class="card mu">No contacts here yet.'+(isA()?' Tap ➕ Add.':'')+'</div>');
}
function cDetail(c){
  const k=cLinks(c,S.cc.msg),A=isA();
  const btn=(h,cls,ic,t,key)=>h?'<a data-cl="'+key+'" href="'+E(h)+'" target="_blank" rel="noopener" style="flex:1;min-width:46%"><button class="'+cls+'" style="width:100%;padding:14px 8px;font-size:15px">'+ic+' '+t+'</button></a>':'<button disabled style="flex:1;min-width:46%;padding:14px 8px;opacity:.4">'+ic+' '+t+'</button>';
  const grp=CGRP.find(g=>g[0]===c.group);
  return'<div class="card"><button data-act="cback" style="margin-bottom:8px">◀ Back</button><div style="font-size:19px;font-weight:bold">'+E(c.name)+'</div><div class="mu">'+E(grp?grp[1]:'')+(c.role?' · '+E(c.role):'')+'</div>'+
  '<div class="tot">'+(c.phone?'<div class="tl"><span>📞 Phone</span><b>'+E(c.phone)+'</b></div>':'')+(c.phone2?'<div class="tl"><span>📞 Alternate</span><b>'+E(c.phone2)+'</b></div>':'')+(c.wa?'<div class="tl"><span>🟢 WhatsApp</span><b>'+E(c.wa)+'</b></div>':'')+(c.email?'<div class="tl"><span>✉️ Email</span><b style="word-break:break-all;text-align:right">'+E(c.email)+'</b></div>':'')+(c.site?'<div class="tl"><span>🏗 Site</span><b>'+E(sD(c.site))+'</b></div>':'')+(c.address?'<div class="tl"><span>📍 Address</span><b style="text-align:right">'+E(c.address)+'</b></div>':'')+'</div>'+(c.notes?'<div class="mu" style="margin-top:6px">'+E(c.notes)+'</div>':'')+
  '<label>Message (optional – used for SMS, WhatsApp and Email)</label><textarea id="cmsg" rows="2" placeholder="Type a message…">'+E(S.cc.msg)+'</textarea></div>'+
  '<div class="card"><b>Contact</b><div class="row" style="margin-top:8px">'+btn(k.tel,'g','📞','Call','tel')+btn(k.sms,'','💬','Message','sms')+btn(k.wa,'g','🟢','WhatsApp','wa')+btn(k.mail,'','✉️','Email','mail')+'</div>'+
  '<div class="row" style="margin-top:8px">'+(c.phone?'<button data-act="ccopy" data-v="'+E(c.phone)+'">📋 Copy number</button>':'')+(c.email?'<button data-act="ccopy" data-v="'+E(c.email)+'">📋 Copy email</button>':'')+(c.site&&pm('sites')?'<button data-act="cgosite">🏗 Open site</button>':'')+'</div>'+
  '<div class="mu" style="margin-top:6px">If a button does nothing in this view, use “Copy number” and paste it into your phone.</div></div>'+
  ((pm('ct_e')||pm('ct_d'))?'<div class="row" style="margin-top:9px">'+(pm('ct_e')?'<button data-act="cedit">✏️ Edit</button>':'')+(pm('ct_d')?'<button class="d" data-act="cdel">Delete</button>':'')+'</div>':'');
}
function cnForm(){
  const v=S.cc.form,f=(id,l,t,x)=>'<div><label>'+l+'</label><input id="cn_'+id+'" '+(t?'type="'+t+'" ':'')+'value="'+E(x==null?'':x)+'"></div>';
  const roles=CROLE[v.group]||[];
  $('#view').innerHTML='<div class="card" id="cnfm"><div class="sec">'+(v.id?'Edit contact':'New contact')+'</div><div class="g2"><div><label>Group</label><select id="cn_group" data-cgsel>'+CGRP.map(g=>'<option value="'+g[0]+'"'+(v.group===g[0]?' selected':'')+'>'+g[1]+'</option>').join('')+'</select></div><div><label>Role</label><select id="cn_role">'+roles.map(r=>'<option'+(r===v.role?' selected':'')+'>'+r+'</option>').join('')+'</select></div></div>'+
  (v.auto&&/^m_/.test(String(v.id||''))?'<div><label>Name (from Masters / Users – change it there)</label><input id="cn_name" value="'+E(v.name)+'" readonly style="opacity:.7"></div>':f('name','Name','',v.name))+'<div class="g2">'+f('phone','Phone','tel',v.phone)+f('phone2','Alternate phone','tel',v.phone2)+'</div>'+f('wa','WhatsApp number (if different)','tel',v.wa)+f('email','Email','email',v.email)+
  '<label>Site (optional)</label>'+cbx('site','','cn_site',v.site,'Choose or type')+f('address','Address','',v.address)+'<label>Notes</label><textarea id="cn_notes" rows="2">'+E(v.notes||'')+'</textarea>'+
  '<div class="row" style="margin-top:12px"><button class="p" data-act="csave">💾 Save</button><button data-act="cfcancel">Cancel</button></div></div>';
}
function cCollect(){const g=id=>(($('#cn_'+id)||{}).value||'').trim();return{group:g('group'),role:g('role'),name:g('name'),phone:g('phone'),phone2:g('phone2'),wa:g('wa'),email:g('email'),site:g('site'),address:g('address'),notes:g('notes')}}
async function cSave(){
  if(S.saving||!(S.cc.form&&S.cc.form.id?pm('ct_e'):pm('ct_c')))return;
  const o=cCollect(),v=S.cc.form;
  if(!o.name)return note('Name is required',1);
  if(!o.phone&&!o.email&&!(v&&v.auto))return note('Enter a phone number or an email',1);
  for(const k of ['phone','phone2','wa']){if(o[k]&&intl(o[k]).length<10)return note('Check the phone number ('+o[k]+')',1)}
  if(o.email&&!/^\S+@\S+\.\S+$/.test(o.email))return note('Check the email address',1);
  if(!v.id){const k=lk_(o.name),p=String(o.phone||'').replace(/\D/g,'').slice(-10),dup=cnAll().find(c=>c.group===o.group&&((k&&lk_(c.name)===k)||(p.length===10&&String(c.phone||'').replace(/\D/g,'').slice(-10)===p)));
    if(dup){S.cc.form=null;S.cc.sel=dup.id;S.cc.grp=dup.group;vContacts();return note('“'+dup.name+'” already exists – opened it. Use ✏ Edit to change the details.',1)}}
  S.saving=true;
  try{
    const id=v.id||'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    await S.db.collection('contacts').doc(id).set(Object.assign({},o,{id,by:S.me.name,ts:Date.now()}));
    {const rec=Object.assign({},o,{id,by:S.me.name,ts:Date.now()});S.cnLoc=(S.cnLoc||[]).filter(c=>c.id!==id).concat([rec]);S.cn=(S.cn||[]).filter(c=>c.id!==id).concat([rec])}
    let mm='';
    if(!v.id&&['vendor','labour','client'].includes(o.group)){
      const nm=String(o.name).trim(),has=l=>(l||[]).some(x=>low(x.name||x)===low(nm));
      if(!isA())mm=' (ask Admin to add it to Masters too)';
      else try{
        if(o.group==='vendor'&&!has(vend())){S.M.vendor=vend().slice();S.M.vendor.push({name:nm,company:'',loc:'',addr:o.address||'',phone:o.phone||'',gst:''});if(await saveM('vendor'))mm=' – also added to Masters → Vendors'}
        else if(o.group==='labour'&&/contractor|mestri/i.test(o.role||'')&&!has(conts())){S.M.contractor=conts().slice();S.M.contractor.push({name:nm,phone:o.phone||'',desig:'Labour contractor'});if(await saveM('contractor'))mm=' – also added to Masters → Contractors'}
        else if(o.group==='client'&&o.role==='Owner'&&!o.site&&!has(S.M.site)){S.M.site=(S.M.site||[]).concat([nm]);if(await saveM('site'))mm=' – also added to Masters → Sites'}
      }catch(e){}
    }
    S.cc.grp=o.group;S.cc.form=null;S.cc.sel=id;S.cc.msg='';note('Contact saved'+mm);vContacts();
  }catch(e){note('Could not save: '+(e.code||e.message),1)}
  finally{S.saving=false}
}
function cPaste(){
  const g=S.cc.grp,d=document.createElement('div');d.className='ov';
  d.innerHTML='<div class="card" style="max-width:520px"><b>Paste contacts – '+E((CGRP.find(x=>x[0]===g)||[])[1])+'</b><div class="mu">One per line. Columns: Name, Role, Phone, Site, Email (tab or comma separated).</div><textarea id="cpst" rows="9" style="margin-top:6px"></textarea><div class="row" style="margin-top:10px"><button class="p" id="cpok">Add</button><button id="cpno">Cancel</button></div></div>';
  document.body.appendChild(d);d.querySelector('#cpno').onclick=()=>d.remove();
  d.querySelector('#cpok').onclick=async()=>{
    const rows=d.querySelector('#cpst').value.split(/\r?\n/).filter(l=>l.trim()).map(l=>{const c=l.includes('\t')?l.split('\t'):l.split(',');return{name:(c[0]||'').trim(),role:(c[1]||'').trim(),phone:(c[2]||'').trim(),site:(c[3]||'').trim(),email:(c[4]||'').trim()}}).filter(r=>r.name&&!/^name$/i.test(r.name)&&(r.phone||r.email));
    d.remove();if(!rows.length)return note('No valid rows (need a name and a phone)',1);
    try{let n=0;for(const r of rows){const id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)+n++;await S.db.collection('contacts').doc(id).set(Object.assign({group:g,wa:'',phone2:'',address:'',notes:''},r,{id,by:S.me.name,ts:Date.now()+n}))}note(rows.length+' contact(s) added')}
    catch(e){note('Failed: '+(e.code||e.message),1)}
  };
}
async function cCsv(){
  if(!S.dl)return note('Download not available here',1);
  const data='﻿'+[['Group','Name','Role','Phone','Alternate','WhatsApp','Email','Site','Address','Notes']].concat(cnAll().sort((a,b)=>a.group.localeCompare(b.group)||a.name.localeCompare(b.name)).map(c=>[c.group,c.name,c.role,c.phone,c.phone2,c.wa,c.email,c.site,c.address,c.notes])).map(r=>r.map(x=>'"'+String(x||'').replace(/"/g,'""')+'"').join(',')).join('\n');
  try{await S.dl.save({filename:'contacts_'+today()+'.csv',data})}catch(e){if(e.code!=='declined')note('Download failed: '+(e.code||e.message),1)}
}

