import sys; sys.path.insert(0,'$LEAD/reports/clankers-lab'); import lite; import random,time,collections; sys.path.insert(0,'~/wt/clankers')
from src.engine import clankers_core as C
from src.ai.clankers.port import *
D=list(C.decks()); T=[];kinds=collections.Counter(); t0=time.time(); N=int(sys.argv[1]); mv=0; played=collections.Counter()
for g in range(N):
    rng=random.Random(g); a,b=rng.choice(D),rng.choice(D); s=C.new_game(g,a,b); n=0
    while C.to_move(s):
        ms=C.moves(s); assert ms,(g,s.phase,s.asks); assert len(set(ms))==len(ms),ms
        rf=C.refused(s)
        labs=[C.label(s,m) for m in ms]+[C.label(s,m) for m,_ in rf]
        dup=[l for l,k in collections.Counter(labs).items() if k>1]; assert not dup,(g,dup,[m for m in ms if C.label(s,m) in dup])
        m=rng.choice(ms) if rng.random()<.9 or s.phase=='block' else ms[-1]
        if len(ms)>1 and m[0] in('back',) : m=ms[-1]
        c=C.clone(s); C.do(c,m); C.do(s,m); assert position(c)==position(s),m
        kinds[m[0]]+=1; n+=1; mv+=len(ms)
        ids=[r.id for _,r in C.robots(s)]+[p.id for _,r in C.robots(s) for p in r.parts]+[p.id for p in s.yard]+[x for q in s.seats for x in q.hand+q.lib+q.spent]
        assert len(ids)==len(set(ids)),(g,m,[i for i in ids if ids.count(i)>1])
        assert all(q.compute>=0 for q in s.seats),m
        assert all(r.body>0 and all(p.body>0 for p in r.parts) for _,r in C.robots(s)),m
        assert all(C.free_mounts(r)>=0 or any(p.card.on.get('mounts') for p in r.parts) for _,r in C.robots(s)),m
        assert n<3000
    T.append(s.turn)
T.sort(); print(N,'games',round(time.time()-t0,1),'s turns med',T[N//2],T[N//10],T[9*N//10],dict(kinds))
s=C.new_game(5,'forge','ethos'); 
import timeit
for _ in range(60):
    s2=C.clone(s); C.do(s2,random.choice(C.moves(s2))); 
    if s2.phase!='over': s=s2
print('clone us',timeit.timeit(lambda:C.clone(s),number=2000)/2000*1e6,'moves us',timeit.timeit(lambda:C.moves(s),number=500)/500*1e6, len(list(C.robots(s))))
