import sys, os; sys.path.insert(0, os.getcwd())
import src.cards.cube
from src.engine import draft_core as D
from src.cards.cube import CUBE, BENCH
for c in sorted(D.CARDS.values(), key=lambda c: c.name):
    if c.land: continue
    fast = "Instant" in c.types or "flash" in c.kw
    if fast: print(f"{'BENCH ' if c.name in BENCH else ''}{c.name} [{c.type_line}] stops={' '.join(sorted(c.stops)) or '-'} | {c.text[:150]!r}")
print("--- acts")
for c in sorted(D.CARDS.values(), key=lambda c: c.name):
    for a in c.acts:
        if not a.slow and a.mana is None: print(f"{'BENCH ' if c.name in BENCH else ''}{c.name} zone={a.zone} stops={' '.join(sorted(a.stops)) or '-'} {a.label[:70]!r}")
