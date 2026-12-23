import sys, random, os
sys.path.insert(0, os.getcwd()); from pathlib import Path
from src.table import store; from src.table.match import Match; from src.table.game import Setup
from src.ai.minecraft.port import SEATS
F = Path("/tmp/m2m/kept"); mode = sys.argv[1]
def go(m, rng, steps):
    for _ in range(steps):
        if m.ended: return
        if m.bot_to_move: m.foe_step(); continue
        acts = [a for a in m.legal() if not a.disabled_reason]
        if rng.random() < .8: acts = [a for a in acts if a.kind != "end_turn"] or acts
        said = m.act(rng.choice(acts).id); assert said is None, said
if mode == "make":
    for k in range(6):
        m = Match(f"{k}" * 16, Setup("minecraft", ("horrors", "builder") if k % 2 else ("raider", "horrors"), 0, "regular", 40 + k))
        go(m, random.Random(k), 25 + 10 * k); store.save(m, F); w = m.game.world
        print(k, w.turn, w.over, sorted(w.names[c] for c in w.seats[k % 2 == 0].hand), len(m.steps))
else:
    for k in range(6):
        got = store.load(f"{k}" * 16, F); m = got[0] if isinstance(got, tuple) else got
        w = m.game.world; n = len(m.steps); print(k, w.turn, w.over, sorted(w.names[c] for c in w.seats[k % 2 == 0].hand), n, "Old Watcher" in str(w.names))
        go(m, random.Random(100 + k), 60); print("   goes on to turn", m.game.world.turn, m.game.world.over, len(m.steps))
