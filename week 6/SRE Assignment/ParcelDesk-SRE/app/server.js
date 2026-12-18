'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { randomUUID } = require('node:crypto');

const PORT = Number(process.env.PORT || 8080);
const buckets = [.025,.05,.1,.2,.3,.5,.75,1,1.5,2,3,5];
const routes = {
  'GET /api/shipments': 'list',
  'GET /api/track': 'track',
  'POST /api/shipments': 'book',
  'POST /api/dispatch': 'dispatch'
};
const shipments = [
  {id:'PD-1051',destination:'Coimbatore',service:'Standard',status:'Dispatched'},
  {id:'PD-1052',destination:'Chennai',service:'Express',status:'Booked'},
  {id:'PD-1053',destination:'Bengaluru',service:'Standard',status:'Booked'}
];
const destinations = ['Coimbatore','Chennai','Bengaluru','Madurai','Kochi','Hyderabad'];
const services = ['Standard','Express'];
const counts = new Map(), hist = new Map();
const business = {booked:0,dispatched:0,dispatch_failed:0};
let inFlight = 0, mode = 'normal', sequence = 1054;
const started = Date.now();
const wait = ms => new Promise(r => setTimeout(r, ms));
const rand = (a,b) => a + Math.random()*(b-a);
function labels(obj) {
  return '{'+Object.entries(obj).map(([k,v])=>k+'="'+v+'"').join(',')+'}';
}
function record(method,route,status,seconds) {
  const key=JSON.stringify({method,route,status:String(status)});
  counts.set(key,(counts.get(key)||0)+1);
  let h=hist.get(key);
  if(!h) {h={n:0,sum:0,b:buckets.map(()=>0)};hist.set(key,h);}
  h.n++;h.sum+=seconds;buckets.forEach((b,i)=>{if(seconds<=b)h.b[i]++;});
}
// Pre-register expected label combinations so a quiet error series starts at zero.
for (const [signature,operation] of Object.entries(routes)) {
  const [method,route]=signature.split(' ');
  const statuses={list:[200,500],track:[200,404,500],book:[201,400,500,503],dispatch:[200,400,404,409,500,503]}[operation];
  for(const status of statuses){
    const key=JSON.stringify({method,route,status:String(status)});
    counts.set(key,0);hist.set(key,{n:0,sum:0,b:buckets.map(()=>0)});
  }
}
function metrics(){
  const out=[];
  function family(name,type,help){out.push('# HELP '+name+' '+help,'# TYPE '+name+' '+type);}
  family('parceldesk_http_requests_total','counter','Completed business API requests.');
  for(const [key,n] of counts)out.push('parceldesk_http_requests_total'+labels(JSON.parse(key))+' '+n);
  family('parceldesk_http_request_duration_seconds','histogram','Business API handling duration in seconds.');
  for(const [key,h] of hist){
    const l=JSON.parse(key);
    buckets.forEach((b,i)=>out.push('parceldesk_http_request_duration_seconds_bucket'+labels({...l,le:String(b)})+' '+h.b[i]));
    out.push('parceldesk_http_request_duration_seconds_bucket'+labels({...l,le:'+Inf'})+' '+h.n,
      'parceldesk_http_request_duration_seconds_count'+labels(l)+' '+h.n,
      'parceldesk_http_request_duration_seconds_sum'+labels(l)+' '+h.sum);
  }
  family('parceldesk_http_in_flight','gauge','Business API requests currently being processed.');
  out.push('parceldesk_http_in_flight '+inFlight);
  family('parceldesk_shipments_total','counter','Shipment business events since process start.');
  for(const [event,n] of Object.entries(business))out.push('parceldesk_shipments_total'+labels({event})+' '+n);
  family('parceldesk_pending_shipments','gauge','Currently booked shipments awaiting dispatch in memory.');
  out.push('parceldesk_pending_shipments '+shipments.filter(s=>s.status==='Booked').length);
  family('parceldesk_fault_mode','gauge','Active training scenario (one-hot).');
  for(const m of ['normal','slow','dispatch-error'])out.push('parceldesk_fault_mode'+labels({mode:m})+' '+Number(m===mode));
  family('process_resident_memory_bytes','gauge','Node process resident memory in bytes.');
  out.push('process_resident_memory_bytes '+process.memoryUsage().rss);
  family('process_cpu_seconds_total','counter','Node process cumulative CPU seconds.');
  const cpu=process.cpuUsage();out.push('process_cpu_seconds_total '+(cpu.user+cpu.system)/1e6);
  family('process_start_time_seconds','gauge','Node process start time in epoch seconds.');
  out.push('process_start_time_seconds '+started/1000);
  return out.join('\n')+'\n';
}
function json(res,code,data){res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
async function body(req){
  let data='';for await(const chunk of req){data+=chunk;if(data.length>4096)throw new Error('Body too large');}
  return JSON.parse(data||'{}');
}
const staticFiles={'/':['index.html','text/html; charset=utf-8'],'/style.css':['style.css','text/css'],'/app.js':['app.js','text/javascript']};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost'), p=url.pathname, key=req.method+' '+p;
  if(req.method==='GET'&&p==='/metrics'){res.writeHead(200,{'Content-Type':'text/plain; version=0.0.4; charset=utf-8'});return res.end(metrics());}
  if(req.method==='GET'&&p==='/health'){return json(res,200,{status:'ok'});}
  if(p==='/lab/state'&&req.method==='GET')return json(res,200,{mode});
  if(p==='/lab/scenario'&&req.method==='POST'){
    // Only for the isolated lab; access is restricted to the VM's loopback via Compose.
    try{const b=await body(req);if(!['normal','slow','dispatch-error'].includes(b.mode))return json(res,400,{error:'Unknown mode'});
      mode=b.mode; console.log(JSON.stringify({ts:new Date().toISOString(),event:'scenario_changed',mode}));return json(res,200,{mode});}
    catch{return json(res,400,{error:'Invalid scenario'});}
  }
  if(req.method==='GET'&&staticFiles[p]){
    const [file,type]=staticFiles[p];res.writeHead(200,{'Content-Type':type});return res.end(fs.readFileSync(path.join(__dirname,'public',file)));
  }
  if(!routes[key])return json(res,404,{error:'Not found'});
  const start=performance.now(), requestId=randomUUID(), currentMode=mode;
  inFlight++;
  res.setHeader('X-Request-Id',requestId);
  let done=false;
  const finish=()=>{
    if(done)return;done=true;inFlight--;
    if(!res.writableFinished)return;
    const elapsed=(performance.now()-start)/1000;
    record(req.method,p,res.statusCode,elapsed);
    console.log(JSON.stringify({ts:new Date().toISOString(),requestId,method:req.method,route:p,status:res.statusCode,durationMs:Math.round(elapsed*1000),mode:currentMode}));
  };
  res.on('finish',finish);res.on('close',finish);
  try{
    await wait(currentMode==='slow'?rand(900,1600):rand(40,125));
    if(routes[key]==='list')return json(res,200,{shipments:shipments.slice(-40).reverse()});
    if(routes[key]==='track'){
      const s=shipments.find(x=>x.id===url.searchParams.get('id'));
      return s?json(res,200,s):json(res,404,{error:'Shipment not found'});
    }
    const b=await body(req);
    if(routes[key]==='book'){
      if(!destinations.includes(b.destination)||!services.includes(b.service))return json(res,400,{error:'Select a valid destination and service'});
      if(shipments.length>=20000)return json(res,503,{error:'Lab storage limit reached; restart in a planned new run'});
      const s={id:'PD-'+sequence++,destination:b.destination,service:b.service,status:'Booked'};
      shipments.push(s);business.booked++;return json(res,201,s);
    }
    const s=shipments.find(x=>x.id===b.id);
    if(!s)return json(res,404,{error:'Shipment not found'});
    if(s.status!=='Booked')return json(res,409,{error:'Shipment already dispatched'});
    if(currentMode==='dispatch-error'&&Math.random()<.6){
      business.dispatch_failed++;return json(res,503,{error:'Dispatch partner unavailable; retry later'});
    }
    s.status='Dispatched';business.dispatched++;return json(res,200,s);
  }catch(e){return json(res,e instanceof SyntaxError?400:500,{error:'Request could not be processed'});}
});
server.listen(PORT,process.env.HOST || '127.0.0.1',()=>console.log('ParcelDesk listening on '+PORT));
