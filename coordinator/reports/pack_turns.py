"""What the Wolfpack's great turns are made of: python pack_turns.py depths.jsonl [deck]
A great turn ends the match and takes 15 or more of the other Flagship's hull."""
import json
import re
import sys
from collections import Counter

deck = sys.argv[2] if len(sys.argv) > 2 else "wolfpack"
rows = [json.loads(line) for line in open(sys.argv[1])]
rows = [r for r in rows if not r["kind"].startswith("d") and r["winner"] is not None and r["n"] < 10**6]
print(len(rows), Counter(r["kind"] for r in rows))
mine = [(r, s) for r in rows for s in (0, 1) if r["decks"][s] == deck and r["decks"][1 - s] != deck]
print(deck, len(mine), "matches, won", sum(r["winner"] == s for r, s in mine))
great, cards, shots, moved, fresh, refired, rounds, before = [], Counter(), Counter(), Counter(), Counter(), Counter(), Counter(), Counter()
all_turns = Counter()
for r, s in mine:
    last = r["rows"][-1]
    big = max((t["was"][5] - t["is"][5] for t in r["rows"] if t["seat"] == s), default=0)
    all_turns["some turn of 15+"] += big >= 15
    all_turns["some turn of 20+"] += big >= 20
    if r["winner"] != s or last["seat"] != s or last["was"][5] < 15:
        continue
    great.append((r, last))
    did = [m for m in last["moves"] if m[0]]
    played = Counter(m[2] for m in did if m[1] in ("play", "launch"))
    for c in played:
        cards[c] += 1
    fires = [m for m in did if m[1] == "fire"]
    shots[len(fires)] += 1
    launched = {m[2] for m in did if m[1] == "launch"}
    shifted = {m[2] for m in did if m[1] in ("rise", "dive")}
    fresh[sum(f[2] in launched for f in fires)] += 1
    moved[sum(f[2] in shifted for f in fires)] += 1
    refired["loaded again" if "Quick Reload" in played or "Wolf Admiral" in played else "each once"] += 1
    rounds[(last["turn"] + 1) // 2] += 1
    before[last["was"][5]] += 1
print("great turns", len(great), f"= {100 * len(great) / len(mine):.0f} of 100;", dict(all_turns))
print("of a full or nearly full hull (20+)", sum(g[1]["was"][5] >= 20 for g in great))
print("cards", cards.most_common(12))
keys = Counter()
for r, t in great:
    names = {m[2] for m in t["moves"] if m[0] and m[1] in ("play", "launch")}
    keys[tuple(sorted(n for n in ("Wolf Admiral", "Quick Reload", "Saturation Strike") if n in names))] += 1
print("which of the three", keys.most_common())
print("shots", sorted(shots.items()))
print("shots by a boat launched this turn", sorted(fresh.items()), "| by one that moved this turn", sorted(moved.items()))
print("round", sorted(rounds.items()))
if "-v" in sys.argv:
    for r, t in great[:6]:
        print("---", r["n"], r["kind"], r["decks"], t["was"], t["is"])
        for m in t["moves"]:
            print("  ", m[0], m[1], re.sub(r" unless it is guarded", "", m[4])[:150])
