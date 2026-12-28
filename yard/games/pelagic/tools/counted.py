"""What counted whole runs say: how far each player came and where it fell, what each kind of fight cost, what the winners held.

    python3 games/pelagic/tools/counted.py ROWS.jsonl ...      (rows of packages/sim/bin/play-build.ts, one file a player)
"""
import collections
import itertools
import json
import os
import sys

runs = []
for path in sys.argv[1:]:
    with open(path) as f:
        rows = [json.loads(line) for line in f if line.strip()]
    runs += rows
    lost = [r for r in rows if r["result"] != "won"]
    print(f"\n== {os.path.basename(path)}: {len(rows) - len(lost)} won of {len(rows)}; lost to", dict(collections.Counter(r["end"]["case"] for r in lost).most_common()))
    kinds = collections.defaultdict(list)
    for r in rows:
        for x in r["fights"]:
            kinds[(x["act"], x["tier"])].append(x)
    for (act, tier), xs in sorted(kinds.items()):
        cost = sum(x["hpIn"] - (x["hpOut"] or 0) for x in xs) / len(xs)
        turns = sorted(x["turns"] for x in xs)
        print(f"  act {act} {tier:7} {len(xs):3} fights, {cost:5.1f} health each, {sum(x['hpIn'] == x['hpOut'] for x in xs):3} without a scratch, turns {turns[0]}..{turns[len(turns) // 2]}..{turns[-1]}")

held, won, decks = collections.Counter(), collections.Counter(), []
for r in runs:
    last = r["fights"][-1]["held"]
    deck = {c.rstrip("+") for c in last["deck"] if not c.startswith("source")}
    decks.append(deck)
    for x in deck | set(last["relics"]):
        held[x] += 1
        won[x] += r["result"] == "won"
# What nearly every run holds is what they all began with.
start = {x for x, n in held.items() if n > 0.6 * len(runs)}
decks = [d - start for d in decks]
print(f"\nall together: {sum(r['result'] == 'won' for r in runs)} won of {len(runs)}. Held at the last fight, and in how many of those runs it was won:")
print(", ".join(f"{x} {n}/{won[x]}" for x, n in held.most_common(90) if x not in start))
shares = [len(a & b) / max(1, min(len(a), len(b))) for a, b in itertools.combinations(decks, 2)]
print("two runs share", round(100 * sum(shares) / max(1, len(shares))), "percent of the smaller deck, without the cards all begin with")
