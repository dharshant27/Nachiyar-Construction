/* ===== v80: activity log, retention/TDS, company details, payroll links ===== */
S.aud=[];S.cs=[];S.cp=null;
const AUN={cpl:'Client price list',msp:'Site material plan',plist:'Price list',dcat:'Design catalogue',dcm:'Design catalogue list',dclib:'Brand library',cob:'Contractor old balance',wplan:'Work plan',oexp:'Expense',vouchers:'Voucher',po:'Purchase order',poreq:'Order request',requests:'Voucher request',clreq:'Claim request',claims:'Claim',labreq:'Labour request',lsheet:'Labour sheet',lpay:'Labour payment',contr:'Contractor',ctreq:'Contractor request',sprog:'Site progress',sspec:'Site specification',leave:'Leave / OT',wreq:'Work request',chq:'Cheque',pcash:'Petty cash',rbi:'Auto bill',rbt:'Auto bill setup',sbud:'Site budget',cbill:'Client billing',vcred:'Vendor credit days',payroll:'Payroll',indent:'Material indent',latt:'Labour attendance',rg_snag:'Snag item',rg_safe:'Safety log',rg_eqp:'Tool / machine',rg_docx:'Document',rg_lead:'Enquiry',rg_warr:'Handover / warranty',tasks:'Task',gal:'Gallery photo',sti:'Store item',stx:'Store movement',dwr:'Client report',masters:'Masters',access:'Settings / access',invites:'User',ctset:'Retention / TDS',cprof:'Company details',draw:'Drawing'};
const AUA={set:'Saved',update:'Updated',delete:'Deleted'};
const AUV={by:'',col:''};
async function audLoad(){
  try{const sn=await S.db.collection('audit').orderBy('ts','desc').limit(400).get();S.aud=sn.docs.map(d=>d.data())}catch(e){S.aud=[];note('Could not load log: '+(e.code||e.message),1)}
  if(S.tab==='audit')vAudit();
}
function vAudit(){
  if(!isRA()){$('#view').innerHTML='<div class="card mu">Only the main admin can see this.</div>';return}
  const L=S.aud.filter(x=>(!AUV.by||x.by===AUV.by)&&(!AUV.col||x.col===AUV.col));
  const ppl=[...new Map(S.aud.map(x=>[x.by,x.byName])).entries()],cols=[...new Set(S.aud.map(x=>x.col))];
  $('#view').innerHTML='<div class="card"><div class="row sp"><div class="mu">Last 400 changes – who did what, and when</div><button data-act="audref" style="flex:0;white-space:nowrap">🔄 Refresh</button></div><div class="g2"><div><label>Person</label><select data-auv="by"><option value="">Everyone</option>'+ppl.map(p=>'<option value="'+E(p[0])+'"'+(AUV.by===p[0]?' selected':'')+'>'+E(p[1]||p[0])+'</option>').join('')+'</select></div><div><label>What</label><select data-auv="col"><option value="">Everything</option>'+cols.map(c=>'<option value="'+E(c)+'"'+(AUV.col===c?' selected':'')+'>'+E(AUN[c]||c)+'</option>').join('')+'</select></div></div></div>'+
  (L.length?'<div class="card" style="padding:0">'+L.slice(0,150).map(x=>'<div style="padding:9px 12px;border-bottom:1px solid var(--ln)"><div><b>'+E(pName(x.byId||x.by,x.byName))+'</b> · '+E(AUA[x.act]||x.act)+' · '+E(AUN[x.col]||x.col)+'</div><div class="mu">'+E(String(x.doc||'').slice(0,40))+' · '+new Date(x.ts).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})+'</div></div>').join('')+'</div>':'<div class="card mu">No activity recorded yet. From now on every save, change and delete is logged here.</div>')+'<button class="g" data-act="rpgo" data-id="audit" style="width:100%">📊 Download log</button>';
}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.auv){AUV[t.dataset.auv]=t.value;if(S.tab==='audit')vAudit()}});
/* retention / TDS */
const ctKey=c=>c.id||c.no;
const ctRS=c=>(S.cs||[]).find(x=>x.id===ctKey(c))||{ret:0,tds:0};
function ctSetEdit(){
  if(!(isA()||pm('fin')))return;const L=S.ct||[];
  ovx('<b>⚙ Retention & TDS per contractor</b><div class="mu">Retention % is held back until the work is finished. TDS % is deducted and deposited with the government.</div><div style="max-height:55vh;overflow:auto">'+L.map((c,i)=>'<label>'+E(c.name)+' · '+E(sD(c.site||''))+'</label><div class="row" style="flex-wrap:nowrap"><input data-cr="'+i+'" inputmode="decimal" placeholder="Retention %" value="'+(num(ctRS(c).ret)||'')+'"><input data-ct="'+i+'" inputmode="decimal" placeholder="TDS %" value="'+(num(ctRS(c).tds)||'')+'"></div>').join('')+'</div>','Save',async d=>{
    try{for(let i=0;i<L.length;i++){const r=num(d.querySelector('[data-cr="'+i+'"]').value),t=num(d.querySelector('[data-ct="'+i+'"]').value),o=ctRS(L[i]);if(r===num(o.ret)&&t===num(o.tds))continue;await S.db.collection('ctset').doc(String(ctKey(L[i]))).set({id:String(ctKey(L[i])),ret:r,tds:t,ts:Date.now()})}note('Saved')}catch(e){note('Could not save: '+(e.code||e.message),1);return false}
    setTimeout(()=>{if(S.tab==='report'&&S.rv.id==='ctret')vRepOne()},300);return true});
}
/* company details */
function cpEdit(){
  if(!(isA()||pm('fin')))return;const c=S.cp||{};
  ovx('<b>🏢 Company details</b><div class="mu">Shown on invoices and payslips.</div><label>Company name</label><input id="cp_n" value="'+E(c.name||'Nachiyar Construction')+'"><label>Address</label><input id="cp_a" value="'+E(c.addr||'')+'"><label>Phone</label><input id="cp_p" value="'+E(c.phone||'')+'"><label>GSTIN</label><input id="cp_g" value="'+E(c.gst||'')+'">','Save',async d=>{try{await S.db.collection('cprof').doc('main').set({id:'main',name:d.querySelector('#cp_n').value.trim(),addr:d.querySelector('#cp_a').value.trim(),phone:d.querySelector('#cp_p').value.trim(),gst:d.querySelector('#cp_g').value.trim(),ts:Date.now()});note('Saved')}catch(e){note('Could not save: '+(e.code||e.message),1);return false}return true});
}
const cpLine=()=>{const c=S.cp||{};return[c.name||'Nachiyar Construction',c.addr,c.phone&&'Ph '+c.phone,c.gst&&'GSTIN '+c.gst].filter(Boolean).join('  ')};
function cblShare(x){
  const r=cbRec(x),bal=num(x.amt)-r,t='*'+((S.cp&&S.cp.name)||'Nachiyar Construction')+'*\nStage bill – '+sD(x.site)+'\n'+x.name+': ₹ '+R(x.amt).replace(/\.00$/,'')+'\nReceived: ₹ '+R(r).replace(/\.00$/,'')+'\nBalance due: ₹ '+R(bal).replace(/\.00$/,'')+(x.due?'\nDue date: '+dFmt(x.due):'')+'\nKindly arrange the payment. Thank you.';
  try{window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}catch(e){note('Could not open WhatsApp',1)}
}
function pyLeaveDays(uid,m){let n=0;const a=m+'-01',z=m+'-'+String(dim(m)).padStart(2,'0');(S.lv||[]).filter(x=>x.uid===uid&&x.type==='leave'&&x.status==='approved').forEach(x=>{const f=x.from>a?x.from:a,t=(x.to||x.from)<z?(x.to||x.from):z;if(f<=t)n+=dDays(f,t)+1});return n}
function pyVisitDays(uid,m){const s=new Set();(S.att||[]).forEach(x=>{if(x.uid===uid&&String(x.date||x.id||'').slice(0,7)===m)s.add(x.date||String(x.id).slice(0,10))});return s.size}
async function pyAuto(){
  if(!(isA()||pm('fin')))return;let n=0;
  try{for(const r of pyAll(PY.m)){if(r.status==='paid')continue;const d=Math.max(0,dim(PY.m)-pyLeaveDays(r.uid,PY.m));if(d===num(r.days)&&!r.unsaved)continue;const o=Object.assign({},r,{days:d});delete o.unsaved;o.net=pyNet(o);o.ts=Date.now();await S.db.collection('payroll').doc(o.id).set(o);n++}note('Days updated for '+n+' staff (month days − approved leave)')}catch(e){note('Could not update: '+(e.code||e.message),1)}
}

