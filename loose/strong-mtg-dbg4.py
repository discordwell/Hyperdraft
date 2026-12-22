import sys; sys.path[:0]=['~/wt/strong-mtg']
from tests.table.test_mtg import chair
from src.ai.mtg import advice
from src.table.games import mtg as M
for at in ("main2","main1"):
    seat = chair({"board": ["Island"], "hand": ["Nova Hellkite"] * 8, "library": ["Island"] * 9}, {}, at=at)
    g=seat.match.game
    for w in advice.ways(g,seat.seat,"mono_red_netdeck",0.0,1,7): print(at,[(k,a.id,a.kind) for k,a in w],[a.id for a in M._by_hand(w,{})])
    print([[m.id for m in l] for l in seat.match.rules.lines(g,seat.seat,"mono_red_netdeck",0.0,1)])
