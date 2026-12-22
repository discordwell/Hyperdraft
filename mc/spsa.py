"""spsa.py seconds seed out : tune the bot's weights against themselves (Fishtest's way: every pair of games its own nudge)"""
import sys, math; from play import *
secs,seed,out=float(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; start=sys.argv[4] if len(sys.argv)>4 else None
D=list(W.DECKS); rng=random.Random(seed); C_=0.25; LR=0.004
names=[("W",k) for k in B.W]+[("KEY",k) for k in B.KEY]+[("SPECIAL",k) for k in B.SPECIAL]+[("MAT",i) for i in range(5)]
base={("W",k):v for k,v in B.W.items()}|{("KEY",k):v for k,v in B.KEY.items()}|{("SPECIAL",k):v for k,v in B.SPECIAL.items()}|{("MAT",i):v for i,v in enumerate(B.MAT)}
base={k:(v if v else 0.1) for k,v in base.items()}
th={k:0.0 for k in names}
if start: th.update({tuple(json.loads(k)):v for k,v in json.load(open(start)).items()})
def put(sign,d):
    val={k:base[k]*math.exp(th[k]+sign*C_*d[k]) for k in names}
    B.W.update({k[1]:v for k,v in val.items() if k[0]=="W"}); B.KEY.update({k[1]:v for k,v in val.items() if k[0]=="KEY"})
    B.SPECIAL.update({k[1]:v for k,v in val.items() if k[0]=="SPECIAL"}); B.MAT=tuple(val[("MAT",i)] for i in range(5))
t=time.time(); n=0
while time.time()-t<secs:
    d={k:rng.choice((-1,1)) for k in names}; a,b=rng.choice(D),rng.choice(D); s=rng.getrandbits(30); res=0
    for side in (0,1):
        w=C.new_world((W.DECKS[a],W.DECKS[b]),s); w.log=None; r=random.Random(s)
        while w.over is None and w.turn<80:
            me=w.me; put(1 if me==side else -1,d); turn=w.turn
            for x in B.plan(w,me,B.LEVELS["regular"],r):
                if x not in C.legal(w): break
                C.apply(w,x)
                if w.over is not None or w.turn!=turn: break
        res+=0 if w.over in (None,2) else 1 if w.over==side else -1
    n+=2
    for k in names: th[k]+=LR*res*d[k]
    if n%100==0: json.dump({json.dumps(k):v for k,v in th.items()},open(out,"w"))
print(n,"games"); print({f"{k[0]}.{k[1]}":(round(base[k]*math.exp(v),3),round(v,2)) for k,v in sorted(th.items(),key=lambda x:-abs(x[1]))})
json.dump({json.dumps(k):v for k,v in th.items()},open(out,"w"))
