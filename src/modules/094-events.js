/* ================= EVENTS ================= */
document.addEventListener('click',e=>{
  const t=e.target;
  const opt=t.closest('.opt');
  if(opt){
    const i=opt.closest('.cb').querySelector('input');
    i.value=opt.dataset.v;
    i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));
    hideO();return;
  }
  if(t.id==='pf'){gotFile=0;phs('Opening photo picker…');const w=()=>{window.removeEventListener('focus',w);setTimeout(()=>{if(!gotFile)phs('No photo received. The file picker may be blocked in this view.',1)},1500)};setTimeout(()=>window.addEventListener('focus',w),300)}
  const b=t.closest('[data-act]');
  if(!b){if(!t.closest('.cb'))hideO();return}
  const a=b.dataset.act;
  if(a==='dd'){const c=b.closest('.cb'),was=c.querySelector('.opts').style.display==='block';hideO();if(!was)showO(c.querySelector('input'),true);return}
  hideO();
  if(a==='audscan')audScan();else if(a==='auddeep')audDeep(AUX.cache||[]);else if(a==='audx'){AUX.deep='';vAiaud()}else if(a==='audgo')go(b.dataset.g);else if(a==='auddis'){audDis().push(b.dataset.k);audSv();AUX.cache=null;vAiaud()}else if(a==='audreset'){AUX.dis=[];audSv();AUX.cache=null;vAiaud()}else if(a==='pnch')pnchBox();else if(a==='rembox')remBox();else if(a==='msgbox')msgBox();else if(a==='bell')ncOpen();else if(a==='ncdis')ncDis(b.dataset.k);else if(a==='ncclr')ncClr();else if(a==='menu')openMenu();else if(a==='menux')closeMenu();else if(a==='tab'){closeMenu();if(b.dataset.t==='form'){S.cur=null;S.photos=[];S.tok++;S.reqId=null;S.poLink=null}if(b.dataset.t==='po')S.poForm=false;if(b.dataset.t==='claims'){if(S.clForm&&S.clPh.length)clDropPh(S.clPh.map(p=>p.id));S.clPh=[];S.clForm=false}if(b.dataset.t==='labour'){S.lab.form=null;S.ctv.form=null}if(b.dataset.t==='sites'){S.sh.site=null;S.sh.edit=null;S.sh.sped=null}if(b.dataset.t==='contacts'){S.cc.sel=null;S.cc.form=null}go(b.dataset.t)}
  else if(a==='ctype'){S.calc.type=b.dataset.t;vCalc()}
  else if(a==='cunit'){S.calc.unit=b.dataset.u;vCalc()}
  else if(a==='cadd'){const r=calcCur();if(!r)return note('Enter measurements first',1);const it=r.rows.filter(x=>x.est!==false).map(x=>({n:x.n,u:x.u,q:x.q}));if(!it.length)return note('Nothing to add',1);S.est.push({label:r.label,items:it});estSave();drawEst();note('Added to estimate')}
  else if(a==='smode'){S.calc.v.steel.mode=b.dataset.m;vCalc()}
  else if(a==='sradd'){S.calc.v.steel.rows.push({d:'12',n:'',len:'12',lu:'m'});vCalc()}
  else if(a==='srdel'){S.calc.v.steel.rows.splice(+b.dataset.i,1);vCalc()}
  else if(a==='cestdel'){S.est.splice(+b.dataset.i,1);estSave();drawEst()}
  else if(a==='cestclr'){cf('Clear the whole estimate?').then(y=>{if(y){S.est=[];estSave();drawEst()}})}
  else if(a==='cestvou')estToVoucher();
  else if(a==='chm'){S.dv.cm=+b.dataset.n;vDash()}
  else if(a==='mgo'){const e=document.getElementById('mg'+b.dataset.i);if(e)e.scrollIntoView({behavior:'smooth',block:'start'})}
  else if(a==='dsub'){S.dv.sub=b.dataset.k;vDash();scrollTo(0,0)}
  else if(a==='dashgo')dashGo(b);
  else if(a==='dper'){S.dash.period=b.dataset.p;vDash()}
  else if(a==='dreset'){S.dash={site:'',vendor:'',status:'',period:'all',from:'',to:''};vDash()}
  else if(a==='addI'){$('#items').insertAdjacentHTML('beforeend',itemRow());upd()}else if(a==='bscan')bsOpen();
  else if(a==='addP')addPay();
  else if(a==='lbsub'){S.lab.sub=b.dataset.s;vLabour()}
  else if(a==='acsub'){S.ac.sub=b.dataset.s;vAccounts()}
  else if(a==='acpick'){e.preventDefault();S.ac.cp=b.dataset.p;vAccounts();scrollTo(0,0)}
  else if(a==='acparty'){e.preventDefault();S.ac.sub='party';S.ac.pp=b.dataset.p;vAccounts();scrollTo(0,0)}
  else if(a==='accsv')acExport('csv');
  else if(a==='acpdf')acExport('pdf');
  else if(a==='acpcsv')acExport('csv',S.ac.pp);
  else if(a==='acppdf')acExport('pdf',S.ac.pp);
  else if(a==='cgrp'){S.cc.grp=b.dataset.g;vContacts()}
  else if(a==='cnew'){if(!pm('ct_c'))return;S.cc.form={group:S.cc.grp,role:CROLE[S.cc.grp][0]};vContacts()}
  else if(a==='copen'){S.cc.sel=b.closest('[data-cid]').dataset.cid;S.cc.msg='';vContacts();scrollTo(0,0)}
  else if(a==='cback'){S.cc.sel=null;S.cc.msg='';vContacts()}
  else if(a==='cedit'){if(!pm('ct_e'))return;const c=cnAll().find(x=>x.id===S.cc.sel);if(c){S.cc.form=clone(c);vContacts()}}
  else if(a==='cfcancel'){S.cc.form=null;vContacts()}
  else if(a==='csave')cSave();
  else if(a==='cdel'){if(!pm('ct_d'))return;const c=cnAll().find(x=>x.id===S.cc.sel);if(c&&c.auto&&!(S.cn||[]).some(x=>x.id===c.id))return note('This contact comes from Masters / Users – remove it there',1);if(c)cf(c.auto?'Reset the extra details saved for "'+c.name+'"? (the contact itself stays, as it is in Masters)':'Delete contact "'+c.name+'"?').then(y=>{if(y)S.db.collection('contacts').doc(c.id).delete().then(()=>{S.cc.sel=null;note('Deleted')}).catch(e=>note('Failed: '+(e.code||e.message),1))})}
  else if(a==='cpaste'){if(pm('ct_c'))cPaste()}
  else if(a==='ccsv')cCsv();
  else if(a==='ccopy'){const v=b.dataset.v;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>note('Copied '+v)).catch(()=>{const t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}t.remove();note(ok?'Copied '+v:'Copy blocked – select and copy: '+v,!ok)})}
  else if(a==='cgosite'){const c=cnAll().find(x=>x.id===S.cc.sel);if(c){S.sh.site=c.site;S.sh.sub='ov';S.tab='sites';nav();vSites();scrollTo(0,0)}}
  else if(a==='shopen'){S.sh.all=false;S.sh.site=b.closest('[data-sn]').dataset.sn;S.sh.sub='ov';S.sh.edit=null;S.sh.sped=null;vSites();scrollTo(0,0)}
  else if(a==='shback'){S.sh.site=null;S.sh.edit=null;vSites()}
  else if(a==='shsub'){S.sh.sub=b.dataset.s;S.sh.edit=b.dataset.s==='es'&&isA()?'es':null;S.sh.sped=null;vSites();scrollTo(0,0)}
  else if(a==='shedit'){S.sh.edit=true;vSites()}
  else if(a==='shcancel'){S.sh.edit=null;vSites()}
  else if(a==='shsave')shSaveProfile();
  else if(a==='shlcedit'){S.sh.edit='lc';vSites()}
  else if(a==='shlcsave')shSaveLoc();
  else if(a==='shcat'){S.sh.cat=b.dataset.c;vSites()}
  else if(a==='dcopen'){const d=S.sdocs.find(x=>x.id===b.closest('[data-doc]').dataset.doc);if(d)dcOpen(d)}
  else if(a==='dcdl'){const d=S.sdocs.find(x=>x.id===b.closest('[data-doc]').dataset.doc);if(d)dcDownload(d)}
  else if(a==='dcdel'){const d=S.sdocs.find(x=>x.id===b.closest('[data-doc]').dataset.doc);if(d)dcDelete(d)}
  else if(['pgstart','pgdone','pgedit','pgview','pgdel','pgup','pgdn'].includes(a))pgAct(a,b.closest('[data-sg]').dataset.sg);
  else if(a==='pgsave')pgSave();
  else if(a==='pgmedit'){S.sh.edit='pgm';vSites();scrollTo(0,0)}
  else if(a==='pgmsave')pgMeta();
  else if(a==='pgadd')pgAdd(false);
  else if(a==='pgstd')pgAdd(true);
  else if(a==='pgplan')pgPlan();
  else if(a==='pgpdf')pgPdf(S.sh.pgph!==false);
  else if(a==='pgcsv')pgCsv();
  else if(a==='pgphdel')pgPhDel(b);
  else if(a==='pgall'){S.sh.all=true;vSites();scrollTo(0,0)}
  else if(a==='pgallx'){S.sh.all=false;vSites()}
  else if(a==='pgallcsv')pgAllCsv();
  else if(a==='pgopen'){S.sh.site=b.closest('[data-sn]').dataset.sn;S.sh.sub='pg';S.sh.all=false;S.sh.edit=null;vSites();scrollTo(0,0)}
  else if(a==='essave')esSave();
  else if(a==='esadd')esAdd(b.dataset.el);
  else if(a==='esdel')esDel(b.dataset.el,b.dataset.i);
  else if(a==='esfill')esFill();
  else if(a==='essuggest')esSuggest();
  else if(a==='escsv')esCsv();
  else if(a==='espdf')esPdf();
  else if(a==='uadd')uAdd();
  else if(a==='pusave')puSave(b.dataset.ids);
  else if(a==='pucancel')puCancel(b.dataset.ids);
  else if(a==='uinv')uInvite(b.dataset.em,b.dataset.nm);
  else if(a==='ulc'){const lk=uLinkOf(b.dataset.h);(navigator.clipboard?navigator.clipboard.writeText(lk):Promise.reject()).then(()=>note('Link copied')).catch(()=>note(lk,1))}
  else if(a==='ulk')uLk(b.dataset.ids);
  else if(a==='unm')uNm(b.dataset.id);
  else if(a==='mtnew')mtForm('');
  else if(['mtj','mtlive','mtend','mtedit','mtdel','mtwa'].includes(a))mtAct(a,b);
  else if(a==='uoff')uOff(b.dataset.ids);
  else if(a==='udel')uDel(b.dataset.ids);
  else if(/^tk/.test(a))tkAct(a,b);
  else if(a==='gohome')go('home');
  else if(/^dwr/.test(a))dwrAct(a,b);
  else if(a==='hubgo')hubGo(b.dataset.m,b.dataset.s);
  else if(a==='hubopen')hubOpen(b.dataset.s);
  else if(a==='hubck')ckJump(b.dataset.s,b.dataset.d,b.dataset.id);
  else if(a==='vstore'){const c=b.closest('[data-no]');if(c)vStoreIn(c.dataset.no)}
  else if(/^ast/.test(a)||a==='vlang')astAct(a,b);
  else if(/^ck/.test(a))ckAct(a,b);
  else if(/^chq/.test(a))chqAct(a,b);
  else if(/^pc(adv|ret|set|del|spend|ver|edit)/.test(a))pcAct(a,b);
  else if(/^rb/.test(a))rbAct(a,b);
  else if(/^att/.test(a))attAct(a,b);
  else if(/^lv/.test(a))lvAct(a,b);
  else if(/^wq/.test(a))wqAct(a,b);
  else if(a==='sbv')sbvOpen();
  else if(a==='cbstm')cbsOpen();
  else if(a==='bpr')balPayOpen('r');
  else if(a==='bpm')balPayOpen('m');
  else if(a==='balc')balOpen('c');
  else if(a==='balv')balOpen('v');
  else if(/^wp[a-z]$/.test(a))wpAct(a,b);
  else if(/^myd/.test(a))mydAct(a,b);
  else if(/^cpl/.test(a))cplAct(a,b);
  else if(/^crq/.test(a))crqAct(a,b);
  else if(/^cbl(?!inv$|wa$|rcp$)/.test(a))cblAct(a,b);else if(/^sfl/.test(a))sflAct(a,b);else if(a==='newmenu')newMenu();else if(/^rg(add|edit|del|st|wa|cl|qp|qw|qs|tu|dn|em|rp)$/.test(a))rgAct(a,b);else if(a==='vcred')vcredEdit();else if(/^py(edit|paid|slip)$/.test(a))pyAct(a,b);else if(/^xmk/.test(a))xmkAct(a,b);else if(/^bpl/.test(a))bplAct(a,b);else if(/^ctl/.test(a))ctlAct(a,b);else if(/^cgd/.test(a))cgdAct(a,b);else if(/^qdz/.test(a))qdzAct(a,b);else if(/^vsh/.test(a))vshAct(a,b);else if(/^cvx/.test(a))cvxAct(a,b);else if(/^sai/.test(a)){if(a==='saisub'){AIV.sub=b.dataset.s;vAi()}else if(a==='saiask')saiAsk();else if(a==='saiboq')saiBoq(b.dataset.m);else if(a==='saiaud')saiAud();else if(a==='saient')saiEnt();else if(a==='saiform')saiForm();else if(a==='saisum')saiSum();else if(a==='saiind')saiInd();else if(a==='saicopy')saiCopy(b.dataset.w)}else if(a==='bksub'){BK.sub=b.dataset.s;vBank()}else if(a==='bkpay')bkPay(b.dataset.v);else if(a==='bkdet')vpEdit(b.dataset.v);else if(a==='bkapply')bkApply();else if(a==='bkclr'){BK.rows=null;BK.fn='';BK.note='';vBank()}else if(a==='audref')audLoad();else if(a==='pyauto')pyAuto();else if(a==='cprof')cpEdit();else if(a==='ctset')ctSetEdit();else if(a==='cblwa'){const x=(S.cb||[]).find(q=>q.id===b.dataset.id);if(x)cblShare(x)}else if(a==='cblrcp'){const x=(S.cb||[]).find(q=>q.id===b.dataset.id);if(x)cblReceipts(x)}else if(a==='cblinv'){const x=(S.cb||[]).find(q=>q.id===b.dataset.id);if(x)cblInvoice(x)}else if(/^ind(add|app|rej|po|del|q)$/.test(a))indAct(a,b);else if(/^la(mark|del|add|gps|save)$/.test(a))laAct(a,b);
  else if(/^ib(sub|view|app|rej)/.test(a))ibAct(a,b);
  else if(/^ap(sub|add|edit|del|test|role|mem|type)/.test(a))apAct(a,b);else if(a==='dpcust')dpEdit();
  else if(/^vob/.test(a))vobAct(a,b);
  else if(/^sto/.test(a))stoAct(a,b);
  else if(a==='dict')dictToggle(b.dataset.t);
  else if(/^dpa/.test(a))dpaAct(a,b);else if(/^cxe/.test(a))cxeAct(a,b);
  else if(/^dwg/.test(a))dwgAct(a,b);
  else if(/^pf/.test(a))pfAct(a,b);
  else if(/^pl/.test(a))plAct(a,b);
  else if(/^gl/.test(a))glAct(a,b);
  else if(a==='cvk'){S.cv.k=b.dataset.k;S.cv.u=CVU[S.cv.k].u[0][0];vCv()}
  else if(/^cht/.test(a))chtAct(a,b);
  else if(a==='cmpstart')cmpStart();
  else if(a==='cmpstop'){cmpStop();$('#cmpst').textContent='Stopped.'}
  else if(a==='pkapply')pkApply();
  else if(a==='spguide'){S.sh.sped=[];S.sh.guide=true;vSites();gCount();scrollTo(0,0)}
  else if(a==='gopen'){const ds=$$('#gform .gsec'),o=ds.some(d=>!d.open);ds.forEach(d=>{d.open=o})}
  else if(a==='gsave')gSave();
  else if(a==='gcancel'){S.sh.sped=null;S.sh.guide=null;vSites();scrollTo(0,0)}
  else if(a==='spra'||a==='sprr'||a==='sprx')spReqAct(a,b.closest('[data-sq]').dataset.sq);
  else if(a==='spedit'){S.sh.sped=clone((S.sspec[skey(S.sh.site)]||{rows:[]}).rows);vSites()}
  else if(a==='spcancel'){S.sh.sped=null;S.sh.guide=null;vSites()}
  else if(a==='spsave')spSave();
  else if(a==='spadd'){$('#sprows').insertAdjacentHTML('beforeend',spRow());const l=$('#sprows').lastElementChild;if(l)l.scrollIntoView()}
  else if(a==='sprm')b.closest('.spr').remove();
  else if(a==='sptpl'){const cur=spCollect().filter(r=>r.i||r.s||r.b||r.d),have=new Set(cur.map(r=>low(r.i)));const add=[];SPTPL.forEach(([c,l])=>l.forEach(i=>{if(!have.has(low(i)))add.push({c,i})}));S.sh.sped=cur.concat(add);vSites()}
  else if(a==='sppaste')spPasteDlg();
  else if(a==='spcopy')spCopy();
  else if(a==='spcsv')spCsv();
  else if(a==='ctnew'){S.ctv.form={basis:'sqft',pm:'stage',stages:STAGES.map(x=>({n:x[0],pct:x[1]})),trade:TRADES[0]};vLabour()}
  else if(a==='ctopen'){S.ctv.sel=b.dataset.no;vLabour();scrollTo(0,0)}
  else if(a==='ctback'){S.ctv.sel=null;vLabour()}
  else if(a==='ctedit'){const c=S.ct.find(x=>x.no===S.ctv.sel);if(c){S.ctv.form=clone(c);vLabour()}}
  else if(a==='ctfcancel'){S.ctv.form=null;vLabour()}
  else if(a==='ctsave')ctSave();
  else if(a==='ctaddline'){$('#ct_lines').insertBefore(Object.assign(document.createElement('div'),{innerHTML:ctRowLine()}).firstChild,b);ctUpd()}
  else if(a==='ctaddstage'){$('#ct_stages').insertAdjacentHTML('beforeend',ctRowStage());ctUpd()}
  else if(a==='ctrm'){b.closest('.ctr').remove();ctUpd()}
  else if(a==='ctpreset')ctPreset(b.dataset.k);
  else if(a==='ctpay'){const si=b.closest('[data-si]');ctAct('ctpay',{k:b.dataset.k,si:b.dataset.si!==undefined?b.dataset.si:si?si.dataset.si:-1})}
  else if(a==='ctver'||a==='ctunver')ctAct(a,{si:b.closest('[data-si]').dataset.si});
  else if(a==='ctpdel')ctAct(a,{id:b.dataset.id});
  else if(a==='ctadjdel'){e.preventDefault();ctAct(a,{i:b.dataset.i})}
  else if(a==='ctadj'||a==='ctclose'||a==='ctdel'||a==='ctsettle')ctAct(a,{});
  else if(a==='ctbill'){const c=S.ct.find(x=>x.no===S.ctv.sel);if(c)ctBill(c)}
  else if(a==='ctcsv')ctCsv();
  else if(a==='ctreq')ctUserReq(b.dataset.no,+b.dataset.si);
  else if(a==='ctpreq')ctPayReq(b.dataset.no,+b.dataset.si);
  else if(a==='ctrv'||a==='ctrr')ctReqAct(a,b.closest('[data-rid]').dataset.rid);
  else if(a==='ctrx')ctReqAct(a,b.dataset.rid);
  else if(a==='lbnew')lbOpen(null);
  else if(a==='lbadv')lbAdvForm();
  else if(a==='lbfall'){e.preventDefault();window.__lbAll=!window.__lbAll;lbConRefresh();lbHint()}
  else if(a==='clink')conLinkForm();
  else if(a==='lbadvdel')lbAdvDel(b.dataset.k,b.dataset.i);
  else if(a==='lbedit'){const d=S.ls.find(x=>x.key===b.closest('[data-lk]').dataset.lk);if(d)lbOpen(d)}
  else if(a==='lbdel')lbAct(a,b.closest('[data-lk]').dataset.lk);
  else if(a==='lbsave')lbSave();
  else if(a==='lbback'){S.lab.form=null;vLabour()}
  else if(a==='lbaddrow'){$('#lrows').insertAdjacentHTML('beforeend',lbRow());lbUpd()}
  else if(a==='lbaddo'){$('#lo_'+b.dataset.k).insertAdjacentHTML('beforeend',lbOth(null,b.dataset.k))}
  else if(a==='lbrm'){b.closest('.lrow').remove();lbUpd()}
  else if(a==='lbapp'||a==='lbrej')lbAct(a,b.closest('[data-lid]').dataset.lid);
  else if(a==='lbcan')lbAct(a,b.dataset.lid);
  else if(a==='lbappall')lbAct(a);
  else if(a==='lbwk'){S.lab.week=addDays(S.lab.week,+b.dataset.d);vLabour()}
  else if(a==='lbpay')lbPay(b.dataset.site,+b.dataset.due);
  else if(a==='lbcpay')lbCPay(b.dataset.con,+b.dataset.due);
  else if(a==='lbwc'){e.preventDefault();S.lab.wcon=b.dataset.con||'';vLabour()}
  else if(a==='lbwstm')lbCtPdf(b.dataset.con);
  else if(a==='lbatt')lbAttPdf(b.dataset.con,b.dataset.site||'',b.dataset.lang||'ta');
  else if(a==='cobadd')cobForm('');
  else if(a==='cobedit')cobForm(b.dataset.id);
  else if(a==='cobdel')cobDel(b.dataset.id);
  else if(a==='lbcsv3')lbCsv('wcon');
  else if(a==='lbpdel'){cf('Delete this payment?').then(y=>{if(y)S.db.collection('lpay').doc(b.dataset.id).delete().then(()=>note('Deleted')).catch(e=>note('Failed: '+(e.code||e.message),1))})}
  else if(a==='lbcsv')lbCsv('week');
  else if(a==='lbcsv2')lbCsv('sum');
  else if(a==='lbradd'){S.lab.rt.push({n:'New type',r:0});vLabour()}
  else if(a==='lbrdel'){S.lab.rt.splice(+b.dataset.i,1);vLabour()}
  else if(a==='lbrsave'){const rt=S.lab.rt.map(t=>({n:String(t.n).trim(),r:num(t.r)})).filter(t=>t.n);if(!rt.length)return note('Keep at least one type',1);const sr={};Object.keys(S.lab.sr||{}).forEach(k=>{const l=(S.lab.sr[k]||[]).filter(x=>num(x.r)>0).map(x=>({n:x.n,r:num(x.r)}));if(l.length)sr[k]=l});S.db.doc('access/labrates').set({types:rt,sr}).then(()=>{S.lab.rt=null;S.lab.sr=null;note('Rates saved')}).catch(e=>note('Not allowed: '+(e.code||e.message),1))}
  else if(a==='clnew'){S.clForm=b.dataset.k;S.clPh=[];S.clRq=null;S.clNo=null;vClaims()}
  else if(a==='clphv')clPhView(b.dataset.ph);
  else if(a==='cldraft')clDraft();
  else if(a==='clresume')clResume(b.dataset.cid);
  else if(a==='sbopen')sbOpen(b.closest('[data-sk]').dataset.sk);
  else if(a==='clretry'){const fs=(S.clFail||[]).slice();S.clFail=[];clUpl(fs)}
  else if(a==='clphrm'){const p=S.clPh.splice(+b.dataset.i,1)[0];if(p)clDropPh([p.id]);clDrawPh()}
  else if(a==='clsave')clSave();
  else if(a==='clback'){clDropPh(S.clPh.map(p=>p.id));S.clPh=[];S.clFail=[];S.clForm=false;vClaims()}
  else if(a==='clcsv')clCsv();
  else if(a==='cla'||a==='clr'||a==='clx'&&b.closest('[data-cid]'))clAct(a,b.closest('[data-cid]').dataset.cid);
  else if(a==='clx')clAct(a,b.dataset.cid);
  else if(a==='clpayall')clAct(a);
  else if(a==='clpay'||a==='cldel')clAct(a,b.closest('[data-clno]').dataset.clno);
  else if(a==='pnew')poOpen();
  else if(a==='poaddI'){$('#poitems').insertAdjacentHTML('beforeend',itemRow());poUpd()}
  else if(a==='posave')poSave();
  else if(a==='pocancel'){S.poForm=false;vPO()}
  else if(a==='pview'||a==='precv'||a==='pcan'||a==='pvou')poAct(a,b.closest('[data-po]').dataset.po);
  else if(a==='pqx'){S.db.collection('poreq').doc(b.dataset.pid).delete().then(()=>note('Removed')).catch(e=>note('Failed: '+(e.code||e.message),1))}
  else if(a==='pqv'||a==='pqa'||a==='pqr'){const r=S.preqs.find(x=>x.id===b.closest('[data-pid]').dataset.pid);if(r)preqAct(a,r)}
  else if(a==='rm'){b.closest('.it').remove();upd();poUpd()}
  else if(a==='paysend'){paySend(b.closest('.it'))}
  else if(a==='payview'){const id=b.dataset.pf;payGetImg(id).then(img=>{if(!img)return note('Screenshot not available',1);showHtml('<b>Payment proof</b><img src="'+img+'" alt="payment proof" style="max-width:100%;border-radius:8px;margin-top:8px">')})}
  else if(a==='paypfx'){const r=b.closest('.it'),id=r.dataset.pf;r.dataset.pf='';r.dataset.pu='';r.dataset.pn='';r.dataset.sent='';payThumb(r);if(id)S.db.collection('photos').doc(id).delete().catch(()=>{});note('Screenshot removed – Save the voucher')}
  else if(a==='rmPh'){S.photos.splice(+b.dataset.i,1);drawPh()}
  else if(a==='save')save();
  else if(a==='pdf')pdfV(collect());
  else if(a==='wa')waV(collect());
  else if(a==='rqx'){S.db.collection('requests').doc(b.dataset.rid).delete().then(()=>note('Removed')).catch(e=>note('Failed: '+(e.code||e.message),1))}
  else if(a==='rqv'||a==='rqa'||a==='rqr'||a==='rqe'){const r=S.reqs.find(x=>x.id===b.closest('[data-rid]').dataset.rid);if(r)reqAct(a,r)}
  else if(a==='view'||a==='edit'||a==='pay'||a==='dup'||a==='del')listAct(a,b.closest('[data-no]').dataset.no);
  else if(a==='csv'||a==='cp'||a==='rpdf')repAct(a);
  else if(a==='rpopen'&&b.dataset.id==='backup'){rpBackup()}
  else if(a==='rpgo'){if(!S.rv.id)S.rv.hy=scrollY;S.rv.id=b.dataset.id;S.rv.f={site:'',from:'',to:'',q:''};go('report')}
  else if(a==='rpbud')sbEdit();
  else if(a==='gsearch')gsOpen();
  else if(a==='vpm')vpmForm(b.dataset.v||'');
  else if(a==='rpopen'){if(!S.rv.id)S.rv.hy=scrollY;S.rv.id=b.dataset.id;S.rv.f={site:'',from:'',to:'',q:''};vReport();scrollTo(0,0)}
  else if(a==='rpback'){S.rv.id='';vReport();const y=S.rv.hy||0;scrollTo(0,y);requestAnimationFrame(()=>scrollTo(0,y))}
  else if(a==='madd')mAdd(b.dataset.k);
  else if(a==='slink')siteLocForm();
  else if(a==='mdel')mDel(b.dataset.k,+b.dataset.i);
  else if(a==='medit')mEdit(b.dataset.k,+b.dataset.i);
  else if(a==='lyopen')lyOpen();
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='ua_lv'){const d=$('#ua_ld');if(d)d.textContent=LVD[t.value]||'';return}
  if(t.id==='chq'){S.cr.q=t.value;const l=$('#chlist');if(l)l.innerHTML=chListHtml();return}
  if(t.id==='ch_tx'){S.cr.draft=t.value;return}
  if(t.id==='st_q'){S.st.q=t.value;const l=$('#stlist');if(l)l.innerHTML=stList();return}
  if(t.id==='pl_nq'){S.pl.nq=t.value;const l=$('#nlist');if(l)l.innerHTML=notesHtml();return}
  if(t.id==='cv_v'){S.cv.v=t.value;const r=$('#cvres');if(r)r.innerHTML=cvRes();return}
  if(t.dataset&&t.dataset.es!==undefined){esSet(t);return}
  if(t.closest&&t.closest('#gform'))setTimeout(gCount,0);
  if(t.id==='q'){S.q=t.value;drawList();return}
  if(t.id==='cq'){S.cc.q=t.value;const p=t.selectionStart;vContacts();const n=$('#cq');if(n){n.focus();n.setSelectionRange(p,p)}return}
  if(t.id==='cmsg'){S.cc.msg=t.value;const c=cnAll().find(x=>x.id===S.cc.sel);if(c){const k=cLinks(c,t.value);$$('a[data-cl]').forEach(a=>{if(k[a.dataset.cl])a.href=k[a.dataset.cl]})}return}
  if(t.id==='shq'){S.sh.q=t.value;const p=t.selectionStart;vSites();const n=$('#shq');if(n){n.focus();n.setSelectionRange(p,p)}return}
  if(t.id==='spq'){S.sh.q2=t.value;const p=t.selectionStart;vSites();const n=$('#spq');if(n){n.focus();n.setSelectionRange(p,p)}return}
  if(t.dataset&&t.dataset.cf){cfSet(t);return}
  if(t.dataset&&t.dataset.sr){srSet(t);return}
  if(t.dataset&&t.dataset.cg){S.calc[t.dataset.cg]=t.value;drawCalc();return}
  if(t.dataset&&t.dataset.vsf){vendSelFilter(t);return}
  if(t.dataset&&t.dataset.chq){const q=t.value.trim().toLowerCase();t.closest('.card').querySelectorAll('.chip').forEach(c=>{c.style.display=!q||c.textContent.toLowerCase().includes(q)?'':'none'});return}
  if(t.dataset&&t.dataset.lgq){S.lgq=t.value;lgFilter();return}
  if(t.dataset&&t.dataset.l)showO(t,false);
  if(t.dataset&&t.dataset.l==='vendor')vChip(t);
  if(t.closest&&t.closest('#fm'))upd();
  if(t.closest&&t.closest('#pfm'))poUpd();
  if(t.closest&&t.closest('#clfm'))clUpd();
  if(t.closest&&t.closest('#lbfm'))lbUpd();
  if(t.closest&&t.closest('#ctfm'))ctUpd();
  if(t.dataset&&t.dataset.rn!==undefined)S.lab.rt[+t.dataset.rn].n=t.value;
  if(t.dataset&&t.dataset.rr!==undefined)S.lab.rt[+t.dataset.rr].r=t.value;
  if(t.dataset&&t.dataset.rsr!==undefined){const n=S.lab.rt[+t.dataset.rsr].n,k=lbRK(S.lab.rsite||'',S.lab.rcon||'');if(!S.lab.sr)S.lab.sr={};const l=S.lab.sr[k]=S.lab.sr[k]||[];let o=l.find(x=>x.n===n);if(!o){o={n,r:0};l.push(o)}o.r=t.value}
});
document.addEventListener('keydown',e=>{if(S.tab==='draw'&&DW.cur&&!DW.ro&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||''))&&!document.querySelector('.ov')){if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();dwgAct('dwgrm')}else if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();dwgAct('dwgundo')}}
  if(e.key==='Enter'&&e.target.id==='td_new'){e.preventDefault();tdAdd();return}
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){if(e.target.id==='ch_tx')chtAct('chtsend');else if(e.target.id==='ai_tx')aiSend()}});
document.addEventListener('focusin',e=>{const t=e.target;if(t.dataset&&t.dataset.l)showO(t,true)});
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.ck!==undefined)S.ck.open[d.dataset.ck]=d.open},true);
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.cmpf){S.cmpf=t.value;vCompass();return}
  if(t.dataset&&t.dataset.dws!==undefined){if(t.dataset.dws==='snap'){DW.snap=parseFloat(t.value)||0;const i=$('#dwginfo');if(i)i.textContent='Units: feet-inches · '+(DW.snap?'snap '+(DW.snap<1?Math.round(DW.snap*12)+' in':DW.snap+' ft'):'snap off')}else{DW.site=t.value;vDraw()}return}
  if(t.id==='dwg_ti'){DW.cur.title=t.value.trim();dwgDirty();return}
  if(t.id==='dw_file'){const f=[...t.files];t.value='';dwUp(f);return}
  if(t.dataset&&t.dataset.dwsel){S.dw[t.dataset.dwsel]=t.value;S.dw.edit=false;if(!S.dw.date)S.dw.date=today();vDwr();return}
  if(t.dataset&&t.dataset.dwr==='work'){dwSync();vDwr();return}
  if(t.id==='dwg_cad'){const f=t.files[0];t.value='';if(f)dwgImport(f);return}
  if(t.dataset&&t.dataset.pfup){const f=[...t.files];t.value='';pfUpl(t.dataset.pfup,f);return}
  if(t.dataset&&t.dataset.glf){S.gl[t.dataset.glf]=t.value;vGal();return}
  if(t.dataset&&t.dataset.ckf){const k=t.dataset.ckf;if(k==='iss')S.ck.iss=t.checked;else if(k==='date'){if(!t.value)return;S.ck.date=t.value}else S.ck[k]=t.value;vCheck();return}
  if(t.dataset&&t.dataset.ckv){ckSet([t.dataset.ckv],{v:t.value.trim()});return}
  if(t.dataset&&t.dataset.stf){const k=t.dataset.stf;S.st[k]=k==='low'?t.checked:t.value;if(k==='low'){const l=$('#stlist');if(l)l.innerHTML=stList()}else vStore();return}
  if(t.dataset&&t.dataset.tdc!==undefined){const x=S.pd.find(z=>z.id===t.dataset.tdc);if(x)pSet(Object.assign({},x,{done:t.checked}));return}
  if(t.id==='cv_u'){S.cv.u=t.value;const r=$('#cvres');if(r)r.innerHTML=cvRes();return}
  if(t.id==='gl_cam'||t.id==='gl_pf'){const f=[...t.files];t.value='';glUpl(f);return}
  if(t.dataset&&t.dataset.sbf){SB[t.dataset.sbf]=t.value;vSubm();return}
  if(t.dataset&&t.dataset.ur){uRole(t.dataset.ur,t.value);return}
  if(t.dataset&&t.dataset.tkf){S.tkv.whoInit=1;S.tkv.f[t.dataset.tkf]=t.value;vTasks();return}
  if(t.dataset&&t.dataset.myd){if(t.dataset.myd==='who'){MYD.who=t.value;vMyday()}else mydCfg(t.dataset.id,t.value);return}
  if(t.dataset&&t.dataset.tkc!==undefined){const tk=S.tk.find(x=>x.id===S.tkv.sel);if(tk){(async()=>{const ok=await tkEv(tk,'chk',{i:+t.dataset.tkc,on:t.checked});try{if(ok&&t.checked&&tkMine(tk)&&!tkSt(tk).dn[S.me.id]){const bx=[...document.querySelectorAll('[data-tkc]')];if(bx.length&&bx.every(x=>x.checked)&&(await cf('✅ All checklist items are ticked.\n\nMark this task as DONE now so the senior can see it?'))){tkAct('tkdone',t)}}}catch(e){}})()}return}
  if(t.id==='tf_tpl'){if(t.value!==''){tkSync();const x=TTPL[+t.value],f=S.tkv.form;f.cat=x[0];f.t=x[1];f.d=x[2];f.chk=x[3].split('|');vTasks()}return}
  if(t.id==='ch_pf'){const fs=[...t.files];try{t.value=''}catch(_){}chFiles(fs,'photo').then(()=>vChat());return}
  if(t.id==='ch_af'){const f=t.files[0];try{t.value=''}catch(_){}vrFile(f).then(()=>vChat());return}
  if(t.id==='ch_ff'){const fs=[...t.files];try{t.value=''}catch(_){}chFiles(fs,'file').then(()=>vChat());return}
  if(t.id==='tk_pf'){const fs=[...t.files];try{t.value=''}catch(_){}tkUpl(fs);return}
  if(t.dataset&&t.dataset.es!==undefined){if(t.tagName==='SELECT')esSet(t);return}
  if(t.dataset&&t.dataset.pgf){const fs=[...t.files],sid=t.dataset.pgf;try{t.value=''}catch(_){}pgUpl(sid,fs);return}
  if(t.id==='pgwph'){S.sh.pgph=t.checked;return}
  if(t.id==='dcf'){const fs=[...t.files];try{t.value=''}catch(_){}dcUpload(fs);return}
  if(t.id==='clpf'){const fs=[...t.files];try{t.value=''}catch(_){}clUpl(fs);return}
  if(t.classList&&t.classList.contains('ppf')){payProof(t);return}
  if(t.id==='pf'){gotFile=1;const fs=[...t.files];try{t.value=''}catch(_){}upl(fs);return}
  if(t.dataset&&t.dataset.acf!==undefined){S.ac[t.dataset.acf]=t.value;vAccounts();return}
  if(t.dataset&&t.dataset.cf2!==undefined){S.cc[t.dataset.cf2]=t.value;vContacts();return}
  if(t.dataset&&t.dataset.cgsel!==undefined){const o=cCollect();o.id=S.cc.form.id;S.cc.form=o;o.role=CROLE[o.group][0];vContacts();return}
  if(t.dataset&&t.dataset.ctf!==undefined){S.ctv.f[t.dataset.ctf]=t.value;vLabour();return}
  if(t.id==='ct_basis'){const l=t.value==='lump';$('#ct_lines').style.display=l?'none':'';$('#ct_lump').style.display=l?'':'none';$$('#ct_lines .lq').forEach(e=>e.textContent=CTBU[t.value]||'Sq.ft');$$('#ct_lines .lr').forEach(e=>e.textContent=CTBR[t.value]||'Rate');ctUpd();return}
  if(t.id==='ct_pm'){$('#ct_stw').style.display=t.value==='stage'?'':'none';$('#ct_limw').style.display=t.value==='ask'?'':'none';return}
  if(t.id==='lb_dsg'){window.__lbD=t.value;lbConRefresh();lbHint();return}
  if(t.id==='lb_con'){window.__lbc=t.value;lbHint();return}
  if(t.dataset&&t.dataset.lbf!==undefined){S.lab[t.dataset.lbf]=t.value;vLabour();return}
  if(t.dataset&&t.dataset.lrsite!==undefined){S.lab.rsite=t.value;vLabour();return}
  if(t.dataset&&t.dataset.lrcon!==undefined){S.lab.rcon=t.value;vLabour();return}
  if(t.id==='lb_site'||t.id==='lb_date'){lbLoadIfExists();if(t.id==='lb_site'){lbConRefresh();if(S.lab.form&&!S.lab.form.loaded){const l=lbConList(lbSite()),c=lastCon(lbSite())||(l&&l.length===1?l[0]:''),sc=$('#lb_con');if(c&&sc&&!sc.value&&[...sc.options].some(o=>o.value===c))sc.value=c}lbHint()}if(S.lab.form&&!S.lab.form.loaded){const st=lbSite();$$('#lrows .lrow').forEach(r=>{const l=r.querySelector('.lr');if(l)l.value=lrate(r.querySelector('.lt').value,st)});lbUpd()}return}
  if(t.classList&&t.classList.contains('lt')&&t.closest('#lbfm')){const r=t.closest('.lrow').querySelector('.lr');if(r){r.value=lrate(t.value,lbSite(),lbCon());delete r.dataset.m}lbUpd();return}
  if(t.dataset&&t.dataset.clf!==undefined){S.clF[t.dataset.clf]=t.value;vClaims();return}
  if(t.dataset&&t.dataset.clrate!==undefined){const r=Math.max(0,num(t.value));S.db.doc('access/config').set({kmRate:r}).then(()=>note('Petrol rate saved')).catch(e=>note('Not allowed: '+(e.code||e.message),1));return}
  if(t.dataset&&t.dataset.pufull){puDraft(t.dataset.pufull,t.dataset.keys.split(','),t.checked,t);return}
  if(t.dataset&&t.dataset.pu){puDraft(t.dataset.pu,[t.dataset.pk],t.checked,t);return}
  if(t.dataset&&t.dataset.dash){S.dash[t.dataset.dash]=t.value;drawDash();return}
  if(t.dataset&&t.dataset.rep){S.rep[t.dataset.rep]=t.value;vRepV();return}
  if(t.dataset&&t.dataset.rf!==undefined){S.rv.f[t.dataset.rf]=t.value;vRepOne();return}
  if(t.id==='f_vendor'){
    const x=vend().find(y=>low(y.name)===low(t.value)),p=$('#f_phone');
    if(x&&x.phone&&p&&!p.value)p.value=x.phone;
  }
  if(t.id==='po_vendor'){const x=vend().find(y=>low(y.name)===low(t.value)),p=$('#po_phone');if(x&&x.phone&&p&&!p.value)p.value=x.phone}
  if(t.closest&&t.closest('#fm'))upd();
  if(t.closest&&t.closest('#pfm'))poUpd();
});

