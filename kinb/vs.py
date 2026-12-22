import json,collections,sys
R=[json.loads(l) for l in open('/tmp/kinb_out/final.jsonl')]
for me,foes in (('orchard',('dawn',)),('thieves',('storm','tent'))):
    for foe in foes:
        x=collections.defaultdict(list); y=collections.defaultdict(list); L=[]; o=collections.defaultdict(list)
        for r in R:
            if set(r['d'])!={me,foe}: continue
            z=r['d'].index(me); w=r['won']==z; L.append(w); o[r['opened'][z]].append(w)
            for k in r['got'][z]: x[k].append(w)
            for k in r['got'][1-z]: y[k].append(not w)
        f=lambda d,m=10:' '.join(f"{k} {len(v)/len(L):.2f}/{100*sum(v)/len(v):.0f}" for k,v in sorted(d.items(),key=lambda t:-sum(t[1])/len(t[1])) if len(v)>=m)
        print('==',me,foe,len(L),round(sum(L)/len(L),2)); print(' me:',f(x)); print(' them:',f(y)); print(' opens',f(o,3))
