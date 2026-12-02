/* ===== Contractor old balance (brought forward from closed sites) ===== */
S.cob=[];
const cobOf=n=>(S.cob||[]).filter(x=>lcK(x.con)===lcK(n)).reduce((a,x)=>a+num(x.amt),0);
function cobCard(){
  if(!isA())return'';
  const L=(S.cob||[]).slice().sort((a,b)=>String(a.con).localeCompare(String(b.con))||String(a.date).localeCompare(String(b.date))),tot=L.reduce((t,x)=>t+num(x.amt),0);
  return'<div class="card"><b>🏦 Contractor old balance</b><div class="mu" style="margin-top:4px">Amount still due to a contractor (or advance still with him) from earlier / closed sites, before this app. It is added to his <b>Previous balance</b> in the pay sheet, weekly statement and Accounts.</div><button class="p" data-act="cobadd" style="width:100%;margin-top:8px">➕ Add old balance</button>'+
  (L.length?'<div class="kp" style="margin-top:8px"><div class="k"><span>Entries</span><b>'+L.length+'</b></div><div class="k warn"><span>Old balance total</span><b>₹ '+R(tot)+'</b></div><div class="k"></div></div>'+L.map(x=>'<div class="rr" style="align-items:flex-start"><span><b>'+E(x.con)+'</b><small>'+E(x.site||'Old site')+' · as on '+E(dFmt(x.date))+(x.note?' · '+E(x.note):'')+'</small></span><span style="flex:0;white-space:nowrap"><b style="color:'+(num(x.amt)<0?'var(--gr)':'var(--rd)')+'">₹ '+R(x.amt)+'</b> <button data-act="cobedit" data-id="'+E(x.id)+'" style="padding:4px 8px;min-height:32px">✏</button> <button class="d" data-act="cobdel" data-id="'+E(x.id)+'" style="padding:4px 8px;min-height:32px">🗑</button></span></div>').join(''):'<div class="mu" style="margin-top:8px">No old balance entered yet.</div>')+'</div>'
}
function cobForm(id){
  if(!isA())return;const cur=id&&(S.cob||[]).find(x=>x.id===id),names=conNames();
  if(!names.length)return note('First add contractors in Masters',1);
  ovx('<b>🏦 '+(cur?'Edit':'Add')+' contractor old balance</b><label>Contractor</label><select id="cb_c"><option value="">— choose —</option>'+names.map(n=>'<option'+(cur&&lcK(cur.con)===lcK(n)?' selected':'')+'>'+E(n)+'</option>').join('')+'</select><label>Old balance ₹ (due to contractor)</label><input id="cb_a" inputmode="decimal" placeholder="e.g. 45000  (negative = advance still with him)" value="'+(cur?E(cur.amt):'')+'"><label>Old site / work (optional)</label><input id="cb_s" placeholder="e.g. Mr.X – Anna Nagar (closed)" value="'+E(cur?cur.site||'':'')+'"><label>Balance as on</label><input id="cb_d" type="date" value="'+E(cur?cur.date:today())+'"><label>Note (optional)</label><input id="cb_n" placeholder="e.g. as per old book" value="'+E(cur?cur.note||'':'')+'">','💾 Save',async d=>{
    const c=d.querySelector('#cb_c').value,a=parseFloat(d.querySelector('#cb_a').value),dt=d.querySelector('#cb_d').value;
    if(!c){note('Choose a contractor',1);return false}if(isNaN(a)||a===0){note('Enter the old balance amount',1);return false}if(!dt){note('Choose the date',1);return false}
    const nid=cur?cur.id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    try{await S.db.collection('cob').doc(nid).set({id:nid,con:c,amt:Math.round(a*100)/100,date:dt,site:d.querySelector('#cb_s').value.trim(),note:d.querySelector('#cb_n').value.trim(),by:S.me.id,byName:S.me.name,ts:Date.now()});note('Old balance saved for '+c);return true}
    catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
}
async function cobDel(id){
  if(!isA())return;const x=(S.cob||[]).find(y=>y.id===id);if(!x)return;
  if(!(await cf('Delete old balance of "'+x.con+'" (₹ '+R(x.amt)+')?')))return;
  try{await S.db.collection('cob').doc(id).delete();note('Old balance deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}
}

