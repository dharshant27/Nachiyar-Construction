/* ===== v246: Ready-to-bill (stage complete → bill intimation) + Quick actions ===== */
const rbW=s=>String(s||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>3&&!/^(work|completion|level|concrete|slab|fixing|handover|finishing|final|stage|first|ground|floor)$/.test(w));
const rbHit=(a,b)=>{const x=rbW(a),y=rbW(b);return x.some(w=>y.some(v=>v===w||(w.length>4&&v.length>4&&v.slice(0,5)===w.slice(0,5))))};
function rbList(){
  const out=[];try{
    cbSites().forEach(site=>{
      const pl=cbBills(site).filter(b=>b.status==='planned'&&num(b.amt)>0);if(!pl.length)return;
      const done=pgOf(skey(site)).L.filter(x=>x.ae);if(!done.length)return;
      pl.forEach(b=>{const st=done.find(s=>rbHit(b.name,s.n));if(st)out.push({b,site,st})})
    })}catch(e){}
  return out;
}
function rbWidget(){
  if(!(isA()||pm('fin')))return'';
  const L=rbList();if(!L.length)return'';
  return'<h2 class="hd">💰 Ready to bill <span class="mu" style="font-weight:400">('+L.length+')</span></h2><div class="card" style="margin-top:0;padding:4px 13px">'+L.slice(0,6).map(x=>
    '<div style="padding:9px 0;border-bottom:1px solid var(--ln)"><div class="row sp"><b>'+E(sD(x.site))+' · '+E(x.b.name)+'</b><b>'+money0(x.b.amt)+'</b></div><div class="mu">✔ Stage done: '+E(x.st.n)+' ('+dFmt(x.st.ae)+')</div>'+
    '<div class="row" style="margin-top:6px"><button class="p" data-act="cblraise" data-id="'+E(x.b.id)+'">Raise bill</button><button data-act="rdwa" data-id="'+E(x.b.id)+'" style="flex:0;white-space:nowrap">📲 Intimation</button></div></div>').join('')+(L.length>6?'<div class="mu" style="padding:8px 0">+ '+(L.length-6)+' more – see Client Billing</div>':'')+'<div class="mu" style="padding:6px 0">Suggested from Site Progress (stage name match) – check before raising.</div></div>';
}
function rbIntimate(id){
  const x=rbList().find(q=>q.b.id===id),b=x?x.b:(S.cb||[]).find(q=>q.id===id);if(!b)return;
  const cp=S.cp||{},t='*'+(cp.name||'Nachiyar Construction')+'*\nவணக்கம்,\n'+sD(b.site)+' – *'+(x?x.st.n:b.name)+'* வேலை முடிந்துவிட்டது ✅\n\nStage bill: '+b.name+'\nதொகை: ₹ '+R(b.amt).replace(/\.00$/,'')+'\n\nBill அனுப்புகிறோம். தயவுசெய்து payment-ஐ ஏற்பாடு செய்யவும்.\nநன்றி 🙏'+(cp.phone?'\n'+cp.phone:'');
  showHtml('<b>📲 Stage complete – bill intimation</b><div class="mu" style="margin-top:4px">Check the message, then open WhatsApp and choose the client.</div><textarea id="rb_ta" rows="11" style="width:100%;margin-top:8px">'+E(t)+'</textarea><a id="rb_wa" class="btn" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t)+'" style="display:block;text-align:center;margin-top:8px;padding:10px;border:1px solid var(--ln);border-radius:10px">💬 Open WhatsApp</a>');
  const ta=document.querySelector('#rb_ta');if(ta)ta.oninput=()=>{document.querySelector('#rb_wa').href='https://wa.me/?text='+encodeURIComponent(ta.value)};
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act="rdwa"]');if(b){e.preventDefault();rbIntimate(b.dataset.id)}});
const QKL=[['form','➕','New voucher'],['claims','💸','Claim'],['latt','🧑‍🏭','Labour attendance'],['cbill','💰','Client billing'],['tasks','📌','Tasks'],['tiles','🔲','Tiles'],['elq','⚡','Elec quote'],['sites','🏗','Sites'],['report','📊','Reports']];
function qkWidget(){
  const av=tabKeys(),L=QKL.filter(x=>av.includes(x[0]));if(!L.length)return'';
  return'<h2 class="hd">⚡ Quick actions</h2><div class="qk">'+L.map(x=>'<button data-act="tab" data-t="'+x[0]+'"><i>'+x[1]+'</i>'+E(x[2])+'</button>').join('')+'</div>';
}
