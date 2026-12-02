/* ===== Client Statement of Accounts (all clients, one page) ===== */
function cbsData(asOn){
  const rows=[];
  cbSites().forEach(n=>{
    const bl=cbBills(n).filter(b=>b.status==='raised');if(!bl.length)return;
    const inv=bl.reduce((s,b)=>s+num(b.amt),0),rec=bl.reduce((s,b)=>s+cbRec(b),0);
    const ds=bl.map(b=>String(b.invDate||b.raisedOn||'').slice(0,10)).filter(Boolean).sort(),st=ds[0]||'';
    const nos=bl.map(b=>String(b.inv||'').replace(/^INV-0*/i,'')).filter(Boolean).sort((a,b)=>num(a)-num(b));
    rows.push({site:n,loc:(typeof siteLoc==='function'&&siteLoc(n))||siteAddr(n)||'',st,inv,rec,bal:inv-rec,pc:inv>0?rec/inv*100:0,nos,n:bl.length});
  });
  rows.sort((a,b)=>String(a.st||'9').localeCompare(String(b.st||'9')));
  const T=rows.reduce((t,r)=>({inv:t.inv+r.inv,rec:t.rec+r.rec,n:t.n+r.n}),{inv:0,rec:0,n:0});
  const unb=siteNames().filter(n=>!rows.some(r=>low(r.site)===low(n)));
  return{rows,T:{inv:T.inv,rec:T.rec,bal:T.inv-T.rec,n:T.n,pc:T.inv>0?T.rec/T.inv*100:0},unb,asOn}
}
function cbsDur(a,b){if(!a)return{t:'-',d:''};const x=a.split('-').map(Number),y=b.split('-').map(Number);let m=(y[0]-x[0])*12+y[1]-x[1],d=y[2]-x[2];if(d<0){m--;d+=new Date(Date.UTC(y[0],y[1]-1,0)).getUTCDate()}return{t:m+' m '+d+' d',d:dDays(a,b)}}
async function cbsPdf(){
  const asOn=today(),D=cbsData(asOn),P=Pdf(true),W=P.W,T=(s,px,py,z,b,a,m)=>P.T(s,px,py,z,b,a,m),c=S.cp||{},k=x=>R(x).replace(/\.00$/,'');
  const head=()=>{T('#',60,P.y,20,1);T('Client',95,P.y,20,1);T('Location',395,P.y,20,1);T('Start (1st inv)',595,P.y,20,1);T('Duration',740,P.y,20,1);T('Days',925,P.y,20,1,'right');T('Invoice Total',1115,P.y,20,1,'right');T('Received',1285,P.y,20,1,'right');T('Balance',1455,P.y,20,1,'right');T('Coll.%',1545,P.y,20,1,'right');T('Invoices',1565,P.y,20,1);P.y+=14;P.L();P.y+=36};
  T((c.name||'Nachiyar Construction').toUpperCase(),60,P.y+10,44,1,'left',1100);T('CLIENT STATEMENT OF ACCOUNTS',W-60,P.y+10,36,1,'right');P.y+=46;
  T('As on '+dFmt(asOn)+'  ·  '+D.rows.length+' clients, '+D.T.n+' invoices',60,P.y,24,0);P.y+=22;P.L();P.y+=54;
  [['Total Invoice Value','Rs '+k(D.T.inv)],['Total Received','Rs '+k(D.T.rec)],['Balance to Collect','Rs '+k(D.T.bal)],['Collected',D.T.pc.toFixed(1)+'%']].forEach((q,i)=>{const x=60+i*410;T(q[0],x,P.y,22,0);T(q[1],x,P.y+42,38,1,'left',380)});
  P.y+=82;P.L();P.y+=40;head();
  D.rows.forEach((r,i)=>{
    if(P.y>P.H-150){P.np();head()}
    if(i%2){P.x.fillStyle='#f2f2f2';P.x.fillRect(60,P.y-26,W-120,33);P.x.fillStyle='#000'}
    const du=cbsDur(r.st,asOn);
    T(i+1,60,P.y,21);T(r.site,95,P.y,22,1,'left',290);T(r.loc,395,P.y,21,0,'left',190);T(r.st?dFmt(r.st):'-',595,P.y,21,0,'left',140);T(du.t,740,P.y,21,0,'left',180);T(du.d,925,P.y,21,0,'right');
    T(k(r.inv),1115,P.y,21,0,'right');T(k(r.rec),1285,P.y,21,0,'right');T(k(r.bal),1455,P.y,21,1,'right');T(r.pc.toFixed(1)+'%',1545,P.y,21,0,'right');T(r.nos.join(', '),1565,P.y,20,0,'left',129);P.y+=34});
  P.y-=18;P.L();P.y+=40;
  T('TOTAL',95,P.y,22,1);T(k(D.T.inv),1115,P.y,22,1,'right');T(k(D.T.rec),1285,P.y,22,1,'right');T(k(D.T.bal),1455,P.y,22,1,'right');T(D.T.pc.toFixed(1)+'%',1545,P.y,22,1,'right');P.y+=48;
  if(P.y>P.H-150)P.np();
  T('Notes:',60,P.y,22,1);P.y+=30;
  const N=['Start date is the date of the first invoice raised for the site, not the actual site start date.','Duration and days are counted from the start date to '+dFmt(asOn)+'. Figures are from the invoices and payments entered in the Nachiyar Site & Accounts app.'];
  if(D.unb.length)N.push('Sites with no invoice yet: '+D.unb.slice(0,10).join(', ')+(D.unb.length>10?' and '+(D.unb.length-10)+' more':'')+'.');
  N.forEach(l=>{if(P.y>P.H-60)P.np();T('• '+l,60,P.y,20,0,'left',1630);P.y+=27});
  return P;
}
async function cbsOpen(){
  if(!(isA()||pm('fin')))return note('Only admin / finance can open this',1);
  try{note('Making statement…');const P=await cbsPdf(),blob=await P.blob(),nm='Nachiyar_Client_Statement_'+today().split('-').reverse().join('-')+'.pdf',D=cbsData(today());
    const dl=async()=>{if(!S.dl)return note('Download not available in this view',1);try{await S.dl.save({filename:nm,data:blob});note('PDF saved: '+nm)}catch(e){if(e.code!=='declined')note('PDF failed: '+(e.code||e.message),1)}};
    pdfView('Client Statement – '+dFmt(today()),D.rows.length+' clients · To collect Rs '+R(D.T.bal).replace(/\.00$/,''),async()=>new Uint8Array(await blob.arrayBuffer()),dl);
    setTimeout(()=>{const ov=[...document.querySelectorAll('.ov')].pop(),d=ov&&ov.querySelector('#pv_d');if(!d)return;
      const sh=document.createElement('button'),pr=document.createElement('button');sh.textContent='📲 Share';pr.textContent='🖨 Print';[sh,pr].forEach(b=>{b.style.cssText='flex:0;white-space:nowrap;min-height:36px';d.after(b)});
      sh.onclick=async()=>{try{const f=new File([blob],nm,{type:'application/pdf'});if(!(navigator.canShare&&navigator.canShare({files:[f]})))throw 0;await navigator.share({files:[f],title:nm})}catch(e){if(e&&e.name==='AbortError')return;note('Share not available here – use ⬇ Save, then send the file',1)}};
      pr.onclick=()=>{try{const u=URL.createObjectURL(blob),f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';f.onload=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){note('Print not available here – Save the PDF and print it',1)}};f.src=u;document.body.appendChild(f);setTimeout(()=>{f.remove();URL.revokeObjectURL(u)},120000)}catch(e){note('Print not available here – Save the PDF and print it',1)}};
    },60);
  }catch(e){note('Could not make statement: '+(e.message||e.code),1)}
}

