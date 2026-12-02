/* ================= FORM ================= */
function itemRow(i){
  i=i||{};
  return'<div class="it"><div class="row">'+cbx('material','n','',i.n,'Material')+'<button class="d" data-act="rm" style="flex:0">✕</button></div>'+
  '<div class="g3"><div><label>Unit</label><select class="u">'+UNITS.map(u=>'<option'+(u===i.u?' selected':'')+'>'+u+'</option>').join('')+'</select></div>'+
  '<div><label>Qty</label><input class="q" type="number" min="0" step="any" inputmode="decimal" value="'+E(i.q==null?'':i.q)+'"></div>'+
  '<div><label>Rate ₹</label><input class="r" type="number" min="0" step="any" inputmode="decimal" value="'+E(i.r==null?'':i.r)+'"></div></div>'+
  '<div class="g2"><div><label>Brand</label>'+cbx('brand','b2','',i.b,'')+'</div><div><label>Amount ₹</label><input class="a" readonly></div></div></div>';
}
function payRow(p){
  p=p||{d:today(),a:'',m:'Cash',ref:''};
  return'<div class="it" data-pf="'+E(p.pf||'')+'" data-pu="'+E(p.pu||'')+'" data-pn="'+E(p.pn||'')+'" data-sent="'+E(p.sent||'')+'"><div class="g2"><div><label>Date</label><input class="pd" type="date" value="'+E(p.d)+'"></div><div><label>Amount ₹</label><input class="pa" type="number" min="0" step="any" inputmode="decimal" value="'+E(p.a)+'"></div></div>'+
  '<div class="g2"><div><label>Mode</label><select class="pm">'+MODES.map(m=>'<option'+(m===p.m?' selected':'')+'>'+m+'</option>').join('')+'</select></div><div><label>Ref / UPI / Cheque no</label><input class="pr" value="'+E(p.ref)+'"></div></div>'+
  '<div class="ppx" style="margin-top:8px"><label class="btn g" style="display:inline-block;padding:8px 12px;border:1px dashed var(--bd,#999);border-radius:10px;cursor:pointer">📎 Payment screenshot / PDF (bank / UPI)<input type="file" class="ppf" accept="image/*,application/pdf" hidden></label> <span class="mu pps"></span><div class="ppt"></div></div>'+
  '<div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="p" data-act="paysend" style="flex:1">📲 Send to vendor WhatsApp</button><button class="d" data-act="rm">Remove payment</button></div></div>';
}
const PPC={};
function payMsg(o,p){
  const c=calc(o);
  return'*NACHIYAR CONSTRUCTION – Payment sent*\n'+(o.no?'Voucher: '+o.no+'\n':'')+'Vendor: '+(o.vendor||'-')+'\nSite: '+(o.site||'-')+(o.bill?'\nBill: '+o.bill:'')+'\n\n*Amount paid: Rs '+R(p.a)+'*\nDate: '+p.d+'\nMode: '+p.m+(p.ref?'\nRef / UTR: '+p.ref:'')+'\n\nVoucher total: Rs '+R(c.total)+'\nPaid so far: Rs '+R(c.paid)+'\n*Balance: Rs '+R(c.bal)+'*\n\nThank you.';
}
async function payGetImg(id){
  if(!id)return null;if(PPC[id])return PPC[id];
  try{const sn=await S.db.collection('photos').doc(id).get();if(sn.exists){PPC[id]=sn.data().data;return PPC[id]}}catch(e){}
  return null;
}
async function payThumb(row){
  const id=row.dataset.pf,t=row.querySelector('.ppt'),st=row.querySelector('.pps');if(!t)return;
  if(!id&&row.dataset.pu){st.textContent='✔ PDF attached';t.innerHTML='<a href="'+E(row.dataset.pu)+'" target="_blank" rel="noopener">📄 '+E(row.dataset.pn||'payment.pdf')+'</a> <button class="g" data-act="paypfx" style="padding:4px 10px;min-height:32px">✖ Remove</button>';return}
  if(!id){t.innerHTML='';st.textContent=row.dataset.sent?'✔ Sent to vendor':'';return}
  st.textContent='✔ Screenshot attached'+(row.dataset.sent?' · ✔ Sent '+new Date(+row.dataset.sent).toLocaleDateString():'');
  const d=await payGetImg(id);
  t.innerHTML=d?'<img src="'+d+'" alt="payment proof" style="max-width:110px;max-height:110px;border-radius:8px;margin-top:6px"> <button class="g" data-act="paypfx" style="padding:4px 10px;min-height:32px">✖ Remove</button>':'<span class="mu">Screenshot saved (preview unavailable)</span>';
}
async function payProof(inp){
  const row=inp.closest('.it'),st=row.querySelector('.pps'),f=inp.files[0];try{inp.value=''}catch(_){}
  if(!f)return;
  if(S.payBusy)return note('Please wait – a screenshot is uploading',1);
  S.payBusy=true;
  try{
    if(/pdf/i.test(f.type||'')||/\.pdf$/i.test(f.name||'')){st.style.color='';st.textContent='⬆ Uploading PDF…';const r=await proofUpload(f);row.dataset.pf='';row.dataset.pu=r.pu;row.dataset.pn=r.pn;payThumb(row);note('PDF attached – remember to Save the voucher');return}
    st.style.color='';st.textContent='⏳ Preparing screenshot…';
    const d=await shrink(f),id=phNewId(),o=collect(),
      p={d:row.querySelector('.pd').value,a:row.querySelector('.pa').value,m:row.querySelector('.pm').value,ref:row.querySelector('.pr').value.trim()};
    st.textContent='⬆ Uploading '+Math.round(d.length/1024)+' KB…';
    await phSet(S.db.collection('photos').doc(id),{data:d,by:S.me.name,ts:Date.now(),kind:'payproof',voucher:o.no||'',vendor:o.vendor||'',amount:p.a,date:p.d,mode:p.m,ref:p.ref,name:String(f.name||'').slice(0,80)});
    PPC[id]=d;row.dataset.pf=id;payThumb(row);note('Screenshot attached – remember to Save the voucher');
    if(num(p.a)>0)paySend(row);
  }catch(x){st.style.color='var(--rd)';st.textContent='✖ '+(x.message||'Upload failed')+' – choose the screenshot again'}
  finally{S.payBusy=false}
}
async function paySend(row){
  const o=collect(),p={d:row.querySelector('.pd').value,a:row.querySelector('.pa').value,m:row.querySelector('.pm').value,ref:row.querySelector('.pr').value.trim()};
  if(!(num(p.a)>0))return note('Enter the payment amount first',1);
  if(!o.vendor)return note('Choose the vendor first',1);
  let ph=o.phone;if(!ph){const vn=vend().find(v=>low(v.name)===low(o.vendor));ph=vn&&vn.phone||''}
  const to=intl(ph),t=payMsg(o,p),img=await payGetImg(row.dataset.pf),bl=img?dataBlob(img):null;
  const d=document.createElement('div');d.className='ov';
  d.innerHTML='<div class="card" style="max-width:520px"><b>Send payment details to '+E(o.vendor)+'</b><div class="mu">'+(to?'WhatsApp: +'+E(to):'⚠ No phone number for this vendor – you will pick the contact in WhatsApp')+'</div>'+
    (img?'<img src="'+img+'" alt="" style="max-width:100%;max-height:200px;border-radius:8px;margin-top:6px">':'<div class="mu" style="color:var(--or);margin-top:6px">No screenshot attached – only the text will be sent</div>')+
    '<label>Message</label><textarea id="ps_t" rows="9">'+E(t)+'</textarea>'+
    (bl&&navigator.canShare&&navigator.share?'<button class="p" id="ps_1" style="width:100%;margin-top:8px">📲 Send screenshot + details (choose WhatsApp)</button>':'')+
    '<a id="ps_2" class="btn" target="_blank" rel="noopener" href="https://wa.me/'+(to?E(to):'')+'?text='+encodeURIComponent(t)+'" style="display:block;text-align:center;margin-top:8px;padding:10px;border:1px solid var(--bd,#999);border-radius:10px">💬 Open vendor WhatsApp (text)</a>'+
    (bl?'<button id="ps_3" style="width:100%;margin-top:8px">⬇ Save screenshot to phone (to attach manually)</button>':'')+
    '<button id="ps_4" style="width:100%;margin-top:8px">Close</button></div>';
  document.body.appendChild(d);
  const mark=()=>{row.dataset.sent=String(Date.now());payThumb(row)};
  d.querySelector('#ps_4').onclick=()=>d.remove();
  const ta=d.querySelector('#ps_t');
  ta.oninput=()=>{d.querySelector('#ps_2').href='https://wa.me/'+to+'?text='+encodeURIComponent(ta.value)};
  d.querySelector('#ps_2').onclick=()=>{mark();note('WhatsApp opened – attach the saved screenshot if needed')};
  const b1=d.querySelector('#ps_1');
  if(b1)b1.onclick=async()=>{try{const fl=new File([bl],'payment_'+(o.no||'proof')+'.jpg',{type:bl.type||'image/jpeg'});if(!navigator.canShare({files:[fl]}))throw 0;await navigator.share({files:[fl],text:ta.value});mark();d.remove();note('Shared – confirm it went to '+o.vendor)}catch(e){if(e&&e.name==='AbortError')return;note('Sharing not supported here – use the other two buttons',1)}};
  const b3=d.querySelector('#ps_3');
  if(b3)b3.onclick=async()=>{try{await S.dl.save({filename:'payment_'+(o.no||'proof')+'_'+p.d+'.jpg',data:bl});note('Saved – attach it in the WhatsApp chat')}catch(e){if(e.code!=='declined')note('Save failed: '+(e.code||e.message),1)}};
}
function addPay(){$('#pays').insertAdjacentHTML('beforeend',payRow());upd()}
function payThumbs(){$$('#pays .it').forEach(r=>{if(r.dataset.pf||r.dataset.pu||r.dataset.sent)payThumb(r)})}
function vForm(){
  const v=S.cur||{no:isA()?nextNo():'',date:today(),items:[{}],pays:[]};
  const f=(k,l,t)=>'<div><label>'+l+'</label><input id="f_'+k+'" '+(t?'type="'+t+'" ':'')+(t==='number'?'min="0" step="any" inputmode="decimal" ':'')+'value="'+E(v[k]==null?'':v[k])+'"></div>';
  const items=v.items&&v.items.length?v.items:[{}];
  $('#view').innerHTML='<div class="card" id="fm">'+(isA()?(S.reqId?'<div class="mu" style="color:var(--or)">Reviewing a request – saving applies it and removes the request.</div>':''):'<div class="mu" style="color:var(--or)">Your entry is sent to the admin for approval before it becomes a real voucher.</div>')+
  '<div class="sec">1. Voucher &amp; Site</div>'+
  '<div class="g2"><div><label>Voucher No</label><input id="f_no" readonly placeholder="Given on approval" value="'+E(v.no||(isA()?nextNo():''))+'"></div>'+f('date','Date','date')+'</div>'+
  '<div class="g2"><div><label>Site</label>'+cbx('site','','f_site',v.site,'Choose or type')+'</div><div><label>Location</label>'+cbx('location','','f_location',v.location,'Choose or type')+'</div></div>'+
  '<div class="g2"><div><label>Vendor</label>'+cbx('vendor','','f_vendor',v.vendor,'Choose or type')+'</div>'+f('phone','Vendor Phone')+'</div>'+
  '<div class="g2">'+f('bill','Vendor Bill / Invoice No')+f('supervisor','Supervisor')+'</div>'+
  '<div class="sec">2. Materials</div><div id="items">'+items.map(itemRow).join('')+'</div>'+
  '<button class="g" data-act="addI" style="margin-top:8px;width:100%">＋ Add Material</button><button class="p" data-act="bscan" style="margin-top:8px;width:100%">📷 Scan bill with AI (auto-fill materials)</button>'+
  '<div class="sec">3. Charges &amp; Transport</div>'+
  '<div class="g3">'+f('disc','Discount ₹','number')+f('gst','GST %','number')+f('tr','Transport ₹','number')+'</div>'+
  '<div class="g3">'+f('ha','Handling ₹','number')+f('ot','Other ₹','number')+f('otn','Other details')+'</div>'+
  '<div class="g2">'+f('vehicle','Vehicle No')+f('driver','Driver')+'</div>'+
  '<div class="tot" id="tot"></div>'+
  '<div class="sec">4. Payments (multiple allowed)</div><div id="pays">'+(v.pays||[]).map(payRow).join('')+'</div>'+
  '<button class="g" data-act="addP" style="margin-top:8px;width:100%">＋ Add Payment</button><div class="tot" id="ptot"></div>'+
  '<div class="sec">5. Receiving &amp; Remarks</div><div class="g2">'+f('ordered','Ordered By')+f('received','Received By')+'</div>'+
  '<label>Remarks</label><textarea id="f_rem" rows="2">'+E(v.rem||'')+'</textarea>'+
  '<div class="sec">6. Photos</div>'+
  '<label for="pf" class="fb">⬆ Upload Photo</label><input id="pf" type="file" accept="image/*" multiple class="fh">'+
  '<div id="phs" class="mu" style="margin:6px 0">Select photos, then press Save.</div><div class="ph" id="ph"></div>'+
  '<div class="row" style="margin-top:12px"><button class="p" data-act="save">'+(isA()?'💾 Save (shared)':'📤 Send for approval')+'</button><button data-act="pdf">📄 PDF</button><button data-act="wa">WhatsApp / Share</button></div></div>';
  drawPh();upd();payThumbs();
}
function collect(){
  const g=id=>(($('#f_'+id)||{}).value||'').trim(),o={};
  FIELDS.forEach(k=>{o[k]=g(k)});
  o.items=$$('#items .it').map(r=>({n:r.querySelector('.n').value.trim(),u:r.querySelector('.u').value,q:r.querySelector('.q').value,r:r.querySelector('.r').value,b:r.querySelector('.b2').value.trim()}));
  o.pays=$$('#pays .it').map(r=>({d:r.querySelector('.pd').value,a:r.querySelector('.pa').value,m:r.querySelector('.pm').value,ref:r.querySelector('.pr').value.trim(),pf:r.dataset.pf||'',pu:r.dataset.pu||'',pn:r.dataset.pn||'',sent:r.dataset.sent||''})).filter(p=>num(p.a)>0);
  o.photos=S.photos.map(p=>({id:p.id}));
  return o;
}
function upd(){
  if(!$('#tot'))return;
  $$('#items .it').forEach(r=>{r.querySelector('.a').value=R(num(r.querySelector('.q').value)*num(r.querySelector('.r').value))});
  const o=collect(),c=calc(o);
  const L=(a,b,x)=>'<div class="tl'+(x?' big':'')+'"><span>'+a+'</span><b>₹ '+R(b)+'</b></div>';
  $('#tot').innerHTML=L('Material total',c.sub)+(num(o.disc)?L('Discount',-num(o.disc)):'')+(num(o.gst)?L('GST '+E(o.gst)+'%',c.gst):'')+L('Transport + Handling + Other',num(o.tr)+num(o.ha)+num(o.ot))+(Math.abs(c.round)>.004?L('Round off',c.round):'')+L('GRAND TOTAL',c.total,1);
  $('#ptot').innerHTML=L('Bill amount',c.total)+L('Paid so far',c.paid)+L(c.bal<0?'ADVANCE / EXCESS PAID':'REMAINING BALANCE',Math.abs(c.bal),1)+'<div class="tl"><span>Status</span><span class="b '+c.status+'">'+c.status+'</span></div>';
  const vb=(isA()||pm('fin'))?vendBal(o.vendor,o.no):null;
  if(vb&&vb.has)$('#ptot').innerHTML+='<div style="border-top:1px dashed var(--ln);margin-top:8px;padding-top:6px">'+L('Old balance (brought forward)',vb.open)+L('Earlier bills pending',vb.other)+L('OVERALL BALANCE with this bill',vb.prev+c.bal,1)+'</div>';
}
/* ---- photos ---- */
function readF(f){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=()=>rej(new Error('Cannot read the file'));r.onload=()=>res(r.result);r.readAsDataURL(f)})}
