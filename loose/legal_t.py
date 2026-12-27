import sys,time,random; sys.path.insert(0,'.')
from src.engine import clankers_core as C
from src.ai.clankers.port import HAND, ClankersGame
states=[]
for seed in range(12):
    s=C.new_game(seed,*[('forge','mirth'),('ethos','bulwark')][seed%2]); r=random.Random(seed)
    for _ in range(140):
        if C.to_move(s) is None: break
        m=C.moves(s); 
        if C.to_move(s)[1]=='main' and r.random()<.25: states.append(C.clone(s))
        nonend=[x for x in m if x[0]!='end'] ; C.do(s, r.choice(nonend or m))
t=time.perf_counter(); n=0
for s in states:
    g=ClankersGame(s); n+=len(HAND.legal(g,HAND.decision(g)))
a=time.perf_counter()-t
C._refused_on=lambda s,i: []
t=time.perf_counter()
for s in states:
    g=ClankersGame(s); HAND.legal(g,HAND.decision(g))
b=time.perf_counter()-t
print(len(states),'positions', n/len(states),'moves; ms each with', a/len(states)*1e3,'without',b/len(states)*1e3)
