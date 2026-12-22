"""A match left at a scry (or an explore), written where the server on `port` finds it."""
import sys, random
from pathlib import Path
sys.path.insert(0, ".")
from src.table import store
from src.table.game import Setup
from src.table.match import Match
port, card, deck, ident, want = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
for seed in range(1, 60):
    m = Match(ident * 16, Setup("draft", (deck, "WU" if deck != "WU" else "WG"), 0, "regular", seed, options={"prizes": (card, None)}))
    m.bots = {p: b for p, b in m.bots.items()}
    for _ in range(400):
        while m.foe_step(): pass
        if m.ended: break
        b = m.now.steps[-1].board if hasattr(m.now, "steps") else m.steps[-1].board
        if b["ask"] and b["ask"]["prompt"] == want: break
        moves = [a for a in m.legal() if not a.disabled_reason]
        pick = next((a for k in (lambda a: a.label.startswith(f"Cast {card}"), lambda a: a.kind == "keep", lambda a: a.kind == "land", lambda a: a.kind == "end", lambda a: a.kind in ("pass", "block"), lambda a: True) for a in moves if k(a)), None)
        assert m.act(pick.id) is None
    if not m.ended and b["ask"] and b["ask"]["prompt"] == want and len({b["cards"][i]["name"] for i in b["you"]["top"]}) == len(b["you"]["top"]):
        store.save(m, Path(f"/tmp/hd-table-{port}")); print(m.id, seed, b["turn"], [b["cards"][i]["name"] for i in b["you"]["top"]], [a.label for a in m.legal()]); break
