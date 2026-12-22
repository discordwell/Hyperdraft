import json,glob
def rd(d,m): return {r['k']:r for f in glob.glob(d+'/*') for l in open(f) if l.startswith('{') and (r:=json.loads(l))['margin']==m and r['win']}
o,n=rd('/tmp/r-old','old'),rd('/tmp/r1','0'); ks=sorted(o.keys()&n.keys()); print(len(ks),'same matches')
for t,d in(('before',o),('now',n)):
    v=[d[k] for k in ks]; L=[r for r in v if r['win']=='hard']; h=[r for r in L if r['held']]; print(t,'Hard wins',len(L),f"{100*len(L)/len(v):.0f}%",'| lost after ending its last turn with castable removal',len(h),'of',len(L),[r['held'][1:] for r in h],'worst move',max(r['worst'] for r in v))
print('turned to Regular',sum(o[k]['win']=='hard'!=n[k]['win'] for k in ks),'turned to Hard',sum(n[k]['win']=='hard'!=o[k]['win'] for k in ks))
