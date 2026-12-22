"""bound.py SECONDS SEED   does a turn ever do more than most() says? walks at random and greedy ones, own library blank"""
import sys; a=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
from src.ai.depths.win import most as M, BLANK
import src.ai.depths.exact as X
rng=random.Random(int(a[1])); end=time.time()+float(a[0]); n=bad=badx=0; ratio=[]
while time.time()<end:
    s=C.new_sea((FLEETS[rng.choice(NAMES)],FLEETS[rng.choice(NAMES)]),rng.getrandbits(30))
    for i in (0,1): s.boats[C.FLAG_IDS[i]].damage=rng.choice((0,0,8,15))
    while s.winner is None and s.turn<40:
        me=s.active; t=s.turn; w=s.copy(); flag=C.FLAG_IDS[1-me]; w.sides[me].library=[C.Held(f'?{i}',BLANK) for i in range(9)]; trail=[]; greedy=rng.random()<.6
        if rng.random()<.5: w.sides[me].torpedoes=rng.randrange(11); w.sides[me].sonar=rng.randrange(11)
        while w.winner is None and w.turn==t:
            if w.shot is not None: C.do(w,rng.choice([m for m in C.moves(w) if m.source!=flag]) if rng.random()<.3 else Move('let') if any(m.kind=='let' for m in C.moves(w)) else rng.choice(C.moves(w))); continue
            trail.append((w.boats[flag].left,M(w),X.most(w,me),w.copy())); ms=C.moves(w)
            if greedy and rng.random()<.8:
                def f(m):
                    q=w.copy(); C.do(q,m)
                    while q.shot is not None: C.do(q,Move('let'))
                    return w.boats[flag].left-(q.boats[flag].left)+X.soon(q,me)*.6*(q.winner is None and q.active==me)+rng.random()*.5
                m=max(ms,key=f)
            else: m=rng.choice(ms)
            C.do(w,m)
        left=w.boats[flag].left
        for l,b,x,q in trail:
            n+=1; bad+=l-left>b; badx+=l-left>x
            if l-left>b and bad<8: print('BAD',l-left,'>',b,x,[ (o.card.name,o.depth,o.loaded,o.fresh,o.moved) for o in q.of(me)],[h.card.name for h in q.sides[me].hand],q.sides[me].torpedoes,q.sides[me].sonar,[h.card.name for h in q.sides[me].standing],q.boats[flag].depth)
            ratio.append(b-x)
        m=T.quick_move(s) if rng.random()<.7 else rng.choice(C.moves(s)); C.do(s,m)
        while s.shot is not None and s.winner is None: C.do(s,T.quick_move(s))
print(n,'positions, exceeded',bad,'lab bound exceeded',badx,'looser than the lab bound by',sum(ratio)/len(ratio))
