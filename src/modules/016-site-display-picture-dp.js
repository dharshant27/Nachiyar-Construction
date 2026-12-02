/* ===== Site display picture (DP) ===== */
const siteIni=n=>(String(n||'').replace(/^(mr|mrs|ms|dr)\.?\s*/i,'').trim()[0]||'?').toUpperCase();
function siteDp(n,sz,edit){
  const inf=(S.sinfo||{})[skey(n)]||{},st='width:'+sz+'px;height:'+sz+'px;border-radius:50%;flex:0 0 '+sz+'px;object-fit:cover;';
  const inner=inf.dp?'<img src="'+E(inf.dp)+'" alt="" style="'+st+'">':'<span style="'+st+'display:inline-flex;align-items:center;justify-content:center;background:var(--ac);color:#fff;font-weight:700;font-size:'+Math.round(sz*.45)+'px">'+E(siteIni(n))+'</span>';
  return edit?'<span data-act="dpset" role="button" aria-label="Change site picture" style="position:relative;cursor:pointer;display:inline-block;flex:0 0 '+sz+'px">'+inner+'<span style="position:absolute;right:-3px;bottom:-3px;background:var(--card);border:1px solid var(--ln);border-radius:50%;font-size:12px;line-height:1;padding:3px">📷</span></span>':inner;
}
function dpShrink(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const M=320,r=Math.min(1,M/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*r)),h=Math.max(1,Math.round(im.height*r)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.78))}catch(e){no(e)}};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('Could not read this image'))};im.src=u})}
function dpPick(site){
  const i=document.createElement('input');i.type='file';i.accept='image/*';i.style.display='none';document.body.appendChild(i);
  i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;
    if(!/^image\//.test(f.type||'')&&!/\.(jpe?g|png|webp|gif|heic)$/i.test(f.name||''))return note('Choose an image (photo / logo)',1);
    note('Saving picture…');
    try{const dp=await dpShrink(f),k=skey(site),inf=(S.sinfo||{})[k]||{};
      await S.db.collection('sites').doc(k).set(Object.assign({},inf,{name:site,dp,ts:Date.now(),by:S.me.name}));
      S.sinfo=Object.assign({},S.sinfo||{},{[k]:Object.assign({},inf,{name:site,dp})});note('Site picture saved');if(S.tab==='sites')vSites()}
    catch(e){note('Could not save picture: '+(e.code||e.message),1)}};
  i.click();
}
document.addEventListener('click',async e=>{
  const t=e.target.closest&&e.target.closest('[data-act="dpset"],[data-act="dprm"]');if(!t||!isA())return;
  const site=S.sh&&S.sh.site;if(!site)return;
  if(t.dataset.act==='dpset')dpPick(site);
  else{const k=skey(site),inf=(S.sinfo||{})[k]||{};try{await S.db.collection('sites').doc(k).set(Object.assign({},inf,{dp:'',ts:Date.now()}));S.sinfo=Object.assign({},S.sinfo||{},{[k]:Object.assign({},inf,{dp:''})});note('Picture removed');vSites()}catch(x){note('Could not remove: '+(x.code||x.message),1)}}
});


function vwPhotos(l){l=(l||[]).filter(p=>p&&p.id);return l.length?'<div class="mu" style="margin-top:8px"><b>📷 Bill / photos ('+l.length+')</b> – tap to enlarge</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px">'+l.map(p=>'<img data-act="ibph" data-id="'+E(p.id)+'" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;background:var(--ln);cursor:pointer">').join('')+'</div>':'<div class="mu" style="margin-top:8px">No photos attached.</div>'}

