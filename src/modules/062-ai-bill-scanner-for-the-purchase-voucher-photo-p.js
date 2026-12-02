/* ===== AI bill scanner for the purchase voucher: photo / PDF of a shop bill → materials, qty, rate → review → fill the voucher ===== */
const BSV={busy:0};
function bsJson(t){
  t=String(t||'').replace(/```(?:json)?/gi,'');const i=t.indexOf('{');if(i<0)return null;t=t.slice(i);
  try{return JSON.parse(t.slice(0,t.lastIndexOf('}')+1))}catch(e){}
  const k=t.lastIndexOf('},');if(k>0){try{return JSON.parse(t.slice(0,k+1)+']}')}catch(e){}}
  return null;
}
const BS_P=(mats,vends)=>'You read a Indian shop / dealer purchase bill (tax invoice or cash bill) for building materials – hardware, electrical, plumbing, paint, steel, cement etc. – from the attached photo(s). Tamil or English text is possible.\nReturn ONLY one JSON object, no commentary:\n{"vendor":shop name,"phone":phone or "","bill":bill / invoice number,"date":"YYYY-MM-DD" or "","gst":single GST percent applied on the whole bill as a number or 0,"disc":bill discount amount or 0,"tr":transport / freight amount or 0,"ot":other charges or round-off excluded or 0,"total":printed grand total or 0,"note":anything unclear or unusual (short) or "","items":[{"n":material name,"b":brand or "","u":unit,"q":quantity number,"r":rate per unit number,"a":line amount number}]}\nRules: copy only what is printed – never invent or recompute quantities or rates; if a rate is missing but qty and line amount are printed give a = amount and r = 0. One element per bill line, in bill order, keep ALL lines. Material name: short and clear (e.g. "Wire 1.5 sq.mm", "MCB 16A", "PVC elbow 1 inch"); when a line clearly is one of KNOWN MATERIALS use that exact spelling. Unit must be exactly one of: Bag, Nos, Kg, Ton, Cft, Sqft, Litre, Bundle, Load, Feet, Meter, Box (pcs / each / no → Nos; mtr / m → Meter; coil or roll of wire → Nos unless sold by meter). If GST is shown per line already included in the amount, leave gst 0.\nKNOWN MATERIALS: '+mats+'\nKNOWN VENDORS: '+vends+'\n';
function bsOpen(){
  if(!S.smp)return note('AI is not available in this view',1);
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML='<div class="card" style="max-width:520px;width:100%"><b>📷 Scan bill with AI</b><div class="mu" style="margin-top:4px">கடை bill-ஓட photo (அல்லது PDF) எடுங்க. AI பொருட்கள், qty, rate-ஐ படிச்சு voucher-ல நிரப்பும். நீங்க சரிபார்த்து திருத்திய பிறகுதான் voucher-ல போகும்.</div><label>📷 Camera</label><input type="file" id="bs_c" accept="image/*" capture="environment"><label>🖼 Gallery / PDF (பல பக்கங்கள் இருந்தா எல்லாத்தையும்)</label><input type="file" id="bs_f" accept="image/*,application/pdf,.pdf" multiple><label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="bs_a" checked style="width:auto"> Bill photo-வை voucher-ல attach பண்ணு</label><div class="row" style="margin-top:10px"><button class="p" id="bs_ok">Scan</button><button id="bs_no">Cancel</button></div></div>';
  document.body.appendChild(ov);ov.querySelector('#bs_no').onclick=()=>ov.remove();
  ov.querySelector('#bs_ok').onclick=()=>{const fs=[...ov.querySelector('#bs_c').files,...ov.querySelector('#bs_f').files];if(!fs.length)return note('Bill photo தேர்ந்தெடுங்க',1);const at=ov.querySelector('#bs_a').checked;ov.remove();bsRun(fs,at)};
}
async function bsRun(files,attach){
  if(BSV.busy)return note('Scan already running',1);BSV.busy=1;
  const o=document.createElement('div');o.className='ov';o.innerHTML='<div class="card"><b>📷 Reading bill…</b><div id="bs_m" class="mu" style="margin-top:6px">⏳ Preparing photo…</div></div>';document.body.appendChild(o);const m=t=>{const e=o.querySelector('#bs_m');if(e)e.textContent=t};
  try{
    let lim=null;try{lim=S.smp.limits?await S.smp.limits():null}catch(x){}
    if(lim&&lim.images===false)throw Object.assign(new Error('x'),{code:'no_images'});
    const bl=await plAiBlobs(files),mats=(srcL('material')||[]).slice(0,250).join(', '),vends=(srcL('vendor')||[]).slice(0,120).join(', '),res={items:[],note:''};
    for(let i=0;i<bl.length;i+=3){
      m('⏳ AI is reading page '+(i+1)+'–'+Math.min(bl.length,i+3)+' of '+bl.length+'… (20–40 sec)');
      const r=await S.smp(BS_P(mats,vends),{images:bl.slice(i,i+3),modelTier:'complex',cache:false}),j=bsJson(r&&r.text);
      if(!j)continue;
      ['vendor','phone','bill','date'].forEach(k=>{if(!res[k]&&j[k])res[k]=String(j[k])});
      ['gst','disc','tr','ot','total'].forEach(k=>{if(!num(res[k])&&num(j[k]))res[k]=num(j[k])});
      if(j.note)res.note=(res.note?res.note+'; ':'')+j.note;
      (j.items||[]).forEach(z=>{if(z&&z.n)res.items.push(z)});
    }
    o.remove();BSV.busy=0;
    if(!res.items.length)return note('Bill-ல இருந்து items படிக்க முடியல – தெளிவான, நேரான photo-வோட மறுபடி முயற்சி பண்ணுங்க',1);
    bsReview(res,attach?files.filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp)$/i.test(f.name||'')):[]);
  }catch(x){o.remove();BSV.busy=0;note(plAiErr(x),1)}
}
function bsReview(d,photos){
  const UN=['Bag','Nos','Kg','Ton','Cft','Sqft','Litre','Bundle','Load','Feet','Meter','Box'],mk=(z,i)=>{let q=num(z.q),r=num(z.r),a=num(z.a);if(!r&&q&&a)r=Math.round(a/q*100)/100;if(!q&&r&&a)q=Math.round(a/r*100)/100;const u=UN.find(x=>low(x)===low(z.u))||'Nos';return{i,n:String(z.n||''),b:String(z.b||''),u,q,r,on:true}};
  const L=d.items.map(mk),ov=document.createElement('div');ov.className='ov';ov.style.alignItems='flex-start';ov.style.overflow='auto';
  const hf=(k,l,v,t)=>'<div><label>'+l+'</label><input data-bs="h" data-k="'+k+'"'+(t?' type="'+t+'"':'')+' value="'+E(v==null?'':v)+'"></div>';
  const draw=()=>{
    const sub=L.filter(z=>z.on).reduce((s,z)=>s+z.q*z.r,0),g=num(d.gst),disc=num(d.disc),tr=num(d.tr),ot=num(d.ot),calc=(sub-disc)*(1+g/100)+tr+ot,tot=num(d.total),diff=tot?Math.round((calc-tot)*100)/100:0;
    ov.innerHTML='<div class="card" style="max-width:560px;width:100%;margin:10px auto"><div class="row sp"><b>📷 Bill scan – review</b><button id="bs_x" style="flex:0;white-space:nowrap">✕</button></div><div class="mu" style="margin-top:4px">⚠ AI தவறா படிக்கலாம். ஒவ்வொரு item-ஐயும் bill-ஓட ஒப்பிட்டு திருத்துங்க. வேண்டாததை uncheck பண்ணுங்க.'+(d.note?'<br>AI note: '+E(d.note):'')+'</div>'+
     '<div class="g2">'+hf('vendor','Vendor',d.vendor)+hf('phone','Phone',d.phone)+hf('bill','Bill no',d.bill)+hf('date','Date',d.date,'date')+hf('gst','GST % (whole bill)',d.gst||'')+hf('disc','Discount ₹',d.disc||'')+hf('tr','Transport ₹',d.tr||'')+hf('total','Bill total (printed) ₹',d.total||'')+'</div>'+
     L.map(z=>'<div class="card" style="margin:8px 0;padding:10px"><label style="display:flex;gap:8px;align-items:flex-start;margin:0"><input type="checkbox" data-bs="on" data-i="'+z.i+'" '+(z.on?'checked':'')+' style="width:auto;margin-top:6px"><input data-bs="n" data-i="'+z.i+'" value="'+E(z.n)+'" placeholder="Material"></label><div class="g3"><div><label>Unit</label><select data-bs="u" data-i="'+z.i+'">'+UN.map(u=>'<option'+(u===z.u?' selected':'')+'>'+u+'</option>').join('')+'</select></div><div><label>Qty</label><input data-bs="q" data-i="'+z.i+'" inputmode="decimal" value="'+E(z.q||'')+'"></div><div><label>Rate ₹</label><input data-bs="r" data-i="'+z.i+'" inputmode="decimal" value="'+E(z.r||'')+'"></div></div><div class="g2"><div><label>Brand</label><input data-bs="b" data-i="'+z.i+'" value="'+E(z.b)+'"></div><div><label>Amount ₹</label><input readonly value="'+R(z.q*z.r)+'"></div></div></div>').join('')+
     '<div class="tot"><div class="tl"><span>Items selected</span><b>'+L.filter(z=>z.on).length+' / '+L.length+'</b></div><div class="tl"><span>Calculated total</span><b>₹ '+R(calc)+'</b></div>'+(tot?'<div class="tl"><span>Printed bill total</span><b>₹ '+R(tot)+'</b></div><div class="tl big"><span>'+(Math.abs(diff)<=1?'✔ Matches bill':'⚠ Difference – check qty / rate / GST')+'</span><b>'+(Math.abs(diff)<=1?'':'₹ '+R(diff))+'</b></div>':'')+'</div>'+
     '<div class="row" style="margin-top:10px"><button class="p" id="bs_fill">✔ Fill into voucher</button><button id="bs_cx">Cancel</button></div></div>';
    ov.querySelector('#bs_x').onclick=ov.querySelector('#bs_cx').onclick=()=>ov.remove();
    ov.querySelector('#bs_fill').onclick=()=>{bsApply(d,L,photos);ov.remove()};
  };
  draw();document.body.appendChild(ov);
  ov.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.bs)return;const f=t.dataset.bs;
    if(f==='h'){d[t.dataset.k]=t.type==='date'?t.value:(['gst','disc','tr','total'].includes(t.dataset.k)?num(t.value):t.value);draw();return}
    const z=L[+t.dataset.i];if(!z)return;if(f==='on')z.on=t.checked;else if(f==='q'||f==='r')z[f]=num(t.value);else z[f]=t.value;draw()});
}
async function bsApply(d,L,photos){
  const rows=L.filter(z=>z.on&&(z.n||z.q));if(!rows.length)return note('Items இல்ல',1);
  const box=$('#items');if(!box)return note('Voucher form திறந்திருக்கணும்',1);
  [...box.querySelectorAll('.it')].forEach(r=>{if(!r.querySelector('.n').value.trim()&&!num(r.querySelector('.q').value)&&!num(r.querySelector('.r').value))r.remove()});
  rows.forEach(z=>box.insertAdjacentHTML('beforeend',itemRow({n:z.n,u:z.u,q:z.q||'',r:z.r||'',b:z.b})));
  const set=(id,v)=>{const e=$('#f_'+id);if(e&&v!==''&&v!=null&&v!==0)e.value=v};
  set('vendor',d.vendor);set('phone',d.phone);set('bill',d.bill);if(/^\d{4}-\d{2}-\d{2}$/.test(d.date||''))set('date',d.date);set('gst',num(d.gst)||'');set('disc',num(d.disc)||'');set('tr',num(d.tr)||'');set('ot',num(d.ot)||'');
  const rem=$('#f_rem');if(rem&&d.note&&!rem.value.includes(d.note))rem.value=(rem.value?rem.value+'\n':'')+'AI bill scan: '+d.note;
  upd();
  note(rows.length+' items voucher-ல நிரப்பப்பட்டது – சரிபார்த்து Save அழுத்துங்க');
  if(photos&&photos.length){try{await upl(photos)}catch(e){}}
}


/* voice → auto submit for Site AI */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.dictb');if(!b||!DI.on)return;const tg=b.dataset.t;if(tg!=='ai_q'&&tg!=='ai_e')return;
  setTimeout(()=>{const x=$('#'+tg);if(x&&x.value.trim()){const a=document.querySelector(tg==='ai_q'?'[data-act="saiask"]':'[data-act="saient"]');if(a&&!a.disabled)a.click()}},1100)},true);

