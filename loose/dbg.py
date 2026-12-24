import sys; sys.path.insert(0,'~/lab/pk12/hard')
from pos import *
from src.ai.pokemon.think import *
from src.ai.pokemon.policy import Policy
g=p1(); p=Policy(); t=likely(p,g,0,options(g)); print([(x.move,round(x.prior,3)) for x in t][:4]); print(plans(g,0,t)); print(g.phase,g.asked)
from src.ai.pokemon.value import Value
from src.ai.pokemon.port import words
import src.ai.pokemon.think as T
def full(g, me=0, n=60, seed=3):
    rng=random.Random(seed); policy,value=Policy(),Value(); tried=likely(policy,g,me,options(g)); al=[*plans(g,me,tried),*[t for t in tried[:8] if t.prior>=.004]]
    for d in range(n):
        world=fork_for_seat(g,SEATS[me],PORT,random.Random(rng.getrandbits(64)))
        for t in al:
            w=world.copied(); C.make(w,t.move)
            if t.strikes: strike(w,me,policy)
            t.won.append(chance(run_on(w,policy,g.turn+3),me,value))
    for t in sorted(al,key=lambda t:-t.worth): print(f"  {t.mean:.3f} worth {t.worth:.3f} prior {t.prior:.3f} {'!' if t.strikes else ' '} {words(g,me,t.move)}")
for f in (p1,p2): print(f.__name__); full(f())
