/* ===== Markup tool: draw / circle / arrow / write on a drawing, attach it and send back to staff ===== */
async function dpaCanvs(fm){
  const bl=await dpaBlob(fm),out=[];
  if(fm.type==='application/pdf'){
    const L=await pdfLib(),pdf=await L.getDocument({data:new Uint8Array(await bl.arrayBuffer())}).promise;
    for(let i=1;i<=Math.min(pdf.numPages,6);i++){const pg=await pdf.getPage(i),v0=pg.getViewport({scale:1}),sc=Math.min(3,1800/Math.max(v0.width,v0.height)),v=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;out.push(c)}
  }else{
    const u=URL.createObjectURL(bl),im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Could not read the image'));i.src=u});
    const r=Math.min(1,2000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);out.push(c);
  }
  return out;
}
function mkDraw(base,strokes,ctx,tmp){
  const W=base.width,lw=Math.max(3,Math.round(W/320)),fs=Math.round(W/38);
  ctx.clearRect(0,0,W,base.height);ctx.drawImage(base,0,0);ctx.lineCap='round';ctx.lineJoin='round';
  for(const s of strokes.concat(tmp?[tmp]:[])){
    ctx.strokeStyle=ctx.fillStyle=s.c;ctx.lineWidth=lw;
    if(s.t==='pen'){ctx.beginPath();s.p.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));if(s.p.length===1)ctx.lineTo(s.p[0][0]+.1,s.p[0][1]);ctx.stroke()}
    else if(s.t==='circ'){const cx=(s.a[0]+s.b[0])/2,cy=(s.a[1]+s.b[1])/2;ctx.beginPath();ctx.ellipse(cx,cy,Math.max(2,Math.abs(s.b[0]-s.a[0])/2),Math.max(2,Math.abs(s.b[1]-s.a[1])/2),0,0,7);ctx.stroke()}
    else if(s.t==='arr'){const[a,b]=[s.a,s.b],an=Math.atan2(b[1]-a[1],b[0]-a[0]),h=lw*6;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.beginPath();ctx.moveTo(b[0],b[1]);ctx.lineTo(b[0]-h*Math.cos(an-.45),b[1]-h*Math.sin(an-.45));ctx.lineTo(b[0]-h*Math.cos(an+.45),b[1]-h*Math.sin(an+.45));ctx.closePath();ctx.fill()}
    else if(s.t==='txt'){ctx.font='bold '+fs+'px sans-serif';ctx.textBaseline='top';ctx.lineWidth=Math.max(3,fs/6);ctx.strokeStyle='#fff';ctx.strokeText(s.s,s.a[0],s.a[1]);ctx.fillText(s.s,s.a[0],s.a[1])}
  }
}
async function dpaMarkup(d,fi){
  const fm=(d.files||[])[fi];if(!fm)return;
  if(fm.type==='application/pdf'||/^image\//.test(fm.type||'')){}else return note('Markup works on PDF and image files',1);
  note('Opening markup…');let bases;
  try{bases=await dpaCanvs(fm)}catch(e){return note(e.message||'Could not open the drawing',1)}
  const st=bases.map(()=>[]),sel={pg:0,tool:'pen',col:'#e11d1d',zoom:1},ai=(d.ai||{})[fi];
  const o=document.createElement('div');o.id='mk_ov';o.style.cssText='position:fixed;inset:0;z-index:90;background:var(--bg);display:flex;flex-direction:column';
  const tb=(t,l)=>'<button data-mt="'+t+'" style="flex:0 0 auto;white-space:nowrap;padding:7px 9px">'+l+'</button>';
  o.innerHTML='<div style="flex:none;padding:6px 8px;border-bottom:1px solid var(--ln)"><div class="row sp" style="flex-wrap:nowrap"><b style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">✏️ Markup – '+E(d.title||'')+'</b><button id="mk_x" style="flex:0;white-space:nowrap">✕ Close</button></div>'+
   '<div style="display:flex;gap:5px;overflow-x:auto;margin-top:6px;align-items:center">'+tb('move','✋ Move')+tb('pen','✏️ Pen')+tb('circ','⭕ Circle')+tb('arr','➡ Arrow')+tb('txt','🔤 Text')+
   '<button data-mc="#e11d1d" style="flex:0 0 auto;padding:7px 10px">🔴</button><button data-mc="#1d4ed8" style="flex:0 0 auto;padding:7px 10px">🔵</button><button data-mc="#15803d" style="flex:0 0 auto;padding:7px 10px">🟢</button>'+
   '<button id="mk_u" style="flex:0 0 auto;padding:7px 9px">↶ Undo</button><button id="mk_c" style="flex:0 0 auto;padding:7px 9px;white-space:nowrap">🗑 Clear page</button><button id="mk_z1" style="flex:0 0 auto;padding:7px 10px">−</button><button id="mk_z2" style="flex:0 0 auto;padding:7px 10px">＋</button>'+
   (bases.length>1?'<select id="mk_p" style="flex:0 0 auto;width:auto">'+bases.map((_,i)=>'<option value="'+i+'">Page '+(i+1)+'</option>').join('')+'</select>':'')+'</div>'+
   '<input id="mk_t" placeholder="Text to write on the drawing (then choose 🔤 Text and tap where it goes) – e.g. 3\'0&quot; door" style="margin-top:6px"></div>'+
   '<div id="mk_w" style="flex:1;min-height:0;overflow:auto;background:#777"><canvas id="mk_cv" style="display:block;background:#fff"></canvas></div>'+
   '<div style="flex:none;padding:6px 8px;border-top:1px solid var(--ln)"><div id="mk_ai" style="display:none;max-height:26vh;overflow:auto;margin-bottom:6px"></div>'+
   '<textarea id="mk_n" rows="2" placeholder="What must the staff change? (this message goes to them)"></textarea>'+
   '<div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap">'+(ai?'<button id="mk_a" style="white-space:nowrap">🤖 AI points</button>':'')+'<button id="mk_s" style="white-space:nowrap">💾 Save marked drawing</button>'+(dpaCan(d,d.cur)?'<button class="d" id="mk_r" style="white-space:nowrap">↩ Save &amp; ask for changes</button>':'')+'</div></div>';
  document.body.appendChild(o);
  const cv=o.querySelector('#mk_cv'),cx=cv.getContext('2d');let tmp=null,busy=0;
  const redraw=()=>mkDraw(bases[sel.pg],st[sel.pg],cx,tmp);
  const setPg=()=>{const b=bases[sel.pg];cv.width=b.width;cv.height=b.height;redraw();lay()};
  const lay=()=>{cv.style.width=(sel.zoom*100)+'%';cv.style.touchAction=sel.tool==='move'?'pan-x pan-y pinch-zoom':'none';
    o.querySelectorAll('[data-mt]').forEach(b=>b.className=b.dataset.mt===sel.tool?'p':'');o.querySelectorAll('[data-mc]').forEach(b=>b.style.outline=b.dataset.mc===sel.col?'3px solid var(--bl,#06c)':'none')};
  const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  cv.addEventListener('pointerdown',e=>{if(sel.tool==='move')return;e.preventDefault();const p=pt(e);
    if(sel.tool==='txt'){const s=o.querySelector('#mk_t').value.trim();if(!s)return note('Type the text in the box above first',1);st[sel.pg].push({t:'txt',c:sel.col,a:p,s});redraw();return}
    try{cv.setPointerCapture(e.pointerId)}catch(x){}
    tmp=sel.tool==='pen'?{t:'pen',c:sel.col,p:[p]}:{t:sel.tool,c:sel.col,a:p,b:p};redraw()});
  cv.addEventListener('pointermove',e=>{if(!tmp)return;e.preventDefault();const p=pt(e);if(tmp.t==='pen')tmp.p.push(p);else tmp.b=p;redraw()});
  const up=()=>{if(!tmp)return;st[sel.pg].push(tmp);tmp=null;redraw()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  o.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.mt){sel.tool=b.dataset.mt;lay()}else if(b.dataset.mc){sel.col=b.dataset.mc;lay()}
    else if(b.id==='mk_x'){if(st.some(a=>a.length)&&!(await cf('Close without saving the marks?')))return;o.remove()}
    else if(b.id==='mk_u'){st[sel.pg].pop();redraw()}
    else if(b.id==='mk_c'){st[sel.pg]=[];redraw()}
    else if(b.id==='mk_z1'){sel.zoom=Math.max(1,sel.zoom-.5);lay()}else if(b.id==='mk_z2'){sel.zoom=Math.min(5,sel.zoom+.5);lay()}
    else if(b.id==='mk_a'){const p=o.querySelector('#mk_ai');if(p.style.display==='block'){p.style.display='none';return}
      let sec='',items=[];String(ai.txt||'').split('\n').forEach(l=>{if(/🔴|🟡/.test(l)){sec=l.indexOf('🔴')>=0?'🔴':'🟡';return}if(/📄|✅|👉/.test(l)){sec='';return}const m=l.match(/^\s*\d+[.)]\s*(.+)/);if(sec&&m&&!/எதுவும் தெரியவில்லை/.test(m[1]))items.push(sec+' '+m[1].trim())});
      p.innerHTML=items.length?'<div class="mu">Tick the points you agree with:</div>'+items.map((t,i)=>'<label style="display:flex;gap:6px;align-items:flex-start;margin-top:4px"><input type="checkbox" data-ai="'+i+'" style="flex:none;width:auto;margin-top:3px"><span>'+E(t)+'</span></label>').join('')+'<button id="mk_ad" style="margin-top:6px">➕ Add ticked points to the message</button>':'<div class="mu">No points in the AI result.</div>';p.style.display='block';p._items=items}
    else if(b.id==='mk_ad'){const p=o.querySelector('#mk_ai'),n=o.querySelector('#mk_n'),l=[...p.querySelectorAll('[data-ai]:checked')].map(c=>p._items[+c.dataset.ai]);if(!l.length)return note('Tick at least one point',1);n.value=(n.value.trim()?n.value.trim()+'\n':'')+l.map(t=>'• '+t.replace(/^(🔴|🟡)\s*/,'')).join('\n');p.style.display='none'}
    else if(b.id==='mk_s'||b.id==='mk_r')fin(b.id==='mk_r')});
  const pgSel=o.querySelector('#mk_p');if(pgSel)pgSel.onchange=()=>{sel.pg=+pgSel.value;setPg()};
  const fin=async ask=>{
    if(busy)return;const pgs=st.map((a,i)=>a.length?i:-1).filter(i=>i>=0),n=o.querySelector('#mk_n').value.trim();
    if(ask&&!n)return note('Write what must be changed',1);if(!ask&&!pgs.length&&!n)return note('Draw a mark or write a message first',1);
    busy=1;note('Saving…');
    try{
      const files=[];for(const i of pgs){const c=document.createElement('canvas');c.width=bases[i].width;c.height=bases[i].height;mkDraw(bases[i],st[i],c.getContext('2d'));
        const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));files.push(new File([bl],'Marked_'+String(d.title||'drawing').replace(/[^\w\-]+/g,'_').slice(0,30)+'_v'+(d.ver||1)+'_p'+(i+1)+'.jpg',{type:'image/jpeg'}))}
      const fmn=files.length?await dpaUp(files):[],cur=dpaLive(d.id);if(!cur)throw new Error('Drawing not found');
      cur.files=(cur.files||[]).concat(fmn);
      if(ask){const k=cur.cur;if(!dpaCan(cur,k))throw new Error('You are not the approver for this step');
        Object.assign(cur.stages[k],{st:'changes',by:S.me.id,byName:chMe(),ts:Date.now(),note:n+(fmn.length?'  (marked drawing attached)':'')});cur.st='changes';dpaHist(cur,DAST.find(x=>x[0]===k)[1]+' – changes asked'+(fmn.length?' (marked drawing attached)':''),n)}
      else dpaHist(cur,'Marked-up drawing added'+(fmn.length?': '+fmn.map(x=>x.name).join(', '):''),n);
      await dpaPut(cur);o.remove();note(ask?'Sent back to '+(cur.byName||'the sender')+' with your marks':'Marked drawing saved');vDpa();
    }catch(e){busy=0;note(e.message||('Could not save: '+e.code),1)}
  };
  setPg();
}

