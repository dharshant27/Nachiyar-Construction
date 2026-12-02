/* ================= DIRECT EXPENSES (paid on the spot) ================= */
const OEC=[['site','🏗 Site expense'],['office','🏢 Office expense'],['other','📌 Other expense']];
const OEH={site:['Site petty / misc','Tea & food for workers','Tempo / transport','Fuel','Tools & hardware','Repairs & maintenance','Water / electricity (site)','Safety items','Site rent','Cleaning / scrap removal','Other site expense'],office:['Office rent','Electricity bill','Internet / phone','Stationery & printing','Tea & snacks','Repairs & maintenance','Travel','Fees / licence / tax','Salary advance','Other office expense'],other:['Donation / function','Owner / personal','Vehicle expense','Other']};
const OEM=MODES.filter(m=>m!=='Credit');
const OXV={m:'month',cat:'',site:'',q:'',nf:false,id:''};
const oeCan=()=>S.role!=='viewer'&&(isA()||pm('fin'));
const oeCl=c=>(OEC.find(x=>x[0]===c)||['',c||'Expense'])[1];
const oeMonth=d=>(d||'').slice(0,7);
function oeList(){
  const all=(S.oe||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.ts||0)-(a.ts||0)),F=OXV,mo=today().slice(0,7);
  const lm=(()=>{const d=new Date(mo+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()-1);return d.toISOString().slice(0,7)})();
  const q=low(F.q);
  return all.filter(x=>(F.m==='all'||oeMonth(x.date)===(F.m==='last'?lm:mo))&&(!F.cat||x.cat===F.cat)&&(!F.site||x.site===F.site)&&(!q||low([x.head,x.payee,x.desc,x.site,x.ref,x.byName].join(' ')).includes(q)));
}
function vOexp(){
  const F=OXV,all=S.oe||[],L=oeList(),tot=L.reduce((a,x)=>a+num(x.amt),0),can=oeCan();
  const by={};L.forEach(x=>{by[x.cat]=(by[x.cat]||0)+num(x.amt)});
  const sites=[...new Set(all.map(x=>x.site).filter(Boolean))].sort();
  let h='<div class="card"><div class="row sp"><b>💵 Expenses (paid on the spot)</b>'+(can?'<button class="p" data-act="oenew" style="flex:0;white-space:nowrap">➕ Add expense</button>':'')+'</div><div class="mu" style="margin-top:4px">Site, office or any other expense you pay directly – cash, UPI or bank. Separate from staff claims. Every entry goes to Accounts and Reports.</div>'+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'+[['month','This month'],['last','Last month'],['all','All']].map(x=>'<button data-act="oem" data-m="'+x[0]+'" class="'+(F.m===x[0]?'p':'')+'" style="flex:0;white-space:nowrap">'+x[1]+'</button>').join('')+'</div>'+
   '<div class="tot" style="margin-top:8px"><div class="tl big"><span>Total spent ('+L.length+')</span><b>₹ '+R(tot)+'</b></div>'+OEC.filter(c=>by[c[0]]).map(c=>'<div class="tl"><span>'+c[1]+'</span><b>₹ '+R(by[c[0]])+'</b></div>').join('')+'</div>'+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button data-act="oec" data-c="" class="'+(F.cat?'':'p')+'" style="flex:0;white-space:nowrap">All types</button>'+OEC.map(c=>'<button data-act="oec" data-c="'+c[0]+'" class="'+(F.cat===c[0]?'p':'')+'" style="flex:0;white-space:nowrap">'+c[1]+'</button>').join('')+'</div>'+
   '<div class="g2" style="margin-top:6px"><div><label>Site</label><select id="oe_fs"><option value="">All sites</option>'+sites.map(n=>'<option value="'+E(n)+'"'+(F.site===n?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select></div><div><label>Search</label><input id="oe_q" placeholder="🔎 head / paid to / note" value="'+E(F.q)+'"></div></div>'+
   '<div class="row" style="margin-top:8px"><button data-act="oecsv">⬇ Excel (CSV)</button></div></div>';
  if(F.nf&&can)h+=oeForm();
  h+='<div id="oe_l">'+oeRows(L)+'</div>';
  $('#view').innerHTML=h;
}
function oeRows(L){
  if(!L.length)return'<div class="card mu">No expenses here yet.'+(oeCan()?' Tap ➕ Add expense.':'')+'</div>';
  const A=isA();let last='';
  return L.map(x=>{
    const day=x.date!==last?(last=x.date,'<div class="mu" style="margin:10px 4px 2px"><b>'+E(dFmt(x.date))+'</b> · ₹ '+R(L.filter(y=>y.date===x.date).reduce((a,y)=>a+num(y.amt),0))+'</div>'):'';
    const mine=x.by===S.me.id&&x.date===today();
    return day+'<div class="card" data-oid="'+E(x.id)+'"><div class="row sp" style="flex-wrap:nowrap"><div style="flex:3;min-width:0"><b>'+E(x.head||oeCl(x.cat))+'</b><div class="mu">'+oeCl(x.cat)+(x.site?' · 🏗 '+E(sD(x.site)):'')+'</div>'+(x.payee?'<div>Paid to: <b>'+E(x.payee)+'</b></div>':'')+(x.desc?'<div class="mu">'+E(x.desc)+'</div>':'')+'<div class="mu">'+E(x.mode||'')+(x.ref?' · '+E(x.ref):'')+' · by '+E(x.byName||'')+(tmS(x.ts)?' · 🕒 '+tmS(x.ts):'')+'</div></div><div style="text-align:right;flex:1;white-space:nowrap"><b style="font-size:17px">₹ '+R(num(x.amt))+'</b></div></div>'+
      ((x.files||[]).length?'<div style="margin-top:6px">'+x.files.map((f,i)=>'<button data-act="oefv" data-fi="'+i+'" style="margin:3px 6px 0 0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">📎 '+E(f.name)+'</button>').join('')+'</div>':'')+
      ((A||(oeCan()&&mine))?'<div class="row" style="margin-top:8px"><button data-act="oeedit">✏️ Edit</button><button class="d" data-act="oedel">🗑 Delete</button></div>':'')+'</div>';
  }).join('');
}
function oeForm(){
  const v=OXV.id?(S.oe||[]).find(x=>x.id===OXV.id)||{}:{},cat=v.cat||'site',heads=OEH[cat];
  const payees=[...new Set((S.oe||[]).map(x=>x.payee).filter(Boolean))].sort();
  return'<div class="card" id="oefm"><b>'+(v.id?'✏️ Edit expense':'➕ New expense')+'</b>'+
   '<label>Type</label><div class="row" style="flex-wrap:wrap;gap:6px" id="oe_cats">'+OEC.map(c=>'<button data-act="oect" data-c="'+c[0]+'" class="'+(cat===c[0]?'p':'')+'" style="flex:0;white-space:nowrap">'+c[1]+'</button>').join('')+'</div><input type="hidden" id="oe_c" value="'+cat+'">'+
   '<div class="g2"><div><label>Date</label><input id="oe_d" type="date" value="'+E(v.date||today())+'"></div><div><label>Amount ₹</label><input id="oe_a" type="number" min="0" step="any" inputmode="decimal" value="'+E(v.amt||'')+'"></div></div>'+
   '<label>What was it for? (pick or type)</label><input id="oe_h" list="oe_hl" value="'+E(v.head||'')+'" placeholder="e.g. Tempo / transport"><datalist id="oe_hl">'+heads.map(x=>'<option value="'+E(x)+'">').join('')+'</datalist>'+
   '<label>Site'+(cat==='site'?' (required)':' (optional)')+'</label>'+siteSel('oe_s',v.site||OXV.site||'')+
   '<label>Paid to (person / shop)</label><input id="oe_p" list="oe_pl" value="'+E(v.payee||'')+'" placeholder="Name"><datalist id="oe_pl">'+payees.map(x=>'<option value="'+E(x)+'">').join('')+'</datalist>'+
   '<div class="g2"><div><label>Paid by</label><select id="oe_m">'+OEM.map(m=>'<option'+((v.mode||'Cash')===m?' selected':'')+'>'+m+'</option>').join('')+'</select></div><div><label>Reference (UTR / bill no.)</label><input id="oe_r" value="'+E(v.ref||'')+'"></div></div>'+
   '<label>Details / note</label><input id="oe_n" value="'+E(v.desc||'')+'" placeholder="Short note">'+
   '<label>📎 Bill / receipt / payment screenshot (photo or PDF)</label><input id="oe_f" type="file" multiple accept="image/*,.pdf">'+((v.files||[]).length?'<div class="mu">Already attached: '+v.files.map(f=>E(f.name)).join(', ')+'</div>':'')+
   '<div class="row" style="margin-top:10px"><button class="p" data-act="oesave" id="oe_sv">💾 Save</button><button data-act="oenew">Cancel</button></div></div>';
}
async function oeSave(){
  if(!oeCan())return note('You do not have permission',1);
  if(S.oeBusy)return;
  const g=id=>(($('#'+id)||{}).value||'').trim(),cat=g('oe_c')||'site',amt=Math.round(num(g('oe_a'))*100)/100,dt=g('oe_d')||today(),site=g('oe_s'),head=g('oe_h'),mode=g('oe_m')||'Cash';
  if(!(amt>0))return note('Enter the amount',1);
  if(!head)return note('Choose or type what it was for',1);
  if(cat==='site'&&!site)return note('Choose the site',1);
  const old=OXV.id?(S.oe||[]).find(x=>x.id===OXV.id):null,fl=[...((($('#oe_f')||{}).files)||[])];
  if(['UPI','Bank Transfer'].includes(mode)&&!fl.length&&!(old&&(old.files||[]).length)){note('Attach the payment screenshot for '+mode,1);return}
  S.oeBusy=1;const bt=$('#oe_sv');if(bt)bt.disabled=true;
  try{
    let fm=(old&&old.files)||[];if(fl.length){try{fm=fm.concat(await dpaUp(fl))}catch(e){return note(e.message||'Upload failed',1)}}
    const id=old?old.id:'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    const rec=Object.assign({},old||{},{id,cat,date:dt,amt,head,site,payee:g('oe_p'),mode,ref:g('oe_r'),desc:g('oe_n'),files:fm,by:old?old.by:S.me.id,byName:old?old.byName:chMe(),ts:old?old.ts:Date.now(),edTs:Date.now()});
    await S.db.collection('oexp').doc(id).set(rec);
    S.oe=(S.oe||[]).filter(x=>x.id!==id).concat([rec]);S.oeLoc=(S.oeLoc||[]).filter(x=>x.id!==id).concat([Object.assign({},rec,{_t:Date.now()})]);
    OXV.nf=false;OXV.id='';note('Expense saved – ₹ '+R(amt));vOexp();
  }catch(e){note('Could not save: '+(e.code||e.message),1)}
  finally{S.oeBusy=0;const b2=$('#oe_sv');if(b2)b2.disabled=false}
}
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-act^="oe"]');if(!b||S.tab!=='oexp')return;
  const a=b.dataset.act,card=b.closest('[data-oid]'),id=card&&card.dataset.oid,d=id&&(S.oe||[]).find(x=>x.id===id);
  if(a==='oenew'){OXV.nf=!OXV.nf||!!OXV.id&&false;OXV.id='';vOexp();if(OXV.nf)scrollTo(0,0)}
  else if(a==='oem'){OXV.m=b.dataset.m;vOexp()}
  else if(a==='oec'){OXV.cat=b.dataset.c;vOexp()}
  else if(a==='oect'){const c=b.dataset.c,cur=OXV.id?null:1;const keep={d:$('#oe_d').value,a:$('#oe_a').value,s:$('#oe_s').value,p:$('#oe_p').value,m:$('#oe_m').value,r:$('#oe_r').value,n:$('#oe_n').value};
    $('#oe_c').value=c;$$('#oe_cats button').forEach(x=>x.classList.toggle('p',x.dataset.c===c));$('#oe_hl').innerHTML=OEH[c].map(x=>'<option value="'+E(x)+'">').join('');$('#oe_h').value='';const lb=$('#oe_s').previousElementSibling;if(lb)lb.textContent='Site'+(c==='site'?' (required)':' (optional)')}
  else if(a==='oesave')oeSave();
  else if(a==='oeedit'&&d){OXV.id=d.id;OXV.nf=true;vOexp();scrollTo(0,0)}
  else if(a==='oedel'&&d){if(!(isA()||(d.by===S.me.id&&d.date===today())))return note('Not allowed',1);if(!(await cf('Delete this expense of ₹ '+R(num(d.amt))+'?')))return;try{await S.db.collection('oexp').doc(d.id).delete();S.oe=(S.oe||[]).filter(x=>x.id!==d.id);S.oeLoc=(S.oeLoc||[]).filter(x=>x.id!==d.id);note('Deleted');vOexp()}catch(x){note('Failed: '+(x.code||x.message),1)}}
  else if(a==='oefv'&&d)dpaView(d,+b.dataset.fi);
  else if(a==='oecsv'){const L=oeList();if(!S.dl)return note('Download not available in this view',1);const rows=[['Date','Type','Head','Site','Paid to','Amount','Mode','Reference','Note','Entered by']].concat(L.map(x=>[x.date,oeCl(x.cat).replace(/^\S+\s/,''),x.head||'',x.site||'',x.payee||'',x.amt,x.mode||'',x.ref||'',x.desc||'',x.byName||'']));
    try{await S.dl.save({filename:'expenses_'+today()+'.csv',data:'﻿'+rows.map(r=>r.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(',')).join('\n')})}catch(x){if(x.code!=='declined')note('Could not save',1)}}
});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='oe_fs'&&S.tab==='oexp'){OXV.site=t.value;vOexp()}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='oe_q'&&S.tab==='oexp'){OXV.q=t.value;const l=$('#oe_l');if(l)l.innerHTML=oeRows(oeList())}});


