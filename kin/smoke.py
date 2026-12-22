import sys; sys.path.insert(0,'/tmp/kin')
from sim import *
rng=random.Random(5); bad=collections.Counter(); seen=0; N=int(sys.argv[1]) if len(sys.argv)>1 else 40
t=time.time(); ds=list(DECKS)
for s in range(N):
    g=P.new_game((rng.choice(ds),rng.choice(ds)),s)
    while C.to_move(g.st) is not None and g.st.turn<100:
        d=P.PORT.decision(g); l=P.PORT.legal(g,d); th=P.THINKING.legal(g,d)
        ids=[a.id for a in l]; labs=[a.label for a in l]
        if len(set(ids))!=len(ids): bad['dup id']+=1
        if len(set(labs))!=len(labs):
            c=collections.Counter(labs); bad['dup label: '+next(k for k,v in c.items() if v>1)]+=1
        if not set(a.id for a in th)<=set(ids): bad['think not subset']+=1
        ch={a.id:a for a in l}
        for a in th:
            if a.chance!=ch[a.id].chance: bad['chance %s %s %s'%(a.kind,a.chance,re.sub(r'\d+','',ch[a.id].label))]+=1
        for a in l:
            seen+=1
            if '?' in a.label: bad['? '+a.label]+=1
        r=g.copied(); P.PORT.redeal(r,d.seat,rng)
        ids2={a.id for a in P.PORT.legal(r,d)}
        if ids2!=set(ids): bad['redeal changes moves']+=1
        a=rng.choice([a for a in l if not a.disabled_reason]); g2=g.copied()
        assert P.PORT.key(g2)==P.PORT.key(g)
        r1=P.PORT.apply(g,a)
        if a.id in {x.id for x in th}:
            P.THINKING.apply(g2,next(x for x in th if x.id==a.id))
            if P.PORT.key(g2)!=P.PORT.key(g): bad['apply differs '+a.kind]+=1
print(seen,time.time()-t)
for k,v in bad.most_common(40): print(v,k)
