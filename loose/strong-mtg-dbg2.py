import sys; sys.path[:0]=['~/wt/strong-mtg']
from tests.table.test_guest import seat_two, moves_of
from src.table.thinking import best
from src.ai.mtg.port import PORT
from src.ai.mtg import advice
import time
end=time.time()+75; n=0
for s in range(7,40):
  match,turns,moves=seat_two("mtg",s),0,0
  while match.ended is None and turns<4 and time.time()<end:
    seat,able=match.mover,moves_of(match); deck=match.setup.decks[match.seats.index(seat)]
    if len(able)>1:
        for sec in (0.0,0.02,0.1):
            n+=1
            L=match.rules.lines(match.game,seat,deck,sec,moves)
            f=best(match.rules,match.game,seat,deck,sec,moves)
            if not L or not f:
                d=PORT.decision(match.game); print("EMPTY",s,turns,moves,sec,len(L),len(f),d.kind,[a.label for a in able][:4],[[(k,a.id) for k,a in w] for w in advice.ways(match.game,seat,deck,sec,moves,7)][:2],flush=True)
    line=L[0] if len(able)>1 and L else able[:1]
    assert match.act(line[0].id,seat) is None
    turns,moves=(turns,moves+1) if match.mover==seat else (turns+1,0)
print(n)
