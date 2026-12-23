"""Every kind of label the two sides can read in Kindling, one example of each first word, over many short matches."""
import sys, random, collections
sys.path.insert(0, "~/wt/mend2-kindling")
from src.ai.kindling.port import PORT, new_game, heard
from src.cards.kindling import DECKS
seen = collections.defaultdict(dict)
names = list(DECKS)
for seed in range(120):
    r = random.Random(seed)
    g = new_game((r.choice(names), r.choice(names)), seed)
    for _ in range(400):
        d = PORT.decision(g)
        if d is None: break
        acts = [a for a in PORT.legal(g, d) if not a.disabled_reason]
        for a in acts:
            for who, t in (("own", a.label), ("heard", heard(g.st, a))):
                key = (a.kind, who, t.split()[0] if a.kind not in ("power","grow","attack","step","promote") else t.split(":")[-1].split()[0] if a.kind=="power" else "")
                seen[key].setdefault(t, 0)
        rest = [a for a in acts if a.kind != "end_turn"]
        a = r.choice(rest) if rest and r.random() < .8 else r.choice(acts)
        PORT.apply(g, a)
for k in sorted(seen):
    ts = list(seen[k]); print(k, len(ts)); [print("     ", t) for t in random.Random(1).sample(ts, min(6, len(ts)))]
