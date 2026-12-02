/* ===== Site name + location everywhere (auto) ===== */
(function(){
  let busy=0,pend=0,sig=null,rx=null,map=null;
  const SKIP={SCRIPT:1,STYLE:1,OPTION:1,SELECT:1,TEXTAREA:1,INPUT:1,NOSCRIPT:1,TITLE:1,CANVAS:1,SVG:1,TEXT:1};
  function build(){
    try{
      const names=[];try{siteNames().forEach(n=>names.push(n))}catch(e){}
      ((S.M&&S.M.site)||[]).forEach(n=>{if(names.indexOf(n)<0)names.push(n)});
      const m={},list=[];
      names.forEach(n=>{n=String(n||'').trim();if(n.length<3)return;const l=siteAddr(n);if(!l)return;m[n]=l;list.push(n)});
      const sg=list.map(n=>n+'|'+m[n]).join('~');
      if(sg===sig)return;sig=sg;map=m;
      list.sort((a,b)=>b.length-a.length);
      rx=list.length?new RegExp(list.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'):null;
    }catch(e){rx=null}
  }
  const wc=c=>/[A-Za-z0-9_]/.test(c||'');
  function proc(t){
    if(!rx||!t.nodeValue||t.__sl)return;
    const p=t.parentNode;if(!p||SKIP[p.tagName]||(p.closest&&p.closest('[contenteditable],[data-nosl],select,svg,textarea')))return;
    const v=t.nodeValue;rx.lastIndex=0;let m,last=0,hit=false;const fr=document.createDocumentFragment();
    while((m=rx.exec(v))){
      const n=m[0],i=m.index,e=i+n.length;
      if(wc(v[i-1])||wc(v[e]))continue;
      const loc=map[n];if(!loc)continue;
      const after=v.slice(e,e+loc.length+6);
      if(/^\s*[·•\-–,]\s*(📍)?/.test(after)&&after.replace(/^\s*[·•\-–,]\s*(📍)?\s*/,'').toLowerCase().indexOf(loc.slice(0,12).toLowerCase())===0)continue;
      const nx=t.nextSibling;if(e>=v.length&&nx&&nx.nodeType===1&&nx.classList&&nx.classList.contains('sloc'))continue;
      hit=true;fr.appendChild(document.createTextNode(v.slice(last,e)));
      const sp=document.createElement('span');sp.className='sloc';sp.textContent=' · 📍'+loc;fr.appendChild(sp);last=e;
    }
    if(!hit){t.__sl=1;return}
    fr.appendChild(document.createTextNode(v.slice(last)));
    busy=1;try{p.replaceChild(fr,t)}catch(e){}busy=0;
  }
  function scan(root){
    if(!root)return;
    if(root.nodeType===3){proc(root);return}
    if(root.nodeType!==1||SKIP[root.tagName])return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),a=[];let n;
    while((n=w.nextNode()))a.push(n);
    a.forEach(proc);
  }
  function run(){pend=0;build();if(!rx)return;scan(document.body)}
  function q(){if(pend)return;pend=1;(window.requestAnimationFrame||setTimeout)(run)}
  window.slScan=q;
  function start(){
    const st=document.createElement('style');st.textContent='.sloc{font-weight:500;font-size:.82em;opacity:.8}';document.head.appendChild(st);
    try{new MutationObserver(()=>{if(busy)return;q()}).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}
    setInterval(q,2500);q();
  }
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();


