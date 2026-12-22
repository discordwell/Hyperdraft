from base import *
# as many dark shapes as a side can have: time of one redeal, worst over random fillings (shape cards drawn from the fleet)
from src.cards.depths.fleets import FLEETS
from src.ai.depths.port import new_game
r=random.Random(5); end=time.time()+50; worst={}
calls=[0]; orig=T._assigned
def counted(s,p):
    calls[0]+=1
    if calls[0]>300000: raise RuntimeError("300k")
    return orig(s,p)
T._assigned=counted
while time.time()<end:
    f=r.choice(list(FLEETS)); g=new_game((FLEETS["wolfpack"],FLEETS[f]),r.randrange(10**6)); sea=g.sea; side=sea.sides[1]
    sea.turn=r.choice([2,6,20]);
    pool=[h for h in side.library+side.hand if h.card.kind in ("boat","mine") and not h.card.shows]
    r.shuffle(pool); k=r.randrange(3,17)
    for h in pool[:k]:
        ds=[d for d in range(max(1,h.card.top),h.card.floor+1) if sea.has_room(1,d)]
        if not ds: continue
        for z in (side.library,side.hand):
            if h in z: z.remove(h)
        side.contacts+=1; b=C.Boat(h.id,h.card,1,r.choice(ds),side.contacts,1); b.fresh=False; sea.boats[h.id]=b; b.moved=r.random()<.3
        b.damage=r.randrange(0,h.card.hull)
    n=len(T.shapes_of(sea,1))
    for q in range(30):
        w=sea.copy(); calls[0]=0; t=time.time()
        try: T.redeal(w,0,random.Random(q))
        except RuntimeError as e: print("BLOWUP",f,n,q)
        key=f; 
        if calls[0]>worst.get(key,(0,))[0]: worst[key]=(calls[0],round(time.time()-t,3),n,[(b.card.name,b.depth,b.damage) for b in T.shapes_of(sea,1)])
for k,v in worst.items(): print(k,v)
