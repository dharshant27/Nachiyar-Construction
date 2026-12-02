/* ===== v248: Simple mode + Ask bar + staff suggestions ===== */
function smpOn(){const p=dpGet();return p.simple===undefined?!isA():!!p.simple}
function smpSet(v){const p=dpGet();p.simple=!!v;DP.p=p;dpSave();if(S.tab==='home')vHome()}
const QKS=['tasks','form','latt','claims','cbill','sites','chat','report'];
function qkBig(){
  const av=tabKeys(),want=QKS.filter(k=>av.includes(k)).slice(0,6),m={};QKL.forEach(x=>m[x[0]]=x);
  const ex={chat:['💬','Chat']};const L=want.map(k=>m[k]||[k,(ex[k]||[])[0]||'•',(ex[k]||[])[1]||k]);
  return L.length?'<div class="qk" style="grid-template-columns:repeat(2,1fr)">'+L.map(x=>'<button data-act="tab" data-t="'+x[0]+'" style="min-height:104px;font-size:14px"><i style="width:56px;height:56px;font-size:28px">'+x[1]+'</i><b>'+E(x[2])+'</b></button>').join('')+'</div>':'';
}
const ASKQ=['இன்னைக்கு pending tasks என்ன?','இந்த வாரம் யாருக்கு payment due?','Client balance எவ்வளவு?','Voucher எப்படி போடணும்?'];
function askBar(){
  if(S.role==='viewer'||S.off)return'';
  return'<div class="card" style="margin-top:10px;padding:10px"><div class="row" style="gap:8px;flex-wrap:nowrap"><input id="ask_tx" placeholder="🤖 எதுவும் கேளுங்க… (Tamil / English)" style="flex:1;min-width:0"><button class="p" data-act="askgo" style="flex:0;white-space:nowrap">Ask</button></div><div class="pr" style="flex-wrap:wrap;gap:6px;margin-top:8px">'+ASKQ.map(q=>'<button data-act="askq" data-q="'+E(q)+'" style="flex:0;white-space:nowrap;min-height:32px;font-size:12px;font-weight:500">'+E(q)+'</button>').join('')+'</div></div>';
}
function sgBtn(){return'<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><button data-act="smptog" style="flex:1 1 45%">'+(smpOn()?'📋 Full view':'🙂 Simple view')+'</button><button data-act="sgnew" style="flex:1 1 45%">💡 Suggest / missing?</button>'+(isA()?'<button data-act="sglist" style="flex:1 1 100%">📥 Staff suggestions</button>':'')+'</div>'}
function smpHome(){return askBar()+'<h2 class="hd">Quick actions</h2>'+qkBig()+dpWidget('act')+(typeof dpWidget==='function'?dpWidget('tasks',false):'')+rbWidget()+sgBtn()}
async function sgNew(){
  const v=await dlg('<b>💡 இந்த app-ல என்ன இல்ல? / What is missing?</b><div class="mu" style="margin-top:4px">உங்களுக்கு தேவையான 3 விஷயம் சொல்லுங்க. எது கஷ்டமா இருக்கு, எது வேணும்.</div><label>1</label><input placeholder="உதா: Attendance-ஐ ஒரே tap-ல போடணும்"><label>2</label><input><label>3</label><input><label>Which screen? (optional)</label><input placeholder="Voucher / Labour / Billing…">');
  if(!v)return;const it=[v[0],v[1],v[2]].map(x=>String(x||'').trim()).filter(Boolean);if(!it.length)return note('Write at least one point',1);
  const id='f'+Date.now().toString(36);
  try{await S.db.collection('fdbk').doc(id).set({id,by:S.me.name,uid:S.me.id,items:it,scr:String(v[3]||'').trim(),day:today(),ts:Date.now()});note('Thank you! Your suggestion is saved 🙏')}catch(e){note('Could not save: '+(e.code||e.message),1)}
}
async function sgList(){
  try{const sn=await S.db.collection('fdbk').get(),L=sn.docs.map(d=>d.data()).sort((a,b)=>(b.ts||0)-(a.ts||0));
    showHtml('<b>📥 Staff suggestions ('+L.length+')</b>'+(L.length?L.map(x=>'<div class="card" style="margin-top:8px"><div class="row sp"><b>'+E(x.by||'')+'</b><span class="mu">'+E(x.day||'')+(x.scr?' · '+E(x.scr):'')+'</span></div><ol style="margin:6px 0 0 18px;padding:0">'+(x.items||[]).map(i=>'<li>'+E(i)+'</li>').join('')+'</ol></div>').join(''):'<div class="mu" style="margin-top:8px">No suggestions yet.</div>'))}catch(e){note('Could not load: '+(e.code||e.message),1)}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="smptog"],[data-act="sgnew"],[data-act="sglist"],[data-act="askgo"],[data-act="askq"]');if(!b)return;e.preventDefault();const a=b.dataset.act;
  if(a==='smptog')smpSet(!smpOn());else if(a==='sgnew')sgNew();else if(a==='sglist')sgList();
  else{const q=a==='askq'?b.dataset.q:(($('#ask_tx')||{}).value||'').trim();if(!q)return note('Type your question',1);astOpen();setTimeout(()=>astSend(q),80)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='ask_tx'){e.preventDefault();const b=document.querySelector('[data-act="askgo"]');if(b)b.click()}});
