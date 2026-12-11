"""Read the scratch drive.ts event account. Uses only the Python standard library."""
import json
from pathlib import Path
import sys
from collections import Counter

routes = {
    "Drive Home": lambda k: k == "drive",
    "Mason": lambda k: k in {"wall", "topple"},
    "Temper": lambda k: k.endswith("+temper"),
    "Lamplight": lambda k: k in {"dazzle", "pail", "lightroom"},
    "Lode": lambda k: k in {"lode", "burst"},
}

def shares(rows):
    totals = [Counter(), Counter()]
    for row in rows:
        for kind, damage in row["damage"].items():
            for bucket, amount in zip(totals, damage):
                bucket[kind] += amount
    def percentage(total, route):
        return 100 * sum(n for k, n in total.items() if route(k)) / max(1, total.total())
    return ", ".join(
        f"{name} {percentage(totals[0], route):.1f}/{percentage(totals[1], route):.1f}"
        for name, route in routes.items()
    )

for filename in sorted(sys.argv[1:]):
    path = Path(filename)
    rows = [json.loads(line) for line in path.read_text().splitlines()]
    won = [r for r in rows if r["result"] == "won"]
    act1 = sum(any(f["c"] == "fight_7" and f["won"] for f in r["fights"]) for r in rows)
    act2 = sum(any(f["c"] == "fight_14" and f["won"] for f in r["fights"]) for r in rows)
    stalled = sum(r["result"] in {"stalled", "capped"} for r in rows)
    print(f"{path.stem}: {len(won)}/{len(rows)} wins, Act 1 {act1}, Act 2 {act2}, {stalled} stalled/capped")
    print(f"  all, gross/HP %: {shares(rows)}")
    if won:
        print(f"  wins, gross/HP %: {shares(won)}")
