/* ===== v251: Client-wise project collection report ===== */
function pcData(){
  const rows=[];
  cbSites().forEach(n=>{
    const bl=cbBills(n),rs=bl.filter(b=>b.status==='raised'),pl=bl.filter(b=>b.status!=='raised');
    const billed=rs.reduce((s,b)=>s+num(b.amt),0),rec=rs.reduce((s,b)=>s+cbRec(b),0),plan=pl.reduce((s,b)=>s+num(b.amt),0),con=cbCon(n);
    if(!bl.length&&!(con>0))return;
    const pv=con>0?con:billed+plan,toBill=Math.max(0,pv-billed),bal=pv-rec;
    rows.push({site:n,loc:(typeof siteLoc==='function'&&siteLoc(n))||siteAddr(n)||'',pv,billed,rec,bal,toBill,pc:pv>0?rec/pv*100:0,noCon:!(con>0),bl});
  });
  rows.sort((a,b)=>b.bal-a.bal);
  const T=rows.reduce((t,r)=>({pv:t.pv+r.pv,billed:t.billed+r.billed,rec:t.rec+r.rec,toBill:t.toBill+r.toBill}),{pv:0,billed:0,rec:0,toBill:0});
  T.bal=T.pv-T.rec;T.pc=T.pv>0?T.rec/T.pv*100:0;
  return{rows,T};
}
function pcText(D){
  const k=x=>'₹ '+R(x).replace(/\.00$/,'');
  return'*'+((S.cp&&S.cp.name)||'Nachiyar Construction')+'*\n*Client-wise Project Collection* – '+dFmt(today())+'\n\nProject value: '+k(D.T.pv)+'\nCollected: '+k(D.T.rec)+' ('+D.T.pc.toFixed(1)+'%)\nRemaining: '+k(D.T.bal)+'\n\n'+D.rows.slice(0,15).map((r,i)=>(i+1)+'. '+r.site+' – PV '+k(r.pv)+' | Got '+k(r.rec)+' | Bal '+k(r.bal)).join('\n');
}
async function pcPdf(detail){
  if(!(isA()||pm('fin')))return note('No permission',1);
  const D=pcData();if(!D.rows.length)return note('No client billing data yet',1);
  note('Making report…');
  const P=Pdf(true),W=P.W,T=(s,px,py,z,b,a,m)=>P.T(s,px,py,z,b,a,m),c=S.cp||{},k=x=>R(x).replace(/\.00$/,'');
  T((c.name||'Nachiyar Construction').toUpperCase(),60,P.y+10,44,1,'left',1000);T('CLIENT-WISE PROJECT COLLECTION',W-60,P.y+10,34,1,'right');P.y+=46;
  T('As on '+dFmt(today())+'  ·  '+D.rows.length+' clients',60,P.y,24,0);P.y+=22;P.L();P.y+=54;
  [['Total Project Value','Rs '+k(D.T.pv)],['Collected So Far','Rs '+k(D.T.rec)],['Remaining to Collect','Rs '+k(D.T.bal)],['Collected',D.T.pc.toFixed(1)+'%']].forEach((q,i)=>{const x=60+i*410;T(q[0],x,P.y,22,0);T(q[1],x,P.y+42,38,1,'left',380)});
  P.y+=82;P.L();P.y+=40;
  const cx=[60,95,430,830,1010,1190,1370,1540,1694];
  const head=()=>{T('#',cx[0],P.y,20,1);T('Client',cx[1],P.y,20,1);T('Location',cx[2],P.y,20,1);T('Project value',cx[3]+60,P.y,20,1,'right');T('Billed',cx[4]+60,P.y,20,1,'right');T('Received',cx[5]+60,P.y,20,1,'right');T('Remaining',cx[6]+60,P.y,20,1,'right');T('Yet to bill',cx[7]+60,P.y,20,1,'right');T('Coll.%',cx[8],P.y,20,1,'right');P.y+=14;P.L();P.y+=36};
  head();
  D.rows.forEach((r,i)=>{
    if(P.y>P.H-110){P.np();head()}
    if(i%2===0){P.x.fillStyle=PBR.tint;P.x.fillRect(50,P.y-26,W-100,38);P.x.fillStyle=PBR.ink}
    T(i+1,cx[0],P.y,20);T(r.site+(r.noCon?' *':''),cx[1],P.y,21,1,'left',325);T(r.loc,cx[2],P.y,20,0,'left',390);
    T(k(r.pv),cx[3]+60,P.y,21,0,'right');T(k(r.billed),cx[4]+60,P.y,21,0,'right');T(k(r.rec),cx[5]+60,P.y,21,0,'right');
    T(k(r.bal),cx[6]+60,P.y,21,1,'right');T(k(r.toBill),cx[7]+60,P.y,21,0,'right');T(r.pc.toFixed(0)+'%',cx[8],P.y,21,0,'right');P.y+=40;
  });
  P.y+=6;P.L();P.y+=40;
  T('TOTAL',cx[1],P.y,22,1);T(k(D.T.pv),cx[3]+60,P.y,22,1,'right');T(k(D.T.billed),cx[4]+60,P.y,22,1,'right');T(k(D.T.rec),cx[5]+60,P.y,22,1,'right');T(k(D.T.bal),cx[6]+60,P.y,22,1,'right');T(k(D.T.toBill),cx[7]+60,P.y,22,1,'right');T(D.T.pc.toFixed(0)+'%',cx[8],P.y,22,1,'right');P.y+=44;
  if(D.rows.some(r=>r.noCon)){T('* Contract value not entered – project value = billed + planned stage bills.',60,P.y,18,0);P.y+=28}
  T('Project value = contract value. Remaining = project value − received. Yet to bill = project value − bills raised.',60,P.y,18,0);P.y+=10;
  if(detail){
    D.rows.forEach(r=>{
      P.np();
      T(r.site+(r.loc?' · '+r.loc:''),60,P.y,34,1,'left',1100);T('Project value Rs '+k(r.pv),W-60,P.y,28,1,'right');P.y+=18;P.L();P.y+=36;
      T('Received Rs '+k(r.rec)+'   ·   Remaining Rs '+k(r.bal)+'   ·   Collected '+r.pc.toFixed(1)+'%',60,P.y,26,1);P.y+=44;
      const h2=()=>{T('Stage / invoice',60,P.y,20,1);T('Status',760,P.y,20,1);T('Due',960,P.y,20,1);T('Amount',1280,P.y,20,1,'right');T('Received',1480,P.y,20,1,'right');T('Balance',1694,P.y,20,1,'right');P.y+=14;P.L();P.y+=34};h2();
      r.bl.forEach((b,i)=>{
        if(P.y>P.H-100){P.np();h2()}
        const got=b.status==='raised'?cbRec(b):0,bal=num(b.amt)-got,od=b.status==='raised'&&b.due&&b.due<today()&&bal>0.5;
        if(i%2===0){P.x.fillStyle=PBR.tint;P.x.fillRect(50,P.y-24,W-100,36);P.x.fillStyle=PBR.ink}
        T((b.inv?b.inv+' · ':'')+b.name,60,P.y,20,0,'left',680);T(b.status==='raised'?(bal<=0.5?'Paid':od?'Overdue':'Raised'):'Planned',760,P.y,20,od?1:0);T(b.due?dFmt(b.due):'-',960,P.y,20);
        T(k(b.amt),1280,P.y,20,0,'right');T(b.status==='raised'?k(got):'-',1480,P.y,20,0,'right');T(b.status==='raised'?k(bal):'-',1694,P.y,20,bal>0.5&&b.status==='raised'?1:0,'right');P.y+=38;
      });
    });
  }
  await pdfShow(P,'Nachiyar_Client_Collection_'+today().split('-').reverse().join('-')+'.pdf','Client-wise project collection','As on '+dFmt(today()),pcText(D));
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="cbpr"],[data-act="cbprd"]');if(!b)return;e.preventDefault();e.stopPropagation();pcPdf(b.dataset.act==='cbprd')},true);
