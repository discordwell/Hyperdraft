"""matches of hard (few plays) and regular by fixed seeds: a digest of every act, and the cpu time; plain against compiled"""
import sys,random,hashlib,time; sys.path.insert(0,'.')
from src.ai.minecraft import bot as B, registry as R
from src.engine import minecraft_core as C
import src.engine.minecraft_core as M
from src.cards.minecraft.world import DECKS
names=[p[0] for p in R.pairings()]; names=sorted(set(names)); out=[]; t=time.process_time(); hard=B.Level(12,12,4,6,40)
for s in range(int(sys.argv[1])):
    rng=random.Random(s); a,b=rng.choice(names),rng.choice(names); w=C.new_world((R.deck_list(a),R.deck_list(b)),s); acts=[]; dice=[random.Random(s),random.Random(s+1)]
    while w.over is None and w.turn<80:
        me=w.ask.seat if w.ask else w.me
        if rng.random()<.15: act=rng.choice(C.legal(w))
        else: act=B.plan(w,me,hard if me==0 else B.LEVELS['regular'],dice[me])[0]
        acts.append(act); C.apply(w,act)
    out.append((w.over,w.turn,len(acts),hashlib.md5(repr(acts).encode()).hexdigest()[:8]))
print(M.__file__[-16:],hashlib.md5(repr(out).encode()).hexdigest(),out[:3],'%.1f s'%(time.process_time()-t))
