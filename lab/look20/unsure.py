from base import *
from collections import Counter
from src.table.games import depths as D
# every dive/rise/launch/look/play onto something dark, from quick play where the foe launches a lot
r=random.Random(int(sys.argv[1])); end=time.time()+48; errs=Counter(); first={}; n=0; uns=Counter()
def isd(x): return isinstance(x,dict) and x.get("unsure") is True
while time.time()<end:
    b=r.choice(DECKS); a=r.choice(DECKS); m=match(a,b,r.randrange(10**6)); s=Seat(m,Guest("AAAA-BBBB"))
    for _ in range(r.randrange(20,120)):
        if m.ended: break
        if s.mine:
            for x in m.legal(s.seat):
                if x.disabled_reason or not x.chance or x.kind=="end": continue
                n+=1
                bef=m.board(seat=s.seat); aft=m.ahead([x.id],s.seat)["board"]
                for i,c in aft["cards"].items():
                    if isd(c): uns["card"]+=1; continue
                    for k in ("seen","loaded","depth","known"):
                        if isd(c.get(k)): uns[k]+=1
                for k in ("you","foe"):
                    z=aft[k]["boats"]
                    if isd(z): uns["zone"]+=1
                    elif any(isd(q) for q in z): uns["in zone "+k]+=1
                try: G.changes(bef,aft)
                except Exception as e:
                    k=repr(e)+traceback.format_exc().strip().splitlines()[-2]; errs[k]+=1
                    first.setdefault(k,(a,b,m.setup.seed,list(m.log),x.id,x.label))
        # own seat plays quick, foe launches dark a lot
        legal=[q for q in m.legal(m.mover) if not q.disabled_reason]
        if m.mover!=s.seat and r.random()<.6 and (l:=[q for q in legal if q.kind=="launch" and q.placement!="depth_0"]): m.act(r.choice(l).id,m.mover)
        else: quick(m,r,.4)
print(n,uns,errs)
for k,v in first.items(): print(k,v)
json.dump({k:v for k,v in first.items()},open("~/lab/look20/unsure.json","w"))
