import random, time, sys
sys.path.insert(0,'~/wt/clean-house')
from tests.table.test_scp_bots import *
def run(make, seeds=12):
    out=[]
    for seed in range(seeds):
        s=make(); turn=s.turn
        bot, dice = Bot("thieves", "regular", random.Random(seed)), random.Random(seed)
        ms=[]
        while s.over is None and s.turn == turn:
            m = bot.move(s) if s.to_move()[0] == THIEVES else quick.pick(s, dice)
            ms.append(m); s.do(m)
        out.append((("run",1) in ms, sum(m[0]=="drop" for m in ms), [(m[0], s.cards[m[1]].key if m[0]=='play' else m[1:]) for m in ms]))
    return out
def a():
    s = standing("nightshift", "graves", 6, (0, 0), (5, 6), ("mold drill desk", "sato press sprint oracle bell van noname"), ("", ""), ("", ""), {1: ("static", 1, 5, "")})
    s.seen.clear(); return s
def b(money=6, turn=2):
    from tests.table.scp_site import site, pass_turn
    s=site("nightshift","graves",3)
    c=next(c for z in (s.hand[0],s.deck[0]) for c in z if s.cards[c].kind==MONSTER and s.cards[c].need>=3)
    for z in (s.hand[0],s.deck[0]):
        if c in z: z.remove(c)
    s.cells[1]=C.Cell(c,1,[],s.turn)
    pass_turn(s); s.money[1]=money
    while len(s.hand[1])<s.hand_limit(1): s.draw(1)
    return s
for name,mk in (("a",a),("b",b)):
    t=time.time(); r=run(mk); print(name, sum(x[0] for x in r), sum(x[1] for x in r), round(time.time()-t,2)); print(*r[:3],sep="\n")
print("---")
from tests.table.scp_site import site, pass_turn
def c(g,t,deal,heat=1,money=6):
    s=site(g,t,deal)
    c=next(c for z in (s.hand[0],s.deck[0]) for c in z if s.cards[c].kind==MONSTER and s.cards[c].need>=3)
    for z in (s.hand[0],s.deck[0]):
        if c in z: z.remove(c)
    s.cells[1]=C.Cell(c,heat,[],s.turn)
    pass_turn(s); s.money[1]=money
    while len(s.hand[1])<s.hand_limit(1): s.draw(1)
    return s
for g in SITES:
  for t in CREWS:
    r=[x for deal in (1,2,3) for x in run(lambda: c(g.key,t.key,deal),4)]
    print(g.key,t.key,sum(x[0] for x in r), sum(x[1] for x in r))