async function dpaView(d,fi){const fm=(d.files||[])[fi];if(!fm)return;note('Opening…');
  try{if(fm.type==='application/pdf'){const bl0=await dpaBlob(fm);pdfView(fm.name,dpaSz(fm.size),async()=>new Uint8Array(await bl0.arrayBuffer()),()=>dpaSave(d,fi));return}
    const bl=await dpaBlob(fm),url=URL.createObjectURL(bl),img=/^image\/(png|jpe?g|gif|webp|bmp)$/.test(fm.type),pdf=fm.type==='application/pdf';
    showHtml('<b style="word-break:break-all">'+E(fm.name)+'</b><div class="mu">'+dpaSz(fm.size)+'</div>'+(img?'<img src="'+url+'" style="width:100%;margin-top:8px" alt="">':pdf?'<iframe src="'+url+'" style="width:100%;height:60vh;border:0;margin-top:8px"></iframe><div class="mu">If the PDF does not show here, use ⬇ Save and open it in your PDF app.</div>':'<div class="mu" style="margin-top:8px">This file type cannot be previewed in the app. Use ⬇ Save, then open it in your CAD or viewer app.</div>'))}
  catch(e){note(e.message||'Could not open the file',1)}}
async function dpaSave(d,fi){const fm=(d.files||[])[fi];if(!fm)return;
  try{const bl=await dpaBlob(fm);if(!S.dl)return note('Saving files is not available in this view',1);await S.dl.save({filename:fm.name,data:bl})}catch(e){note(e.message||'Could not save the file',1)}}
