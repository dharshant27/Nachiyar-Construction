/* ================= SETTINGS / LAYOUT ================= */
const TG0=TGRP.map(g=>[g[0],g[1].slice()]),LYNAV0=['home','sites','sflow','list','accounts','myday','tasks','po','labour'];
let LYG=null,LYS='\u0000';const LYH=new Set(),LYN={},TH0=document.documentElement.getAttribute('data-theme');
function lyCfg(){let p=null;try{if(S.me&&S.me.id)p=dpGet()}catch(e){}return{cfg:(p&&p.ly)||LYG||null,p:p||{}}}
function lyEnsure(){
  const o=lyCfg(),cfg=o.cfg,p=o.p,sig=JSON.stringify([cfg,p.theme||'',p.fs||'',p.skin||'']);
  if(sig===LYS)return;LYS=sig;
  const G=cfg&&cfg.v===LYV&&Array.isArray(cfg.groups)&&cfg.groups.length?cfg.groups:TG0,seen=new Set(),out=[];
  G.forEach(g=>{const ks=(g[1]||[]).filter(k=>ALLT[k]&&!seen.has(k)&&k!=='home');ks.forEach(k=>seen.add(k));out.push([String(g[0]||'Group'),ks])});
  TG0.forEach(g=>g[1].forEach(k=>{if(!seen.has(k)){seen.add(k);let t=out.find(x=>x[0]===g[0]);if(!t)t=out[out.length-1];if(!t){t=[g[0],[]];out.push(t)}t[1].push(k)}}));
  TGRP.length=0;out.forEach(g=>TGRP.push(g));
  DWID.length=8;TGRP.forEach((g,i)=>DWID.push(['g'+i,g[0],0]));
  LYH.clear();((cfg&&cfg.hide)||[]).forEach(k=>LYH.add(k));
  Object.keys(LYN).forEach(k=>delete LYN[k]);Object.assign(LYN,(cfg&&cfg.names)||{});
  const r=document.documentElement;
  if(p.theme==='light'||p.theme==='dark')r.setAttribute('data-theme',p.theme);else if(TH0)r.setAttribute('data-theme',TH0);else r.removeAttribute('data-theme');
  if(p.skin==='arch')r.setAttribute('data-skin','arch');else if(p.skin==='classic')r.removeAttribute('data-skin');else r.setAttribute('data-skin','prem');
  r.style.setProperty('--zm',({s:.92,l:1.1,x:1.2}[p.fs])||1);
  if(!document.getElementById('lystyle')){const st=document.createElement('style');st.id='lystyle';st.textContent='#view,#menu .in{zoom:var(--zm,1)}';document.head.appendChild(st)}
}
function lyRefresh(){
  LYS='\u0000';
  try{if(S.tab!=='home'&&!tabKeys().includes(S.tab))go('home')}catch(e){}
  try{nav()}catch(e){}
  try{if(document.body.classList.contains('sbon'))sbRender()}catch(e){}
  try{const m=$('#menu');if(m&&!m.hidden)drawMenu()}catch(e){}
  try{if(S.tab==='home'&&!document.querySelector('.ov'))vHome()}catch(e){}
}
function lyOpen(){
  try{closeMenu()}catch(e){}
  const av=tabKeys0().filter(k=>ALLT[k]&&k!=='home'),isAd=isA(),o=lyCfg(),p=o.p;
  const lab=k=>{const t=ALLT[k];return t.slice(t.indexOf(' ')+1)},ic=k=>ALLT[k].split(' ')[0];
  const nv0=(o.cfg&&o.cfg.v===LYV&&o.cfg.nav&&o.cfg.nav.length?o.cfg.nav:navItems()).slice(0,5);while(nv0.length<5)nv0.push('');
  const W={groups:TGRP.map(g=>[g[0],g[1].slice()]),hide:[...LYH],names:Object.assign({},LYN),nav:nv0,th:p.theme||'',sk:p.skin||'',fs:p.fs||'',ds:p.desc!==false,sc:'me'};
  const d=document.createElement('div');d.className='ov';document.body.appendChild(d);
  const sel=(a,v)=>' '+(a===v?'selected':'');
  function pull(){
    d.querySelectorAll('[data-gn]').forEach(x=>{const g=W.groups[+x.dataset.gn];if(g)g[0]=x.value.trim()||g[0]});
    d.querySelectorAll('[data-pn]').forEach(x=>{const k=x.dataset.pn,v=x.value.trim();if(v&&v!==lab(k))W.names[k]=v;else delete W.names[k]});
    const hs=new Set(W.hide.filter(k=>!av.includes(k)));d.querySelectorAll('[data-pv]').forEach(x=>{if(!x.checked)hs.add(x.dataset.pv)});W.hide=[...hs];
    const nv=[];d.querySelectorAll('[data-nv]').forEach(x=>{if(x.value&&!nv.includes(x.value))nv.push(x.value)});if(d.querySelector('[data-nv]')){W.nav=nv;while(W.nav.length<5)W.nav.push('')}
    const th=d.querySelector('#ly_th');if(th){W.th=th.value;const sk=d.querySelector('#ly_sk');if(sk)W.sk=sk.value;W.fs=d.querySelector('#ly_fs').value;W.ds=d.querySelector('#ly_ds').checked;const sc=d.querySelector('#ly_sc');if(sc)W.sc=sc.value}
  }
  function draw(){
    const gh=W.groups.map((g,gi)=>{const ks=g[1].filter(k=>av.includes(k));return'<div style="border-top:1px solid var(--ln);padding:8px 0"><div class="row"><input data-gn="'+gi+'" value="'+E(g[0])+'"><button data-gm="u:'+gi+'" style="flex:0">▲</button><button data-gm="d:'+gi+'" style="flex:0">▼</button>'+(g[1].length?'':'<button data-gm="x:'+gi+'" style="flex:0">✕</button>')+'</div>'+ks.map(k=>'<div style="padding:5px 0 5px 6px"><div class="row" style="align-items:center"><input type="checkbox" data-pv="'+k+'" '+(W.hide.includes(k)?'':'checked')+' style="width:auto;flex:0"><span style="flex:0">'+ic(k)+'</span><input data-pn="'+k+'" value="'+E(W.names[k]||lab(k))+'"></div><div class="row" style="margin-top:3px;padding-left:34px"><button data-pm="u:'+gi+':'+k+'" style="flex:0">▲</button><button data-pm="d:'+gi+':'+k+'" style="flex:0">▼</button><select data-pg="'+k+'">'+W.groups.map((h,hi)=>'<option value="'+hi+'"'+(hi===gi?' selected':'')+'>Move to: '+E(h[0])+'</option>').join('')+'</select></div></div>').join('')+'</div>'}).join('');
    const nb=[0,1,2,3,4].map(i=>'<select data-nv="'+i+'" style="margin-top:4px"><option value="">— none —</option>'+['home'].concat(av).map(k=>'<option value="'+k+'"'+sel(W.nav[i],k)+'>'+E(ic(k)+' '+(W.names[k]||lab(k)))+'</option>').join('')+'</select>').join('');
    d.innerHTML='<div class="card" style="max-width:520px;max-height:90vh;overflow:auto"><div class="row sp"><b>⚙ Settings</b><button id="lyclose" style="flex:0">✕ Close</button></div><div class="mu" style="margin-top:4px">Arrange the app the way you work. No coding. Tap Save at the end.</div>'+
    '<h2 class="hd">Look</h2><label>Design</label><select id="ly_sk"><option value=""'+sel(W.sk,'')+'>Premium (navy &amp; gold)</option><option value="classic"'+sel(W.sk,'classic')+'>Classic (previous look)</option><option value="arch"'+sel(W.sk,'arch')+'>Architect (blueprint style – trial)</option></select><label>Theme</label><select id="ly_th"><option value=""'+sel(W.th,'')+'>Automatic (follow phone)</option><option value="light"'+sel(W.th,'light')+'>Light</option><option value="dark"'+sel(W.th,'dark')+'>Dark</option></select><label>Text size</label><select id="ly_fs"><option value="s"'+sel(W.fs,'s')+'>Small</option><option value=""'+sel(W.fs,'')+'>Normal</option><option value="l"'+sel(W.fs,'l')+'>Large</option><option value="x"'+sel(W.fs,'x')+'>Extra large</option></select><label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="ly_ds" '+(W.ds?'checked':'')+' style="width:auto"> Show small description under module buttons</label>'+
    '<h2 class="hd">Bottom bar (5 buttons)</h2><div class="mu">Choose which pages sit in the bar at the bottom. The Menu button is always there.</div>'+nb+
    '<h2 class="hd">Home screen</h2><button data-act="lydp" style="width:100%">Choose and arrange home screen boxes</button>'+
    '<h2 class="hd">Menu groups &amp; pages</h2><div class="mu">Untick a page to hide it. Edit a name to rename it. ▲ ▼ change order. “Move to” puts it in another group. Hidden pages are only removed from menus, no data is deleted.</div>'+gh+'<button data-add="1" style="width:100%;margin-top:6px">＋ New group</button>'+
    (isAd?'<h2 class="hd">Apply to</h2><select id="ly_sc"><option value="me"'+sel(W.sc,'me')+'>Only me</option><option value="all"'+sel(W.sc,'all')+'>Everyone (all staff)</option></select><div class="mu" style="margin-top:4px">“Everyone” becomes the default layout for all staff. A person who made their own layout keeps it until they reset.</div>':'')+
    '<div class="row" style="margin-top:12px"><button class="p" id="lysave">Save</button><button id="lyreset">Reset to default</button></div></div>';
  }
  draw();
  d.addEventListener('click',async e=>{
    const t=e.target.closest('button,[data-act]');if(!t)return;
    if(t.id==='lyclose'){d.remove();return}
    if(t.dataset.act==='lydp'){e.stopPropagation();pull();dpEdit();return}
    if(t.dataset.gm){pull();const[a,i]=t.dataset.gm.split(':'),n=+i,G=W.groups;if(a==='u'&&n>0)[G[n-1],G[n]]=[G[n],G[n-1]];else if(a==='d'&&n<G.length-1)[G[n+1],G[n]]=[G[n],G[n+1]];else if(a==='x')G.splice(n,1);draw();return}
    if(t.dataset.pm){pull();const[a,i,k]=t.dataset.pm.split(':'),ks=W.groups[+i][1],vis=ks.filter(x=>av.includes(x)),ix=vis.indexOf(k),o2=vis[ix+(a==='u'?-1:1)];if(o2){const x=ks.indexOf(k),y=ks.indexOf(o2);ks[x]=o2;ks[y]=k}draw();return}
    if(t.dataset.add){pull();W.groups.push(['📁 New group',[]]);draw();return}
    if(t.id==='lyreset'){
      pull();const all=isAd&&W.sc==='all';
      if(!(await cf(all?'Reset the menu for EVERYONE to the original layout?':'Reset your layout to the original?')))return;
      try{if(all){await S.db.doc('access/layout').delete();LYG=null}}catch(er){note('Could not reset for everyone: '+(er.code||er.message),1);return}
      delete p.ly;p.theme='';p.skin='';p.fs='';dpSave();d.remove();lyRefresh();note('Layout reset');return
    }
    if(t.id==='lysave'){
      pull();const cfg2={v:LYV,groups:W.groups.map(g=>[g[0],g[1].slice()]),hide:W.hide.slice(),names:Object.assign({},W.names),nav:W.nav.filter(Boolean)};
      if(isAd&&W.sc==='all'){try{await S.db.doc('access/layout').set({cfg:cfg2,ts:Date.now(),by:S.me.name});LYG=cfg2;delete p.ly}catch(er){note('Could not save for everyone: '+(er.code||er.message),1);return}}
      else p.ly=cfg2;
      p.theme=W.th;p.skin=W.sk||'';p.fs=W.fs;p.desc=W.ds;dpSave();d.remove();lyRefresh();note(isAd&&W.sc==='all'?'Saved for everyone':'Settings saved');return
    }
  });
  d.addEventListener('change',e=>{const x=e.target;if(x.dataset&&x.dataset.pg!==undefined){pull();const k=x.dataset.pg,to=+x.value;W.groups.forEach(g=>{const i=g[1].indexOf(k);if(i>=0)g[1].splice(i,1)});W.groups[to][1].push(k);draw()}});
}
function tabBadge(k){
  if(k==='creq')return crBadge();
  if(k==='cmpl')return cpBadge();
  if(k==='aiaud')return audBadge();
  if(k==='req')return pendCount();
  if(k==='tasks')return tkBadge();
  if(k==='chat')return chBadge();
  if(k==='reminders')return remBadge();
  if(k==='todo')return tdBadge();
  if(k==='store')return stLowCount();
  if(k==='dash')return dsCount();
  if(k==='inbox'){try{return ibAll().filter(ibCan).length}catch(e){return 0}}
  if(k==='dwr'&&isA())return dwPend().length;
  if(k==='sites'&&isA())return S.sreq.filter(r=>r.status==='pending').length;
  if(k==='labour'&&isA())return S.lreq.filter(r=>r.status==='pending').length+S.ctreq.filter(r=>r.status==='pending').length;
  if(k==='cxe')return cxMgr()?(S.cxe||[]).filter(x=>!x.claimedOn&&cxRem(x)>0&&!cxRec(x)).length:0;
  if(k==='claims'){let n=0;if(pm('clappr'))n+=S.clreqs.filter(r=>r.status==='pending'&&(r.byId!==S.me.id||isA())).length;if(pm('clpay'))n+=S.cl.filter(c=>c.status==='approved').length;return n}
  return 0;
}
window.__tk=()=>tabKeys();
function navItems(){const av=tabKeys(),c=lyCfg().cfg,b=c&&c.v===LYV&&c.nav&&c.nav.length?c.nav:LYNAV0;return b.filter(k=>av.includes(k)).slice(0,5)}
let SBO={};try{SBO=JSON.parse(localStorage.getItem('nc_sbo')||'{}')}catch(e){}
function sbRender(){
  const el=$('#sb');if(!el)return;document.body.classList.add('sbon');
  const av=tabKeys(),used=new Set(['home']);
  const grp=TGRP.map((g,i)=>[g[0],g[1].filter(k=>av.includes(k)&&ALLT[k]),i]);grp.forEach(g=>g[1].forEach(k=>used.add(k)));
  const rest=av.filter(k=>!used.has(k)&&ALLT[k]);if(rest.length)grp.push(['📂 Other',rest,99]);
  const item=k=>{const b=tabBadge(k);return'<button class="sbi'+(S.tab===k?' on':'')+'" data-act="tab" data-t="'+k+'"><span>'+E(TABLB(k))+'</span>'+(b?'<em class="bd2" style="font-style:normal">'+b+'</em>':'')+'</button>'};
  let h='<div class="sbh"><span class="mk" style="width:34px;height:34px;font-size:17px;flex:none">N</span><div><b>Nachiyar Construction</b><small>'+E(S.me.name||'')+'</small></div></div>'+
   '<button data-act="gsearch" style="margin-top:6px"><i>🔎</i><span>Search</span></button><button data-act="lyopen"><i>⚙</i><span>Settings</span></button>'+
   (av.includes('home')?'<button class="'+(S.tab==='home'?'on':'')+'" data-act="tab" data-t="home"><i>'+TABIC('home')+'</i><span>Home</span></button>':'')+'<div class="sbd"></div>';
  h+=grp.filter(g=>g[1].length).map(g=>{const open=SBO[g[2]]===1||(SBO[g[2]]!==0&&g[1].includes(S.tab)),ic=g[0].split(' ')[0];return'<button class="sbg'+(open?' open':'')+'" data-act="sbgrp" data-i="'+g[2]+'"><i>'+ic+'</i><span>'+E(g[0].replace(/^\S+\s/,''))+'</span><span class="ar">▼</span></button>'+(open?g[1].map(item).join(''):'')}).join('');
  el.innerHTML=h;
}
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act;
  if(a==='sbtoggle'){document.body.classList.toggle('sbopen');return}
  if(a==='sbgrp'){const i=+t.dataset.i,open=t.classList.contains('open');SBO[i]=open?0:1;try{localStorage.setItem('nc_sbo',JSON.stringify(SBO))}catch(_){}sbRender();return}
  if(t.closest('#sb')&&(a==='tab'||a==='gsearch'))document.body.classList.remove('sbopen');
});
function vHomeSoon(){clearTimeout(vHomeSoon.t);vHomeSoon.t=setTimeout(()=>{if(S.tab!=='home'||!S.db)return;const a=document.activeElement;if(a&&a.id==='ask_tx'&&a.value)return;vHome()},250)}
function nav(){
  try{sbRender()}catch(e){}
  const n=tabBadge('req')+tabBadge('labour')+tabBadge('claims')+tabBadge('sites');
  const navH=navItems().map(k=>{const b=tabBadge(k);return '<button data-act="tab" data-t="'+k+'" class="'+(S.tab===k?'on':'')+'"><i>'+TABIC(k)+'</i><span>'+TABLB(k)+'</span>'+(b?'<em class="bdg" style="font-style:normal">'+b+'</em>':'')+'</button>'}).join('')+
  '<button data-act="menu" id="navmenu" class="'+(navItems().includes(S.tab)?'':'on')+'"><i>'+svgI('menu')+'</i><span>Menu</span>'+(n?'<em class="bdg" style="font-style:normal">'+n+'</em>':'')+'</button>';
  if(nav.h!==navH){nav.h=navH;$('#nav').innerHTML=navH}
  if(!$('#menu').hidden)drawMenu();
  if(S.tab==='home'&&S.db)vHomeSoon();
  try{bellUpd()}catch(e){}
}
function tile(k,desc){const b=tabBadge(k);return '<button class="tile" data-g="'+tgi(k)+'" data-act="tab" data-t="'+k+'"><i>'+TABIC(k)+'</i><b>'+TABLB(k)+'</b>'+(b?' <span class="bd">('+b+')</span>':'')+(desc?'<small>'+TDESC[k]+'</small>':'')+'</button>'}
function glance(i){
  try{
    const fin=isA()||pm('fin'),T=today(),P=[];
    if(i===2){const a=photoMiss().length,c=ckMiss().length;P.push(a?a+' site(s) without photo today':'Photos done today');if(c)P.push(c+' checklist(s) pending')}
    else if(i===4){const t=S.V.filter(v=>v.date===T);P.push('Today: '+t.length+' bill(s)'+(fin?' · ₹ '+R(t.reduce((a,v)=>a+calc(v).total,0)):''));if(fin)P.push('Payable to vendors: ₹ '+R(S.V.reduce((a,v)=>a+calc(v).bal,0)+(S.vob||[]).reduce((a,x)=>a+num(x.amt),0)))}
    else if(i===5&&fin){const e=acEntries(),c=e.reduce((a,x)=>a+x.cost,0),p=e.reduce((a,x)=>a+x.paid,0);P.push('Cost ₹ '+R(c));P.push('Paid ₹ '+R(p));P.push('Outstanding ₹ '+R(c-p))}
    else if(i===3&&fin){const bl=(S.cb||[]).filter(b=>b.t==='b'&&b.status==='raised'),bi=bl.reduce((a,b)=>a+num(b.amt),0),rc=bl.reduce((a,b)=>a+cbRec(b),0);P.push('Billed ₹ '+R(bi));P.push('Received ₹ '+R(rc));P.push('To collect ₹ '+R(bi-rc))}
    else if(i===6){const l=(S.la||[]).filter(x=>x.date===T);P.push('Labour today: '+l.reduce((a,x)=>a+(x.rows||[]).filter(r=>r.st==='P').length+(x.rows||[]).filter(r=>r.st==='H').length*.5,0)+' man-day(s)');const n=tabBadge('claims');if(n)P.push(n+' claim(s) waiting')}
    return P.length?'<div class="mu" style="margin:-2px 4px 8px">'+P.map(E).join(' · ')+'</div>':''
  }catch(e){return''}
}
function groups(desc){const av=tabKeys();const chips='<div class="pr" style="margin:6px 0 2px;flex-wrap:wrap">'+TGRP.map(([g,ks],gi)=>ks.some(k=>av.includes(k))?'<button data-act="mgo" data-i="'+gi+'" style="flex:0;white-space:nowrap;min-height:34px">'+E(g.split(' ')[0])+' '+E(g.replace(/^\S+\s/,'').split(' ')[0])+'</button>':'').join('')+'</div>';return chips+TGRP.map(([g,ks],gi)=>{const l=ks.filter(k=>av.includes(k));return l.length?'<h2 class="hd" id="mg'+gi+'">'+g.replace(/^\S+\s/,'')+'</h2>'+(GDESC[g.replace(/^\S+\s/,'')]?'<div class="mu" style="margin:-2px 4px 4px">'+E(GDESC[g.replace(/^\S+\s/,'')])+'</div>':'')+glance(gi)+'<div class="tiles">'+l.map(k=>tile(k,desc)).join('')+'</div>':''}).join('')}
function drawMenu(){$('#menu').innerHTML='<div class="in"><div class="mh"><b>Menu</b><span style="display:flex;gap:6px"><button data-act="lyopen">⚙ Settings</button><button data-act="menux" id="menux">✕ Close</button></span></div><div class="mu" style="margin-top:4px">'+E(S.me.name)+(jrMine()?' · <b>'+E(jrMine())+'</b>':'')+' · '+({admin:'Admin',user:'Limited user',viewer:'View only'}[S.role])+'</div><div class="tiles" style="margin-top:12px">'+tile('home')+'</div>'+groups(true)+'</div>'}
function openMenu(){drawMenu();$('#menu').hidden=false;$('#menu').scrollTop=0;nav()}
function closeMenu(){const m=$('#menu');if(m&&!m.hidden){m.hidden=true;m.innerHTML='';nav()}}
const DWID=[['quick','⚡ Quick actions',0],['rdy','💰 Ready to bill',0],['act','🔔 Needs your action',1],['money','💰 Money at a glance',1],['smart','💡 Smart insights',1],['chq','🧾 Cheques due',1],['appr','✅ Waiting for my approval',0],['plan','📅 Today',0],['tasks','📌 My tasks',0],['away','🌴 My leave & alternate-off',0]].concat(TGRP.map((g,i)=>['g'+i,g[0],0]));
const DP={u:null,p:null};
function dpGet(){
  if(DP.u!==S.me.id){DP.u=S.me.id;let p=null;try{p=JSON.parse(localStorage.getItem('nc_dp_'+S.me.id)||'null')}catch(e){}DP.p=p&&typeof p==='object'?p:{hide:[],order:[],desc:true};
    try{if(S.db&&S.me.id)S.db.doc('dpref/'+S.me.id).get().then(d=>{if(d.exists&&d.data().p&&!localStorage.getItem('nc_dp_'+S.me.id)){DP.p=d.data().p;try{localStorage.setItem('nc_dp_'+S.me.id,JSON.stringify(DP.p))}catch(e){}if(S.tab==='home'&&!document.querySelector('.ov'))vHome()}}).catch(e=>{})}catch(e){}}
  return DP.p;
}
function dpSave(){try{localStorage.setItem('nc_dp_'+S.me.id,JSON.stringify(DP.p))}catch(e){}try{if(S.db&&S.me.id)S.db.doc('dpref/'+S.me.id).set({p:DP.p,ts:Date.now()}).catch(e=>{})}catch(e){}}
function dpList(){const p=dpGet(),all=DWID.filter(w=>!w[2]||isA()),ids=all.map(w=>w[0]),o=(p.order||[]).filter(i=>ids.includes(i));ids.forEach(i=>{if(!o.includes(i)){if(i==='quick'||i==='rdy')o.unshift(i);else o.push(i)}});return o.map(i=>all.find(w=>w[0]===i))}
function dpGroup(i,desc){const av=tabKeys(),g=TGRP[i];if(!g)return'';const l=g[1].filter(k=>av.includes(k));return l.length?'<h2 class="hd">'+g[0].replace(/^\S+\s/,'')+'</h2><div class="tiles">'+l.map(k=>tile(k,desc)).join('')+'</div>':''}
function dpWidget(id,desc){
  if(id[0]==='g'&&/^g\d+$/.test(id))return dpGroup(+id.slice(1),desc);
  if(id==='act'){const items=[['req','✅','Requests',pendCount()],['labour','👷','Labour approvals',tabBadge('labour')],['claims','💸','Claim approvals',tabBadge('claims')],['sites','🏗','Specification updates',tabBadge('sites')]].filter(x=>x[3]);
    return items.length?'<h2 class="hd">Needs your action</h2><div class="act">'+items.map(x=>'<button data-act="tab" data-t="'+x[0]+'"><b>'+x[3]+'</b>'+x[2]+'</button>').join('')+'</div>':'<div class="ok">✓ Nothing waiting for approval</div>'}
  if(id==='money'){let T={c:0,p:0};try{T=acSum(acEntries())}catch(e){}
    return'<h2 class="hd">Money at a glance</h2><div class="kp"><div class="k"><span>Total cost</span><b>₹ '+R(T.c)+'</b></div><div class="k kg"><span>Paid out</span><b>₹ '+R(T.p)+'</b></div><div class="k warn"><span>Outstanding</span><b>₹ '+R(T.c-T.p)+'</b></div></div>'}
  if(id==='smart'){const L=smartList();if(!L.length)return'<h2 class="hd">💡 Smart insights</h2><div class="ok">✓ No budget, ageing or due alerts right now</div>';
    return'<h2 class="hd">💡 Smart insights</h2><div class="card" style="margin-top:0;padding:4px 13px">'+L.slice(0,6).map(x=>'<div class="row sp" data-act="'+(x.go?'rpgo':'tab')+'" data-id="'+(x.go||'')+'" data-t="'+(x.tab||'')+'" style="padding:9px 0;border-bottom:1px solid var(--ln);cursor:pointer;color:'+(x.sev>1?'var(--rd)':'inherit')+'"><span>'+x.ic+' '+E(x.tx)+'</span><span class="mu" style="flex:0">›</span></div>').join('')+'</div>'}
  if(id==='chq'){let L=[];try{L=chqDue()}catch(e){}if(!L.length)return'';
    return'<h2 class="hd">🧾 Cheques due</h2><div class="card" style="margin-top:0">'+L.slice(0,4).map(c=>'<div class="row sp" style="padding:4px 0"><span>'+E(c.vendor||'')+' · '+E(c.bank||'')+' #'+E(c.no||'')+'</span><b style="color:'+(c.od?'var(--rd)':'inherit')+'">₹ '+R(num(c.amt))+' · '+(c.od?'overdue':c.dd===0?'today':c.dd+' d')+'</b></div>').join('')+'<button data-act="tab" data-t="accounts" style="margin-top:6px">Open cheque book</button></div>'}
  if(id==='appr'){let n=0;let m=0;try{n=(S.lv||[]).filter(x=>x.status==='pending'&&lvCanAct(x)).length;m=(S.wq||[]).filter(x=>x.status==='pending'&&x.uid!==S.me.id&&wqCanAct(x)).length}catch(e){}if(!n&&!m)return'';
    return'<h2 class="hd">✅ Waiting for my approval</h2><div class="act">'+(n?'<button data-act="tab" data-t="leave"><b>'+n+'</b>Leave / permission / OT</button>':'')+(m?'<button data-act="tab" data-t="wreq"><b>'+m+'</b>Work requests</button>':'')+'</div>'}
  if(id==='quick')return qkWidget();
  if(id==='rdy')return rbWidget();
  if(id==='plan')return typeof plHome==='function'?plHome():'';
  if(id==='tasks')return tkHome();
  if(id==='away'){if(S.role==='viewer')return'';const b=lvBal(S.me.id),pn=(S.lv||[]).filter(x=>x.uid===S.me.id&&x.status==='pending').length;
    return'<h2 class="hd">🌴 My leave & alternate-off</h2><div class="card" style="margin-top:0"><div class="row sp"><span>Alternate-off available</span><b>'+Math.max(0,b.bal-b.rs)+' day(s)</b></div>'+(pn?'<div class="mu">'+pn+' request(s) waiting for approval</div>':'')+'<button data-act="tab" data-t="leave" style="margin-top:6px">Open Leave & OT</button></div>'}
  return'';
}
const hClk=()=>new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true}).toUpperCase();
function hClkHtml(){
  setTimeout(hClkTick,30);let t='';for(let i=0;i<12;i++){const a=i*30*Math.PI/180,r1=i%3?37:34,r2=41;t+='<line x1="'+(50+r1*Math.sin(a)).toFixed(1)+'" y1="'+(50-r1*Math.cos(a)).toFixed(1)+'" x2="'+(50+r2*Math.sin(a)).toFixed(1)+'" y2="'+(50-r2*Math.cos(a)).toFixed(1)+'" stroke="#fff" stroke-opacity="'+(i%3?'.45':'.9')+'" stroke-width="'+(i%3?1.4:2.4)+'" stroke-linecap="round"/>'}
  return '<div class="hclkw"><svg viewBox="0 0 100 100" width="84" height="84"><circle cx="50" cy="50" r="47" fill="#ffffff1c" stroke="#ffffff55" stroke-width="2"/>'+t+'<line id="hc_h" x1="50" y1="50" x2="50" y2="29" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><line id="hc_m" x1="50" y1="50" x2="50" y2="17" stroke="#fff" stroke-width="3" stroke-linecap="round"/><line id="hc_s" x1="50" y1="56" x2="50" y2="13" stroke="#ffb020" stroke-width="1.6" stroke-linecap="round"/><circle cx="50" cy="50" r="3.6" fill="#ffb020"/></svg><div class="hclkt"><b id="hclk">'+hClk()+'</b><span id="hcph" class="hcph"></span></div></div>';
}
function hClkTick(){
  const e=document.getElementById('hclk');if(!e)return;const d=new Date(),h=d.getHours(),m=d.getMinutes(),sc=d.getSeconds();
  e.textContent=hClk();const set=(id,a)=>{const l=document.getElementById(id);if(l)l.setAttribute('transform','rotate('+a+' 50 50)')};
  set('hc_h',(h%12)*30+m*.5);set('hc_m',m*6+sc*.1);set('hc_s',sc*6);
  const ph=document.getElementById('hcph');if(ph)ph.textContent=h<5?'🌙':h<12?'🌅':h<17?'☀️':h<19?'🌇':'🌙';
}
setInterval(hClkTick,1000);
function vSet(h){const v=$('#view');if(v.dataset.hh===h&&v.firstElementChild&&v.firstElementChild===v._hc)return;v.dataset.hh=h;const k=document.activeElement&&document.activeElement.id==='ask_tx'?document.activeElement.value:'';v.innerHTML=h;v._hc=v.firstElementChild;if(k){const e=$('#ask_tx');if(e)e.value=k}}
function vHome(){
  if(S.off){$('#view').innerHTML='<div class="card" style="color:var(--rd)"><b>⛔ Access disabled</b><div class="mu" style="margin-top:6px">Your access to this app has been switched off by the admin. Please contact Nachiyar Construction.</div></div>';return}
  const hr=new Date().getHours(),gr=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
  const role=S.dlg?'Full approval · '+(myRoleName()||(S.perm&&S.perm._t==='Can edit'?'Editor (Can edit)':'Manager')):{admin:'Admin',user:'Limited user',viewer:'View only'}[S.role],p=dpGet();
  let h='<div class="hero hh"><h2>'+gr+', '+E(S.me.name)+'</h2><p>'+new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</p><span class="pill">'+role+'</span>'+hClkHtml()+'</div>'+meetBanner()+wpHome()+balHome()+balPayHome()+sbvHome()+mydHome()+'<button data-act="gsearch" style="width:100%;text-align:left;background:var(--card);box-shadow:var(--sh);border-radius:14px;min-height:48px;margin-top:10px;color:var(--mu);font-weight:500">🔎 Search tools, designs, calculators, reports, bills…</button>'+qaHtml()+'<div class="row" style="justify-content:flex-end;margin-top:6px">'+(isA()?'<button data-act="rpgo" data-id="day" style="flex:0;white-space:nowrap">📤 Day summary</button>':'')+'<button data-act="dpcust" style="flex:0;white-space:nowrap">⚙ Customize</button></div>';
  if(smpOn()&&!isCl()){try{const tm=document.createElement('div');tm.innerHTML=h;h=(tm.firstElementChild?tm.firstElementChild.outerHTML:'')+meetBanner();h+=smpHome()}catch(e){h+=askBar()+sgBtn()}vSet(h);return}
  h+=askBar();
  dpList().forEach(w=>{if((p.hide||[]).includes(w[0]))return;try{h+=dpWidget(w[0],p.desc!==false)}catch(e){}});
  try{h+=sgBtn()}catch(e){}
  vSet(h);
}
function dpEdit(){
  const p=dpGet(),L=dpList();
  const d=ovx('<b>⚙ Customize my dashboard</b><div class="mu">Tick what you want on your home screen and use ▲ ▼ to set the order. Only you see this layout.</div><div id="dpl" style="margin-top:6px">'+L.map(w=>'<div class="row sp dpr" data-w="'+w[0]+'" style="padding:5px 0;border-top:1px solid var(--ln)"><label style="display:flex;gap:8px;align-items:center;flex:1;margin:0"><input type="checkbox" '+((p.hide||[]).includes(w[0])?'':'checked')+' style="width:auto"> '+E(w[1])+'</label><button data-m="u" style="flex:0">▲</button><button data-m="d" style="flex:0">▼</button></div>').join('')+'</div><label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="dp_d" '+(p.desc!==false?'checked':'')+' style="width:auto"> Show small description under module buttons</label>','Save layout',async d=>{
    const rows=[...d.querySelectorAll('.dpr')];DP.p={order:rows.map(r=>r.dataset.w),hide:rows.filter(r=>!r.querySelector('input').checked).map(r=>r.dataset.w),desc:d.querySelector('#dp_d').checked};dpSave();setTimeout(()=>{if(S.tab==='home')vHome()},50);note('Dashboard saved');return true
  },[{l:'Reset',f:async d=>{DP.p={hide:[],order:[],desc:true};dpSave();setTimeout(()=>{if(S.tab==='home')vHome()},50);note('Dashboard reset');return true}}]);
  d.querySelector('#dpl').onclick=e=>{const b=e.target.closest('button[data-m]');if(!b)return;const r=b.closest('.dpr');if(b.dataset.m==='u'&&r.previousElementSibling)r.parentNode.insertBefore(r,r.previousElementSibling);else if(b.dataset.m==='d'&&r.nextElementSibling)r.parentNode.insertBefore(r.nextElementSibling,r)};
}

