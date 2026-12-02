/* ===== Photo pipeline: validate, compress, safe save, retry ===== */
const PH_OK_EXT=/\.(jpe?g|jfif|png|webp)$/i,PH_MAX_RAW=30*1024*1024,PH_TARGET=150000,PH_HARD=170000;
const phSleep=ms=>new Promise(r=>setTimeout(r,ms));
function phCheck(f){
  if(!f)throw new Error('No file selected');
  const t=String(f.type||'').toLowerCase(),okT=/^image\/(jpeg|jpg|png|webp)$/.test(t),okE=PH_OK_EXT.test(f.name||'');
  if(!okT&&!(t===''&&okE)&&!(okE&&!/^image\//.test(t)&&t!=='image/heic'&&t!=='image/heif'))throw new Error('Only JPG, JPEG, PNG or WEBP photos are supported'+(/hei[cf]/i.test(t+f.name)?' (HEIC photos: set the camera to JPG, or take a screenshot of the photo)':''));
  if(!(f.size>0))throw new Error('The photo file is empty');
  if(f.size>PH_MAX_RAW)throw new Error('Photo is larger than 30 MB – please choose a smaller photo');
}
async function phDecode(f){
  if(window.createImageBitmap){try{const b=await createImageBitmap(f,{imageOrientation:'from-image'});return{w:b.width,h:b.height,src:b,close:()=>{try{b.close()}catch(e){}}}}catch(e){}}
  return new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>res({w:im.naturalWidth||im.width,h:im.naturalHeight||im.height,src:im,close:()=>URL.revokeObjectURL(u)});im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('This photo could not be opened – try JPG or PNG'))};im.src=u});
}
function phEnc(src,w,h,max,q){
  const s=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);
  const d=c.toDataURL('image/jpeg',q);c.width=c.height=1;return d;
}
async function shrink(f){
  phCheck(f);
  const im=await phDecode(f);
  try{
    let best='';
    for(const m of[1280,1080,920,800,700,600,500,420]){
      for(const q of[.74,.62,.5]){
        const d=phEnc(im.src,im.w,im.h,m,q);
        if(!/^data:image\/jpeg;base64,/.test(d))throw new Error('This phone could not process the photo – please try again');
        if(!best||d.length<best.length)best=d;
        if(d.length<=PH_TARGET)return d;
      }
      await phSleep(0);
    }
    if(best.length<=PH_HARD)return best;
    throw new Error('This photo could not be compressed enough – please take it again');
  }finally{im.close()}
}
async function phRecompress(url,n){
  return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(phEnc(im,im.naturalWidth,im.naturalHeight,Math.max(360,Math.round(Math.max(im.naturalWidth,im.naturalHeight)*Math.pow(.75,n))),Math.max(.35,.55-.07*n)));im.onerror=()=>rej(new Error('Could not re-compress the photo'));im.src=url});
}
function phErr(e){
  const c=e&&e.code,m=(e&&e.message)||'';let t;
  if(!navigator.onLine||c==='unavailable'||/network|fetch|timeout|timed out|too long/i.test(m))t='Network problem – check your internet and tap Retry';
  else if(c==='invalid_argument'||c==='transform_error')t='Photo is still too big for storage – take it again from a little farther away and tap Retry';
  else if(c==='quota_exceeded')t='Storage is full – ask the admin to clear old photos, then tap Retry';
  else if(c==='resource_exhausted')t='Too many uploads at once – wait a few seconds and tap Retry';
  else if(/^(not_granted|revoked|capability_disabled|capability_removed)$/.test(c))t='Upload is not allowed in this view – sign in again';
  else t=m||'Upload failed – tap Retry';
  const er=new Error(t);er.code='';er.orig=e;return er;
}
async function phSet(ref,data,opt){
  let cur=data,n=0;
  for(;;){
    try{
      if(!navigator.onLine)throw Object.assign(new Error('offline'),{code:'unavailable'});
      return await Promise.race([ref.set(cur,opt),new Promise((_,rj)=>setTimeout(()=>rj(Object.assign(new Error('Upload is taking too long'),{code:'unavailable',slow:1})),60000))]);
    }catch(e){
      const c=e&&e.code;
      if(c==='invalid_argument'&&cur&&typeof cur.data==='string'&&/^data:image/.test(cur.data)&&n<3){n++;try{cur=Object.assign({},cur,{data:await phRecompress(cur.data,n)});continue}catch(x){}}
      if(c==='unavailable'&&!e.slow&&navigator.onLine&&n<3){n++;await phSleep(700*n+Math.random()*400);continue}
      throw phErr(e);
    }
  }
}
const phNewId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const phSlot=(k,i)=>k==='exp'?'bill':(i===0?'start':i===1?'end':'extra');
async function clTagPhotos(c,extra){
  let bad=0;
  for(let i=0;i<S.clPh.length;i++){try{await S.db.collection('photos').doc(S.clPh[i].id).update(Object.assign({kind:c.kind==='fuel'?'odometer':'bill',slot:phSlot(c.kind==='fuel'?'fuel':'exp',i),date:c.date||'',vehicle:c.vehicle||'',odoS:c.odoS==null?'':c.odoS,odoE:c.odoE==null?'':c.odoE},extra||{}))}catch(e){bad++}}
  return bad;
}
async function clUpl(files){
  if(!files||!files.length)return clPhs('No file selected',1);
  if(S.clBusy)return clPhs('Please wait – a photo is still uploading',1);
  const room=3-S.clPh.length;if(room<=0)return clPhs('Maximum 3 photos per claim',1);
  files=files.slice(0,room);S.clFail=[];S.clBusy=true;let ok=0,bad=0;
  const g=id=>(($('#cl_'+id)||{}).value||'').trim();
  try{
    for(let i=0;i<files.length;i++){
      const f=files[i],tag='('+(i+1)+'/'+files.length+') '+(f.name||'photo');
      try{
        clPhs('⏳ Preparing '+tag+'…');
        const d=await shrink(f);f._pid=f._pid||phNewId();
        clPhs('⬆ Uploading '+tag+' · '+Math.round(d.length/1024)+' KB…');
        const k=S.clForm==='exp'?'exp':'fuel',idx=S.clPh.length;
        await S.db.collection('photos').doc(f._pid).set({data:d,by:S.me.name,ts:Date.now(),claim:true,kind:k==='fuel'?'odometer':'bill',slot:phSlot(k,idx),date:g('date'),vehicle:g('veh'),odoS:g('os'),odoE:g('oe'),name:String(f.name||'').slice(0,80)});
        S.clPh.push({id:f._pid,data:d});clDrawPh();ok++;
      }catch(x){bad++;S.clFail.push(f);clPhs('✖ Failed '+tag+': '+(x.message||'Upload failed'),1)}
    }
  }finally{S.clBusy=false}
  const e=$('#clphs');
  if(ok&&!bad)clPhs('✔ '+ok+' photo(s) uploaded and saved – now press '+(isA()?'Save':'Send for approval'));
  else if(bad){
    if(e){e.insertAdjacentHTML('beforeend',' <button class="g" data-act="clretry" style="margin-left:8px;padding:4px 12px;min-height:34px">↻ Retry'+(bad>1?' ('+bad+')':'')+'</button>');if(ok)e.insertAdjacentHTML('afterbegin','✔ '+ok+' uploaded. ')}
  }
}

