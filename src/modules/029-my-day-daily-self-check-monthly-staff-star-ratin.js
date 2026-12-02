/* ===== My Day (daily self-check) + Monthly staff star rating ===== */
const MYD={sub:'day',m:'',who:'',open:'',cfg:{}};
const mydP2=n=>String(n).padStart(2,'0');
const mydDs=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+mydP2(d.getMonth()+1)+'-'+mydP2(d.getDate())};
const mydNm=id=>{const n=(S.nm&&S.nm[id])||nameOf(id);return String(n||'Staff').split(' · ')[0]};
function mydStaff(){
  const ids=Object.keys(S.perms||{}).filter(k=>/^u_/.test(k)&&!(S.perms[k]&&S.perms[k]._off===true));
  if(S.me&&S.me.id&&!isA()&&!ids.includes(S.me.id))ids.push(S.me.id);
  return ids.filter(id=>(MYD.cfg[id]||{}).t!=='off').map(id=>({id,name:mydNm(id)}));
}
function mydType(id){
  const c=(MYD.cfg[id]||{}).t;if(c==='field'||c==='office')return c;
  const from=dAdd(today(),-45);
  return (S.att||[]).some(a=>a.uid===id&&String(a.date||'')>=from&&(a.visits||[]).some(v=>v.kind==='site'))?'field':'office';
}
function mydLeave(id,d){return (S.lv||[]).find(l=>l.uid===id&&l.status==='approved'&&l.type!=='ot'&&l.type!=='perm'&&l.from<=d&&(l.to||l.from)>=d)}
function mydDay(id,d){
  const type=mydType(id),nm=mydNm(id),lv=mydLeave(id,d),sun=new Date(d+'T12:00:00').getDay()===0;
  const att=(S.att||[]).find(a=>a.uid===id&&a.date===d),vis=(att&&att.visits)||[],sv=vis.filter(v=>v.kind==='site'),
    ph=(S.gal||[]).filter(g=>g.by===id&&(g.day===d||(!g.day&&mydDs(g.ts||0)===d))).length,
    rp=(S.dwr||[]).some(r=>r.by===id&&r.date===d),
    ck=(S.ckp||[]).some(c=>c.date===d&&Object.values(c.st||{}).some(x=>x&&x.by===nm)),
    cl=(S.cl||[]).filter(c=>c.byId===id&&c.date===d),pet=cl.some(c=>c.kind==='fuel'),
    due=(S.tk||[]).filter(t=>(t.asg||[]).includes(id)&&t.due===d),
    td=due.filter(t=>{const x=tkSt(t).dn[id];return x&&mydDs(x.ts)<=d}).length,
    tev=(S.te||[]).some(e=>e.by===id&&mydDs(e.ts)===d),
    any=!!(att||ph||rp||ck||cl.length||tev||(S.V||[]).some(v=>v.byId===id&&v.date===d));
  let it=[];
  if(type==='field'){
    const wm=wpEnt(d).filter(e=>e.byId===id),wl=wm.filter(e=>e.status!=='off');
    it.push({k:'plan',ic:'🗓',lb:'Plan today\'s work (by 10:00)',ok:wm.length>0,w:2,t:'wplan',h:'Add each team\'s work for your sites'});
    if(wl.length){
      it.push({k:'wconf',ic:'👷',lb:'Confirm labour came (by 10:30)',ok:wl.every(e=>e.status!=='planned'),w:2,t:'wplan',h:'Confirm or cancel each planned work'});
      it.push({k:'wclose',ic:'✔',lb:'Close the work – done / cancelled',ok:wl.every(e=>e.status==='done'||e.status==='cancelled'),w:1,t:'wplan',h:'Mark Done, or Cancel with a reason'});
    }
    it.push({k:'visit',ic:'📍',lb:'Site visit',ok:vis.length>0,w:2,t:'attend',h:'Check-in at the site'});
    if(sv.length){
      it.push({k:'photo',ic:'🖼',lb:'Site photos',ok:ph>0,w:2,t:'gallery',h:'Upload today\'s site photos'});
      it.push({k:'report',ic:'📄',lb:'Client report',ok:rp,w:2,t:'dwr',h:'Generate the daily client report'});
      it.push({k:'chk',ic:'📋',lb:'Checklist',ok:ck,w:1,t:'checklist',h:'Fill the site checklist'});
      it.push({k:'pet',ic:'⛽',lb:'Petrol / travel claim',ok:pet,w:1,t:'claims',h:'Enter petrol claim (if you travelled)'});
    }
  }else it.push({k:'entry',ic:'📝',lb:'Work entry today',ok:any,w:2,t:'tasks',h:'Update a task, or make any entry'});
  if(due.length)it.push({k:'task',ic:'📌',lb:'Tasks due today ('+td+'/'+due.length+')',ok:td===due.length,w:2,t:'tasks',h:'Complete and mark done'});
  if(id===S.me.id&&!isA()){const kk=tabKeys();it=it.filter(x=>kk.includes(x.t))}
  const need=it.filter(x=>!x.ok),W=it.reduce((a,x)=>a+x.w,0),E_=it.filter(x=>x.ok).reduce((a,x)=>a+x.w,0);
  return{id,d,type,lv,sun,it,any,vis,att,need,score:W?Math.round(E_/W*100):100,off:!!lv||(sun&&!any)};
}
function mydPunct(att){
  const v=((att&&att.visits)||[]).filter(x=>x.in).sort((a,b)=>a.in-b.in)[0];if(!v)return null;
  const t=new Date(v.in),m=t.getHours()*60+t.getMinutes();
  return m<=600?1:m<=630?.75:m<=660?.5:.25;
}
function mydMonth(id,ym){
  const days=[],end=ym===today().slice(0,7)?today():ym+'-31',t0=today();
  for(let i=1;i<=31;i++){const d=ym+'-'+mydP2(i);if(new Date(d+'T12:00:00').getMonth()!==+ym.slice(5)-1)break;if(d>end||d>t0)break;days.push(d)}
  const D=days.map(d=>mydDay(id,d)),work=D.filter(x=>!x.off),leave=D.filter(x=>x.lv).length;
  const actD=work.length?work.reduce((a,x)=>a+x.score,0)/work.length/100:null;
  const active=work.filter(x=>x.any).length,cons=work.length?active/work.length:null;
  const tasks=(S.tk||[]).filter(t=>(t.asg||[]).includes(id)&&String(t.due||'').slice(0,7)===ym&&t.due<=t0);
  let tq=0;tasks.forEach(t=>{const x=tkSt(t).dn[id];if(x)tq+=mydDs(x.ts)<=t.due?1:.5});
  const tskP=tasks.length?tq/tasks.length:null;
  const pu=work.filter(x=>x.type==='field'&&x.vis.length).map(x=>mydPunct(x.att)).filter(x=>x!=null),punP=pu.length?pu.reduce((a,b)=>a+b,0)/pu.length:null;
  const C=[['Activity',.4,actD],['Tasks',.25,tskP],['Timing',.2,punP],['Consistency',.15,cons]],av=C.filter(c=>c[2]!=null),ws=av.reduce((a,c)=>a+c[1],0);
  const score=ws?Math.round(av.reduce((a,c)=>a+c[1]*c[2],0)/ws*100):null;
  const stars=score==null?null:Math.max(1,Math.min(5,Math.round(score/10)/2));
  const miss=work.filter(x=>!x.any).map(x=>x.d);
  return{id,ym,type:mydType(id),work:work.length,leave,active,miss,actD,cons,tasks:tasks.length,tdone:tasks.filter(t=>tkSt(t).dn[id]).length,tskP,punP,score,stars,C};
}
const mydStars=s=>s==null?'<span class="mu">–</span>':'<span title="'+s+' / 5" style="background:linear-gradient(90deg,#f5b546 '+(s/5*100)+'%,rgba(127,127,127,.35) '+(s/5*100)+'%);-webkit-background-clip:text;background-clip:text;color:transparent;font-size:22px;letter-spacing:2px;white-space:nowrap">★★★★★</span>';
const mydLbl=sc=>sc==null?'No data':sc>=90?'Excellent':sc>=75?'Good':sc>=60?'Average':'Needs improvement';
const mydCol=sc=>sc==null?'':sc>=75?'var(--gr)':sc>=60?'#f5b546':'var(--rd)';
function mydTabs(){
  const A=isA(),s=MYD.sub,b=(k,l)=>'<button data-act="mydsub" data-k="'+k+'" class="'+(s===k?'on':'')+'">'+l+'</button>';
  return'<div class="pr" style="margin-top:0">'+b('day','🎯 Today')+(A?b('team','👥 Team today'):'')+b('rate','⭐ Rating')+'</div>';
}
function mydDayCard(r,self){
  const pend=r.need.length;
  let h='<div class="card"><div class="row sp"><b>'+(self?'🎯 My day':'🎯 '+E(mydNm(r.id)))+' · '+E(dFmt(r.d))+'</b><span class="b '+(r.off?'Paid':pend?'Unpaid':'Paid')+'" style="flex:0;white-space:nowrap">'+(r.lv?'🌴 On leave':r.off?'Holiday':pend?pend+' pending':'✓ All done')+'</span></div>';
  if(r.lv)return h+'<div class="mu" style="margin-top:6px">Approved leave – nothing is expected today.</div></div>';
  h+='<div class="bar" style="margin-top:8px"><i style="width:'+r.score+'%"></i></div><div class="mu" style="margin-top:4px">'+r.score+'% of today\'s work is complete</div>';
  if(!r.any&&!r.sun&&r.d===today()&&new Date().getHours()>=12)h+='<div class="card" style="border-left:4px solid var(--rd);margin:8px 0 0"><b style="color:var(--rd)">No entry yet today</b><div class="mu">Please enter your work – or apply for leave if you are not working.</div><div class="pr"><button data-act="tab" data-t="leave">🌴 Apply leave</button></div></div>';
  h+=r.it.map(x=>'<div class="rr" '+(x.ok?'':'data-act="tab" data-t="'+x.t+'" style="cursor:pointer"')+'><span>'+(x.ok?'✅':'⏳')+' '+x.ic+' <b>'+E(x.lb)+'</b><small style="'+(x.ok?'':'color:var(--rd)')+'">'+(x.ok?'Done':E(x.h))+'</small></span>'+(x.ok?'':'<span class="mu" style="flex:0">›</span>')+'</div>').join('');
  return h+'</div>';
}
function vMyday(){
  const A=isA(),me=S.me.id;MYD.m=MYD.m||today().slice(0,7);
  if(!A&&MYD.sub==='team')MYD.sub='day';
  let h=mydTabs();
  if(MYD.sub==='day'){
    const who=A?(MYD.who||me):me;
    if(A){const L=mydStaff();h+='<div class="card"><label>Staff</label><select data-myd="who"><option value="'+E(me)+'">Me ('+E(mydNm(me))+')</option>'+L.filter(x=>x.id!==me).map(x=>'<option value="'+E(x.id)+'"'+(x.id===who?' selected':'')+'>'+E(x.name)+'</option>').join('')+'</select></div>'}
    h+=mydDayCard(mydDay(who,today()),who===me);
  }else if(MYD.sub==='team'){
    const L=mydStaff().map(s=>mydDay(s.id,today())),d=today();
    const ico=r=>r.lv?'🌴':r.off?'·':r.it.map(x=>'<span title="'+E(x.lb)+'">'+(x.ok?'✅':'❌')+'</span>').join('');
    h+='<div class="card"><div class="row sp"><b>👥 Team today</b><span class="mu" style="flex:0;white-space:nowrap">'+E(dFmt(d))+'</span></div><div class="mu">'+L.filter(r=>!r.off&&!r.need.length).length+' complete · '+L.filter(r=>!r.off&&r.need.length).length+' pending · '+L.filter(r=>r.lv).length+' on leave</div></div>'+
    L.sort((a,b)=>(a.off-b.off)||(a.score-b.score)).map(r=>'<div class="card" data-act="mydopen" data-id="'+E(r.id)+'" style="cursor:pointer"><div class="row sp"><b>'+E(mydNm(r.id))+' <span class="mu">· '+(r.type==='field'?'Field':'Office')+'</span></b><b style="flex:0;color:'+(r.off?'':mydCol(r.score))+'">'+(r.off?'—':r.score+'%')+'</b></div><div style="margin-top:4px;letter-spacing:2px">'+ico(r)+'</div>'+(r.need.length&&!r.off?'<div class="mu" style="color:var(--rd);margin-top:3px">Pending: '+r.need.map(x=>E(x.lb)).join(', ')+'</div>':'')+'</div>').join('');
  }else{
    const ym=MYD.m,ids=A?mydStaff().map(x=>x.id):[me],R=ids.map(id=>mydMonth(id,ym)).sort((a,b)=>(b.score==null?-1:b.score)-(a.score==null?-1:a.score));
    const lab=new Date(ym+'-01T12:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
    h+='<div class="card"><div class="row sp"><button data-act="mydm" data-n="-1" style="flex:0">‹</button><b>⭐ Staff rating · '+E(lab)+'</b><button data-act="mydm" data-n="1" style="flex:0">›</button></div><div class="mu" style="margin-top:6px">Stars come from the month\'s real entries: <b>Activity</b> 40% (site visit, photos, report, checklist, petrol), <b>Tasks</b> 25% (done on time), <b>Timing</b> 20% (check-in by 10:00), <b>Consistency</b> 15% (days with an entry). Approved leave days are not counted.</div></div>';
    h+=R.map(r=>{const o=MYD.open===r.id,nm=mydNm(r.id),c=r.C;
      let x='<div class="card" data-act="mydex" data-id="'+E(r.id)+'" style="cursor:pointer"><div class="row sp"><b>'+E(nm)+' <span class="mu">· '+(r.type==='field'?'Field':'Office')+'</span></b><span style="flex:0">'+mydStars(r.stars)+'</span></div><div class="row sp" style="margin-top:2px"><span class="mu">'+r.active+' of '+r.work+' working days with entries'+(r.leave?' · '+r.leave+' leave':'')+'</span><b style="flex:0;white-space:nowrap;color:'+mydCol(r.score)+'">'+(r.score==null?'–':r.score+'% · '+mydLbl(r.score))+'</b></div>';
      if(o){x+=c.map(q=>'<div style="margin-top:8px"><div class="row sp"><span>'+q[0]+' <span class="mu">('+Math.round(q[1]*100)+'%)</span></span><b style="flex:0">'+(q[2]==null?'n/a':Math.round(q[2]*100)+'%')+'</b></div>'+(q[2]==null?'':'<div class="bar"><i style="width:'+Math.round(q[2]*100)+'%"></i></div>')+'</div>').join('')+
        '<div class="mu" style="margin-top:8px">📌 Tasks: '+r.tdone+' of '+r.tasks+' done'+'</div>'+(r.miss.length?'<div class="mu" style="color:var(--rd);margin-top:4px">❌ No entry & no leave: '+r.miss.slice(-8).map(d=>E(dFmt(d).slice(0,6))).join(', ')+(r.miss.length>8?' +'+(r.miss.length-8)+' more':'')+'</div>':'<div class="mu" style="color:var(--gr);margin-top:4px">✓ Entry on every working day</div>');
        if(A)x+='<div class="row" style="margin-top:10px"><select data-myd="type" data-id="'+E(r.id)+'" style="flex:1"><option value="auto">Type: auto ('+(r.type==='field'?'Field':'Office')+')</option><option value="field"'+((MYD.cfg[r.id]||{}).t==='field'?' selected':'')+'>Field officer</option><option value="office"'+((MYD.cfg[r.id]||{}).t==='office'?' selected':'')+'>Office staff</option><option value="off">Do not rate</option></select><button data-act="mydwa" data-id="'+E(r.id)+'" style="flex:0;white-space:nowrap">📲 Share</button></div>'}
      return x+'</div>'}).join('')||'<div class="card mu">No staff to rate yet.</div>';
  }
  $('#view').innerHTML=h;
}
async function mydAct(a,b){
  const A=isA();
  if(a==='mydsub'){MYD.sub=b.dataset.k;vMyday();scrollTo(0,0)}
  else if(a==='mydopen'){MYD.who=b.dataset.id;MYD.sub='day';vMyday();scrollTo(0,0)}
  else if(a==='mydex'){MYD.open=MYD.open===b.dataset.id?'':b.dataset.id;vMyday()}
  else if(a==='mydm'){const d=new Date(MYD.m+'-01T12:00:00');d.setMonth(d.getMonth()+ +b.dataset.n);const m=d.getFullYear()+'-'+mydP2(d.getMonth()+1);if(m>today().slice(0,7))return;MYD.m=m;vMyday()}
  else if(a==='mydwa'&&A){const r=mydMonth(b.dataset.id,MYD.m),lab=new Date(MYD.m+'-01T12:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
    const tx='*Nachiyar Construction – Staff rating*\n'+mydNm(r.id)+' · '+lab+'\n\nRating: '+(r.stars==null?'–':r.stars+' / 5 ★')+' ('+(r.score==null?'–':r.score+'%')+' · '+mydLbl(r.score)+')\n'+r.C.map(q=>'• '+q[0]+': '+(q[2]==null?'n/a':Math.round(q[2]*100)+'%')).join('\n')+'\nEntries on '+r.active+' of '+r.work+' working days'+(r.miss.length?'\nNo entry & no leave: '+r.miss.length+' day(s)':'');
    window.open('https://wa.me/?text='+encodeURIComponent(tx),'_blank')}
}
async function mydCfg(id,t){
  const c=Object.assign({},MYD.cfg);if(t==='auto')delete c[id];else c[id]={t};
  try{await S.db.doc('access/pfcfg').set({map:c});MYD.cfg=c;note('Saved');vMyday()}catch(e){note('Not allowed: '+(e.code||e.message),1)}
}
function mydNotes(add){
  try{wpNotes(add)}catch(e){}
  try{if(S.role!=='viewer'&&!isCl()&&S.me.id){const d=today(),m=wpNow();
    if(!isA()&&m>=480&&mydType(S.me.id)==='field'&&!mydLeave(S.me.id,d)&&!wpEnt(d).some(e=>e.byId===S.me.id))add(m>=600?'r':'o','🗓','Plan today\'s work','Add each team\'s work for your sites – then confirm labour by 10:30','tab',' data-t="wplan"','wpm1:'+d);
    if(isA()&&m>=630){const L=mydStaff().filter(s=>mydType(s.id)==='field'&&!mydLeave(s.id,d)&&!wpEnt(d).some(e=>e.byId===s.id));if(L.length&&new Date(d+'T12:00:00').getDay()!==0)add('o','🗓',L.length+' field staff have not planned today\'s work',L.slice(0,5).map(r=>mydNm(r.id)).join(', '),'tab',' data-t="wplan"','wpm2:'+d)}}}catch(e){}
  if(S.role==='viewer'||isCl()||!S.me.id)return;const hr=new Date().getHours(),d=today();
  if(!isA()&&S.perms&&S.perms[S.me.id]&&hr>=16){const r=mydDay(S.me.id,d);if(!r.off&&r.need.length)add(hr>=18?'r':'o','🎯','Today: '+r.need.length+' thing(s) still pending',r.need.map(x=>x.lb).join(', '),'tab',' data-t="myday"','myd1:'+d)}
  if(isA()&&hr>=17){try{const L=mydStaff().map(s=>mydDay(s.id,d)).filter(r=>!r.off&&!r.any);if(L.length)add('o','👥',L.length+' staff have no entry today',L.slice(0,5).map(r=>mydNm(r.id)).join(', '),'tab',' data-t="myday"','myd2:'+d)}catch(e){}}
}
function mydHome(){
  try{if(S.role==='viewer'||isCl()||S.off||!S.me.id)return'';
    if(isA()){const L=mydStaff().map(s=>mydDay(s.id,today())).filter(r=>!r.off);if(!L.length)return'';const p=L.filter(r=>r.need.length).length;
      return'<div class="card" data-act="tab" data-t="myday" style="cursor:pointer"><div class="row sp"><b>🎯 Team today</b><span class="b '+(p?'Unpaid':'Paid')+'" style="flex:0;white-space:nowrap">'+(p?p+' pending':'✓ all done')+'</span></div><div class="mu">'+(L.length-p)+' of '+L.length+' staff have completed today\'s work · tap for details</div></div>'}
    if(!(S.perms&&S.perms[S.me.id]))return'';
    const r=mydDay(S.me.id,today());if(r.off)return'';
    return'<div class="card" data-act="tab" data-t="myday" style="cursor:pointer;'+(r.need.length?'border-left:4px solid var(--rd)':'')+'"><div class="row sp"><b>🎯 My day</b><span class="b '+(r.need.length?'Unpaid':'Paid')+'" style="flex:0;white-space:nowrap">'+(r.need.length?r.need.length+' pending':'✓ All done')+'</span></div><div class="bar" style="margin-top:6px"><i style="width:'+r.score+'%"></i></div>'+(r.need.length?'<div class="mu" style="margin-top:4px;color:var(--rd)">Still to do: '+r.need.map(x=>x.ic+' '+E(x.lb)).join(' · ')+'</div>':'<div class="mu" style="margin-top:4px">Great – everything for today is done.</div>')+'</div>'
  }catch(e){return''}
}

