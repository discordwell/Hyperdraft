"""The check's own reading of the owner's five delve runs (check.md).

Reads the JSON lines that check/replay.ts writes (every step's observation before and after, and the engine's
narration) and recomputes the page's claims about his runs from the observations first, the narration second:

  python3 notes/delve-balance/check/his_runs.py <own.jsonl>

Health lost is read two ways: from the observation (hp before the Work minus hp after it, with the heal a won fight
gives added back) and from the narration ("you take N" / "N off your HP"). Damage dealt is credited to the last card
that fired, foe hits only (a wall's "on block N takes" is Wren's own), and also capped at what the foe had left
(Guard + HP), so overkill is shown apart.
"""
import json
import re
import sys
from collections import Counter, defaultdict

RUN_ORDER = ["r-ff54ee30", "r-533aafbe", "r-dc17964d", "r-23b58354", "r-dec59f9b"]

FIRE = re.compile(r"^Block (\d+): (.+?) fires")
FOE_HIT = re.compile(r"^(?!.* on block \d)(.+?) (\d+) takes (\d+)(?:: (\d+) into Guard, (\d+) off its HP)?\.$")
FOE_GUARD_ALL = re.compile(r"^(.+?) (\d+)'s Guard stops all (\d+); no HP lost\.$")
YOU_TAKE_PLAIN = re.compile(r"^(?:(.+?) (\d+): )?you take (\d+)\.$", re.I)
YOU_TAKE_SPLIT = re.compile(r"^(.+?) (\d+): you take (?:nothing of )?(\d+): (\d+) into Guard, (\d+) taken by your walls, (\d+) off your HP\.$")
HEAL = re.compile(r"^You heal (\d+), to (\d+)\.$")
DEFEATED = re.compile(r"^(.+?) (\d+) is defeated\.$")
ARRIVES = re.compile(r"^(?:.+?: )?(.+?) (\d+) arrives \(HP (\d+)\)\.$")
SNAPS = re.compile(r"^(.+?) (\d+) snaps back at you\.$")


def short(run_id):
    return run_id[:10]


def main(path):
    runs = {}
    works = []  # one dict per Work
    acts = []  # per-step bookkeeping for non-Work actions
    for line in open(path):
        s = json.loads(line)
        if s["t"] == "run":
            runs[short(s["runId"])] = s
            continue
        rid = short(s["runId"])
        b, a = s["before"], s["after"]
        key = s["key"]
        if key != "work":
            acts.append({"run": rid, "key": key, "name": s["name"], "lines": s["lines"], "ms": s["ms"],
                         "options": [o["key"] for o in b.get("legal", [])] if False else None,
                         "act": b["inner"]["run"]["act"], "before": b if key.startswith(("takeCard", "skipCard")) else None})
            continue
        sc = b["inner"]["screen"]
        hand = {c["uid"]: c["name"] for c in sc["hand"]}
        deck = {c["uid"]: c["name"] for c in b["inner"]["run"]["deck"]}
        row = [hand.get(r["uid"], deck.get(r["uid"], "?")) for r in b["row"]]
        standing = [blk["stands"]["name"] for blk in b["turn"]["course"]["blocks"] if blk["stands"]]
        foes = {(e["name"], e["uid"]): e for e in sc["enemies"]}
        left = {k: e["hp"] + e["block"] for k, e in foes.items()}
        hidden = {k: bool(e.get("intentHidden")) for k, e in foes.items()}
        heal = 0
        cur = None
        dealt = defaultdict(int)
        dealt_cap = defaultdict(int)
        loss_narr = 0
        loss_by_foe = defaultdict(int)
        loss_snap = 0
        defeated = set()
        stone = set()
        pending_snap = False
        in_row = True
        for x in s["lines"]:
            m = FIRE.match(x)
            if m:
                cur = m.group(2)
                continue
            if x == "—":
                in_row = False
                cur = None
                continue
            m = HEAL.match(x)
            if m:
                heal += int(m.group(1))
                continue
            m = FOE_GUARD_ALL.match(x)
            if m:
                k = (m.group(1), int(m.group(2)))
                n = int(m.group(3))
                dealt[cur] += n
                c = min(n, max(0, left.get(k, 0)))
                dealt_cap[cur] += c
                left[k] = left.get(k, 0) - n
                continue
            m = FOE_HIT.match(x)
            if m:
                k = (m.group(1), int(m.group(2)))
                n = int(m.group(3))
                dealt[cur] += n
                c = min(n, max(0, left.get(k, 0)))
                dealt_cap[cur] += c
                left[k] = left.get(k, 0) - n
                continue
            m = SNAPS.match(x)
            if m:
                pending_snap = (m.group(1), int(m.group(2)))
                continue
            m = YOU_TAKE_SPLIT.match(x)
            if m:
                k = (m.group(1), int(m.group(2)))
                off = int(m.group(6))
                loss_narr += off
                loss_by_foe[k] += off
                continue
            m = YOU_TAKE_PLAIN.match(x)
            if m:
                n = int(m.group(3))
                loss_narr += n
                if m.group(1):
                    loss_by_foe[(m.group(1), int(m.group(2)))] += n
                elif pending_snap:
                    loss_by_foe[pending_snap] += n
                    loss_snap += n
                else:
                    loss_by_foe[("?", 0)] += n
                pending_snap = False
                continue
            m = DEFEATED.match(x)
            if m:
                defeated.add((m.group(1), int(m.group(2))))
                continue
            m = ARRIVES.match(x)
            if m:
                k = (m.group(1), int(m.group(2)))
                left.setdefault(k, int(m.group(3)))
                continue
            if "turns to stone and loses its next move" in x:
                stone.add(x.split(" turns")[0])
        hp_b = b["inner"]["run"]["hp"]
        hp_a = a["inner"]["run"]["hp"]
        loss_obs = hp_b - (hp_a - heal)
        acted = [k for k in foes if k not in defeated]
        works.append({
            "run": rid, "act": b["inner"]["run"]["act"], "fight": sc["case"]["id"], "fname": sc["case"]["name"],
            "turn": sc["turn"], "hp_b": hp_b, "hp_a": hp_a, "heal": heal, "loss_obs": loss_obs, "loss_narr": loss_narr,
            "loss_snap": loss_snap, "loss_by_foe": dict(loss_by_foe), "hidden": hidden, "acted": acted, "row": row,
            "standing": standing, "dealt": dict(dealt), "dealt_cap": dict(dealt_cap), "ms": s["ms"], "lines": s["lines"],
            "place": b["turn"]["course"]["place"], "lit": b["turn"]["course"]["lit"],
        })
    return runs, works, acts


