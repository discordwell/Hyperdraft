"""Kindling: matches of a small hard and regular by fixed seeds: a digest of every move, and the cpu time; plain against compiled"""
import sys,random,hashlib,time; sys.path.insert(0,'.')
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B
from dataclasses import replace
names=sorted(DECKS); out=[]; t=time.process_time(); small=replace(B.HARD,turns=16,deals=4,again=8,tidy=3)
for s in range(int(sys.argv[1])):
    rng=random.Random(s); a,b=rng.choice(names),rng.choice(names); st=C.new_state(BOOK,(DECKS[a].cards,DECKS[b].cards),s); acts=[]
    bots=[B.Bot(P.SEATS[i],e,random.Random(s*2+i)) for i,e in enumerate((small,B.REGULAR))]
    while st.winner is None and st.turn<120:
        m=rng.choice(C.moves(st)) if rng.random()<.15 else bots[C.to_move(st)[0]].move(st); acts.append((m.kind,m.source,m.targets,m.form,m.n)); C.do(st,m)
    out.append((st.winner,st.turn,len(acts),hashlib.md5(repr(acts).encode()).hexdigest()[:8]))
print(C.__file__[-16:],hashlib.md5(repr(out).encode()).hexdigest(),out[:3],'%.1f s'%(time.process_time()-t))
