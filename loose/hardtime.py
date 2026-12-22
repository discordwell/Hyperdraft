import json,sys,time,urllib.request
base=sys.argv[1]; game=sys.argv[2]; seed=int(sys.argv[3]); turns=int(sys.argv[4])
def call(path,body=None):
    r=urllib.request.Request(base+'/api/table'+path,json.dumps(body).encode() if body is not None else None,{'Content-Type':'application/json','User-Agent':'Mozilla/5.0'})
    t=time.monotonic(); d=json.load(urllib.request.urlopen(r,timeout=60)); return d,time.monotonic()-t
d,_=call('',{'game':game,'level':'hard','seed':seed})
i=d['id'] if 'id' in d else d['match']['id']; net=min(call(f'/{i}')[1] for _ in range(3)); waits=[]
def last(d): return d['last'] if 'last' in d else len(d['steps'])-1
n=0; t0=time.monotonic(); idle=0
while n<turns and time.monotonic()-t0<75:
    d,_=call(f'/{i}?since=100000&wait=0')
    if d.get('over'): break
    mv=[m for m in d.get('moves',[]) if not m.get('disabled_reason')]
    if not mv: time.sleep(.05); continue
    pick=next((m for m in mv if m['id'] in('end','keep') or m['kind'] in('end','end_turn','keep','done')),mv[-1])
    t=time.monotonic(); r,_=call(f'/{i}/move',{'move':pick['id'],'at':last(d)})
    if pick['kind'] in('end','end_turn') or pick['id']=='end':
        while True:
            d,_=call(f'/{i}?since=100000&wait=0')
            if d.get('over') or d.get('moves'): break
            time.sleep(.03)
        waits.append(round(time.monotonic()-t,2)); n+=1
print(game,base.split('//')[1][:12],'net',round(net,3),'their turns',waits,'mean',round(sum(waits)/max(1,len(waits)),2))
