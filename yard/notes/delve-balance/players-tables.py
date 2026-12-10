"""The balance read's tables from players-run.ts's JSON (notes/delve-balance/players.md).

    python3 notes/delve-balance/players-tables.py DATA_DIR > tables.md

Reads every <player>-<difficulty>.json and owner-<player>.json in DATA_DIR. Intervals are Wilson 95% on a share and
mean +- 1.96 standard errors on a mean; paired differences (one seed, two players or two difficulties) are McNemar's
discordant counts.
"""

import json
import math
import os
import sys
from collections import Counter, defaultdict

PLAYERS = ["random", "greedy", "careless", "newcomer", "mid", "expert", "c3", "p4"]
DIFFS = ["hard", "regular"]
FIGHT_NAMES = {
    1: "Wolves at the Fold", 2: "The Stones Get Up", 3: "The Bread Store", 4: "The Woken Bear", 5: "Three Wolves",
    6: "The Ice Cave (elite)", 7: "The Great Tor (boss)", 8: "Salt-Eels", 9: "The Shell-Beast", 10: "Road-Crawlers",
    11: "Watch on the Shelf", 12: "Shell and Eel", 13: "The Sea Serpent (elite)", 14: "Maren on the Salt Stair (boss)",
    15: "The Household", 16: "A Cage-Tender", 17: "The Heat-Hungry", 18: "The Kept Rooms", 19: "Two Cage-Tenders (elite)",
    20: "Aldous Stowe (boss)",
}


def wilson(k, n, z=1.96):
    if n == 0:
        return (0.0, 0.0, 0.0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (p, max(0.0, c - h), min(1.0, c + h))


def pct(k, n):
    p, lo, hi = wilson(k, n)
    return f"{100 * p:.0f}% [{100 * lo:.0f}, {100 * hi:.0f}]"


def mean_ci(xs):
    if not xs:
        return "-"
    m = sum(xs) / len(xs)
    if len(xs) < 2:
        return f"{m:.1f}"
    sd = math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))
    return f"{m:.1f} +-{1.96 * sd / math.sqrt(len(xs)):.1f}"


def mean(xs):
    return sum(xs) / len(xs) if xs else float("nan")


def fnum(case):
    return int(case.rsplit("_", 1)[1])


def cleared(r, k):
    """The run cleared act k (1..3)."""
    return r["result"] == "won" if k == 3 else (r["result"] == "won" or r["act"] > k)


def load(d):
    out = {}
    for f in sorted(os.listdir(d)):
        if f.endswith(".json"):
            j = json.load(open(os.path.join(d, f)))
            out[f[:-5]] = j
    return out


def survival(runs):
    n = len(runs)
    c = [sum(cleared(r, k) for r in runs) for k in (1, 2, 3)]
    cond = [wilson(c[0], n)[0], wilson(c[1], c[0])[0] if c[0] else float("nan"), wilson(c[2], c[1])[0] if c[1] else float("nan")]
    return n, c, cond


def ends(runs):
    cnt = Counter()
    for r in runs:
        if r["result"] != "won" and r["fights"]:
            cnt[fnum(r["fights"][-1]["case"])] += 1
    return cnt


def per_act(runs, fn):
    """fn(run, act) -> list of values; pooled over runs that reached the act."""
    out = {}
    for a in (1, 2, 3):
        xs = []
        for r in runs:
            if any(f["act"] == a for f in r["fights"]):
                xs.extend(fn(r, a))
        out[a] = xs
    return out


