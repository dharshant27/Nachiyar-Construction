/* ===== v247: error recovery ===== */
const ERR={last:0,n:0};
function errScreen(e){
  try{console.error('screen error',e)}catch(_){}
  const v=$('#view');if(!v)return;
  v.innerHTML='<div class="card errc"><b>⚠ இந்த screen திறக்கவில்லை / This screen could not open</b><div class="mu" style="margin-top:6px">கவலைப்பட வேண்டாம் – உங்கள் data பத்திரமாக இருக்கு. கீழே உள்ள button-ஐ தட்டுங்க.<br>Your data is safe. Tap Retry.</div><div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px"><button class="p" data-act="errretry">🔄 Retry</button><button data-act="errhome">🏡 Home</button><button data-act="errfix">🧹 Fix &amp; refresh</button></div><details style="margin-top:10px"><summary class="mu">Details (for support)</summary><div class="mu" style="word-break:break-word;margin-top:4px">'+E(String(e&&e.message||e))+' · screen: '+E(String(S.tab))+'</div></details></div>';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="errretry"],[data-act="errhome"],[data-act="errfix"]');if(!b)return;e.preventDefault();e.stopPropagation();
  const a=b.dataset.act;
  if(a==='errretry'){document.querySelectorAll('.ov').forEach(o=>o.remove());render()}
  else if(a==='errhome'){document.querySelectorAll('.ov').forEach(o=>o.remove());S.tab='home';try{nav()}catch(_){}render()}
  else{(async()=>{try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}}catch(_){}try{sessionStorage.clear()}catch(_){}location.reload()})()}
},true);
function errToast(m){const t=Date.now();if(t-ERR.last<6000)return;ERR.last=t;ERR.n++;try{note('Something went wrong – '+(S.tab&&S.tab!=='home'?'tap Home & try again. ':'')+'Your data is safe.',1)}catch(_){}}
window.addEventListener('error',e=>{if(!e||!e.message||/^Script error|ResizeObserver/i.test(e.message))return;try{console.error('ERR',e.message)}catch(_){}errToast()});
window.addEventListener('unhandledrejection',e=>{const r=e&&e.reason,m=String(r&&(r.message||r.code)||r||'');if(/declined|AbortError|NotAllowed|cancel/i.test(m))return;try{console.error('REJ',m)}catch(_){}errToast()});
