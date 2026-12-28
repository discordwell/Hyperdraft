"""many.py: a match on my server that asks which of several Pokémon gets an Energy out of the tray. Prints the id."""
import random, sys, uuid
from pathlib import Path
sys.path.insert(0, "~/wt/h-pokemon")
from src.table import store
from src.table.match import Match, Setup
for seed in range(60):
    rng = random.Random(seed)
    match = Match(uuid.uuid4().hex[:16], Setup("pokemon", ("Miraidon", "Dragapult"), 0, "regular", seed))
    for _ in range(120):
        legal = match.legal()
        if not legal:
            if not match.foe_step():
                break
            continue
        ask = match.board()["ask"] or {}
        lay = ask.get("lay") or {}
        if lay.get("cards") and len(ask["options"]) > 1:
            store.save(match, Path("/tmp/hd-table-8420"))
            print(match.id, seed, ask["words"], len(ask["options"]))
            sys.exit()
        want = [a for a in legal if "Electric Generator" in a.label] or [a for a in legal if "Bench" in a.label or "Nest Ball" in a.label or "Tandem" in a.label] or [a for a in legal if a.id not in ("stop", "end")] or legal
        match.act(rng.choice(want).id)
