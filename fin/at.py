import sys, random; import arena as a, watch as w
from src.engine import finance_core as C
from src.ai.finance import search as S, mind as M
from src.ai.finance.worth import worth, side_worth
seed,da,db,A,B,turn=sys.argv[1:7]; turn=int(turn); done=set()
def trace(f,m,mv):
    if f.turn==turn and turn not in done and f.phase=='main':
        done.add(turn); w.show(f)
        nm={p.id:p.card.name for s in f.seats for p in s.floor+s.fixtures+s.hidden}; nm.update({i:c.name for s in f.seats for i,c in s.hand+s.discard})
        mind=M.Mind(m,M.LEVELS['hard'],random.Random(1)); W=mind._world(f)
        def say(l): return ' | '.join(' '.join(str(nm.get(y,y)) if isinstance(y,str) else '('+','.join(nm.get(z,z) for z in y)+')' if isinstance(y,tuple) else str(y) for y in mv2) for st in l.moves for mv2 in st)
        for l in S.plan(W,m,mind.level):
            g=l.floor.copy(); vals=[]
            for k in range(4):
                g=l.floor.copy(); S.redeal(g,m,random.Random(k)); vals.append(round(S.answered(g,m,mind.level),1))
            print(round(l.value,1),vals,say(l))
        sys.exit()
a.play(int(seed),da,db,A,B,trace=trace)
