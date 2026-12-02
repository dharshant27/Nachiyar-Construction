/* ===== E-mail approvals ===== */
function mailDlg(to,sub,body,okTxt,onSent){
  const href='mailto:'+encodeURIComponent(to||'')+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body);
  const d=ovx('<b>✉️ E-mail</b><div class="mu">Tap <b>Open mail app</b> – your mail app opens with everything filled. If it does not open, copy the text below.</div><label>To</label><input id="ml_to" value="'+E(to||'')+'" placeholder="client@example.com"><label>Subject</label><input id="ml_sub" value="'+E(sub)+'"><label>Message</label><textarea id="ml_b" rows="9">'+E(body)+'</textarea><a id="ml_a" class="p" target="_blank" rel="noopener" href="'+href+'" style="display:block;text-align:center;padding:12px;border-radius:12px;background:var(--ac);color:#1b2330;font-weight:700;text-decoration:none;margin-top:8px">✉️ Open mail app</a><button id="ml_cp" style="width:100%;margin-top:6px">📋 Copy message</button>',okTxt||'Done',async()=>{try{if(onSent)await onSent()}catch(e){}return true});
  const upd=()=>{const t=d.querySelector('#ml_to').value.trim(),s=d.querySelector('#ml_sub').value,b=d.querySelector('#ml_b').value;d.querySelector('#ml_a').href='mailto:'+encodeURIComponent(t)+'?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(b)};
  ['#ml_to','#ml_sub','#ml_b'].forEach(q=>d.querySelector(q).addEventListener('input',upd));
  d.querySelector('#ml_cp').onclick=async()=>{try{await navigator.clipboard.writeText(d.querySelector('#ml_sub').value+'\n\n'+d.querySelector('#ml_b').value);note('Copied')}catch(e){d.querySelector('#ml_b').select();note('Select the text and copy',1)}};
  return d;
}
function emApprovalBody(x,isQ){
  const co=(S.cp&&S.cp.name)||'Nachiyar Construction',ref=String(x.id||'').slice(-6).toUpperCase();
  if(isQ){const t=quTotal(x);return'Dear '+(x.client||'Sir / Madam')+',\n\nPlease find our quotation for '+(x.title||'')+(x.site?' ('+x.site+')':'')+'.\n\n'+t.L.slice(0,12).map(i=>'- '+i.d+': '+f1(i.q,2)+' '+i.u+' x '+R(i.r)).join('\n')+'\n\nSub-total: Rs '+R(t.sub)+(num(x.gst)>0?'\nGST '+num(x.gst)+'%: Rs '+R(t.gs):'')+'\nTOTAL: Rs '+R(t.tot)+(x.valid?'\nValid till: '+dFmt(x.valid):'')+'\n\n(The detailed quotation PDF is attached.)\n\nPlease reply to this e-mail with:\nAPPROVED\nor\nCHANGES: <what you want changed>\nor\nREJECTED\n\nRef: '+ref+' (please keep this Ref in your reply)\n\nRegards,\n'+chMe()+'\n'+co}
  return'Dear '+(x.client||'Sir / Madam')+',\n\nWe need your approval for the following:\n\nItem: '+(x.type||'')+' – '+(x.title||'')+(x.site?'\nSite: '+sD(x.site):'')+(num(x.amt)>0?'\nAmount: Rs '+R(num(x.amt)):'')+(x.desc?'\nDetails: '+x.desc:'')+'\n\nPlease reply to this e-mail with:\nAPPROVED\nor\nCHANGES: <what you want changed>\nor\nREJECTED\n\nRef: '+ref+' (please keep this Ref in your reply)\n\nRegards,\n'+chMe()+'\n'+co;
}

