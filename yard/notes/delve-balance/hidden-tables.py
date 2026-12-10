"""The dark's tables (notes/delve-balance/hidden.md), from hidden.ts's fights and hidden-owner.ts's runs.

    python3 notes/delve-balance/hidden-tables.py --sim <fights.json> [--sim <more.json>] --owner <owner.json>

Every difference between seats is paired: the same fight, deck and seed under each seat, and its 95% interval is
1.96 standard errors of the paired differences. A share's interval is the Wilson interval.
"""

import argparse
import collections
import json
import math

FIGHT_NAMES = {
    1: "Wolves at the Fold", 2: "The Stones Get Up", 3: "The Bread Store", 4: "The Woken Bear", 5: "Three Wolves",
    6: "The Ice Cave", 7: "The Great Tor", 8: "Salt-Eels", 9: "The Shell-Beast", 10: "Road-Crawlers",
    11: "Watch on the Shelf", 12: "Shell and Eel", 13: "The Sea Serpent", 14: "Maren", 15: "The Household",
    16: "A Cage-Tender", 17: "The Heat-Hungry", 18: "The Kept Rooms", 19: "Two Cage-Tenders", 20: "Aldous Stowe",
}


def num(case_id):
    return int(case_id.replace("delve_fight_", ""))


def mean(xs):
    return sum(xs) / len(xs) if xs else float("nan")


def paired(xs):
    """Mean and 95% half-width of paired differences."""
    n = len(xs)
    if n < 2:
        return mean(xs), float("nan")
    m = mean(xs)
    sd = math.sqrt(sum((x - m) ** 2 for x in xs) / (n - 1))
    return m, 1.96 * sd / math.sqrt(n)


def wilson(k, n):
    if n == 0:
        return float("nan"), float("nan")
    p = k / n
    z = 1.96
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return c - h, c + h


def pct(k, n):
    return f"{100 * k / n:.1f}%" if n else "-"


def ci(m, h):
    return f"{m:+.2f} (±{h:.2f})"


def lost(f):
    return f["hpStart"] - f["hpEnd"]


def load_sim(paths):
    fights = []
    meta = []
    for p in paths:
        d = json.load(open(p))
        meta.append({k: d[k] for k in ("seeds", "arms", "difficulty", "units", "workers", "seconds")})
        fights.extend(d["fights"])
    return fights, meta


def by_key(fights):
    out = {}
    for f in fights:
        out[(f["arm"], f["caseId"], f["deck"], f["seed"])] = f
    return out


def hidden_share(fights, group):
    """Foe turns hidden at commit, and health lost to them, on the asis seat, grouped."""
    rows = collections.OrderedDict()
    for f in fights:
        if f["arm"] != "asis":
            continue
        g = group(f)
        r = rows.setdefault(g, collections.Counter())
        r["fights"] += 1
        r["lightFight"] += any(c["lightLaid"] for c in f["commits"])
        for c in f["commits"]:
            r["commits"] += 1
            r["commitsHidden"] += c["hiddenOnBoard"] > 0
            r["lightInHandHidden"] += c["hiddenOnBoard"] > 0 and c["lightsInHand"] > 0
            r["laidWhenHidden"] += c["hiddenOnBoard"] > 0 and c["lightLaid"]
            for x in c["foes"]:
                r["ft"] += 1
                r["hid"] += x["hidden"]
                r["hidCycle"] += x["hidden"] and x["kind"] == "cycle"
                r["lost"] += x["lost"]
                r["lostHid"] += x["lost"] if x["hidden"] else 0
    return rows


def arm_table(fights, arms, group, base="shown"):
    k = by_key(fights)
    rows = collections.OrderedDict()
    for (arm, case, deck, seed), f in k.items():
        if arm != base:
            continue
        g = group(f)
        r = rows.setdefault(g, {"n": 0, "lost": collections.defaultdict(list), "won": collections.Counter(), "d": collections.defaultdict(list), "diff": collections.Counter()})
        r["n"] += 1
        for a in arms:
            o = k.get((a, case, deck, seed))
            if o is None:
                continue
            r["lost"][a].append(lost(o))
            r["won"][a] += o["won"]
            r["d"][a].append(lost(o) - lost(f))
            r["diff"][a] += lost(o) != lost(f) or o["won"] != f["won"]
    return rows


