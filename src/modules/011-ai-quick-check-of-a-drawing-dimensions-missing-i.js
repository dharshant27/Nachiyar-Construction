/* ===== AI quick check of a drawing (dimensions, missing items, wrong things) ===== */
async function dpaPages(fm){
  const bl=await dpaBlob(fm),out=[];let pages=1;
  const toJpg=c=>new Promise(r=>c.toBlob(r,'image/jpeg',.82));
  if(fm.type==='application/pdf'){
    const L=await pdfLib(),pdf=await L.getDocument({data:new Uint8Array(await bl.arrayBuffer())}).promise;pages=pdf.numPages;
    for(let i=1;i<=Math.min(pages,4);i++){const pg=await pdf.getPage(i),v0=pg.getViewport({scale:1}),sc=Math.min(3,1800/Math.max(v0.width,v0.height)),v=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;out.push(await toJpg(c))}
  }else{
    const u=URL.createObjectURL(bl),im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Could not read the image'));i.src=u});
    const r=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);out.push(await toJpg(c));
  }
  return{blobs:out,pages};
}
const DPAAI_P=(d,pages,shown)=>'You are a senior civil / structural QA checker helping a construction company owner in Madurai, India approve a drawing quickly. The attached image(s) are '+shown+' page(s) of a drawing'+(pages>shown?' (the file has '+pages+' pages; only the first '+shown+' are attached)':'')+'.\n'+
 'Drawing title: '+(d.title||'')+'. Type: '+(d.ty||'')+'. Site: '+sD(d.site||'')+'.\n'+(d.site?aiSiteCtx(d.site).slice(0,1800)+'\n':'')+
 'Review it like a careful checker and report ONLY what you can actually see. Check: (1) dimension chains that do not add up to the overall dimension, missing overall / room dimensions, rooms whose labelled size or area does not match the drawn size; (2) wall thickness, door / window sizes and positions, staircase riser / tread / headroom, passage widths, toilet / kitchen sizes that look wrong or too small; (3) centre lines / grid lines, column and beam positions, lofts and slab / sunshade notes, steel and concrete notes (cover, slab thickness) when shown; (4) title block problems – no scale, date, revision, north arrow, drawn-by; (5) inconsistent names / levels / text, overlapping, cut-off, blurry or unreadable parts; (6) anything that disagrees with the site specifications above.\n'+
 'Rules: always say where (page, room, grid line or position). If text is too small to read, say "not readable" – never invent a dimension or a problem. This is a quick screening, not a replacement for the engineer.\n'+
 'Answer in simple Tamil mixed with English technical words, under 350 words, in exactly this format:\n'+
 '📄 சுருக்கம்: one line – what drawing this is, scale if visible.\n🔴 தவறுகள் / Problems found: numbered list (or "எதுவும் தெரியவில்லை").\n🟡 உறுதி செய்ய வேண்டியவை / Please confirm: numbered questions to ask the drawing staff.\n✅ சரியாக உள்ளவை: short list.\n👉 முடிவு: one line – Approve / Approve after confirming the points / Ask for changes.';
document.addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-act="dpaai"],[data-act="dpaaiv"]');if(!b)return;
  const d=dpaLive(b.dataset.id),fi=+b.dataset.fi;if(!d)return;const fm=(d.files||[])[fi];if(!fm)return;
  const show=(txt,busy,save)=>{let o=document.getElementById('dai_ov');if(!o){o=document.createElement('div');o.id='dai_ov';o.className='ov';document.body.appendChild(o)}
    o.innerHTML='<div class="card" style="max-width:640px;width:100%"><div class="row sp"><b>🤖 AI quick check</b><button id="dai_x" style="flex:0;white-space:nowrap">✕ Close</button></div><div class="mu" style="word-break:break-all">'+E(d.title||'')+' · '+E(fm.name)+'</div><div id="dai_t" style="white-space:pre-wrap;margin-top:8px;line-height:1.55">'+E(txt)+'</div>'+
      (busy?'':'<div class="row" style="margin-top:10px"><button id="dai_c">📋 Copy</button></div>')+'<div class="mu" style="margin-top:8px">⚠ AI screening only – it can miss or misread things. The approver / engineer must still check the drawing.</div></div>';
    o.querySelector('#dai_x').onclick=()=>o.remove();const c=o.querySelector('#dai_c');if(c)c.onclick=()=>{try{navigator.clipboard.writeText(txt);note('Copied')}catch(x){note('Select the text and copy',1)}}};
  if(b.dataset.act==='dpaaiv'){const r=(d.ai||{})[fi];if(r)show(r.txt+'\n\n('+sbTime(r.ts)+')');return}
  if(!S.smp)return note('AI is not available in this view',1);
  if(S.daiBusy)return note('AI is already checking – please wait',1);
  S.daiBusy=1;show('⏳ Reading the drawing…',true);
  try{
    let lim=null;try{lim=S.smp.limits?await S.smp.limits():null}catch(x){}
    if(lim&&lim.images===false)throw Object.assign(new Error('Drawing check needs image reading – not enabled in this view'),{code:'no_images'});
    const pg=await dpaPages(fm);show('⏳ AI is checking '+pg.blobs.length+' page(s)… (about 20–40 seconds)',true);
    const r=await S.smp(DPAAI_P(d,pg.pages,pg.blobs.length),{images:pg.blobs,modelTier:'complex',cache:false,onText:({text})=>{const t=document.getElementById('dai_t');if(t)t.textContent=text}});
    const txt=String((r&&r.text)||'').trim()||'No answer received – try again.';
    show(txt);
    try{await S.db.collection('dpa').doc(d.id).update({ai:Object.assign({},d.ai||{},{[fi]:{txt,ts:Date.now(),by:chMe()}})})}catch(x){}
  }catch(x){const m=x&&x.code==='not_granted'?'AI permission was not granted':x&&x.code==='rate_limited'?'AI is busy – try again in a minute':'AI check failed: '+((x&&(x.message||x.code))||'error');show('✖ '+m);}
  finally{S.daiBusy=0}
});