async function rgAct(a,b){
  if(S.role==='viewer')return;
  const key=b.dataset.k,c=RGC[key];if(!c)return;const col=S.db.collection(c.col),x=(S.rg[key]||[]).find(q=>q.id===b.dataset.id);
  const done=m=>{note(m);setTimeout(()=>{if(S.tab===c.tab)vReg(key)},250)};
  const form=(t,o,ok)=>ovx('<b>'+t+'</b><div style="max-height:60vh;overflow:auto">'+c.f.map(f=>rgField(key,f,o?o[f[0]]:(f[2]==='date'&&f[0]!=='due'&&f[0]!=='expiry'&&f[0]!=='fu'&&f[0]!=='wtill'&&f[0]!=='valid'?today():(f[2]==='site'?RGV[key].site:''))) ).join('')+'</div>',ok,async d=>{
    const v={};c.f.forEach(f=>{v[f[0]]=(d.querySelector('#rgf_'+f[0])||{}).value||''});if(key==='capr'){v.cemail=String(v.cemail).trim().toLowerCase();v.ch=v.cemail?await ehash(v.cemail):''}if(!String(v[c.req]).trim()){note('Please fill: '+c.f.find(f=>f[0]===c.req)[1],1);return false}
    try{if(o){await col.doc(o.id).update(v);done('Saved')}else{const id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);await col.doc(id).set(Object.assign({id,status:c.st[0],by:S.me.id,byName:chMe(),ts:Date.now(),trail:[{s:c.st[0],by:chMe(),ts:Date.now()}]},v));done('Added')}}catch(e){note('Could not save: '+(e.code||e.message),1);return false}return true});
  if(a==='rgadd'){if(key==='quot'){quEdit(null,{site:(RGV.quot||{}).site||''});return}form('Add – '+c.nm,null,'Add');return}
  if(!x)return;
  if(a==='rgedit'){if(!rgCan(x))return;if(key==='quot'){quEdit(x);return}form('Edit – '+c.nm,x,'Save');return}
  if(a==='rgdel'){if(!rgCan(x))return;if(!(await cf('Delete this entry?')))return;try{await col.doc(x.id).delete();done('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}return}
  if(a==='rgcl'){if(key!=='capr'||!x||!S.me.h||x.ch!==S.me.h)return;const v=b.dataset.v;
    const go2=async nt=>{try{await col.doc(x.id).update({status:v,cnote:nt||'',via:'In app (client)',cby:S.me.name||'Client',cts:Date.now(),trail:(x.trail||[]).concat([{s:v,by:'Client: '+(S.me.name||''),ts:Date.now(),n:nt||''}])});done(v==='approved'?'Approved – thank you':'Sent to Nachiyar Construction')}catch(e){note('Could not save: '+(e.code||e.message),1)}};
    if(v==='approved'){if(await cf('Approve this item?'))go2('');return}
    ovx('<b>What should be changed?</b><textarea id="rgc_n" rows="4" placeholder="Write the changes you want"></textarea>','Send',async d=>{const t=(d.querySelector('#rgc_n')||{}).value||'';if(!t.trim()){note('Please write what to change',1);return false}await go2(t.trim());return true});return}
  if(a==='rgem'){const isQ=key==='quot',ref=String(x.id||'').slice(-6).toUpperCase(),sub=(isQ?'Quotation':'Approval needed')+' ['+ref+'] '+(x.type?x.type+' – ':'')+(x.title||'')+(x.site?' ('+x.site+')':'');
    mailDlg(x.cemail||'',sub,emApprovalBody(x,isQ),'Mark as sent',async()=>{const u=isQ?(x.status==='draft'?{status:'sent'}:{}):(x.sent?{}:{sent:today()});if(Object.keys(u).length)await col.doc(x.id).update(Object.assign(u,{trail:(x.trail||[]).concat([{s:u.status||x.status,by:chMe(),ts:Date.now(),n:'E-mail sent'}]).slice(-30)}));note('Marked as sent')});return}
  if(a==='rgrp'){const isQ=key==='quot',opts=isQ?[['accepted','✅ Accepted / approved'],['sent','✏ Changes asked (still open)'],['rejected','❌ Rejected']]:[['approved','✅ Approved'],['changes asked','✏ Changes asked'],['rejected','❌ Rejected']];
    ovx('<b>📥 Record e-mail reply</b><div class="mu">'+E(c.tl(x))+'</div><label>What did they reply?</label><select id="rp_s">'+opts.map(o=>'<option value="'+o[0]+'">'+o[1]+'</option>').join('')+'</select><label>Reply date</label><input type="date" id="rp_d" value="'+today()+'"><label>Their words (paste the e-mail text, or a short note)</label><textarea id="rp_n" rows="4" placeholder="e.g. Approved. Please go ahead. – Mr X"></textarea>','Save',async d=>{const st=d.querySelector('#rp_s').value,n=d.querySelector('#rp_n').value.trim(),dt=d.querySelector('#rp_d').value||today();
      try{await col.doc(x.id).update({status:st,via:'Email',cnote:n,cby:x.client||'',cdate:dt,trail:(x.trail||[]).concat([{s:st,by:chMe(),ts:Date.now(),n:'E-mail reply'+(n?': '+n.slice(0,200):'')}]).slice(-30)});done('Reply recorded');return true}catch(e){note('Could not save: '+(e.code||e.message),1);return false}});return}
  if(a==='rgdn'){if(!x)return;try{await col.doc(x.id).update({status:'done',trail:(x.trail||[]).concat([{s:'done',by:chMe(),ts:Date.now(),n:''}]).slice(-30)});done('Marked done')}catch(e){note('Could not update: '+(e.code||e.message),1)}return}
  if(a==='rgqp'){await quPdf(x);return}
  if(a==='rgqw'){const w=intl(x.phone);window.open('https://wa.me/'+w+'?text='+encodeURIComponent(quWa(x)),'_blank');if(x.status==='draft')try{await col.doc(x.id).update({status:'sent',trail:(x.trail||[]).concat([{s:'sent',by:chMe(),ts:Date.now(),n:'WhatsApp'}]).slice(-30)})}catch(e){}return}
  if(a==='rgqs'){let t=quScopeTxt(x);if(S.smp){note('AI is writing the scope…');const o=await aiCall(sm=>sm('Write a clear scope of work for a residential construction quotation (Madurai, India). Use short numbered points covering what is included and what is excluded, in English followed by a 2-line Tamil summary. Use only the items given – do not invent quantities.\nProject: '+(x.title||'')+'\nItems:\n'+(x.items||''),{cache:false}));if(o&&o.text)t=o.text}
    try{await col.doc(x.id).update({scope:t});done('Scope written – open ✏ Edit to adjust')}catch(e){note('Could not save: '+(e.code||e.message),1)}return}
  if(a==='rgtu'){window.open('https://wa.me/?text='+encodeURIComponent(x.body||''),'_blank');return}
  if(a==='rgwa'){const ph=String(x.phone||'').replace(/\D/g,''),w=ph?(ph.length===10?'91'+ph:ph):'',t='*Nachiyar Construction – Approval request*\nSite: '+(x.site||'-')+'\nItem: '+(x.type||'')+' – '+(x.title||'')+(x.amt?'\nAmount: ₹ '+x.amt:'')+(x.desc?'\nDetails: '+x.desc:'')+'\n\nPlease reply:\n*APPROVED* – to confirm\n*CHANGES: <what to change>* – if you want changes\nRef: '+(x.id||'').slice(-6);window.open('https://wa.me/'+w+'?text='+encodeURIComponent(t),'_blank');if(x.status==='sent'&&!x.sent)try{await col.doc(x.id).update({sent:today()})}catch(e){}return}
  if(a==='rgst'){ovx('<b>Update status</b><div class="mu">'+E(c.tl(x))+'</div><label>New status</label><select id="rg_s">'+c.st.map(s=>'<option'+(s===x.status?' selected':'')+'>'+E(s)+'</option>').join('')+'</select><label>Note (optional)</label><input id="rg_n">','Update',async d=>{const s=d.querySelector('#rg_s').value,n=d.querySelector('#rg_n').value.trim();try{await col.doc(x.id).update({status:s,trail:(x.trail||[]).concat([{s,by:chMe(),ts:Date.now(),n}]).slice(-30)});done('Updated')}catch(e){note('Could not update: '+(e.code||e.message),1);return false}return true})}
}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset)return;
  if(t.dataset.cbs!==undefined){CB.site=t.value;if(S.tab==='cbill')vCbill()}
  if(t.dataset.sfs!==undefined){SF.site=t.value;CB.site=t.value;if(S.tab==='sflow')vSflow()}
  else if(t.dataset.rgf){const k=t.dataset.k;RGV[k]=RGV[k]||{site:'',st:'act'};RGV[k][t.dataset.rgf]=t.value;if(RGC[k]&&S.tab===RGC[k].tab)vReg(k)}});