def pct(a, b):
    return f"{100 * a / b:.1f}%" if b else "-"


def report(runs, works, acts):
    out = []
    P = out.append
    P("## Runs")
    for i, rid in enumerate(RUN_ORDER, 1):
        r = runs[rid]
        ws = [w for w in works if w["run"] == rid]
        last = ws[-1]
        P(f"run {i} {rid} seed {r['seed']} {r['result']} steps {r['steps']}; last Work: act {last['act']} {last['fname']} Work {last['turn']} hp {last['hp_b']}->{last['hp_a']}")
        P("   last Work lines: " + " | ".join(x for x in last["lines"] if "take" in x or "fires" in x or "defeated" in x or "down" in x)[:900])
    P("\n## Drive Home's share of damage (foe hits, credited to the last card that fired)")
    for i, rid in enumerate(RUN_ORDER, 1):
        ws = [w for w in works if w["run"] == rid]
        tot, cap = Counter(), Counter()
        for w in ws:
            tot.update(w["dealt"])
            cap.update(w["dealt_cap"])
        T, C = sum(tot.values()), sum(cap.values())
        nxt = [(k, v) for k, v in tot.most_common(3) if k != "Drive Home"][:1]
        P(f"run {i}: all hits {pct(tot['Drive Home'], T)} of {T}; capped at foe's Guard+HP {pct(cap['Drive Home'], C)} of {C}; next {nxt[0][0]} {pct(nxt[0][1], T)}; uncredited {tot.get(None, 0)}")
    P("\n## Health lost by Work 1 vs later, per act (observation; narration in brackets)")
    tot1 = totall = tot1n = totalln = 0
    for act in (1, 2, 3):
        ws = [w for w in works if w["act"] == act]
        fights = {(w["run"], w["fight"]) for w in ws}
        f1 = {(w["run"], w["fight"]) for w in ws if w["turn"] == 1 and w["loss_obs"] > 0}
        l1 = sum(w["loss_obs"] for w in ws if w["turn"] == 1)
        la = sum(w["loss_obs"] for w in ws)
        n1 = sum(w["loss_narr"] for w in ws if w["turn"] == 1)
        na = sum(w["loss_narr"] for w in ws)
        tot1 += l1; totall += la; tot1n += n1; totalln += na
        P(f"act {act}: fights {len(fights)}, costing on Work 1 {len(f1)}; Work 1 {l1} of {la} = {pct(l1, la)}  [narr {n1} of {na} = {pct(n1, na)}]")
    P(f"all: Work 1 {tot1} of {totall} = {pct(tot1, totall)}  [narr {tot1n} of {totalln} = {pct(tot1n, totalln)}]")
    P("by run, act: Work1/later (obs)")
    for i, rid in enumerate(RUN_ORDER, 1):
        parts = []
        for act in (1, 2, 3):
            ws = [w for w in works if w["run"] == rid and w["act"] == act]
            if not ws:
                continue
            parts.append(f"A{act} {sum(w['loss_obs'] for w in ws if w['turn'] == 1)}/{sum(w['loss_obs'] for w in ws if w['turn'] > 1)}")
        P(f"  run {i}: " + ", ".join(parts))
    P("\n## First fight of each run: health lost")
    for i, rid in enumerate(RUN_ORDER, 1):
        ws = [w for w in works if w["run"] == rid]
        f = ws[0]["fight"]
        P(f"run {i}: {ws[0]['fname']}: {sum(w['loss_obs'] for w in ws if w['fight'] == f)} (narr {sum(w['loss_narr'] for w in ws if w['fight'] == f)}), Works {sum(1 for w in ws if w['fight'] == f)}")
    P("\n## Act 1 health lost, snaps in Act 1, per run")
    for i, rid in enumerate(RUN_ORDER, 1):
        ws = [w for w in works if w["run"] == rid and w["act"] == 1]
        P(f"run {i}: act 1 lost {sum(w['loss_obs'] for w in ws)} (narr {sum(w['loss_narr'] for w in ws)}); snaps {sum(w['loss_snap'] for w in ws)}")
    P("\n## Drive Home rows, raises, lights laid, Props")
    for i, rid in enumerate(RUN_ORDER, 1):
        ws = [w for w in works if w["run"] == rid]
        dh = sum(1 for w in ws if "Drive Home" in w["row"])
        dhlast = sum(1 for w in ws if w["row"] and w["row"][-1] == "Drive Home")
        raises = sum(1 for a in acts if a["run"] == rid and a["key"].startswith("mech:course:raise"))
        lamps = sum(w["row"].count("Lampstone") for w in ws)
        rooms = sum(w["row"].count("Light the Room") for w in ws)
        hall_lights = sum(1 for w in ws if w["place"] == "hall" and ("Lampstone" in w["row"] or "Light the Room" in w["row"]))
        lifts = sum(1 for a in acts if a["run"] == rid and a["key"].startswith("lift"))
        P(f"run {i}: Works {len(ws)}; Works with Drive Home laid {dh} (laid rightmost {dhlast}); raises {raises}; Lampstone lays {lamps}, Light the Room lays {rooms} (Hall Works with a light laid {hall_lights}); lifts {lifts}")
    P("\n## Offers and takes")
    offers = Counter()
    takes = Counter()
    for a in acts:
        if a["before"] is None:
            continue
        legal = [x["key"] for x in a["before"]["legal"]]
        offered = sorted({k.split(":", 1)[1] for k in legal if k.startswith("takeCard:")})
        for o in offered:
            offers[o] += 1
        if a["key"].startswith("takeCard:"):
            takes[a["key"].split(":", 1)[1]] += 1
    for k in sorted(offers, key=lambda k: -offers[k]):
        P(f"  {k}: taken {takes[k]} / offered {offers[k]}")
    P("\n## The Hall: foe turns hidden, health lost to hidden foes")
    for place in ("fell", "salt", "hall"):
        ft = fh = 0
        lost = lost_h = lost_h1 = 0
        for w in works:
            if w["place"] != place:
                continue
            for k in w["acted"]:
                ft += 1
                fh += w["hidden"][k]
            for k, v in w["loss_by_foe"].items():
                lost += v
                if w["hidden"].get(k, None) is True:
                    lost_h += v
                    if w["turn"] == 1:
                        lost_h1 += v
                elif k not in w["hidden"]:
                    # a foe that arrived this Work, or an unattributed hit
                    pass
        lost_obs = sum(w["loss_obs"] for w in works if w["place"] == place)
        P(f"{place}: foe turns {ft}, hidden {fh}; health lost (narr) {lost} (obs {lost_obs}); to hidden foes {lost_h}; to hidden foes on Work 1 {lost_h1}")
    hallw = [w for w in works if w["place"] == "hall"]
    withhidden = [w for w in hallw if any(w["hidden"].values())]
    P(f"Hall Works {len(hallw)}, with a hidden intent {len(withhidden)}; with a light laid among those {sum(1 for w in withhidden if 'Lampstone' in w['row'] or 'Light the Room' in w['row'])}")
    P("\n## Run 5 time and per-Work time; Stowe")
    for i, rid in enumerate(RUN_ORDER, 1):
        ms_all = [a["ms"] for a in acts if a["run"] == rid and a["ms"] is not None] + [w["ms"] for w in works if w["run"] == rid and w["ms"] is not None]
        ws = [w for w in works if w["run"] == rid]
        P(f"run {i}: own time {sum(ms_all)/60000:.1f} min over {len(ws)} Works = {sum(ms_all)/1000/len(ws):.1f} s a Work (all decisions' time over Works)")
        for w in ws:
            if "Stowe" in w["fname"] or any("Aldous" in k[0] for k in w["hidden"]):
                hits = [x for x in w["lines"] if "Aldous Stowe" in x and ("takes" in x or "you take" in x or "defeated" in x)]
                P(f"   {w['fname']} Work {w['turn']}: hp {w['hp_b']}->{w['hp_a']} loss {w['loss_obs']}; " + " | ".join(hits)[:400])
    return "\n".join(out)


if __name__ == "__main__":
    runs, works, acts = main(sys.argv[1])
    print(report(runs, works, acts))
