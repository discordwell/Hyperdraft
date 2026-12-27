"""stray2.py <game> [chance] : for people 0..13, stop where a claim fails and print the last steps, the line and the board."""
import sys,random,json,os; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L, test_lesson_lines as T
import re
g=sys.argv[1]; bad={}; said={}
for p in range(int(sys.argv[2]) if len(sys.argv)>2 else 14):
    rng=random.Random(p); log=[]
    claims={l:(re.compile(re.sub(r"\\\{.+?\\\}", ".+", re.escape(l))),c) for l,c in {**T.SAYS.get(g,{}),**T.ANYTHING,L.ASKED:lambda o:not any(m.kind.startswith("end") for m in o.open)}.items()}
    def sense(m,lit,told):
        o=T.Over(m,lit); line,c=next(((l,c) for l,(r,c) in claims.items() if r.fullmatch(told)),(told,None))
        said[line]=said.get(line,0)+1
        try: ok=c(o) if c else 'no claim'
        except Exception as e: ok=repr(e)
        if ok is not True and line not in bad:
            bad[line]=1; print('---',ok if ok else 'FALSE',told); print('   lit',[x.label for x in lit][:4]); print('   open',[x.label for x in o.open][:10]); print('   before',[s.label for s in m.steps[-4:]])
        return rng.choice(o.open) if rng.random()<T.STRAY else None
    L.play(g,'regular',None if p%2 else 100+p,choose=rng.choice,sense=sense)
for l,n in sorted(said.items(),key=lambda x:-x[1]): print(n,l)
print('never said:',[l for l in claims if l not in said])
