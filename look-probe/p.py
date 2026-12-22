import json,time,threading,socket,pathlib,http.client,random
D=pathlib.Path('/tmp/look-probe'); C=D/'ctl'
def rq(m,p,b=None,t=60):
    c=http.client.HTTPConnection('127.0.0.1',8439,timeout=t); c.request(m,p,None if b is None else json.dumps(b),{'content-type':'application/json','accept':'application/json, text/event-stream'}); r=c.getresponse(); x=r.read(); c.close()
    try: return r.status,json.loads(x)
    except ValueError: return r.status,x[:200]
def ctl(k,v=None):
    f=C/k
    if v is None: f.unlink(missing_ok=True)
    else: f.write_text(str(v))
for k in('slow','os','val'): ctl(k)
T='/api/table'
def tool(name,**a):
    s,b=rq('POST','/mcp',{'jsonrpc':'2.0','id':1,'method':'tools/call','params':{'name':name,'arguments':a}})
    try: return b['result']['content'][0]['text']
    except Exception: return (s,b)
def go(p):
    ok=[m for m in p['moves'] if not m['why_not']]; return next((m for m in ok if m['kind'] in('pass','end','end_turn','keep')),ok[-1])
def disk(i): return json.loads((D/'table'/f'{i}.json').read_text())
print('== slow disk, bot foe')
s,p=rq('POST',T,{'game':'cats','seed':4}); i=p['id']; ctl('slow',.4); seen=[]; 
for n in range(6):
    if p['over']: break
    if p['turn']!='you':
        p=rq('GET',f"{T}/{i}?since={p['last']}&wait=20")[1]; continue
    t=time.time(); p=rq('POST',f'{T}/{i}/move',{'move':go(p)['id'],'at':p['last']})[1]; seen.append((round(time.time()-t,1),p['late'],p['refused'],p['turn']))
print(seen); ctl('slow')
def play_on(label,turns=8):
    s,p=rq('POST',T,{'game':'cats','seed':5}); i=p['id']; n=0; w=0; t0=time.time()
    while n<turns and not p['over'] and time.time()-t0<25:
        if p['turn']=='you': p=rq('POST',f'{T}/{i}/move',{'move':go(p)['id'],'at':p['last']})[1]; n+=1
        else:
            t=time.time(); q=rq('GET',f"{T}/{i}?since={p['last']}&wait=5"); p=q[1] if isinstance(q[1],dict) and 'last' in q[1] else p; w=max(w,time.time()-t)
    print(label,'moves made',n,'last',p['last'],'turn',p['turn'],'longest wait',round(w,1),'status',s)
    return i,p
ctl('os',1); play_on('disk full:'); ctl('os')
print('== non-OSError while the bot plays')
s,p=rq('POST',T,{'game':'cats','seed':6}); i=p['id']
for _ in range(12):
    if p['turn']!='you': p=rq('GET',f"{T}/{i}?since={p['last']}&wait=5")[1]; continue
    ctl('slow',.3); r=[]; th=threading.Thread(target=lambda:r.append(rq('POST',f'{T}/{i}/move',{'move':go(p)['id'],'at':p['last']}))); th.start(); th.join(); p=r[0][1]; ctl('slow')
    if p['turn']=='foe': ctl('val',1); break
time.sleep(4); ctl('val'); a=[]
for _ in range(3): t=time.time(); p=rq('GET',f"{T}/{i}?since={p['last']}&wait=3")[1]; a.append((p['last'],p['turn'],round(time.time()-t,1)))
print(a)
print('== guest cut off while its move is written')
s,p=rq('POST',T,{'game':'cats','seed':7,'guest':'foe'}); i=p['id']; code=p['guest']['code']; print(str(tool('sit',code=code,name='X'))[:80])
def pages(): 
    p=rq('GET',f'{T}/{i}')[1]; return p
for _ in range(20):
    p=pages()
    if p['turn']=='you': p=rq('POST',f'{T}/{i}/move',{'move':go(p)['id'],'at':p['last']})[1]
    else: break
txt=tool('look',code=code); import re
print('guest to move:', 'YOUR MOVE' in str(txt)); hs=re.findall(r'^\s*-?\s*`?([a-z_]+(?::[^\s`]+)?)`?',str(txt).split('YOUR MOVE')[-1],re.M); print(str(txt).split('YOUR MOVE')[-1][:400])
json.dump({'i':i,'code':code,'last':p['last']},open(D/'g.json','w'))
print('== growth'); n0=len(list((D/'table').glob('*'))); t=time.time(); k=0
while time.time()-t<5: rq('POST',T,{'game':'cats'}); k+=1
fs=list((D/'table').glob('*')); print('matches/s one client',k/5,'files',len(fs)-n0,'bytes each',sum(f.stat().st_size for f in fs)//len(fs))
