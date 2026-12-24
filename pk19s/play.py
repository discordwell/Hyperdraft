import json,sys,time,urllib.request as u,re
B='http://127.0.0.1:8871'
def api(p,b=None):
    r=u.Request(B+p, data=None if b is None else json.dumps(b).encode(), headers={'Content-Type':'application/json'}); return json.load(u.urlopen(r))
names=re.findall(r'^ "(\w+)": dict', open('~/lab/pk19/pg/srv/poslist.py').read(), re.M)
name,out,*moves=sys.argv[1:]
p=api('/api/table',{'game':'pokemon','level':'regular','seed':9000+names.index(name)}); i=p['id']
for m in moves:
    time.sleep(1); p=api(f'/api/table/{i}?since=-1'); print(p.get('turn'), p.get('moving'), len(p['moves'])); ids=[x['id'] for x in p['moves'] if not x['why_not']]
    k=[x for x in ids if x.startswith(m)] ; print(m, k[:1], ids[:12] if not k else '')
    api(f'/api/table/{i}/move',{'move':k[0],'at':p['last']})
time.sleep(4); p=api(f'/api/table/{i}?since=-1'); json.dump(p['steps'],open(out,'w'))
for s in p['steps']: print(s['n'],s['by'],s['kind'],s['label'][:60],s['source'],[{k:v for k,v in b.items() if k!='arts'} for b in s['beats']])