function phs(t,bad){const e=$('#phs');if(e){e.style.color=bad?'var(--rd)':'var(--gr)';e.textContent=t}note(t,bad)}
let gotFile=0;
async function upl(files){
  if(!files.length)return phs('No file selected',1);
  phs('Adding '+files.length+' photo(s)…');let ok=0;
  for(const f of files){
    try{
      const d=await shrink(f),id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      await S.db.collection('photos').doc(id).set({data:d,by:S.me.name,ts:Date.now()});
      S.photos.push({id,data:d});drawPh();ok++;
    }catch(x){phs('Photo failed ('+f.name+'): '+(x.code?x.code+' – ':'')+(x.message||''),1)}
  }
  if(ok)phs(ok+' photo(s) added – now press Save to attach to this voucher');
}
function drawPh(){
  const h=$('#ph');if(!h)return;
  h.innerHTML=S.photos.map((p,i)=>'<span><a href="'+E(p.data)+'" target="_blank" rel="noopener"><img src="'+E(p.data)+'" alt=""></a><button class="d" data-act="rmPh" data-i="'+i+'" style="padding:3px 10px;margin-top:4px;width:100%">✕</button></span>').join('');
}
async function loadPh(l){
  const tok=++S.tok;
  for(const p of l||[]){
    try{const s=await S.db.collection('photos').doc(p.id).get();if(tok===S.tok&&s.exists)S.photos.push({id:p.id,data:s.data().data})}catch(e){}
  }
  if(tok===S.tok)drawPh();
}
/* ---- save ---- */
function rateSpikes(o){
  const out=[];
  (o.items||[]).forEach(i=>{
    const prev=[];S.V.forEach(v=>{if(v.no===o.no)return;(v.items||[]).forEach(x=>{if(low(x.n)===low(i.n)&&low(x.u)===low(i.u)&&num(x.r)>0)prev.push({r:num(x.r),d:v.date||'',v:v.vendor})})});
    if(!prev.length)return;
    prev.sort((a,b)=>b.d.localeCompare(a.d));const last=prev[0],r=num(i.r);
    const cut=new Date(Date.now()-90*864e5).toISOString().slice(0,10),rec=prev.filter(p=>p.d>=cut),best=rec.reduce((m,p)=>!m||p.r<m.r?p:m,null);
    if(r>=last.r*1.10)out.push(i.n+' ₹'+R(r).replace(/\.00$/,'')+' is '+Math.round((r/last.r-1)*100)+'% above last rate ₹'+R(last.r).replace(/\.00$/,'')+(best&&best.r<last.r?' (best in 90 days: ₹'+R(best.r).replace(/\.00$/,'')+' – '+best.v+')':''));
  });
  return out;
}
async function save(){
  if(S.saving)return;
  const o=collect();
  if(!o.site||!o.vendor)return note('Site and Vendor are required',1);
  if(o.items.some(i=>(i.n||num(i.q)||num(i.r))&&!(i.n&&num(i.q)>0&&num(i.r)>0)))return note('Some material rows are incomplete (name, qty, rate)',1);
  o.items=o.items.filter(i=>i.n&&num(i.q)>0&&num(i.r)>0);
  if(!o.items.length)return note('Add at least one material with quantity and rate',1);
  const c=calc(o);
  if(c.total<0)return note('Discount is more than the bill',1);
  if(c.paid>c.total&&!(await cf('Paid amount is more than the bill. Save as advance?')))return;
  if(o.bill&&S.V.some(v=>v.no!==o.no&&low(v.vendor)===low(o.vendor)&&low(v.bill)===low(o.bill))&&!(await cf('Same vendor + bill number already exists. Save anyway?')))return;
  {const d2=S.V.find(v=>v.no!==o.no&&low(v.vendor)===low(o.vendor)&&v.date===o.date&&Math.abs(calc(v).total-c.total)<1);
   if(d2&&!(await cf('A bill from '+o.vendor+' on the same date for the same amount already exists ('+d2.no+'). Save anyway?')))return;
   const sp=rateSpikes(o);if(sp.length&&!(await cf('Rate check – '+sp.join(' · ')+'. Save anyway?')))return}
  if(!isA())return submitReq(o,c);
  S.saving=true;
  try{
    const isNew=!(S.cur&&S.cur.no);let no=o.no;
    if(isNew){no=nextNo();while((await S.db.collection('vouchers').doc(no).get()).exists)no='NC-'+String(+no.slice(3)+1).padStart(4,'0')}
    const rec=Object.assign({},o,{no,total:c.total,paid:c.paid,bal:c.bal,status:c.status,by:(S.cur&&S.cur.by)||S.me.name,byId:(S.cur&&S.cur.byId)||S.me.id,editedBy:S.me.name,ts:Date.now()});
    if(S.poLink)rec.po=S.poLink;
    await S.db.collection('vouchers').doc(no).set(rec);
    if(S.poLink){try{await S.db.collection('po').doc(S.poLink).update({status:'billed',voucher:no})}catch(e){}S.poLink=null}
    await mastersFrom(o);
    if(S.reqId){try{await S.db.collection('requests').doc(S.reqId).delete()}catch(e){}S.reqId=null}
    S.cur=null;S.photos=[];
    note('Saved '+no+' — visible to all users');go('list');
  }catch(e){note('Save failed: '+(e.code||e.message)+' – this usually means the app was shared with you as View only. Ask admin to share it as Contributor.',1)}
  finally{S.saving=false}
}

