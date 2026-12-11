import os, json, time, hmac

PAGE = """<!doctype html><meta charset=utf-8><title>SmartCart SRE Lab</title><style>body{font:18px Arial;background:#eef2f7;margin:40px}main{max-width:760px;margin:auto;background:white;padding:30px;border-radius:12px}button{padding:12px;margin:6px;color:white;border:0;border-radius:6px}pre{background:#eee;padding:16px;white-space:pre-wrap}input{padding:10px}</style><main><h1>SmartCart Shopping Service</h1><p>Simulate a payment workflow. No real orders or payments.</p><input id="token" type="password" placeholder="Lab token"><p><button style="background:green" onclick="run('normal')">Normal order</button><button style="background:#a65b00" onclick="run('slow')">Slow order</button><button style="background:#b91c1c" onclick="run('error')">Failed order</button><button style="background:#334155" onclick="burst()">10 orders (3 fail)</button></p><pre id="result">Ready</pre><script>async function run(mode){let t=performance.now();try{let r=await fetch('/order?mode='+mode,{method:'POST',headers:{'X-Lab-Token':document.getElementById('token').value}});let d=await r.json();document.getElementById('result').textContent=JSON.stringify({httpStatus:r.status,clientMs:Math.round(performance.now()-t),...d},null,2);return r.status}catch(e){document.getElementById('result').textContent=e.message;return 0}}async function burst(){let failures=0;for(let i=0;i<10;i++){if(await run(i<3?'error':'normal')===500)failures++}document.getElementById('result').textContent='Batch complete: '+failures+' HTTP 500 responses out of 10 attempts.'}</script></main>"""

def response(status, body, html=False):
    return {'statusCode':status,'headers':{'content-type':'text/html; charset=utf-8' if html else 'application/json','cache-control':'no-store'},'body':body if html else json.dumps(body)}

def handler(event, context):
    path=event.get('rawPath','/')
    method=event.get('requestContext',{}).get('http',{}).get('method','GET')
    if path=='/' and method=='GET': return response(200,PAGE,True)
    if path=='/health' and method=='GET': return response(200,{'status':'healthy'})
    if path!='/order' or method!='POST': return response(404,{'message':'Not found'})
    token=event.get('headers',{}).get('x-lab-token','')
    if not hmac.compare_digest(token.encode(),os.environ['LAB_TOKEN'].encode()): return response(403,{'message':'Invalid lab token'})
    mode=(event.get('queryStringParameters') or {}).get('mode','normal')
    if mode not in ('normal','slow','error'): return response(400,{'message':'Invalid mode'})
    start=time.perf_counter(); status=200; reason='Order successful'
    rid=context.aws_request_id
    trace=os.environ.get('_X_AMZN_TRACE_ID','').split(';')[0].removeprefix('Root=')
    def log(stage,level='INFO',**extra):
        print(json.dumps(dict(stage=stage,level=level,requestId=rid,traceId=trace,mode=mode,**extra)))
    time.sleep(0.1); log('validate-product')
    if mode=='slow':
        log('process-payment','WARN',reason='Payment processing slow'); time.sleep(3)
    elif mode=='error':
        status=500; reason='Payment service unavailable'; log('process-payment','ERROR',reason=reason)
    else:
        time.sleep(0.2); log('process-payment')
    elapsed=round((time.perf_counter()-start)*1000,2)
    print(json.dumps({'_aws':{'Timestamp':int(time.time()*1000),'CloudWatchMetrics':[{'Namespace':'SmartCart/SRE','Dimensions':[['Service']],'Metrics':[{'Name':'OrderRequests','Unit':'Count'},{'Name':'FailedOrders','Unit':'Count'},{'Name':'OrderLatency','Unit':'Milliseconds'}]}]},'Service':os.environ['SERVICE_NAME'],'OrderRequests':1,'FailedOrders':int(status==500),'OrderLatency':elapsed,'stage':'order-complete','level':'ERROR' if status==500 else 'INFO','requestId':rid,'traceId':trace,'mode':mode,'status':status,'reason':reason,'durationMs':elapsed}))
    return response(status,{'message':reason,'mode':mode,'requestId':rid,'traceId':trace,'durationMs':elapsed})
