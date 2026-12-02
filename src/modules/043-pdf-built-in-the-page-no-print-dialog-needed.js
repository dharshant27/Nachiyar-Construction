/* ================= PDF (built in the page – no print dialog needed) ================= */
const PBR={navy:'#14274e',gold:'#b8892b',tint:'#f4ecd9',ink:'#111',grey:'#6b7280'};
function Pdf(land,plain){
  const W=land?1754:1240,H=land?1240:1754,pw=land?842:595,ph=land?595:842,pg=[];
  const P={W,H,y:0,x:null,
    np(){const c=document.createElement('canvas');c.width=W;c.height=H;const x=P.x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);
      if(!plain){
        x.save();x.globalAlpha=.045;x.fillStyle=PBR.navy;x.translate(W/2,H/2);x.rotate(-.6);x.font='bold '+(land?190:170)+'px Arial,sans-serif';x.textAlign='center';x.fillText('NACHIYAR',0,60);x.restore();
        x.fillStyle=PBR.navy;x.fillRect(0,0,W,18);x.fillStyle=PBR.gold;x.fillRect(0,18,W,6);
      }
      x.fillStyle=PBR.ink;pg.push(c);P.y=70},
    T(s,px,py,z,b,al,mw){const x=P.x;
      if(!plain){
        if(b&&al!=='right'&&/^(GRAND TOTAL|OVERALL BALANCE|BALANCE|MAIN WORK VALUE|QUOTATION TOTAL|ADD-ON TOTAL|NET PAYABLE|TOTAL)\b/i.test(String(s))){const bx=Math.max(40,px-16);x.fillStyle=PBR.tint;x.fillRect(bx,py-z-4,W-bx-44,z+22);x.fillStyle=PBR.gold;x.fillRect(bx,py-z-4,5,z+22)}
        x.fillStyle=b?PBR.navy:PBR.ink;
      }
      x.font=(b?'bold ':'')+z+'px Arial,"Noto Sans Tamil",sans-serif';x.textAlign='left';s=String(s==null?'':s);if(mw)while(s.length>1&&x.measureText(s).width>mw)s=s.slice(0,-2)+'…';let qx=px;if(al==='right')qx=px-x.measureText(s).width;else if(al==='center')qx=px-x.measureText(s).width/2;x.fillText(s,qx,py);if(!plain)x.fillStyle=PBR.ink},
    L(){const x=P.x;if(!plain){x.fillStyle=PBR.gold;x.fillRect(60,P.y,W-120,3);x.fillStyle=PBR.ink}else x.fillRect(60,P.y,W-120,2)},
    fin(){
      if(plain||P.done)return;P.done=1;const n=pg.length,cp=(typeof S!=='undefined'&&S.cp)||{};
      let h=0;try{const d=pg[0].getContext('2d').getImageData(60,60,Math.min(1100,W-120),260).data;for(let i=0;i<d.length;i+=37)h=(h*31+d[i])>>>0}catch(e){}
      const id='NC-'+h.toString(36).toUpperCase().padStart(6,'0').slice(-6);P.docId=id;
      pg.forEach((c,i)=>{const x=c.getContext('2d');x.textAlign='left';
        if(land){x.fillStyle=PBR.grey;x.font='16px Arial,sans-serif';const t='Doc ID '+id+'  ·  Page '+(i+1)+' of '+n;x.fillText(t,W-60-x.measureText(t).width,H-16);return}
        x.fillStyle=PBR.gold;x.fillRect(60,H-78,W-120,3);
        x.fillStyle=PBR.navy;x.beginPath();x.arc(92,H-40,22,0,7);x.fill();x.fillStyle='#fff';x.font='bold 26px Arial,sans-serif';x.textAlign='center';x.fillText('N',92,H-31);x.textAlign='left';
        x.fillStyle=PBR.navy;x.font='bold 20px Arial,sans-serif';x.fillText((cp.name||'Nachiyar Construction'),130,H-44);
        x.fillStyle=PBR.grey;x.font='17px Arial,sans-serif';x.fillText([cp.addr||'Madurai',cp.phone&&'Ph: '+cp.phone].filter(Boolean).join('  ·  ')+'  ·  Computer generated document',130,H-20,W-520);
        x.textAlign='right';x.fillStyle=PBR.navy;x.font='bold 20px Arial,sans-serif';x.fillText('Page '+(i+1)+' of '+n,W-60,H-44);x.fillStyle=PBR.grey;x.font='17px Arial,sans-serif';x.fillText('Doc ID '+id,W-60,H-20);x.textAlign='left'});
    },
    async blob(){
      P.fin();
      const jp=await Promise.all(pg.map(c=>new Promise(r=>c.toBlob(b=>b.arrayBuffer().then(a=>r(new Uint8Array(a))),'image/jpeg',.9))));
      const enc=new TextEncoder(),parts=[],off=[];let len=0;
      const push=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
      const ob=(n,fn)=>{off[n]=len;push(n+' 0 obj\n');fn();push('\nendobj\n')};
      const n=jp.length;
      push('%PDF-1.4\n');
      ob(1,()=>push('<</Type/Catalog/Pages 2 0 R>>'));
      ob(2,()=>push('<</Type/Pages/Count '+n+'/Kids['+jp.map((_,i)=>(3+3*i)+' 0 R').join(' ')+']>>'));
      jp.forEach((j,i)=>{
        const p=3+3*i,cs='q '+pw+' 0 0 '+ph+' 0 0 cm /I Do Q';
        ob(p,()=>push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+pw+' '+ph+']/Resources<</XObject<</I '+(p+2)+' 0 R>>>>/Contents '+(p+1)+' 0 R>>'));
        ob(p+1,()=>push('<</Length '+cs.length+'>>\nstream\n'+cs+'\nendstream'));
        ob(p+2,()=>{push('<</Type/XObject/Subtype/Image/Width '+W+'/Height '+H+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+j.length+'>>\nstream\n');push(j);push('\nendstream')});
      });
      const xo=len,tot=3*n+3;
      push('xref\n0 '+tot+'\n0000000000 65535 f \n');
      for(let i=1;i<tot;i++)push(String(off[i]).padStart(10,'0')+' 00000 n \n');
      push('trailer\n<</Size '+tot+'/Root 1 0 R>>\nstartxref\n'+xo+'\n%%EOF');
      return new Blob(parts,{type:'application/pdf'});
    }};
  P.np();return P;
}
async function savePdf(name,P){
  if(!S.dl)return note('Download not available in this view',1);
  try{await S.dl.save({filename:name,data:await P.blob()});note('PDF ready: '+name)}catch(e){if(e.code!=='declined')note('PDF failed: '+(e.code||e.message),1)}
}
async function pdfV(o){
  if(!o.vendor||!o.items.some(i=>i.n))return note('Fill vendor and materials first',1);
  note('Making PDF…');
  const c=calc(o),P=Pdf(),W=P.W,T=(s,x,y,z,b,a,m)=>P.T(s,x,y,z,b,a,m);
  T('NACHIYAR CONSTRUCTION',W/2,P.y,46,1,'center');P.y+=44;
  T('MATERIAL PURCHASE VOUCHER',W/2,P.y,28,1,'center');P.y+=26;P.L();P.y+=42;
  [['Voucher: '+o.no,'Vendor: '+o.vendor],['Date: '+o.date,'Phone: '+(o.phone||'-')],['Site: '+sD(o.site)+' - '+(o.location||''),'Bill No: '+(o.bill||'-')],['Vehicle: '+(o.vehicle||'-')+' '+(o.driver||''),'Supervisor: '+(o.supervisor||'-')]].forEach((r,i)=>{
    T(r[0],60,P.y,i?26:30,!i,'left',560);T(r[1],660,P.y,i?26:30,!i,'left',520);P.y+=40;
  });
  P.L();P.y+=40;
  const hd=()=>{T('#',60,P.y,24,1);T('Material',110,P.y,24,1);T('Brand',440,P.y,24,1);T('Unit',650,P.y,24,1);T('Qty',860,P.y,24,1,'right');T('Rate',1020,P.y,24,1,'right');T('Amount',1180,P.y,24,1,'right');P.y+=14;P.L();P.y+=36};
  hd();
  o.items.filter(i=>i.n).forEach((i,k)=>{
    if(P.y>P.H-420){P.np();hd()}
    T(k+1,60,P.y,24);T(i.n,110,P.y,24,0,'left',310);T(i.b,440,P.y,24,0,'left',190);T(i.u,650,P.y,24);
    T(i.q,860,P.y,24,0,'right');T(R(i.r),1020,P.y,24,0,'right');T(R(num(i.q)*num(i.r)),1180,P.y,24,0,'right');P.y+=42;
  });
  P.L();P.y+=40;if(P.y>P.H-560)P.np();
  [['Material total',c.sub],['Discount',-num(o.disc)],['GST '+(o.gst||0)+'%',c.gst],['Transport / Handling / Other',num(o.tr)+num(o.ha)+num(o.ot)],['Round off',c.round],['GRAND TOTAL',c.total,1],['Paid',c.paid],['BALANCE',c.bal,1]].concat((()=>{const vb=(isA()||pm('fin'))?vendBal(o.vendor,o.no):null;return vb&&vb.has?[['Old balance (brought fwd)',vb.open],['Earlier bills pending',vb.other],['OVERALL BALANCE',vb.prev+c.bal,1]]:[]})()).forEach(r=>{
    T(r[0],640,P.y,r[2]?30:25,r[2],'left',330);T('Rs '+R(r[1]),1180,P.y,r[2]?30:25,r[2],'right');P.y+=r[2]?46:38;
  });
  if(o.pays&&o.pays.length){
    P.y+=10;T('Payments',60,P.y,26,1);P.y+=38;
    o.pays.forEach(p=>{if(P.y>P.H-200)P.np();T(p.d+'   '+p.m+'   '+(p.ref||''),60,P.y,24,0,'left',800);T('Rs '+R(p.a),1180,P.y,24,0,'right');P.y+=36});
  }
  if(o.rem){P.y+=14;T('Remarks: '+o.rem,60,P.y,24,0,'left',1120);P.y+=36}
  if(P.y>P.H-200)P.np();
  const sy=Math.max(P.y+110,P.H-150);
  [['Ordered By',o.ordered],['Received By',o.received],['Accounts / Owner','']].forEach((r,i)=>{
    P.x.fillRect(60+i*400,sy,340,2);T(r[0]+(r[1]?': '+r[1]:''),60+i*400+170,sy+32,22,0,'center',340);
  });
  await savePdf(o.no+'.pdf',P);
}
async function repPdf(head,rows,Tt,title,fname){
  const P=Pdf(),W=P.W,n=head.length,cw=(W-120)/n,fs=n>6?18:22;
  P.T(title||'NACHIYAR CONSTRUCTION - REPORT',W/2,P.y,title&&title.length>40?32:40,1,'center');P.y+=44;
  P.T(typeof Tt==='string'?Tt:'Total Rs '+R(Tt.t)+'   Paid Rs '+R(Tt.p)+'   Balance Rs '+R(Tt.t-Tt.p),W/2,P.y,26,1,'center');P.y+=20;P.L();P.y+=40;
  const row=(r,b)=>{r.forEach((c,i)=>P.T(c,i?60+cw*(i+1)-8:60,P.y,fs,b,i?'right':'left',cw-12));P.y+=38};
  const hh=()=>{row(head,1);P.y-=14;P.L();P.y+=36};
  hh();rows.forEach(r=>{if(P.y>P.H-80){P.np();hh()}row(r)});
  await savePdf(fname||('report_'+today()+'.pdf'),P);
}

