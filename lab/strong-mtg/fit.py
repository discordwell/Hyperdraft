"""fit.py FILE: how well the mean chance over the deals foretells the winner, by turns played on and by SWING; and what a mark of a sure win is worth."""
import json,sys,math
R=[json.loads(l) for f in sys.argv[1:] for l in open(f) if l.startswith("{")]
def ch(v,S,cap):
    if v=="d": return .5
    if v=="w": return 1.0
    if v=="l": return 0.0
    if abs(v)>400: return cap if v>0 else 1-cap
    return 1/(1+math.exp(-v/S))
def loss(t,S,cap,sel=lambda r:True):
    L=0;n=0
    for r in R:
        if not sel(r): continue
        p=sum(ch(v,S,cap) for v in r[t])/len(r[t]); p=min(.98,max(.02,p)); L-=math.log(p if r["won"] else 1-p); n+=1
    return L/max(1,n),n
def acc(t): return sum(((sum(ch(v,22,.95) for v in r[t])/len(r[t]))>.5)==bool(r["won"]) for r in R)/len(R)
print(len(R),"positions, secs",{t:round(sum(r["s"+t[1:]] for r in R)/len(R),3) for t in("t0","t2","t4","t8")},"right",{t:round(acc(t),3) for t in("t0","t2","t4","t8")})
for t in("t0","t2","t4","t8"):
    best=min(((loss(t,S,c)[0],S,c) for S in(8,12,16,22,30,40,55,75) for c in(.7,.8,.9,.95,.99)))
    print(t,"as it is (22, .99) %.4f"%loss(t,22,.99)[0],"best %.4f at swing %s cap %s"%best, "early %.4f late %.4f"%(loss(t,best[1],best[2],lambda r:r["T"]<=10)[0],loss(t,best[1],best[2],lambda r:r["T"]>10)[0]))
v=[(x,r["won"]) for r in R for x in r["t0"] if not isinstance(x,str) and abs(x)>400]
print("marked won/lost now:",len(v),"right",round(sum((x>0)==bool(w) for x,w in v)/max(1,len(v)),3))
