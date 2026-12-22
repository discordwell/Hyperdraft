import sys,random; sys.path[:0]=['~/wt/strong-mtg']
from tests.table.test_guest import seat_two, moves_of
from src.ai.mtg import advice
from src.table.games import mtg as M
match,turns,moves=seat_two("mtg",9),0,0
for _ in range(3):
    seat,able=match.mover,moves_of(match); deck=match.setup.decks[match.seats.index(seat)]
    L=match.rules.lines(match.game,seat,deck,0.0,_)
    print([m.id for m in L[0]]); match.act(L[0][0].id,seat)
R,g=match.rules,match.game
seat,able=match.mover,moves_of(match)
w=advice.ways(g,seat,deck,0.0,3,7)[0]
h=M._by_hand(w,dict(M.placed(g,seat))); print([(k,a.id) for k,a in w],h)
world=M.fork_for_seat(g,seat,R.port,random.Random(3))
for x in h:
    M._waved_on(world,seat); d=R.hand.decision(world); print(x, d and (d.kind,d.seat==seat),[a.id for a in M._marked(world,seat,x)])
    print([(a.id,a.kind,a.disabled_reason) for a in R.hand.legal(world,d)][:12])
    break
