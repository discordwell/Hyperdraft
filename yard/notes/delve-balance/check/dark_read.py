"""The check's reader of dark.ts output (check.md): Noon Hall fights forked from the strong player's runs, each played
by four seats from the same state. Paired by fight.

    python3 notes/delve-balance/check/dark_read.py <dark.jsonl>

Prints, per seat against asis and against shown: fights, mean health lost a fight and its 95% interval (paired
differences), fights won, and the paired won/lost counts; for asis, how often a light was laid, how many foe intents
were hidden at the commit, and the health lost on a fight's first Work.
"""
import json
import math
import sys

SEATS = ["asis", "shown", "forget", "light"]


def mean_ci(xs):
    n = len(xs)
    if n == 0:
        return (0.0, 0.0)
    m = sum(xs) / n
    if n < 2:
        return (m, 0.0)
    v = sum((x - m) ** 2 for x in xs) / (n - 1)
    return (m, 1.96 * math.sqrt(v / n))


def lost(f):
    return f["hp0"] - f["hp1"] if f["won"] else f["hp0"]


def main(path):
    runs = [json.loads(l) for l in open(path)]
    forks = [h for r in runs for h in r["hall"]]
    by = [{f["seat"]: f for f in fk} for fk in forks]
    print(f"runs {len(runs)}, won {sum(1 for r in runs if r['result'] == 'won')}, Hall fights forked {len(by)}")
    for s in SEATS:
        xs = [lost(b[s]) for b in by]
        m, h = mean_ci(xs)
        w = sum(1 for b in by if b[s]["won"])
        print(f"{s:7s} health lost a fight {m:6.2f} +-{h:.2f}; won {w}/{len(by)} ({100 * w / len(by):.1f}%); works {sum(b[s]['works'] for b in by) / len(by):.2f}")
    for base in ("asis", "shown"):
        for s in SEATS:
            if s == base:
                continue
            d = [lost(b[s]) - lost(b[base]) for b in by]
            m, h = mean_ci(d)
            g = sum(1 for b in by if b[s]["won"] and not b[base]["won"])
            l_ = sum(1 for b in by if b[base]["won"] and not b[s]["won"])
            print(f"  {s} - {base}: {m:+.2f} +-{h:.2f} health a fight; fights won only by {s} {g}, only by {base} {l_}")
    a = [b["asis"] for b in by]
    lit = sum(1 for f in a if any(r["lightLaid"] for r in f["rows"]))
    held = sum(1 for f in a if any(r["lightHand"] and not r["lightStands"] for r in f["rows"]))
    print(f"asis: fights with a light laid {lit}/{len(a)} ({100 * lit / len(a):.1f}%); fights where a light was ever in hand with none standing {held}")
    rows = [r for f in a for r in f["rows"]]
    print(f"asis: Works {len(rows)}; foes at commit {sum(r['foes'] for r in rows)}, hidden {sum(r['hidden'] for r in rows)}; Works with any hidden {sum(1 for r in rows if r['hidden'] > 0)}")
    first = sum(f["rows"][0]["lost"] for f in a if f["rows"])
    allw = sum(r["lost"] for r in rows)
    print(f"asis: health lost on first Works {first} of {allw} ({100 * first / max(1, allw):.1f}%)")
    for s in ("light",):
        f2 = [b[s] for b in by]
        lit2 = sum(1 for f in f2 if any(r["lightLaid"] for r in f["rows"]))
        print(f"{s}: fights with a light laid {lit2}/{len(f2)}")
    # per Hall fight number
    fights = sorted({b["asis"]["fight"] for b in by})
    for n in fights:
        sub = [b for b in by if b["asis"]["fight"] == n]
        parts = []
        for s in SEATS:
            parts.append(f"{s} {sum(lost(b[s]) for b in sub) / len(sub):5.1f}/{100 * sum(1 for b in sub if b[s]['won']) / len(sub):4.0f}%")
        print(f"  fight {n} (n={len(sub)}): " + "  ".join(parts))


if __name__ == "__main__":
    main(sys.argv[1])
