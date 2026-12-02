/* ===== Quotation editor: add items one by one, item list, live total, numbered quotes ===== */
S.qi=[];
const quNo=r=>r&&r.qno?'QT-'+String(r.qno).padStart(6,'0'):'Q-'+String((r&&r.id)||'').slice(-5).toUpperCase();
const quNext=()=>(S.rg.quot||[]).reduce((m,r)=>Math.max(m,num(r.qno)),0)+1;
const quClean=t=>String(t||'').replace(/\s*\n\s*/g,' – ').replace(/\|/g,'/').trim();
function quEdit(r,pre){
  const old=r||null,st={ty:(old&&old.qtype)||(pre&&pre.qtype)||SFQT[0],site:(old&&old.site)||(pre&&pre.site)||'',items:old?quItems(old).map(i=>({d:i.d,q:i.q,u:i.u,r:i.r})):[]};
  const o=document.createElement('div');o.id='qe_ov';o.style.cssText='position:fixed;inset:0;z-index:65;background:var(--bg);display:flex;flex-direction:column';
  const v=x=>E(old&&old[x]!=null?old[x]:(x==='valid'?dAdd(today(),30):x==='gst'?'0':''));
  o.innerHTML='<div style="flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-bottom:1px solid var(--ln)"><button id="qe_x" style="flex:0;white-space:nowrap">✕</button><b style="flex:1;text-align:center;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(old?quNo(old):'New quotation')+'</b><button class="p" id="qe_s" style="flex:0;white-space:nowrap">💾 Save</button></div>'+
   '<div style="flex:1;min-height:0;overflow:auto;padding:10px 12px 40px">'+
   '<div class="card"><label>Site</label><select id="qe_site"><option value="">— choose site —</option>'+siteNames().map(n=>'<option value="'+E(n)+'"'+(low(n)===low(st.site)?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select><label>Quotation type</label><select id="qe_ty">'+SFQT.map(t=>'<option'+(t===st.ty?' selected':'')+'>'+E(t)+'</option>').join('')+'</select><label>Title</label><input id="qe_t" value="'+v('title')+'" placeholder="e.g. Villa construction – ground + first floor"><label>Client name</label><input id="qe_c" value="'+v('client')+'"><div class="g2"><div><label>WhatsApp no.</label><input id="qe_p" inputmode="tel" value="'+v('phone')+'"></div><div><label>Valid till</label><input type="date" id="qe_v" value="'+v('valid')+'"></div></div><label>Client e-mail (optional)</label><input id="qe_m" value="'+v('cemail')+'"></div>'+
   '<div class="card"><div class="row sp"><b id="qe_ih">Items</b><button class="p" id="qe_a" style="flex:0;white-space:nowrap">➕ Add item</button></div><div id="qe_il"></div></div>'+
   '<div class="card"><div class="g2"><div><label>GST % (0 if none)</label><input id="qe_g" inputmode="decimal" value="'+v('gst')+'"></div><div></div></div><div id="qe_tt" class="tot" style="margin-top:8px"></div></div>'+
   '<div class="card"><div class="row sp"><b>Scope of work</b><button id="qe_sc" style="flex:0;white-space:nowrap">✨ Auto scope</button></div><div class="mu">Leave empty = written automatically from the items.</div><textarea id="qe_sp" rows="4">'+v('scope')+'</textarea></div>'+
   '<div class="card"><b>Terms &amp; conditions</b><div class="mu">Leave empty = standard terms.</div><textarea id="qe_tm" rows="5">'+v('terms')+'</textarea><button id="qe_tstd" style="margin-top:6px">Fill standard terms to edit</button></div></div>';
  document.body.appendChild(o);const q=s=>o.querySelector(s);
  const paint=()=>{const sub=st.items.reduce((s,i)=>s+i.q*i.r,0),g=num(q('#qe_g').value),gs=sub*g/100;
    q('#qe_ih').textContent='Items ('+st.items.length+')';
    q('#qe_il').innerHTML=st.items.length?st.items.map((i,k)=>'<div data-qi="'+k+'" style="padding:10px 0;border-top:1px solid var(--ln);cursor:pointer"><div class="row sp" style="flex-wrap:nowrap"><b style="min-width:0">'+E(i.d)+'</b><b style="flex:0;white-space:nowrap">₹'+R(i.q*i.r).replace(/\.00$/,'')+'</b></div><div class="mu">'+f1(i.q,2)+' '+E(i.u)+' × ₹'+R(i.r).replace(/\.00$/,'')+'</div></div>').join(''):'<div class="mu" style="margin-top:6px">No items yet. Tap “Add item”.</div>';
    q('#qe_tt').innerHTML='<div class="tl"><span>Subtotal</span><b>₹ '+R(sub)+'</b></div>'+(g>0?'<div class="tl"><span>GST '+g+'%</span><b>₹ '+R(gs)+'</b></div>':'')+'<div class="tl"><span><b>Total</b></span><b>₹ '+R(sub+gs)+'</b></div>'};
  const itemSheet=k=>{const it=k>=0?st.items[k]:{d:'',q:1,u:'sq.ft',r:''},cat=S.qi.slice().sort((a,b)=>String(a.n).localeCompare(b.n));
    const d=ovx('<b>'+(k>=0?'Edit item':'Add item')+'</b><label>Item (from my list)</label><select id="qi_c"><option value="">— Type new / pick from list —</option>'+cat.map((c,i)=>'<option value="'+i+'">'+E(c.n)+' · ₹'+R(c.r).replace(/\.00$/,'')+'/'+E(c.u)+'</option>').join('')+'</select><label>Description</label><textarea id="qi_d" rows="3" placeholder="e.g. GROUND FLOOR PREMIUM">'+E(it.d)+'</textarea><div class="g2"><div><label>Quantity</label><input id="qi_q" inputmode="decimal" value="'+E(it.q)+'"></div><div><label>Unit</label><input id="qi_u" value="'+E(it.u)+'" placeholder="sq.ft / ls / nos"></div></div><label>Rate (INR)</label><input id="qi_r" inputmode="decimal" value="'+E(it.r)+'"><label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="qi_s" style="width:auto;flex:none" checked> Save this item &amp; rate to my list</label>',k>=0?'Save':'Add',async d=>{
      const ds=quClean(d.querySelector('#qi_d').value),qq=num(d.querySelector('#qi_q').value),u=d.querySelector('#qi_u').value.trim().replace(/\|/g,'/'),rr=num(d.querySelector('#qi_r').value);
      if(!ds){note('Enter the description',1);return false}if(!(qq>0)){note('Enter the quantity',1);return false}
      const n={d:ds,q:qq,u,r:rr};if(k>=0)st.items[k]=n;else st.items.push(n);
      if(d.querySelector('#qi_s').checked){try{const id=skey(ds);await S.db.collection('qitm').doc(id).set({id,n:ds,u,r:rr,ts:Date.now()})}catch(e){}}
      paint();return true},[{l:k>=0?'🗑 Remove item':'🗑 Remove from my list',c:'d',f:async d=>{if(k>=0){st.items.splice(k,1);paint();return true}const i=d.querySelector('#qi_c').value;if(i===''){note('Pick an item from the list first',1);return false}try{await S.db.collection('qitm').doc(cat[+i].id).delete();note('Removed from your list')}catch(e){note('Could not remove',1)}return false}}]);
    d.querySelector('#qi_c').onchange=e=>{const c=cat[+e.target.value];if(c){d.querySelector('#qi_d').value=c.n;d.querySelector('#qi_u').value=c.u||'';d.querySelector('#qi_r').value=c.r||''}};};
  const draft=()=>{const sub=st.items.map(i=>i.d+' | '+i.q+' | '+i.u+' | '+i.r).join('\n');return{site:q('#qe_site').value,title:q('#qe_t').value.trim(),client:q('#qe_c').value.trim(),phone:q('#qe_p').value.trim(),cemail:q('#qe_m').value.trim(),valid:q('#qe_v').value,gst:q('#qe_g').value||'0',items:sub,scope:q('#qe_sp').value,terms:q('#qe_tm').value,qtype:q('#qe_ty').value}};
  o.addEventListener('click',async e=>{
    const row=e.target.closest('[data-qi]');if(row){itemSheet(+row.dataset.qi);return}
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='qe_x'){if(!(await cf('Close without saving?')))return;o.remove()}
    else if(b.id==='qe_a')itemSheet(-1);
    else if(b.id==='qe_sc'){const t=draft();if(!t.items)return note('Add items first',1);q('#qe_sp').value=quScopeTxt(t)}
    else if(b.id==='qe_tstd')q('#qe_tm').value=QU_TERMS;
    else if(b.id==='qe_s'){const t=draft();if(!t.site)return note('Choose the site',1);if(!t.title)return note('Please enter the title',1);if(!st.items.length)return note('Add at least one item',1);
      try{if(old)await S.db.collection('rg_quot').doc(old.id).update(t);else{const id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);await S.db.collection('rg_quot').doc(id).set(Object.assign({id,status:'draft',qno:quNext(),by:S.me.id,byName:chMe(),ts:Date.now(),trail:[{s:'draft',by:chMe(),ts:Date.now()}]},t))}
        o.remove();note('Quotation saved');setTimeout(()=>{if(S.tab==='quot')vReg('quot');sfRef()},300)}catch(x){note('Could not save: '+(x.code||x.message),1)}}});
  q('#qe_g').addEventListener('input',paint);paint();
}

