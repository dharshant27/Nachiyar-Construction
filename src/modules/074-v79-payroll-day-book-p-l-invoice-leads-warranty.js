/* ===== v79: payroll, day book, P&L, invoice, leads, warranty ===== */
S.py=[];
const PY={m:today().slice(0,7)};
const dim=m=>new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();
const prevM=m=>{const d=new Date(+m.slice(0,4),+m.slice(5,7)-2,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const mLbl=m=>new Date(m+'-01T00:00:00Z').toLocaleDateString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'});
const pyNet=r=>Math.round(num(r.sal)/dim(r.month)*num(r.days)+num(r.add)-num(r.ded));
function pyRow(m,u){const d=S.py.find(x=>x.id===m+'_'+u.id);if(d)return d;const pv=S.py.find(x=>x.id===prevM(m)+'_'+u.id);return{id:m+'_'+u.id,month:m,uid:u.id,name:u.name,sal:pv?num(pv.sal):0,days:dim(m),add:0,ded:0,note:'',status:'draft',unsaved:1}}
function pyAll(m){return staff().map(u=>pyRow(m,u))}
function vPay(){
  if(!(isA()||pm('fin'))){$('#view').innerHTML='<div class="card mu">No permission.</div>';return}
  const L=pyAll(PY.m),tot=L.reduce((t,r)=>t+pyNet(r),0),paid=L.filter(r=>r.status==='paid').reduce((t,r)=>t+pyNet(r),0);
  let h='<div class="card"><label>Month</label><input type="month" data-pym value="'+PY.m+'"><div class="tot" style="margin-top:8px"><div class="tl"><span>Salary this month</span><b>'+money0(tot)+'</b></div><div class="tl"><span>Paid</span><b>'+money0(paid)+'</b></div><div class="tl big"><span>To pay</span><b>'+money0(tot-paid)+'</b></div></div></div>';
  h+=L.map(r=>'<div class="card"><div class="row sp"><b>'+E(r.name)+'</b><span class="chip '+(r.status==='paid'?'verified':'pending')+'" style="flex:0">'+(r.status==='paid'?'Paid':'Not paid')+'</span></div><div class="mu">Salary '+money0(r.sal)+' · Days '+r.days+'/'+dim(r.month)+(pyVisitDays(r.uid,r.month)?' · site visits '+pyVisitDays(r.uid,r.month)+' d':'')+(num(r.add)?' · +'+money0(r.add):'')+(num(r.ded)?' · −'+money0(r.ded):'')+(r.note?' · '+E(r.note):'')+'</div><div class="tl big"><span>Net pay</span><b>'+money0(pyNet(r))+'</b></div><div class="row" style="margin-top:6px"><button class="p" data-act="pyedit" data-id="'+r.uid+'">✏ Edit</button><button data-act="pypaid" data-id="'+r.uid+'">'+(r.status==='paid'?'Undo paid':'✔ Mark paid')+'</button><button data-act="pyslip" data-id="'+r.uid+'" style="flex:0">🧾</button></div></div>').join('')||'<div class="card mu">No staff found.</div>';
  h+='<button class="g" data-act="pyauto" style="width:100%;margin-bottom:6px">⚡ Fill paid days from approved leave</button><button class="g" data-act="rpgo" data-id="payroll" style="width:100%">📊 Payroll sheet / download</button>';
  $('#view').innerHTML=h;
}
async function pyAct(a,b){
  if(!(isA()||pm('fin')))return;const u=staff().find(x=>x.id===b.dataset.id);if(!u)return;const r=pyRow(PY.m,u);
  const save=async o=>{const d=Object.assign({},r,o);delete d.unsaved;d.net=pyNet(d);d.ts=Date.now();await S.db.collection('payroll').doc(d.id).set(d)};
  try{
  if(a==='pyedit'){ovx('<b>'+E(r.name)+' – '+mLbl(r.month)+'</b><label>Monthly salary ₹</label><input id="py_s" inputmode="decimal" value="'+(num(r.sal)||'')+'"><label>Days paid (of '+dim(r.month)+')</label><input id="py_d" inputmode="decimal" value="'+r.days+'"><label>Additions ₹ (OT, incentive)</label><input id="py_a" inputmode="decimal" value="'+(num(r.add)||'')+'"><label>Deductions ₹ (advance, other)</label><input id="py_x" inputmode="decimal" value="'+(num(r.ded)||'')+'"><label>Note</label><input id="py_n" value="'+E(r.note||'')+'">','Save',async d=>{const g=i=>d.querySelector('#'+i).value;await save({sal:num(g('py_s')),days:Math.min(dim(r.month),num(g('py_d'))),add:num(g('py_a')),ded:num(g('py_x')),note:g('py_n').trim()});note('Saved');return true});return}
  if(a==='pypaid'){if(r.status==='paid'){await save({status:'draft',paidOn:''});return}ovx('<b>Mark paid – '+E(r.name)+'</b><div class="mu">Net pay '+money0(pyNet(r))+'</div><label>Paid on</label><input type="date" id="py_pd" value="'+today()+'"><label>Mode</label><select id="py_pm"><option>Bank</option><option>Cash</option><option>UPI</option></select>','Mark paid',async d=>{await save({status:'paid',paidOn:d.querySelector('#py_pd').value||today(),mode:d.querySelector('#py_pm').value});note('Marked paid – added to accounts');return true});return}
  if(a==='pyslip'){const e=num(r.sal)/dim(r.month)*num(r.days);await repPdf(['Item','Amount (Rs)'],[['Monthly salary',R(r.sal)],['Days paid',r.days+' of '+dim(r.month)],['Earned',R(e)],['Additions',R(r.add)],['Deductions',R(r.ded)],['NET PAY',R(pyNet(r))]],cpLine()+'   Net pay Rs '+R(pyNet(r)),'PAYSLIP - '+r.name+' - '+mLbl(r.month),'payslip_'+low(r.name).replace(/\W+/g,'_')+'_'+r.month+'.pdf')}
  }catch(e){note('Could not save: '+(e.code||e.message),1)}
}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.pym!==undefined){PY.m=t.value||today().slice(0,7);if(S.tab==='pay')vPay()}});
function bdWords(n){n=Math.round(num(n));if(!n)return'Zero';const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],t=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];const w=x=>x<20?a[x]:t[Math.floor(x/10)]+(x%10?' '+a[x%10]:''),h=x=>(x>99?a[Math.floor(x/100)]+' Hundred'+(x%100?' ':''):'')+(x%100?w(x%100):'');let o=[];const cr=Math.floor(n/1e7);n%=1e7;const lk=Math.floor(n/1e5);n%=1e5;const th=Math.floor(n/1e3);n%=1e3;if(cr)o.push(h(cr)+' Crore');if(lk)o.push(w(lk)+' Lakh');if(th)o.push(w(th)+' Thousand');if(n)o.push(h(n));return o.join(' ')}
function bdItems(x){
  if(Array.isArray(x.items)&&x.items.length)return x.items;
  const t=String(x.name||'').replace(/^Invoice\s+\S+\s+–\s+/,'');return[{d:t,n:'',q:'',r:'',a:num(x.amt)+num(x.disc)}]
}
async function bdPdf(x,rp){
  const P=Pdf(),W=P.W,T=(s,px,py,z,b,a,m)=>P.T(s,px,py,z,b,a,m),c=S.cp||{},site=x.site,rc=(x.rec||[]).slice().sort((a,b)=>String(a.d).localeCompare(String(b.d)));
  let no=x.inv,dt=x.invDate||x.raisedOn||today();
  if(!no){const mx=(S.cb||[]).reduce((m,q)=>Math.max(m,num(q.invn)),0)+1;no='INV-'+String(mx).padStart(6,'0');dt=today();try{await S.db.collection('cbill').doc(x.id).update({inv:no,invn:mx,invDate:dt})}catch(e){}}
  const tot=num(x.amt),got=cbRec(x),bal=tot-got,con=cbCon(site);
  T(c.name||'Nachiyar Construction',60,P.y+10,46,1,'left',760);
  T(rp?'PAYMENT RECEIPT':'INVOICE',W-60,P.y+10,46,1,'right');P.y+=48;
  [c.addr,[c.phone&&'Ph '+c.phone,c.gst&&'GSTIN '+c.gst].filter(Boolean).join('   ')].filter(Boolean).forEach(l=>{T(l,60,P.y,24,0,'left',760);P.y+=30});
  P.y+=6;P.L();P.y+=46;
  const kv=(l,v,y,xx)=>{T(l,xx,y,24,0);T(v,xx+190,y,26,1,'left',330)};
  const y0=P.y;
  if(rp){const i=rc.indexOf(rp),rn=(rp.ref&&/\d/.test(rp.ref)?String(rp.ref).replace(/^zoho\s*/i,''):no+'/'+(i+1));
    kv('Receipt No',rn,y0,60);kv('Date',dFmt(rp.d),y0+40,60);kv('Mode',rp.m||'-',y0+80,60);
    kv('Against',no,y0,660);kv('Invoice date',dFmt(dt),y0+40,660);kv('Site',sD(site),y0+80,660)
  }else{
    kv('Invoice No',no,y0,60);kv('Invoice date',dFmt(dt),y0+40,60);kv('Due date',x.due?dFmt(x.due):'-',y0+80,60);
    kv('Bill to',sD(site),y0,660);if(con)kv('Contract value','Rs '+R(con).replace(/\.00$/,''),y0+40,660)
  }
  P.y=y0+130;P.L();P.y+=44;
  if(rp){
    const i=rc.indexOf(rp),after=rc.slice(0,i+1).reduce((s,q)=>s+num(q.a),0);
    T('Received with thanks from',60,P.y,26,0);P.y+=40;
    T(sD(site),60,P.y,34,1,'left',1100);P.y+=60;
    T('the sum of Rs '+R(rp.a),60,P.y,34,1);P.y+=48;
    T('(Rupees '+bdWords(rp.a)+' only)',60,P.y,26,0,'left',1120);P.y+=56;
    T('towards: '+bdItems(x).map(i=>i.d).join(', '),60,P.y,24,0,'left',1120);P.y+=50;P.L();P.y+=46;
    [['Invoice total','Rs '+R(tot)],['Received so far','Rs '+R(after)],['Balance on this invoice','Rs '+R(tot-after)]].forEach(r=>{T(r[0],660,P.y,26,0);T(r[1],W-60,P.y,28,1,'right');P.y+=44});
    P.y+=70;T('This is a computer generated receipt.',60,P.y,22,0);T('Authorized Signature',W-60,P.y+60,24,0,'right');
  }else{
    const it=bdItems(x),hasQ=it.some(i=>i.q!==''&&i.q!=null);
    const hd=()=>{T('#',60,P.y,24,1);T('Item & Description',110,P.y,24,1);if(hasQ){T('Qty',800,P.y,24,1,'right');T('Rate',990,P.y,24,1,'right')}T('Amount',W-60,P.y,24,1,'right');P.y+=14;P.L();P.y+=38};
    hd();
    it.forEach((i,k)=>{if(P.y>P.H-520){P.np();hd()}
      T(k+1,60,P.y,24);T(i.d,110,P.y,25,1,'left',hasQ?640:900);
      if(hasQ){T(i.q===''?'':String(num(i.q)),800,P.y,24,0,'right');T(i.r===''?'':R(i.r),990,P.y,24,0,'right')}
      T(R(i.a),W-60,P.y,24,0,'right');P.y+=34;
      if(i.n){T(i.n,110,P.y,20,0,'left',hasQ?640:900);P.y+=30}P.y+=8});
    P.y+=4;P.L();P.y+=44;
    const rows=[];const sub=it.reduce((s,i)=>s+num(i.a),0);
    rows.push(['Sub Total',R(sub)]);if(num(x.disc)>0)rows.push(['Discount','(-) '+R(x.disc)]);
    rows.push(['Total','Rs '+R(tot),1]);if(got>0)rows.push(['Payment received','(-) '+R(got)]);rows.push(['Balance Due','Rs '+R(bal),1]);
    rows.forEach(r=>{if(P.y>P.H-200){P.np()}T(r[0],700,P.y,r[2]?28:25,r[2]);T(r[1],W-60,P.y,r[2]?30:26,r[2],'right');P.y+=r[2]?46:40});
    T('Amount in words: Rupees '+bdWords(bal>0.5?bal:tot)+' only'+(bal>0.5?' (balance due)':''),60,P.y+6,22,0,'left',1120);P.y+=50;
    if(rc.length){if(P.y>P.H-360)P.np();P.L();P.y+=42;T('Payments received',60,P.y,26,1);P.y+=42;
      rc.forEach(q=>{if(P.y>P.H-180)P.np();T(dFmt(q.d),60,P.y,24);T((q.ref||'')+(q.m&&q.m!=='Zoho'?' · '+q.m:''),340,P.y,24,0,'left',560);T('Rs '+R(q.a),W-60,P.y,24,0,'right');P.y+=36})}
    if(P.y>P.H-200)P.np();T('Authorized Signature',W-60,P.H-90,24,0,'right');
  }
  return P;
}
async function bdOpen(x,rp){
  try{note('Making PDF…');const P=await bdPdf(x,rp),blob=await P.blob(),no=(x.inv||'invoice'),nm=(rp?'receipt_':'invoice_')+no+'_'+low(x.site).replace(/\W+/g,'_')+(rp?'_'+String(rp.d).replace(/\W/g,''):'')+'.pdf';
    const dl=async()=>{if(!S.dl)return note('Download not available in this view',1);try{await S.dl.save({filename:nm,data:blob});note('PDF saved: '+nm)}catch(e){if(e.code!=='declined')note('PDF failed: '+(e.code||e.message),1)}};
    pdfView((rp?'Receipt – ':'Invoice ')+no+' – '+x.site,rp?dFmt(rp.d)+' · Rs '+R(rp.a):'Balance Rs '+R(num(x.amt)-cbRec(x)),async()=>new Uint8Array(await blob.arrayBuffer()),dl);
    setTimeout(()=>{const ov=[...document.querySelectorAll('.ov')].pop(),d=ov&&ov.querySelector('#pv_d');if(!d)return;
      const sh=document.createElement('button'),pr=document.createElement('button');sh.textContent='📲 Share';pr.textContent='🖨 Print';[sh,pr].forEach(b=>{b.style.cssText='flex:0;white-space:nowrap;min-height:36px';d.after(b)});
      sh.onclick=async()=>{try{const f=new File([blob],nm,{type:'application/pdf'});if(!(navigator.canShare&&navigator.canShare({files:[f]})))throw 0;await navigator.share({files:[f],title:nm})}catch(e){if(e&&e.name==='AbortError')return;note('Share not available here – use ⬇ Save, then send the file',1)}};
      pr.onclick=()=>{try{const u=URL.createObjectURL(blob),f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';f.onload=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){note('Print not available here – Save the PDF and print it',1)}};f.src=u;document.body.appendChild(f);setTimeout(()=>{f.remove();URL.revokeObjectURL(u)},120000)}catch(e){note('Print not available here – Save the PDF and print it',1)}};
    },60);
  }catch(e){note('Could not make PDF: '+(e.message||e.code),1)}
}
async function cblInvoice(x){return bdOpen(x,null)}
function cblReceipts(x){
  const rc=(x.rec||[]).slice().sort((a,b)=>String(a.d).localeCompare(String(b.d)));
  if(!rc.length)return note('No payment received on this bill yet',1);
  if(rc.length===1)return bdOpen(x,rc[0]);
  const o=document.createElement('div');o.className='ov';
  o.innerHTML='<div class="card" style="max-width:520px;width:100%;max-height:90vh;overflow:auto"><div class="row sp"><b>🧾 Payment receipts</b><button id="rcx" style="flex:0;white-space:nowrap">✕ Close</button></div><div class="mu">'+E(x.inv||x.name)+' · tap a payment</div>'+rc.map((q,i)=>'<div class="rr" data-i="'+i+'" style="cursor:pointer"><span><b>'+E(dFmt(q.d))+'</b><small>'+E(q.ref||'')+(q.m?' · '+E(q.m):'')+'</small></span><b style="flex:0;white-space:nowrap">₹ '+R(q.a).replace(/\.00$/,'')+'</b></div>').join('')+'</div>';
  o.addEventListener('click',e=>{if(e.target.closest('#rcx')||e.target===o){o.remove();return}const r=e.target.closest('[data-i]');if(r){o.remove();bdOpen(x,rc[+r.dataset.i])}});
  document.body.appendChild(o);
}

