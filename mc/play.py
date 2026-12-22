import sys, random, time, collections, json
import os; sys.path.insert(0,os.environ.get('SNAP','~/wt/minecraft'))
from concurrent.futures import ProcessPoolExecutor
import src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
import gc; getattr(gc,"set_threshold",lambda *a:0)(100000,50,50)
def setup(mode):
    for m in mode.split("+"):
        if m in ("","light"): continue
        if m=="plain":
            C.lane_lit=lambda w,l: False if w is None else True
            C.square_lit=lambda w,b,q: True
            def places(w,seat,spec):
                g=w.grid[seat]
                if spec.kind in (C.BLOCK,C.BUILDING): return [f"sq{q}" for q in range(9) if not g[q]]
                return [f"lane{n}" for n in range(3) if C.room(w,seat,n)]
            C.places=places
            C.can_work=lambda w,m: "worker" in m.card.keys and not w.seats[m.owner].mined[m.lane] and not m.moved
            op=C.power
            C.power=lambda w,m: op(w,m)+(1 if m.card.kind=="monster" and C.night(w) else 0)
        elif m.startswith("clock"): C.DAYS,C.NIGHTS=int(m[5]),int(m[6])
        elif m.startswith("start"): C.START=(C.cost("1w1s"),C.cost(m[5:]))
        elif m.startswith("hp"): C.HEALTH=int(m[2:])
        elif m=="home":
            ob=C._begin; om,oh=C._mine,C._hit
            def mine(w,l): om(w,l); w.seats[w.me].out=None
            def hit(w,l,t): me=w.me; oh(w,l,t); w.seats[me].out=None
            C._mine,C._hit=mine,hit
        elif m=="noinside":
            o=C.places; C.places=lambda w,s,c:[p for p in o(w,s,c) if p[0]!="f"]
def match(d0,d1,seed,l0,l1,cap=80,show=None):
    w=C.new_world((W.DECKS[d0],W.DECKS[d1]),seed); w.log=None; rng=random.Random(seed*31+7); L=(l0,l1)
    T=[0,0]; n=[0,0]; plays=[{},{}]
    while w.over is None and w.turn<cap:
        me=w.me; t=time.process_time()
        acts=B.plan(w,me,B.LEVELS[L[me]] if isinstance(L[me],str) else L[me],rng); T[me]+=time.process_time()-t; n[me]+=1
        turn=w.turn
        for a in acts:
            if a not in C.legal(w): break
            if a[0]=="play": plays[me][w.names[a[1]]]=plays[me].get(w.names[a[1]],0)+1
            if show: show(w,a)
            C.apply(w,a)
            if w.over is not None: break
            if w.turn!=turn: break
    return w,T,n,plays
def job(a):
    mode,d0,d1,seeds,l0,l1=a; setup(mode); out=[]
    for s in seeds:
        w,T,n,pl=match(d0,d1,s,l0,l1)
        out.append(dict(d=(d0,d1),over=w.over,cause=w.cause,turn=w.turn,tally=w.tally,T=T,n=n,pl=pl,mats=[sum(x.mats) for x in w.seats],hand=[len(x.hand) for x in w.seats],lib=[len(x.library) for x in w.seats],hp=[x.hp for x in w.seats]))
    return out
def many(mode,pairs,n,l0="regular",l1="regular",cores=3,chunk=5):
    todo=[(mode,a,b,list(range(i,min(n,i+chunk))),l0,l1) for a,b in pairs for i in range(0,n,chunk)]
    with ProcessPoolExecutor(cores) as ex: return [r for x in ex.map(job,todo) for r in x]
def report(name,R):
    n=len(R); D=list(W.DECKS); win=collections.Counter(); tot=collections.Counter(); pair=collections.defaultdict(lambda:[0,0]); first=0; done=0
    tal=collections.Counter(); cause=collections.Counter()
    for r in R:
        a,b=r["d"]; o=r["over"]; tal.update(r["tally"]); cause[r["cause"] if o is not None else "cap"]+=1
        x=0.5 if o in (None,2) else 1-o
        if o in (0,1): first+=1-o; done+=1
        if a!=b: win[a]+=x; win[b]+=1-x; tot[a]+=1; tot[b]+=1; pair[a,b][0]+=x; pair[a,b][1]+=1
    L=sorted(r["turn"] for r in R)
    print(f"== {name} n={n} first {first/max(1,done):.2f} turns {L[n//10]}/{L[n//2]}/{L[9*n//10]} causes {dict(cause)} s/turn {sum(sum(r['T']) for r in R)/sum(sum(r['n']) for r in R):.3f}")
    print("   left: mats %.1f hand %.1f lib %.1f"%tuple(sum(sum(r[k]) for r in R)/2/n for k in ("mats","hand","lib")))
    print("   "+"  ".join(f"{k} {v/n:.1f}" for k,v in sorted(tal.items())))
    if tot: 
        print("   decks "+"  ".join(f"{d} {win[d]/tot[d]:.2f}" for d in D if tot[d]))
        for a in D: print("   %-11s"%a+" ".join("  .  " if a==b else "%5.2f"%((pair[a,b][0]+pair[b,a][1]-pair[b,a][0])/max(1,pair[a,b][1]+pair[b,a][1])) for b in D))
    sys.stdout.flush()
def cardstats(R):
    D=list(W.DECKS)
    for d in D:
        P=collections.Counter(); G=collections.Counter(); X=collections.Counter(); wins=n=0
        for r in R:
            for i in (0,1):
                if r["d"][i]!=d: continue
                x=0.5 if r["over"] in (None,2) else float(r["over"]==i); wins+=x; n+=1
                for c,k in r["pl"][i].items(): P[c]+=k; G[c]+=1; X[c]+=x
        print(f"  {d} {wins/max(1,n):.2f}: "+"  ".join(f"{c} {P[c]/max(1,n):.2f}/{X[c]/max(1,G[c]):.2f}" for c in sorted(dict.fromkeys(W.DECKS[d]),key=lambda c:-P[c])))
