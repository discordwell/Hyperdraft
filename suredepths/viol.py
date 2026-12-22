import sys,random; sys.path.insert(0,'.')
from tests.table.test_depths import *
import collections
for deck in FLEETS:
    rng=random.Random(deck+"3"); n=0; bad=[]
    for _ in range(6000):
        s = C.new_sea((FLEETS[deck], FLEETS[rng.choice(list(FLEETS))]), rng.getrandbits(30))
        while s.winner is None and s.turn < 24:
            turn, left, bound = s.turn, s.boats["f1"].left, None; tr=[]
            if s.active == 0:
                s.sides[0].torpedoes, s.sides[0].sonar = rng.randrange(11), rng.randrange(11)
                drawn = {h.id for h in s.sides[0].library}; bound = most(s); was=s.copy()
            while s.winner is None and s.turn == turn:
                if s.shot is not None:
                    m=rng.choice([m for m in C.moves(s) if m.source != "f1"])
                else:
                    listed = [m for m in C.moves(s) if bound is None or m.source not in drawn]
                    m=rng.choice([m for m in listed if m.kind == "fire"] or listed) if rng.random() < 0.5 else rng.choice(listed)
                tr.append((m.kind, (s.boats[m.source].card.name if m.source in s.boats else next((h.card.name for h in s.sides[s.active].hand if h.id==m.source),'')),[s.boats[t].card.name if t in s.boats else t for t in m.targets],m.depth,s.boats['f1'].left)); C.do(s,m)
            if bound is not None:
                n+=1; d=left-s.boats["f1"].left
                if d>bound: bad.append((d,bound,[(b.card.name,b.depth,b.loaded,b.fresh) for b in was.of(0)],[h.card.name for h in was.sides[0].hand],[h.card.name for h in was.sides[0].standing],was.sides[0].torpedoes,was.sides[0].sonar,was.boats['f1'].depth,tr))
    print(deck,n,'turns, too low',len(bad))
    for b in bad[:3]: print('   ',b)
