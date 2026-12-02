/* ===== ➕ New menu: one place to start any entry ===== */
function newGo(tab,act,data){go(tab);setTimeout(()=>{const b=document.createElement('button');b.dataset.act=act;Object.entries(data||{}).forEach(([k,v])=>b.dataset[k]=v);b.style.display='none';(document.querySelector('#view')||document.body).appendChild(b);b.click();b.remove()},300)}
const nmClick=(act,data)=>{const b=document.createElement('button');b.dataset.act=act;Object.entries(data||{}).forEach(([k,v])=>b.dataset[k]=v);b.style.display='none';(document.querySelector('#view')||document.body).appendChild(b);b.click();b.remove()};
function payRecv(){
  if(!(isA()||pm('fin')))return note('Only Admin / accounts can record client payments',1);
  const sites=cbSites().filter(n=>sfSum(n).tot>0.5||cbBills(n).length||sfX(n).length);if(!sites.length)return note('No client payments set up yet – open Client payments & commitments first',1);
  const tg=site=>{const L=[];cbBills(site).forEach(b=>{const bal=num(b.amt)-cbRec(b);if(bal>0.5)L.push({id:b.id,l:b.name+' (stage)'+(b.status==='raised'?'':' – not raised yet'),bal,raise:b.status!=='raised'})});sfX(site).forEach(b=>{const bal=num(b.amt)-cbRec(b);if(bal>0.5)L.push({id:b.id,l:b.name+' (additional)',bal})});return L};
  let cur=tg(sites[0]);
  const d=ovx('<b>💰 Payment received from client</b><label>Site</label><select id="pr_s">'+sites.map(n=>'<option value="'+E(n)+'">'+E(siteLbl(n))+'</option>').join('')+'</select><label>Against which payment</label><select id="pr_t"></select><label>Amount ₹</label><input id="pr_a" inputmode="decimal"><label>Date</label><input type="date" id="pr_d" value="'+today()+'"><label>Mode</label><select id="pr_m"><option>Bank</option><option>Cash</option><option>Cheque</option><option>UPI</option></select>','Save',async d=>{
    const t=cur[+d.querySelector('#pr_t').value],v=num(d.querySelector('#pr_a').value);if(!t)return note('Nothing pending for this site',1)&&false;if(!(v>0))return note('Enter the amount',1)&&false;
    const x=(S.cb||[]).find(q=>q.id===t.id);if(!x)return note('Not found',1)&&false;
    const u={rec:(x.rec||[]).concat([{d:d.querySelector('#pr_d').value||today(),a:v,m:d.querySelector('#pr_m').value}])};if(t.raise){u.status='raised';u.raisedOn=today();u.due=x.due||dAdd(today(),15)}
    try{await S.db.collection('cbill').doc(x.id).update(u);note('Payment recorded – ₹ '+R(v).replace(/\.00$/,''));setTimeout(()=>{sfRef();if(S.tab==='cbill')vCbill()},300);return true}catch(e){note('Could not save: '+(e.code||e.message),1);return false}});
  const fill=()=>{const sel=d.querySelector('#pr_t');cur=tg(d.querySelector('#pr_s').value);sel.innerHTML=cur.length?cur.map((t,i)=>'<option value="'+i+'">'+E(t.l)+' – ₹'+R(t.bal).replace(/\.00$/,'')+'</option>').join(''):'<option value="">Nothing pending</option>';d.querySelector('#pr_a').value=cur[0]?Math.round(cur[0].bal):''};
  d.querySelector('#pr_s').onchange=fill;d.querySelector('#pr_t').onchange=e=>{const t=cur[+e.target.value];if(t)d.querySelector('#pr_a').value=Math.round(t.bal)};fill();
}
function nmShow(title,G,back){
  const av=tabKeys(),fin=isA()||pm('fin'),fn=[];let h='<b>'+title+'</b>';
  G.forEach(g=>{const it=g[1].filter(x=>x[2]==='*'||(x[2]==='$'?fin:av.includes(x[2])));if(!it.length)return;h+='<div class="mu" style="margin:10px 2px 4px;font-weight:700">'+g[0]+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+it.map(x=>{fn.push(x[3]);return'<button data-nm="'+(fn.length-1)+'" style="display:block;text-align:left;padding:10px;line-height:1.25;min-height:54px"><span style="display:block;font-size:1.25em">'+x[0]+'</span><span style="display:block">'+E(x[1])+'</span>'+(x[4]?'<span class="mu" style="display:block;font-size:.78em;font-weight:400">'+E(x[4])+'</span>':'')+'</button>'}).join('')+'</div>'});
  const d=document.createElement('div');d.className='ov';d.innerHTML='<div class="card" style="max-width:520px;margin-top:5vh">'+h+'<div class="row" style="margin-top:12px">'+(back?'<button id="nm_b">← Back</button>':'')+'<button id="nm_x">Close</button></div></div>';document.body.appendChild(d);
  d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='nm_x'){d.remove();return}if(b.id==='nm_b'){d.remove();newMenu();return}if(b.dataset.nm!==undefined){d.remove();fn[+b.dataset.nm]()}});
}
function newMenu(){
  const lab=sub=>()=>{S.lab.sub=sub;go('labour')};
  nmShow('➕ New – what do you want to do?',[
   ['💰 Money',[
    ['⬆️','Payment made','*',()=>newPay(),'vendor, labour, staff, claim…'],
    ['⬇️','Payment received','$',()=>payRecv(),'from client (stage / extra work)'],
    ['💼','Give petty cash / advance','accounts',()=>pcForm('adv')]]],
   ['🧾 Purchase & expenses',[
    ['🧾','Purchase bill / voucher','form',()=>go('form')],
    ['🛒','Purchase order','po',()=>newGo('po','pnew')],
    ['📝','Material indent','indent',()=>newGo('indent','indadd')],
    ['💵','Daily expense (paid on the spot)','oexp',()=>newGo('oexp','oenew')],
    ['💸','Claim – daily expense','claims',()=>newGo('claims','clnew',{k:'exp'})],
    ['⛽','Claim – petrol','claims',()=>newGo('claims','clnew',{k:'fuel'})],
    ['🧾','Client expense (to claim back)','cxe',()=>newGo('cxe','cxenew')]]],
   ['📝 Client & sales',[
    ['📝','Quotation','quot',()=>quEdit(null,{})],
    ['🧭','Client payments & commitments','sflow',()=>go('sflow')],
    ['📐','Site Estimator (extras quote, BOQ, labour bill)','estq',()=>go('estq')],
    ['💰','Stage bills / contract value','cbill',()=>go('cbill')],
    ['🔁','Variation / extra work','cvar',()=>newGo('cvar','cvxadd')],
    ['✅','Drawing for approval','dpa',()=>newGo('dpa','dpanew')],
    ['📞','Enquiry','lead',()=>newGo('lead','rgadd',{k:'lead'})]]],
   ['🏗 Site & team',[
    ['👷','Today\'s labour sheet','labour',()=>newGo('labour','lbnew')],
    ['📌','Task','tasks',()=>newGo('tasks','tknew')],
    ['🔧','Snag item','snag',()=>newGo('snag','rgadd',{k:'snag'})],
    ['🦺','Safety entry','safe',()=>newGo('safe','rgadd',{k:'safe'})],
    ['📍','Site visit check-in','attend',()=>go('attend')],
    ['📷','Site photo','gallery',()=>go('gallery')],
    ['🎥','Meeting','meet',()=>newGo('meet','mtnew')],
    ['📇','Contact','contacts',()=>newGo('contacts','cnew')]]],
   ['📤 Send & share',[
    ['💬','Message maker (chase vendor, remind client)','msgs',()=>go('msgs')],
    ['📣','Client report','dwr',()=>go('dwr')],
    ['📤','Day summary','$',()=>nmClick('rpgo',{id:'day'})]]],
   ['📊 Check & ask',[
    ['📊','Site profit','$',()=>nmClick('rpgo',{id:'profit'})],
    ['⏰','Vendor dues','$',()=>nmClick('rpgo',{id:'vdue'})],
    ['🤖','Site AI – ask anything','ai',()=>go('ai')],
    ['✏️','Quick design / estimate','qdesign',()=>go('qdesign')]]]]);
}
function newPay(){
  nmShow('⬆️ Payment made – to whom?',[
   ['Pay',[
    ['🏪','Vendor (bill payment)','bank',()=>go('bank'),'Bank & UPI → 💳 Pay'],
    ['👷','Labour contractors','labour',()=>{S.lab.sub='cpay';go('labour')},'contractor pay sheet'],
    ['📅','Weekly labour salary','labour',()=>{S.lab.sub='week';go('labour')}],
    ['🏗','Stage contractors','labour',()=>{S.lab.sub='ct';go('labour')},'advance / stage payment'],
    ['🧑‍💼','Staff salary','pay',()=>go('pay')],
    ['💸','Staff claims','claims',()=>go('claims'),'pay approved claims'],
    ['🧾','Pay an existing bill','list',()=>go('list'),'open bill → ＋ Payment'],
    ['💵','Daily expense','oexp',()=>newGo('oexp','oenew')]]]],true);
}
const SLK=[['cbill','💰 Billing'],['cvar','🔁 Variations'],['latt','🧑‍🏭 Attendance'],['gallery','📷 Photos'],['snag','🔧 Snags'],['checklist','📋 Checklist'],['dwr','📣 Client report'],['tasks','📌 Tasks'],['safe','🦺 Safety'],['store','📦 Store'],['eqp','🧰 Tools'],['rp:profit','📊 Profit'],['rp:gantt','📅 Timeline']];
function siteLinks(site,cur){
  if(!site)return'';const av=tabKeys();
  const L=SLK.filter(x=>x[0]!==cur&&(x[0].startsWith('rp:')?(isA()||pm('fin')):av.includes(x[0])));
  return'<div class="sl" style="margin-top:10px">'+(cur!=='sites'?'<button data-act="hubopen" data-s="'+E(site)+'" class="here">🏗 '+E(site)+' hub</button>':'')+L.map(x=>'<button data-act="hubgo" data-m="'+x[0]+'" data-s="'+E(site)+'">'+x[1]+'</button>').join('')+'</div>';
}

