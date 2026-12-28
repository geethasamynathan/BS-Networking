'use strict';
const E=window.EcoSort, $=id=>document.getElementById(id), key='ecosort-batches-v1';
let records=[];
function message(text,error=false){$('message').textContent=text;$('message').classList.toggle('error',error);}
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(saved))throw Error('Invalid storage');records=saved;}catch{message('Saved batches could not be loaded.',true);}
function save(next){try{localStorage.setItem(key,JSON.stringify(next));records=next;return true;}catch{message('Could not save in this browser.',true);return false;}}
E.materials.forEach(material=>{const option=document.createElement('option');option.value=material;option.textContent=material;$('material').append(option);});
function cell(row,text,secondary){const td=document.createElement('td');td.textContent=text;if(secondary){const small=document.createElement('small');small.textContent=secondary;td.append(small);}row.append(td);return td;}
function render(){
  const totals=E.totals(records);
  for(const k of Object.keys(totals)) $(k).textContent=k==='weight'?totals[k].toFixed(2):totals[k];
  const visible=E.filter(records,$('filter').value).slice().reverse();
  $('records').replaceChildren();$('empty').hidden=visible.length!==0;
  for(const r of visible){
    const row=document.createElement('tr');cell(row,r.batch,r.material);cell(row,r.weight.toFixed(2));cell(row,new Date(r.createdAt).toLocaleString());
    const status=cell(row,'');const badge=document.createElement('span');badge.className='status '+r.status;badge.textContent=r.status==='pending'?'Pending':'Processed';status.append(badge);
    const action=cell(row,'');
    if(r.status==='pending'){
      const button=document.createElement('button');button.className='resolve';button.type='button';button.textContent='Mark processed';button.setAttribute('aria-label','Mark '+r.batch+' processed');
      button.addEventListener('click',()=>{try{if(save(E.process(records,r.id))){message('Batch marked processed.');render();}}catch(e){message(e.message,true);}});action.append(button);
    }else action.textContent='—';
    $('records').append(row);
  }
}
function uniqueId(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
$('batch-form').addEventListener('submit',event=>{
  event.preventDefault();
  try{const next=E.register(records,{batch:$('batch').value,material:$('material').value,weight:$('weight-input').value},uniqueId());
    if(save(next)){event.target.reset();message('Intake batch registered.');render();}
  }catch(e){message(e.message,true);}
});
$('filter').addEventListener('change',render);
fetch('version.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Version unavailable');return r.json();}).then(v=>{$('version').textContent=v.version+' / '+v.commit.slice(0,12);}).catch(()=>{$('version').textContent='Version unavailable';});
render();
