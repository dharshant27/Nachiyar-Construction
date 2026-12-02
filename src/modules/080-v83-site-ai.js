/* ===== v83: Site AI ===== */
const AIV={sub:'ask',q:'',site:'',out:'',busy:false,boq:null,bq:{area:'',fl:'G+1',ql:'Standard',d:''},aud:null,days:'7',ent:null,eq:'',sum:'',per:'today'};
const AISUB=[['ask','🧮 Ask & calculate'],['boq','📋 BOQ'],['aud','🔍 Entry audit'],['ent','🗣 Smart entry'],['sum','📝 Summary']];
const aiF=t=>E(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
function safeCalc(e){e=String(e||'').replace(/(\d)\s*[x×]\s*(?=[\d(])/gi,'$1*').replace(/÷/g,'/').replace(/,/g,'').replace(/\^/g,'**');if(!/^[0-9+\-*/().\s%]+$/.test(e)||e.length>240)throw new Error('bad expression');const v=Function('"use strict";return ('+e+')')();if(typeof v!=='number'||!isFinite(v))throw new Error('not a number');return Math.round(v*1e6)/1e6}
const AITOOLS=[{name:'calc',description:'Evaluate an arithmetic expression exactly (+ - * / ( ) ^ %). Use this for EVERY calculation, never do arithmetic in your head.',inputSchema:{type:'object',properties:{expr:{type:'string',description:'e.g. (12*10*0.4167)/35.3147'}},required:['expr']},execute:async i=>{try{return{result:safeCalc(i.expr)}}catch(e){return{error:String(e.message)}}}}];
const AIROLE='You are a senior civil / site engineer assistant for Nachiyar Construction, a residential construction company in Madurai, Tamil Nadu, India. Use Indian practice (IS codes, ft/inch, cft, sq.ft, bags, kg). Reply in the same language as the question (Tamil or English). Be concise and practical. Always state assumptions (wastage, mix ratio, etc.). ';
function aiSiteCtx(site){if(!site)return'';const k=skey(site);let t='Site: '+sD(site)+'. ';try{t+='Info: '+JSON.stringify(S.sinfo[k]||{}).slice(0,600)+' ';t+='Specifications: '+JSON.stringify(((S.sspec[k]||{}).rows)||[]).slice(0,2500)}catch(e){}return t}
function aiSiteSel(){return'<label>Site (optional – gives the AI the site’s specifications)</label><select data-aiv="site"><option value="">— none —</option>'+siteNames().map(n=>'<option value="'+E(n)+'"'+(n===AIV.site?' selected':'')+'>'+E(siteLbl(n))+'</option>').join('')+'</select>'}
function vAi(){
  let h='<div class="sl">'+AISUB.map(t=>'<button data-act="saisub" data-s="'+t[0]+'" class="'+(AIV.sub===t[0]?'here':'')+'">'+t[1]+'</button>').join('')+'</div>';
  if(!S.smp)h+='<div class="card" style="border-left:4px solid var(--ac)"><b>AI is not available in this view</b><div class="mu">Open the app from the Claude app / web to use AI. The rule-based checks and thumb-rule estimates still work.</div></div>';
  if(AIV.sub==='ask')h+='<div class="card"><b>Ask a site / technical question</b><div class="mu">Concrete & steel quantities, mix ratios, curing, plastering, brick work, slab / beam / column doubts, unit conversions… Tamil or English. Every calculation is done exactly by a calculator, not guessed.</div>'+aiSiteSel()+'<div class="row sp" style="align-items:center"><label style="margin:0">Your question</label>'+dictBtn('ai_q','flex:0;white-space:nowrap;font-size:20px;min-height:40px;padding:4px 16px')+'</div>'+(S.dict?'<div class="mu">🗣 அழுத்திப் பேசுங்க · ⏹ அழுத்தினா தானா Ask ஆகும்</div>':'')+'<textarea id="ai_q" rows="4" placeholder="e.g. 12×10 ft room-ku 5 inch slab concrete-ku cement, sand, jalli evlo venum? (1:2:4)">'+E(AIV.q)+'</textarea><button class="p" data-act="saiask" style="width:100%;margin-top:8px"'+(AIV.busy||!S.smp?' disabled':'')+'>'+(AIV.busy?'Thinking…':'🤖 Ask')+'</button></div><div class="card" id="ai_out" style="'+(AIV.out?'':'display:none')+'">'+aiF(AIV.out)+'</div>';
  else if(AIV.sub==='boq'){const b=AIV.bq;h+='<div class="card"><b>BOQ / material list generator</b><div class="mu">Describe the building. You get a quick thumb-rule estimate instantly, and an AI-detailed BOQ that is cross-checked against it.</div>'+aiSiteSel()+'<div class="g2"><div><label>Built-up area (sq.ft)</label><input id="bq_a" inputmode="decimal" value="'+E(b.area)+'"></div><div><label>Floors</label><select id="bq_f">'+['G','G+1','G+2','G+3'].map(x=>'<option'+(b.fl===x?' selected':'')+'>'+x+'</option>').join('')+'</select></div></div><label>Quality</label><select id="bq_q">'+['Basic','Standard','Premium'].map(x=>'<option'+(b.ql===x?' selected':'')+'>'+x+'</option>').join('')+'</select><label>Details (optional)</label><textarea id="bq_d" rows="3" placeholder="e.g. 3 bedrooms, 2 bath, stilt parking, RCC roof, wire-cut brick, vitrified tiles">'+E(b.d)+'</textarea><div class="row" style="margin-top:8px"><button class="g" data-act="saiboq" data-m="q">⚡ Quick estimate</button><button class="p" data-act="saiboq" data-m="ai"'+(AIV.busy||!S.smp?' disabled':'')+'>'+(AIV.busy?'Working…':'🤖 AI detailed BOQ')+'</button></div></div>'+boqHtml()}
  else if(AIV.sub==='aud')h+='<div class="card"><b>Entry audit – catch mistakes & fraud</b><div class="mu">Checks recent vouchers, labour sheets and claims for wrong rates, extra zeros, duplicates, odd quantities and suspicious patterns. Rules run first, then the AI reviews the same data.</div><label>Period</label><select data-aiv="days">'+[['3','Last 3 days'],['7','Last 7 days'],['30','Last 30 days']].map(x=>'<option value="'+x[0]+'"'+(AIV.days===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select><button class="p" data-act="saiaud" style="width:100%;margin-top:8px"'+(AIV.busy?' disabled':'')+'>'+(AIV.busy?'Checking…':'🔍 Run audit')+'</button></div>'+audHtml();
  else if(AIV.sub==='ent')h+='<div class="card"><b>Smart entry – type or speak, AI fills the voucher</b><div class="row sp" style="align-items:center"><div class="mu">Write it naturally, Tamil or English.'+(S.dict?' 🗣 அழுத்திப் பேசுங்க · ⏹ அழுத்தினா தானா Read & fill ஆகும்.':' Use the 🎤 on your keyboard to speak.')+'</div>'+dictBtn('ai_e','flex:0;white-space:nowrap;font-size:20px;min-height:40px;padding:4px 16px')+'</div><textarea id="ai_e" rows="4" placeholder="e.g. Dinesh site-ku Alamelu-vitta 50 bag cement 400 rate, 2 load sand 900, 5000 UPI paid">'+E(AIV.eq)+'</textarea><button class="p" data-act="saient" style="width:100%;margin-top:8px"'+(AIV.busy||!S.smp?' disabled':'')+'>'+(AIV.busy?'Reading…':'🤖 Read & fill')+'</button></div>'+entHtml();
  else h+='<div class="card"><b>AI summary & advice</b><div class="mu">A short Tamil briefing of what happened, what is risky and what to do next.</div><label>Period</label><select data-aiv="per"><option value="today"'+(AIV.per==='today'?' selected':'')+'>Today</option><option value="week"'+(AIV.per==='week'?' selected':'')+'>This week</option></select><button class="p" data-act="saisum" style="width:100%;margin-top:8px"'+(AIV.busy||!S.smp?' disabled':'')+'>'+(AIV.busy?'Writing…':'📝 Write summary')+'</button></div>'+(AIV.sum?'<div class="card">'+aiF(AIV.sum)+'<div class="row" style="margin-top:8px"><button data-act="saicopy" data-w="sum">Copy</button></div></div>':'');
  $('#view').innerHTML=h;
}
/* ---- BOQ ---- */
function boqBase(area,fl,ql){
  const a=num(area),k={Basic:.9,Standard:1,Premium:1.12}[ql]||1,f=({G:1,'G+1':1.05,'G+2':1.1,'G+3':1.15})[fl]||1;
  const L=[['Cement','Bag (50 kg)',.40*k*f],['Steel (TMT)','Kg',4*k*f],['Sand','Cft',1.2*k],['Aggregate (jelly)','Cft',1.35*k],['Bricks / blocks','Nos',8],['Flooring tiles','Sq.ft',1.15],['Paint (interior + exterior)','Litre',.18*k],['Electrical points','Nos',a/90],['Plumbing fixtures','Set',a/450]];
  return L.map(x=>({n:x[0],u:x[1],q:Math.round(a*x[2]*(x[0]==='Electrical points'||x[0]==='Plumbing fixtures'?1/a:1)*(x[0]==='Electrical points'||x[0]==='Plumbing fixtures'?1:1)),b:1})).map((x,i)=>{if(x.n==='Electrical points')x.q=Math.round(a/90);if(x.n==='Plumbing fixtures')x.q=Math.max(1,Math.round(a/450));return x});
}
function boqHtml(){
  const B=AIV.boq;if(!B)return'';
  const rows=B.items.map(i=>{const bs=B.base.find(x=>low(x.n).split(' ')[0]===low(i.n).split(' ')[0]),ratio=bs&&bs.q>0?num(i.q)/bs.q:null,flag=ratio!=null&&(ratio>1.6||ratio<.5);
    return'<tr><td>'+E(i.n)+(i.note?'<div class="mu" style="white-space:normal">'+E(i.note)+'</div>':'')+'</td><td>'+E(i.u||'')+'</td><td class="r"><b>'+E(i.q)+'</b></td><td class="r" style="color:'+(flag?'#c62828':'inherit')+'">'+(bs?bs.q:'-')+(flag?' ⚠':'')+'</td></tr>'}).join('');
  return'<div class="card"><b>'+(B.ai?'🤖 AI BOQ':'⚡ Quick estimate')+' – '+E(B.title)+'</b><div class="sc" style="margin-top:6px"><table><tr><th>Material</th><th>Unit</th><th class="r">Qty</th><th class="r">Thumb-rule</th></tr>'+rows+'</table></div>'+(B.ai?'<div class="mu" style="margin-top:6px">⚠ marks a quantity far from the thumb-rule – double-check it.</div>':'<div class="mu" style="margin-top:6px">Indicative thumb-rule (±25%). Use the AI BOQ for a detailed list.</div>')+(B.as&&B.as.length?'<div class="mu" style="margin-top:6px"><b>Assumptions:</b> '+E(B.as.join(' · '))+'</div>':'')+'<div class="row" style="margin-top:8px"><button class="p" data-act="saiind">📝 Make material indent</button><button data-act="saicopy" data-w="boq">Copy</button></div></div>';
}
async function saiBoq(m){
  const b=AIV.bq;b.area=($('#bq_a')||{}).value||b.area;b.fl=($('#bq_f')||{}).value||b.fl;b.ql=($('#bq_q')||{}).value||b.ql;b.d=($('#bq_d')||{}).value||b.d;
  if(!(num(b.area)>0))return note('Enter the built-up area',1);
  const base=boqBase(b.area,b.fl,b.ql),title=b.area+' sq.ft · '+b.fl+' · '+b.ql;
  if(m==='q'){AIV.boq={items:base,base,title,ai:false,as:['Thumb-rule per sq.ft of built-up area']};vAi();return}
  AIV.busy=true;vAi();
  const r=await aiCall(s=>s.json(AIROLE+'Prepare a Bill of Quantities (material list) for a residential building. '+aiSiteCtx(AIV.site)+' Built-up area '+b.area+' sq.ft, '+b.fl+', quality '+b.ql+'. Extra details: '+(b.d||'none')+'. Thumb-rule check (indicative, use as sanity check): '+base.map(x=>x.n+' '+x.q+' '+x.u).join('; ')+'. Use the calc tool for arithmetic. Return ONLY JSON: {"items":[{"n":"material","u":"unit","q":number,"note":"short basis"}],"assumptions":["..."]}. 15 to 30 items covering civil (cement, steel, sand, aggregate, bricks, shuttering), finishing (tiles, paint, putty, waterproofing), electrical, plumbing and doors/windows. Quantities must be plain numbers.',{tools:AITOOLS,cache:false}));
  AIV.busy=false;
  if(r&&Array.isArray(r.items)){const items=r.items.filter(i=>i&&i.n&&num(i.q)>0).map(i=>({n:String(i.n),u:String(i.u||''),q:Math.round(num(i.q)*100)/100,note:String(i.note||'')}));AIV.boq={items,base,title,ai:true,as:Array.isArray(r.assumptions)?r.assumptions.map(String):[]}}
  else if(r)note('AI did not return a usable list – try again',1);
  vAi();
}
async function saiInd(){
  const B=AIV.boq;if(!B)return;const site=AIV.site||(siteNames()[0]||'');
  ovx('<b>Make material indent</b><label>Site</label>'+siteSel('sx_s',AIV.site)+'<div class="mu" style="margin-top:6px">Only the main construction materials (first 6 items by default). You can edit on the Indent screen.</div><label>Needed by</label><input type="date" id="sx_d" value="'+dAdd(today(),7)+'">','Create indent',async d=>{
    const st=d.querySelector('#sx_s').value;if(!st){note('Choose a site',1);return false}
    const items=B.items.slice(0,6).map(i=>({n:i.n,q:String(i.q),u:i.u}));const id='in'+Date.now().toString(36);
    try{await S.db.collection('indent').doc(id).set({id,site:st,items,need:d.querySelector('#sx_d').value,note:'From AI BOQ ('+B.title+')',status:'pending',by:S.me.id,byName:chMe(),ts:Date.now()});note('Indent created – see Material Indent');go('indent')}catch(e){note('Could not save: '+(e.code||e.message),1);return false}return true});
}
/* ---- Ask ---- */
async function saiAsk(){
  AIV.q=($('#ai_q')||{}).value||AIV.q;if(!AIV.q.trim())return note('Type your question',1);
  AIV.busy=true;AIV.out='';vAi();
  const r=await aiCall(s=>s(AIROLE+aiSiteCtx(AIV.site)+'\nQuestion: '+AIV.q,{tools:AITOOLS,cache:false,onText:({text})=>{AIV.out=text;const o=$('#ai_out');if(o){o.style.display='';o.innerHTML=aiF(text)}}}));
  AIV.busy=false;if(r&&r.text)AIV.out=r.text;vAi();
}
/* ---- Audit ---- */
function audMedians(){const m={};S.V.forEach(v=>(v.items||[]).forEach(i=>{const r=num(i.r);if(r>0&&i.n){const k=low(i.n);(m[k]=m[k]||[]).push(r)}}));const o={};Object.keys(m).forEach(k=>{const a=m[k].sort((x,y)=>x-y);o[k]={med:a[Math.floor(a.length/2)],n:a.length}});return o}
function audCollect(days){
  const from=dAdd(today(),-days),vs=S.V.filter(v=>(v.date||'')>=from).sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,70),med=audMedians(),F=[];
  vs.forEach(v=>{(v.items||[]).forEach(i=>{const md=med[low(i.n)],r=num(i.r);if(md&&md.n>=4&&r>0){const q=r/md.med;if(q>=1.5||q<=.6)F.push({ref:v.no,sev:q>=2||q<=.4?'high':'med',issue:'Rate '+i.n+' ₹'+r+' vs usual ₹'+md.med,why:'Usual rate from '+md.n+' earlier entries – possible typo / extra zero',rule:1})}if(num(i.q)>0&&num(i.q)>=1000&&!/kg|nos|cft|sq/i.test(i.u||''))F.push({ref:v.no,sev:'med',issue:'Large quantity: '+i.n+' '+i.q+' '+(i.u||''),why:'Check quantity / unit',rule:1})});
    const dup=vs.find(x=>x!==v&&x.vendor===v.vendor&&x.date===v.date&&Math.round(calc(x).total)===Math.round(calc(v).total)&&String(x.no)<String(v.no));if(dup)F.push({ref:v.no,sev:'high',issue:'Looks like a duplicate of '+dup.no,why:'Same vendor, date and total',rule:1});
    const wd=new Date((v.date||today())+'T00:00:00').getDay();if(wd===0&&calc(v).total>20000)F.push({ref:v.no,sev:'low',issue:'Large bill dated on a Sunday',why:'Check the date',rule:1})});
  const ls=(S.ls||[]).filter(x=>(x.date||'')>=from).slice(0,40),cl=(S.cl||[]).filter(c=>(c.date||'')>=from||(c.ts||0)>Date.now()-days*864e5).slice(0,30);
  const txt='VOUCHERS (no|date|site|vendor|items qty@rate|gst%|total|paid):\n'+vs.map(v=>[v.no,v.date,v.site,v.vendor,(v.items||[]).map(i=>i.n+' '+i.q+(i.u?' '+i.u:'')+'@'+i.r).join('; '),v.gst||0,Math.round(calc(v).total),Math.round(calc(v).paid)].join('|')).join('\n')+'\nLABOUR SHEETS (date|site|heads|cost):\n'+ls.map(x=>[x.date,x.site,shc(x).heads,Math.round(shc(x).cost)].join('|')).join('\n')+'\nCLAIMS (no|by|category|amount|desc):\n'+cl.map(c=>[c.no,c.byName,c.cat,c.amt,(c.desc||'').slice(0,40)].join('|')).join('\n')+'\nTYPICAL RATES: '+Object.keys(med).filter(k=>med[k].n>=4).slice(0,40).map(k=>k+' '+med[k].med).join('; ');
  return{F,txt,n:vs.length+ls.length+cl.length};
}
async function saiAud(){
  AIV.busy=true;AIV.aud=null;vAi();
  let C;try{C=audCollect(+AIV.days)}catch(e){AIV.busy=false;note('Could not read entries: '+e.message,1);vAi();return}
  AIV.aud={rules:C.F,ai:null,n:C.n};vAi();
  if(C.n){const r=await aiCall(s=>s.json(AIROLE+'You are auditing data entered by site staff for mistakes, corruption and fraud. Review the records below and list real concerns: wrong rate or unit, extra zeros, duplicate entries, quantities that do not fit the site, vendors billing unusual items, repeated round figures, labour headcount spikes, claims that look inflated or repeated, mismatches between labour and bills. Do NOT repeat trivial things. Be specific and give the voucher / claim / date reference. Return ONLY JSON: {"findings":[{"ref":"NC-0001 or date","sev":"high|med|low","issue":"short","why":"short reason","action":"what the admin should check"}],"verdict":"one line overall"}. If everything looks fine return an empty findings list.\n\n'+C.txt,{cache:false}));
    if(r)AIV.aud.ai=r}
  AIV.busy=false;vAi();
}
function audHtml(){
  const A=AIV.aud;if(!A)return'';const cl=s=>s==='high'?'#c62828':s==='med'?'#b45d00':'#62708a';
  const fd=(f,rl)=>'<div style="padding:9px 0;border-bottom:1px solid var(--ln)"><div><b style="color:'+cl(f.sev)+'">'+E((f.sev||'').toUpperCase())+'</b> · <b>'+E(f.ref||'')+'</b> – '+E(f.issue||'')+'</div><div class="mu">'+E(f.why||'')+(f.action?' → '+E(f.action):'')+'</div></div>';
  return'<div class="card"><b>📏 Rule checks</b> <span class="mu">('+A.n+' records read)</span>'+(A.rules.length?A.rules.map(f=>fd(f)).join(''):'<div class="mu" style="margin-top:6px">✔ No rule-based problems found.</div>')+'</div>'+(A.ai?'<div class="card"><b>🤖 AI review</b>'+(A.ai.verdict?'<div class="mu" style="margin:4px 0">'+E(A.ai.verdict)+'</div>':'')+((A.ai.findings||[]).length?A.ai.findings.map(f=>fd(f)).join(''):'<div class="mu">✔ AI found nothing suspicious.</div>')+'</div>':(A.n===0&&!AIV.busy?'<div class="card mu">No entries found in this period.</div>':S.smp&&!AIV.busy?'<div class="card mu">AI review not available right now.</div>':''));
}
/* ---- Smart entry ---- */
async function saiEnt(){
  AIV.eq=($('#ai_e')||{}).value||AIV.eq;if(!AIV.eq.trim())return note('Type the entry first',1);
  AIV.busy=true;AIV.ent=null;vAi();
  const sites=siteNames(),vs=vend().map(v=>v.name).filter(Boolean).slice(0,150);
  const r=await aiCall(s=>s.json('Extract a purchase voucher from the text (Tamil or English, may be Tanglish). Known sites: '+JSON.stringify(sites)+'. Known vendors: '+JSON.stringify(vs)+'. Today is '+today()+'. Pick the closest known site / vendor name if it clearly matches, otherwise keep the name as written. Return ONLY JSON: {"site":"","vendor":"","date":"YYYY-MM-DD","items":[{"n":"material","u":"unit","q":number,"r":number}],"paid":{"a":number,"m":"Cash|UPI|Bank|Cheque"},"rem":"","unclear":["things you were not sure about"]}. Use 0 or empty when not stated; never invent numbers.\nTEXT: '+AIV.eq,{cache:false}));
  AIV.busy=false;if(r&&Array.isArray(r.items))AIV.ent=r;else if(r)note('Could not understand – please rewrite',1);vAi();
}
function entHtml(){
  const e=AIV.ent;if(!e)return'';const tot=(e.items||[]).reduce((t,i)=>t+num(i.q)*num(i.r),0);
  return'<div class="card"><b>Check what AI understood</b><div class="mu">Site: <b>'+E(sD(e.site||'?'))+'</b> · Vendor: <b>'+E(e.vendor||'?')+'</b> · Date: <b>'+E(e.date||today())+'</b></div><div class="sc" style="margin-top:6px"><table><tr><th>Item</th><th>Unit</th><th class="r">Qty</th><th class="r">Rate</th><th class="r">Amount</th></tr>'+e.items.map(i=>'<tr><td>'+E(i.n)+'</td><td>'+E(i.u||'')+'</td><td class="r">'+E(i.q)+'</td><td class="r">'+E(i.r)+'</td><td class="r">'+R(num(i.q)*num(i.r))+'</td></tr>').join('')+'</table></div><div class="tl big"><span>Items total (before GST)</span><b>₹ '+R(tot)+'</b></div>'+(e.paid&&num(e.paid.a)>0?'<div class="mu">Paid now: ₹ '+R(e.paid.a)+' ('+E(e.paid.m||'Cash')+')</div>':'')+((e.unclear||[]).length?'<div class="mu" style="color:#b45d00;margin-top:4px">⚠ Not sure about: '+E(e.unclear.join('; '))+'</div>':'')+'<button class="p" data-act="saiform" style="width:100%;margin-top:8px">➡ Open in voucher form to review & save</button></div>';
}
function saiForm(){
  const e=AIV.ent;if(!e)return;if(!tabKeys().includes('form'))return note('You do not have permission to add vouchers',1);
  S.cur={no:null,date:/^\d{4}-\d\d-\d\d$/.test(e.date||'')?e.date:today(),site:e.site||'',vendor:e.vendor||'',items:(e.items||[]).map(i=>({n:i.n,u:i.u||'',q:String(i.q||''),r:String(i.r||''),b:''})),pays:e.paid&&num(e.paid.a)>0?[{d:today(),a:String(e.paid.a),m:e.paid.m||'Cash'}]:[],rem:(e.rem||'')+' (AI-filled – please verify)'};
  S.photos=[];S.tok++;go('form');
}
/* ---- Summary ---- */
async function saiSum(){
  AIV.busy=true;AIV.sum='';vAi();
  let f='';try{const d=today();f+=dayRows(d).text+'\n';if(AIV.per==='week'){for(let i=1;i<7;i++)f+=dayRows(dAdd(d,-i)).text+'\n'}}catch(e){}
  try{f+='Smart alerts: '+smartList().map(x=>x.tx).join('; ')+'\n'}catch(e){}
  try{const cm=cbCostMap();f+='Site finance: '+cbSites().map(n=>{const x=cbSum(n,cm);return n+' billed '+Math.round(x.billed)+' received '+Math.round(x.rec)+' cost '+Math.round(x.cost)+' profit '+Math.round(x.profit)}).join(' | ')}catch(e){}
  const r=await aiCall(s=>s(AIROLE+'Write a short briefing in Tamil (simple, spoken Tamil, English words for technical terms) for the managing director. Use these facts only; do not invent numbers. Structure: 1) Ennanu nadanthuchu (3-4 lines) 2) Risk / kavanikka vendiyathu (bullets) 3) Inniki seyya vendiyathu (3-5 bullets). Facts:\n'+f.slice(0,6000),{cache:false}));
  AIV.busy=false;if(r&&r.text)AIV.sum=r.text;vAi();
}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.aiv){AIV[t.dataset.aiv]=t.value;if(t.dataset.aiv==='site'||S.tab==='ai'){const q=$('#ai_q');if(q)AIV.q=q.value;vAi()}}});
document.addEventListener('input',e=>{const t=e.target;if(!t)return;if(t.id==='ai_q')AIV.q=t.value;else if(t.id==='ai_e')AIV.eq=t.value;else if(t.id==='bq_d')AIV.bq.d=t.value});
function saiCopy(w){let t='';if(w==='sum')t=AIV.sum;else if(AIV.boq)t=AIV.boq.title+'\n'+AIV.boq.items.map(i=>i.n+' – '+i.q+' '+(i.u||'')).join('\n');try{navigator.clipboard.writeText(t);note('Copied')}catch(e){note('Could not copy',1)}}

