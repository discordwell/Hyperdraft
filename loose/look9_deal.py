"""One Magic state, and its twin with the Harvester/Regent in their hand changed for another card of their library: what the same deal lets them do."""
import sys, random; sys.path.insert(0, sys.argv[1])
from tests.table.mtg_table import table
from src.table.game import table_game
from src.table.guest import Seat, Guest
from src.ai.core.fork import fork, fork_for_seat
from src.ai.mtg import port as P
from src.engine.abilities import enter_hand
from src.table.ids import counted, Counter
R = table_game("mtg")
for special in ("Harvester of Misery", "Marang River Regent"):
    lands = ["Swamp"]*2 if special[0] == "H" else ["Island"]*4
    m = table({"board": ["Mountain"]*3 + ["Grizzly Bears"], "hand": ["Shock", "Hired Claw"], "library": ["Mountain"]*12},
              {"board": lands + ["Grizzly Bears"], "hand": [special, "Island"], "library": ["Island"]*4 + [special]*3 + ["Island"]*4}, guest=True)
    A = m.game; me = m.guest; B = fork(A); s = B.state; foe = P._other(B, me)
    h, l = s.zones[f"hand_{foe}"].objects, s.zones[f"library_{foe}"].objects
    h[0], l[0] = l[0], h[0]; s.objects[h[0]].zone, s.objects[l[0]].zone = s.objects[l[0]].zone, s.objects[h[0]].zone
    s.objects[l[0]].state.activated_abilities = []
    assert R.board(A, me) == R.board(B, me)
    can = []
    for g in (A, B):
        out = []
        for seed in range(60):
            w = fork_for_seat(g, me, R.port, random.Random(seed))
            w.priority_system.priority_player = foe
            out.append((sorted(w.state.objects[o].name for o in w.state.zones[f"hand_{foe}"].objects), sum((a.ability_id or "") != "" and a.source_id in w.state.zones[f"hand_{foe}"].objects for a in w.priority_system.get_legal_actions(foe))))
        can.append(out)
    print(special, "same hands dealt:", [x[0] for x in can[0]] == [x[0] for x in can[1]], "deals with it in hand:", sum(special in x[0] for x in can[0]),
          "in which it can be used: true hand", sum(bool(x[1]) for x in can[0]), "other hand", sum(bool(x[1]) for x in can[1]))
    # ids: list both, count
    for name, g in (("held", A), ("not held", B)):
        c = Counter(500); g = fork(g); g.priority_system._zone_abilities = {}
        with counted(c): g.priority_system.priority_player = foe; g.priority_system.get_legal_actions(foe)
        print("  ids counted by listing their moves,", name, c.n - 500)
