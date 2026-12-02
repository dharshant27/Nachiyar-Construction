/* ================= v158: Group meet portal (video link + attendance) ================= */
const MT_NEW='https://meet.google.com/new';
const mtNormLink=x=>{x=String(x||'').trim();if(/^[a-z]{3}-[a-z]{4}-[a-z]{3}$/i.test(x))return'https://meet.google.com/'+x.toLowerCase();if(/^(meet\.google\.com|zoom\.us|[\w.-]*zoom\.us|teams\.microsoft\.com|meet\.jit\.si)\//i.test(x))x='https://'+x;return /^https?:\/\/[^\s]+$/i.test(x)?x:''};
const mtMine=m=>isA()||m.host===S.me.id||(m.inv||[]).includes('*')||(m.inv||[]).includes(S.me.id);
const mtCanEdit=m=>isA()||m.host===S.me.id;
const mtWhen=m=>m.date?dmy(m.date)+(m.time?' · '+m.time:''):'';
const mtInvNames=m=>(m.inv||[]).includes('*')?'Everyone':(m.inv||[]).map(nameOf).join(', ')||'Only host';
function mtCard(m,live){
  const j=Object.values(m.joined||{}),me=(m.joined||{})[S.me.id];
  return'<div class="card" style="'+(live?'border:2px solid #16a34a':'')+'"><div class="row sp"><b>'+(live?'🔴 ':'')+E(m.title||'Meeting')+'</b><span class="b '+(live?'po-verified':'po-pending')+'" style="flex:0;white-space:nowrap">'+(live?'LIVE':'Scheduled')+'</span></div>'+
  '<div class="mu">Host: <b>'+E(m.hostName||nameOf(m.host))+'</b>'+(m.date?' · 🗓 '+E(mtWhen(m)):'')+'</div>'+
  (m.agenda?'<div style="margin-top:6px;white-space:pre-wrap">'+E(m.agenda)+'</div>':'')+
  '<div class="mu" style="margin-top:6px">Invited: '+E(mtInvNames(m))+'</div>'+
  (j.length?'<div class="mu" style="margin-top:4px">✅ Joined ('+j.length+'): '+E(j.map(x=>x.n).join(', '))+'</div>':'')+
  '<div class="row" style="margin-top:8px">'+(live&&m.link?'<a class="fb p" data-act="mtj" data-id="'+E(m.id)+'" href="'+E(m.link)+'" target="_blank" rel="noopener" style="text-decoration:none;text-align:center;flex:2">🎥 '+(me?'Re-join':'Join now')+'</a>':'')+
  (!live&&mtCanEdit(m)?'<button class="p" data-act="mtlive" data-id="'+E(m.id)+'">▶ Start now</button>':'')+
  (live&&mtCanEdit(m)?'<button data-act="mtend" data-id="'+E(m.id)+'">⏹ End</button>':'')+
  '<button class="g" data-act="mtwa" data-id="'+E(m.id)+'">📤 Share</button>'+
  (mtCanEdit(m)?'<button class="g" data-act="mtedit" data-id="'+E(m.id)+'">✏️</button><button class="d" data-act="mtdel" data-id="'+E(m.id)+'">🗑</button>':'')+'</div></div>';
}
function meetBanner(){
  const L=(S.mt||[]).filter(m=>m.status==='live'&&mtMine(m));if(!L.length)return'';
  return L.map(m=>'<div class="card" style="margin-top:10px;border:2px solid #16a34a"><div class="row sp"><div><b>🔴 Meeting live: '+E(m.title||'Meeting')+'</b><div class="mu">Host '+E(m.hostName||nameOf(m.host))+' · '+Object.keys(m.joined||{}).length+' joined</div></div><a class="fb p" data-act="mtj" data-id="'+E(m.id)+'" href="'+E(m.link||'#')+'" target="_blank" rel="noopener" style="flex:0;white-space:nowrap;text-decoration:none;padding:10px 14px">🎥 Join</a></div></div>').join('');
}
function vMeet(){
  const all=(S.mt||[]).filter(mtMine),t=today();
  const live=all.filter(m=>m.status==='live'),up=all.filter(m=>m.status!=='live'&&m.status!=='ended'&&(m.date||t)>=t).sort((a,b)=>((a.date||'')+(a.time||'')).localeCompare((b.date||'')+(b.time||''))),
  past=all.filter(m=>m.status==='ended'||(m.status!=='live'&&(m.date||t)<t)).sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,15);
  let h='<div class="card"><div class="row sp"><b>🎥 Group Meet</b><button class="p" data-act="mtnew" style="flex:0;white-space:nowrap">➕ New meeting</button></div><div class="mu" style="margin-top:4px">Start a group video meeting for all staff. Staff get a live banner on their Home page and tap <b>Join</b>; attendance is recorded automatically. Video runs in Google Meet (or Zoom / Teams link you paste).</div></div>';
  h+=live.length?'<h2 class="hd">🔴 Live now</h2>'+live.map(m=>mtCard(m,true)).join(''):'';
  h+='<h2 class="hd">📅 Upcoming</h2>'+(up.length?up.map(m=>mtCard(m,false)).join(''):'<div class="card mu">No upcoming meetings. Tap ➕ New meeting.</div>');
  h+=past.length?'<h2 class="hd">🕘 Past meetings</h2>'+past.map(m=>'<div class="card"><div class="row sp"><b>'+E(m.title||'Meeting')+'</b><span class="mu" style="flex:0;white-space:nowrap">'+E(mtWhen(m)||'')+'</span></div><div class="mu">Host '+E(m.hostName||nameOf(m.host))+' · ✅ '+Object.keys(m.joined||{}).length+' attended'+(Object.keys(m.joined||{}).length?': '+E(Object.values(m.joined).map(x=>x.n).join(', ')):'')+'</div>'+(mtCanEdit(m)?'<div class="row" style="margin-top:6px"><button class="g" data-act="mtdel" data-id="'+E(m.id)+'">🗑 Delete</button></div>':'')+'</div>').join(''):'';
  $('#view').innerHTML=h;
}
function mtForm(id){
  if(S.role==='viewer')return note('View only – cannot create meetings',1);
  const m=id?(S.mt||[]).find(x=>x.id===id):null,st=staff().filter(x=>x.id!==S.me.id),all=!m||(m.inv||[]).includes('*');
  const d=ovx('<b>'+(m?'Edit':'New')+' meeting</b><label>Meeting title</label><input id="mt_t" value="'+E(m?m.title||'':'').replace(/"/g,'&quot;')+'" placeholder="e.g. Weekly site review"><label>Agenda (optional)</label><textarea id="mt_a" rows="3" placeholder="Points to discuss">'+E(m?m.agenda||'':'')+'</textarea><div class="g2"><div><label>Date</label><input id="mt_d" type="date" value="'+E(m?m.date||today():today())+'"></div><div><label>Time</label><input id="mt_h" type="time" value="'+E(m?m.time||'':'')+'"></div></div>'+
  '<label>Video link</label><a class="fb" href="'+MT_NEW+'" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;padding:10px;border:1px dashed var(--bd,#999);border-radius:10px">🎥 Step 1: Create a Google Meet link (opens Meet)</a><input id="mt_l" style="margin-top:6px" inputmode="url" placeholder="Step 2: paste the link here (meet.google.com/abc-defg-hij)" value="'+E(m?m.link||'':'').replace(/"/g,'&quot;')+'">'+
  '<label>Invite</label><label class="row" style="gap:8px;align-items:center"><input type="checkbox" id="mt_all" style="flex:none;width:auto"'+(all?' checked':'')+'> Everyone</label><div id="mt_ppl" style="max-height:28vh;overflow:auto"'+(all?' hidden':'')+'>'+st.map(x=>'<label class="row" style="gap:8px;align-items:center"><input type="checkbox" class="mt_p" value="'+E(x.id)+'" style="flex:none;width:auto"'+(m&&(m.inv||[]).includes(x.id)?' checked':'')+'> '+E(x.name)+'</label>').join('')+'</div>'+
  (m?'':'<label class="row" style="gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="mt_now" style="flex:none;width:auto" checked> Start now (staff see it live immediately)</label>'),'💾 Save',async d=>{
    const t=d.querySelector('#mt_t').value.trim(),l=mtNormLink(d.querySelector('#mt_l').value);
    if(!t){note('Enter the meeting title',1);return false}
    if(!l){note('Paste a valid video link (https://meet.google.com/…)',1);return false}
    const inv=d.querySelector('#mt_all').checked?['*']:[...d.querySelectorAll('.mt_p:checked')].map(x=>x.value);
    const now=!m&&d.querySelector('#mt_now')&&d.querySelector('#mt_now').checked,nid=m?m.id:rid();
    const doc=Object.assign({},m||{},{id:nid,title:t,agenda:d.querySelector('#mt_a').value.trim(),date:d.querySelector('#mt_d').value||today(),time:d.querySelector('#mt_h').value,link:l,inv,status:m?m.status:(now?'live':'scheduled'),host:m?m.host:S.me.id,hostName:m?m.hostName:chMe(),joined:m?m.joined||{}:{},ts:m?m.ts:Date.now()});
    try{await S.db.collection('meets').doc(nid).set(doc);note(now?'Meeting started – staff can join':'Meeting saved');return true}catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
  d.querySelector('#mt_all').onchange=e=>{d.querySelector('#mt_ppl').hidden=e.target.checked};
}
async function mtAct(a,b){
  const id=b.dataset.id,m=(S.mt||[]).find(x=>x.id===id);if(!m)return;
  const up=async o=>{try{await S.db.collection('meets').doc(id).update(o);return true}catch(e){note('Could not save: '+(e.code||e.message),1);return false}};
  if(a==='mtj'){const j=Object.assign({},m.joined||{},{[S.me.id]:{n:chMe(),ts:Date.now()}});up({joined:j});return}
  if(a==='mtlive'){if(await up({status:'live',date:today()}))note('Meeting is live');return}
  if(a==='mtend'){if(!(await cf('End this meeting?')))return;if(await up({status:'ended'}))note('Meeting ended');return}
  if(a==='mtedit'){mtForm(id);return}
  if(a==='mtdel'){if(!(await cf('Delete this meeting?')))return;try{await S.db.collection('meets').doc(id).delete();note('Deleted')}catch(e){note('Could not delete: '+(e.code||e.message),1)}return}
  if(a==='mtwa'){const t='*'+m.title+'*\n'+(m.date?'🗓 '+mtWhen(m)+'\n':'')+(m.agenda?m.agenda+'\n':'')+'\nJoin: '+m.link+'\n(or open the Nachiyar app → Group Meet)';
    ovx('<b>📤 Share meeting</b><textarea rows="6" readonly onclick="this.select()">'+E(t)+'</textarea><a class="fb" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t)+'" style="display:block;text-align:center;margin-top:8px;text-decoration:none">📲 Send on WhatsApp</a>','Close',()=>true);return}
}

