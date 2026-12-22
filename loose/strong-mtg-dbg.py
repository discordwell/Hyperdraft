import sys; sys.path[:0]=['~/wt/strong-mtg']
from tests.table.test_guest import seat_two, moves_of
from src.table.thinking import best
from src.ai.mtg.port import PORT
from src.ai.mtg import advice
match,turns,moves=seat_two("mtg",7),0,0
while match.ended is None and turns<4:
    seat,able=match.mover,moves_of(match); deck=match.setup.decks[match.seats.index(seat)]
    f=best(match.rules,match.game,seat,deck,0.3,moves) if len(able)>1 else None
    if f==[]:
        d=PORT.decision(match.game); print(d.kind,d.seat==seat,seat==match.guest,[ (a.id,a.label) for a in able][:12]); print([(a.id,a.label,a.disabled_reason) for a in PORT.legal(match.game,d)][:12]); print(match.game.state.pending_choice)
        for i in range(3): print([ [m.id for m in l] for l in match.rules.lines(match.game,seat,deck,1.0,i)], [ [m.id for m in getattr(w,'line',w)] if not isinstance(w,str) else w for w in advice.ways(match.game,seat,deck,1.0,i,7)])
        break
    line=f[0].line if f else able[:1]
    print(turns,moves,[m.id for m in line][:6]); assert match.act(line[0].id,seat) is None
    turns,moves=(turns,moves+1) if match.mover==seat else (turns+1,0)
