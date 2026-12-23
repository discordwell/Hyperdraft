import sys,collections; sys.path.insert(0,'/tmp/mtgb'); from fit import load
D=sys.argv[1]; a,b=sys.argv[2].split(','); S=collections.defaultdict(lambda:[0,0])
for r in load(sys.argv[3:]):
    if r['win'] is None: continue
    i=0 if r['a']==D else 1; o=(r['a'],r['b'])[1-i]; k=(a in r['on'][i],b in r['on'][i])
    for g in (o,'creature' if o in('Red','Golg','Green','Simic') else 'other','all'): S[k,g][0]+=r['win']==i; S[k,g][1]+=1
for k in sorted({k for k,_ in S}): print(f"{a} {k[0]!s:5} {b} {k[1]!s:5}",'  '.join(f"{g} {v[0]}/{v[1]}" for (q,g),v in sorted(S.items(),key=lambda x:x[0][1]) if q==k))
