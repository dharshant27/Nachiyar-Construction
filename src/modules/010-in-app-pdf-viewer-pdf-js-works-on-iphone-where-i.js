/* ===== In-app PDF viewer (pdf.js, works on iPhone where iframes show blank) ===== */
let PDFJ=null;
function pdfLib(){
  if(window.pdfjsLib&&window.pdfjsLib.getDocument)return Promise.resolve(window.pdfjsLib);
  if(PDFJ)return PDFJ;
  const B='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  return PDFJ=new Promise((ok,no)=>{
    const sc=document.createElement('script');sc.src=B+'pdf.min.js';
    sc.onload=async()=>{try{const L=window.pdfjsLib;let w=B+'pdf.worker.min.js';
      try{const t=await (await fetch(w)).text();w=URL.createObjectURL(new Blob([t],{type:'text/javascript'}))}catch(e){}
      L.GlobalWorkerOptions.workerSrc=w;ok(L)}catch(e){no(e)}};
    sc.onerror=()=>{PDFJ=null;no(new Error('PDF viewer could not load – check the network'))};
    document.head.appendChild(sc);
  });
}
async function pdfView(title,sub,getBytes,dlFn){
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML='<div class="card" style="max-width:820px;width:100%"><div class="row sp"><b style="word-break:break-all">'+E(title||'PDF')+'</b><button id="pv_x" style="flex:0;white-space:nowrap">✕ Close</button></div>'+(sub?'<div class="mu">'+E(sub)+'</div>':'')+
   '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button id="pv_m" style="flex:0;min-height:36px">➖</button><span class="mu" id="pv_z" style="align-self:center;min-width:48px;text-align:center">100%</span><button id="pv_p" style="flex:0;min-height:36px">➕</button><span class="mu" id="pv_n" style="align-self:center;margin-left:auto"></span>'+(dlFn?'<button id="pv_d" style="flex:0;white-space:nowrap;min-height:36px">⬇ Save</button>':'')+'</div>'+
   '<div id="pv_c" style="margin-top:8px;height:68vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#8883;border-radius:8px;padding:6px;text-align:center"><div class="mu" style="padding:30px">⏳ Opening PDF…</div></div></div>';
  document.body.appendChild(ov);ov.querySelector('#pv_x').onclick=()=>ov.remove();
  if(dlFn)ov.querySelector('#pv_d').onclick=()=>dlFn();
  const box=ov.querySelector('#pv_c');let zoom=1,pdf=null,tok=0;
  const draw=async()=>{
    const my=++tok;box.innerHTML='';const w=Math.max(260,box.clientWidth-12),dpr=Math.min(2,window.devicePixelRatio||1);
    ov.querySelector('#pv_z').textContent=Math.round(zoom*100)+'%';
    for(let i=1;i<=pdf.numPages;i++){
      if(my!==tok||!document.body.contains(ov))return;
      const pg=await pdf.getPage(i),v0=pg.getViewport({scale:1}),sc=(w/v0.width)*zoom,v=pg.getViewport({scale:sc*dpr}),c=document.createElement('canvas');
      c.width=Math.floor(v.width);c.height=Math.floor(v.height);c.style.cssText='width:'+Math.floor(v.width/dpr)+'px;height:'+Math.floor(v.height/dpr)+'px;background:#fff;margin:0 auto 8px;display:block;box-shadow:0 1px 4px #0004';
      box.appendChild(c);await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
      ov.querySelector('#pv_n').textContent=pdf.numPages+' page'+(pdf.numPages>1?'s':'');
    }
  };
  ov.querySelector('#pv_m').onclick=()=>{if(!pdf)return;zoom=Math.max(.5,zoom-.25);draw()};
  ov.querySelector('#pv_p').onclick=()=>{if(!pdf)return;zoom=Math.min(4,zoom+.25);draw()};
  try{
    const L=await pdfLib(),bytes=await getBytes();
    pdf=await L.getDocument({data:bytes}).promise;await draw();
  }catch(e){box.innerHTML='<div class="mu" style="padding:24px;color:var(--rd)">Could not show this PDF here ('+E(e.message||e.code||'error')+').<br>Use ⬇ Save and open it in your PDF app.</div>'}
}


