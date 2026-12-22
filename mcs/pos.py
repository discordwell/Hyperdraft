"""pos.py GAMES SEED TURN   a real position as the literal that tests/table/test_minecraft_play.py builds from"""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
def literal(w):
    me = w.me; out = []
    def side(s, mine):
        d = dict(hp=s.hp, mats=s.mats, depth=s.depth, hand=[w.names[c] for c in s.hand])
        if s.out is not None: d["out"] = s.out
        if s.oil: d["oil"] = s.oil
        if any(s.gear): d["gear"] = [w.names[g] for g in s.gear if g]
        return "dict(" + ", ".join(f"{k}={v!r}" for k, v in d.items()) + ")"
    who = {me: "ME", 1 - me: "FOE"}
    ps = [f"({who[p.owner]}, {p.card.name!r}, " + (f"'lane{p.lane}'" if p.lane is not None else f"'foe{p.sq}'" if p.card.mob else f"'sq{p.sq}'") + f", {p.hp}, {p.tired})" + ("" if p.atk == p.card.atk and not p.frozen else f"  # atk {p.atk} frozen {p.frozen}") for p in w.pieces.values()]
    return f"turn {w.turn} me {me} fog {w.fog} shift {w.shift} rush {w.rush}\n{side(w.seats[me], 1)}\n{side(w.seats[1-me], 0)}\n[" + ",\n ".join(ps) + f"]\n{tuple(w.torch)}"
if __name__ == "__main__":
    for l in open(A[1]):
        x = json.loads(l)
        if x["seed"] == int(A[2]):
            print(x["d"]); w, acts = list(replay(x))[int(A[3])]; print(literal(w)); print(acts)
