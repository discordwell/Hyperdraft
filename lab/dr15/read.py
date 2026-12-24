import json, collections, sys
d=json.load(open(sys.argv[1] if len(sys.argv)>1 else '~/lab/dr15/out/census.json'))
err=[x for x in d if x[0]=='ERROR']; print('errors',len(err), err[:1])
by=collections.defaultdict(list)
for src,kind,prompt,win,opts,pts,words,lib in d: by[src,prompt.split(' 1 of')[0]].append((opts,pts,words))
for (src,p),L in sorted(by.items(), key=lambda e:-len(e[1])):
    n=len(L); kinds=collections.Counter(); best=collections.Counter(); m=0; one=0
    for opts,pts,words in L:
        for k in set(opts): kinds[k]+=1
        if pts:
            m+=1; top=max(pts)
            for k in {o for o,v in zip(opts,pts) if v>top-1e-9}: best[k]+=1
        useful=[o for o in opts if o not in('none','me','no') ]
        if len(useful)==1: one+=1
    print(f'{n:4} {src} | {p} | '+', '.join(f'{k} {c}' + (f' best {best[k]}/{m}' if m else '') for k,c in kinds.most_common()) + (f' | ONE USEFUL {one}' if one else ''))
