import json,collections,sys
D=[json.loads(l) for l in open(sys.argv[1])]
P=collections.OrderedDict()
for d in D: P.setdefault((d['name'],d['key'],d['shuffle'],d['hp0'],d['coin0']),{})[d['arm']]=d
S=collections.OrderedDict()
for k,v in P.items():
    if len(v)<2: continue
    w,s=v['win'],v['stay']
    print(k[0],k[1],k[2],'| turns',w['turns'],s['turns'],'| hp',k[3],':',w['hp'],s['hp'],'| coin',w['coin']-w['coin0'],s['coin']-s['coin0'],'| x',round(w['x']-w['x0']),round(s['x']-s['x0']),'LOSTw' if w['over'] else '','LOSTs' if s['over'] else '')
    S.setdefault(k[0],[]).append(None if w['over'] or s['over'] else (s['turns']-w['turns'],s['hp']-w['hp'],s['coin']-w['coin'],(s['x']-s['x0'])-(w['x']-w['x0'])))
print()
for n,a in S.items():
    b=[x for x in a if x]
    if b: print(n,len(b),'of',len(a),'mean: turns %+.1f hp %+.1f coin %+.1f x %+.1f'%tuple(sum(c)/len(b) for c in zip(*b)))
