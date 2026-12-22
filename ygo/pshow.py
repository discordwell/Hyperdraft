import json,sys,collections
n=sys.argv[1]; o=collections.Counter(); c=collections.Counter()
for l in open('/tmp/ygo/exp/P_'+n):
    a,b,t=json.loads(l); o.update(a); c.update(b)
ks=[]
for k in o:
    if not k.startswith('n:'):
        for z in k.split('|'):
            if z not in ks: ks.append(z)
ord_=[k for k in ('warrior','goat','monarch','burn','dragon') if k in ks]
print(n,'games',c['n'],'turns %.1f'%(c['turns']/c['n']),'first %.3f'%(c['first']/c['n']),{k:round(v/c['n'],2) for k,v in c.items() if k not in('n','turns','first')})
print('%9s'%'',*('%8s'%k for k in ord_),'   mean')
for a in ord_:
    row=[]
    for b in ord_:
        if a==b: row.append(None); continue
        k=a+'|'+b
        if k in o: row.append(o[k]/o['n:'+k])
        elif b+'|'+a in o: row.append(1-o[b+'|'+a]/o['n:'+b+'|'+a])
        else: row.append(None)
    v=[x for x in row if x is not None]
    print('%9s'%a,*('%8s'%('-' if x is None else '%.2f'%x) for x in row),'   %.2f'%(sum(v)/len(v)))
