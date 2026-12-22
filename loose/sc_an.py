import json, collections
rows=json.load(open('/tmp/sc-ccal3.json')); N=['q2','k2','q2.0','q2.5','q2.0b','k2.0','k2.5','k2.5b']
print(len(rows))
for name,base in ((0,0),(1,1),(2,0),(3,0),(4,0),(5,1),(6,1),(7,1)):
    d=[(g[name]-y)**2-(g[base]-y)**2 for *_,g,y in rows]; m=sum(d)/len(d); sd=(sum((x-m)**2 for x in d)/len(d))**.5/len(d)**.5
    acc=collections.defaultdict(lambda:[0,0.,0.])
    for *_,g,y in rows: a=acc[min(4,int(g[name]*5))]; a[0]+=1;a[1]+=g[name];a[2]+=y
    print(f'{N[name]:6} {1000*sum(r[3][name] for r in rows)/len(rows):.1f} ms square {sum((g[name]-y)**2 for *_,g,y in rows)/len(rows):.4f} against {N[base]} {m:+.4f} (+-{2*sd:.4f})',' | '.join(f'{100*a[1]/a[0]:.0f}->{100*a[2]/a[0]:.0f} ({a[0]})' for _,a in sorted(acc.items())))
