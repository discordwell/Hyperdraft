import sys
sys.path.insert(0, "~/wt/h-pokemon")
from src.table.game import Setup
from src.table.match import Match
for seed in range(1, 400):
    m = Match("m", Setup("pokemon", ("Miraidon", "Dragapult"), 0, "regular", seed))
    n = 0
    while m.board()["phase"] == "setup" and not m.board()["you"]["hand"] and n < 5:
        n += 1
        if not m.foe_step(): m.act(m.legal()[-1].id)
    b = m.board(); mine = len(b["you"]["hand"])
    if mine != 7 or b["foe"]["hand_size"] > 7:
        print(seed, mine, b["foe"]["hand_size"], [x for s in m.steps for x in s.beats if x["kind"] == "mulligan" and x.get("more")] and "more")
        if seed > 60: break
