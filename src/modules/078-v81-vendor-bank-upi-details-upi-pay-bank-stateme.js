/* ===== v81: vendor bank/UPI details, UPI pay, bank statement import ===== */
S.vp=[];S.bs=[];
const BK={sub:'pay',rows:null,fn:'',note:''};
const vpOf=n=>(S.vp||[]).find(x=>low(x.vendor)===low(n));
function vpEdit(vendor){
  const o=vpOf(vendor)||{};
  ovx('<b>💳 Payment details – '+E(vendor)+'</b><label>Account holder name</label><input id="vp_h" value="'+E(o.holder||vendor)+'"><label>UPI ID</label><input id="vp_u" placeholder="name@bank" value="'+E(o.upi||'')+'"><label>Bank name</label><input id="vp_b" value="'+E(o.bank||'')+'"><label>Account number</label><input id="vp_a" inputmode="numeric" value="'+E(o.acc||'')+'"><label>IFSC</label><input id="vp_i" value="'+E(o.ifsc||'')+'">','Save',async d=>{
    const g=i=>d.querySelector('#'+i).value.trim();try{const id=skey(vendor);await S.db.collection('vpay').doc(id).set({id,vendor,holder:g('vp_h'),upi:g('vp_u'),bank:g('vp_b'),acc:g('vp_a').replace(/\s/g,''),ifsc:g('vp_i').toUpperCase(),ts:Date.now()});note('Saved');setTimeout(()=>{if(S.tab==='bank')vBank()},250)}catch(e){note('Could not save: '+(e.code||e.message),1);return false}return true});
}
async function allocPay(vendor,amt,date,mode,ref,x){
  const L=S.V.filter(v=>low(v.vendor)===low(vendor)&&calc(v).bal>0.5).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||String(a.no).localeCompare(String(b.no)));
  let left=amt;const hit=[];
  for(const v of L){if(left<=0.5)break;const b=calc(v).bal,a=Math.min(b,left),pays=(v.pays||[]).concat([Object.assign({d:date,a:String(Math.round(a*100)/100),m:mode,ref:ref||''},x||{})]),k=calc(Object.assign({},v,{pays}));
    await S.db.collection('vouchers').doc(v.no).update({pays,paid:k.paid,bal:k.bal,status:k.status,ts:Date.now()});v.pays=pays;hit.push(v.no+' ₹'+R(a).replace(/\.00$/,''));left-=a}
  return{hit,left:Math.max(0,left)};
}
function bkOwed(){const m={};S.V.forEach(v=>{const b=calc(v).bal;if(b>0.5){const o=m[v.vendor]=m[v.vendor]||{b:0,n:0};o.b+=b;o.n++}});return m}
function vBank(){
  if(!isA()){$('#view').innerHTML='<div class="card mu">Only admin / full-approval staff can use this.</div>';return}
  const tabs=[['pay','💳 Pay vendors'],['stmt','🏦 Bank statement'],['log','📜 Applied']];
  let h='<div class="row">'+tabs.map(t=>'<button data-act="bksub" data-s="'+t[0]+'" class="'+(BK.sub===t[0]?'p':'')+'">'+t[1]+'</button>').join('')+'</div>';
  if(BK.sub==='pay'){
    const m=bkOwed(),L=Object.keys(m).sort((a,b)=>m[b].b-m[a].b);
    h+='<div class="card mu">Save each vendor’s UPI / bank details once. Then tap Pay: your UPI app opens with the amount filled in, and the payment is recorded against their oldest bills.</div>';
    h+=L.length?L.map(n=>{const d=vpOf(n);return'<div class="card"><div class="row sp"><b>'+E(n)+'</b><b style="flex:0;white-space:nowrap">'+money0(m[n].b)+'</b></div><div class="mu">'+m[n].n+' unpaid bill(s) · '+(d&&d.upi?'UPI '+E(d.upi):'')+(d&&d.acc?' · A/c …'+E(d.acc.slice(-4)):'')+(!d||(!d.upi&&!d.acc)?'No payment details saved':'')+'</div><div class="row" style="margin-top:6px"><button class="p" data-act="bkpay" data-v="'+E(n)+'">💳 Pay</button><button data-act="bkdet" data-v="'+E(n)+'">✏ Details</button></div></div>'}).join(''):'<div class="card mu">No vendor dues. 🎉</div>';
  }else if(BK.sub==='stmt'){
    h+='<div class="card"><b>Import bank statement</b><div class="mu" style="margin:4px 0 8px">Download your statement as <b>CSV</b> from net-banking (Excel/PDF not supported) and choose it here. Payments to vendors are matched by UPI ID / account number / name and by amount. You review, then apply.</div><label class="btn" style="cursor:pointer;display:inline-block;padding:10px 14px;border:1px solid var(--ln);border-radius:8px">📂 Choose CSV file<input type="file" accept=".csv,.txt,text/csv" id="bk_f" style="display:none"></label>'+(BK.fn?' <span class="mu">'+E(BK.fn)+'</span>':'')+'</div>';
    if(BK.note)h+='<div class="card mu">'+E(BK.note)+'</div>';
    if(BK.rows){
      const R1=BK.rows,ap=R1.filter(r=>r.sel&&!r.dup).length,vn=Object.keys(bkOwed()),bills=(S.cb||[]).filter(b=>b.t==='b'&&b.status==='raised'&&num(b.amt)-cbRec(b)>0.5);
      h+='<div class="card"><div class="mu">'+R1.length+' transactions · '+R1.filter(r=>r.m).length+' matched · '+R1.filter(r=>r.dup).length+' already applied</div></div>';
      h+=R1.map((r,i)=>'<div class="card"'+(r.dup?' style="opacity:.55"':'')+'><div class="row sp"><span>'+(r.dup?'':'<input type="checkbox" data-bks="'+i+'"'+(r.sel?' checked':'')+(r.m?'':' disabled')+' style="width:auto;margin-right:6px">')+'<b>'+dFmt(r.d)+'</b> · '+(r.deb?'<span style="color:#c62828">− ₹ '+R(r.deb).replace(/\.00$/,'')+'</span>':'<span style="color:#2e7d32">+ ₹ '+R(r.cred).replace(/\.00$/,'')+'</span>')+'</span></div><div class="mu" style="word-break:break-word">'+E(r.n.slice(0,110))+'</div>'+(r.dup?'<div class="mu">Already applied earlier</div>':'<select data-bkv="'+i+'"><option value="">'+(r.m?'':'— not matched: choose —')+'</option>'+(r.deb?vn.map(n=>'<option value="v:'+E(n)+'"'+(r.m===('v:'+n)?' selected':'')+'>→ '+E(n)+'</option>').join(''):bills.map(b=>'<option value="b:'+b.id+'"'+(r.m==='b:'+b.id?' selected':'')+'>→ '+E(sD(b.site))+' – '+E(b.name)+'</option>').join(''))+'</select>'+(r.info?'<div class="mu">'+E(r.info)+'</div>':''))+'</div>').join('');
      h+='<div class="row"><button class="p" data-act="bkapply">✔ Apply '+ap+' selected</button><button data-act="bkclr">Clear</button></div>';
    }
  }else{
    const L=(S.bs||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,60);
    h+=L.length?'<div class="card" style="padding:0">'+L.map(x=>'<div style="padding:9px 12px;border-bottom:1px solid var(--ln)"><div class="row sp"><b>'+dFmt(x.d)+' · '+(x.dir==='cr'?'+':'−')+' ₹ '+R(x.amt).replace(/\.00$/,'')+'</b><span class="mu" style="flex:0">'+E(x.src||'')+'</span></div><div class="mu">'+E((x.n||'').slice(0,80))+'</div><div class="mu">→ '+E(x.to||'')+'</div></div>').join('')+'</div><button class="g" data-act="rpgo" data-id="bstm" style="width:100%">📊 Download</button>':'<div class="card mu">Nothing applied yet.</div>';
  }
  $('#view').innerHTML=h;
}
function bkPay(vendor){
  const o=bkOwed()[vendor];if(!o)return note('No dues for this vendor',1);const d=vpOf(vendor)||{};
  ovx('<b>💳 Pay '+E(vendor)+'</b><div class="mu">Unpaid '+money0(o.b)+' in '+o.n+' bill(s). Payment goes to the oldest bills first.</div><label>Amount ₹</label><input id="bp_a" inputmode="decimal" value="'+Math.round(o.b)+'"><label>Date</label><input type="date" id="bp_d" value="'+today()+'"><label>Mode</label><select id="bp_m"><option>UPI</option><option>Bank</option><option>Cash</option><option>Cheque</option></select><label>UTR / reference no. (after paying)</label><input id="bp_r">'+(d.upi||d.acc?'<div class="mu" style="margin-top:6px">'+(d.upi?'UPI: <b>'+E(d.upi)+'</b><br>':'')+(d.acc?'A/c: <b>'+E(d.acc)+'</b> · '+E(d.bank||'')+' · '+E(d.ifsc||'')+'<br>':'')+'Name: '+E(d.holder||vendor)+'</div>':'<div class="mu" style="color:#c62828;margin-top:6px">No UPI / bank details saved – tap ✏ Details first.</div>'),'✔ I paid – record',async dd=>{
    const a=num(dd.querySelector('#bp_a').value);if(!(a>0)){note('Enter amount',1);return false}
    try{const r=await allocPay(vendor,a,dd.querySelector('#bp_d').value||today(),dd.querySelector('#bp_m').value,dd.querySelector('#bp_r').value.trim());
      const id='bs'+Date.now().toString(36);await S.db.collection('bstm').doc(id).set({id,d:dd.querySelector('#bp_d').value||today(),n:'Paid to '+vendor,amt:a,dir:'dr',to:vendor+' → '+r.hit.join(', '),src:'Manual / UPI',by:chMe(),ts:Date.now()});
      note('Recorded: '+r.hit.join(', ')+(r.left>0?' (₹'+R(r.left).replace(/\.00$/,'')+' was more than the dues)':''))}catch(e){note('Could not record: '+(e.code||e.message),1);return false}
    setTimeout(()=>{if(S.tab==='bank')vBank()},300);return true},
    d.upi?[{l:'📲 Open UPI app',c:'g',f:dd=>{const a=num(dd.querySelector('#bp_a').value);if(!(a>0)){note('Enter amount',1);return false}const u='upi://pay?pa='+encodeURIComponent(d.upi)+'&pn='+encodeURIComponent(d.holder||vendor)+'&am='+a.toFixed(2)+'&cu=INR&tn='+encodeURIComponent('Nachiyar Construction');try{window.open(u,'_self')}catch(e){note('Could not open the UPI app – pay manually and record',1)}return false}},{l:'📋 Copy UPI ID',c:'',f:()=>{try{navigator.clipboard.writeText(d.upi);note('UPI ID copied')}catch(e){note(d.upi)}return false}}]:[]);
}
/* --- statement parsing --- */
function csvRows(t){
  t=String(t||'').replace(/^﻿/,'');const first=t.split(/\r?\n/).slice(0,8).join('\n'),cnt=c=>(first.match(new RegExp(c==='|'?'\\|':c,'g'))||[]).length;
  const dl=[',','\t',';','|'].sort((a,b)=>cnt(b)-cnt(a))[0],out=[];let r=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===dl){r.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);f='';if(r.some(x=>x.trim()))out.push(r);r=[]}else f+=c}
  r.push(f);if(r.some(x=>x.trim()))out.push(r);return out;
}
const MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function bkDate(s){s=String(s||'').trim();let m=/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/.exec(s);if(m)return m[1]+'-'+String(m[2]).padStart(2,'0')+'-'+String(m[3]).padStart(2,'0');
  m=/^(\d{1,2})[\/\-. ]([A-Za-z]{3,9}|\d{1,2})[\/\-. ,]+(\d{2,4})/.exec(s);if(!m)return'';let mo=/^\d+$/.test(m[2])?+m[2]:MON[m[2].slice(0,3).toLowerCase()],y=+m[3];if(!mo||mo>12)return'';if(y<100)y+=2000;return y+'-'+String(mo).padStart(2,'0')+'-'+String(m[1]).padStart(2,'0')}
