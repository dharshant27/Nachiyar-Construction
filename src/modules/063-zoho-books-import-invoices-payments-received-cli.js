/* ===== Zoho Books import: invoices + payments received -> Client billing ===== */
const ZH={inv:[],pay:[],cust:{},map:{},files:[],step:1,busy:false,msg:''};
let ZXL=null;
function zhXlsx(){if(window.XLSX)return Promise.resolve(window.XLSX);if(ZXL)return ZXL;return ZXL=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=()=>ok(window.XLSX);s.onerror=()=>{ZXL=null;no(new Error('Excel reader could not load – please save the file as CSV and try again'))};document.head.appendChild(s)})}
async function zhText(f){if(/\.xlsx?$/i.test(f.name)){const X=await zhXlsx(),wb=X.read(await f.arrayBuffer(),{type:'array',cellDates:false});return X.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]])}return await f.text()}
function zhParse(text){
  const rows=csvRows(text);let hi=-1;
  for(let i=0;i<Math.min(rows.length,15);i++){const j=rows[i].join('|').toLowerCase();if(/invoice|payment/.test(j)&&/date/.test(j)&&rows[i].length>=4){hi=i;break}}
  if(hi<0)return{err:'Header row not found'};
  const H=rows[hi].map(x=>String(x).toLowerCase().trim()),fi=(...re)=>{for(const r of re){const i=H.findIndex(x=>r.test(x));if(i>=0)return i}return-1};
  const body=rows.slice(hi+1);
  const isPay=fi(/^payment\s*(number|#|no)/)>=0||(fi(/payment\s*mode/)>=0&&fi(/^invoice\s*(number|#|no)/,/^invoice#/)>=0&&fi(/^invoice date/)<0);
  if(isPay){
    const c={no:fi(/^payment\s*(number|#|no)/),d:fi(/^payment date/,/^date$/,/date/),cu:fi(/customer name/,/^customer/),m:fi(/payment\s*mode|^mode/),a:fi(/^amount$/,/^payment amount/,/^amount/),iv:fi(/^invoice\s*(number|#|no)/,/^invoice#/),ap:fi(/applied/),ref:fi(/reference/)};
    if(c.a<0||c.cu<0)return{err:'Payment columns (Customer Name, Amount) not found'};
    const out=[];body.forEach((r,k)=>{const d=bkDate(r[c.d]),ap=c.ap>=0?bkAmt(r[c.ap]):0,a=ap||bkAmt(r[c.a]);if(!d||!(a>0))return;out.push({no:String(c.no>=0&&r[c.no]||c.ref>=0&&r[c.ref]||'P'+d+'-'+k).trim(),d,cu:String(r[c.cu]||'').trim(),m:String(c.m>=0&&r[c.m]||'Bank').trim(),a,iv:c.iv>=0?String(r[c.iv]||'').trim():''})});
    return{type:'pay',rows:out};
  }
  const c={no:fi(/^invoice\s*(number|#|no)/,/^invoice#/),d:fi(/^invoice date/,/^date$/,/date/),du:fi(/due date/),cu:fi(/customer name/,/^customer/),t:fi(/^total$/,/^invoice total/,/^total\s*\(/,/^amount$/),it:fi(/^item total/),b:fi(/^balance/),de:fi(/item desc/,/^description/,/item name/),st:fi(/status/)};
  if(c.no<0||c.cu<0||(c.t<0&&c.it<0))return{err:'Invoice columns (Invoice Number, Customer Name, Total) not found'};
  const M=new Map();
  body.forEach(r=>{const no=String(r[c.no]||'').trim();if(!no)return;const st=c.st>=0?String(r[c.st]||'').toLowerCase():'';if(/void|draft/.test(st))return;
    let o=M.get(no);if(!o){o={no,d:bkDate(r[c.d]),du:c.du>=0?bkDate(r[c.du]):'',cu:String(r[c.cu]||'').trim(),tot:0,itot:0,bal:null,desc:''};M.set(no,o)}
    if(c.t>=0)o.tot=Math.max(o.tot,bkAmt(r[c.t]));if(c.it>=0)o.itot+=bkAmt(r[c.it]);if(c.b>=0&&r[c.b]!==''&&r[c.b]!=null)o.bal=bkAmt(r[c.b]);if(!o.desc&&c.de>=0)o.desc=String(r[c.de]||'').replace(/\s+/g,' ').trim().slice(0,50)});
  return{type:'inv',rows:[...M.values()].map(o=>Object.assign(o,{tot:o.tot||o.itot})).filter(o=>o.tot>0)};
}
function zhGuess(cu){
  const sv=(ZH.map&&ZH.map[low(cu)]);if(sv!==undefined)return sv;
  const k=low(cu).replace(/^(mr|mrs|ms|dr|er|ar)\.?\s*/,'').replace(/[^a-z0-9 ]/g,' ').trim();if(!k)return'';
  const sites=cbSites();let best=sites.find(s=>{const t=low(s).replace(/^(mr|mrs|ms)\.?\s*/,'').replace(/[^a-z0-9 ]/g,' ').trim();return t&&(t===k||t.includes(k)||k.includes(t))});return best||'';
}
function zhPlan(){
  const P={sites:{},unalloc:[],bills:[],warn:[]},inv=ZH.inv,pay=ZH.pay,cs={};
  const siteOf=cu=>ZH.cust[low(cu)];
  const bymap=new Map();inv.forEach(o=>{const s=siteOf(o.cu);if(!s)return;const b={id:'z'+skey(o.no).slice(0,40),site:s,no:o.no,d:o.d,du:o.du,tot:o.tot,desc:o.desc,cu:o.cu,rec:[],bal:o.bal};bymap.set(o.no,b)});
  const oldRec=id=>((S.cb||[]).find(x=>x.id===id)||{}).rec||[];
  const known=new Set(); // existing refs
  bymap.forEach(b=>{oldRec(b.id).forEach(r=>{if(r.ref)known.add(b.id+'|'+r.ref)})});
  const fifo={};bymap.forEach(b=>{(fifo[low(b.cu)]=fifo[low(b.cu)]||[]).push(b)});Object.values(fifo).forEach(a=>a.sort((x,y)=>String(x.d).localeCompare(String(y.d))));
  const put=(b,p,amt)=>{const ref=p.no+(p.iv?'#'+p.iv:'');if(known.has(b.id+'|'+ref)||b.rec.some(r=>r.ref===ref))return;b.rec.push({d:p.d,a:amt,m:p.m||'Bank',ref})};
  pay.forEach(p=>{const s=siteOf(p.cu);if(!s)return;let left=p.a;
    if(p.iv&&bymap.has(p.iv)){put(bymap.get(p.iv),p,p.a);return}
    const lst=fifo[low(p.cu)]||[];
    for(const b of lst){const got=b.rec.reduce((t,r)=>t+r.a,0)+oldRec(b.id).filter(r=>r.ref&&!b.rec.some(x=>x.ref===r.ref)).reduce((t,r)=>t+num(r.a),0),room=(b.bal!=null?b.tot-b.bal:b.tot)-got;if(room<=0.5||left<=0.5)continue;const a=Math.min(room,left);put(b,Object.assign({},p,{iv:'auto'}),a);left-=a}
    if(left>0.5)P.unalloc.push({cu:p.cu,s,d:p.d,a:left,no:p.no})});
  // align with Zoho balance when payments file missing / incomplete
  bymap.forEach(b=>{if(b.bal==null)return;const got=b.rec.reduce((t,r)=>t+r.a,0)+oldRec(b.id).filter(r=>!b.rec.some(x=>x.ref===r.ref)).reduce((t,r)=>t+num(r.a),0),want=b.tot-b.bal,diff=Math.round((want-got)*100)/100;
    if(diff>0.5&&!known.has(b.id+'|bal'))b.rec.push({d:b.d||today(),a:diff,m:'Zoho balance',ref:'bal'});else if(diff<-0.5)P.warn.push(b.no+': app shows ₹'+R(got)+' received but Zoho shows ₹'+R(want))});
  bymap.forEach(b=>{const x=P.sites[b.site]=P.sites[b.site]||{n:0,tot:0,rec:0};x.n++;x.tot+=b.tot;x.rec+=b.rec.reduce((t,r)=>t+r.a,0)+oldRec(b.id).filter(r=>!b.rec.some(y=>y.ref===r.ref)).reduce((t,r)=>t+num(r.a),0);P.bills.push(b)});
  return P;
}
function zhRender(){
  const o=document.getElementById('zhov');if(!o)return;const st=ZH.step,card=h=>'<div class="card" style="max-width:640px;width:100%;max-height:92vh;overflow:auto">'+h+'</div>';
  let h='<div class="row sp"><b>📥 Import from Zoho Books</b><button id="zhx" style="flex:0;white-space:nowrap">✕ Close</button></div>';
  if(st===1){
    h+='<div class="mu" style="margin-top:6px">Upload the files you export from Zoho Books. The app reads them, matches each customer to a site and creates all stage bills and payments – nothing to type again.</div>'+
    '<div class="card" style="margin:10px 0"><b>How to export in Zoho Books</b><div class="mu">1. <b>Sales → Invoices</b> → ⋯ → <b>Export Invoices</b> (CSV or Excel)<br>2. <b>Sales → Payments Received</b> → ⋯ → <b>Export Payments Received</b><br>Upload both together, or just the invoices file (it has a Balance column, so received amounts are worked out from it).</div></div>'+
    '<label for="zhf" class="ab" style="display:block;text-align:center;width:100%">📂 Choose CSV / Excel files</label><input id="zhf" type="file" multiple accept=".csv,.xls,.xlsx,text/csv" class="fh">'+
    (ZH.files.length?'<div style="margin-top:8px">'+ZH.files.map(f=>'<div class="rr"><span>'+(f.err?'⚠️':'✅')+' <b>'+E(f.name)+'</b><small>'+(f.err?E(f.err):(f.type==='inv'?f.n+' invoices':f.n+' payments'))+'</small></span></div>').join('')+'</div>':'')+
    (ZH.msg?'<div class="mu" style="margin-top:6px;color:var(--rd)">'+E(ZH.msg)+'</div>':'')+
    '<div class="row" style="margin-top:10px"><button class="p" id="zhn1" '+((ZH.inv.length||ZH.pay.length)?'':'disabled')+'>Next: match customers to sites ›</button></div>';
  }else if(st===2){
    const cu=Object.keys(ZH.cust).sort(),sites=cbSites();
    h+='<div class="mu" style="margin-top:6px">Choose the site for each Zoho customer. Your choice is remembered for next time.</div>'+cu.map(k=>{const nm=ZH.cn[k];return'<div class="card" style="margin:8px 0"><b>'+E(nm)+'</b><div class="mu">'+ZH.inv.filter(x=>low(x.cu)===k).length+' invoices · ₹ '+R(ZH.inv.filter(x=>low(x.cu)===k).reduce((t,x)=>t+x.tot,0))+'</div><select data-zc="'+E(k)+'" style="margin-top:6px"><option value="">— skip this customer —</option>'+sites.map(s=>'<option value="'+E(s)+'"'+(ZH.cust[k]===s?' selected':'')+'>'+E(s)+'</option>').join('')+'</select></div>'}).join('')+
    '<div class="row" style="margin-top:10px"><button id="zhb2" style="flex:0">‹ Back</button><button class="p" id="zhn2">Next: preview ›</button></div>';
  }else{
    const P=ZH.plan,sn=Object.keys(P.sites);
    h+='<div class="mu" style="margin-top:6px">Preview – nothing is saved until you press Import.</div>'+
    (sn.length?sn.map(s=>{const x=P.sites[s];return'<div class="card" style="margin:8px 0"><div class="row sp"><b>'+E(s)+'</b><span class="mu" style="flex:0">'+x.n+' bills</span></div><div class="tl"><span>Billed</span><b>₹ '+R(x.tot)+'</b></div><div class="tl"><span>Received</span><b style="color:var(--gr)">₹ '+R(x.rec)+'</b></div><div class="tl"><span>Balance</span><b style="color:'+(x.tot-x.rec>0.5?'var(--rd)':'')+'">₹ '+R(x.tot-x.rec)+' '+(x.tot?'<span class="mu">('+Math.round(x.rec/x.tot*100)+'% collected)</span>':'')+'</b></div></div>'}).join(''):'<div class="card mu">Nothing to import – no customer was matched to a site.</div>')+
    (P.unalloc.length?'<div class="card" style="border-left:4px solid #f5b546"><b>⚠ Payments not linked to an invoice</b><div class="mu">'+P.unalloc.slice(0,6).map(u=>E(dFmt(u.d))+' · '+E(u.cu)+' · ₹ '+R(u.a)).join('<br>')+(P.unalloc.length>6?'<br>+'+(P.unalloc.length-6)+' more':'')+'</div><div class="mu">These are advances/excess and are not added to any bill.</div></div>':'')+
    (P.warn.length?'<div class="card" style="border-left:4px solid #f5b546"><b>⚠ Differences with Zoho</b><div class="mu">'+P.warn.slice(0,6).map(E).join('<br>')+'</div></div>':'')+
    '<div class="mu">Safe to repeat: importing the same invoice again updates it, it never creates a duplicate. Bills already marked received in the app are kept.</div>'+
    '<div class="row" style="margin-top:10px"><button id="zhb3" style="flex:0">‹ Back</button><button class="p" id="zhgo" '+(ZH.busy||!P.bills.length?'disabled':'')+'>'+(ZH.busy?'Importing…':'✔ Import '+P.bills.length+' bills')+'</button></div>';
  }
  o.innerHTML=card(h);
}
async function zhLoad(files){
  ZH.msg='';
  for(const f of files){
    try{const r=zhParse(await zhText(f));
      if(r.err){ZH.files.push({name:f.name,err:r.err});continue}
      if(r.type==='inv'){ZH.inv=ZH.inv.filter(x=>!r.rows.some(y=>y.no===x.no)).concat(r.rows)}else{const have=new Set(ZH.pay.map(p=>p.no+'|'+p.a+'|'+p.d));ZH.pay=ZH.pay.concat(r.rows.filter(p=>!have.has(p.no+'|'+p.a+'|'+p.d)))}
      ZH.files.push({name:f.name,type:r.type,n:r.rows.length});
    }catch(e){ZH.files.push({name:f.name,err:e.message||'Could not read'})}
  }
  zhRender();
}
function zhToStep2(){
  ZH.cn={};[...ZH.inv.map(x=>x.cu),...ZH.pay.map(x=>x.cu)].forEach(c=>{if(c)ZH.cn[low(c)]=c});
  ZH.cust={};Object.keys(ZH.cn).forEach(k=>{ZH.cust[k]=zhGuess(ZH.cn[k])});
  const used=new Set(ZH.inv.map(x=>low(x.cu)));Object.keys(ZH.cn).forEach(k=>{if(!used.has(k)){delete ZH.cn[k];delete ZH.cust[k]}});
  ZH.step=2;zhRender();
}
async function zhImport(){
  if(ZH.busy)return;ZH.busy=true;zhRender();const P=ZH.plan,col=S.db.collection('cbill');let n=0,bad=0;
  try{await S.db.doc('access/zohomap').set({map:Object.assign({},ZH.map,Object.fromEntries(Object.keys(ZH.cust).map(k=>[k,ZH.cust[k]||''])))})}catch(e){}
  const ord={};
  for(const b of P.bills){
    try{const ex=(S.cb||[]).find(x=>x.id===b.id),keep=((ex&&ex.rec)||[]).filter(r=>!b.rec.some(y=>y.ref&&y.ref===r.ref)),oi=(ord[b.site]=ord[b.site]||cbBills(b.site).length)+1;ord[b.site]=oi;
      const doc={id:b.id,t:'b',site:b.site,name:'Invoice '+b.no+(b.desc?' – '+b.desc:''),pct:0,amt:b.tot,due:b.du||'',status:'raised',raisedOn:b.d||today(),inv:b.no,src:'zoho',o:ex?ex.o:oi,rec:keep.concat(b.rec),ts:Date.now()};
      await col.doc(b.id).set(doc);n++;
    }catch(e){bad++}
  }
  ZH.busy=false;const o=document.getElementById('zhov');if(o)o.remove();
  note(n+' bill(s) imported'+(bad?' · '+bad+' failed':''),bad?1:0);ZH.inv=[];ZH.pay=[];ZH.files=[];ZH.step=1;
  setTimeout(()=>{if(S.tab==='cbill')vCbill()},400);
}
function zhOpen(){
  if(!(isA()||pm('fin')))return note('Not allowed',1);
  if(document.getElementById('zhov'))return;
  ZH.step=1;ZH.files=[];ZH.inv=[];ZH.pay=[];ZH.msg='';
  const o=document.createElement('div');o.id='zhov';o.className='ov';document.body.appendChild(o);
  o.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='zhx'){o.remove()}else if(b.id==='zhn1')zhToStep2();else if(b.id==='zhb2'){ZH.step=1;zhRender()}else if(b.id==='zhn2'){ZH.plan=zhPlan();ZH.step=3;zhRender()}else if(b.id==='zhb3'){ZH.step=2;zhRender()}else if(b.id==='zhgo')zhImport()});
  o.addEventListener('change',e=>{const t=e.target;if(t.id==='zhf'){const fs=[...t.files];t.value='';zhLoad(fs)}else if(t.dataset&&t.dataset.zc){ZH.cust[t.dataset.zc]=t.value}});
  try{S.db.doc('access/zohomap').get().then(s=>{ZH.map=(s&&s.exists&&s.data().map)||{}}).catch(()=>{})}catch(e){}
  zhRender();
}

async function cblAct(a,b){
  if(!(isA()||pm('fin')))return note('No permission',1);
  const col=S.db.collection('cbill'),s=CB.site,id0=b.dataset.id,x=(S.cb||[]).find(q=>q.id===id0);
  const done=m=>{note(m);setTimeout(()=>{if(S.tab==='cbill')vCbill()},250)};
  try{
  if(a==='cblzoho'){zhOpen();return}
  if(a==='cblcon'){ovx('<b>Contract value – '+E(s)+'</b><label>Total contract value ₹</label><input id="cb_c" inputmode="decimal" value="'+(cbCon(s)||'')+'">','Save',async d=>{const v=num(d.querySelector('#cb_c').value);await col.doc('c_'+skey(s)).set({id:'c_'+skey(s),t:'c',site:s,contract:v,ts:Date.now()});done('Saved');return true});return}
  if(a==='cblstd'){const con=cbCon(s);if(!(con>0))return note('First set the contract value',1);if(!(await cf('Add standard stage bills for '+s+'? (You can edit amounts after.)')))return;const have=new Set(cbBills(s).map(q=>low(q.name)));let o=cbBills(s).length,n=0;for(const[nm,p]of CBSTD){if(have.has(low(nm)))continue;o++;n++;const id='b'+Date.now().toString(36)+n;await col.doc(id).set({id,t:'b',site:s,name:nm,pct:p,amt:Math.round(con*p/100),due:'',status:'planned',o,rec:[],ts:Date.now()})}done(n+' stage bill(s) added');return}
  if(a==='cbladd'){ovx('<b>Add stage bill – '+E(s)+'</b><label>Stage name</label><input id="cb_n" placeholder="e.g. Lintel level"><label>Amount ₹</label><input id="cb_a" inputmode="decimal">','Add',async d=>{const n=d.querySelector('#cb_n').value.trim(),v=num(d.querySelector('#cb_a').value);if(!n||!(v>0)){note('Enter name and amount',1);return false}const id='b'+Date.now().toString(36);await col.doc(id).set({id,t:'b',site:s,name:n,pct:0,amt:v,due:'',status:'planned',o:cbBills(s).length+1,rec:[],ts:Date.now()});done('Added');return true});return}
  if(!x)return;
  if(a==='cblraise'){ovx('<b>Raise bill – '+E(x.name)+'</b><div class="mu">Amount '+money0(x.amt)+'</div><label>Payment due date</label><input type="date" id="cb_d" value="'+dAdd(today(),15)+'">','Raise',async d=>{await col.doc(x.id).update({status:'raised',raisedOn:today(),due:d.querySelector('#cb_d').value||dAdd(today(),15)});done('Bill raised');return true});return}
  if(a==='cblrec'){const bal=num(x.amt)-cbRec(x);ovx('<b>Payment received – '+E(x.name)+'</b><label>Amount ₹</label><input id="cb_a" inputmode="decimal" value="'+Math.round(bal)+'"><label>Date</label><input type="date" id="cb_d" value="'+today()+'"><label>Mode</label><select id="cb_m"><option>Bank</option><option>Cash</option><option>Cheque</option><option>UPI</option></select><label>📎 Payment screenshot / proof (optional)</label><input id="cb_f" type="file" accept="image/*" multiple>','Save',async d=>{const v=num(d.querySelector('#cb_a').value);if(!(v>0)){note('Enter amount',1);return false}const cph=await payPh([...d.querySelector('#cb_f').files],{bill:x.id,site:s});const r=(x.rec||[]).concat([Object.assign({d:d.querySelector('#cb_d').value||today(),a:v,m:d.querySelector('#cb_m').value},cph.length?{ph:cph}:{})]);await col.doc(x.id).update({rec:r});done('Payment recorded');return true});return}
  if(a==='cbledit'){ovx('<b>Edit – '+E(x.name)+'</b><label>Stage name</label><input id="cb_n" value="'+E(x.name)+'"><label>Amount ₹</label><input id="cb_a" inputmode="decimal" value="'+num(x.amt)+'"><label>Due date</label><input type="date" id="cb_d" value="'+E(x.due||'')+'">','Save',async d=>{const v=num(d.querySelector('#cb_a').value);if(!d.querySelector('#cb_n').value.trim()||!(v>0)){note('Enter name and amount',1);return false}await col.doc(x.id).update({name:d.querySelector('#cb_n').value.trim(),amt:v,due:d.querySelector('#cb_d').value||''});done('Saved');return true});return}
  if(a==='cbldel'){if(!(await cf('Delete stage bill "'+x.name+'"?')))return;await col.doc(x.id).delete();done('Deleted')}
  }catch(e){note('Could not save: '+(e.code||e.message),1)}
}
