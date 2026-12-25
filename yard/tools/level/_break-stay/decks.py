import json,sys
for f in sys.argv[1:]:
    for i,l in enumerate(open(f)):
        b=json.loads(l); r=b['run']
        d=[c for c in r['deck'].values() if c['lifetime']=='run']
        n={}
        for c in d:
            k=c['card']+('+'*(c['tier']-1) if c.get('tier',1)>1 else ''); n[k]=n.get(k,0)+1
        print(i,b.get('name',''),b.get('row',''),'s',b['s'],'act',b['act'],'day',b['day'],b['c'],b.get('kind',''),'hp',r['hp'],'/',r['maxHp'],'gold',r['gold'],'deck',len(d),'relics',','.join(r['relics']))
        if '-v' in sys.argv[0:0] or len(sys.argv)==2: print('    ',', '.join(f'{k}x{v}' if v>1 else k for k,v in n.items()))
