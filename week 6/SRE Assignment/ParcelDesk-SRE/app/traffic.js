'use strict';
// Controlled, local workload. A cycle makes one list, book, track and dispatch request.
const duration=Number(process.argv[2]||360), users=Number(process.argv[3]||3);
if(!Number.isInteger(duration)||duration<1||duration>1800||!Number.isInteger(users)||users<1||users>12){console.error('Usage: node traffic.js <seconds 1-1800> <workers 1-12>');process.exit(1);}
const base='http://127.0.0.1:'+ (process.env.PORT||8080);
const end=Date.now()+duration*1000;let total=0, failed=0;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function request(p,data){
  total++;
  try{
    const r=await fetch(base+p,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(8000)});
    if(!r.ok)failed++;return r.ok?await r.json():null;
  }catch{failed++;return null;}
}
async function worker(i){
  await pause(i*120);
  while(Date.now()<end){
    await request('/api/shipments');
    const s=await request('/api/shipments',{destination:['Chennai','Coimbatore','Madurai','Kochi'][i%4],service:i%2?'Express':'Standard'});
    if(s){await request('/api/track?id='+s.id);await request('/api/dispatch',{id:s.id});}
    await pause(1200);
  }
}
const timer=setInterval(()=>console.log(new Date().toISOString(),{total,failed}),15000);
Promise.all(Array.from({length:users},(_,i)=>worker(i))).then(()=>{clearInterval(timer);console.log('Finished',{total,failed});});
