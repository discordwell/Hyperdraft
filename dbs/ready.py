"""Ready decks against each other: ready.py OUT N level procs [pairs A,B;A,C]. N deals a pairing, each from both chairs."""
import sys,json,random,time,itertools; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.ai.draft import quick
from src.ai.draft.player import Player
from src.cards.cube.decks import listed,DECKS
from src.engine import draft_core as D
from src.ai.draft.value import value
class Q:
    def __init__(s,seat,seed): s.d=random.Random(seed)
    def move(s,g): 
        if g.ask.kind=='mulligan':
            from src.ai.draft.player import keep
            return ('keep',) if keep(g,g.ask.seat,g.mull[1]) else ('mulligan',)
        return quick.move(g,s.d)
def match(lists,seed,lv):
    g=D.new_game(lists,seed); g.log=None
    ps=[Q(s,seed*2+s) if lv=='quick' else Player(s,P.level_of(lv),random.Random(seed*2+s),time.process_time) for s in (0,1)]
    held=[set(),set()]; cast=[[],[]]; first=None; lead=[]; day=0
    while g.over is None and g.turn<80:
        s=g.ask.seat; m=ps[s].move(g)
        if m[0]=='cast': cast[s].append([g.obj[m[1]].card.name,g.turn])
        D.apply(g,m)
        for k in (0,1): held[k].update(g.hand[k])
        if g.turn and first is None: first=[[g.obj[i].card.name for i in g.hand[k]] for k in (0,1)]
        if g.turn!=day and g.over is None: day=g.turn; lead.append(round(value(g,0,frozenset(g.hand[0]))-value(g,1,frozenset(g.hand[1])),1)/2)
    return {'won':g.over,'turns':g.turn,'cause':g.cause,'drew':[sorted({g.obj[i].card.name for i in h}) for h in held],'cast':[sorted({c[0] for c in x}) for x in cast],'when':cast,'first':first,'lead':lead,'life':g.life}
def job(j):
    a,b,seed,lv=j
    out=[]
    for x,y in ((a,b),(b,a)):
        m=match((listed(x),listed(y)),seed,lv); m['pairs']=[x,y]; m['seed']=seed; out.append(m)
    return out
if __name__=='__main__':
    out,n,lv,procs=sys.argv[1],int(sys.argv[2]),sys.argv[3],int(sys.argv[4])
    s0=int(sys.argv[6]) if len(sys.argv)>6 else 0
    prs=[tuple(p.split(',')) for p in sys.argv[5].split(';')] if len(sys.argv)>5 and sys.argv[5] else list(itertools.combinations(DECKS,2))
    with Pool(procs) as p, open(out,'a') as f:
        for i,r in enumerate(p.imap_unordered(job,[(a,b,s,lv) for s in range(s0,s0+n) for a,b in prs],chunksize=2)):
            for x in r: f.write(json.dumps(x)+'\n')
            if i%10==0: f.flush()
