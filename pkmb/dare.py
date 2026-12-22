"""dare.py IN OUT BONUS NAME... : a policy that likes these cards more, to see whether it learns to use them"""
import sys; sys.path.insert(0,'.')
from pathlib import Path
from src.ai.pokemon import policy as P
from src.ai.pokemon.facts import FACTS, ALWAYS
from array import array
i, o, bonus, names = sys.argv[1], sys.argv[2], float(sys.argv[3]), set(sys.argv[4:])
rows = {m: array("f", r) for m, r in P.kept(Path(i)).items()}
n = 0
for m, r in rows.items():
    if m[0] in ("bench", "evolve", "on", "attack", "in", "to", "take", "find", "back", "grow", "mine", "give") and names & {x for x in m[1:] if isinstance(x, str)}:
        r[ALWAYS] += bonus * (.5 if m[0] in ("find", "grow", "to") else 1); n += 1
Path(o).write_bytes(P.pack(rows)); print(n, "marks")
