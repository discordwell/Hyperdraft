"""Matches played part of the way under the rules before the change, kept as the server keeps them."""
import sys, random; sys.path.insert(0, ".")
from pathlib import Path
from src.table import store
from src.table.game import Setup
from src.table.match import Match
store.FREE_LEAST = 0; store.HELD_MOST = 1 << 40
K = Path("/tmp/refuse-kept2"); n = 0
WANT = {"minecraft": ("horrors", "raider"), "finance": ("Bull Run", "Bear Raid"), "hearthstone": ("Priest", "Warrior"), "yugioh": ("burn", "goat")}
CARDS = ("Skinwalker", "Groundhog", "Last Rites", "Ring of the Hammer", "Mirror Maiden", "Messenger of Peace", "Sinister Serpent")
for g, decks in WANT.items():
    for seed in range(1, 13):
        rng = random.Random(seed)
        try: m = Match(f"{abs(hash((g, seed))):016x}"[:16], Setup(g, decks if seed % 2 else decks[::-1], 0, "regular", seed))
        except KeyError as e: print(g, "no deck", e); break
        stop = rng.randrange(6, 28); k = 0; saw = None
        while not m.ended and k < stop:
            while m.foe_step(): pass
            if m.ended: break
            moves = [a for a in m.legal() if not a.disabled_reason]
            if not moves: break
            mine = [a for a in moves if any(c in a.label for c in CARDS)]
            at = m.legal()[0].label if m.legal() else ""
            if at.startswith("Skinwalker: choose") or "Last Rites: choose" in at: saw = at; break   # left at the old question
            a = mine[0] if mine else rng.choice([a for a in moves if a.kind not in ("end", "end_turn")] or moves) if rng.random() < .8 else moves[-1]
            assert m.act(a.id) is None; k += 1
        if not m.ended: store.save(m, K); n += 1; print(g, seed, k, m.id, saw or "")
print(n)
