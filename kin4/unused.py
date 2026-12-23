import sys, pathlib
sys.path.insert(0, "~/wt/mend2-kindling")
from src.cards.kindling.cards import CARDS
from src.cards.kindling.decks import DECKS
P = pathlib.Path("~/pictures/assets/card_art")
used = {c.art for c in CARDS.values()} | {d.art for d in DECKS.values()}
for s in ("ravnica", "kamigawa"):
    names = sorted(p.stem for p in (P/"beyond"/s).glob("*.png"))
    print(s, len(names), "unused:", " ".join(n for n in names if f"card/beyond/{s}/{n}.png" not in used))
import collections
print([a for a,n in collections.Counter(c.art for c in CARDS.values()).items() if n>1])
