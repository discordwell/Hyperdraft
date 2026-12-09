# Lab script (one-tuning, 2026-12-08): the elites' card rewards in each form, replayed on the same offers.
# Every elite's two card screens (its own reward at elite odds, then its take: a power first, then rares) were recorded
# with the run policy's score of each option (lab-runs.ts eliteOffers). For each form, the cards the same player takes:
#   two      the best of its own three and the best of the take's three (each only when it scores above a skip)
#   one      the best of its own three
#   rarer    the best of the take's three
#   wider    the best of five: its own three, the take's power and one of its rares (the lower-scored, to be fair)
#   upgrade  the best of its own three, and one upgrade (valued at the sweep's median upgrade)
# Each card taken is valued by the card sweep (lab-cards.ts, the act's rows: HP left in that act's elite and boss
# fights when the card is added to the expert's decks), so a form's value is HP a fight, summed over an elite's picks.
#   python3 notes/one-tuning-lab/elite_forms.py RUNS.jsonl CARDS_DIR_ACT1 CARDS_DIR_ACT2 CARDS_DIR_ACT3
import json, sys, statistics, collections

POWERS = {"bad_temper", "the_long_con", "dead_to_rights", "on_the_payroll", "airtight_case"}


def load(path):
    if path.endswith(".jsonl"):
        lines = [json.loads(x) for x in open(path) if x.strip()]
        head = lines[0]
        head["rows"] = lines[1:]
        return head
    return json.load(open(path))


runs = load(sys.argv[1])["rows"]
vals = {}
ups = {}
for act, d in zip((1, 2, 3), sys.argv[2:5]):
    rows = json.load(open(f"{d}/rows.json"))["rows"]
    vals[act] = {r["what"]: r["value"]["mean"] for r in rows}
    base = {r["what"]: r["value"]["mean"] for r in rows if not r["what"].endswith("+")}
    upd = [r["value"]["mean"] - base.get(r["what"][:-1], 0) for r in rows if r["what"].endswith("+")]
    ups[act] = statistics.median(upd) if upd else 0.0


def val(act, card):
    return vals[act].get(card, 0.0)


def best(opts, skip):
    o = [x for x in opts if x[1] > skip]
    return max(o, key=lambda x: x[1])[0] if o else None


forms = ["two", "one", "rarer", "wider", "wider5", "upgrade"]
tot = {f: collections.defaultdict(list) for f in forms}
powers = {f: 0 for f in forms}
n_elites = 0
for r in runs:
    offers = r.get("eliteOffers", [])
    i = 0
    while i < len(offers):
        own = offers[i]
        take = offers[i + 1] if i + 1 < len(offers) and offers[i + 1]["take"] and not own["take"] else None
        if own["take"]:
            i += 1
            continue
        i += 2 if take else 1
        act = own["act"]
        n_elites += 1
        o = own["options"]
        t = take["options"] if take else []
        picks = {}
        picks["one"] = [best(o, own["skip"])]
        picks["rarer"] = [best(t, take["skip"])] if take else [None]
        picks["two"] = picks["one"] + picks["rarer"]
        tp = [x for x in t if x[0] in POWERS][:1]
        tr = sorted([x for x in t if x[0] not in POWERS], key=lambda x: x[1])[:1]
        picks["wider"] = [best(o + tp + tr, max(own["skip"], take["skip"] if take else 0))]
        # The other of the take's rares: a wider screen shows one of the two, so the expected value is the mean of both.
        tr2 = sorted([x for x in t if x[0] not in POWERS], key=lambda x: x[1])[-1:]
        picks["wider5"] = [best(o + tp + tr2, max(own["skip"], take["skip"] if take else 0))]
        picks["upgrade"] = picks["one"]
        for f in forms:
            v = sum(val(act, c) for c in picks[f] if c is not None) + (ups[act] if f == "upgrade" else 0)
            tot[f][act].append(v)
            powers[f] += sum(1 for c in picks[f] if c in POWERS)

print(f"{n_elites} elites in {len(runs)} runs; an upgrade valued at the sweep's median upgrade: " + ", ".join(f"act {a} {ups[a]:+.1f}" for a in ups))
print("form | act 1 | act 2 | act 3 | all (HP a fight, the elite's picks summed) | powers taken a run")
print("(wider: the take's lower-scored rare shown; wider5: its higher-scored; a real five-card screen shows one at random, so its value is about their mean)")
for f in forms:
    cells = []
    allv = []
    for a in (1, 2, 3):
        xs = tot[f][a]
        allv += xs
        cells.append(f"{statistics.mean(xs):+.1f} (n {len(xs)})" if xs else "-")
    print(f"{f} | " + " | ".join(cells) + f" | {statistics.mean(allv):+.1f} | {powers[f] / max(1, len(runs)):.2f}")
