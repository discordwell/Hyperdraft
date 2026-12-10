#!/usr/bin/env python3
"""Tables over the runs drive.ts wrote (one jsonl a policy).

    python3 notes/delve-balance/tables.py summary DIR NAME...        win rate (Wilson 95%), where runs end
    python3 notes/delve-balance/tables.py paired DIR BASE NAME...    each against BASE on the seeds both played
    python3 notes/delve-balance/tables.py fights DIR NAME            per fight: Works, health lost, deaths
    python3 notes/delve-balance/tables.py cards DIR NAME...          by card and tier in the deck at the last fight: runs, wins
    python3 notes/delve-balance/tables.py firsthand DIR NAME...      per fight: outcome by what the first hand held
"""
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path

NAMES = {
    1: "Wolves at the Fold", 2: "The Stones Get Up", 3: "The Bread Store", 4: "The Woken Bear", 5: "Three Wolves", 6: "The Ice Cave (elite)", 7: "The Great Tor (boss)",
    8: "Salt-Eels", 9: "The Shell-Beast", 10: "Road-Crawlers", 11: "Watch on the Shelf", 12: "Shell and Eel", 13: "The Sea Serpent (elite)", 14: "Maren (boss)",
    15: "The Household", 16: "A Cage-Tender", 17: "The Heat-Hungry", 18: "The Kept Rooms", 19: "Two Cage-Tenders (elite)", 20: "Aldous Stowe (boss)",
}
ACT_OF = {n: 1 if n <= 7 else 2 if n <= 14 else 3 for n in NAMES}


def fid(c: str) -> int:
    return int(c.split("_")[-1])


STALL = 60


def load(d: str, name: str):
    """A policy's runs. A run with a fight of STALL Works or more ends there as "stalled" (drive.ts calls it so since its
    stall cap; runs written before it are cut the same way here, so every table reads one rule). The driver is
    deterministic per seed, so the cut is the run the capped driver plays."""
    rows = [json.loads(l) for l in Path(d, f"{name}.jsonl").read_text().splitlines() if l.strip()]
    for r in rows:
        for i, f in enumerate(r["fights"]):
            if f["works"] >= STALL:
                r["fights"] = r["fights"][: i + 1]
                r["fights"][-1] = {**f, "won": False}
                r["result"] = "stalled"
                break
        if r["result"] == "capped":
            r["result"] = "stalled"
    return rows


def wilson(k: int, n: int, z: float = 1.96):
    if n == 0:
        return (0.0, 0.0)
    p = k / n
    den = 1 + z * z / n
    c = (p + z * z / (2 * n)) / den
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return (max(0.0, c - h), min(1.0, c + h))


def sign_p(a: int, b: int) -> float:
    """Two-sided exact binomial p of a split of a+b discordant pairs."""
    n = a + b
    if n == 0:
        return 1.0
    k = min(a, b)
    s = sum(math.comb(n, i) for i in range(0, k + 1)) / 2 ** n
    return min(1.0, 2 * s)


def acts_cleared(r) -> int:
    won = [fid(f["c"]) for f in r["fights"] if f["won"]]
    return sum(1 for boss in (7, 14, 20) if boss in won)


def summary(d, names):
    print("| policy | runs | won | win % (95%) | stalled | cleared Act 1 | cleared Act 2 | ends most at |")
    print("|---|---|---|---|---|---|---|---|")
    for name in names:
        rows = load(d, name)
        n = len(rows)
        k = sum(r["result"] == "won" for r in rows)
        lo, hi = wilson(k, n)
        a1 = sum(acts_cleared(r) >= 1 for r in rows)
        a2 = sum(acts_cleared(r) >= 2 for r in rows)
        ends = Counter(NAMES[fid(r["fights"][-1]["c"])] for r in rows if r["result"] != "won")
        top = ", ".join(f"{c} {m}" for c, m in ends.most_common(3))
        st = sum(r["result"] == "stalled" for r in rows)
        print(f"| {name} | {n} | {k} | {100*k/n:.1f} ({100*lo:.1f} to {100*hi:.1f}) | {st} | {100*a1/n:.0f}% | {100*a2/n:.0f}% | {top} |")


def depth(r) -> int:
    return sum(1 for f in r["fights"] if f["won"])


def paired(d, base, names):
    b = {r["seed"]: r for r in load(d, base)}
    print(f"Against {base}, on the seeds both played. Win %, Act 1 and Act 2 cleared %; wins gained and lost (discordant pairs, sign test p);")
    print("fights won a run (of 17 in a full run) and its paired difference with a 95% interval.")
    print("| policy | seeds | win % | Act 1 % | Act 2 % | gained | lost | p | fights won | diff (95%) |")
    print("|---|---|---|---|---|---|---|---|---|---|")
    for name in names:
        rows = [r for r in load(d, name) if r["seed"] in b]
        n = len(rows)
        w = sum(r["result"] == "won" for r in rows)
        gained = sum(r["result"] == "won" and b[r["seed"]]["result"] != "won" for r in rows)
        lost = sum(r["result"] != "won" and b[r["seed"]]["result"] == "won" for r in rows)
        a1 = sum(acts_cleared(r) >= 1 for r in rows)
        a2 = sum(acts_cleared(r) >= 2 for r in rows)
        dd = [depth(r) - depth(b[r["seed"]]) for r in rows]
        m = sum(dd) / n
        sd = math.sqrt(sum((x - m) ** 2 for x in dd) / max(1, n - 1))
        h = 1.96 * sd / math.sqrt(n)
        print(f"| {name} | {n} | {100*w/n:.1f} | {100*a1/n:.0f} | {100*a2/n:.0f} | {gained} | {lost} | {sign_p(gained, lost):.3f} | {sum(depth(r) for r in rows)/n:.2f} | {m:+.2f} ({m-h:+.2f} to {m+h:+.2f}) |")


