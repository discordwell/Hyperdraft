import json,sys,urllib.request,random,time
B='http://127.0.0.1:8621/api/table/'+sys.argv[1]; until=int(sys.argv[2])
def get(u,d=None):
    r=urllib.request.Request(u,data=json.dumps(d).encode() if d is not None else None,headers={'Content-Type':'application/json'}); return json.load(urllib.request.urlopen(r,timeout=60))
random.seed(3); n=0; kinds={}
p=get(B+'?since=99999')
while n<400:
    if p['over']: print('OVER',p['over']); break
    if p['ask']=='main' and until and p['turns']>=until if 'turns' in p else False: break
    ms=[m for m in p['moves'] if not m['why_not'] and m['kind'] not in('stop','toss','hold')]
    if p['turn']!='you' or not ms: time.sleep(.3); p=get(B+'?since=99999'); continue
    rank=lambda m:(9 if m['kind'] in('end','done') else 1 if m['kind']=='attack' and ('hero' in m['label'].lower() or 'foe' in m['targets']) else 2 if m['kind'] in('play','power','burn') else 3)
    k=min(map(rank,ms)); m=random.choice([x for x in ms if rank(x)==k]); kinds[m['kind']]=kinds.get(m['kind'],0)+1
    p=get(B+'/move',{'move':m['id'],'at':p['last']}); n+=1
    if n==until: break
print(n,kinds,p['last'],{k:v for k,v in p.items() if k not in('steps','moves')})
