from base import *
from collections import Counter
# the same position with other hidden cards: is anything the guest is told different?
r=random.Random(int(sys.argv[1])); end=time.time()+48; n=Counter(); bad=Counter(); ex={}
def other(m):
    keep=(m._game,list(m._listed),m.now)
    return keep
def told(m,s,line):
    out={}
    out["board"]=m.board(seat=s.seat); out["listed"]=G.listed(m.legal(s.seat)); out["why"]=[(a.id,a.label,a.disabled_reason,a.chance) for a in m.legal(s.seat)]
    s.guest.told.clear(); s.guest.read=0; out["report"]=s.report(True); out["hidden"]=s.hidden()
    out["worlds"]=[m.board(w,s.seat) for w in G.worlds(m.game,s.seat)]
    out["try"]=[s.attempt([a.id]) for a in m.legal(s.seat) if a.chance and not a.disabled_reason][:12]
    out["tryline"]=s.attempt(line) if line else ""
    ls=G.lines(m.game,s.seat,s.deck,60,7); out["lines"]=[(tuple(x.id for x in l),G.line(l),[x.label for x in l]) for l in ls]
    foe=next(q for q in m.seats if q!=s.seat)
    if ls:
        out["answers"]=thinking._answers(m,s.seat,foe,ls[0],s.other_deck,time.monotonic()+60,5)
        out["tryl"]=[G.try_line(m.game,s.seat,ls[0],k) for k in range(3)]
    return out
while time.time()<end:
    a,b=r.choice(DECKS),r.choice(["silent","silent","deep","wolfpack"]); m=match(a,b,r.randrange(10**6)); s=Seat(m,Guest("AAAA-BBBB"))
    for _ in range(r.randrange(15,90)):
        if m.ended: break
        if s.mine and r.random()<.06 and T.shapes_of(m.game.sea,1-SIDE[s.seat]):
            line=[x.id for x in r.sample([q for q in m.legal(s.seat) if not q.disabled_reason],1)]
            one=told(m,s,line); st=m.now
            g2=m._game.copied(); T.redeal(g2.sea,SIDE[s.seat],random.Random(r.random()))
            old=m._game; m._game=g2; m._listed=m._list(); m._publish()
            two=told(m,s,line); m._game=old; m._listed=m._list(); m._publish()
            n["positions"]+=1
            for k in one:
                if one[k]!=two.get(k):
                    bad[k]+=1
                    ex.setdefault(k,(a,b,m.setup.seed,len(m.log),[(x,y) for x,y in zip(str(one[k]).split("\n"),str(two.get(k)).split("\n")) if x!=y][:2]))
        q=[x for x in m.legal(m.mover) if x.kind=="launch" and x.placement!="depth_0" and not x.disabled_reason]
        if m.mover!=s.seat and q and r.random()<.5: m.act(r.choice(q).id,m.mover)
        else: quick(m,r,.4)
print(n,bad)
for k,v in ex.items(): print(k,str(v)[:900])
