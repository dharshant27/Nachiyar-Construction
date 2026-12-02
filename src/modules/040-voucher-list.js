/* ================= VOUCHER LIST ================= */
function vList(){
  $('#view').innerHTML='<div id="lreq"></div><div class="card"><input id="q" placeholder="🔎 Search voucher no / vendor / site / bill no" value="'+E(S.q)+'"><div id="lsum"></div></div><div id="lres"></div>';
  drawList();
}
function drawList(){
  if(!$('#lres'))return;
  const lr=$('#lreq');
  if(isA()){
    const n=pendCount();
    lr.innerHTML=n?'<div class="card" style="border:2px solid var(--or)"><div class="row sp"><b>⏳ '+n+' request(s) waiting for approval</b><button class="p" data-act="tab" data-t="req" style="flex:0;white-space:nowrap">Review</button></div></div>':'';
  }else{
    const mine=S.reqs.filter(r=>r.byId===S.me.id);
    lr.innerHTML=mine.length?'<div class="card"><b>📤 My requests</b>'+mine.map(r=>'<div class="row sp" style="padding:6px 0;border-bottom:1px solid var(--ln)"><span>'+reqBadge(r)+' '+E(r.no||'')+' · '+E(r.vendor||'')+'<br><span class="mu">'+(r.status==='rejected'?'❌ Rejected'+(r.note?': '+E(r.note):''):'⏳ Waiting for admin')+'</span></span><button class="d" data-act="rqx" data-rid="'+E(r.id)+'" style="flex:0;padding:5px 10px">'+(r.status==='rejected'?'Dismiss':'Cancel')+'</button></div>').join('')+'</div>':'';
  }
  const q=low(S.q);
  const l=vis().filter(v=>!q||low([v.no,v.site,v.vendor,v.bill,v.location].join(' ')).includes(q));
  const T=l.reduce((a,v)=>{const c=calc(v);a.t+=c.total;a.p+=c.paid;return a},{t:0,p:0});
  $('#lsum').innerHTML=(isA()||pm('fin')?'<div class="tot"><div class="tl"><span>Vouchers</span><b>'+l.length+'</b></div><div class="tl"><span>Total Purchase</span><b>₹ '+R(T.t)+'</b></div><div class="tl"><span>Paid</span><b>₹ '+R(T.p)+'</b></div><div class="tl big"><span>Balance to pay</span><b>₹ '+R(T.t-T.p)+'</b></div></div>':'<div class="mu" style="margin-top:6px">'+l.length+' voucher(s)</div>');
  const btns=()=>isA()?'<button data-act="edit">Open / Edit</button><button data-act="pay" class="g">＋ Payment</button><button data-act="dup">Copy</button>'+vStBtn()+'<button data-act="del" class="d">Delete</button>':
    '<button data-act="view">View</button>'+(pm('edit')?'<button data-act="edit">Request edit</button><button data-act="pay" class="g">＋ Payment</button>':'')+(pm('add')?'<button data-act="dup">Copy</button>':'')+vStBtn()+(pm('del')?'<button data-act="del" class="d">Request delete</button>':'');
  $('#lres').innerHTML=l.length?l.map(v=>{
    const c=calc(v),pend=S.reqs.some(r=>r.status==='pending'&&r.no===v.no);
    return'<div class="card" data-no="'+E(v.no)+'"><div class="row sp"><b>'+E(v.no)+' · '+E(v.date)+(tmS(v.ts)?' · 🕒 '+tmS(v.ts):'')+'</b><span class="b '+c.status+'" style="flex:0">'+c.status+'</span></div><div>'+E(v.vendor)+' → '+E(sD(v.site))+'</div><div class="mu">Bill '+E(v.bill||'-')+' · by '+E(v.by||'')+((v.photos||[]).length?' · 📷 '+v.photos.length:'')+(pend?' · ⏳ change pending':'')+'</div>'+(isRA()?aivBadge(v.aiv):'')+'<div class="row sp"><span>Total ₹ '+R(c.total)+'</span><b style="color:var(--rd);flex:0;white-space:nowrap">Bal ₹ '+R(c.bal)+'</b></div><div class="row" style="margin-top:6px">'+btns()+'</div></div>';
  }).join(''):'<div class="card mu">No vouchers yet.'+(pm('add')?' Tap ➕ New.':'')+'</div>';
}
async function listAct(a,no){
  const v=S.V.find(x=>x.no===no);if(!v)return;
  if(a==='view'){showHtml(vSum(v));return}
  if(a==='edit'||a==='pay'){
    if(!pm('edit'))return note('You do not have permission to edit',1);
    S.reqId=null;S.cur=clone(v);S.photos=[];go('form');loadPh(S.cur.photos);
    if(a==='pay'){addPay();const l=$('#pays').lastElementChild;if(l)l.scrollIntoView()}
  }else if(a==='dup'){
    if(!pm('add'))return note('You do not have permission to add',1);
    S.reqId=null;S.cur=clone(v);Object.assign(S.cur,{no:null,by:null,byId:null,pays:[],bill:'',date:today(),photos:[]});S.photos=[];go('form');
  }else if(a==='del'){
    if(!isA())return reqDelete(v);
    if(!(await cf('Delete '+no+' permanently? All users will lose it.')))return;
    try{
      await S.db.collection('vouchers').doc(no).delete();
      for(const p of v.photos||[]){try{await S.db.collection('photos').doc(p.id).delete()}catch(e){}}
      note('Deleted '+no);
    }catch(e){note('Delete not allowed: '+(e.code||e.message),1)}
  }
}

