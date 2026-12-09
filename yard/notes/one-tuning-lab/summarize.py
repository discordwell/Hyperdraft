# Lab script (one-tuning, 2026-12-08): reads lab-runs.ts outputs and prints the numbers the design names.
#   python3 notes/one-tuning-lab/summarize.py FILE.json [FILE.json ...]      one block a file
#   python3 notes/one-tuning-lab/summarize.py --pair A.json B.json           B against A on the same seeds
import json, math, sys, os, statistics, collections

HERE = os.path.dirname(os.path.abspath(__file__))
META = json.load(open(os.path.join(HERE, "card-meta.json")))
POWERS = ["bad_temper", "the_long_con", "dead_to_rights", "on_the_payroll", "airtight_case"]
GRIT_CARDS = ["dead_to_rights", "bad_temper", "method", "mean_drunk", "knuckle_up", "dutch_courage", "spit_on_your_hands", "haymaker"]


def wilson(k, n, z=1.96):
    if n == 0:
        return (0, 0, 0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (100 * p, 100 * (c - h), 100 * (c + h))


def q(xs, p):
    if not xs:
        return float("nan")
    s = sorted(xs)
    i = min(len(s) - 1, max(0, int(round(p * (len(s) - 1)))))
    return s[i]


def mean(xs):
    return sum(xs) / len(xs) if xs else float("nan")


def build_of(deck):
    c = collections.Counter()
    for card in deck:
        m = META.get(card.rstrip("+"))
        if m is None or m["archetype"] in ("starter", "junk"):
            continue
        c[m["archetype"]] += 1
    return c.most_common(1)[0][0] if c else "starter"


def load(path):
    if path.endswith(".jsonl"):
        lines = [json.loads(x) for x in open(path) if x.strip()]
        head = lines[0]
        head["rows"] = lines[1:]
        return head
    return json.load(open(path))


def block(path):
    d = load(path)
    rows = d["rows"]
    n = len(rows)
    won = sum(1 for r in rows if r["result"] == "won")
    w, lo, hi = wilson(won, n)
    elite_all = {"hard": 3, "regular": 2}[d["difficulty"]]
    print(f"## {os.path.basename(path)}: {d['dial']} / {d['form']} / {d['skill']} / {d['difficulty']}, dev[{d['from']}..{d['from'] + n})")
    print(f"won {won}/{n} = {w:.1f}% [{lo:.1f}, {hi:.1f}]; lost by act: {dict(collections.Counter(r['act'] for r in rows if r['result'] != 'won'))}; capped {sum(1 for r in rows if r['result'] == 'capped')}")
    # HP at each act's end (the boss fight's HP left, runs that won it), and elites.
    for act in (1, 2, 3):
        lefts = [a["bossLeft"] for r in rows for a in r["acts"] if a["act"] == act and a["bossLeft"] is not None]
        done = [a for r in rows for a in r["acts"] if a["act"] == act and (a["bossLeft"] is not None)]
        el = [a["elites"] for a in done]
        allel = sum(1 for e in el if e >= elite_all)
        print(f"  act {act}: boss won by {len(lefts)}, HP left mean {mean(lefts):.1f} median {q(lefts, .5)}; elites a run {mean(el):.2f}, every elite {allel}/{len(el)} = {100 * allel / max(1, len(el)):.0f}%")
    # Fights by tier and act.
    print("  fights: act tier | n | turns | HP lost | lost | over in <=2 turns | best turn med/P90/max | Grit max med/P90 | Grit by t3 med | by t6 med | dealt/turn")
    for act in (1, 2, 3):
        for tier in ("normal", "elite", "boss"):
            fs = [f for r in rows for f in r["fights"] if f["act"] == act and f["tier"] == tier]
            if not fs:
                continue
            ws = [f for f in fs if f["won"]]
            tops = [f["top"] for f in fs]
            grit = [f["grit"] for f in fs]
            short = sum(1 for f in ws if f["turns"] <= 2)
            print(f"   {act} {tier:6} | {len(fs):4} | {mean([f['turns'] for f in fs]):5.2f} | {mean([f['lost'] for f in fs]):5.1f} | {len(fs) - len(ws):3} | {100 * short / max(1, len(ws)):4.0f}% | {q(tops, .5):4}/{q(tops, .9):4}/{max(tops):4} | {q(grit, .5):3}/{q(grit, .9):3} | {q([f['gritT3'] for f in fs], .5):3} | {q([f['gritT6'] for f in fs], .5):3} | {mean([f['dealt'] / max(1, f['turns']) for f in fs]):5.1f}")
    # Builds and powers as the run ended (or died).
    finals = [r["acts"][-1]["deck"] for r in rows]
    builds = collections.Counter(build_of(dk) for dk in finals)
    wins_by = collections.Counter(build_of(r["acts"][-1]["deck"]) for r in rows if r["result"] == "won")
    print("  builds at the end:", ", ".join(f"{b} {k} (won {wins_by[b]})" for b, k in builds.most_common()))
    held = {p: sum(1 for dk in finals if any(c.rstrip("+") == p for c in dk)) for p in POWERS}
    print("  powers held at the end:", ", ".join(f"{p} {k}" for p, k in held.items()), f"; any power {sum(1 for dk in finals if any(c.rstrip('+') in POWERS for c in dk))}/{n}")
    gc = {p: sum(1 for dk in finals if any(c.rstrip("+") == p for c in dk)) for p in GRIT_CARDS}
    print("  Grit cards held at the end:", ", ".join(f"{p} {k}" for p, k in gc.items()))
    dutch = sum(1 for r in rows if any(f["dutch"] > 0 for f in r["fights"]))
    print(f"  Dutch Courage played in {dutch} runs; deck size at the end {mean([len(dk) for dk in finals]):.1f}")
    ec = collections.Counter(s for r in rows for (_, c, s) in r["eliteCards"] if c is not None)
    sk = collections.Counter(s for r in rows for (_, c, s) in r["eliteCards"] if c is None)
    print(f"  elite rewards taken by screen {dict(ec)}, skipped {dict(sk)}")
    print(f"  seconds a run {mean([r['seconds'] for r in rows]):.1f}")
    print()


def pair(a_path, b_path):
    a = {r["seed"]: r for r in load(a_path)["rows"]}
    b = {r["seed"]: r for r in load(b_path)["rows"]}
    seeds = sorted(set(a) & set(b))
    d = [(1 if b[s]["result"] == "won" else 0) - (1 if a[s]["result"] == "won" else 0) for s in seeds]
    m = mean(d)
    sd = statistics.pstdev(d) if len(d) > 1 else 0
    se = sd / math.sqrt(max(1, len(d) - 1))
    print(f"{os.path.basename(b_path)} - {os.path.basename(a_path)} on {len(seeds)} seeds: won {100 * m:+.1f} [{100 * (m - 1.96 * se):+.1f}, {100 * (m + 1.96 * se):+.1f}] points")
    for act in (1, 2, 3):
        da = []
        for s in seeds:
            la = [x["bossLeft"] for x in a[s]["acts"] if x["act"] == act]
            lb = [x["bossLeft"] for x in b[s]["acts"] if x["act"] == act]
            if la and lb and la[0] is not None and lb[0] is not None:
                da.append(lb[0] - la[0])
        if da:
            se = statistics.pstdev(da) / math.sqrt(max(1, len(da) - 1))
            print(f"  act {act} boss HP left: {mean(da):+.1f} [{mean(da) - 1.96 * se:+.1f}, {mean(da) + 1.96 * se:+.1f}] on {len(da)}")


if __name__ == "__main__":
    if sys.argv[1] == "--pair":
        pair(sys.argv[2], sys.argv[3])
    else:
        for p in sys.argv[1:]:
            block(p)
