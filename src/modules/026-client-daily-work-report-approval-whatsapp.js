/* ================= CLIENT DAILY WORK REPORT (approval + WhatsApp) ================= */
const DWW={yes:['✅','Work in progress today'],part:['⚠️','Partial work today'],no:['⛔','No work today']};
const DWR_WHY=['Rain','Holiday / Sunday','Material shortage','Labour shortage','Waiting for client decision','Waiting for approval / inspection','Other'];
const DWR_WX=['','Clear','Cloudy','Rain','Very hot'];
const dwId=(s,d)=>skey(s)+'_'+d;
const dwGet=(s,d)=>S.dwr.find(x=>x.id===dwId(s,d));
function dwState(r){if(!r)return'none';const a=S.dwa[r.id];if(a&&a.rev===r.rev&&(a.status==='approved'||a.status==='rejected'))return a.status;return r.sub===r.rev?'pending':'draft'}
const DWS={draft:['po-pending','Draft'],pending:['po-approved','Awaiting approval'],approved:['po-verified','Approved'],rejected:['po-cancelled','Needs changes']};
const dwBadge=r=>{const s=dwState(r);return DWS[s]?'<span class="b '+DWS[s][0]+'" style="flex:0;white-space:nowrap">'+DWS[s][1]+'</span>':''};
const dwPend=()=>S.dwr.filter(r=>dwState(r)==='pending');
const dwSent=r=>(r.sent||[]).some(x=>x.rev===r.rev);
function dwBlank(site,date){return{id:dwId(site,date),site,date,work:'yes',why:'',rem:'',wx:'',heads:'',works:[{t:'',d:''}],ph:[],plan:'',iss:''}}
function dwLoad(){
  const D=S.dw,k=D.site+'|'+D.date;
  if(D.fk!==k){const r=dwGet(D.site,D.date);D.f=r?clone(r):dwBlank(D.site,D.date);if(!(D.f.works||[]).length)D.f.works=[{t:'',d:''}];D.fk=k}
  return D.f;
}
function dwSync(){
  const f=S.dw.f;if(!f||!$('#dw_work'))return;
  f.work=$('#dw_work').value;f.why=($('#dw_why')||{}).value||'';f.rem=($('#dw_rem')||{}).value||'';f.wx=($('#dw_wx')||{}).value||'';f.heads=($('#dw_heads')||{}).value||'';f.plan=($('#dw_plan')||{}).value||'';f.iss=($('#dw_iss')||{}).value||'';
  f.works=f.works.map((w,i)=>({t:(($('#dw_t'+i)||{}).value||'').trim(),d:(($('#dw_d'+i)||{}).value||'').trim()}));
}
function dwText(r){
  const w=DWW[r.work]||DWW.yes,k=skey(r.site),sm=pgSum(k),ap=S.dwa[r.id],L=[];
  L.push('*NACHIYAR CONSTRUCTION – Daily Work Report*','Site: *'+sD(r.site)+'*','Date: '+dFmt(r.date),'Status: '+w[0]+' '+w[1]+(r.work!=='yes'&&r.why?' ('+r.why+')':''));
  if(r.rem)L.push(r.rem);
  const ws=(r.works||[]).filter(x=>x.t);
  if(ws.length&&r.work!=='no'){L.push('','*Work done today*');ws.forEach((x,i)=>L.push((i+1)+'. '+x.t+(x.d?' – '+x.d:'')))}
  const m=[];if(num(r.heads)>0)m.push('Labour on site: '+r.heads);if(r.wx)m.push('Weather: '+r.wx);
  if(m.length)L.push('',m.join(' | '));
  if(sm.n)L.push('Overall progress: '+sm.pct+'%'+(sm.complete?' (Completed)':sm.current?' – now: '+sm.current:''));
  if(r.plan)L.push('','*Tomorrow\'s plan*',r.plan);
  if(r.iss)L.push('','*Needs your attention*',r.iss);
  if((r.ph||[]).length)L.push('','📷 '+r.ph.length+' photo(s) – sent separately / in the attached PDF');
  L.push('','– Nachiyar Construction'+(ap&&ap.status==='approved'?' · Approved by '+ap.byName:''));
  return L.join('\n');
}
function dwAuto(){
  const D=S.dw,f=D.f;dwSync();const day=D.date,site=D.site;let n=0;
  const have=new Set(f.works.map(w=>low(w.t)));
  S.tk.filter(t=>low(t.site)===low(site)).forEach(t=>{
    const ev=S.te.filter(e=>e.task===t.id&&e.k==='done'&&isoD(new Date(e.ts))===day);
    if(ev.length&&!have.has(low(t.t))){f.works=f.works.filter(w=>w.t||w.d).concat([{t:t.t,d:'Completed'}]);have.add(low(t.t));n++}
  });
  const ls=S.ls.filter(d=>low(d.site)===low(site)&&d.date===day).reduce((t,d)=>t+shc(d).heads,0);
  if(ls&&!num(f.heads)){f.heads=String(ls);n++}
  const sm=pgSum(skey(site));
  if(sm.current&&!have.has(low('Stage: '+sm.current))&&!f.works.some(w=>/^stage:/i.test(w.t))){f.works=f.works.filter(w=>w.t||w.d).concat([{t:'Stage: '+sm.current,d:''}]);n++}
  if(!f.works.length)f.works=[{t:'',d:''}];
  vDwr(1);note(n?'Filled from tasks, labour and progress – please check':'Nothing new to fill from today\'s app data',!n);
}
async function dwUp(files){
  const D=S.dw;dwSync();files=files.slice(0,10);if(!files.length)return;note('Adding '+files.length+' photo(s)…');let n=0;
  for(const fl of files){
    try{const d=await shrink(fl),th=await thumbOf(d),id='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
      await S.db.collection('photos').doc(id).set({data:d,by:S.me.name,ts:Date.now(),site:D.site,gal:1});
      await S.db.collection('gal').doc(id).set({id,site:D.site,cat:GCAT[0],cap:'Daily report',th,by:S.me.id,byName:chMe(),ts:Date.now(),day:D.date});
      D.f.ph.push({id,th});n++}
    catch(x){note('Photo failed ('+fl.name+'): '+(x.code?x.code+' – ':'')+(x.message||''),1)}
  }
  vDwr(1);if(n)note(n+' photo(s) added (also saved in Gallery)');
}
async function dwSave(submit){
  const D=S.dw;dwSync();const f=D.f,r=dwGet(D.site,D.date);
  if(!D.site)return note('Select a site',1);
  const wk=f.works.filter(w=>w.t||w.d);
  if(f.work!=='no'&&!wk.length)return note('Add at least one work done today',1);
  if(f.work!=='yes'&&!f.why)return note('Select the reason',1);
  const rev=Date.now(),doc=Object.assign({},f,{works:wk,id:dwId(D.site,D.date),site:D.site,date:D.date,rev,sub:submit?rev:0,by:r?r.by:S.me.id,byName:r?r.byName:chMe(),ts:Date.now(),editBy:chMe(),sent:r?r.sent||[]:[]});
  try{await S.db.collection('dwr').doc(doc.id).set(doc);
    const i=S.dwr.findIndex(x=>x.id===doc.id);if(i>=0)S.dwr[i]=doc;else S.dwr.push(doc);
    D.fk='';D.edit=false;note(submit?'Submitted – waiting for office approval':'Draft saved');vDwr()}
  catch(e){note('Could not save: '+(e.code||e.message),1)}
}
async function dwApprove(r){
  if(!isA())return;
  try{await S.db.collection('dwa').doc(r.id).set({id:r.id,status:'approved',rev:r.rev,by:S.me.id,byName:chMe(),ts:Date.now(),note:''});S.dwa[r.id]={id:r.id,status:'approved',rev:r.rev,byName:chMe(),ts:Date.now()};note('Approved – you can now share it with the client');vDwr()}
  catch(e){note('Could not approve: '+(e.code||e.message),1)}
}
function dwReject(r){
  if(!isA())return;
  ovx('<b>↩ Send back for changes</b><div class="mu" style="margin-top:4px">'+E(sD(r.site))+' · '+E(dFmt(r.date))+'</div><label>What should be corrected?</label><textarea id="dw_rn" rows="3" placeholder="e.g. add slab photos, correct labour count"></textarea>','Send back',async d=>{
    const n=d.querySelector('#dw_rn').value.trim();if(!n){note('Write what to correct',1);return false}
    try{const o={id:r.id,status:'rejected',rev:r.rev,by:S.me.id,byName:chMe(),ts:Date.now(),note:n};await S.db.collection('dwa').doc(r.id).set(o);S.dwa[r.id]=o;note('Sent back to '+(r.byName||'the engineer'));vDwr()}
    catch(e){note('Could not save: '+(e.code||e.message),1);return false}
  });
}
async function dwUnapprove(r){
  if(!isA()||!(await cf('Withdraw the approval? It becomes a draft-state report again.')))return;
  try{await S.db.collection('dwa').doc(r.id).delete();delete S.dwa[r.id];const doc=Object.assign({},r,{rev:Date.now(),sub:0});doc.sub=0;await S.db.collection('dwr').doc(r.id).set(doc);const i=S.dwr.findIndex(x=>x.id===r.id);S.dwr[i]=doc;S.dw.fk='';note('Approval withdrawn');vDwr()}
  catch(e){note('Could not: '+(e.code||e.message),1)}
}
async function dwDelete(r){
  if(!isA()||!(await cf('Delete this report permanently?')))return;
  try{await S.db.collection('dwr').doc(r.id).delete();try{await S.db.collection('dwa').doc(r.id).delete()}catch(_){}S.dwr=S.dwr.filter(x=>x.id!==r.id);delete S.dwa[r.id];S.dw.fk='';note('Report deleted');vDwr()}
  catch(e){note('Could not delete: '+(e.code||e.message),1)}
}
async function dwLog(r){
  const doc=Object.assign({},r,{sent:(r.sent||[]).concat([{ts:Date.now(),by:chMe(),rev:r.rev}])});
  try{await S.db.collection('dwr').doc(r.id).set(doc);const i=S.dwr.findIndex(x=>x.id===r.id);if(i>=0)S.dwr[i]=doc}catch(e){}
}
function dwShare(r){
  if(dwState(r)!=='approved')return note('Only an approved report can be sent to the client',1);
  const t=dwText(r),cl=cnAll().filter(c=>c.group==='client'&&low(c.site||'')===low(r.site)&&intl(c.wa||c.phone));
  const d=ovx('<b>📲 Send to client on WhatsApp</b><div class="mu" style="margin-top:4px">Approved report · '+E(sD(r.site))+' · '+E(dFmt(r.date))+'</div>'+
    cl.map((c,i)=>'<a class="fb" data-cl="'+i+'" target="_blank" rel="noopener" href="'+E(cLinks({wa:c.wa,phone:c.phone},t).wa)+'" style="display:block;margin-top:8px">💬 Send to '+E(c.name)+' ('+E(c.role||'Client')+')</a>').join('')+
    '<a class="fb" id="dw_any" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t)+'" style="display:block;margin-top:8px">💬 Open WhatsApp – choose chat / group</a>'+
    (cl.length?'':'<div class="mu" style="margin-top:6px">No client contact with a phone is linked to this site. Add one in Contacts → Clients (choose this site) to get a one-tap button.</div>')+
    '<button id="dw_pdfb" style="width:100%;margin-top:8px">📄 PDF with photos (attach it in the chat)</button><label>Message text</label><textarea rows="7" readonly onclick="this.select()">'+E(t)+'</textarea>','Close',()=>{setTimeout(()=>{if(S.tab==='dwr')vDwr()},0);return true});
  d.querySelectorAll('a.fb').forEach(a=>a.addEventListener('click',()=>{dwLog(r)}));
  d.querySelector('#dw_pdfb').onclick=()=>dwPdf(r);
}
async function dwPdf(r){
  note('Making report PDF…');const P=Pdf(),W=P.W,w=DWW[r.work]||DWW.yes,ap=S.dwa[r.id];
  const T=(s,x,y,z,b,a,m)=>P.T(s,x,y,z,b,a,m);
  const wrap=(s,z,mw,b)=>{P.x.font=(b?'bold ':'')+z+'px Arial,"Noto Sans Tamil",sans-serif';const out=[];String(s||'').split('\n').forEach(par=>{let l='';par.split(/\s+/).forEach(wd=>{const t=l?l+' '+wd:wd;if(P.x.measureText(t).width>mw&&l){out.push(l);l=wd}else l=t});out.push(l)});return out};
  const chk=h=>{if(P.y+h>P.H-110)P.np()};
  const para=(s,z,b,ind)=>{wrap(s,z,W-120-(ind||0),b).forEach(l=>{chk(z+14);T(l,60+(ind||0),P.y,z,b);P.y+=z+14})};
  T('NACHIYAR CONSTRUCTION',W/2,P.y,46,1,'center');P.y+=44;T('DAILY WORK REPORT',W/2,P.y,28,1,'center');P.y+=26;P.L();P.y+=44;
  T('Site: '+sD(r.site),60,P.y,30,1,'left',760);T('Date: '+dFmt(r.date),W-60,P.y,30,1,'right');P.y+=48;
  para('Status: '+w[1]+(r.work!=='yes'&&r.why?' – '+r.why:''),28,1);if(r.rem)para(r.rem,26);
  const sm=pgSum(skey(r.site)),m=[];if(num(r.heads)>0)m.push('Labour on site: '+r.heads);if(r.wx)m.push('Weather: '+r.wx);if(sm.n)m.push('Overall progress: '+sm.pct+'%'+(sm.current&&!sm.complete?' (now: '+sm.current+')':''));
  if(m.length){P.y+=6;para(m.join('   |   '),26)}
  const ws=(r.works||[]).filter(x=>x.t);
  if(ws.length&&r.work!=='no'){P.y+=14;chk(60);T('Work done today',60,P.y,30,1);P.y+=40;ws.forEach((x,i)=>para((i+1)+'. '+x.t+(x.d?' – '+x.d:''),26,0,10))}
  if(r.plan){P.y+=14;chk(80);T('Tomorrow\'s plan',60,P.y,30,1);P.y+=40;para(r.plan,26,0,10)}
  if(r.iss){P.y+=14;chk(80);T('Needs your attention',60,P.y,30,1);P.y+=40;para(r.iss,26,0,10)}
  const ph=r.ph||[];
  if(ph.length){
    P.np();T('Site photos – '+sD(r.site)+' – '+dFmt(r.date),60,P.y,30,1);P.y+=50;
    const cw=560,ch=420;let col=0;
    for(const p of ph){
      try{const sn=await S.db.collection('photos').doc(p.id).get(),url=sn.exists?sn.data().data:p.th;
        const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
        if(col===0&&P.y+ch>P.H-110)P.np();
        const k=Math.min(cw/im.width,ch/im.height),iw=im.width*k,ih=im.height*k,x=60+col*(cw+40);
        P.x.drawImage(im,x,P.y,iw,ih);col++;if(col===2){col=0;P.y+=ch+30}}
      catch(e){}
    }
  }
  const ap2=ap&&ap.status==='approved'?'Approved by '+ap.byName+' · '+dFmt(isoD(new Date(ap.ts))):'Not yet approved';
  P.x.font='24px Arial';P.x.fillStyle='#555';P.x.textAlign='left';P.x.fillText(ap2+' · Prepared by '+(r.byName||''),60,P.H-50);
  await savePdf('Daily_report_'+r.site.replace(/[^A-Za-z0-9]+/g,'_')+'_'+r.date+'.pdf',P);
}
function dwRead(r){
  const w=DWW[r.work]||DWW.yes,ws=(r.works||[]).filter(x=>x.t),ap=S.dwa[r.id];
  return'<div class="card"><div class="row sp"><b>'+w[0]+' '+E(w[1])+'</b>'+dwBadge(r)+'</div>'+(r.why?'<div class="mu">Reason: '+E(r.why)+'</div>':'')+(r.rem?'<div style="margin-top:4px">'+E(r.rem)+'</div>':'')+
  (ws.length?'<div style="margin-top:8px"><b>Work done</b></div>'+ws.map((x,i)=>'<div class="rr"><span>'+(i+1)+'. '+E(x.t)+(x.d?'<small>'+E(x.d)+'</small>':'')+'</span></div>').join(''):'')+
  '<div class="mu" style="margin-top:8px">'+(num(r.heads)>0?'👷 '+E(r.heads)+' · ':'')+(r.wx?'🌤 '+E(r.wx)+' · ':'')+'Prepared by '+E(pName(r.byId||r.by,r.byName))+'</div>'+
  (r.plan?'<div style="margin-top:8px"><b>Tomorrow\'s plan</b><div>'+E(r.plan)+'</div></div>':'')+(r.iss?'<div style="margin-top:8px"><b>Needs client attention</b><div>'+E(r.iss)+'</div></div>':'')+
  ((r.ph||[]).length?'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px">'+r.ph.map(p=>'<div data-act="glview" data-id="'+E(p.id)+'" style="cursor:pointer"><img src="'+E(p.th)+'" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px"></div>').join('')+'</div>':'')+
  (ap&&ap.rev===r.rev&&ap.status==='rejected'?'<div class="ok" style="margin-top:8px;background:var(--rdb);color:var(--rd)">↩ Sent back by '+E(pName(ap.byId||ap.by,ap.byName))+': '+E(ap.note||'')+'</div>':'')+
  (ap&&ap.rev===r.rev&&ap.status==='approved'?'<div class="ok" style="margin-top:8px">✓ Approved by '+E(pName(ap.byId||ap.by,ap.byName))+' · '+E(tkTm(ap.ts))+(dwSent(r)?' · 📲 sent to client':'')+'</div>':'')+'</div>';
}
function dwForm(f,r,can){
  const sel=(id,arr,v,lab)=>'<select id="'+id+'">'+arr.map(x=>'<option value="'+E(x)+'"'+(x===v?' selected':'')+'>'+E(x||lab||'—')+'</option>').join('')+'</select>';
  return'<div class="card"><b>📝 Report for '+E(dFmt(f.date))+'</b><label>Was work done today?</label><select id="dw_work" data-dwr="work">'+Object.keys(DWW).map(k=>'<option value="'+k+'"'+(f.work===k?' selected':'')+'>'+DWW[k][0]+' '+DWW[k][1]+'</option>').join('')+'</select>'+
  (f.work!=='yes'?'<label>Reason</label>'+sel('dw_why',['']. concat(DWR_WHY),f.why,'— choose —'):'')+
  '<label>Remark (optional)</label><input id="dw_rem" value="'+E(f.rem)+'" placeholder="e.g. work resumes tomorrow morning">'+
  '<div class="g2"><div><label>Labour on site</label><input id="dw_heads" inputmode="numeric" value="'+E(f.heads)+'" placeholder="number"></div><div><label>Weather</label>'+sel('dw_wx',DWR_WX,f.wx,'—')+'</div></div></div>'+
  (f.work!=='no'?'<div class="card"><div class="row sp"><b>🧱 Work done today</b><button data-act="dwrauto" style="flex:0;white-space:nowrap;min-height:34px">⚡ Auto-fill</button></div><div class="mu" style="margin-top:2px">Auto-fill takes tasks completed today, labour entered today and the current stage.</div>'+
   f.works.map((w,i)=>'<div style="border-top:1px solid var(--ln);margin-top:8px;padding-top:6px"><div class="row" style="flex-wrap:nowrap"><input id="dw_t'+i+'" value="'+E(w.t)+'" placeholder="Work, e.g. 2nd floor slab shuttering" style="flex:1"><button class="d" data-act="dwrdel" data-i="'+i+'" style="flex:0;min-height:40px">✕</button></div><input id="dw_d'+i+'" value="'+E(w.d)+'" placeholder="Details / quantity, e.g. 450 sq.ft done, bar bending 60%" style="margin-top:6px"></div>').join('')+
   '<button data-act="dwradd" style="width:100%;margin-top:8px">➕ Add another work</button></div>':'')+
  '<div class="card"><b>📷 Photos ('+f.ph.length+')</b>'+(f.ph.length?'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px">'+f.ph.map((p,i)=>'<div style="position:relative"><img src="'+E(p.th)+'" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px"><button class="d" data-act="dwrphx" data-i="'+i+'" style="position:absolute;top:3px;right:3px;min-height:26px;padding:0 8px">✕</button></div>').join('')+'</div>':'<div class="mu">No photos yet.</div>')+
  '<div class="row" style="margin-top:8px"><label class="fb" for="dw_file" style="flex:1">📷 Add photos</label><button data-act="dwrgal" style="flex:1">🖼 From today\'s gallery</button></div><input type="file" id="dw_file" accept="image/*" multiple class="fh"><div class="mu" style="margin-top:4px">New photos are also saved in the site Gallery – no double upload.</div></div>'+
  '<div class="card"><label style="margin-top:0">Tomorrow\'s plan</label><textarea id="dw_plan" rows="2" placeholder="What will be done next">'+E(f.plan)+'</textarea><label>Needs client attention (optional)</label><textarea id="dw_iss" rows="2" placeholder="Decisions, payments, selections needed from the client">'+E(f.iss)+'</textarea></div>'+
  '<div class="pr"><button data-act="dwrsave">💾 Save draft</button><button class="p" data-act="dwrsubmit">📤 '+(isA()?'Save & mark ready':'Submit for approval')+'</button></div>'+(r&&dwState(r)==='approved'?'<div class="mu">Editing an approved report will need approval again.</div>':'');
}
function vDwr(fresh){
  if(!fresh&&S.dw.f&&$('#dw_work'))dwSync();
  const D=S.dw,sites=siteNames();
  if(!D.date)D.date=today();if(!D.site||!sites.includes(D.site))D.site=sites[0]||'';
  const keepY=scrollY;
  let h='<div class="pr" style="margin-top:10px">'+[['rep','📝 Report'],['ap','✅ Approvals'+(isA()&&dwPend().length?' ('+dwPend().length+')':'')],['hist','🗂 History']].map(x=>'<button data-act="dwrsub" data-k="'+x[0]+'" class="'+(D.sub===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>';
  if(!sites.length){$('#view').innerHTML=h+'<div class="card mu">No sites yet.</div>';return}
  if(D.sub==='ap')h+=dwApprovals();
  else if(D.sub==='hist')h+=dwHist();
  else{
    const r=dwGet(D.site,D.date),st=dwState(r),can=pcan('dwr_c')&&(!r||isA()||r.by===S.me.id),f=can?dwLoad():null;
    h+='<div class="card"><div class="g2"><div><label>Site</label><select data-dwsel="site">'+sites.map(n=>'<option value="'+E(n)+'"'+(n===D.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select></div><div><label>Date</label><input type="date" data-dwsel="date" value="'+E(D.date)+'"></div></div><div class="row" style="margin-top:8px"><button data-act="dwrday" data-n="-1">◀ Prev day</button><button data-act="dwrday" data-n="0">Today</button><button data-act="dwrday" data-n="1">Next day ▶</button></div><div class="mu" style="margin-top:8px">Flow: site engineer / supervisor prepares → submits → office approves → shared with client on WhatsApp.</div></div>';
    if(r){h+='<div class="card"><div class="row sp"><b>'+E(sD(r.site))+' · '+E(dFmt(r.date))+'</b>'+dwBadge(r)+'</div><div class="mu">By '+E(pName(r.byId||r.by,r.byName))+(r.editBy&&r.editBy!==r.byName?' · edited by '+E(r.editBy):'')+'</div>'+
      '<div class="row" style="margin-top:8px">'+
      (isA()&&st!=='approved'?'<button class="g" data-act="dwrapp">✅ Approve</button><button data-act="dwrrej">↩ Send back</button>':'')+
      (st==='approved'?'<button class="p" data-act="dwrshare">📲 Send to client</button><button data-act="dwrpdf">📄 PDF</button>':'')+
      (isA()&&st==='approved'?'<button data-act="dwrunap">Withdraw approval</button>':'')+
      (isA()?'<button class="d" data-act="dwrdelete">🗑</button>':'')+'</div></div>'}
    if(st==='approved'&&!(isA()&&D.edit))h+=dwRead(r)+(isA()?'<div class="pr"><button data-act="dwredit">✏️ Edit (needs approval again)</button></div>':'')+'<div class="card"><b>📱 Message that goes to the client</b><textarea rows="8" readonly onclick="this.select()" style="margin-top:6px">'+E(dwText(r))+'</textarea></div>';
    else if(can){
      if(r&&(st==='rejected'||st==='pending')&&!(isA()&&st==='pending')){const a=S.dwa[r.id];if(st==='rejected'&&a)h+='<div class="ok" style="background:var(--rdb);color:var(--rd)">↩ Sent back by '+E(pName(a.byId||a.by,a.byName))+': '+E(a.note||'')+'</div>';if(st==='pending')h+='<div class="ok" style="background:var(--pa);color:var(--bl)">⏳ Waiting for office approval. Editing will reset it to draft.</div>'}
      h+=dwForm(f,r,can);
      if(isA()&&r&&st!=='approved')h+='<div class="card"><b>📱 Client message preview (saved version)</b><textarea rows="8" readonly onclick="this.select()" style="margin-top:6px">'+E(dwText(r))+'</textarea></div>';
    }else if(r)h+=dwRead(r);
    else h+='<div class="card mu">No report for this day.</div>';
  }
  $('#view').innerHTML=h;scrollTo(0,keepY);
}
function dwApprovals(){
  const A=isA(),L=(A?dwPend():S.dwr.filter(r=>r.by===S.me.id&&dwState(r)!=='approved')).sort((a,b)=>b.date.localeCompare(a.date));
  return'<div class="card"><b>'+(A?'⏳ Waiting for your approval':'My reports not yet approved')+'</b></div>'+(L.length?L.map(r=>dwRow(r)).join(''):'<div class="card mu">'+(A?'Nothing waiting. 👍':'All your reports are approved.')+'</div>');
}
function dwRow(r){
  const ws=(r.works||[]).filter(x=>x.t);
  return'<div class="card" data-act="dwropen" data-s="'+E(r.site)+'" data-d="'+E(r.date)+'" style="cursor:pointer"><div class="row sp"><b>'+E(sD(r.site))+' · '+E(dFmt(r.date))+'</b>'+dwBadge(r)+'</div><div class="mu">'+(DWW[r.work]||DWW.yes)[0]+' '+E((DWW[r.work]||DWW.yes)[1])+(ws.length?' · '+ws.length+' work item(s)':'')+((r.ph||[]).length?' · 📷 '+r.ph.length:'')+' · by '+E(pName(r.byId||r.by,r.byName))+(dwSent(r)?' · 📲 sent':'')+'</div></div>';
}
function dwHist(){
  const D=S.dw,L=S.dwr.filter(r=>!D.site||low(r.site)===low(D.site)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,60);
  return'<div class="card"><label style="margin-top:0">Site</label><select data-dwsel="site">'+siteNames().map(n=>'<option value="'+E(n)+'"'+(n===D.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select></div>'+(L.length?L.map(r=>dwRow(r)).join(''):'<div class="card mu">No reports for this site yet.</div>');
}
async function dwrAct(a,b){
  const D=S.dw,r=dwGet(D.site,D.date),n=+b.dataset.i;
  if(a==='dwrsub'){D.sub=b.dataset.k;vDwr();return}
  if(a==='dwrday'){const k=+b.dataset.n;if(!k)D.date=today();else{const x=new Date(D.date+'T00:00:00');x.setDate(x.getDate()+k);D.date=isoD(x)}vDwr();return}
  if(a==='dwropen'){D.site=b.dataset.s;D.date=b.dataset.d;D.sub='rep';D.fk='';vDwr();scrollTo(0,0);return}
  if(a==='dwradd'){dwSync();D.f.works.push({t:'',d:''});vDwr(1);return}
  if(a==='dwrdel'){dwSync();D.f.works.splice(n,1);if(!D.f.works.length)D.f.works=[{t:'',d:''}];vDwr(1);return}
  if(a==='dwrphx'){dwSync();D.f.ph.splice(n,1);vDwr(1);return}
  if(a==='dwrauto'){dwAuto();return}
  if(a==='dwrgal'){dwSync();let k=0;S.gal.filter(g=>low(g.site)===low(D.site)&&(g.day||isoD(new Date(g.ts)))===D.date).forEach(g=>{if(!D.f.ph.some(p=>p.id===g.id)&&D.f.ph.length<24){D.f.ph.push({id:g.id,th:g.th});k++}});vDwr(1);note(k?k+' photo(s) added from the gallery':'No new gallery photos for this site and day',!k);return}
  if(a==='dwredit'){D.edit=true;vDwr();return}
  if(a==='dwrsave'){dwSave(false);return}
  if(a==='dwrsubmit'){dwSave(true);return}
  if(!r)return;
  if(a==='dwrapp'){dwApprove(r);return}
  if(a==='dwrrej'){dwReject(r);return}
  if(a==='dwrunap'){dwUnapprove(r);return}
  if(a==='dwrdelete'){dwDelete(r);return}
  if(a==='dwrshare'){dwShare(r);return}
  if(a==='dwrpdf'){dwPdf(r);return}
}

