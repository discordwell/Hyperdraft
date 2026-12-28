"""one.py: a match on my server that waits for the first Pokémon of a hand with one Basic. Prints the id."""
import sys
import uuid
from pathlib import Path

sys.path.insert(0, "~/wt/h-pokemon")
from src.table import store  # noqa: E402
from src.table.match import Match, Setup  # noqa: E402

for seed in range(400):
    match = Match(uuid.uuid4().hex[:16], Setup("pokemon", ("Dragapult", "Miraidon"), 0, "regular", seed))
    for _ in range(6):
        if match.legal() and (match.board()["ask"] or {}).get("words", "").endswith("Choose your Active Pokémon."):
            break
        if match.legal():
            match.act(match.legal()[0].id)
        elif not match.foe_step():
            break
    ask = match.board()["ask"]
    if ask and ask["words"].endswith("Choose your Active Pokémon.") and len(ask["options"]) == 1:
        store.save(match, Path("/tmp/hd-table-8420"))
        print(match.id, seed, [a.label for a in match.legal()])
        break
