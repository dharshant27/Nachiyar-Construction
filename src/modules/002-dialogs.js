/* ================= DIALOGS ================= */
const PMODES=['Cash','UPI','Bank','Cheque','Other'];
function modeSel(def,id){return'<select'+(id?' id="'+id+'"':'')+'>'+PMODES.map(m=>'<option'+(m===def?' selected':'')+'>'+m+'</option>').join('')+'</select>'}
async function payPh(files,meta){const ph=[];for(const f of (files||[]).slice(0,5)){try{const d=await shrink(f),id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await S.db.collection('photos').doc(id).set(Object.assign({data:d,by:S.me.name,ts:Date.now(),pay:1},meta||{}));ph.push(id)}catch(e){note('Screenshot failed ('+f.name+'): '+(e.message||e.code||''),1)}}return ph}
const proofBtn=ph=>ph&&ph.length?' <button data-act="clphv" data-ph="'+E(ph.join(','))+'" style="display:inline;width:auto;padding:2px 8px;margin:0 0 0 4px">🧾 Proof</button>':'';
function dlg(html){
  return new Promise(res=>{
    const d=document.createElement('div');d.className='ov';
    d.innerHTML='<div class="card">'+html+'<div class="row" style="margin-top:10px"><button class="p" id="dok">OK</button><button id="dno">Cancel</button></div></div>';
    document.body.appendChild(d);
    const done=v=>{d.remove();res(v)};
    d.querySelector('#dno').onclick=()=>done(null);
    d.querySelector('#dok').onclick=()=>{const v=[...d.querySelectorAll('input:not([type=file]),select')].map(i=>i.value.trim());v.files=[...d.querySelectorAll('input[type=file]')].map(i=>[...i.files]);done(v)};
    const f=d.querySelector('input');if(f)f.focus();
  });
}
async function cf(t){return(await dlg('<b>'+E(t)+'</b>'))!==null}

