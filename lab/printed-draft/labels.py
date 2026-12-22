"""labels.py TREE FILES: one example of each move's words, as a person at the table reads them, by card and line."""
import collections, json, sys, os, re
tree = sys.argv[1]; sys.path.insert(0, tree); os.chdir(tree)
from src.engine import draft_core as D
from src.ai.draft.port import HAND, PORT, DraftGame, read
from src.cards.cube import CUBE
ex, qs = {}, {}
odd = collections.Counter()
for p in sys.argv[2:]:
    for l in open(p):
        r = json.loads(l); game = DraftGame(D.new_game([tuple(x) for x in r["lists"]], r["seed"]), (0, 1)); g = game.g
        for m in r["moves"]:
            m = read(json.dumps(m)); a = g.ask
            if a.kind in ("main", "respond", "choice", "target"):
                acts = HAND.legal(game, HAND.decision(game))
                seen = collections.Counter(x.label for x in acts)
                for x in acts:
                    if re.search(r"None|\bit\b(?! enters| does| fights)|\(\d\)", x.label) : odd[re.sub(r"\d+", "N", x.label)[:90]] += 1
                    if x.source and x.kind in ("cast", "act", "mana"):
                        mv = read(x.id); k = (g.obj[x.source].card.name, x.kind, mv[2], mv[5:] if x.kind == "cast" else ())
                        if k not in ex: ex[k] = x.label
                    elif x.kind in ("choose", "pass"):
                        src = (g.obj[a.source].card.name if a.source in g.obj else g.stack[-1].card.name if g.stack else "")
                        o = x.id
                        k = (src, a.kind, a.prompt, "none" if "null" in o else "true" if "true" in o else "false" if "false" in o else "pass" if x.kind == "pass" else "some")
                        if k not in qs: qs[k] = x.label
            D.apply(g, m)
print("ODD", odd.most_common(40))
for k in sorted(ex, key=str): print(k[0], "|", ex[k])
print("---- questions")
for k in sorted(qs, key=str): print(k[0], "|", k[2] or k[1], "|", k[3], "|", qs[k])
