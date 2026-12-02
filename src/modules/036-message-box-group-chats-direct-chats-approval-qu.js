/* ===== 💬 Message box: group chats, direct chats, approval questions and task messages in one place ===== */
const mbQs=()=>(S.ibq||[]).filter(q=>q.status==='open'&&q.to===S.me.id);
function msgBadge(){const e=document.getElementById('msgb');if(!e)return;let n=0;try{n=chBadge()+mbQs().length}catch(x){}e.textContent=n>99?'99+':n;e.style.display=n?'inline-block':'none'}
const mbWhen=ts=>{if(!(ts>1e11))return'';const d=new Date(ts);return d.toDateString()===new Date().toDateString()?tmS(ts):d.toLocaleDateString('en-IN',{day:'2-digit',month:'short'})};
function waCompose(pre){
  const all=cVisible().filter(c=>intl(c.wa||c.phone)),tm=(S.rg.tmpl||[]).filter(t=>t.status!=='archived');let sel=pre||null;
  const d=ovx('<b>📲 WhatsApp message</b><div class="mu">Pick the person, write or choose a message – WhatsApp opens with it ready to send.</div><label>To</label><input id="wa_q" placeholder="Search name, site, role…" autocomplete="off"><div id="wa_l" style="max-height:30vh;overflow:auto;margin-top:4px"></div><div id="wa_s" class="mu" style="margin-top:4px"></div><label>Message template (optional)</label><select id="wa_t"><option value="">— write my own —</option>'+tm.map((t,i)=>'<option value="'+i+'">'+E(t.title||'')+(t.cat?' · '+E(t.cat):'')+'</option>').join('')+'</select><label>Message</label><textarea id="wa_m" rows="5" placeholder="Type your message…"></textarea>','📲 Open WhatsApp',async d=>{
    if(!sel){note('Choose who to send to',1);return false}const m=d.querySelector('#wa_m').value.trim();if(!m){note('Write the message',1);return false}
    const w=intl(sel.wa||sel.phone);window.open('https://wa.me/'+w+'?text='+encodeURIComponent(m),'_blank','noopener');return true});
  const q=d.querySelector('#wa_q'),l=d.querySelector('#wa_l'),st=d.querySelector('#wa_s'),gl=g=>(CGRP.find(x=>x[0]===g)||[,''])[1];
  const show=()=>{st.innerHTML=sel?'✔ To: <b>'+E(sel.name)+'</b> · '+E(sel.wa||sel.phone):'';const k=lk_(q.value);const L=all.filter(c=>!k||lk_([c.name,c.site,c.role,gl(c.group)].join(' ')).includes(k)).slice(0,8);
    l.innerHTML=L.map((c,i)=>'<div data-wi="'+i+'" style="padding:8px 4px;border-top:1px solid var(--ln);cursor:pointer"><b>'+E(c.name)+'</b><div class="mu">'+E([gl(c.group),c.site,c.role].filter(Boolean).join(' · '))+'</div></div>').join('')||'<div class="mu">No contact with a phone number found.</div>';l._L=L};
  q.oninput=show;l.onclick=e=>{const r=e.target.closest('[data-wi]');if(r){sel=l._L[+r.dataset.wi];show()}};
  d.querySelector('#wa_t').onchange=e=>{const t=tm[+e.target.value];if(t)d.querySelector('#wa_m').value=String(t.body||'').replace(/\{name\}/gi,sel?sel.name:'')};
  show();
}
function msgBox(){
  const old=document.getElementById('mb_ov');if(old)old.remove();
  const rooms=(S.ch||[]).filter(chVis).map(r=>{const L=chMsgs(r.id),m=L[L.length-1];return{r,m,ts:m?m.ts:0,un:chUnread(r)}}).sort((a,b)=>b.un-a.un||b.ts-a.ts);
  const qs=(S.ibq||[]).filter(q=>(q.to===S.me.id&&q.status==='open')||(q.from===S.me.id&&q.status==='answered')).sort((a,b)=>b.ts-a.ts).slice(0,6);
  const t3=Date.now()-3*864e5,seen={},tk=(S.te||[]).filter(e=>e.k==='msg'&&e.by!==S.me.id&&e.ts>t3).sort((a,b)=>b.ts-a.ts).filter(e=>seen[e.task]?0:(seen[e.task]=1)).slice(0,6).map(e=>({e,t:(S.tk||[]).find(x=>x.id===e.task)})).filter(x=>x.t&&tkVis(x.t));
  const row=(ic,t,sub,when,un,attr)=>'<div '+attr+' style="display:flex;gap:10px;align-items:center;padding:10px 4px;border-top:1px solid var(--ln);cursor:pointer"><div style="font-size:1.5em;flex:none;width:34px;text-align:center">'+ic+'</div><div style="flex:1;min-width:0"><div class="row sp" style="flex-wrap:nowrap"><b style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+E(t)+'</b><span class="mu" style="flex:0;white-space:nowrap;font-size:.8em">'+E(when)+'</span></div><div class="row sp" style="flex-wrap:nowrap"><span class="mu" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+E(sub)+'</span>'+(un?'<span class="chip rejected" style="flex:0;white-space:nowrap">'+un+'</span>':'')+'</div></div></div>';
  let h='<div class="row sp"><b>💬 Messages</b><button id="mb_x" style="flex:0;white-space:nowrap">✕ Close</button></div>';
  h+='<div class="mu" style="margin-top:4px">Chats, approval questions and task messages – all in one place.</div>';
  h+='<div style="margin:10px 0 2px;font-weight:700">💬 Chats</div>'+(rooms.length?rooms.map(x=>row(x.r.type==='dm'?'👤':'👥',chName(x.r),(x.m?((x.m.by===S.me.id?'You: ':(x.m.n||x.m.byName?(x.m.n||x.m.byName)+': ':'')))+chPrev(x.m):'No messages yet'),mbWhen(x.ts),x.un,'data-mr="'+E(x.r.id)+'"')).join(''):'<div class="mu">No chats yet.</div>')+'<button class="g" id="mb_c" style="width:100%;margin-top:8px">➕ Start / open Chat</button>';
  h+='<div style="margin:14px 0 2px;font-weight:700">📲 WhatsApp</div><div class="mu">Send a message to a client, vendor, labour or staff – WhatsApp opens with the message ready.</div><button class="p" id="mb_w" style="width:100%;margin-top:6px">📲 New WhatsApp message</button><div class="row" style="margin-top:6px;flex-wrap:wrap"><button id="mb_wp" style="flex:1">💬 Message maker / templates</button></div>';
  if(qs.length)h+='<div style="margin:14px 0 2px;font-weight:700">❓ Approval questions</div>'+qs.map(q=>{const mine=q.from===S.me.id;return row(mine?'↩':'❓',q.title||'Approval',mine?'Reply: '+(((q.rep||[]).slice(-1)[0]||{}).t||((q.rep||[]).slice(-1)[0]||{}).msg||'answered'):(q.fromName||'')+': '+q.msg,mbWhen(q.ts),mine?0:1,'data-mq="1"')}).join('');
  if(tk.length)h+='<div style="margin:14px 0 2px;font-weight:700">📌 Task messages</div>'+tk.map(x=>row('📌',x.t.t,(x.e.n||'')+': '+(x.e.tx||'📷'),mbWhen(x.e.ts),0,'data-mt="'+E(x.t.id)+'"')).join('');
  const d=document.createElement('div');d.id='mb_ov';d.className='ov';d.innerHTML='<div class="card" style="max-width:520px;margin-top:5vh;max-height:88vh;overflow:auto">'+h+'</div>';document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target===d||e.target.id==='mb_x'){d.remove();return}
    const r=e.target.closest('[data-mr]');if(r){d.remove();chOpen(r.dataset.mr);return}
    if(e.target.closest('#mb_c')){d.remove();go('chat');return}
    if(e.target.closest('#mb_w')){d.remove();waCompose();return}
    if(e.target.closest('#mb_wp')){d.remove();go('msgs');return}
    if(e.target.closest('[data-mq]')){d.remove();go('inbox');return}
    const t=e.target.closest('[data-mt]');if(t){d.remove();newGo('tasks','tkopen',{id:t.dataset.mt})}});
}

