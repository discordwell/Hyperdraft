"""duel.py <proc> <secs> <K> <playouts per turn> <horizon half-turns> <scale>: lines weighed by playing on, against Hard."""
import sys, time, random, math, io, contextlib
sys.path.insert(0,'.')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.minecraft.bot import answer, value, LEVELS, ranked, Level
    from src.ai.minecraft.port import new_game
    from src.cards.minecraft.world import DECKS
    from src.engine import minecraft_core as C
proc,secs,K,N,H,SC=int(sys.argv[1]),float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),float(sys.argv[6])
WIDE=int(sys.argv[7]) if len(sys.argv)>7 else 1
def turn(w,plan):
    me=w.me; 
    while w.over is None and w.me==me:
        shows=False
        for act in plan(w,me):
            w.log=[]; C.apply(w,act)
            if w.over is not None or w.me!=me: return
            if any(e["is"] in SHOWS for e in w.log): shows=True; break
        if not shows and w.over is None and w.me==me and False: return
from src.ai.minecraft.port import SHOWS
rng=random.Random(proc*7919)
def hard(w,me): return ranked(w,me,LEVELS["hard"],rng)[0]
used=[0,0]
def odds(v): return 1/(1+math.exp(-max(-50,min(50,v/SC))))
def deep(w,me):
    L=ranked(w,me,Level(8*WIDE,8*WIDE,2),rng)[:K]
    if len(L)==1: return L[0]
    tot=[0.]*len(L); cnt=[0]*len(L); alive=list(range(len(L))); rounds=max(1,math.ceil(math.log2(len(L)))); left=N
    for r in range(rounds):
        per=max(1,N//rounds//len(alive))
        for n in range(per):
            s=rng.getrandbits(32)
            for i in alive:
                c=w.copy(); C.deal_hidden(c,me,random.Random(s))
                for act in L[i]:
                    if c.over is not None or c.me!=me: break
                    try: C.apply(c,act)
                    except Exception: break
                k=0
                while c.over is None and k<H: answer(c); k+=1
                tot[i]+= odds(value(c,me)) if c.over is None else (.5 if c.over==2 else float(c.over==me)); cnt[i]+=1
        alive.sort(key=lambda i:-tot[i]/cnt[i]); alive=alive[:max(1,len(alive)//2)]
    used[0]+=1; used[1]+= alive[0]!=0
    return L[alive[0]]
t=time.time(); won=n=0; D=list(DECKS); r2=random.Random(proc); T=0; m=0
while time.time()-t<secs:
    a,b=r2.choice(D),r2.choice(D); seed=r2.getrandbits(30)
    for side in (0,1):   # the same deal from both chairs
        w=new_game((DECKS[a],DECKS[b]),seed).world; k=0
        while w.over is None and k<120:
            if w.me==side: t1=time.time(); turn(w,deep); T+=time.time()-t1; m+=1
            else: turn(w,hard)
            k+=1
        won+= .5 if w.over in (None,2) else float(w.over==side); n+=1
print(f"{won} {n} turn {T/m:.2f}s changed {used[1]/max(1,used[0]):.2f}")
