/* ================= PURCHASE ORDERS ================= */
const POST={approved:'Ordered',verified:'Received ✔ Verified',billed:'Billed',cancelled:'Cancelled'};
const poVis=()=>(isA()||S.role==='viewer'||pm('all')||pm('recv'))?S.po:S.po.filter(p=>p.byId===S.me.id);
function nextPo(){let n=0;S.po.forEach(p=>{const m=/(\d+)$/.exec(p.no||'');if(m)n=Math.max(n,+m[1])});return'PO-'+String(n+1).padStart(4,'0')}
const poSum=(items,k)=>(items||[]).reduce((t,i)=>t+num(i.q)*num(i.r),0);
const preqKind=r=>r.kind==='recv'?'📦 Goods received':'🛒 New PO';
function poOpen(){S.poForm=true;S.cur=null;go('po')}
function vPO(){
  const mine=S.preqs.filter(r=>r.byId===S.me.id&&!isA());
  const L=poVis().slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
  $('#view').innerHTML='<div class="card"><div class="row sp"><b>🛒 Purchase Orders</b>'+(pm('po')?'<button class="p" data-act="pnew" style="flex:0;white-space:nowrap">➕ New Order</button>':'')+'</div><div class="mu" style="margin-top:4px">Order → Admin approves → Goods received → Admin verifies → Voucher.</div></div>'+
  (isA()&&S.preqs.some(r=>r.status==='pending')?'<div class="card" style="border:2px solid var(--or)"><div class="row sp"><b>⏳ '+S.preqs.filter(r=>r.status==='pending').length+' order request(s) waiting</b><button class="p" data-act="tab" data-t="req" style="flex:0;white-space:nowrap">Review</button></div></div>':'')+
  (mine.length?'<div class="card"><b>📤 My order requests</b>'+mine.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+preqKind(r)+' '+E(r.no||'')+' · '+E((r.data&&r.data.vendor)||'')+'<br><span class="mu">'+(r.status==='rejected'?'❌ Rejected'+(r.note?': '+E(r.note):''):'⏳ Waiting for admin')+'</span></span><button class="d" data-act="pqx" data-pid="'+E(r.id)+'" style="flex:0;padding:5px 10px">'+(r.status==='rejected'?'Dismiss':'Cancel')+'</button></div>').join('')+'</div>':'')+
  (L.length?L.map(p=>{
    const recvPend=S.preqs.some(r=>r.status==='pending'&&r.kind==='recv'&&r.no===p.no);
    return'<div class="card" data-po="'+E(p.no)+'"><div class="row sp"><b>'+E(p.no)+' · '+E(p.date)+(tmS(p.ts)?' · 🕒 '+tmS(p.ts):'')+'</b><span class="b po-'+E(p.status)+'" style="flex:0;white-space:nowrap">'+E(POST[p.status]||p.status)+'</span></div><div>'+E(p.vendor)+' → '+E(sD(p.site))+'</div><div class="mu">'+(p.expected?'Expected '+E(p.expected)+' · ':'')+(p.items||[]).length+' item(s) · by '+E(pName(p.byId||p.by,p.byName))+(recvPend?' · ⏳ received – awaiting verification':'')+(p.voucher?' · Voucher '+E(p.voucher):'')+'</div>'+
    (isA()||pm('fin')?'<div>Estimated ₹ '+R(poSum(p.items))+'</div>':'')+
    '<div class="row" style="margin-top:6px"><button data-act="pview">View</button>'+
    (p.status==='approved'&&!recvPend&&(isA()||pm('recv'))?'<button class="g" data-act="precv">📦 Goods received</button>':'')+
    (p.status==='verified'&&isA()?'<button class="p" data-act="pvou">🧾 Make voucher</button>':'')+
    (isA()&&(p.status==='approved'||p.status==='verified')?'<button class="d" data-act="pcan">Cancel PO</button>':'')+'</div></div>';
  }).join(''):'<div class="card mu">No purchase orders yet.'+(pm('po')?' Tap ➕ New Order.':'')+'</div>');
}
function poTable(items,recv){
  return'<div class="sc"><table><tr><th>Material</th><th class="r">Ordered</th>'+(recv?'<th class="r">Received</th><th class="r">Diff</th>':'')+'<th class="r">Rate</th></tr>'+(items||[]).map((i,x)=>{
    const rq=recv?num(recv.items[x]&&recv.items[x].rq):0,d=rq-num(i.q);
    return'<tr><td>'+E(i.n)+(i.b?' ('+E(i.b)+')':'')+'</td><td class="r">'+E(i.q)+' '+E(i.u)+'</td>'+(recv?'<td class="r">'+rq+'</td><td class="r" style="color:'+(d<0?'var(--rd)':d>0?'var(--or)':'var(--gr)')+'">'+(d>0?'+':'')+Math.round(d*100)/100+'</td>':'')+'<td class="r">'+R(i.r)+'</td></tr>';
  }).join('')+'</table></div>';
}
function poHtml(p){
  const rc=p.recv;
  return'<b>'+E(p.no||'New order')+' · '+E(p.date)+'</b> <span class="b po-'+E(p.status||'pending')+'">'+E(POST[p.status]||'Waiting approval')+'</span><div>'+E(p.vendor)+(p.phone?' · '+E(p.phone):'')+' → '+E(sD(p.site))+(p.location?' ('+E(p.location)+')':'')+'</div><div class="mu">'+(p.expected?'Expected '+E(p.expected)+' · ':'')+'Ordered by '+E(pName(p.byId||p.by,p.byName))+(p.apprBy?' · Approved by '+E(p.apprBy):'')+'</div>'+
  poTable(p.items,rc)+(isA()||pm('fin')?'<div class="tl big"><span>Estimated total</span><b>₹ '+R(poSum(p.items))+'</b></div>':'')+
  (rc?'<div class="mu" style="margin-top:6px">Received by '+E(pName(rc.byId||rc.by,rc.byName))+(rc.chal?' · Challan '+E(rc.chal):'')+(rc.verBy?' · ✔ Verified by '+E(rc.verBy):'')+(rc.note?'<br>Note: '+E(rc.note):'')+'</div>':'')+(p.rem?'<div class="mu">Remarks: '+E(p.rem)+'</div>':'');
}
function poLoadForm(){
  const v=S.cur||{date:today(),items:[{}]};
  const f=(k,l,t)=>'<div><label>'+l+'</label><input id="po_'+k+'" '+(t?'type="'+t+'" ':'')+'value="'+E(v[k]==null?'':v[k])+'"></div>';
  $('#view').innerHTML='<div class="card" id="pfm">'+(isA()?'':'<div class="mu" style="color:var(--or)">Your order is sent to the admin for approval.</div>')+
  '<div class="sec">New Purchase Order</div><div class="g2"><div><label>PO No</label><input readonly value="'+(isA()?nextPo():'Given on approval')+'"></div>'+f('date','Order Date','date')+'</div>'+
  '<div class="g2"><div><label>Site</label>'+cbx('site','','po_site',v.site,'Choose or type')+'</div><div><label>Location</label>'+cbx('location','','po_location',v.location,'Choose or type')+'</div></div>'+
  '<div class="g2"><div><label>Vendor</label>'+cbx('vendor','','po_vendor',v.vendor,'Choose or type')+'</div>'+f('phone','Vendor Phone')+'</div>'+
  f('expected','Expected Delivery','date')+
  '<div class="sec">Materials to order</div><div id="poitems">'+(v.items||[{}]).map(itemRow).join('')+'</div><button class="g" data-act="poaddI" style="margin-top:8px;width:100%">＋ Add Material</button>'+
  '<div class="tot" id="pototal"></div><label>Remarks</label><textarea id="po_rem" rows="2"></textarea>'+
  '<div class="row" style="margin-top:12px"><button class="p" data-act="posave">'+(isA()?'✔ Create & approve order':'📤 Send for approval')+'</button><button data-act="pocancel">Back</button></div></div>';
  poUpd();
}
const vPOForm=poLoadForm;
function poUpd(){
  if(!$('#pfm'))return;
  let t=0;$$('#poitems .it').forEach(r=>{const a=num(r.querySelector('.q').value)*num(r.querySelector('.r').value);r.querySelector('.a').value=R(a);t+=a});
  $('#pototal').innerHTML='<div class="tl big"><span>Estimated total</span><b>₹ '+R(t)+'</b></div>';
}
function poCollect(){
  const g=id=>(($('#po_'+id)||{}).value||'').trim();
  return{date:g('date'),site:g('site'),location:g('location'),vendor:g('vendor'),phone:g('phone'),expected:g('expected'),rem:g('rem'),
    items:$$('#poitems .it').map(r=>({n:r.querySelector('.n').value.trim(),u:r.querySelector('.u').value,q:r.querySelector('.q').value,r:r.querySelector('.r').value,b:r.querySelector('.b2').value.trim()})).filter(i=>i.n||num(i.q))};
}
async function poSave(){
  if(S.saving)return;
  if(!pm('po'))return note('You do not have permission to create orders',1);
  const o=poCollect();
  if(!o.date||!o.site||!o.vendor)return note('Date, Site and Vendor are required',1);
  if(!o.items.length||o.items.some(i=>!i.n||!(num(i.q)>0)))return note('Every material needs a name and a quantity',1);
  S.saving=true;
  try{
    if(isA()){
      let no=nextPo();while((await S.db.collection('po').doc(no).get()).exists)no='PO-'+String(+no.slice(3)+1).padStart(4,'0');
      await S.db.collection('po').doc(no).set(Object.assign({},o,{no,status:'approved',byName:S.me.name,byId:S.me.id,apprBy:S.me.name,apprTs:Date.now(),ts:Date.now()}));
      await mastersFrom(o);note('Order '+no+' created');
    }else{
      await S.db.collection('poreq').doc(rid()).set({kind:'po',status:'pending',data:o,byId:S.me.id,byName:S.me.name,ts:Date.now()});
      note('Order sent to admin for approval');
    }
    S.poForm=false;go('po');
  }catch(e){note('Could not save: '+(e.code||e.message),1)}
  finally{S.saving=false}
}
function recvDlg(p){
  return new Promise(res=>{
    const d=document.createElement('div');d.className='ov';
    d.innerHTML='<div class="card" style="max-width:480px"><b>📦 Goods received – '+E(p.no)+'</b><div class="mu">'+E(p.vendor)+' → '+E(sD(p.site))+'</div>'+
    p.items.map((i,x)=>'<div style="margin-top:8px"><label>'+E(i.n)+' – ordered '+E(i.q)+' '+E(i.u)+'</label><input type="number" min="0" step="any" inputmode="decimal" data-rq="'+x+'" value="'+E(i.q)+'"></div>').join('')+
    '<label>Challan / Bill no</label><input id="rc_ch"><label>Note (damage, shortage…)</label><input id="rc_nt"><div class="row" style="margin-top:10px"><button class="p" id="dok">Submit</button><button id="dno">Cancel</button></div></div>';
    document.body.appendChild(d);
    d.querySelector('#dno').onclick=()=>{d.remove();res(null)};
    d.querySelector('#dok').onclick=()=>{
      const items=[...d.querySelectorAll('[data-rq]')].map(i=>({rq:num(i.value)}));
      const r={items,chal:d.querySelector('#rc_ch').value.trim(),note:d.querySelector('#rc_nt').value.trim()};d.remove();res(r);
    };
  });
}
async function poAct(a,no){
  const p=S.po.find(x=>x.no===no);if(!p)return;
  if(a==='pview'){showHtml(poHtml(p));return}
  try{
    if(a==='precv'){
      if(!(isA()||pm('recv')))return note('No permission',1);
      const r=await recvDlg(p);if(!r)return;
      if(isA()){await S.db.collection('po').doc(no).update({status:'verified',recv:Object.assign(r,{byName:S.me.name,byId:S.me.id,ts:Date.now(),verBy:S.me.name,verTs:Date.now()})});note('Received & verified')}
      else{await S.db.collection('poreq').doc(rid()).set({kind:'recv',no,status:'pending',data:r,byId:S.me.id,byName:S.me.name,ts:Date.now()});note('Sent to admin for verification')}
    }else if(a==='pcan'){
      if(!(await cf('Cancel '+no+'?')))return;
      await S.db.collection('po').doc(no).update({status:'cancelled'});note('Cancelled')
    }else if(a==='pvou'){
      const rc=p.recv||{items:[]};
      S.reqId=null;S.poLink=no;S.photos=[];S.tok++;
      S.cur={no:null,date:today(),site:p.site,location:p.location,vendor:p.vendor,phone:p.phone,ordered:p.byName,received:rc.byName||'',rem:('Against '+no+(rc.chal?' · Challan '+rc.chal:'')+(rc.note?' · '+rc.note:'')),
        items:p.items.map((i,x)=>Object.assign({},i,{q:rc.items[x]?rc.items[x].rq:i.q})).filter(i=>num(i.q)>0),pays:[]};
      go('form');
    }
  }catch(e){note('Failed: '+(e.code||e.message),1)}
}
function preqCard(r){
  const when=new Date(r.ts||0).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
  const d=r.data||{},po=r.kind==='recv'?S.po.find(x=>x.no===r.no):null;
  const line=r.kind==='recv'?'Received against '+E(r.no)+(po?' · '+E(po.vendor):'')+(d.chal?' · Challan '+E(d.chal):'')+(d.note?'<br><span class="mu">'+E(d.note)+'</span>':''):'New order · '+E(d.vendor)+' → '+E(sD(d.site))+' · est ₹ '+R(poSum(d.items));
  return'<div class="card" data-pid="'+E(r.id)+'"><div class="row sp"><b>'+preqKind(r)+'</b><span class="mu" style="flex:0;white-space:nowrap">'+E(pName(r.byId||r.by,r.byName))+' · '+E(when)+'</span></div><div style="margin-top:4px">'+line+'</div><div class="row" style="margin-top:8px"><button data-act="pqv">Review</button><button class="p" data-act="pqa">✔ '+(r.kind==='recv'?'Verify':'Approve')+'</button><button class="d" data-act="pqr">✖ Reject</button></div></div>';
}
async function preqAct(a,r){
  try{
    if(a==='pqv'){
      if(r.kind==='recv'){const p=S.po.find(x=>x.no===r.no);showHtml(p?poHtml(Object.assign({},p,{recv:Object.assign({},r.data,{byName:r.byName})})):'Order not found')}
      else showHtml(poHtml(Object.assign({},r.data,{byName:r.byName})));
    }else if(a==='pqr'){
      const x=await dlg('<b>Reject</b><label>Reason (the requester will see it)</label><input>');if(x===null)return;
      await S.db.collection('poreq').doc(r.id).update({status:'rejected',note:x[0]||'',decidedBy:S.me.name,decidedTs:Date.now()});note('Rejected');
    }else if(a==='pqa'){
      if(r.kind==='recv'){
        const p=S.po.find(x=>x.no===r.no);if(!p||p.status!=='approved')return note('Order is not open for receiving – reject this request',1);
        await S.db.collection('po').doc(r.no).update({status:'verified',recv:Object.assign({},r.data,{byName:r.byName,byId:r.byId,ts:r.ts,verBy:S.me.name,verTs:Date.now()})});
        await S.db.collection('poreq').doc(r.id).delete();note('Verified '+r.no);
      }else{
        let no=nextPo();while((await S.db.collection('po').doc(no).get()).exists)no='PO-'+String(+no.slice(3)+1).padStart(4,'0');
        await S.db.collection('po').doc(no).set(Object.assign({},r.data,{no,status:'approved',byName:r.byName,byId:r.byId,apprBy:S.me.name,apprTs:Date.now(),ts:Date.now()}));
        await mastersFrom(r.data);await S.db.collection('poreq').doc(r.id).delete();note('Approved → '+no);
      }
    }
  }catch(e){note('Failed: '+(e.code||e.message),1)}
}