function vDpa(){
  const all=(S.dpa||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),can=S.role!=='viewer';
  const cnt={wait:all.filter(dpaMine).length,rev:all.filter(d=>d.st==='review').length,chg:all.filter(d=>d.st==='changes').length,rdy:all.filter(d=>d.st==='complete').length,file:all.filter(d=>d.st==='filed').length};
  const tabs=[['wait','Waiting for me',cnt.wait],['rev','In review',cnt.rev],['chg','Changes asked',cnt.chg],['rdy','Ready to file',cnt.rdy],['file','📁 File Room',cnt.file],['all','All',all.length]];
  const L=all.filter(d=>DAV.f==='wait'?dpaMine(d):DAV.f==='rev'?d.st==='review':DAV.f==='chg'?d.st==='changes':DAV.f==='rdy'?d.st==='complete':DAV.f==='file'?d.st==='filed':true);
  const st=staff(),opt=(id,first)=>'<select id="'+id+'"><option value="">'+first+'</option>'+st.map(x=>'<option value="'+E(x.id)+'">'+E(x.name)+'</option>').join('')+'</select>';
  let h='<div class="card"><div class="row sp"><b>✏️ Drawing approvals</b>'+(can?'<button class="p" data-act="dpanew" style="flex:0;white-space:nowrap">➕ Send for approval</button>':'')+'</div><div class="mu" style="margin-top:4px">Every drawing goes through <b>3 approvals in order</b>: 🎨 Design → 🛠 Technical → 🤝 Client. Only after all three, it becomes <b>Approved</b> and can be moved to the <b>📁 File Room</b>. If anyone asks for changes, it comes back to the sender and starts again from Design.</div></div>';
  if(DAV.nf&&can)h+='<div class="card"><b>Send a drawing for approval</b><label>Drawing title</label><input id="dpa_t" placeholder="e.g. Ground floor plan – Rev 1"><div class="g2"><div><label>Site</label>'+siteSel('dpa_s','')+'</div><div><label>Type</label><select id="dpa_y">'+['Floor plan','Elevation','Section','Structural','Electrical','Plumbing','Interior','Other'].map(t=>'<option>'+t+'</option>').join('')+'</select></div></div>'+
    '<label>Drawing saved in the app (optional)</label><select id="dpa_d"><option value="">— none / file kept elsewhere —</option>'+(S.dwl||[]).slice().sort((a,b)=>(b.up||0)-(a.up||0)).map(x=>'<option value="'+E(x.id)+'">'+E((x.title||'Untitled')+(x.site?' · '+x.site:''))+'</option>').join('')+'</select>'+
    '<label>📤 Upload drawing file (PDF, DWG, DXF, image – up to 8 MB each)</label><input id="dpa_f" type="file" multiple accept="'+DPACC+'"><label>Or a link / note for big files (optional)</label><input id="dpa_r" placeholder="e.g. Google Drive link of the CAD file">'+
    '<label>🎨 Design approver</label>'+opt('dpa_a1','— Admin —')+'<label>🛠 Technical approver</label>'+opt('dpa_a2','— Admin —')+'<label>🤝 Client approver</label>'+opt('dpa_a3','— Admin records client’s approval —')+
    '<div class="row" style="margin-top:10px"><button class="p" data-act="dpacreate">Send for approval</button><button data-act="dpanew">Cancel</button></div></div>';
  h+='<div class="row" style="flex-wrap:wrap;gap:6px;margin:8px 0">'+tabs.map(t=>'<button data-act="dpaf" data-f="'+t[0]+'" class="'+(DAV.f===t[0]?'p':'')+'" style="flex:0;white-space:nowrap">'+t[1]+' ('+t[2]+')</button>').join('')+'</div>';
  if(!L.length)h+='<div class="card mu">'+({wait:'Nothing is waiting for your approval.',rev:'No drawing is in review.',chg:'No drawing has changes asked.',rdy:'No approved drawing is waiting to be filed.',file:'The File Room is empty. Approved drawings you file will appear here, site-wise.',all:'No drawings sent for approval yet. Tap “Send for approval”.'}[DAV.f])+'</div>';
  const bySite=DAV.f==='file';let last=null;
  L.sort((a,b)=>bySite?String(a.site||'').localeCompare(String(b.site||''))||(b.fts||0)-(a.fts||0):0).forEach(d=>{
    if(bySite&&d.site!==last){last=d.site;h+='<div class="mu" style="margin:10px 2px 2px;font-weight:700">🏗 '+E(sD(d.site||'No site'))+'</div>'}
    const t=DAT[d.st]||['',''],k=d.cur,s=(d.stages||{})[k]||{},mine=dpaCan(d,k),own=d.by===S.me.id||isA();
    h+='<div class="card" data-did="'+E(d.id)+'"><div class="row sp"><b>'+E(d.title||'Untitled')+' <span class="mu">· v'+(d.ver||1)+'</span></b><span class="b '+t[1]+'" style="flex:0;white-space:nowrap">'+t[0]+'</span></div><div class="mu">'+E((d.ty||'')+(d.site?' · '+d.site:'')+' · sent by '+(d.byName||'')+' · '+sbTime(d.ts))+'</div>'+(d.ref?'<div class="mu" style="word-break:break-all">🔗 '+E(d.ref)+'</div>':'')+(d.files&&d.files.length?'<div style="margin-top:6px">'+d.files.map((x,i)=>'<div class="row" style="gap:6px;margin-top:4px;flex-wrap:wrap"><span class="mu" style="flex:1 1 100%;min-width:0;word-break:break-all">📎 '+E(x.name)+' · '+dpaSz(x.size)+'</span><button data-act="dpafv" data-id="'+E(d.id)+'" data-fi="'+i+'" style="flex:0;white-space:nowrap">👁 View</button>'+(/pdf|image/.test(x.type||'')&&S.smp?'<button data-act="dpaai" data-id="'+E(d.id)+'" data-fi="'+i+'" style="flex:0;white-space:nowrap">🤖 AI check</button>'+((d.ai||{})[i]?'<button data-act="dpaaiv" data-id="'+E(d.id)+'" data-fi="'+i+'" style="flex:0;white-space:nowrap">📄 AI result ✓</button>':''):'')+''+(/pdf|image/.test(x.type||'')&&S.role!=='viewer'&&d.st!=='filed'&&(own||isA()||dpaCan(d,d.cur))?'<button data-act="dpamk" data-id="'+E(d.id)+'" data-fi="'+i+'" style="flex:0;white-space:nowrap">✏️ Markup</button>':'')+'<button data-act="dpafd" data-id="'+E(d.id)+'" data-fi="'+i+'" style="flex:0;white-space:nowrap">⬇ Save</button></div>').join('')+'</div>':'')+
      '<div style="display:flex;gap:8px;margin-top:8px">'+DAST.map(x=>dpaStepHtml(d,x)).join('')+'</div>'+
      (d.st==='filed'?'<div class="mu" style="margin-top:6px">📁 Filed by '+E(d.fbyName||'')+' · '+E(sbTime(d.fts))+'</div>':'')+
      '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">'+
      (mine?'<button class="p" data-act="dpaapp" data-id="'+E(d.id)+'">✓ Approve ('+E(DAST.find(x=>x[0]===k)[1])+')</button><button class="d" data-act="dparev" data-id="'+E(d.id)+'">↩ Ask for changes</button>':'')+
      (d.st==='changes'&&own?'<button class="p" data-act="dparesub" data-id="'+E(d.id)+'">🔁 Re-submit (new version)</button>':'')+
      (d.st==='complete'&&own?'<button class="p" data-act="dpafile" data-id="'+E(d.id)+'">📁 Move to File Room</button>':'')+
       (d.st!=='filed'&&own?'<button data-act="dpaaddf" data-id="'+E(d.id)+'">📎 Add file</button>':'')+(d.dwgId?'<button data-act="dpaopen" data-id="'+E(d.dwgId)+'">✏️ Open drawing</button>':'')+
      '<button data-act="dpahist" data-id="'+E(d.id)+'">🕘 History</button>'+(isA()?'<button class="d" data-act="dpadel" data-id="'+E(d.id)+'">🗑</button>':'')+'</div></div>';
  });
  $('#view').innerHTML=h;
}
async function dpaAct(a,b){
  const id=b.dataset.id;
  if(a==='dpanew'){DAV.nf=!DAV.nf;vDpa();return}
  if(a==='dpaf'){DAV.f=b.dataset.f;vDpa();return}
  if(a==='dpaopen'){go('draw');dwgAct('dwgopen',{dataset:{id}});return}
  if(a==='dpamk'){const d0=dpaLive(id);if(d0)dpaMarkup(d0,+b.dataset.fi);return}
  if(a==='dpafv'||a==='dpafd'){const d0=dpaLive(id);if(d0)(a==='dpafv'?dpaView:dpaSave)(d0,+b.dataset.fi);return}
  if(a==='dpahist'){const d=dpaLive(id);if(!d)return;showHtml('<b>🕘 History – '+E(d.title||'')+'</b>'+(d.hist||[]).slice().reverse().map(x=>'<div class="mu" style="margin-top:6px"><b>'+E(x.act)+'</b> · '+E(x.by||'')+' · '+E(sbTime(x.ts))+(x.note?'<br>“'+E(x.note)+'”':'')+'</div>').join(''));return}
  if(S.role==='viewer')return note('View only – cannot change drawings',1);
  if(a==='dpaaddf'){const d0=dpaLive(id);if(!d0||d0.st==='filed'||!(d0.by===S.me.id||isA()))return note('Not allowed',1);
    const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.accept=DPACC;
    inp.onchange=async()=>{const fl=[...inp.files];if(!fl.length)return;try{const m=await dpaUp(fl),cur=dpaLive(id);cur.files=(cur.files||[]).concat(m);dpaHist(cur,'Added file: '+m.map(x=>x.name).join(', '));await dpaPut(cur);note('File added')}catch(e){note(e.message||('Could not upload: '+e.code),1)}vDpa()};inp.click();return}
  if(a==='dpacreate'){
    const t=($('#dpa_t')||{}).value.trim(),site=($('#dpa_s')||{}).value;if(!t)return note('Enter the drawing title',1);if(!site)return note('Choose the site',1);
    const dg=($('#dpa_d')||{}).value,dd=dg&&(S.dwl||[]).find(x=>x.id===dg),ap=i=>($('#dpa_a'+i)||{}).value||'',fl=[...((($('#dpa_f')||{}).files)||[])],rf=($('#dpa_r')||{}).value.trim();
    if(!fl.length&&!dg&&!rf)return note('Upload a drawing file, pick a saved drawing, or add a link',1);
    let fm=[];if(fl.length){try{fm=await dpaUp(fl)}catch(e){return note(e.message||'Upload failed',1)}}
    const nid='w'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),mk=i=>({ap:ap(i),st:'pending'});
    const d={id:nid,title:t,site,ty:$('#dpa_y').value,dwgId:dg||'',dwgTitle:dd?dd.title||'':'',ref:rf,files:fm,by:S.me.id,byName:chMe(),ts:Date.now(),ver:1,cur:'design',st:'review',stages:{design:mk(1),tech:mk(2),client:mk(3)},hist:[]};
    dpaHist(d,'Sent for approval');
    try{await dpaPut(d);DAV.nf=false;DAV.f='rev';note('Sent for approval – 🎨 Design is next');vDpa()}catch(e){note('Could not send: '+(e.code||e.message),1)}return}
  const d=dpaLive(id);if(!d)return note('Drawing not found',1);
  const save=async(msg,mut)=>{try{mut(d);await dpaPut(d);note(msg)}catch(e){note('Could not save: '+(e.code||e.message),1)}vDpa()};
  if(a==='dpaapp'){
    const k=d.cur,s=d.stages[k];if(!dpaCan(d,k))return note('You are not the approver for this step',1);
    const need=k==='client'&&!(s.ap&&s.ap===S.me.id);
    ovx('<b>Approve – '+E(DAST.find(x=>x[0]===k)[1])+'</b><div class="mu">'+E(d.title)+' · v'+(d.ver||1)+'</div><label>'+(need?'Who approved, and how? (required – e.g. “Mr. Ravi, WhatsApp 17 Nov”)':'Comment (optional)')+'</label><textarea id="dpa_n" rows="3"></textarea>','✓ Approve',async o=>{
      const n=o.querySelector('#dpa_n').value.trim();if(need&&!n){note('Please write who approved and how',1);return false}
      const cur=dpaLive(id);if(!cur||cur.cur!==k||cur.st!=='review'){note('This drawing has changed – reopen it',1);vDpa();return}
      Object.assign(cur.stages[k],{st:'approved',by:S.me.id,byName:chMe(),ts:Date.now(),note:n});
      const i=DAST.findIndex(x=>x[0]===k);if(i<DAST.length-1){cur.cur=DAST[i+1][0]}else{cur.cur='';cur.st='complete'}
      dpaHist(cur,DAST[i][1]+' – approved'+(cur.st==='complete'?' (all 3 done)':''),n);
      try{await dpaPut(cur);note(cur.st==='complete'?'✅ All 3 approvals done – you can move it to the File Room':'Approved – next: '+DAST[i+1][1])}catch(e){note('Could not save: '+(e.code||e.message),1);return false}vDpa()});return}
  if(a==='dparev'){
    const k=d.cur;if(!dpaCan(d,k))return note('You are not the approver for this step',1);
    ovx('<b>Ask for changes – '+E(DAST.find(x=>x[0]===k)[1])+'</b><div class="mu">'+E(d.title)+'</div><label>What must be changed? (required)</label><textarea id="dpa_n" rows="3"></textarea>','↩ Send back',async o=>{
      const n=o.querySelector('#dpa_n').value.trim();if(!n){note('Please write what to change',1);return false}
      const cur=dpaLive(id);if(!cur||cur.cur!==k||cur.st!=='review'){note('This drawing has changed – reopen it',1);vDpa();return}
      Object.assign(cur.stages[k],{st:'changes',by:S.me.id,byName:chMe(),ts:Date.now(),note:n});cur.st='changes';
      dpaHist(cur,DAST.find(x=>x[0]===k)[1]+' – changes asked',n);
      try{await dpaPut(cur);note('Sent back to '+(cur.byName||'the sender'))}catch(e){note('Could not save: '+(e.code||e.message),1);return false}vDpa()});return}
  if(a==='dparesub'){
    if(d.st!=='changes'||!(d.by===S.me.id||isA()))return note('Not allowed',1);
    save('Re-submitted as v'+((d.ver||1)+1)+' – starts again from Design',x=>{x.ver=(x.ver||1)+1;x.st='review';x.cur='design';DAST.forEach(s=>{x.stages[s[0]]={ap:x.stages[s[0]].ap||'',st:'pending'}});dpaHist(x,'Re-submitted as v'+x.ver)});return}
  if(a==='dpafile'){
    if(d.st!=='complete'||!(d.by===S.me.id||isA()))return note('Only an approved drawing can be filed',1);
    save('📁 Moved to the File Room',x=>{x.st='filed';x.fts=Date.now();x.fby=S.me.id;x.fbyName=chMe();dpaHist(x,'Moved to File Room')});return}
  if(a==='dpadel'){if(!isA())return;if(!(await cf('Delete this drawing approval record?')))return;try{await S.db.collection('dpa').doc(id).delete();for(const x of (d.files||[]))for(let i=0;i<x.n;i++)S.db.collection('dpf').doc(x.id+'_'+i).delete().catch(()=>{});note('Deleted')}catch(e){note('Not allowed: '+(e.code||e.message),1)}vDpa()}
}

