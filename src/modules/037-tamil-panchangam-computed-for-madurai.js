/* ===== Tamil Panchangam (computed for Madurai) ===== */
const PN={lat:9.9252,lon:78.1198,
 wd:['ஞாயிறு','திங்கள்','செவ்வாய்','புதன்','வியாழன்','வெள்ளி','சனி'],
 mon:['சித்திரை','வைகாசி','ஆனி','ஆடி','ஆவணி','புரட்டாசி','ஐப்பசி','கார்த்திகை','மார்கழி','தை','மாசி','பங்குனி'],
 ras:['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'],
 nak:['அஸ்வினி','பரணி','கார்த்திகை','ரோகிணி','மிருகசீரிடம்','திருவாதிரை','புனர்பூசம்','பூசம்','ஆயில்யம்','மகம்','பூரம்','உத்திரம்','அஸ்தம்','சித்திரை','சுவாதி','விசாகம்','அனுஷம்','கேட்டை','மூலம்','பூராடம்','உத்திராடம்','திருவோணம்','அவிட்டம்','சதயம்','பூரட்டாதி','உத்திரட்டாதி','ரேவதி'],
 tit:['பிரதமை','துவிதியை','திருதியை','சதுர்த்தி','பஞ்சமி','சஷ்டி','சப்தமி','அஷ்டமி','நவமி','தசமி','ஏகாதசி','துவாதசி','திரயோதசி','சதுர்த்தசி'],
 rahu:[8,2,7,5,6,4,3],yama:[5,4,3,2,1,7,6],kul:[7,6,5,4,3,2,1],
 sool:[['மேற்கு','வெல்லம்'],['கிழக்கு','தயிர்'],['வடக்கு','பால்'],['வடக்கு','பால்'],['தெற்கு','தைலம்'],['மேற்கு','வெல்லம்'],['கிழக்கு','தயிர்']],
 gd:['உத்தி,அமுதம்,ரோகம்,லாபம்,தனம்,சுகம்,சோரம்,விஷம்','அமுதம்,விஷம்,ரோகம்,லாபம்,தனம்,சுகம்,சோரம்,உத்தி','ரோகம்,லாபம்,தனம்,சுகம்,சோரம்,உத்தி,விஷம்,அமுதம்','லாபம்,தனம்,சுகம்,சோரம்,விஷம்,உத்தி,அமுதம்,ரோகம்','தனம்,சுகம்,சோரம்,உத்தி,அமுதம்,விஷம்,ரோகம்,லாபம்','சுகம்,சோரம்,உத்தி,விஷம்,அமுதம்,ரோகம்,லாபம்,தனம்','சோரம்,உத்தி,விஷம்,அமுதம்,ரோகம்,லாபம்,தனம்,சுகம்'],
 gn:['தனம்,சுகம்,சோரம்,விஷம்,உத்தி,அமுதம்,ரோகம்,லாபம்','சுகம்,சோரம்,உத்தி,அமுதம்,விஷம்,ரோகம்,லாபம்,தனம்','சோரம்,உத்தி,விஷம்,அமுதம்,ரோகம்,லாபம்,தனம்,சுகம்','உத்தி,அமுதம்,ரோகம்,லாபம்,தனம்,சுகம்,சோரம்,விஷம்','அமுதம்,விஷம்,ரோகம்,லாபம்,தனம்,சுகம்,சோரம்,உத்தி','ரோகம்,லாபம்,தனம்,சுகம்,சோரம்,உத்தி,விஷம்,அமுதம்','லாபம்,தனம்,சுகம்,சோரம்,உத்தி,விஷம்,அமுதம்,ரோகம்'],
 good:['அமுதம்','லாபம்','தனம்','சுகம்','உத்தி']};
