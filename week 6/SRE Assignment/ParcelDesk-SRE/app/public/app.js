'use strict';
const $ = id => document.getElementById(id);
function notice(message,error=false){$('notice').textContent=message;$('notice').className=error?'error':'';}
async function api(path,method='GET',data){
  const r=await fetch(path,{method,headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});
  const result=await r.json();
  if(!r.ok)throw new Error(result.error+' (HTTP '+r.status+')');
  return result;
}
function cell(tr,value){const td=document.createElement('td');td.textContent=value;tr.append(td);return td;}
async function refresh(){
  const {shipments}=await api('/api/shipments');
  $('rows').replaceChildren();$('count').textContent=shipments.length+' shown';
  for(const s of shipments){
    const tr=document.createElement('tr');cell(tr,s.id);cell(tr,s.destination);cell(tr,s.service);
    const td=cell(tr,'');const status=document.createElement('span');status.className='status '+s.status.toLowerCase();status.textContent=s.status;td.append(status);
    const action=cell(tr,'');
    if(s.status==='Booked'){
      const b=document.createElement('button');b.textContent='Dispatch';action.append(b);
      b.onclick=async()=>{b.disabled=true;try{await api('/api/dispatch','POST',{id:s.id});notice(s.id+' dispatched.');await refresh();}catch(e){notice(e.message,true);}finally{b.disabled=false;}};
    }else action.textContent='—';
    $('rows').append(tr);
  }
}
$('booking').onsubmit=async e=>{
  e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;
  try{const s=await api('/api/shipments','POST',Object.fromEntries(new FormData(e.target)));notice(s.id+' booked.');await refresh();}catch(e){notice(e.message,true);}finally{button.disabled=false;}
};
$('tracking').onsubmit=async e=>{
  e.preventDefault();$('trackResult').textContent='Searching…';
  try{const s=await api('/api/track?id='+encodeURIComponent(new FormData(e.target).get('id').trim().toUpperCase()));$('trackResult').textContent=s.id+' · '+s.destination+' · '+s.status;notice('Shipment found.');}catch(e){$('trackResult').textContent='';notice(e.message,true);}
};
$('refresh').onclick=()=>refresh().then(()=>notice('Register refreshed.')).catch(e=>notice(e.message,true));
refresh().catch(e=>notice(e.message,true));