const bkAmt=x=>{const v=Number(String(x||'').replace(/[,₹\s]|Dr|Cr|INR/gi,''));return isFinite(v)?Math.abs(v):0};
const BKGEN=new Set(['traders','trading','steels','steel','agencies','agency','enterprises','enterprise','stores','store','hardware','building','materials','material','constructions','construction','private','limited','company','and','sons','brothers','works','suppliers','supplies']);
function bkParse(text){
  const rows=csvRows(text);let hi=-1;for(let i=0;i<Math.min(rows.length,40);i++){const j=rows[i].join('|').toLowerCase();if(/date/.test(j)&&/(debit|withdraw|dr\b|amount)/.test(j)){hi=i;break}}
  if(hi<0)return{err:'Could not find the header row (Date / Narration / Debit / Credit). Please check the file is a CSV statement.'};
  const H=rows[hi].map(x=>x.toLowerCase().trim()),fi=re=>H.findIndex(x=>re.test(x));
  let cd=fi(/^(txn|transaction|tran)\s*date|^date$|posting date/);if(cd<0)cd=fi(/date/);const cn=fi(/narration|description|particular|remark|details/),cdb=fi(/debit|withdraw|^dr/),ccr=fi(/credit|deposit|^cr/),cr=fi(/ref|chq|cheque|utr|instrument/),ca=fi(/^amount/),ct=fi(/dr\/cr|type/);
  if(cd<0||cn<0||(cdb<0&&ca<0))return{err:'Columns not recognised. Need Date, Narration, Debit and Credit columns.'};
  const out=[];for(let i=hi+1;i<rows.length;i++){const r=rows[i],d=bkDate(r[cd]);if(!d)continue;let deb=cdb>=0?bkAmt(r[cdb]):0,cred=ccr>=0?bkAmt(r[ccr]):0;if(ca>=0&&!deb&&!cred){const a=bkAmt(r[ca]),t=ct>=0?String(r[ct]):String(r[ca]);if(/cr/i.test(t)&&!/dr/i.test(t))cred=a;else deb=a}
    if(!(deb>0||cred>0))continue;out.push({d,n:String(r[cn]||'').replace(/\s+/g,' ').trim(),ref:cr>=0?String(r[cr]||'').trim():'',deb,cred})}
  return{rows:out};
}
function bkMatch(rows){
  const owed=bkOwed(),rem={};Object.keys(owed).forEach(k=>rem[k]=owed[k].b);const vns=[...new Set(S.V.map(v=>v.vendor).filter(Boolean))];
  const bills=(S.cb||[]).filter(b=>b.t==='b'&&b.status==='raised').map(b=>({b,r:num(b.amt)-cbRec(b)})).filter(x=>x.r>0.5),used=new Set();
  const done=new Set((S.bs||[]).map(x=>x.id));
  rows.forEach(r=>{r.k='t'+skey(r.d+'|'+(r.deb||r.cred)+'|'+(r.ref||'')+'|'+r.n.slice(0,30)).slice(0,40);r.dup=done.has(r.k);r.m='';r.sel=false;r.info='';const nt=low(r.n);
    if(r.dup)return;
    if(r.deb>0){let best='',bs=0;vns.forEach(n=>{let sc=0;const d=vpOf(n);if(d){if(d.upi){const u=low(d.upi);if(nt.includes(u)||(u.split('@')[0].length>=5&&nt.includes(u.split('@')[0])))sc+=6}if(d.acc&&d.acc.length>=6&&nt.includes(d.acc.slice(-6)))sc+=5}
        low(n).split(/[^a-z0-9]+/).filter(t=>t.length>=4&&!BKGEN.has(t)).forEach(t=>{if(nt.includes(t))sc+=2});if(sc>bs){bs=sc;best=n}});
      if(best&&bs>=2){if(rem[best]>0.5){r.m='v:'+best;r.sel=true;const ok=Math.abs(rem[best]-r.deb)<1;r.info=ok?'Matches full dues of '+best:'Partial / part-payment – goes to oldest bills';r.info+=bs>=5?' · matched by UPI/account':' · matched by name';if(r.deb>rem[best]+1){r.info='⚠ More than dues ('+R(rem[best]).replace(/\.00$/,'')+') – check';r.sel=false}rem[best]=Math.max(0,rem[best]-r.deb)}else r.info=best+' matched, but no pending bill'}}
    else{const c=bills.filter(x=>Math.abs(x.r-r.cred)<1&&!used.has(x.b.id));let p=c.find(x=>nt.includes(low(x.b.site).split(' ')[0]))||c[0];if(p){used.add(p.b.id);r.m='b:'+p.b.id;r.sel=true;r.info='Equals balance of this client stage bill'}}
  });
  return rows;
}
async function bkApply(){
  if(!isA())return;const sel=(BK.rows||[]).filter(r=>r.sel&&r.m&&!r.dup);if(!sel.length)return note('Nothing selected',1);
  if(!(await cf('Apply '+sel.length+' transaction(s)? Payments will be recorded.')))return;
  let ok=0,bad=0;
  for(const r of sel){
    try{let to='';
      if(r.m.startsWith('v:')){const v=r.m.slice(2),x=await allocPay(v,r.deb,r.d,'Bank',r.ref||'');if(!x.hit.length)throw new Error('no pending bill');to=v+' → '+x.hit.join(', ')}
      else{const b=(S.cb||[]).find(q=>q.id===r.m.slice(2));if(!b)throw new Error('bill not found');await S.db.collection('cbill').doc(b.id).update({rec:(b.rec||[]).concat([{d:r.d,a:r.cred,m:'Bank'}])});to=b.site+' – '+b.name}
      await S.db.collection('bstm').doc(r.k).set({id:r.k,d:r.d,n:r.n.slice(0,160),amt:r.deb||r.cred,dir:r.deb?'dr':'cr',to,src:'Bank statement',by:chMe(),ts:Date.now()});r.dup=true;r.sel=false;ok++}
    catch(e){bad++}
  }
  note(ok+' applied'+(bad?', '+bad+' failed':''),bad?1:0);vBank();
}
document.addEventListener('change',async e=>{const t=e.target;if(!t)return;
  if(t.id==='bk_f'&&t.files&&t.files[0]){const f=t.files[0];BK.fn=f.name;BK.note='';try{const txt=await f.text(),p=bkParse(txt);if(p.err){BK.rows=null;BK.note=p.err}else{BK.rows=bkMatch(p.rows);if(!BK.rows.length)BK.note='No transactions found in this file.'}}catch(x){BK.rows=null;BK.note='Could not read the file.'}vBank()}
  else if(t.dataset&&t.dataset.bks!==undefined&&BK.rows){BK.rows[+t.dataset.bks].sel=t.checked;vBank()}
  else if(t.dataset&&t.dataset.bkv!==undefined&&BK.rows){const r=BK.rows[+t.dataset.bkv];r.m=t.value;r.sel=!!t.value;r.info=t.value?'Chosen by you':'';vBank()}});


function qaHtml(){
  const av=tabKeys(),L=(isA()?['form','inbox','cbill','contacts','bank','attend']:['form','attend','contacts','latt','gallery','indent','tasks']).filter(k=>av.includes(k)).slice(0,6);
  return L.length?'<div class="qa" style="grid-template-columns:repeat(3,1fr)">'+L.map(k=>k==='form'?'<button data-act="newmenu"><i>'+TABIC(k)+'</i>New</button>':'<button data-act="tab" data-t="'+k+'"><i>'+TABIC(k)+'</i>'+E(TABLB(k))+'</button>').join('')+'</div>':'';
}