const pnR=x=>x*Math.PI/180,pnM=x=>((x%360)+360)%360;
function pnSun(y,m,d){ // returns [sunrise,sunset] in local minutes (IST)
  const N=Math.round((Date.UTC(y,m,d)-Date.UTC(y,0,0))/864e5),g=2*Math.PI/365*(N-1),
  eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g)),
  de=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g),
  la=pnR(PN.lat),ha=Math.acos(Math.cos(pnR(90.833))/(Math.cos(la)*Math.cos(de))-Math.tan(la)*Math.tan(de))*180/Math.PI;
  return [720-4*(PN.lon+ha)-eq+330,720-4*(PN.lon-ha)-eq+330];
}
function pnAst(ms){ // sun & moon tropical longitudes
  const d=(ms-946728000000)/864e5,Ls=280.460+0.9856474*d,g=357.528+0.9856003*d,
  sun=pnM(Ls+1.915*Math.sin(pnR(g))+0.020*Math.sin(pnR(2*g))),
  L=218.316+13.176396*d,M=134.963+13.064993*d,F=93.272+13.229350*d,D=297.850+12.190749*d,
  moon=pnM(L+6.289*Math.sin(pnR(M))+1.274*Math.sin(pnR(2*D-M))+0.658*Math.sin(pnR(2*D))+0.214*Math.sin(pnR(2*M))-0.186*Math.sin(pnR(g))-0.114*Math.sin(pnR(2*F)));
  return {sun,moon,ay:23.857+0.01397*(1970+ms/315576e5-2000)};
}
const pnT=m=>{m=Math.round(m);const h=Math.floor(m/60)%24,mm=m%60;return pad2(h)+':'+pad2(mm)};
function pnTD(y,mo,d){ // Tamil month & day number (month starts on the day Sankranti falls before sunset)
  const rs=(yy,mm,dd)=>{const dt=new Date(Date.UTC(yy,mm,dd)),u=pnSun(dt.getUTCFullYear(),dt.getUTCMonth(),dt.getUTCDate()),ms=dt.getTime()+(u[1]-330)*6e4,a=pnAst(ms);return Math.floor(pnM(a.sun-a.ay)/30)};
  const r=rs(y,mo,d);let n=1;while(n<35&&rs(y,mo,d-n)===r)n++;return {m:r,d:n}}
