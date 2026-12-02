/* ================= NOTIFICATIONS (bell) ================= */
const NC={dis:(()=>{try{return JSON.parse(localStorage.getItem('nc_dis_'+(S.me&&S.me.id||''))||'{}')}catch(e){return{}}})()};
function ncSave(){try{localStorage.setItem('nc_dis_'+S.me.id,JSON.stringify(NC.dis))}catch(e){}}
function notifList(){
  if(!S.db||S.role==='viewer')return[];
  if(NC.uid!==S.me.id){NC.uid=S.me.id;try{NC.dis=JSON.parse(localStorage.getItem('nc_dis_'+S.me.id)||'{}')}catch(e){NC.dis={}}}
  const L=[],me=S.me.id,now=Date.now(),wk=now-7*864e5,tm=dAdd(today(),1);
  const add=(sev,ic,tx,sub,act,attrs,key,dis)=>L.push({sev,ic,tx,sub:sub||'',act,attrs:attrs||'',key:key||'',dis:!!dis});
  const go=t=>' data-t="'+t+'"';
  if(isA()){try{dsAttn().forEach(x=>add(x.sev==='r'?'r':'o',x.ic,x.tx,x.site,x.act,x.attrs,''))}catch(e){}}
  try{cpNotes(add)}catch(e){}
  try{mydNotes(add)}catch(e){}
  try{if(!isCl()&&S.role!=='viewer')crNotes(add)}catch(e){}
  if(isA()){try{const bl=bkLast(),dd=bl?Math.floor((now-bl)/864e5):999;if(dd>=7)add(dd>=14?'r':'o','💾',bl?'Data backup is '+dd+' days old':'No data backup taken yet','Tap to download a full backup now','rpopen',' data-id="backup"','bk:'+dd,false)}catch(e){}}
  if(isRA()){try{const n=audBadge();if(n)add('r','🛡','AI Copilot: '+n+' red flag(s) to review','Odometer / bill mismatches, duplicates, overpayments…','tab',go('aiaud'),'')}catch(e){}}
  try{(S.gal||[]).filter(g=>g.by===me&&g.aiv&&g.aiv.st==='bad'&&(g.ts||0)>now-3*864e5).slice(0,3).forEach(g=>add('r','🤖','AI check: a photo you uploaded for '+(g.site||'')+' is not a proper site photo',g.aiv.msg,'tab',go('gallery'),'aivg:'+g.id,true))}catch(e){}
  try{audClaims().filter(c=>c.byId===me&&c.aiv&&c.aiv.st==='bad'&&(c.date||'')>=dAdd(today(),-30)).slice(0,5).forEach(c=>add('r','🤖','AI check: please re-check your '+(c.kind==='fuel'?'petrol':'expense')+' claim of '+dFmt(c.date),c.aiv.msg,'tab',go('claims'),'aiv:'+c._k+(c.aiv.ts||''),true))}catch(e){}
  if(isA())(S.rbi||[]).filter(b=>b.status==='due').forEach(b=>add(b.date<dAdd(today(),-7)?'r':'o','🔁','Bill due: '+b.name+(num(b.amt)>0?' ₹ '+R(b.amt):' – enter amount'),(b.site||'')+' · '+dFmt(b.date),'dashgo',' data-m="accounts" data-p="rb"',''));
  if(isA()||pm('fin')){try{const cm=cbCostMap();cbSites().forEach(n=>{cbSum(n,cm).od.forEach(b=>add('r','💰','Client payment overdue: '+b.site+' – '+b.name+' ₹ '+R(num(b.amt)-cbRec(b)),'due '+dFmt(b.due),'tab',go('cbill'),''))});vdueRows().filter(x=>x.left<=2).slice(0,8).forEach(x=>add(x.left<0?'r':'o','🗓','Vendor bill '+(x.left<0?'overdue':'due '+(x.left?'in '+x.left+' day(s)':'today'))+': '+x.v.vendor+' ₹ '+R(x.bal),x.v.no+' · due '+dFmt(x.dd),'rpgo',' data-id="vdue"',''))}catch(e){}}
  try{(S.cvr||[]).filter(x=>x.status==='pending'&&cvCan(x)).slice(0,5).forEach(x=>add('o','🔁','Variation waiting: '+x.site+' – '+x.title,x.byName,'tab',go('cvar'),''));(S.cvr||[]).filter(x=>x.by===S.me.id&&(x.status==='rejected'||x.status==='approved')&&(x.decTs||0)>wk).forEach(x=>add(x.status==='rejected'?'r':'i','🔁','Your variation '+x.no+' '+(x.status==='rejected'?'was rejected':'was approved'),x.decNote||'','tab',go('cvar'),'cv'+x.id,1))}catch(e){}
  try{photoMiss().forEach(x=>add(x.late?'r':'o','📷','Upload today’s site photo: '+x.site,x.late?'Day is ending':'Reminder','tab',go('gallery'),''));ckMiss().forEach(n=>add('o','📋','Checklist not filled today: '+n,'','tab',go('checklist'),''))}catch(e){}
  try{if(indCan())(S.ind||[]).filter(x=>x.status==='pending').slice(0,6).forEach(x=>add('o','📝','Indent waiting: '+x.site+' – '+(x.items||[]).map(i=>i.n).slice(0,2).join(', '),x.byName,'tab',go('indent'),''));(S.ind||[]).filter(x=>x.by===S.me.id&&x.status!=='pending'&&(x.decTs||0)>wk).forEach(x=>add(x.status==='rejected'?'r':'i','📝','Your indent '+(INST[x.status]||x.status).toLowerCase()+': '+x.site,x.decNote||'','tab',go('indent'),'ind'+x.id,1))}catch(e){}
  try{if(cxMgr()){const u=(S.cxe||[]).filter(x=>cxRem(x)>0),n=u.filter(x=>!x.claimedOn&&!cxRec(x));if(n.length)add('o','🧾','Client expenses not yet claimed: '+n.length+' · ₹ '+R(n.reduce((a,x)=>a+cxRem(x),0)),'Send the claim to the client','tab',go('cxe'),'')}}catch(e){}
  try{(S.dpa||[]).filter(dpaMine).slice(0,6).forEach(x=>add('o','✅','Drawing waiting for your approval: '+x.title,(x.site||'')+' · '+(DAST.find(z=>z[0]===x.cur)||[])[1],'tab',go('dpa'),''))}catch(e){}
  if(isA()){try{(S.rg.docx||[]).filter(RGC.docx.al).forEach(r=>add(r.expiry<today()?'r':'o','📁',(r.expiry<today()?'Expired: ':'Expiring: ')+r.title,dFmt(r.expiry),'tab',go('docx'),''));(S.rg.snag||[]).filter(RGC.snag.al).slice(0,5).forEach(r=>add('o','🔧','Snag overdue: '+r.desc,(r.site||'')+' · '+(r.who||''),'tab',go('snag'),''))}catch(e){}}
  try{
    if(lvApprover()){const n=(S.lv||[]).filter(x=>x.status==='pending'&&x.uid!==me&&lvCanAct(x)).length;if(n)add('o','🌴',n+' leave / permission request(s) waiting for approval','','tab',go('leave'),'')}
    if(!isA()){const n=ibAll().filter(ibCan).length;if(n)add('o','🗂',n+' item(s) waiting for your approval','','tab',go('inbox'),'')}
    (S.ctreq||[]).filter(r=>r.byId===me&&r.status==='rejected'&&r.kind==='pay').forEach(r=>add('r','🏗','Contractor payment request sent back'+(r.note?': '+r.note:''),'','tab',go('labour'),'ct'+r.id,1));
    if(wqApprover()){const n=(S.wq||[]).filter(x=>x.status==='pending'&&x.uid!==me&&wqCanAct(x)).length;if(n)add('o','📨',n+' work request(s) waiting for your approval','','tab',go('wreq'),'')}
    (S.wq||[]).filter(x=>x.uid===me&&(x.status==='approved'||x.status==='rejected')&&x.decNote!=='Self (admin)'&&(x.decTs||0)>wk).forEach(x=>add(x.status==='approved'?'i':'r',x.status==='approved'?'✅':'↩',(x.title||x.typeName||'Request')+' '+(x.status==='approved'?'approved':'rejected')+(x.decNote?': '+x.decNote:''),x.decName?'by '+x.decName:'','tab',go('wreq'),'wq'+x.id+x.status,1));
    (S.lv||[]).filter(x=>x.uid===me&&(x.status==='approved'||x.status==='rejected')&&x.decName!==chMe()+'~self'&&(x.decTs||0)>wk&&x.decNote!=='Self (admin)').forEach(x=>add(x.status==='approved'?'i':'r',x.status==='approved'?'✅':'↩',(LVN[x.type]||'Request')+' '+(x.status==='approved'?'approved':'rejected')+' – '+lvWhen(x)+(x.decNote?': '+x.decNote:''),x.decName?'by '+x.decName:'','tab',go('leave'),'lv'+x.id+x.status,1));
  }catch(e){}
  (S.tk||[]).forEach(t=>{if(!tkMine(t))return;const s=tkSt(t);if(s.dn[me]||s.status==='ok')return;const od=t.due&&t.due<today(),soon=t.due&&t.due<=tm;
    add(od?'r':soon?'o':'i','📌',(od?'Overdue task: ':'Task for you: ')+t.t,(t.site||'')+(t.due?' · due '+dFmt(t.due):''),'tab',go('tasks'),'')});
  if(!isA()&&canAllot()){const n=(S.tk||[]).filter(t=>tkSt(t).status==='done').length;if(n)add('o','✔',n+' task(s) done – waiting for your verification','','tab',go('tasks'),'')}
  (S.clreqs||[]).filter(r=>r.byId===me&&r.status==='rejected').forEach(r=>add('r','💸','Your claim was sent back'+(r.note?': '+r.note:''),'','tab',go('claims'),''));
  (S.cl||[]).filter(c=>c.byId===me).forEach(c=>{
    if(clPaid(c)>0&&(c.paidTs||0)>wk)add('i','✅','Claim '+c.no+(c.status==='paid'?' paid ₹ '+R(c.amt):' part paid ₹ '+R(clPaid(c))+' · remaining ₹ '+R(clRem(c)))+(c.paidMode?' ('+c.paidMode+')':''),'','tab',go('claims'),'clp'+c.no+'_'+clPaid(c),1);
    else if(c.status==='approved'&&(c.apprTs||0)>wk)add('i','👍','Claim '+c.no+' approved ₹ '+R(c.amt),'','tab',go('claims'),'cla'+c.no,1)});
  (S.reqs||[]).concat(S.preqs||[]).filter(r=>r.byId===me&&r.status==='rejected').forEach(r=>add('r','↩','Your request was rejected'+(r.note?': '+r.note:''),'','tab',go('req'),''));
  try{
    (S.pcash||[]).filter(x=>x.pid===me&&x.kind==='adv'&&(x.ts||0)>wk).forEach(x=>add('i','💰','Advance received ₹ '+R(x.amt),dFmt(x.date),'tab',go('claims'),'pca'+x.id,1));
    if((S.pcash||[]).some(x=>x.pid===me)){const b=pcBal(me);if(b.bal<0)add('o','💼','Petty cash: spent ₹ '+R(-b.bal)+' more than your advance','','tab',go('claims'),'')}
  }catch(e){}
  try{const mine=(S.att||[]).find(x=>x.id===attId(today(),me)),op=mine&&attOpen(mine);if(op&&now-op.in>5*36e5)add('o','🚪','Still marked at '+op.site+' since '+attTm(op.in)+' – tap Out if you left','','tab',go('attend'),'')}catch(e){}
  try{if(chOn()&&S.ch)S.ch.filter(chVis).forEach(r=>{const u=chUnread(r);if(u)add('o','💬',u+' new message'+(u>1?'s':'')+' – '+chName(r),'','tab',go('chat'),'')})}catch(e){}
  try{if(!isA())(S.dwr||[]).filter(r=>r.by===me&&dwState(r)==='rejected'&&(r.date||'')>=dAdd(today(),-7)).forEach(r=>add('r','📣','Client report sent back – needs changes: '+r.site,dFmt(r.date),'tab',go('dwr'),''))}catch(e){}
  try{const live=new Set(ibAll().map(o=>o.mod+':'+o.id));(S.ibq||[]).filter(q=>live.has(q.k)).forEach(q=>{const l=(q.rep||[]).slice(-1)[0];
    if(q.to===S.me.id&&q.status==='open')add('r','❓','Question from '+(q.fromName||'Admin')+': '+String(q.msg).slice(0,70),q.title,'tab',go('inbox'),'');
    else if(q.from===S.me.id&&q.status==='answered'&&l&&l.by!==S.me.id)add('o','↩','Reply from '+(l.name||'')+': '+String(l.msg).slice(0,70),q.title,'tab',go('inbox'),'')})}catch(e){}
  try{if(!isA()&&pm('ck_v'))siteNames().forEach(n=>{const k=hubStats(n).checklist_issues;if(k)add('o','⚠',k+' checklist issue(s) today',n,'tab',go('checklist'),'')})}catch(e){}
  return L.filter(x=>!(x.dis&&NC.dis[x.key])).sort((a,b)=>({r:0,o:1,i:2})[a.sev]-({r:0,o:1,i:2})[b.sev]);
}
/* ---------- v108: approval alerts (pop-up, sound, vibration, browser notification) ---------- */
const AN={t0:0};
const anKey=()=>'nc_seen_'+(S.me&&S.me.id||'');
function anEvents(){
  const L=[],me=S.me.id,wk=Date.now()-2*864e5,ev=(k,ic,t)=>L.push({k,ic,t});
  try{ibAll().filter(o=>o.uid!==me&&(isA()||ibCan(o))).forEach(o=>ev('ap:'+o.mod+':'+o.id,'🗂','New approval request – '+(o.title||o.mod)+(o.name?' · '+o.name:'')))}catch(e){}
  try{if(lvApprover())(S.lv||[]).filter(x=>x.status==='pending'&&x.uid!==me&&lvCanAct(x)).forEach(x=>ev('lv:'+x.id,'🌴','Leave / OT request waiting – '+(x.name||'')))}catch(e){}
  try{if(wqApprover())(S.wq||[]).filter(x=>x.status==='pending'&&x.uid!==me&&wqCanAct(x)).forEach(x=>ev('wq:'+x.id,'📨','Work request waiting – '+(x.title||x.name||'')))}catch(e){}
  try{(S.clreqs||[]).filter(r=>r.byId===me&&r.status==='rejected').forEach(r=>ev('cr:'+r.id,'❌','Your claim was rejected'+(r.note?': '+r.note:'')))}catch(e){}
  try{if(!isA())(S.cl||[]).filter(c=>c.byId===me&&(c.apprTs||0)>wk).forEach(c=>{ev('cla:'+c.no,'✅','Your claim '+c.no+' was approved ₹ '+R(c.amt));if(clPaid(c)>0)ev('clp:'+c.no+':'+clPaid(c),'💰','Claim '+c.no+(c.status==='paid'?' paid ₹ '+R(c.amt):' part paid ₹ '+R(clPaid(c))+' · remaining ₹ '+R(clRem(c))))})}catch(e){}
  try{(S.reqs||[]).concat(S.preqs||[]).filter(r=>r.byId===me&&r.status==='rejected').forEach(r=>ev('rq:'+r.id,'↩','Your request was rejected'+(r.note?': '+r.note:'')))}catch(e){}
  try{(S.lv||[]).filter(x=>x.uid===me&&(x.status==='approved'||x.status==='rejected')&&x.decName!==chMe()+'~self'&&(x.decTs||0)>wk).forEach(x=>ev('lvd:'+x.id+x.status,x.status==='approved'?'✅':'↩','Your leave / OT request was '+x.status))}catch(e){}
  try{(S.wq||[]).filter(x=>x.uid===me&&(x.status==='approved'||x.status==='rejected')&&x.decNote!=='Self (admin)'&&(x.decTs||0)>wk).forEach(x=>ev('wqd:'+x.id+x.status,x.status==='approved'?'✅':'↩','Your work request was '+x.status))}catch(e){}
  return L;
}
function anBeep(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.2,c.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.35);o.start();o.stop(c.currentTime+.4);setTimeout(()=>{try{c.close()}catch(e){}},600)}catch(e){}}
function anShow(f){
  const first=f[0],more=f.length>1?' (+'+(f.length-1)+' more)':'';
  try{note(first.ic+' '+first.t+more)}catch(e){}
  try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}
  anBeep();
  try{if(window.Notification&&Notification.permission==='granted'){const n=new Notification('Nachiyar Construction',{body:first.ic+' '+first.t+more,tag:'nc-approval'});n.onclick=()=>{try{window.focus();n.close()}catch(e){}}}}catch(e){}
}
function anCheck(){
  if(!S.db||!S.me||!S.me.id||S.role==='viewer')return;
  if(!AN.t0)AN.t0=Date.now();
  if(AN.uid!==S.me.id){AN.uid=S.me.id;AN.seen=null;try{AN.seen=JSON.parse(localStorage.getItem(anKey())||'null')}catch(e){}AN.first=!AN.seen;if(!AN.seen)AN.seen={}}
  const seen=AN.seen,base=Date.now()-AN.t0<15000,ev=anEvents(),fresh=ev.filter(e=>!seen[e.k]);
  if(!fresh.length)return;
  fresh.forEach(e=>seen[e.k]=1);
  const ks=Object.keys(seen);if(ks.length>400)ks.slice(0,ks.length-400).forEach(k=>delete seen[k]);
  try{localStorage.setItem(anKey(),JSON.stringify(seen))}catch(e){}
  if(!base)anShow(fresh);
}
let _bt=0;function bellUpd(){if(_bt)return;_bt=setTimeout(()=>{_bt=0;bellNow()},350)}
function bellNow(){try{anCheck()}catch(x){}try{msgBadge()}catch(x){}try{remIconUp()}catch(x){}try{tkrUp()}catch(x){}const e=document.getElementById('bellb');if(!e)return;let n=0;try{n=notifList().length}catch(x){}e.textContent=n>99?'99+':n;e.style.display=n?'inline-block':'none'}
