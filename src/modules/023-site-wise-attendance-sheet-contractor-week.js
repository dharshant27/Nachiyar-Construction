/* ===== Site-wise attendance sheet (contractor, week) ===== */
function lbAttData(con,W,site){
  const k=lcK(con),end=addDays(W,6),days=[];for(let i=0;i<7;i++)days.push(addDays(W,i));
  const types={},dayT={},oth=[];let any=false;
  (S.ls||[]).forEach(d=>{if(d.date<W||d.date>end||d.site!==site)return;const dc=shCon(d);
    (d.rows||[]).forEach(r=>{if(lcK(dc||r.c)!==k)return;const n=num(r.n);if(!n)return;any=true;const t=types[r.t]=types[r.t]||{n:{},a:0,tn:0};t.n[d.date]=(t.n[d.date]||0)+n;t.tn+=n;t.a+=n*num(r.r);const q=dayT[d.date]=dayT[d.date]||{n:0,a:0};q.n+=n;q.a+=n*num(r.r)});
    if(lcK(dc)===k)[...(d.oth||[]).map(x=>({x,k:'Expense'})),...(d.rent||[]).map(x=>({x,k:'Rental'}))].forEach(o=>{if(num(o.x.a)>0)oth.push({d:d.date,t:(o.x.d||o.k),a:num(o.x.a),p:true})})});
  const wages=Object.values(types).reduce((t,v)=>t+v.a,0),heads=Object.values(types).reduce((t,v)=>t+v.tn,0),addP=oth.filter(o=>o.p).reduce((t,o)=>t+o.a,0),addN=oth.filter(o=>!o.p).reduce((t,o)=>t+o.a,0);
  oth.sort((a,b)=>a.d.localeCompare(b.d));
  return{site,days,types,dayT,oth,wages,heads,addP,addN,total:wages+addP,any,agr:agrOf(con,site)||null}
}
function lbAttSites(con,W){return lbCtWeek(con,W).sites.map(s=>s.site)}
const TA_M=['ஜன','பிப்','மார்','ஏப்','மே','ஜூன்','ஜூலை','ஆக','செப்','அக்','நவ','டிச'],TA_D=['ஞாயி','திங்','செவ்','புத','வியா','வெள்','சனி'],TA_W={Mason:'கொத்தனார்',Helper:'சித்தாள்',Male:'ஆண்',Female:'பெண்','Bar bender':'கம்பி கட்டுபவர்',Centering:'சென்டரிங்',Carpenter:'தச்சர்',Electrician:'எலக்ட்ரீசியன்',Plumber:'பிளம்பர்',Painter:'பெயிண்டர்','Daily wage (other)':'தினக்கூலி (மற்றவை)'},TA_PM={stage:'கட்டம் வாரியாக பணம்',ask:'வாரம் தோறும் கேட்கும் தொகை',att:'தினசரி வருகை – வாரச் சம்பளம்'},TA_MODE={Cash:'ரொக்கம்',Bank:'வங்கி',Cheque:'காசோலை'};
const taType=t=>{const q=shortT(t);return q.split(' – ').map(w=>TA_W[w]||w).join(' – ').replace(/^(.+)$/,m=>TA_W[q]||m)};
const taDate=d=>{const x=String(d||'').slice(0,10).split('-');return x.length===3?(+x[2])+' '+TA_M[+x[1]-1]:String(d||'')};
async function lbAttPdf(con,site,lang){
  try{const ta=lang!=='en',W=S.lab.week,end=addDays(W,6),list=site?[site]:lbAttSites(con,W);
    if(!list.length)return note('No site work for this contractor in this week',1);
    note(ta?'தயாராகிறது…':'Making attendance sheet…');
    const t=(en,tm)=>ta?tm:en,df=d=>ta?taDate(d):dmy(d),RS=ta?'₹ ':'Rs ',tn=n=>ta?taType(n):shortT(n),pmn=c=>ta?TA_PM[ctPm(c)]:CTPM[ctPm(c)],md=m=>ta?(TA_MODE[m]||m):m;
    const P=Pdf(),Wd=P.W,T=(s,px,py,z,b,a,m)=>P.T(s,px,py,z,b,a,m),c=S.cp||{},k=v=>R(v).replace(/\.00$/,''),ds=conDes(con),WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const DX=i=>318+i*68,XT=872,XR=1032,XA=Wd-60;
    list.forEach((st,si)=>{
      if(si>0)P.np();
      const a=lbAttData(con,W,st);
      T(c.name||'Nachiyar Construction',60,P.y+10,44,1,'left',1120);P.y+=46;T(t('ATTENDANCE SHEET','வருகைப் பதிவேடு'),60,P.y,28,1);P.y+=18;P.L();P.y+=46;
      T(t('Contractor','ஒப்பந்ததாரர்'),60,P.y,23,0);T(con+(ds?'  ('+ds+')':''),260,P.y,28,1,'left',920);P.y+=40;
      T(t('Site','வேலை இடம்'),60,P.y,23,0);T(sD(st),260,P.y,26,1,'left',920);P.y+=40;
      T(t('Week','வாரம்'),60,P.y,23,0);T(df(W)+' – '+df(end),260,P.y,26,1);P.y+=26;P.L();P.y+=40;
      T(t('Labour','ஆட்கள்'),60,P.y,22,1);a.days.forEach((d,i)=>{const w=new Date(d+'T00:00:00').getDay();T(ta?TA_D[w]:WD[w],DX(i),P.y,ta?18:19,1,'right')});T(t('Total','மொத்தம்'),XT,P.y,ta?19:22,1,'right');T(t('Rate','கூலி'),XR,P.y,22,1,'right');T(t('Amount','தொகை'),XA,P.y,22,1,'right');P.y+=26;
      a.days.forEach((d,i)=>T(df(d),DX(i),P.y,15,0,'right'));P.y+=12;P.L();P.y+=36;
      Object.entries(a.types).forEach(([ty,v])=>{if(P.y>P.H-420)P.np();T(tn(ty),60,P.y,ta?20:22,0,'left',232);a.days.forEach((d,i)=>{T(v.n[d]?k(v.n[d]):'-',DX(i),P.y,22,0,'right')});T(k(v.tn),XT,P.y,22,1,'right');T(k(v.a/v.tn),XR,P.y,22,0,'right');T(k(v.a),XA,P.y,22,0,'right');P.y+=36});
      P.y+=2;P.L();P.y+=34;
      T(t('Day total (labour)','நாள் ஆட்கள்'),60,P.y,21,1,'left',250);a.days.forEach((d,i)=>{const q=a.dayT[d];T(q?k(q.n):'-',DX(i),P.y,22,1,'right')});T(k(a.heads),XT,P.y,22,1,'right');T(k(a.wages),XA,P.y,24,1,'right');P.y+=32;
      T(t('Day wages (Rs)','நாள் கூலி (₹)'),60,P.y,20,0,'left',250);a.days.forEach((d,i)=>{const q=a.dayT[d];T(q?k(q.a):'-',DX(i),P.y,17,0,'right')});P.y+=14;P.L();P.y+=44;
      if(a.oth.length){T(t('Add-on expenses','கூடுதல் செலவுகள் (டீ, இயந்திரம் முதலியன)'),60,P.y,26,1,'left',1120);P.y+=38;
        a.oth.forEach(o=>{if(P.y>P.H-300)P.np();T(df(o.d)+' · '+o.t,60,P.y,22,0,'left',900);T(RS+k(o.a),XA,P.y,22,0,'right');P.y+=33});
        P.y+=6;P.L();P.y+=38}
      if(P.y>P.H-300)P.np();
      if(a.agr){const kk=ctCalc(a.agr);
        [[t('Attendance wages (record only – '+k(a.heads)+' man-days)','வருகை கூலி (பதிவுக்காக மட்டும் – '+k(a.heads)+' ஆள்-நாட்கள்)'),a.wages]].concat(a.addP+a.addN?[[t("Add-on expenses (contractor's own, within agreement)",'கூடுதல் செலவுகள் (ஒப்பந்தத்துக்குள்)'),a.addP+a.addN]]:[]).forEach(r=>{T(r[0],200,P.y,22,0,'left',780);T(RS+k(r[1]),XA,P.y,22,0,'right');P.y+=36});
        P.y+=6;P.L();P.y+=40;T(t('AGREEMENT – ','ஒப்பந்தம் – ')+pmn(a.agr),60,P.y,25,1,'left',1120);P.y+=40;
        [[t('Agreement value','ஒப்பந்த மதிப்பு')+(kk.adj?t(' (incl. extras)',' (கூடுதல் வேலை உட்பட)'):''),kk.payable],[t('Paid to date at this site','இந்த இடத்தில் இதுவரை கொடுத்தது'),kk.paid]].forEach(r=>{T(r[0],200,P.y,24,0,'left',780);T(RS+k(r[1]),XA,P.y,24,0,'right');P.y+=38});
        T(kk.balance<0?t('EXCESS PAID','அதிகம் கொடுத்தது'):t('BALANCE UNDER AGREEMENT','ஒப்பந்த மீதித் தொகை'),200,P.y,26,1,'left',780);T(RS+k(Math.abs(kk.balance)),XA,P.y,30,1,'right');P.y+=46}
      else{
      [[t('Labour wages ('+k(a.heads)+' man-days)','ஆள் கூலி ('+k(a.heads)+' ஆள்-நாட்கள்)'),a.wages]].concat(a.addP?[[t('Add-ons payable to contractor','கூடுதல் செலவுகள்'),a.addP]]:[]).forEach(r=>{T(r[0],480,P.y,24,0,'left',560);T(RS+k(r[1]),XA,P.y,24,0,'right');P.y+=38});
      T(t('SITE TOTAL','இந்த இடத்தின் மொத்தம்'),480,P.y,28,1,'left',560);T(RS+k(a.total),XA,P.y,30,1,'right');P.y+=46}
      T(t('Contractor signature','ஒப்பந்ததாரர் கையொப்பம்'),60,P.H-90,24,0);T(t('Authorized signature','அங்கீகரித்தவர் கையொப்பம்'),Wd-60,P.H-90,24,0,'right');
    });
    if(!site){const x=lbCtWeek(con,W),rows=list.map(st=>lbAttData(con,W,st));
      P.np();T(c.name||'Nachiyar Construction',60,P.y+10,44,1,'left',1120);P.y+=46;T(t('WEEKLY ACCOUNT STATEMENT','வாரக் கணக்கு அறிக்கை'),60,P.y,28,1);P.y+=18;P.L();P.y+=46;
      T(t('Contractor','ஒப்பந்ததாரர்'),60,P.y,23,0);T(con+(ds?'  ('+ds+')':''),260,P.y,28,1,'left',920);P.y+=40;T(t('Week','வாரம்'),60,P.y,23,0);T(df(W)+' – '+df(end),260,P.y,26,1);P.y+=26;P.L();P.y+=40;
      T(t('Site','வேலை இடம்'),60,P.y,22,1);T(t('Man-days','ஆள்-நாட்கள்'),760,P.y,21,1,'right');T(t('Wages','கூலி'),950,P.y,22,1,'right');T(t('Add-ons','கூடுதல்'),1070,P.y,22,1,'right');T(t('Total','மொத்தம்'),XA,P.y,22,1,'right');P.y+=14;P.L();P.y+=36;
      rows.forEach(a=>{if(a.agr){T(sD(a.site)+t(' (agreement)',' (ஒப்பந்தம்)'),60,P.y,22,0,'left',620);T(k(a.heads),760,P.y,22,0,'right');T(t('record','பதிவு'),950,P.y,20,0,'right');T('-',1070,P.y,22,0,'right');T('-',XA,P.y,22,0,'right');P.y+=38;return}T(sD(a.site),60,P.y,22,0,'left',620);T(k(a.heads),760,P.y,22,0,'right');T(k(a.wages),950,P.y,22,0,'right');T(a.addP+a.addN?k(a.addP+a.addN):'-',1070,P.y,22,0,'right');T(k(a.total),XA,P.y,22,1,'right');P.y+=38});
      P.y+=2;P.L();P.y+=40;T(t('Total – all sites','மொத்தம் – எல்லா இடங்களும்'),60,P.y,24,1,'left',620);T(k(x.heads),760,P.y,24,1,'right');T(k(x.wages),950,P.y,24,1,'right');T(k(x.add),1070,P.y,24,1,'right');T(k(x.wages+x.add),XA,P.y,26,1,'right');P.y+=64;
      T(t('ACCOUNT','கணக்கு'),60,P.y,26,1);P.y+=14;P.L();P.y+=42;
      [[t('Total earned (all sites)','மொத்த கூலி (எல்லா இடங்களும்)'),k(x.wages+x.add)]].concat(x.prev?[[x.prev>0?t('Add: Previous balance','சேர்: முந்தைய பாக்கி'):t('Less: Previous advance carried','கழி: முந்தைய முன்பணம்'),(x.prev>0?'+ ':'- ')+k(Math.abs(x.prev))]]:[]).concat([[t('Less: Advance taken this week','கழி: இந்த வாரம் வாங்கிய முன்பணம்'),'- '+k(x.adv)],[t('Less: Already paid','கழி: ஏற்கனவே கொடுத்தது'),'- '+k(x.paid)]]).forEach(r=>{T(r[0],60,P.y,26,0,'left',900);T(RS+r[1],XA,P.y,26,0,'right');P.y+=42});
      P.y+=4;P.L();P.y+=46;T(x.due>=0?t('BALANCE TO BE PAID TO CONTRACTOR','கொடுக்க வேண்டிய பாக்கித் தொகை'):t('EXCESS ADVANCE – TO BE RECOVERED','அதிகமாக வாங்கிய முன்பணம் (அடுத்த முறை கழிக்கப்படும்)'),60,P.y,x.due>=0?28:25,1,'left',880);T(RS+k(Math.abs(x.due)),XA,P.y,32,1,'right');P.y+=60;
      if(x.advs.length){P.L();P.y+=40;T(t('Advance details','முன்பணம் விவரம்'),60,P.y,24,1);P.y+=38;
        x.advs.forEach(q=>{T(df(q.d)+' · '+md(q.m)+' · '+t('given at ','கொடுத்த இடம்: ')+sD(q.site),60,P.y,21,0,'left',900);T(RS+k(q.a),XA,P.y,21,0,'right');P.y+=33});
        T(t('Advance is adjusted once against the total of all sites.','முன்பணம் எல்லா இடங்களின் மொத்த கூலியிலிருந்து ஒரே முறை கழிக்கப்படுகிறது.'),60,P.y,19,0,'left',1120);P.y+=34}
      else{T(t('No advance taken this week.','இந்த வாரம் முன்பணம் இல்லை.'),60,P.y,21,0);P.y+=34}
      if(x.agrs.length){P.y+=10;P.L();P.y+=40;T(t('Agreement sites – payments & balance','ஒப்பந்த இடங்கள் – கொடுத்தது & மீதி'),60,P.y,24,1,'left',1120);P.y+=38;
        x.agrs.forEach(g=>{const lim=num(g.c.limit);T(sD(g.c.site)+' · '+pmn(g.c),60,P.y,21,1,'left',1120);P.y+=32;
          T(t('Value ','மதிப்பு ')+RS+k(g.k.payable)+'  ·  '+t('This week ','இந்த வாரம் ')+RS+k(g.wk)+(lim>0?'  ·  '+t('Weekly limit ','வார வரம்பு ')+RS+k(lim):'')+'  ·  '+t('Paid to date ','இதுவரை ')+RS+k(g.k.paid),90,P.y,20,0,'left',1090);P.y+=30;
          T(g.k.balance<0?t('Excess paid (to adjust) ','அதிகம் கொடுத்தது ')+RS+k(-g.k.balance):t('Balance under agreement ','ஒப்பந்த மீதி ')+RS+k(g.k.balance),90,P.y,22,1,'left',1090);P.y+=42})}
      if(x.pays.length){P.y+=10;P.L();P.y+=40;T(t('Payments made','கொடுத்த தொகைகள்'),60,P.y,24,1);P.y+=38;x.pays.forEach(q=>{if(P.y>P.H-200)P.np();T(df(q.date)+' · '+md(q.mode||'')+(q.ref?' · '+q.ref:''),60,P.y,21,0,'left',900);T(RS+k(q.amt),XA,P.y,21,0,'right');P.y+=33})}
      T(t('Contractor signature','ஒப்பந்ததாரர் கையொப்பம்'),60,P.H-90,24,0);T(t('Authorized signature','அங்கீகரித்தவர் கையொப்பம்'),Wd-60,P.H-90,24,0,'right')}
    const tx0=lbCtWeek(con,W);
    const tx=list.map(st=>{const a=lbAttData(con,W,st);return '*'+st+'*\n'+Object.entries(a.types).map(([ty,v])=>tn(ty)+': '+k(v.tn)+' × '+k(v.a/v.tn)+' = '+RS+k(v.a)).join('\n')+'\n'+t('Labour: ','ஆட்கள்: ')+k(a.heads)+t(' man-days = ',' ஆள்-நாட்கள் = ')+RS+k(a.wages)+(a.oth.length?'\n'+t('Add-ons: ','கூடுதல் செலவு: ')+a.oth.map(o=>o.t+' '+k(o.a)).join(', ')+' = '+RS+k(a.addP+a.addN):'')+'\n*'+t('Site total: ','இடத்தின் மொத்தம்: ')+RS+k(a.total)+'*'}).join('\n\n')+(site?'':'\n\n*'+t('TOTAL (all sites): ','மொத்தம் (எல்லா இடங்களும்): ')+RS+k(tx0.wages+tx0.add)+'*'+(tx0.prev?'\n'+t('Previous balance: ','முந்தைய பாக்கி: ')+RS+k(tx0.prev):'')+'\n'+t('Advance: ','முன்பணம்: ')+RS+k(tx0.adv)+(tx0.advs.length?' ('+tx0.advs.map(q=>df(q.d)+' '+md(q.m)+' '+k(q.a)).join(', ')+')':'')+'\n'+t('Paid: ','கொடுத்தது: ')+RS+k(tx0.paid)+'\n*'+(tx0.due>=0?t('Balance to pay: ','கொடுக்க வேண்டிய பாக்கி: '):t('Excess advance: ','அதிக முன்பணம்: '))+RS+k(Math.abs(tx0.due))+'*'+tx0.agrs.map(g=>'\n\n*'+t('Agreement – ','ஒப்பந்தம் – ')+g.c.site+'*\n'+t('Value ','மதிப்பு ')+RS+k(g.k.payable)+' · '+t('Paid this week ','இந்த வாரம் ')+RS+k(g.wk)+' · '+t('Paid to date ','இதுவரை ')+RS+k(g.k.paid)+'\n'+(g.k.balance<0?t('Excess paid ','அதிகம் கொடுத்தது ')+RS+k(-g.k.balance):t('Balance ','மீதி ')+RS+k(g.k.balance))).join(''));
    await pdfShow(P,'Attendance_'+(ta?'TA_':'')+low(con).replace(/\W+/g,'_')+'_'+(site?low(site).replace(/\W+/g,'_')+'_':'all_sites_')+W+'.pdf',t('Attendance – ','வருகைப் பதிவேடு – ')+con,(site||list.length+t(' site(s)',' இடங்கள்'))+' · '+df(W)+' – '+df(end),(c.name||'Nachiyar Construction')+'\n'+t('Attendance – ','வருகைப் பதிவேடு – ')+con+'\n'+t('Week ','வாரம் ')+df(W)+' – '+df(end)+'\n\n'+tx);
  }catch(e){note('Could not make attendance sheet: '+(e.message||e.code),1)}
}
async function pdfShow(P,nm,title,sub,wa){
  const blob=await P.blob();
  const dl=async()=>{if(!S.dl)return note('Download not available in this view',1);try{await S.dl.save({filename:nm,data:blob});note('PDF saved: '+nm)}catch(e){if(e.code!=='declined')note('PDF failed: '+(e.code||e.message),1)}};
  pdfView(title,sub,async()=>new Uint8Array(await blob.arrayBuffer()),dl);
  setTimeout(()=>{const ov=[...document.querySelectorAll('.ov')].pop(),d=ov&&ov.querySelector('#pv_d');if(!d)return;
    const sh=document.createElement('button'),pr=document.createElement('button'),wb=document.createElement('button');sh.textContent='📲 Share';pr.textContent='🖨 Print';wb.textContent='💬 WhatsApp text';[sh,pr].concat(wa?[wb]:[]).forEach(b=>{b.style.cssText='flex:0;white-space:nowrap;min-height:36px';d.after(b)});
    wb.onclick=()=>{const q=showHtml('<b>💬 WhatsApp message</b><div class="mu" style="margin-top:4px">Check the text, open WhatsApp and choose the person. To send the PDF too, tap ⬇ Save first, then attach it in WhatsApp.</div><textarea id="pw_ta" rows="10" style="width:100%;margin-top:8px">'+E(wa)+'</textarea><a id="pw_wa" class="btn" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(wa)+'" style="display:block;text-align:center;margin-top:8px;padding:10px;border:1px solid var(--ln);border-radius:10px">💬 Open WhatsApp</a>');const t=document.querySelector('#pw_ta');if(t)t.oninput=()=>{document.querySelector('#pw_wa').href='https://wa.me/?text='+encodeURIComponent(t.value)}};
    sh.onclick=async()=>{try{const f=new File([blob],nm,{type:'application/pdf'});if(!(navigator.canShare&&navigator.canShare({files:[f]})))throw 0;await navigator.share({files:[f],title:nm})}catch(e){if(e&&e.name==='AbortError')return;await dl();note('Direct share is blocked in this view. PDF saved – open it from Files/Downloads and share to WhatsApp, or use 💬 WhatsApp text.',1)}};
    pr.onclick=()=>{try{const u=URL.createObjectURL(blob),f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';f.onload=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){note('Print not available here – Save the PDF and print it',1)}};f.src=u;document.body.appendChild(f);setTimeout(()=>{f.remove();URL.revokeObjectURL(u)},120000)}catch(e){note('Print not available here – Save the PDF and print it',1)}};
  },60);
}

