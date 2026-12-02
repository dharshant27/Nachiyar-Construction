/* ===== Quotations, message maker, templates ===== */
const quItems=r=>String(r.items||'').split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(a=>a[0]).map(a=>({d:a[0],q:a[1]===undefined||a[1]===''?1:num(a[1]),u:a[2]||'',r:num(a[3]||0)}));
const quTotal=r=>{const L=quItems(r),sub=L.reduce((s,i)=>s+i.q*i.r,0),gs=sub*num(r.gst)/100;return{L,sub,gs,tot:sub+gs}};
const QU_TERMS='1. 50% advance / stage-wise payment as agreed; balance on completion.\n2. Rates are for the scope listed above only; extra work will be charged separately after client approval.\n3. Material price changes beyond 30 days of this quotation may change the rate.\n4. Government fees, approvals, electricity / water connection charges are by the client unless stated.\n5. Work schedule starts after advance and site clearance.';
function quScopeTxt(r){
  const L=quItems(r);
  return 'Scope of work – '+(r.title||'')+(r.site?' ('+r.site+')':'')+'\n'+(L.length?L.map((i,k)=>(k+1)+'. '+i.d+(i.q&&i.u?' – '+f1(i.q,2)+' '+i.u:'')).join('\n'):'1. (add items first)')+'\n\nIncluded: labour and materials for the above items, site supervision, routine curing and cleaning of the work area.\nNot included: items not listed above, government fees, furniture and decorative items, changes requested after execution.\n\nவேலை நோக்கம்: மேலே குறிப்பிட்ட பணிகளுக்கான கூலி மற்றும் பொருட்கள். பட்டியலில் இல்லாத கூடுதல் பணிகள் தனியாக கணக்கிடப்படும்.';
}
function quWrap(P,s,x,maxW,z,b){const c=P.x;c.font=(b?'bold ':'')+z+'px Arial,"Noto Sans Tamil",sans-serif';String(s||'').split('\n').forEach(par=>{let ln='';par.split(' ').forEach(w=>{const t=ln?ln+' '+w:w;if(c.measureText(t).width>maxW&&ln){if(P.y>P.H-90)P.np();P.T(ln,x,P.y,z,b);P.y+=z+12;ln=w}else ln=t});if(P.y>P.H-90)P.np();P.T(ln,x,P.y,z,b);P.y+=z+12})}
async function quPdf(r){
  const P=Pdf(),W=P.W,t=quTotal(r),cp=S.cp||{};
  P.T((cp.name||'NACHIYAR CONSTRUCTION').toUpperCase(),W/2,P.y,42,1,'center');P.y+=34;
  const ad=[cp.addr,cp.phone&&'Ph: '+cp.phone,cp.gst&&'GSTIN: '+cp.gst].filter(Boolean).join('   |   ');if(ad){P.T(ad,W/2,P.y,22,0,'center',W-120);P.y+=18}
  P.L();P.y+=46;
  P.T('QUOTATION',60,P.y,36,1);P.T('Date: '+dFmt(rpDay(r.ts)||today()),W-60,P.y,24,0,'right');P.y+=40;
  P.T('To: '+(r.client||'-'),60,P.y,26,0,'left',700);P.T('Ref: '+quNo(r),W-60,P.y,24,0,'right');P.y+=36;
  P.T('Project: '+(r.title||'')+(r.site?'  |  Site: '+sD(r.site):''),60,P.y,26,0,'left',W-120);P.y+=34;
  if(r.valid){P.T('Valid till: '+dFmt(r.valid),60,P.y,24);P.y+=34}
  P.y+=8;P.L();P.y+=34;
  const hdr=()=>{P.T('#',60,P.y,22,1);P.T('Description',110,P.y,22,1);P.T('Qty',800,P.y,22,1,'right');P.T('Unit',815,P.y,22,1);P.T('Rate',1010,P.y,22,1,'right');P.T('Amount',W-60,P.y,22,1,'right');P.y+=14;P.L();P.y+=34};
  hdr();
  t.L.forEach((i,k)=>{if(P.y>P.H-140){P.np();hdr()}P.T(k+1,60,P.y,22);P.T(i.d,110,P.y,22,0,'left',620);P.T(f1(i.q,2),800,P.y,22,0,'right');P.T(i.u,815,P.y,22,0,'left',120);P.T(R(i.r),1010,P.y,22,0,'right');P.T(R(i.q*i.r),W-60,P.y,22,0,'right');P.y+=38});
  P.y+=4;P.L();P.y+=36;
  const tr=(a,b2,bold)=>{if(P.y>P.H-90)P.np();P.T(a,1010,P.y,24,bold,'right');P.T(b2,W-60,P.y,24,bold,'right');P.y+=38};
  tr('Sub-total',R(t.sub));if(num(r.gst)>0)tr('GST '+num(r.gst)+'%',R(t.gs));tr('TOTAL  Rs',R(t.tot),1);
  P.y+=20;
  const sc=(r.scope||'').trim()||quScopeTxt(r);
  if(P.y>P.H-200)P.np();P.T('Scope of work',60,P.y,26,1);P.y+=38;quWrap(P,sc,60,W-120,22);P.y+=16;
  if(P.y>P.H-200)P.np();P.T('Terms & conditions',60,P.y,26,1);P.y+=38;quWrap(P,(r.terms||'').trim()||QU_TERMS,60,W-120,22);
  if(P.y>P.H-220)P.np();P.y+=70;P.T('For '+(cp.name||'Nachiyar Construction'),60,P.y,24,1);P.T('Client acceptance (sign & date)',W-60,P.y,24,1,'right');
  await savePdf('Quotation_'+String(r.title||'quote').replace(/[^\w]+/g,'_').slice(0,30)+'.pdf',P);
}
function quWa(r){const t=quTotal(r);return '*'+((S.cp&&S.cp.name)||'Nachiyar Construction')+' – Quotation*\n'+(r.title||'')+(r.site?'\nSite: '+sD(r.site):'')+'\n\n'+t.L.slice(0,10).map(i=>'• '+i.d+' – '+f1(i.q,2)+' '+i.u+' × '+R(i.r)).join('\n')+(t.L.length>10?'\n… (+'+(t.L.length-10)+' more in the PDF)':'')+'\n\nSub-total: Rs '+R(t.sub)+(num(r.gst)>0?'\nGST '+num(r.gst)+'%: Rs '+R(t.gs):'')+'\n*Total: Rs '+R(t.tot)+'*'+(r.valid?'\nValid till: '+dFmt(r.valid):'')+'\n\nPlease reply *APPROVED* to confirm or tell us the changes you want.'}
function qdItemsText(){
  const a=QD.boq;if(!a)return'';const R0=QDR,mat=[['Cement',a.cem,'bag',R0.cem],['Sand / M-sand',a.sand,'cft',R0.sand],['Jelly 20 mm',a.jel,'cft',R0.jel],['TMT steel',a.stl,'kg',R0.stl],['Bricks',a.brk,'nos',R0.brk]].filter(r=>r[1]>0.001);
  const dir=[['Soil / murum filling',a.fill,'m³',R0.fill],['Excavation',a.exc,'m³',R0.exc],['Shuttering',a.shu,'sq.ft',R0.shu],['Waterproofing',a.wpf,'sq.ft',R0.wpf],['Floor finish / tiles',a.tile,'sq.ft',(a.finKey?R0[a.finKey]:R0.tile)],['Painting',a.paint,'sq.ft',R0.paint],['MS gate',a.gate,'sq.ft',R0.gate]].filter(r=>r[1]>0.001).concat((a.x||[]).filter(r=>r[1]>0.001).map(r=>[r[0],r[1],r[2],R0[r[3]]]));
  const m=mat.reduce((s,r)=>s+r[1]*r[3],0),d=dir.reduce((s,r)=>s+r[1]*r[3],0),lab=m*R0.lab/100,ct=(m+d+lab)*R0.cont/100;
  const q=r=>(r[2]==='nos'||r[2]==='bag'||r[2]==='no'||r[2]==='set')?Math.ceil(r[1]-1e-9):+(+r[1]).toFixed(2);
  return mat.concat(dir).map(r=>r[0]+' | '+q(r)+' | '+r[2]+' | '+Math.round(r[3]||0)).join('\n')+(lab>0?'\nLabour | 1 | lump | '+Math.round(lab):'')+'\nContingency | 1 | lump | '+Math.round(ct);
}
/* message maker */
const MG={k:'chase',po:'',site:'',lang:'both',ph:'',why:'',rev:'',upi:'',txt:''};
const MGK=[['chase','🚚 Chase delivery'],['pay','💰 Payment reminder'],['delay','⏱ Explain delay']];
function mgPOs(){return(S.po||[]).filter(p=>p.status==='approved').sort((a,b)=>(a.expected||'9').localeCompare(b.expected||'9'))}
function mgDelays(site){const T=today();return(S.pg||[]).filter(x=>x.t==='st'&&low(x.site)===low(site)&&!x.ae).map(x=>{let dl=0;if(x.as){if(x.pt&&T>x.pt)dl=dDays(x.pt,T)}else if(x.pf&&T>x.pf)dl=dDays(x.pf,T);return{n:x.n,pt:x.pt,pf:x.pf,dl,started:!!x.as}}).filter(x=>x.dl>0)}
function mgGen(){
  const co=(S.cp&&S.cp.name)||'Nachiyar Construction',L=MG.lang,T=(ta,en)=>L==='ta'?ta:L==='en'?en:ta+'\n\n'+en;
  if(MG.k==='chase'){const p=(S.po||[]).find(x=>x.no===MG.po);if(!p)return'';
    const it=(p.items||[]).filter(i=>i.n||i.name).map(i=>'• '+(i.n||i.name)+' '+(i.q||'')+' '+(i.u||'')).join('\n'),od=p.expected&&p.expected<today();
    return T('வணக்கம் '+(p.vendor||'')+' அவர்களே,\n'+co+' – ஆர்டர் '+p.no+' ('+(p.site||'')+')\n'+it+'\n'+(p.expected?'எதிர்பார்த்த தேதி: '+dFmt(p.expected)+(od?' (தாமதம்)':''):'')+'\nஇந்த பொருட்கள் எப்போது வந்து சேரும்? இன்றே உறுதியான நேரத்தை தெரிவிக்கவும். நன்றி.','Hello '+(p.vendor||'')+',\n'+co+' – Order '+p.no+' (Site: '+(p.site||'')+')\n'+it+'\n'+(p.expected?'Expected: '+dFmt(p.expected)+(od?' (overdue)':''):'')+'\nPlease confirm today when this material will reach the site. Thank you.')}
  if(MG.k==='pay'){const s=MG.site;if(!s)return'';const bl=cbBills(s).filter(b=>b.status==='raised'&&num(b.amt)-cbRec(b)>0.5);if(!bl.length)return'';
    const tot=bl.reduce((a,b)=>a+num(b.amt)-cbRec(b),0),ln=bl.map(b=>'• '+b.name+': Rs '+R(num(b.amt)-cbRec(b))+(b.due?' (due '+dFmt(b.due)+(b.due<today()?' – overdue':'')+')':'')).join('\n');
    return T('வணக்கம்,\n'+co+' – '+s+' கட்டுமானம்\nபின்வரும் பில் தொகை நிலுவையில் உள்ளது:\n'+ln+'\nமொத்தம் நிலுவை: Rs '+R(tot)+(MG.upi?'\nபணம் செலுத்த: '+MG.upi:'')+'\nதயவுசெய்து விரைவில் செலுத்தவும். செலுத்தியிருந்தால் விவரம் தெரிவிக்கவும். நன்றி.','Hello,\n'+co+' – '+s+'\nThe following stage bill amount is pending:\n'+ln+'\nTotal outstanding: Rs '+R(tot)+(MG.upi?'\nPay to: '+MG.upi:'')+'\nKindly arrange the payment at the earliest. If already paid, please share the details. Thank you.')}
  if(MG.k==='delay'){const s=MG.site;if(!s)return'';const d=mgDelays(s);if(!d.length)return'';
    const ln=d.map(x=>'• '+x.n+' – '+x.dl+' day(s) '+(x.started?'behind planned finish ('+dFmt(x.pt)+')':'late start (planned '+dFmt(x.pf)+')')).join('\n'),why=MG.why||'(reason)',rev=MG.rev?dFmt(MG.rev):'';
    return T('வணக்கம்,\n'+s+' – வேலை முன்னேற்ற தகவல்\nதிட்டமிட்டதை விட பின்வரும் வேலைகள் தாமதமாக உள்ளன:\n'+ln+'\nகாரணம்: '+why+(rev?'\nபுதிய இலக்கு தேதி: '+rev:'')+'\nநேரத்தை ஈடு செய்ய தேவையான நடவடிக்கை எடுக்கிறோம். தொடர்ந்து தகவல் தெரிவிப்போம். – '+co,'Hello,\nProgress update – '+s+'\nThe following stages are behind the plan:\n'+ln+'\nReason: '+why+(rev?'\nRevised target date: '+rev:'')+'\nWe are taking steps to recover the time and will keep you updated. – '+co)}
  return'';
}
function vMsgs(){
  const sites=siteNames(),cs=sites.slice();
  if(MG.k==='chase'&&!MG.po){const p=mgPOs()[0];MG.po=p?p.no:''}
  if(MG.k!=='chase'&&!MG.site)MG.site=sites[0]||'';
  if(!MG.txtLock)MG.txt=mgGen();
  let h='<div class="card"><b>✉️ Message maker</b><div class="mu">Pick the message type – it is filled from your PO, billing and progress data. Edit the text, then send on WhatsApp.</div><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">'+MGK.map(k=>'<button '+(MG.k===k[0]?'class="p" ':'')+'data-act="xmkk" data-k="'+k[0]+'" style="flex:0;white-space:nowrap">'+k[1]+'</button>').join('')+'<button data-act="tab" data-t="tmpl" style="flex:0;white-space:nowrap">📋 Saved templates</button></div></div>';
  h+='<div class="card">';
  if(MG.k==='chase'){const l=mgPOs();h+=l.length?'<label>Open order (not yet received)</label><select data-mg="po">'+l.map(p=>'<option value="'+E(p.no)+'"'+(p.no===MG.po?' selected':'')+'>'+E(p.no+' · '+p.vendor+' · '+p.site+(p.expected?' · due '+p.expected:''))+'</option>').join('')+'</select>':'<div class="mu">No open purchase orders waiting for delivery.</div>'}
  else{h+='<label>Site</label><select data-mg="site">'+sites.map(n=>'<option value="'+E(n)+'"'+(n===MG.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select>';
    if(MG.k==='pay')h+='<label>Pay to (UPI / bank – optional)</label><input data-mg="upi" value="'+E(MG.upi)+'" placeholder="e.g. 98xxxxxx10@upi">';
    if(MG.k==='delay'){const d=mgDelays(MG.site);h+='<div class="mu" style="margin-top:6px">'+(d.length?d.length+' delayed stage(s) found':'No delayed stage for this site in Progress.')+'</div><label>Reason</label><select data-mg="why"><option value="">— choose —</option>'+['Heavy rain','Labour shortage','Material delivery delay','Waiting for client decision / approval','Design / drawing change','Payment pending','Government / approval delay','Power / water problem'].map(x=>'<option'+(MG.why===x?' selected':'')+'>'+x+'</option>').join('')+'</select><label>Revised target date (optional)</label><input type="date" data-mg="rev" value="'+E(MG.rev)+'">'}}
  h+='<label>Language</label><select data-mg="lang"><option value="both"'+(MG.lang==='both'?' selected':'')+'>Tamil + English</option><option value="ta"'+(MG.lang==='ta'?' selected':'')+'>Tamil</option><option value="en"'+(MG.lang==='en'?' selected':'')+'>English</option></select>';
  if(MG.k!=='chase')h+='<label>Client WhatsApp number (optional)</label><input data-mg="ph" inputmode="tel" value="'+E(MG.ph)+'">';
  h+='</div><div class="card"><label>Message (you can edit)</label><textarea id="mg_t" rows="11" style="width:100%">'+E(MG.txt)+'</textarea><div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="p" data-act="xmkwa">📲 WhatsApp</button><button data-act="xmkem">✉️ E-mail</button><button data-act="xmkcp">📋 Copy</button><button data-act="xmksv">💾 Save as template</button>'+(S.smp?'<button data-act="xmkai">✨ Polish with AI</button>':'')+'<button data-act="xmkre">↻ Refill</button></div></div>';
  $('#view').innerHTML=h;
}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.mg===undefined||S.tab!=='msgs')return;MG[t.dataset.mg]=t.value;MG.txtLock=false;vMsgs()});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='mg_t'&&S.tab==='msgs'){MG.txt=t.value;MG.txtLock=true}});
async function xmkAct(a,b){
  if(a==='xmkk'){MG.k=b.dataset.k;MG.txtLock=false;MG.po='';MG.site='';vMsgs();return}
  if(a==='xmkre'){MG.txtLock=false;vMsgs();return}
  const ta=$('#mg_t'),tx=ta?ta.value:MG.txt;
  if(a==='xmkwa'){let w='';if(MG.k==='chase'){const p=(S.po||[]).find(x=>x.no===MG.po);w=intl(p&&p.phone)}else w=intl(MG.ph);window.open('https://wa.me/'+w+'?text='+encodeURIComponent(tx),'_blank');return}
  if(a==='xmkem'){const sub={chase:'Delivery status – '+MG.po,pay:'Payment reminder – '+(MG.site||''),delay:'Progress update – '+(MG.site||'')}[MG.k]||'Message',t=tx.replace(/\*/g,'');mailDlg('',sub,t+'\n\nRegards,\n'+chMe()+'\n'+((S.cp&&S.cp.name)||'Nachiyar Construction'),'Done');return}
  if(a==='xmkcp'){try{await navigator.clipboard.writeText(tx);note('Copied')}catch(e){ta&&ta.select();note('Select the text and copy',1)}return}
  if(a==='xmksv'){const v=await dlg('<b>Save as template</b><label>Title</label><input placeholder="e.g. Rain delay – client">');if(!v||!v[0])return;const id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);try{await S.db.collection('rg_tmpl').doc(id).set({id,title:v[0],cat:'Client message',body:tx,status:'active',by:S.me.id,byName:chMe(),ts:Date.now(),trail:[]});note('Saved in templates')}catch(e){note('Could not save: '+(e.code||e.message),1)}return}
  if(a==='xmkai'){const o=await aiCall(sm=>sm('Rewrite this construction-company WhatsApp message to sound polite, clear and professional. Keep every number, date, name and the same language(s). Keep it short. Return only the message text.\n\n'+tx,{cache:false}));if(o&&o.text){MG.txt=o.text;MG.txtLock=true;vMsgs()}return}
  if(a==='xmkqd'){if(!QD.boq)return note('Draw a design first',1);const id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),nm=(QD.last&&QD.last.name)||'design';try{await S.db.collection('rg_quot').doc(id).set({id,title:'Quotation – '+nm,site:'',client:'',phone:'',items:qdItemsText(),gst:0,scope:'',terms:'',valid:'',status:'draft',by:S.me.id,byName:chMe(),ts:Date.now(),trail:[]});note('Quotation draft created');go('quot')}catch(e){note('Could not save: '+(e.code||e.message),1)}return}
}

