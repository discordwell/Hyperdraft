import sys; sys.path.insert(0,'~/lab/pk12/hard')
from pos import *
from src.ai.pokemon.think import *
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.value import Value
from src.ai.pokemon.port import words
def play(g,policy,until,out):
    while not g.over and (g.turn<until or g.asked is not None):
        ms=options(g); m=ms[0] if len(ms)==1 else policy.best(g,C.mover(g),ms)
        out.append(f"{'me' if C.mover(g)==0 else 'foe'}: {words(g,C.mover(g),m)}"); C.make(g,m)
    return g
g=p1(); policy,value=Policy(),Value(); rng=random.Random(3)
tr=likely(policy,g,0,options(g)); at=next(t for t in tr if t.move[0]=='attack'); en=next(t for t in tr if t.move[0]=='energy')
for d in range(8):
    w0=fork_for_seat(g,SEATS[0],PORT,random.Random(rng.getrandbits(64)))
    a=w0.copied(); la=[]; C.make(a,at.move); play(a,policy,12,la)
    b=w0.copied(); lb=[]; C.make(b,en.move); strike(b,0,policy); play(b,policy,12,lb)
    ca,cb=chance(a,0,value),chance(b,0,value); print(d, round(ca,3), round(cb,3))
    if ca-cb>.05:
        i=next((i for i,(x,y) in enumerate(zip(la,lb)) if x!=y),None); print('   A',la[i:i+14] if i is not None else 'same'); print('   B',lb[i:i+14] if i is not None else 'same'); 