function go(t){if(t!=='report'&&S.rv)S.rv.hy=0;cmpStop();if(typeof vr!=='undefined'&&vr.rec)vrClean();if(S.dw&&S.dw.dirty)dwgSave();if(t!=='form'&&!tabKeys().includes(t))t=isCl()?'capr':tabKeys().includes('list')?'list':'home';S.tab=t;nav();render();scrollTo(0,0)}
function pgTitle(){const e=$('#pgt');if(!e)return;const k=S.tab;if(k==='home'||!ALLT[k]){e.innerHTML='';return}e.innerHTML='<div class="pt"><button data-act="gohome" aria-label="Home">‹ Home</button><div class="ti"><i>'+TABIC(k)+'</i><div><b>'+TABLB(k)+'</b><small>'+E(TDESC[k]||'')+'</small></div></div></div>'}
function render(){try{if(!render.rg&&S.db&&S.me&&S.me.id){render.rg=1;setTimeout(rtGen,5000)}const v=$('#view');if(v){const k=S.tab;const ch=render.lt!==k;render.lt=k;v.classList.toggle('anim',ch);if(ch){clearTimeout(render.t);render.t=setTimeout(()=>v.classList.remove('anim'),600)}}render0();if(!$('#view').firstChild&&S.tab!=='home')throw new Error('Empty screen')}catch(e){errScreen(e)}}
function render0(){pgTitle();astVis();({wplan:vWplan,myday:vMyday,creq:vCreq,cmpl:vCmpl,oexp:vOexp,cxe:vCxe,dpa:vDpa,home:vHome,po:()=>S.poForm?vPOForm():vPO(),accounts:vAccounts,contacts:vContacts,sites:vSites,labour:vLabour,tiles:vTiles,elq:vEq,claims:vClaims,subm:vSubm,req:vReq,users:vUsers,calc:vCalc,compass:vCompass,tasks:vTasks,chat:vChat,meet:vMeet,calendar:vCal,reminders:vRem,todo:vTodo,notes:vNotes,gallery:vGal,store:vStore,checklist:vCheck,dwr:vDwr,attend:vAtt,leave:vLeave,wreq:vWreq,inbox:vInbox,cbill:vCbill,sflow:vSflow,estq:vEstq,aiaud:vAiaud,pay:vPay,ai:vAi,cvar:vCvar,vastu:vVastu,cguide:vCguide,qdesign:vQdesign,ctools:vCtools,dcat:vCat,plist:vPl,cplist:vCp,mplan:vMp,bank:vBank,audit:()=>{vAudit();audLoad()},lead:()=>vReg('lead'),warr:()=>vReg('warr'),capr:()=>vReg('capr'),quot:()=>vReg('quot'),tmpl:()=>vReg('tmpl'),msgs:vMsgs,bplan:vBplan,indent:vIndent,latt:()=>{LA.rows=null;vLatt()},snag:()=>vReg('snag'),safe:()=>vReg('safe'),eqp:()=>vReg('eqp'),docx:()=>vReg('docx'),appr:vAppr,draw:vDraw,convert:vCv,dash:vDash,list:vList,form:vForm,ledger:vLedger,report:vReport,masters:vMasters})[S.tab]()}

