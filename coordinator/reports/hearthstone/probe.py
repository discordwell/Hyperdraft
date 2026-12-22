"""probe.py MODE games [level]: the choosing bot against a bot with one habit, same deals from both seats, all nine decks (mirror and not).
Modes: rand dear cheap never_take never_skip | self (both choose). Prints the chooser's share and how often things happen."""
import sys; sys.path.insert(0,'$LEAD/reports/hearthstone')
from sim import *
from multiprocessing import Pool
import collections,math,json
import src.engine.hearthstone_core as CORE
for x in sys.argv[1].split(';')[1:]:
    if x=='plain':
        import src.cards.hearth.decks
        for d in CORE.CARDS.values():
            if d.trap is None: d.ember=d.glow=d.glow_aura=None; d.ember_target=''
        continue
    k,v=x.split('='); setattr(CORE,k,eval(v))
MODE,N=sys.argv[1].split(';')[0],int(sys.argv[2]); W=int(sys.argv[3]) if len(sys.argv)>3 else 3
LV=FAST if len(sys.argv)<5 else B.LEVELS[sys.argv[4]]
real=B.moves
class Habit(B.Bot):
    def __init__(s,seat,lv,rng,how): super().__init__(seat,lv,rng); s.how=how; s.did=-1
    def move(s,g):
        own=s.seat
        if g.phase=='main' and g.ask is None and s.how in('rand','dear','cheap') and s.did!=g.turn:
            s.did=g.turn
            L=[m for m in g.legal() if m.kind=='burn']
            if L and len(g.sides[own].hearth)<9:
                cards=sorted({m.src for m in L}); c={x.id:x for x in g.sides[own].hand}
                pick=s.rng.choice(cards) if s.how=='rand' else (max if s.how=='dear' else min)(cards,key=lambda i:(c[i].d.cost,i))
                opts=[m for m in L if m.src==pick]
                # its Ember still goes where the evaluation likes it best
                def sc(m):
                    x=g.clone(); B_red(x,own,random.Random(1)); x.do(m); return B.value(x,own,None)
                return max(opts,key=sc)
        def mv(x):
            out=real(x)
            if x.active!=own: return out
            if s.how in('rand','dear','cheap'): return [m for m in out if m.kind not in('burn','take')]
            if s.how=='never_take': return [m for m in out if m.kind!='take']
            return out
        B.moves=mv
        try: return super().move(g)
        finally: B.moves=real
class Tuned(B.Bot):
    """A bot that plays with other numbers: MODE 'tune:NAME=value' sets them in the bot's module while it thinks."""
    def move(s,g):
        old={k:getattr(B,k) for k in TUNE}
        for k,v in TUNE.items(): setattr(B,k,v)
        try: return super().move(g)
        finally:
            for k,v in old.items(): setattr(B,k,v)
TUNE={}
if MODE.startswith('tune:'):
    for x in MODE[5:].split('&'): k,v=x.split('='); TUNE[k]=eval(v)
# 'lv:A:B' : level A against level B; a level is a name of LEVELS or width/nodes/finals/worlds/answer
def level(x):
    if x=='fast': return FAST
    return B.LEVELS[x] if x in B.LEVELS else B.Level(*map(int,x.split('/')),9)
DUEL=[level(x) for x in MODE.split(':')[1:]] if MODE.startswith('lv:') else None
B_red=redeal
def one(job):
    seed,a,b,swap=job; r=random.Random(seed*7+swap)
    bots=[None,None]
    if DUEL: bots[swap]=B.Bot(swap,DUEL[0],random.Random(seed)); bots[1-swap]=B.Bot(1-swap,DUEL[1],random.Random(seed+5))
    else: bots[swap]=(Tuned if TUNE else B.Bot)(swap,LV,random.Random(seed)); bots[1-swap]=B.Bot(1-swap,LV,random.Random(seed+5)) if MODE=='self' or TUNE else Habit(1-swap,LV,random.Random(seed+5),MODE)
    st=collections.Counter()
    def watch(g,mv):
        if g.phase!='main' : return
        if g.seat==swap or MODE=='self':
            st[mv.kind]+=1
            if mv.kind=='end':
                s=g.sides[g.active]; st['turns']+=1
                if not s.tended and s.hand and len(s.hearth)<10: st['skipped']+=1; st['skip_early']+=len(s.hearth)<6
                st['hand']+=len(s.hand); st['mana_left']+=s.mana
            if mv.kind=='burn':
                s=g.sides[g.active]; c=next(c for c in s.hand if c.id==mv.src); costs=[x.d.cost for x in s.hand]
                st['burn_dearest']+=c.d.cost==max(costs); st['burn_cheapest']+=c.d.cost==min(costs)
    g=play(a,b,seed,bots,watch=watch)
    return (None if g.winner is None else g.winner==swap, g.winner==g.first, g.turn, g.cause, dict(st),[len(s.hearth) for s in g.sides],a if swap==0 else b)
if __name__=='__main__':
    jobs=[]; r=random.Random(11)
    for i in range(N//2):
        a,b=r.choice(CLASSES),r.choice(CLASSES)
        jobs+=[(1000+i,a,b,0),(1000+i,a,b,1)]
    t=time.time()
    with Pool(W) as p: R=p.map(one,jobs,chunksize=4)
    n=[x for x in R if x[0] is not None]; w=sum(x[0] for x in n)/len(n)
    tot=collections.Counter()
    for x in R: tot.update(x[4])
    T=tot['turns'] or 1
    print(sys.argv[1],f"chooser {w:.3f} +-{1.96*math.sqrt(w*(1-w)/len(n)):.3f} n={len(n)} first wins {sum(x[1] for x in R)/len(R):.3f} turns {sum(x[2] for x in R)/len(R):.1f} hearth {sum(sum(x[5]) for x in R)/2/len(R):.1f}",
      collections.Counter(x[3] for x in R), f"{time.time()-t:.0f}s")
    print('  per turn:',{k:round(v/T,3) for k,v in sorted(tot.items()) if k!='turns'}, 'of burns: dearest %.2f cheapest %.2f'%(tot['burn_dearest']/max(1,tot['burn']),tot['burn_cheapest']/max(1,tot['burn'])))