def probe_table(fights, group):
    rows = collections.OrderedDict()
    for f in fights:
        if f["arm"] != "asis":
            continue
        g = group(f)
        r = rows.setdefault(g, {"n": 0, "differs": 0, "worse": 0, "better": 0, "hp": []})
        for c in f["commits"]:
            p = c.get("probe")
            if p is None:
                continue
            r["n"] += 1
            r["differs"] += p["differs"]
            dhp = p["hpShown"] - p["hpAsis"]
            r["hp"].append(dhp)
            r["better"] += dhp > 0
            r["worse"] += dhp < 0
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sim", action="append", default=[])
    ap.add_argument("--owner")
    ap.add_argument("--acts", action="append", default=[])
    a = ap.parse_args()
    out = []
    if a.acts:
        fights, meta = load_sim(a.acts)
        out.append(f"### Acts in order (health carried, a quarter healed between fights, forge and run flags carried), Hard: {meta}\n")
        acts = collections.defaultdict(list)
        for f in fights:
            acts[(f["arm"], f["place"], f["deck"], f["seed"])].append(f)
        order = ["asis", "shown", "forget", "hedge", "lampdead", "brace", "lampfirst", "forgetlamp", "hallfree", "forgethallfree", "nostrike"]
        arms = sorted({k[0] for k in acts}, key=order.index)
        out.append("| place | seat | acts | cleared | minus shown, points (95%) | cleared only by this seat | only by shown | the fights that end its lost acts |")
        out.append("|---|---|---|---|---|---|---|---|")
        for place, length in (("fell", 7), ("hall", 6)):
            keys = [k for k in acts if k[0] == "shown" and k[1] == place]
            def cleared(fs):
                return len(fs) == length and all(f["won"] for f in fs)
            for arm in arms:
                d = []
                ends = collections.Counter()
                for k in keys:
                    mine = acts.get((arm,) + k[1:])
                    if mine is None:
                        continue
                    c, s0 = cleared(mine), cleared(acts[k])
                    d.append(int(c) - int(s0))
                    if not c:
                        last = sorted(mine, key=lambda f: f["act"])[-1]
                        ends[num(last["caseId"])] += 1
                n = len(d)
                if n == 0:
                    continue
                c = sum(cleared(acts[(arm,) + k[1:]]) for k in keys)
                m, h = paired(d)
                out.append(f"| {place} | {arm} | {n} | {pct(c, n)} | {100*m:+.1f} (±{100*h:.1f}) | {sum(1 for x in d if x > 0)} | {sum(1 for x in d if x < 0)} | {', '.join(f'{FIGHT_NAMES[x]} {y}' for x, y in ends.most_common(4))} |")
    if a.sim:
        fights, meta = load_sim(a.sim)
        order = ["asis", "shown", "forget", "hedge", "lampdead", "brace", "lampfirst", "forgetlamp", "hallfree", "forgethallfree", "nostrike"]
        arms = sorted({f["arm"] for f in fights}, key=order.index)
        seeds = sorted({f["seed"] for f in fights})
        out.append(f"Sim: {len(fights)} fights, seats {', '.join(arms)}, {len(seeds)} dev seeds ({seeds[0]}..{seeds[-1]}), {meta}")
        place = lambda f: f["place"]
        fight = lambda f: (f["place"], num(f["caseId"]))
        for title, group in (("by place", place), ("by fight", fight)):
            out.append(f"\n### Hidden at commit, asis seat, {title}\n")
            out.append("| group | fights | foe turns | hidden | of them cycling | health lost to foes | of it to hidden | commits with a hidden intent | ...a light in hand | ...a light laid | fights a light is laid in |")
            out.append("|---|---|---|---|---|---|---|---|---|---|---|")
            for g, r in hidden_share(fights, group).items():
                name = g if isinstance(g, str) else f"{g[0]} {g[1]} {FIGHT_NAMES[g[1]]}"
                lo, hi = wilson(r["hid"], r["ft"])
                out.append(
                    f"| {name} | {r['fights']} | {r['ft']} | {pct(r['hid'], r['ft'])} [{100*lo:.1f}, {100*hi:.1f}] | {pct(r['hidCycle'], r['hid'])} | {r['lost']} | {pct(r['lostHid'], r['lost'])} | {pct(r['commitsHidden'], r['commits'])} | {pct(r['lightInHandHidden'], r['commitsHidden'])} | {pct(r['laidWhenHidden'], r['commitsHidden'])} | {pct(r['lightFight'], r['fights'])} |"
                )
            out.append(f"\n### Health lost a fight by seat, {title} (paired against shown: seat minus shown, 95% interval)\n")
            head = "| group | n | " + " | ".join(f"{x} lost" for x in arms) + " | " + " | ".join(f"{x} - shown" for x in arms if x != "shown") + " | " + " | ".join(f"{x} won" for x in arms) + " |"
            out.append(head)
            out.append("|" + "---|" * (2 + len(arms) + (len(arms) - 1) + len(arms)))
            for g, r in arm_table(fights, arms, group).items():
                name = g if isinstance(g, str) else f"{g[0]} {g[1]} {FIGHT_NAMES[g[1]]}"
                cells = [f"{mean(r['lost'][x]):.2f}" if r["lost"][x] else "-" for x in arms]
                diffs = []
                for x in arms:
                    if x == "shown":
                        continue
                    m, h = paired(r["d"][x])
                    diffs.append(f"{ci(m, h)} ({r['diff'][x]} differ)" if r["d"][x] else "-")
                wons = [pct(r["won"][x], len(r["lost"][x])) for x in arms]
                out.append(f"| {name} | {r['n']} | " + " | ".join(cells) + " | " + " | ".join(diffs) + " | " + " | ".join(wons) + " |")
            out.append(f"\n### The shown player's row on the asis seat's state, at commits with a hidden intent, {title}\n")
            out.append("| group | commits probed | row differs | shown row keeps more health | keeps less | health kept by the shown row, mean (95%) |")
            out.append("|---|---|---|---|---|---|")
            for g, r in probe_table(fights, group).items():
                if r["n"] == 0:
                    continue
                name = g if isinstance(g, str) else f"{g[0]} {g[1]} {FIGHT_NAMES[g[1]]}"
                m, h = paired(r["hp"])
                out.append(f"| {name} | {r['n']} | {pct(r['differs'], r['n'])} | {pct(r['better'], r['n'])} | {pct(r['worse'], r['n'])} | {ci(m, h)} |")
        # Lights by deck.
        out.append("\n### Lights, asis seat, by place and deck\n")
        out.append("| place | deck | fights | fights a light is laid in | commits | commits with a hidden intent | ...a light in hand |")
        out.append("|---|---|---|---|---|---|---|")
        for g, r in hidden_share(fights, lambda f: (f["place"], f["deck"])).items():
            out.append(f"| {g[0]} | {g[1]} | {r['fights']} | {pct(r['lightFight'], r['fights'])} | {r['commits']} | {pct(r['commitsHidden'], r['commits'])} | {pct(r['lightInHandHidden'], r['commitsHidden'])} |")
        # Moves of hidden foes.
        out.append("\n### The moves hidden foes made, asis seat (foe turns hidden at commit)\n")
        mv = collections.defaultdict(collections.Counter)
        lostmv = collections.defaultdict(list)
        for f in fights:
            if f["arm"] != "asis":
                continue
            for c in f["commits"]:
                for x in c["foes"]:
                    if x["hidden"]:
                        mv[(f["place"], x["foe"], x["kind"])][x["action"] + ("(lost)" if x["hesitate"] else "")] += 1
                        lostmv[(f["place"], x["foe"], x["kind"])].append(x["lost"])
        out.append("| place | foe | pattern | hidden turns | moves | health lost a hidden turn: mean, sd, share 0 |")
        out.append("|---|---|---|---|---|---|")
        for k, c in sorted(mv.items()):
            ls = lostmv[k]
            m = mean(ls)
            sd = math.sqrt(sum((x - m) ** 2 for x in ls) / max(1, len(ls) - 1))
            out.append(f"| {k[0]} | {k[1]} | {k[2]} | {sum(c.values())} | {', '.join(f'{a} {pct(n, sum(c.values()))}' for a, n in c.most_common())} | {m:.1f}, {sd:.1f}, {pct(sum(1 for x in ls if x == 0), len(ls))} |")
    if a.owner:
        runs = json.load(open(a.owner))
        order = {"r-ff54ee30": 1, "r-533aafbe": 2, "r-dc17964d": 3, "r-23b58354": 4, "r-dec59f9b": 5}
        runs.sort(key=lambda r: order.get(r["runId"][:10], 9))
        out.append("\n### The owner's runs (Hard), by run and place\n")
        out.append("| run | result | place | Works | foe turns | hidden at commit | health lost to foes | of it to hidden foes | of the hidden, hits past Guard (Fell) | lost to snaps in the Work | Works with a hidden intent | ...a light in hand | ...a light laid | Works a light stood at |")
        out.append("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|")
        tot = collections.defaultdict(collections.Counter)
        for i, r in enumerate(runs, 1):
            per = collections.OrderedDict()
            for c in r["commits"]:
                t = per.setdefault(c["place"], collections.Counter())
                for k2 in (t, tot[c["place"]] if r["result"] != "unfinished" else collections.Counter()):
                    k2["W"] += 1
                    k2["Wh"] += c["hiddenOnBoard"] > 0
                    k2["Whl"] += c["hiddenOnBoard"] > 0 and c["lightsInHand"] > 0
                    k2["Whlaid"] += c["hiddenOnBoard"] > 0 and c["lightLaid"]
                    k2["lit"] += c["litAtCommit"]
                    k2["snap"] += c["lostOutsideFoeTurns"]
                    for x in c["foes"]:
                        k2["ft"] += 1
                        k2["hid"] += x["hidden"]
                        k2["lost"] += x["lost"]
                        k2["lostHid"] += x["lost"] if x["hidden"] else 0
                        k2["lostDark"] += x["lost"] if (x["hidden"] and x["darkAtAct"] and c["place"] == "fell") else 0
            for p, t in per.items():
                out.append(f"| {i} ({r['runId'][:10]}) | {r['result']} | {p} | {t['W']} | {t['ft']} | {pct(t['hid'], t['ft'])} | {t['lost']} | {pct(t['lostHid'], t['lost'])} | {t['lostDark']} | {t['snap']} | {t['Wh']} | {t['Whl']} | {t['Whlaid']} | {t['lit']} |")
        out.append("\nEnded runs together:\n")
        out.append("| place | Works | foe turns | hidden | health lost to foes | of it to hidden | Works with a hidden intent | ...a light in hand | ...a light laid |")
        out.append("|---|---|---|---|---|---|---|---|---|")
        for p in ("fell", "salt", "hall"):
            t = tot[p]
            out.append(f"| {p} | {t['W']} | {t['ft']} | {t['hid']} ({pct(t['hid'], t['ft'])}) | {t['lost']} | {t['lostHid']} ({pct(t['lostHid'], t['lost'])}) | {t['Wh']} | {t['Whl']} | {t['Whlaid']} |")
        out.append("\nLights offered on card rewards, and taken:\n")
        out.append("| run | rewards | a Lampstone offered | taken | Light the Room offered | taken | a Pail offered | taken | looks at a Lampstone's tip | at Unread, In the glare |")
        out.append("|---|---|---|---|---|---|---|---|---|---|")
        for i, r in enumerate(runs, 1):
            o = r["offers"]
            cnt = lambda c: sum(c in x["offered"] for x in o)
            took = lambda c: sum(x["taken"] == c for x in o)
            lk = r["looks"]
            out.append(f"| {i} | {len(o)} | {cnt('delve_lamp')} | {took('delve_lamp')} | {cnt('delve_lightroom')} | {took('delve_lightroom')} | {cnt('delve_pail')} | {took('delve_pail')} | {lk.get('tip:Lampstone', 0)} | {lk.get('tip:Unread', 0) + lk.get('tip:In the glare', 0)} |")
    print("\n".join(out))


main()
