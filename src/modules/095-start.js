/* ================= START ================= */
async function start(){
  nav();estLoad();
  $('#view').innerHTML='<div class="card mu">Loading…</div>';
  try{
    S.db=await claude.use('db');
    try{if(S.db&&!S.db.__w){const raw=S.db,SK=new Set(['audit','photos','cmsg','chats','dpref','att','presence','sest']);
      const lg=(c,i,a)=>{try{if(SK.has(c)||c==='dpf'||!S.me||!S.me.id)return;const id='a'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);Promise.resolve(raw.collection('audit').doc(id).set({id,ts:Date.now(),by:S.me.id,byName:S.me.name,act:a,col:c,doc:String(i)})).catch(()=>{})}catch(e){}};
      const gate=(c,i,op)=>{if(S.role==='admin')return;const bad=m=>{throw Object.assign(new Error(m),{code:'not_granted'})};
        if(c==='invites'||(c==='access'&&i==='perms'))bad('Only the Admin can change users and access');
        const t=S.role==='viewer'?'Can view':(S.perm&&S.perm._t);
        if(t==='Can view'&&!(c==='users'||(SK.has(c)&&c!=='photos')))bad('Viewer access is read-only');
        if(t==='Contributor'&&op==='delete'&&GP.has(c))bad('Contributor access cannot delete existing content')};
      const ons=(q,...a)=>{let fired=0;const h=a[0];const w=sn=>{fired=1;return h(sn)};const un=q.onSnapshot(w,...a.slice(1));const poll=()=>{if(fired)return;try{q.get().then(sn=>{if(!fired)h(sn)}).catch(()=>{})}catch(e){}};setTimeout(()=>{poll();const iv=setInterval(()=>{if(fired)clearInterval(iv);else poll()},20000)},6000);return un};
      const wq=q=>({onSnapshot:(...a)=>ons(q,...a),get:(...a)=>q.get(...a),orderBy:(...a)=>wq(q.orderBy(...a)),where:(...a)=>wq(q.where(...a)),limit:(...a)=>wq(q.limit(...a))});
      const dw=(c,ref,i)=>({set:async(...a)=>{gate(c,i,'set');const r=c==='photos'?await phSet(ref,a[0],a[1]):await ref.set(...a);lg(c,i,'set');return r},update:async(...a)=>{gate(c,i,'update');const r=await ref.update(...a);lg(c,i,'update');return r},delete:async(...a)=>{gate(c,i,'delete');const r=await ref.delete(...a);lg(c,i,'delete');return r},get:(...a)=>ref.get(...a),onSnapshot:(...a)=>ons(ref,...a),collection:n=>raw.collection(String(i?c+'/'+i+'/'+n:n))});
      S.db={__w:1,collection:n=>{const c=raw.collection(n),o={doc:i=>dw(n,c.doc(i),i)};const W=wq(c);['onSnapshot','get','orderBy','where','limit'].forEach(m=>{o[m]=(...a)=>W[m](...a)});return o},doc:p=>{const q=String(p).split('/');return dw(q[0],raw.doc(p),q.slice(1).join('/'))}}}}catch(e){}
    const u=await claude.use('user');
    S.dl=await claude.use('downloads');
    try{S.as=await claude.use('assets')}catch(e){S.as=null}
    try{S.smp=await claude.use('sample')}catch(e){S.smp=null}
    astVis();
    try{S.dict=await claude.use('dictation')}catch(e){S.dict=null}
    if(!S.dict){S.dict=dictShim();S.dictShim=!!S.dict}
    if(u){try{const m=await u.me();S.me={name:m.name||'User',id:m.id||'',email:m.email||'',h:''};if(S.me.email)S.me.h=await ehash(S.me.email);S.uapi=u}catch(e){}
      if(!S.me.id){try{const i=await u.id();if(i){S.me.id=i;S.uapi=u}}catch(e){}}}
    if(S.me&&S.me.id&&pBad(S.me.name)&&S.uapi){try{const pr=await S.uapi.profiles([S.me.id]),pn=pr&&pr[S.me.id]&&pr[S.me.id].name;if(pn)S.me.name=pn}catch(e){}}
    if(!S.db){$('#view').innerHTML='<div class="card" style="color:var(--rd)">Please sign in to claude.ai to use the shared database.</div>';return}
    let adm=false,canW=null;
    if(u){try{adm=!!(await u.canEdit())}catch(e){}try{canW=await u.can('data.write')}catch(e){}}
    S.rawAdm=adm;S.isOwn=false;if(u&&adm){try{S.isOwn=!!(await u.isOwner())}catch(e){S.isOwn=true}}
    S.role=adm?'admin':(canW===false?'viewer':'user');setPerm();if(canAllot())S.tkv.f.who='all';
    $('#who').textContent=S.me.name+' · '+({admin:'Admin',user:'Limited user',viewer:'View only'}[S.role])+' · live';
    const tm=setTimeout(()=>note('Slow connection…',1),10000);
    S.db.collection('vouchers').orderBy('ts','desc').onSnapshot(s=>{
      clearTimeout(tm);S.V=s.docs.map(d=>d.data());window.__acRe&&window.__acRe();
      if(S.tab==='home')vHome();else if(S.tab==='dash')drawDash();else if(S.tab==='list')drawList();else if(S.tab==='ledger')vLedger();else if(S.tab==='report')drawRep();
    },e=>note('DB error: '+e.code,1));
    S.db.doc('access/appr').onSnapshot(s=>{{const q=s.exists?s.data():{};S.ap=q.rules||[];S.apx={roles:q.roles||[],mem:q.mem||{},types:q.types||[]};dlgCalc()}try{bellUpd()}catch(e){}if(S.tab==='appr'&&!document.querySelector('.ov'))vAppr();else if(S.tab==='home'&&!document.querySelector('.ov'))vHome();else if(S.tab==='leave'&&!document.querySelector('.ov'))vLeave()},e=>{});
    S.db.doc('access/names').onSnapshot(s=>{S.nm=clone((s.exists&&s.data().map)||{});const m=S.nm[S.me.id];if(m&&(!S.me.name||S.me.name==='User'))S.me.name=m;if(S.tab==='users')vUsers(true)},e=>{});
    S.db.doc('access/perms').onSnapshot(s=>{
      S.perms=clone((s.exists&&s.data().map)||{});setPerm();try{dlgCalc()}catch(e){}lkCheck();nav();
      if(S.tab!=='form'&&S.tab!=='calc'){if(!tabKeys().includes(S.tab))go('list');else if(!(S.clForm||S.poForm||S.lab.form||S.ctv.form||S.sh.edit||S.sh.sped||S.cc.form))render()}
    },e=>{});
    if(S.role==='user'&&S.me.id)S.db.doc('users/'+S.me.id).set({name:S.me.name,ts:Date.now(),h:S.me.h||''}).catch(e=>{
      if(!/^(unavailable|resource_exhausted|quota_exceeded|deadline_exceeded|aborted)$/.test(String(e&&e.code||''))&&navigator.onLine&&S.role==='user'){S.role='viewer';setPerm();$('#who').textContent=S.me.name+' · View only · live';nav();if(!tabKeys().includes(S.tab))go('list');else render();dlg('<b>🔒 View-only access</b><br><br>Your Claude account can only <b>view</b> this app, so nothing you enter can be saved.<br><br>Ask the admin to open the app → Share → add your e-mail as <b>Contributor</b> (not Viewer / “Can view”), then open the app again.')}
    });
    if(S.role!=='viewer')S.db.collection('users').onSnapshot(sn=>{S.users=sn.docs.map(d=>Object.assign({id:d.id},d.data()));if(S.tab==='users')vUsers();else if(S.tab==='contacts'&&!S.cc.form&&!S.cc.sel&&!(document.activeElement&&document.activeElement.id==='cq'))vContacts();loadProf()},e=>{});
    if(isRA())S.db.collection('invites').onSnapshot(sn=>{S.inv=sn.docs.map(d=>d.data());if(S.tab==='users')vUsers()},e=>{});

    S.db.collection('po').orderBy('ts','desc').onSnapshot(sn=>{S.po=sn.docs.map(d=>d.data());nav();if(S.tab==='po'&&!S.poForm)vPO()},e=>{});

    S.db.collection('claims').orderBy('ts','desc').onSnapshot(sn=>{S.cl=sn.docs.map(d=>d.data());window.__acRe&&window.__acRe();nav();if(S.tab==='claims'&&!S.clForm)vClaims()},e=>{});
    S.db.doc('access/config').onSnapshot(sn=>{S.kmRate=(sn.exists&&num(sn.data().kmRate))||0;if(S.tab==='claims'&&!S.clForm&&document.activeElement.dataset.clrate===undefined)vClaims()},e=>{});

    S.db.collection('labour').orderBy('ts','desc').onSnapshot(sn=>{S.ls=sn.docs.map(d=>d.data());window.__acRe&&window.__acRe();nav();if(S.tab==='labour'&&!S.lab.form&&!(document.activeElement&&document.activeElement.dataset&&(document.activeElement.dataset.rn!==undefined||document.activeElement.dataset.rsr!==undefined)))vLabour()},e=>{});
    S.db.collection('lpay').orderBy('ts','desc').onSnapshot(sn=>{S.lp=sn.docs.map(d=>Object.assign({id:d.id},d.data()));window.__acRe&&window.__acRe();if(S.tab==='labour'&&!S.lab.form)vLabour()},e=>{});
    S.db.doc('access/pfcfg').onSnapshot(sn=>{MYD.cfg=(sn.exists&&sn.data().map)||{};if(S.tab==='myday'&&!document.querySelector('.ov'))vMyday()},e=>{});
    setInterval(()=>{if(S.tab==='myday'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vMyday()},30000);
    S.db.doc('access/layout').onSnapshot(s=>{LYG=(s.exists&&s.data().cfg)||null;lyRefresh()},e=>{});
    S.db.doc('access/labrates').onSnapshot(sn=>{S.ltypes=(sn.exists&&sn.data().types)||[];S.lsr=(sn.exists&&sn.data().sr)||{}},e=>{});

    S.db.collection('contr').orderBy('ts','desc').onSnapshot(sn=>{S.ct=sn.docs.map(d=>d.data());window.__acRe&&window.__acRe();if(S.tab==='labour'&&S.lab.sub==='ct'&&!S.ctv.form)vLabour()},e=>{});

    const SUBQ={};
    function subQ(){
      Object.keys(SUBQ).forEach(k=>{try{SUBQ[k]&&SUBQ[k]()}catch(e){}delete SUBQ[k]});
    if(isA()||S.me.id){
      const rq=seeAll()?S.db.collection('requests'):S.db.collection('requests').where('byId','==',S.me.id);
      SUBQ.rq=rq.onSnapshot(sn=>{S.reqs=sn.docs.map(d=>Object.assign({id:d.id},d.data()));nav();if(S.tab==='req')vReq();else if(S.tab==='list')drawList()},e=>{});
    }
    if(isA()||S.me.id){
      const pq=seeAll()?S.db.collection('poreq'):S.db.collection('poreq').where('byId','==',S.me.id);
      SUBQ.pq=pq.onSnapshot(sn=>{S.preqs=sn.docs.map(d=>Object.assign({id:d.id},d.data()));nav();if(S.tab==='req')vReq();else if(S.tab==='po'&&!S.poForm)vPO();else if(S.tab==='list')drawList()},e=>{});
    }
    if(isA()||S.me.id){
      const cq=seeAll()?S.db.collection('clreq'):S.db.collection('clreq').where('byId','==',S.me.id);
      SUBQ.cq=cq.onSnapshot(sn=>{S.clreqs=sn.docs.map(d=>Object.assign({id:d.id},d.data()));nav();if(S.tab==='claims'&&!S.clForm)vClaims()},e=>{});
    }
    if(isA()||S.me.id){
      const lq=seeAll()?S.db.collection('labreq'):S.db.collection('labreq').where('byId','==',S.me.id);
      SUBQ.lq=lq.onSnapshot(sn=>{S.lreq=sn.docs.map(d=>Object.assign({id:d.id},d.data()));nav();if(S.tab==='labour'&&!S.lab.form)vLabour()},e=>{});
    }
    if(isA()||S.me.id){
      const cq=seeAll()?S.db.collection('ctreq'):S.db.collection('ctreq').where('byId','==',S.me.id);
      SUBQ.ct=cq.onSnapshot(sn=>{S.ctreq=sn.docs.map(d=>Object.assign({id:d.id},d.data()));nav();if(S.tab==='labour'&&S.lab.sub==='ct'&&!S.ctv.form)vLabour()},e=>{});
    }
    SUBQ.sq=(seeAll()?S.db.collection('specreq'):S.db.collection('specreq').where('byId','==',S.me.id)).onSnapshot(sn=>{S.sreq=sn.docs.map(d=>Object.assign({id:d.id},d.data()));nav();if(S.tab==='sites'&&!S.sh.sped)vSites()},e=>{});
    if(isA())SUBQ.chq=S.db.collection('chq').onSnapshot(sn=>{S.chq=sn.docs.map(d=>d.data());_dsc=[0,0];if(!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName))){if(S.tab==='accounts'&&S.ac.sub==='chq')vAccounts();else if(S.tab==='home')vHome();else if(S.tab==='dash')drawDash()}},e=>{});
    if(isA()){SUBQ.rbt=S.db.collection('rbt').onSnapshot(sn=>{S.rbt=sn.docs.map(d=>d.data());rbGenSoon();rbRe()},e=>{});SUBQ.rbi=S.db.collection('rbi').onSnapshot(sn=>{S.rbi=sn.docs.map(d=>d.data());rbGenSoon();rbRe()},e=>{})}
    }
    window.__subQ=subQ;subQ();
    const acRe=()=>{if(S.tab==='accounts'&&isA()&&!(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.acf!==undefined))vAccounts()};
    window.__acRe=acRe;
    const shRe=()=>{if(S.tab==='sites'&&!S.sh.edit&&!S.sh.sped&&!(document.activeElement&&/^(shq|spq|dc_)/.test(document.activeElement.id||'')))vSites()};
    S.db.collection('sites').onSnapshot(sn=>{S.sinfo={};sn.docs.forEach(d=>{S.sinfo[d.id]=d.data()});shRe()},e=>{});

    if(isRA())S.db.collection('sest').onSnapshot(sn=>{S.sest={};sn.docs.forEach(d=>{S.sest[d.id]=d.data()});if(!S.esdirty)S.esk=''},e=>{});
    S.db.collection('oexp').onSnapshot(sn=>{const L=sn.docs.map(d=>d.data());S.oe=L.concat((S.oeLoc||[]).filter(c=>!L.some(x=>x.id===c.id)&&Date.now()-c._t<90000));if(S.tab==='oexp'&&!document.querySelector('.ov')&&!(document.activeElement&&/^oe_/.test(document.activeElement.id||'')))vOexp()},e=>{});
    S.db.collection('cxe').onSnapshot(sn=>{S.cxe=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}nav();if(S.tab==='cxe'&&!document.querySelector('.ov')&&!(document.activeElement&&/^cxe_/.test(document.activeElement.id||'')))vCxe()},e=>{});
    S.db.collection('dpa').onSnapshot(sn=>{S.dpa=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}sfRef();if(S.tab==='dpa'&&!document.querySelector('.ov')&&!(document.activeElement&&/^dpa_/.test(document.activeElement.id||'')))vDpa()},e=>{});
    S.db.collection('draw').onSnapshot(sn=>{S.dwl=sn.docs.map(d=>d.data());if(S.tab==='draw'&&!DW.cur&&!document.querySelector('.ov')&&!(document.activeElement&&/^dwg_/.test(document.activeElement.id||'')))vDraw()},e=>{});

    S.db.collection('sbud').onSnapshot(sn=>{S.sb=sn.docs.map(d=>d.data());if(S.tab==='home'&&!document.querySelector('.ov'))vHome();else if(S.tab==='report'&&S.rv.id==='budget'&&!document.querySelector('.ov'))vRepOne()},e=>{});
    if(S.role!=='viewer'){
      S.db.collection('cvset').onSnapshot(sn=>{S.cvs=sn.docs.map(d=>d.data());if(S.tab==='cvar'&&!document.querySelector('.ov'))vCvar()},e=>{});
      S.db.collection('cvar').onSnapshot(sn=>{S.cvr=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}if(S.tab==='cvar'&&!document.querySelector('.ov'))vCvar();sfRef()},e=>{});
      S.db.collection('indent').onSnapshot(sn=>{S.ind=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}if(S.tab==='indent'&&!document.querySelector('.ov'))vIndent()},e=>{});
      S.db.collection('latt').onSnapshot(sn=>{S.la=sn.docs.map(d=>d.data())},e=>{});
      S.db.collection('vpay').onSnapshot(sn=>{S.vp=sn.docs.map(d=>d.data());if(S.tab==='bank'&&BK.sub==='pay'&&!document.querySelector('.ov'))vBank()},e=>{});
      S.db.collection('bstm').onSnapshot(sn=>{S.bs=sn.docs.map(d=>d.data())},e=>{});
      S.db.collection('ctset').onSnapshot(sn=>{S.cs=sn.docs.map(d=>d.data())},e=>{});
      S.db.collection('cprof').onSnapshot(sn=>{S.cp=(sn.docs.map(d=>d.data())[0])||null},e=>{});
      S.db.collection('payroll').onSnapshot(sn=>{S.py=sn.docs.map(d=>d.data());if(S.tab==='pay'&&!document.querySelector('.ov'))vPay()},e=>{});
      S.db.collection('qitm').onSnapshot(sn=>{S.qi=sn.docs.map(d=>d.data())},e=>{});
      S.db.collection('wplan').orderBy('date','desc').limit(600).onSnapshot(sn=>{S.wp=sn.docs.map(d=>d.data());if(S.tab==='wplan'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)))vWplan();else if(S.tab==='home'&&!document.querySelector('.ov'))try{vHome()}catch(e){}},e=>{});
      S.db.collection('cbill').onSnapshot(sn=>{S.cb=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}if(S.tab==='cbill'&&!document.querySelector('.ov'))vCbill();sfRef()},e=>{});
      S.db.collection('vcred').onSnapshot(sn=>{S.vc=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}},e=>{});
      Object.keys(RGC).forEach(k=>{const c=RGC[k];S.db.collection(c.col).onSnapshot(sn=>{S.rg[k]=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}if(S.tab===c.tab&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vReg(k);sfRef()},e=>{})});
    }
    if(S.role!=='viewer')S.db.collection('crq').onSnapshot(sn=>{S.crq=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}if(S.tab==='creq'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vCreq()},e=>{});
    if(S.role!=='viewer')S.db.collection('cmpl').onSnapshot(sn=>{S.cmp=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}if(S.tab==='cmpl'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vCmpl()},e=>{});
    if(S.role!=='viewer')S.db.collection('wreq').onSnapshot(sn=>{S.wq=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}if(S.tab==='wreq'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vWreq()},e=>{});
    if(S.role!=='viewer')S.db.collection('leave').onSnapshot(sn=>{S.lv=sn.docs.map(d=>d.data());try{bellUpd()}catch(e){}if(S.tab==='leave'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vLeave()},e=>{});
    S.db.collection('att').onSnapshot(sn=>{S.att=sn.docs.map(d=>d.data());if(S.tab==='attend'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vAtt()},e=>{});
    S.db.collection('pcash').onSnapshot(sn=>{S.pcash=sn.docs.map(d=>d.data());if(!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName))){if(S.tab==='accounts'&&S.ac.sub==='pc')vAccounts();else if(S.tab==='claims'&&!S.clForm)vClaims()}},e=>{});

    S.db.collection('cob').onSnapshot(sn=>{S.cob=sn.docs.map(d=>d.data());if(!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName))){if(S.tab==='labour'&&!S.lab.form)vLabour();else if(S.tab==='accounts')vAccounts();else if(S.tab==='ledger')vLedger()}},e=>{});
    S.db.collection('vob').onSnapshot(sn=>{S.vob=sn.docs.map(d=>d.data());if(!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName))){if(S.tab==='accounts')vAccounts();else if(S.tab==='ledger')vLedger();else if(S.tab==='form')upd()}},e=>{});
    S.db.collection('dwr').onSnapshot(sn=>{S.dwr=sn.docs.map(d=>d.data());nav();if(S.tab==='dwr'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vDwr()},e=>{});
    S.db.collection('ibq').onSnapshot(sn=>{S.ibq=sn.docs.map(d=>d.data());try{nav()}catch(e){}if(S.tab==='inbox'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)))vInbox()},e=>{});
    S.db.collection('dwa').onSnapshot(sn=>{S.dwa={};sn.docs.forEach(d=>{S.dwa[d.id]=d.data()});nav();if(S.tab==='dwr'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vDwr()},e=>{});
    S.db.collection('ckp').onSnapshot(sn=>{S.ckp=sn.docs.map(d=>clone(d.data()));if(S.tab==='checklist'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vCheck()},e=>{});
    S.db.collection('ckt').onSnapshot(sn=>{const d=sn.docs.find(x=>x.id==='cfg');S.ckt=d&&d.data().items&&d.data().items.length?d.data().items:null;if(S.tab==='checklist'&&!document.querySelector('.ov')&&!(document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)))vCheck()},e=>{});
    S.db.collection('sti').onSnapshot(sn=>{S.sti=sn.docs.map(d=>d.data());nav();plRe()},e=>{});
    S.db.collection('stx').onSnapshot(sn=>{S.stx=sn.docs.map(d=>d.data());nav();plRe()},e=>{});
    S.db.collection('meets').onSnapshot(sn=>{S.mt=sn.docs.map(d=>Object.assign({id:d.id},d.data()));clearTimeout(window.__mtT);window.__mtT=setTimeout(()=>{if((S.tab==='meet'||S.tab==='home')&&!document.querySelector('.ov')&&!(document.activeElement&&document.activeElement.matches&&document.activeElement.matches('input,textarea,select')))render()},400)},e=>{});
    S.db.collection('cal').onSnapshot(sn=>{S.cal=sn.docs.map(d=>Object.assign({id:d.id},d.data()));nav();plRe()},e=>{});
    S.db.collection('gal').onSnapshot(sn=>{S.gal=sn.docs.map(d=>d.data());if(S.tab==='gallery'&&!document.querySelector('#glov')&&!document.querySelector('.ov')&&!(document.activeElement&&/^gl_/.test(document.activeElement.id||'')))vGal()},e=>{});
    if(S.role!=='viewer'&&S.me.id){S.db.collection('data/users/'+S.me.id).onSnapshot(sn=>{S.pd=sn.docs.map(d=>Object.assign({id:d.id},d.data()));nav();plRe();try{remIconUp()}catch(x){}},e=>{});setInterval(remTick,20000);setInterval(()=>{try{audAuto()}catch(x){}},120000);setTimeout(()=>{try{audAuto()}catch(x){}},15000);setInterval(()=>{try{remIconUp()}catch(x){}},30000);setTimeout(remTick,3000)}
    if(S.role!=='viewer'){S.db.collection('chats').onSnapshot(sn=>{S.ch=sn.docs.map(d=>d.data());S.chLoaded=true;chEnsure();nav();chRe()},e=>{});S.db.collection('cmsg').onSnapshot(sn=>{S.cm=sn.docs.map(d=>Object.assign({id:d.id},d.data()));nav();chRe()},e=>{});S.db.collection('tasks').onSnapshot(sn=>{S.tk=sn.docs.map(d=>d.data());S.tkc={};S.tkOk=1;S.tkErr='';nav();tkRe()},e=>{S.tkErr=(e&&(e.code||e.message))||'error';try{tkRe()}catch(x){}});S.db.collection('tev').onSnapshot(sn=>{S.te=sn.docs.map(d=>Object.assign({id:d.id},d.data()));S.tkc={};nav();tkRe()},e=>{})}
    S.db.collection('sprog').onSnapshot(sn=>{S.pgOk=1;S.pg=sn.docs.map(d=>Object.assign({id:d.id},d.data()));if(S.tab==='sites'&&!S.sh.edit&&!S.sh.sped)vSites()},e=>{});
    const pgPull=()=>{try{S.db.collection('sprog').get().then(sn=>{const L=((sn&&sn.docs)||[]).map(d=>Object.assign({id:d.id},d.data()));const sig=JSON.stringify(L.map(x=>[x.id,x.ts]).sort());if(sig===S.pgSig)return;S.pgSig=sig;if(S.pgOk&&sig===JSON.stringify((S.pg||[]).map(x=>[x.id,x.ts]).sort()))return;S.pg=L;if(S.tab==='sites'&&!S.sh.edit&&!S.sh.sped)vSites()}).catch(()=>{})}catch(_){}};
    pgPull();setInterval(()=>{if(!S.pgOk)pgPull()},20000);
    S.db.collection('sitespec').onSnapshot(sn=>{S.sspec={};sn.docs.forEach(d=>{S.sspec[d.id]=d.data()});shRe()},e=>{});
    S.db.collection('sitedocs').onSnapshot(sn=>{S.sdOk=1;const L=sn.docs.map(d=>d.data());S.sdocs=L.concat((S.dcLoc||[]).filter(c=>!L.some(x=>x.id===c.id)&&Date.now()-c.ts<90000));shRe()},e=>{});
    (function sdPull(){try{S.db.collection('sitedocs').get().then(sn=>{if(S.sdOk)return;const L=((sn&&sn.docs)||[]).map(d=>d.data());if(L.length||!(S.sdocs||[]).length){S.sdocs=L.concat((S.dcLoc||[]).filter(c=>!L.some(x=>x.id===c.id)));try{shRe()}catch(_){}}}).catch(()=>{})}catch(_){}})();
    {const cnUp=()=>{if(S.tab==='contacts'&&!S.cc.form&&!(document.activeElement&&/^(cq|cmsg)$/.test(document.activeElement.id||'')))vContacts()};
    const cnPull=async()=>{try{const g=await S.db.collection('contacts').get();const L=(g.docs||[]).map(d=>Object.assign({id:d.id},d.data()));if(L.length||!(S.cn||[]).length){S.cn=L;cnUp()}}catch(e){}};
    S.db.collection('contacts').onSnapshot(sn=>{const L=sn.docs.map(d=>Object.assign({id:d.id},d.data()));const keep=(S.cnLoc||[]).filter(c=>!L.some(x=>x.id===c.id)&&Date.now()-c.ts<60000);S.cn=L.concat(keep);cnUp()},e=>{cnPull();setInterval(cnPull,15000)});setTimeout(()=>{if(!(S.cn||[]).length)cnPull()},4000)}
    const mApply=s=>{if(s&&s.exists){S.M=Object.assign({},clone(DEF),clone(s.data()));if(S.tab==='masters')vMasters();else if(S.tab==='contacts'&&!S.cc.form&&!S.cc.sel&&!(document.activeElement&&document.activeElement.id==='cq'))vContacts()}},mPull=()=>{};let mGot=false;
    S.db.doc('masters/main').onSnapshot(x=>{mGot=true;mApply(x)},e=>{});
    [3000,10000].forEach(t=>setTimeout(()=>{if(!mGot){try{S.db.doc('masters/main').get().then(x=>{mGot=true;mApply(x)}).catch(()=>{})}catch(e){}}},t));
    nav();go(S.tab);
  }catch(e){$('#view').innerHTML='<div class="card" style="color:var(--rd)">Could not start: '+E(e.message||e.code)+'</div>'}
}
start();
