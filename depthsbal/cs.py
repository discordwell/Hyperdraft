"""cs.py DECK FILES... : each card of a deck: seen in % of its matches, played when seen, won when played, won when seen and not played"""
import sys, json, collections
d = sys.argv[1]; R = [json.loads(l) for f in sys.argv[2:] for l in open(f)]; seen = collections.Counter(); pl = collections.Counter(); wp = collections.Counter(); wn = collections.Counter(); g = 0
for r in R:
    if r["winner"] is None: continue
    for i in (0, 1):
        if r["decks"][i] != d: continue
        g += 1; won = r["winner"] == i
        for c in set(r["drawn"][i]) | set(r["used"][i]):
            seen[c] += 1
            if c in r["used"][i]: pl[c] += 1; wp[c] += won
            else: wn[c] += won
print(d, g, "| card seen% played%when-seen won%played won%unplayed")
print("; ".join(f"{c} {100*seen[c]//g} {100*pl[c]//seen[c]} {100*wp[c]//max(1,pl[c])} {100*wn[c]//max(1,seen[c]-pl[c])}" for c in sorted(seen, key=lambda c: pl[c]/seen[c])))