def fights(d, name):
    rows = load(d, name)
    by = defaultdict(list)
    for r in rows:
        for f in r["fights"]:
            by[fid(f["c"])].append(f)
    print(f"{name}: {len(rows)} runs. Per fight: played, deaths, Works (mean, share won in 1 to 3), health lost (mean, p90), arrivals (mean), ore dug (mean).")
    print("| # | fight | played | deaths | Works | won in 1-3 Works | HP lost | p90 | arrivals | dug |")
    print("|---|---|---|---|---|---|---|---|---|---|")
    for n in sorted(by):
        fs = by[n]
        won = [f for f in fs if f["won"]]
        lost = sorted(f["hp0"] - f["hp1"] for f in fs)
        p90 = lost[min(len(lost) - 1, int(0.9 * len(lost)))]
        w13 = sum(1 for f in won if f["works"] <= 3)
        print(f"| {n} | {NAMES[n]} | {len(fs)} | {len(fs)-len(won)} | {sum(f['works'] for f in won)/max(1,len(won)):.1f} | {100*w13/max(1,len(won)):.0f}% | {sum(lost)/len(lost):.1f} | {p90} | {sum(f['arr'] for f in fs)/len(fs):.2f} | {sum(f['dug'] for f in fs)/len(fs):.1f} |")


def cards(d, names):
    """By card and by card@tier in the deck as the run's last fight began: how many runs held it, and their win rate."""
    rows = [r for name in names for r in load(d, name)]
    held = defaultdict(lambda: [0, 0])
    tiers = defaultdict(lambda: [0, 0])
    for r in rows:
        deck = r["fights"][-1]["deck"]
        won = r["result"] == "won"
        for k in set(x.split("@")[0] for x in deck):
            held[k][0] += 1
            held[k][1] += won
        best = {}
        for x in deck:
            k, t = x.split("@")
            best[k] = max(best.get(k, 0), int(t))
        for k, t in best.items():
            tiers[(k, t)][0] += 1
            tiers[(k, t)][1] += won
    n = len(rows)
    k = sum(r["result"] == "won" for r in rows)
    print(f"{n} runs, {k} won ({100*k/n:.1f}%). A card counts once a run, in the deck at the last fight's start.")
    print("| card | runs holding it | win % holding | win % not holding |")
    print("|---|---|---|---|")
    for c, (h, w) in sorted(held.items(), key=lambda x: -x[1][1] / max(1, x[1][0])):
        nh, nw = n - h, k - w
        print(f"| {c} | {h} | {100*w/max(1,h):.1f} | {100*nw/max(1,nh):.1f} |")


def firsthand(d, names, cards_of_interest=("swing", "drive", "pail", "cairn", "grain", "wall", "lamp", "rubble")):
    rows = [r for name in names for r in load(d, name)]
    by = defaultdict(list)
    for r in rows:
        for f in r["fights"]:
            by[fid(f["c"])].append(f)
    for n in sorted(by):
        fs = by[n]
        if len(fs) < 40:
            continue
        print(f"\n{NAMES[n]} ({len(fs)} played). Health lost and Works by whether the first hand held the card:")
        print("| card in first hand | fights | HP lost | Works | deaths | not in hand: fights | HP lost | Works | deaths |")
        print("|---|---|---|---|---|---|---|---|---|")
        for c in cards_of_interest:
            a = [f for f in fs if c in f["hand"]]
            b = [f for f in fs if c not in f["hand"]]
            if not a or not b:
                continue
            m = lambda xs, k: sum(k(f) for f in xs) / len(xs)
            print(f"| {c} | {len(a)} | {m(a, lambda f: f['hp0']-f['hp1']):.1f} | {m(a, lambda f: f['works']):.1f} | {sum(not f['won'] for f in a)} | {len(b)} | {m(b, lambda f: f['hp0']-f['hp1']):.1f} | {m(b, lambda f: f['works']):.1f} | {sum(not f['won'] for f in b)} |")


if __name__ == "__main__":
    cmd, d, *rest = sys.argv[1:]
    {"summary": lambda: summary(d, rest), "paired": lambda: paired(d, rest[0], rest[1:]), "fights": lambda: fights(d, rest[0]), "cards": lambda: cards(d, rest), "firsthand": lambda: firsthand(d, rest)}[cmd]()
