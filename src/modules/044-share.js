/* ================= SHARE ================= */
function waText(o){
  const c=calc(o);
  return'*NACHIYAR CONSTRUCTION*\n'+o.no+' | '+o.date+'\nSite: '+sD(o.site)+'\nVendor: '+o.vendor+' (Bill '+(o.bill||'-')+')\n'+o.items.filter(i=>i.n).map(i=>'• '+i.n+' '+i.q+' '+i.u+' × '+i.r).join('\n')+'\nTotal: Rs '+R(c.total)+'\nPaid: Rs '+R(c.paid)+'\n*Balance: Rs '+R(c.bal)+'* ('+c.status+')';
}
function waV(o){
  const t=waText(o),d=document.createElement('div');d.className='ov';
  d.innerHTML='<div class="card"><b>Share '+E(o.no)+'</b><button class="p" id="s1" style="width:100%;margin-top:8px">📄 Share PDF (then choose WhatsApp)</button><button id="s2" style="width:100%;margin-top:8px">💬 Share as text</button><label>Or copy this text</label><textarea id="s3" rows="6" readonly>'+E(t)+'</textarea><p><a target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t)+'">Open WhatsApp link</a></p><button id="s5" style="width:100%">Close</button></div>';
  document.body.appendChild(d);
  d.querySelector('#s5').onclick=()=>d.remove();
  d.querySelector('#s1').onclick=()=>pdfV(o);
  d.querySelector('#s2').onclick=async()=>{try{if(!navigator.share)throw 0;await navigator.share({text:t})}catch(e){d.querySelector('#s3').select();note('Copy the selected text, or tap the WhatsApp link',1)}};
  d.querySelector('#s3').onclick=e=>e.target.select();
}

