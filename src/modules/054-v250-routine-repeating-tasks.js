/* ===== v250: Routine (repeating) tasks ===== */
const RTD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
S.rt=S.rt||[];
function rtDue(r,d){
  if(!r||r.on===false)return false;if(r.start&&d<r.start)return false;if(r.end&&d>r.end)return false;
  const wd=new Date(d+'T00:00:00Z').getUTCDay();
  if(r.freq==='daily')return r.skipSun?wd!==0:true;
  if(r.freq==='weekly')return(r.days||[]).includes(wd);
  if(r.freq==='monthly')return +d.slice(8,10)===Math.min(+r.dom||1,dim(d.slice(0,7)));
  return false;
}
const rtFreqTx=r=>r.freq==='daily'?'Every day'+(r.skipSun?' (except Sunday)':''):r.freq==='weekly'?'Every '+(r.days||[]).map(i=>RTD[i]).join(', '):'Monthly – day '+(r.dom||1);
async function rtLoad(){try{const g=await S.db.collection('troute').get();S.rt=(g.docs||[]).map(d=>d.data()).sort((a,b)=>(a.ts||0)-(b.ts||0));S.rtOk=1}catch(e){S.rtErr=(e&&(e.code||e.message))||'error'}}
async function rtGen(){
  if(rtGen.busy||!S.db||!S.me||!S.me.id)return;rtGen.busy=1;
  try{
    await rtLoad();const T=today(),col=S.db.collection('tasks');let n=0;
    for(const r of S.rt){
      if(r.on===false||!(r.asg||[]).length)continue;
      if(!(canAllot()||(r.asg||[]).includes(S.me.id)))continue;
      for(let k=7;k>=0;k--){
        const d=dAdd(T,-k);if(!rtDue(r,d))continue;
        const id='rt_'+r.id+'_'+d;if(rtGen.seen[id])continue;rtGen.seen[id]=1;
        const sn=await col.doc(id).get();if(sn.exists)continue;
        const an={};(r.asg||[]).forEach(i=>an[i]=(r.an&&r.an[i])||nameOf(i));
        try{await col.doc(id).set({id,site:r.site||'🏢 Office',t:'🔁 '+r.t,cat:r.cat||'wrk',pri:r.pri||'m',due:d,d:r.d||'',chk:(r.chk||[]).slice(),asg:r.asg.slice(),an,ph:[],ref:null,rt:r.id,by:r.by||S.me.id,byName:r.byName||'Admin',ts:Date.now()});n++}catch(e){}
      }
    }
    if(n){S.tkOk=0;S.tkTry=0;S.tkc={};if(S.tab==='tasks')vTasks()}
  }catch(e){}
  rtGen.busy=0;
}
rtGen.seen={};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(rtGen,2500)});
function rtView(){
  const V=S.tkv;if(!S.tkOk&&!S.tkTry){S.tkTry=1;S.db.collection('tasks').get().then(g=>{S.tk=(g.docs||[]).map(d=>d.data());S.tkc={};S.tkOk=1;if(S.tab==='tasks'&&V.rtv)rtView()}).catch(()=>{})}
  if(!S.rtOk&&!S.rtErr)rtLoad().then(()=>{if(S.tab==='tasks'&&V.rtv)rtView()});
  const T=today(),days=[6,5,4,3,2,1,0].map(k=>dAdd(T,-k));
  let h='<div class="card"><div class="row sp"><b>🔁 Routine tasks</b><button data-act="rtback" style="flex:0;white-space:nowrap">‹ Tasks</button></div><div class="mu" style="margin-top:4px">ஒரு தடவை set பண்ணினா போதும் – தினமும் / வாரம் / மாதம் தானா task உருவாகும். Staff-க்கு "My tasks"-ல் வரும்.</div><div class="pr" style="margin-top:8px"><button class="p" data-act="rtnew">➕ New routine</button></div></div>';
  if(S.rtErr)h+='<div class="card errc">Could not load routines ('+E(S.rtErr)+')</div>';
  if(!S.rt.length&&S.rtOk)h+='<div class="card mu">No routines yet. உதா: "காலை site photo upload" – daily, "Weekly stock check" – Saturday.</div>';
  S.rt.forEach(r=>{
    const ppl=(r.asg||[]).map(i=>({id:i,n:(r.an&&r.an[i])||nameOf(i)}));
    const rows=ppl.map(p=>'<tr><td>'+E(p.n)+'</td>'+days.map(d=>{
      if(!rtDue(r,d))return'<td class="r mu">–</td>';
      const t=(S.tk||[]).find(x=>x.id==='rt_'+r.id+'_'+d);if(!t)return'<td class="r mu">'+(d>T?'':'·')+'</td>';
      let st;try{st=tkSt(t)}catch(e){return'<td class="r">?</td>'}
      return st.status==='ok'?'<td class="r" style="color:var(--gr)">✔</td>':st.dn&&st.dn[p.id]?'<td class="r" style="color:var(--gr)">✓</td>':d<T?'<td class="r" style="color:var(--rd)">✗</td>':'<td class="r" style="color:var(--or)">⏳</td>'}).join('')+'</tr>').join('');
    h+='<div class="card"'+(r.on===false?' style="opacity:.6"':'')+'><div class="row sp"><b>'+E(r.t)+'</b><span class="mu">'+(r.on===false?'⏸ Paused':'▶ Active')+'</span></div><div class="mu">'+E(rtFreqTx(r))+(r.site?' · '+E(r.site):'')+(r.start?' · from '+dFmt(r.start):'')+'</div>'+
      '<div class="sc" style="margin-top:6px"><table><tr><th>Person</th>'+days.map(d=>'<th class="r">'+RTD[new Date(d+'T00:00:00Z').getUTCDay()][0]+'<br><span class="mu">'+d.slice(8)+'</span></th>').join('')+'</tr>'+rows+'</table></div><div class="mu">✓ done · ✔ verified · ✗ missed · ⏳ today pending</div>'+
      '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button data-act="rtedit" data-id="'+E(r.id)+'">✏ Edit</button><button data-act="rtpause" data-id="'+E(r.id)+'">'+(r.on===false?'▶ Resume':'⏸ Pause')+'</button><button class="d" data-act="rtdel" data-id="'+E(r.id)+'">🗑 Delete</button></div></div>';
  });
  $('#view').innerHTML=h;
}
function rtForm(r){
  r=r||{freq:'daily',days:[1,2,3,4,5,6],dom:1,pri:'m',cat:'wrk',asg:[],chk:[],on:true,start:today()};
  const st=staff();
  const d=ovx('<b>'+(r.id?'✏ Edit routine':'🔁 New routine task')+'</b><label>Task title</label><input id="rt_t" value="'+E(r.t||'')+'" placeholder="e.g. Morning site photo upload">'+
    '<label>Details / instructions</label><input id="rt_d" value="'+E(r.d||'')+'">'+
    '<label>Checklist (separate points with ; )</label><input id="rt_c" value="'+E((r.chk||[]).join('; '))+'" placeholder="Photo; Attendance; Material check">'+
    '<div class="g2"><div><label>Repeat</label><select id="rt_f"><option value="daily"'+(r.freq==='daily'?' selected':'')+'>Daily</option><option value="weekly"'+(r.freq==='weekly'?' selected':'')+'>Weekly (choose days)</option><option value="monthly"'+(r.freq==='monthly'?' selected':'')+'>Monthly</option></select></div><div><label>Priority</label><select id="rt_p">'+TPRI.map(p=>'<option value="'+p[0]+'"'+(r.pri===p[0]?' selected':'')+'>'+p[1]+'</option>').join('')+'</select></div></div>'+
    '<label style="display:flex;gap:8px;align-items:center;font-weight:normal;margin-top:8px"><input type="checkbox" id="rt_s" style="width:auto"'+(r.skipSun?' checked':'')+'>Daily – skip Sunday</label>'+
    '<label>Weekly days</label><div class="row" style="flex-wrap:wrap;gap:8px">'+RTD.map((n,i)=>'<label style="display:flex;gap:4px;align-items:center;font-weight:normal;font-size:13px"><input type="checkbox" data-rd="'+i+'" style="width:auto"'+((r.days||[]).includes(i)?' checked':'')+'>'+n+'</label>').join('')+'</div>'+
    '<div class="g2"><div><label>Monthly – day of month</label><input id="rt_m" inputmode="numeric" value="'+(r.dom||1)+'"></div><div><label>Start from</label><input type="date" id="rt_st" value="'+E(r.start||today())+'"></div></div>'+
    '<label>Site (optional)</label><input id="rt_site" value="'+E(r.site||'')+'" placeholder="Site name or leave blank = Office">'+
    '<div class="row sp" style="margin-top:8px"><label style="margin:0">Assign to</label><button type="button" id="rt_all" style="flex:0;white-space:nowrap;min-height:30px;padding:4px 10px">Select all</button></div>'+
    st.map(p=>'<label style="display:flex;gap:8px;align-items:center;font-weight:normal;margin:6px 0;font-size:14px"><input type="checkbox" data-ra="'+E(p.id)+'" style="width:auto"'+((r.asg||[]).includes(p.id)?' checked':'')+'>'+E(p.name)+'</label>').join(''),
    'Save',async d=>{
      const t=d.querySelector('#rt_t').value.trim(),asg=[...d.querySelectorAll('[data-ra]')].filter(x=>x.checked).map(x=>x.dataset.ra),fr=d.querySelector('#rt_f').value,days=[...d.querySelectorAll('[data-rd]')].filter(x=>x.checked).map(x=>+x.dataset.rd);
      if(!t){note('Enter the task title',1);return false}if(!asg.length){note('Choose at least one person',1);return false}
      if(fr==='weekly'&&!days.length){note('Choose at least one day',1);return false}
      const an={};asg.forEach(i=>an[i]=nameOf(i));const id=r.id||'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);
      const doc={id,t,d:d.querySelector('#rt_d').value.trim(),chk:d.querySelector('#rt_c').value.split(';').map(x=>x.trim()).filter(Boolean),freq:fr,days,skipSun:d.querySelector('#rt_s').checked,dom:Math.max(1,Math.min(31,Math.round(+d.querySelector('#rt_m').value)||1)),start:d.querySelector('#rt_st').value||today(),site:d.querySelector('#rt_site').value.trim(),pri:d.querySelector('#rt_p').value,cat:r.cat||'wrk',asg,an,on:r.on!==false,by:r.by||S.me.id,byName:r.byName||(S.me.name&&S.me.name!=='User'?S.me.name:'Admin'),ts:r.ts||Date.now()};
      try{await S.db.collection('troute').doc(id).set(doc);const i=S.rt.findIndex(x=>x.id===id);if(i>=0)S.rt[i]=doc;else S.rt.push(doc);rtGen.seen={};note('Routine saved – tasks will appear automatically');setTimeout(async()=>{await rtGen();if(S.tkv.rtv&&S.tab==='tasks')rtView()},50);if(S.tkv.rtv)rtView();return true}catch(e){note('Could not save: '+(e.code||e.message),1);return false}
    });
  const all=d.querySelector('#rt_all');if(all)all.onclick=()=>{const bx=[...d.querySelectorAll('[data-ra]')],on=bx.some(x=>!x.checked);bx.forEach(x=>x.checked=on)};
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act="rtmgr"],[data-act="rtback"],[data-act="rtnew"],[data-act="rtedit"],[data-act="rtpause"],[data-act="rtdel"]');if(!b)return;e.preventDefault();e.stopPropagation();
  const a=b.dataset.act,V=S.tkv,r=S.rt.find(x=>x.id===b.dataset.id);
  if(a==='rtmgr'){V.rtv=1;rtView()}else if(a==='rtback'){V.rtv=0;vTasks()}else if(a==='rtnew')rtForm();else if(a==='rtedit'&&r)rtForm(r);
  else if(a==='rtpause'&&r){try{r.on=r.on===false;await S.db.collection('troute').doc(r.id).set(r);if(r.on)rtGen.seen={};note(r.on?'Routine resumed':'Routine paused');rtView();if(r.on)rtGen()}catch(x){note('Could not save: '+(x.code||x.message),1)}}
  else if(a==='rtdel'&&r){if(!(await cf('Delete routine "'+r.t+'"? Tasks already created stay.')))return;try{await S.db.collection('troute').doc(r.id).delete();S.rt=S.rt.filter(x=>x.id!==r.id);note('Routine deleted');rtView()}catch(x){note('Could not delete: '+(x.code||x.message),1)}}
},true);