/* ---- Gantt bars ---- */
function ganttHtml(st){
  const T=today(),ds=[T];st.forEach(s=>[s.pf,s.pt,s.as,s.ae].forEach(x=>{if(dOk(x))ds.push(x)}));if(ds.length<2)return'';
  ds.sort();const mn=ds[0],mx=ds[ds.length-1],sp=Math.max(1,dDays(mn,mx)),pos=d=>(dDays(mn,d)/sp*100).toFixed(2),wd=(a,b)=>Math.max(1.2,(dDays(a,b)/sp*100)).toFixed(2);
  let h='<div class="card"><b>📅 Timeline</b><div class="mu">Blue = planned · Green = actual · Red = running late. Red line = today. '+dFmt(mn)+' → '+dFmt(mx)+'</div>',last='';
  st.slice(0,80).forEach(s=>{if(s.site!==last){last=s.site;h+='<div style="margin-top:10px"><b>'+E(sD(s.site))+'</b></div>'}
    const late=(s.as&&!s.ae&&s.pt&&T>s.pt)||(s.ae&&s.pt&&s.ae>s.pt);
    h+='<div style="margin-top:6px;font-size:.85em">'+E(s.n)+'</div><div style="position:relative;height:20px;background:rgba(128,128,128,.12);border-radius:4px">'+
    (dOk(s.pf)&&dOk(s.pt)?'<div style="position:absolute;top:2px;height:7px;left:'+pos(s.pf)+'%;width:'+wd(s.pf,s.pt)+'%;background:#5b8def;border-radius:3px"></div>':'')+
    (dOk(s.as)?'<div style="position:absolute;top:11px;height:7px;left:'+pos(s.as)+'%;width:'+wd(s.as,s.ae||T)+'%;background:'+(late?'#d32f2f':'#2e7d32')+';border-radius:3px"></div>':'')+
    '<div style="position:absolute;top:0;bottom:0;left:'+pos(T)+'%;width:2px;background:#d32f2f"></div></div>'});
  return h+'</div>';
}