def main(d):
    data = load(d)
    P = [(p, df) for df in DIFFS for p in PLAYERS if f"{p}-{df}" in data]
    times = open(os.path.join(d, "times.txt")).read() if os.path.exists(os.path.join(d, "times.txt")) else ""
    p_ = print
    any_ = next(iter(data.values()))
    p_(f"Seeds: dev pool [{any_.get('from', 0)}..{any_.get('from', 0) + any_['n']}), the same seeds for every player and both difficulties.\n")

    # ---- survival ------------------------------------------------------------------------------------------------
    p_("### Survival by act (share of runs, Wilson 95%)\n")
    p_("| player | diff | n | clear Act 1 | clear Act 2 | win | Act 1 / Act 2 / Act 3 survival, conditional | capped (a stall: 20,000 actions) |")
    p_("|---|---|---|---|---|---|---|---|")
    for p, df in P:
        runs = data[f"{p}-{df}"]["runs"]
        n, c, cond = survival(runs)
        cs = " / ".join("-" if math.isnan(x) else f"{100 * x:.0f}%" for x in cond)
        cap = sum(r["result"] == "capped" for r in runs)
        p_(f"| {p} | {df} | {n} | {pct(c[0], n)} | {pct(c[1], n)} | {pct(c[2], n)} | {cs} | {cap} |")
    p_("\nThe first game's target shape (BRIEF section 6, Spire at one win in four): 80% / 57% / 55% conditional.\n")

    # ---- where runs end ------------------------------------------------------------------------------------------
    p_("### Where runs end (share of all runs lost in each fight; fights with under 2% for every player left out)\n")
    allends = {k: ends(data[k]["runs"]) for k in (f"{p}-{df}" for p, df in P)}
    keep = sorted({f for k, c in allends.items() for f, v in c.items() if v / data[k]["n"] >= 0.02})
    p_("| player | diff | " + " | ".join(f"{f} {FIGHT_NAMES[f]}" for f in keep) + " | won |")
    p_("|---|---|" + "---|" * (len(keep) + 1))
    for p, df in P:
        k = f"{p}-{df}"
        n = data[k]["n"]
        won = sum(r["result"] == "won" for r in data[k]["runs"])
        p_(f"| {p} | {df} | " + " | ".join(f"{100 * allends[k][f] / n:.0f}%" if allends[k][f] else "." for f in keep) + f" | {100 * won / n:.0f}% |")

    # ---- per-fight loss rate (deaths / fights played) for the expert -----------------------------------------------
    p_("\n### Each fight's death rate, deaths over times played (Hard, Regular)\n")
    pl = [p for p in ("greedy", "expert", "newcomer", "c3", "p4") if f"{p}-hard" in data]
    p_("| fight | " + " | ".join(f"{p} H | {p} R" for p in pl) + " |")
    p_("|---|" + "---|---|" * len(pl))
    for f in range(1, 21):
        cells = []
        for p in pl:
            for df in DIFFS:
                runs = data.get(f"{p}-{df}", {"runs": []})["runs"]
                played = [x for r in runs for x in r["fights"] if fnum(x["case"]) == f]
                dead = sum(not x["won"] for x in played)
                cells.append(f"{100 * dead / len(played):.0f}% of {len(played)}" if played else ".")
        p_(f"| {f} {FIGHT_NAMES[f]} | " + " | ".join(cells) + " |")

    # ---- health at each boss -------------------------------------------------------------------------------------
    p_("\n### Health as each boss starts (runs that reached it; Wren's maximum is 70 all run)\n")
    p_("| player | diff | reached A1 boss | HP | reached A2 boss | HP | reached A3 boss | HP | HP lost to the A1 boss | A2 boss | A3 boss |")
    p_("|---|---|---|---|---|---|---|---|---|---|---|")
    for p, df in P:
        runs = data[f"{p}-{df}"]["runs"]
        n = len(runs)
        cells = []
        for a in range(3):
            hs = [r["hpAtBoss"][a] for r in runs if r["hpAtBoss"][a] is not None]
            cells += [pct(len(hs), n), mean_ci(hs)]
        lost = []
        for bn in (7, 14, 20):
            ls = [x["lost"] for r in runs for x in r["fights"] if fnum(x["case"]) == bn]
            lost.append(mean_ci(ls))
        p_(f"| {p} | {df} | " + " | ".join(cells) + " | " + " | ".join(lost) + " |")

    # ---- works per fight -----------------------------------------------------------------------------------------
    p_("\n### Works per fight (mean over fights played, by act; the boss apart; a capped run's fights left out)\n")
    p_("| player | diff | Act 1 | A1 boss | Act 2 | A2 boss | Act 3 | A3 boss |")
    p_("|---|---|---|---|---|---|---|---|")
    for p, df in P:
        runs = data[f"{p}-{df}"]["runs"]
        cells = []
        for a in (1, 2, 3):
            fs = [x for r in runs if r["result"] != "capped" for x in r["fights"] if x["act"] == a]
            cells.append(f"{mean([x['works'] for x in fs if x['tier'] != 'boss']):.1f}" if fs else "-")
            bs = [x["works"] for x in fs if x["tier"] == "boss"]
            cells.append(f"{mean(bs):.1f}" if bs else "-")
        p_(f"| {p} | {df} | " + " | ".join(cells) + " |")

    # ---- ore -----------------------------------------------------------------------------------------------------
    p_("\n### Ore by act (mean per run that reached the act): dug in fights, paid into the pack, spent at the forge, left at the boss\n")
    p_("| player | diff | A1 dug | A1 paid | A1 spent | A1 left | A2 dug | A2 paid | A2 spent | A2 left | A3 dug | A3 paid | A3 spent | A3 left |")
    p_("|---|---|" + "---|" * 12)
    for p, df in P:
        runs = data[f"{p}-{df}"]["runs"]
        cells = []
        for a in (1, 2, 3):
            rs = [r for r in runs if any(x["act"] == a for x in r["fights"])]
            if not rs:
                cells += ["-"] * 4
                continue
            dug = mean([sum(x["dug"] + x["quiet"] for x in r["fights"] if x["act"] == a) for r in rs])
            paid = mean([r["orePaid"][a - 1] for r in rs])
            spent = mean([r["oreSpent"][a - 1] for r in rs])
            left = [r["oreAtBoss"][a - 1] for r in rs if r["oreAtBoss"][a - 1] is not None]
            cells += [f"{dug:.1f}", f"{paid:.1f}", f"{spent:.1f}", f"{mean(left):.1f}" if left else "-"]
        p_(f"| {p} | {df} | " + " | ".join(cells) + " |")

    # ---- raises --------------------------------------------------------------------------------------------------
    p_("\n### The forge: tiers raised by act (mean per run that reached the act; to which tier), and the cards it raised most\n")
    p_("| player | diff | A1 raises (to 2/3/4) | A2 raises (to 2/3/4) | A3 raises (to 2/3/4) | most raised (share of all raises) |")
    p_("|---|---|---|---|---|---|")
    for p, df in P:
        runs = data[f"{p}-{df}"]["runs"]
        cells = []
        allr = Counter()
        for a in (1, 2, 3):
            rs = [r for r in runs if any(x["act"] == a for x in r["fights"])]
            if not rs:
                cells.append("-")
                continue
            rz = [z for r in rs for z in r["raises"] if z["act"] == a]
            to = Counter(z["to"] for z in rz)
            for z in rz:
                allr[z["card"].replace("delve_", "")] += 1
            cells.append(f"{len(rz) / len(rs):.1f} ({to[2] / len(rs):.1f}/{to[3] / len(rs):.1f}/{to[4] / len(rs):.1f})")
        tot = sum(allr.values())
        top = ", ".join(f"{c} {100 * v / tot:.0f}%" for c, v in allr.most_common(4)) if tot else "-"
        p_(f"| {p} | {df} | " + " | ".join(cells) + f" | {top} |")

    # ---- deck ----------------------------------------------------------------------------------------------------
    p_("\n### The deck at each boss (mean: cards, Rubble included on Hard; cards above slate), and reward cards taken\n")
    p_("| player | diff | A1 boss size | raised | A2 boss size | raised | A3 boss size | raised | cards taken / rewards offered |")
    p_("|---|---|---|---|---|---|---|---|---|")
    for p, df in P:
        runs = data[f"{p}-{df}"]["runs"]
        cells = []
        for a in range(3):
            ds = [r["deckAtBoss"][a] for r in runs if r["deckAtBoss"][a] is not None]
            cells += [f"{mean([x['size'] for x in ds]):.1f}" if ds else "-", f"{mean([x['raised'] for x in ds]):.1f}" if ds else "-"]
        tk = sum(len(r["taken"]) for r in runs)
        of = sum(r["offered"] for r in runs)
        top = Counter(t["card"].replace("delve_", "") for r in runs for t in r["taken"])
        tops = ", ".join(f"{c} {v}" for c, v in top.most_common(5))
        p_(f"| {p} | {df} | " + " | ".join(cells) + f" | {tk} / {of}{' (' + tops + ')' if tops else ''} |")

    # ---- noise ---------------------------------------------------------------------------------------------------
    p_("\n### Noise by act (mean per fight played; a capped run's fights left out): marks passed, tells, arrivals that came in; share of fights with an arrival\n")
    p_("| player | diff | A1 marks | told | arrived | fights w/ arrival | A2 marks | told | arrived | w/ arrival | A3 marks | told | arrived | w/ arrival |")
    p_("|---|---|" + "---|" * 12)
    for p, df in P:
        runs = data[f"{p}-{df}"]["runs"]
        cells = []
        for a in (1, 2, 3):
            fs = [x for r in runs if r["result"] != "capped" for x in r["fights"] if x["act"] == a]
            if not fs:
                cells += ["-"] * 4
                continue
            cells += [f"{mean([x['marks'] for x in fs]):.2f}", f"{mean([x['told'] for x in fs]):.2f}", f"{mean([x['arrived'] for x in fs]):.2f}", f"{100 * mean([x['arrived'] > 0 for x in fs]):.0f}%"]
        p_(f"| {p} | {df} | " + " | ".join(cells) + " |")

    # ---- stalls --------------------------------------------------------------------------------------------------
    p_("\n### Stalls: runs capped at 20,000 actions, by the fight that never ended (Works in it, arrivals, rings, Wren's health as it began)\n")
    p_("| player | diff | seed | fight | Works | arrivals | rings | ore dug | health at its start |")
    p_("|---|---|---|---|---|---|---|---|---|")
    for p, df in P:
        for r in data[f"{p}-{df}"]["runs"]:
            if r["result"] == "capped":
                x = r["fights"][-1]
                p_(f"| {p} | {df} | {r['seed']} | {fnum(x['case'])} {FIGHT_NAMES[fnum(x['case'])]} | {x['works']} | {x['arrived']} | {x['rang']} | {x['dug'] + x['quiet']} | {x['hpStart']} |")

    # ---- spread --------------------------------------------------------------------------------------------------
    p_("\n### The spread: weakest and strongest player by act (share clearing each act), and Hard against Regular\n")
    p_("| diff | measure | weakest (not random) | strongest | random |")
    p_("|---|---|---|---|---|")
    for df in DIFFS:
        for k, name in ((1, "clear Act 1"), (2, "clear Act 2"), (3, "win")):
            vals = []
            for p in PLAYERS:
                if f"{p}-{df}" not in data:
                    continue
                runs = data[f"{p}-{df}"]["runs"]
                vals.append((sum(cleared(r, k) for r in runs) / len(runs), p))
            nr = [v for v in vals if v[1] != "random"]
            if not nr:
                continue
            lo = min(nr)
            hi = max(nr)
            rnd = [v for v in vals if v[1] == "random"]
            p_(f"| {df} | {name} | {lo[1]} {100 * lo[0]:.0f}% | {hi[1]} {100 * hi[0]:.0f}% | {100 * rnd[0][0]:.0f}% |" if rnd else f"| {df} | {name} | {lo[1]} {100 * lo[0]:.0f}% | {hi[1]} {100 * hi[0]:.0f}% | - |")

    # ---- paired ----------------------------------------------------------------------------------------------------
    p_("\n### Paired on the same seeds (McNemar: runs only the first clears / only the second clears)\n")
    p_("| pair | clear Act 1 | clear Act 2 | win |")
    p_("|---|---|---|---|")
    pairs = [(f"{p}-hard", f"{p}-regular") for p in PLAYERS] + [
        (f"{a}-{df}", f"{b}-{df}") for df in DIFFS for a, b in (("expert", "p4"), ("expert", "c3"), ("expert", "greedy"), ("expert", "mid"), ("expert", "newcomer"), ("newcomer", "careless"))
    ]
    for a, b in pairs:
        if a not in data or b not in data:
            continue
        ra = {r["seed"]: r for r in data[a]["runs"]}
        rb = {r["seed"]: r for r in data[b]["runs"]}
        common = sorted(set(ra) & set(rb))
        cells = []
        for k in (1, 2, 3):
            only_a = sum(cleared(ra[s], k) and not cleared(rb[s], k) for s in common)
            only_b = sum(cleared(rb[s], k) and not cleared(ra[s], k) for s in common)
            cells.append(f"{only_a} / {only_b}")
        p_(f"| {a} vs {b} | " + " | ".join(cells) + " |")

    # ---- owner seeds -----------------------------------------------------------------------------------------------
    owners = {k[6:]: v for k, v in data.items() if k.startswith("owner-")}
    if owners:
        own = {361977190: "1st: lost, A1 boss", 545695726: "2nd: lost in Act 2", 2443828041: "3rd: lost in Act 3", 2131458393: "4th: won", 3594782583: "5th: won"}
        p_("\n### The owner's five seeds on Hard: where each player's run ends (fallible players: 20 salts a seed, the share clearing each act)\n")
        p_("| player | " + " | ".join(f"{s} ({own[s]})" for s in own) + " |")
        p_("|---|" + "---|" * len(own))
        for p in PLAYERS:
            if p not in owners:
                continue
            runs = owners[p]["runs"]
            cells = []
            for s in own:
                rs = [r for r in runs if r["seed"] == s]
                if len(rs) == 1:
                    r = rs[0]
                    cells.append("won" if r["result"] == "won" else f"lost at {fnum(r['fights'][-1]['case'])}")
                else:
                    c = [sum(cleared(r, k) for r in rs) for k in (1, 2, 3)]
                    cells.append(f"A1 {c[0]}/{len(rs)}, A2 {c[1]}/{len(rs)}, won {c[2]}/{len(rs)}")
            p_(f"| {p} | " + " | ".join(cells) + " |")

    if times:
        p_("\n### Wall time per batch (2 threads)\n")
        p_("```\n" + times.strip() + "\n```")


if __name__ == "__main__":
    main(sys.argv[1])