function pnDay(ds){
  const [y,mo,d]=ds.split('-').map(Number),dt=new Date(y,mo-1,d),w=dt.getDay(),[sr,ss]=pnSun(y,mo-1,d),part=(ss-sr)/8;
  const ms=Date.UTC(y,mo-1,d)+(sr-330)*6e4,a=pnAst(ms),el=pnM(a.moon-a.sun),ti=Math.floor(el/12)+1;
  const ms2=ms+864e5,a2=pnAst(ms2);
  const tn=ti===30?'அமாவாசை':ti===15?'பௌர்ணமி':PN.tit[(ti-1)%15]||'',pk=ti<=15?'வளர்பிறை':'தேய்பிறை';
  const nk=Math.floor(pnM(a.moon-a.ay)/(360/27)),mr=Math.floor(pnM(a.moon-a.ay)/30),mr2=Math.floor(pnM(a2.moon-a2.ay)/30);
  const win=i=>[sr+(i-1)*part,sr+i*part];
  const sp=[];if(ti===30)sp.push(['அமாவாசை','r']);if(ti===15)sp.push(['பௌர்ணமி','g']);
  const t15=(ti-1)%15+1;if(t15===8)sp.push(['அஷ்டமி','o']);if(t15===9)sp.push(['நவமி','o']);if(t15===11&&ti!==30)sp.push(['ஏகாதசி','g']);if(t15===4&&ti<=30)sp.push(['சதுர்த்தி','']);if(t15===6)sp.push(['சஷ்டி','']);if(t15===13)sp.push(['பிரதோஷம்','g']);
  const gl=(PN.gd[w]).split(','),gn=(PN.gn[w]).split(','),ng=(PN.gn[w]).split(','),sl=(ss-sr)/8,nl=((sr+1440)-ss)/8;
  const gday=gl.map((n,i)=>({n,a:sr+i*sl,b:sr+(i+1)*sl,ok:PN.good.includes(n)})),gnight=gn.map((n,i)=>({n,a:ss+i*nl,b:ss+(i+1)*nl,ok:PN.good.includes(n)}));
  const TD=pnTD(y,mo-1,d);
  return {ds,w,sr,ss,rahu:win(PN.rahu[w]),yama:win(PN.yama[w]),kul:win(PN.kul[w]),sool:PN.sool[w],ti,tn,pk,nk:PN.nak[nk],mr,mr2,td:TD,ni:nk,tm:PN.mon[TD.m]+' '+TD.d,sp,gday,gnight};
}
const pnRasi=()=>{try{const r=pOf('rasi')[0];return r?+r.v:-1}catch(e){return -1}};
function pnChand(p){const r=pnRasi();if(r<0)return '';const bad=(r+7)%12;return (p.mr===bad&&p.mr2===bad)?'full':(p.mr===bad||p.mr2===bad)?'part':''}
const pnNotes=ds=>(S.cal||[]).filter(e=>e.type==='pnch'&&e.date<=ds&&(e.end||e.date)>=ds);
function tkrItems(){
  const n=new Date(),ds=today(),p=pnDay(ds),m=n.getHours()*60+n.getMinutes(),I=[];
  const inw=w=>m>=w[0]&&m<w[1];
  if(inw(p.rahu))I.push(['⚠ இப்போது ராகு காலம் '+pnT(p.rahu[0])+'–'+pnT(p.rahu[1]),'r']);
  if(inw(p.yama))I.push(['⚠ இப்போது எமகண்டம் '+pnT(p.yama[0])+'–'+pnT(p.yama[1]),'r']);
  I.push(['📿 இன்று '+PN.wd[p.w]+' · '+p.tm+' · '+p.pk+' '+p.tn+' · '+p.nk+' நட்சத்திரம்','']);
  p.sp.forEach(x=>I.push(['🌙 இன்று '+x[0]+(x[0]==='அஷ்டமி'||x[0]==='நவமி'?' – புதிய தொடக்கத்துக்கு தவிர்ப்பர்':''),x[1]||'o']));
  pnNotes(ds).forEach(e=>I.push(['📿 '+e.title+(e.time?' '+e.time:'')+(e.notes?' – '+e.notes:''),'o']));
  const gg=[];p.gday.forEach(x=>{if(x.ok){const l=gg[gg.length-1];if(l&&Math.abs(l[1]-x.a)<1)l[1]=x.b;else gg.push([x.a,x.b])}});
  I.push(['✅ நல்ல நேரம் (கௌரி): '+gg.map(x=>pnT(x[0])+'–'+pnT(x[1])).join(' , '),'g']);
  I.push(['🚫 ராகு '+pnT(p.rahu[0])+'–'+pnT(p.rahu[1])+' · எமகண்டம் '+pnT(p.yama[0])+'–'+pnT(p.yama[1])+' · குளிகை '+pnT(p.kul[0])+'–'+pnT(p.kul[1]),'r']);
  I.push(['🧭 சூலம்: '+p.sool[0]+' (பரிகாரம்: '+p.sool[1]+')','o']);
  const c=pnChand(p);if(c)I.push(['🌑 சந்திராஷ்டமம்'+(c==='part'?' (நாளின் ஒரு பகுதி)':''),'r']);
  I.push(['🌅 உதயம் '+pnT(p.sr)+' · அஸ்தமனம் '+pnT(p.ss),'']);
  try{const a=remAgenda();a.over.forEach(x=>I.push(['🔔 Reminder: '+x.t.replace('⏰ ',''),'r']));a.days[0].L.filter(x=>!/^📿/.test(x.t)).slice(0,5).forEach(x=>I.push(['🗓 இன்று '+(x.tm||'')+' '+x.t,'']));a.days[1].L.filter(x=>!/^📿/.test(x.t)).slice(0,3).forEach(x=>I.push(['➡ நாளை '+(x.tm||'')+' '+x.t,'']))}catch(e){}
  try{const q=notifList().filter(x=>x.sev==='r'||x.sev==='o').slice(0,4);q.forEach(x=>I.push([x.ic+' '+x.tx,x.sev==='r'?'r':'o']))}catch(e){}
  try{const k=chBadge()+mbQs().length;if(k)I.push(['💬 '+k+' புதிய செய்திகள் / கேள்விகள்','o'])}catch(e){}
  return I;
}
function tkrUp(){
  const el=document.getElementById('tkr');if(!el)return;
  let I;try{I=tkrItems()}catch(e){return}
  const h=I.map(x=>x[1]?'<b class="'+x[1]+'">'+E(x[0])+'</b>':E(x[0])).join('<span style="margin:0 14px;color:#c9a24a">✦</span>');
  if(el.dataset.sig===h)return;el.dataset.sig=h;
  const len=I.reduce((a,x)=>a+x[0].length,0);
  el.innerHTML='<div class="tki" style="animation-duration:'+Math.max(40,Math.round(len*0.32))+'s">'+h+'</div>';
}
const PNGN=[0,3,4,7,11,12,13,14,16,20,21,25,26];
function pnGood(p){const t=(p.ti-1)%15+1;if(p.ti===30||p.ti===15)return false;if(![2,3,5,7,10,11,13].includes(t))return false;if(![1,3,4,5].includes(p.w))return false;if(!PNGN.includes(p.ni))return false;const mi=PN.mon.indexOf(p.tm.split(' ')[0]);if(mi===3||mi===8)return false;if(pnNotes(p.ds).some(e=>/கரி/.test(e.title+(e.notes||''))))return false;const c=pnChand(p);if(c==='full')return false;return true}
function pnDet(ds){
  const p=pnDay(ds),T=ds===today(),n=new Date(),m=n.getHours()*60+n.getMinutes(),inw=w=>T&&m>=w[0]&&m<w[1];
  const rw=(l,w,c)=>'<div class="row sp" style="padding:6px 0;border-top:1px solid var(--ln)"><span>'+l+'</span><b style="color:'+c+'">'+pnT(w[0])+' – '+pnT(w[1])+(inw(w)?' ◀ இப்போது':'')+'</b></div>';
  const gt=L=>L.map(x=>'<div class="row sp" style="padding:4px 0;border-top:1px solid var(--ln)"><span>'+(x.ok?'✅':'❌')+' '+x.n+'</span><span style="color:'+(x.ok?'var(--gr)':'var(--rd)')+'">'+pnT(x.a)+' – '+pnT(x.b)+'</span></div>').join('');
  const good=pnGood(p);
  let h='<div style="font-weight:700;font-size:1.05em">'+PN.wd[p.w]+' · '+dFmt(ds)+(T?' (இன்று)':'')+'</div><div class="mu">'+p.tm+' · மதுரை</div>';
  h+='<div class="card" style="margin-top:8px"><div><b>திதி:</b> '+p.pk+' '+p.tn+'</div><div><b>நட்சத்திரம்:</b> '+p.nk+'</div><div><b>சந்திரன் ராசி:</b> '+PN.ras[p.mr]+(p.mr2!==p.mr?' → '+PN.ras[p.mr2]:'')+'</div><div style="margin-top:4px">'+p.sp.map(x=>'<span class="b '+(x[1]==='r'?'po-rejected':x[1]==='g'?'po-approved':'po-pending')+'" style="margin-right:4px">'+x[0]+'</span>').join('')+(good?'<span class="b po-approved">⭐ நல்ல நாள் (தோராயம்)</span>':'')+'</div></div>';
  h+=pnNotes(ds).map(e=>'<div class="card" style="border-left:4px solid var(--or)">📿 <b>'+E(e.title)+'</b>'+(e.time?' · '+E(e.time):'')+(e.notes?'<div class="mu">'+E(e.notes)+'</div>':'')+'</div>').join('');
  h+='<div style="margin:10px 0 2px;font-weight:700">⏱ நேரங்கள்</div><div class="row sp" style="padding:6px 0"><span>🌅 உதயம்</span><b>'+pnT(p.sr)+'</b></div><div class="row sp" style="padding:6px 0;border-top:1px solid var(--ln)"><span>🌇 அஸ்தமனம்</span><b>'+pnT(p.ss)+'</b></div>'+rw('🚫 ராகு காலம்',p.rahu,'var(--rd)')+rw('🚫 எமகண்டம்',p.yama,'var(--rd)')+rw('⚠ குளிகை',p.kul,'var(--or)');
  h+='<div class="row sp" style="padding:6px 0;border-top:1px solid var(--ln)"><span>🧭 சூலம்</span><b>'+p.sool[0]+' · பரிகாரம் '+p.sool[1]+'</b></div>';
  const rs=pnRasi(),cc=pnChand(p);
  h+='<div style="margin:10px 0 2px;font-weight:700">✅ கௌரி நல்ல நேரம் – பகல்</div>'+gt(p.gday)+'<div style="margin:10px 0 2px;font-weight:700">🌙 கௌரி – இரவு</div>'+gt(p.gnight);
  h+='<div style="margin:12px 0 2px;font-weight:700">🌑 சந்திராஷ்டமம்</div><label>என் ராசி</label><select id="pn_r"><option value="-1">— தேர்வு செய் —</option>'+PN.ras.map((r,i)=>'<option value="'+i+'"'+(i===rs?' selected':'')+'>'+r+'</option>').join('')+'</select>'+(rs>=0?'<div class="mu" style="margin-top:4px">இந்த நாள்: <b>'+({full:'சந்திராஷ்டமம் (நாள் முழுவதும்)',part:'சந்திராஷ்டமம் (நாளின் ஒரு பகுதி)',"":'இல்லை'})[cc]+'</b></div>':'');
  return h;
}
function pnchBox(){
  const old=document.getElementById('pn_ov');if(old)old.remove();
  const t0=today(),st={y:+t0.slice(0,4),m:+t0.slice(5,7)-1,sel:t0};
  const d=document.createElement('div');d.id='pn_ov';d.className='ov';document.body.appendChild(d);
  const dn=['ஞா','தி','செ','பு','வி','வெ','ச'];
  const draw=()=>{
    const first=new Date(st.y,st.m,1),dim=new Date(st.y,st.m+1,0).getDate(),lead=first.getDay();
    let g='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center">'+dn.map(x=>'<div style="font-weight:700;font-size:12px;padding:2px 0">'+x+'</div>').join('');
    for(let i=0;i<lead;i++)g+='<div></div>';
    for(let k=1;k<=dim;k++){const ds=st.y+'-'+pad2(st.m+1)+'-'+pad2(k),p=pnDay(ds),sy=p.ti===30?'🌑':p.ti===15?'🌕':'',t15=(p.ti-1)%15+1,mk=sy||((t15===8||t15===9)?'<span style="color:#b45309;font-weight:700">'+(t15===8?'அ':'ந')+'</span>':(t15===11?'<span style="color:#0a7a3a">ஏ</span>':'')),gd=pnGood(p),nt=pnNotes(ds).length;
      g+='<div data-pd="'+ds+'" style="cursor:pointer;border-radius:8px;padding:3px 0;min-height:48px;border:2px solid '+(ds===st.sel?'var(--bl)':'transparent')+';background:'+(ds===t0?'#fff1c2':gd?'#e4f6e8':'transparent')+'"><div style="font-weight:700">'+k+'</div><div style="font-size:10px;color:var(--mu,#777)">'+p.td.d+'</div><div style="font-size:11px;min-height:14px">'+mk+(nt?'📿':'')+'</div></div>'}
    g+='</div>';
    const m1=PN.mon[pnDay(st.y+'-'+pad2(st.m+1)+'-01').td.m],m2=PN.mon[pnDay(st.y+'-'+pad2(st.m+1)+'-'+pad2(dim)).td.m],tmN=m1===m2?m1:m1+' / '+m2;
    let up=[];for(let i=0;i<=75&&up.length<24;i++){const q=pnDay(dAdd(t0,i)),t15=(q.ti-1)%15+1,tags=[];
      if(q.ti===30)tags.push('🌑 அமாவாசை');if(q.ti===15)tags.push('🌕 பௌர்ணமி');if(t15===8)tags.push('அஷ்டமி');if(t15===9)tags.push('நவமி');if(t15===11)tags.push('ஏகாதசி');if(t15===13)tags.push('பிரதோஷம்');if(t15===4&&q.ti<=15)tags.push('சதுர்த்தி');if(t15===6)tags.push('சஷ்டி');if(pnGood(q))tags.push('⭐ நல்ல நாள்');pnNotes(q.ds).forEach(e=>tags.push('📿 '+e.title));
      if(tags.length)up.push({q,tags})}
    const sp=up.filter(x=>x.tags.some(t=>/நல்ல நாள்|📿/.test(t))),big=up.filter(x=>x.tags.some(t=>/அமாவாசை|பௌர்ணமி|ஏகாதசி|பிரதோஷம்/.test(t)));
    const li=L=>L.length?L.map(x=>'<div data-pd="'+x.q.ds+'" style="padding:6px 0;border-top:1px solid var(--ln);cursor:pointer"><b>'+dFmt(x.q.ds)+'</b> '+PN.wd[x.q.w]+' · <span class="mu">'+x.q.tm+' · '+x.q.nk+'</span><div>'+x.tags.map(E).join(' · ')+'</div></div>').join(''):'<div class="mu">—</div>';
    d.innerHTML='<div class="card" style="max-width:520px;margin-top:3vh;max-height:92vh;overflow:auto"><div class="row sp"><b>📿 தமிழ் பஞ்சாங்க காலண்டர்</b><button data-pc="x" style="flex:0;white-space:nowrap">✕ Close</button></div>'+
    '<div class="row sp" style="margin:8px 0"><button data-pm="-1" style="flex:0">◀</button><b>'+first.toLocaleString('en',{month:'long'})+' '+st.y+' · '+tmN+'</b><button data-pm="1" style="flex:0">▶</button></div>'+g+
    '<div class="mu" style="margin-top:6px">🌑 அமாவாசை · 🌕 பௌர்ணமி · அ அஷ்டமி · ந நவமி · ஏ ஏகாதசி · ⭐ பச்சை = தோராயமான நல்ல நாள் · சிறிய எண் = தமிழ் தேதி · 📿 = உங்கள் குறிப்பு</div>'+
    '<div style="margin-top:12px;border-top:2px solid var(--ln);padding-top:8px" id="pn_det">'+pnDet(st.sel)+'</div>'+
    '<div style="margin:14px 0 2px;font-weight:700">⭐ வரும் நல்ல நாட்கள் / குறிப்புகள்</div>'+li(sp)+
    '<div style="margin:14px 0 2px;font-weight:700">🌙 வரும் முக்கிய நாட்கள்</div>'+li(big)+
    '<button class="g" data-pc="a" style="width:100%;margin-top:12px">➕ கரிநாள் / முகூர்த்தம் குறிப்பு சேர்</button><div class="mu" style="margin-top:8px">⭐ நல்ல நாள் என்பது திதி, கிழமை, நட்சத்திரம் பார்த்து போடும் தோராயக் குறி (ஆடி, மார்கழி மாதங்கள் தவிர்க்கப்பட்டுள்ளன) – அது முகூர்த்த நாள் உறுதி அல்ல. கரிநாள் தேதிகள் தானாக கணக்கிடப்படவில்லை; Event type “📿 Panchangam note” என்று சேர்த்தால் காலண்டரிலும் ஓடும் பட்டையிலும் வரும். பெரிய காரியத்துக்கு உங்கள் பஞ்சாங்கத்தில் உறுதி செய்யவும்.</div></div>';
  };
  draw();
  d.addEventListener('click',e=>{if(e.target===d){d.remove();return}
    const c=e.target.closest('[data-pc]');if(c){if(c.dataset.pc==='x'){d.remove()}else{d.remove();plEvEd(null,st.sel)}return}
    const m=e.target.closest('[data-pm]');if(m){st.m+=+m.dataset.pm;if(st.m<0){st.m=11;st.y--}if(st.m>11){st.m=0;st.y++}const k=st.y+'-'+pad2(st.m+1)+'-';st.sel=(k+t0.slice(8)).slice(0,10);if(new Date(st.sel).getMonth()!==st.m)st.sel=k+'01';draw();return}
    const p=e.target.closest('[data-pd]');if(p){st.sel=p.dataset.pd;st.y=+st.sel.slice(0,4);st.m=+st.sel.slice(5,7)-1;const sc=d.firstChild.scrollTop;draw();const det=d.querySelector('#pn_det');if(det&&e.target.closest('#pn_det')===null&&!p.closest('div[style*="grid"]')){det.scrollIntoView({block:'start'})}else d.firstChild.scrollTop=sc}});
  d.addEventListener('change',async e=>{if(e.target.id==='pn_r'){const v=+e.target.value,o=pOf('rasi')[0];await pSet(Object.assign({},o||{},{t:'rasi',v}));draw();tkrUp()}});
}

