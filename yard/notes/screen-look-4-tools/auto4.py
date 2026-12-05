# Look 4: the rest of a run with this look's own new-player rules at the screens between fights (read from what the
# screen shows: the leads' pips, marks and pays, the tiles, the wares), every choice by real input through run4.py.
#   board: a lead that must be followed; else Rest when HP is under 60% and the tile is open; else the lead with the
#          fewest pips, a runner or a warning first, an elite only above 80% HP; Study once if it is open and unused
#   reward: the middle card; a relic choice: the first; the Fence: the cheapest relic it can pay for, then leave;
#   Study: the first two cards.
# Usage: python3 auto4.py <tag>
import json, re, subprocess, sys
from dr3 import *

tag = sys.argv[1]
HEREP = os.path.dirname(os.path.abspath(__file__))


def run(*a):
    out = subprocess.run(["python3", f"{HEREP}/run4.py", *a], capture_output=True, text=True)
    lines = [l for l in out.stdout.splitlines() if not l.startswith("   screen words")]
    print("\n".join(lines[-14:]), flush=True)
    if out.returncode != 0: print(out.stderr[-1500:], flush=True)
    return out.stdout


def last_facts():
    d = None
    for l in open(f"{HEREP}/out/{tag}.jsonl"):
        x = json.loads(l)
        if "facts" in x: d = x
    return d


studied = False
fenced = False
for step in range(80):
    out = run("go", tag)
    m = re.search(r"VIEW (\w+)", out)
    v = m.group(1) if m else None
    d = last_facts(); f = d["facts"]
    o = obs() if v not in (None, "over") else None
    if v in (None, "over", "room9"):
        break
    legal = [l["key"] for l in ev("window.__yard.legal()")]
    hp = o["run"]["hp"]; mx = o["run"]["maxHp"]
    pick = None
    if v == "board":
        must = [l for l in f["leads"] if l.get("must")]
        def pips(l):
            for x in l["facts"]:
                if x.startswith("day-pips"):
                    if "Last day" in x: return 1
                    mm = re.search(r"Open (\d+) days", x)
                    if mm: return int(mm.group(1))
                    return 9
            return 9
        if must:
            pick = next((b["key"] for b in must[0]["follow"] if b["enabled"]), None)
        elif hp < 0.6 * mx and "offDuty:rest" in legal:
            pick = "offDuty:rest"
        elif not fenced and "offDuty:fence" in legal and o["run"]["gold"] >= 150:
            pick = "offDuty:fence"; fenced = True
        elif not studied and "offDuty:study" in legal and o["run"]["day"] >= 4:
            pick = "offDuty:study"; studied = True
        else:
            ls = [l for l in f["leads"] if any(b["enabled"] for b in l["follow"])]
            if hp <= 0.8 * mx: ls = [l for l in ls if not l["pencil"]] or ls
            ls.sort(key=lambda l: (pips(l), 0 if any(x.startswith(("flee", "consequence")) for x in l["facts"]) else 1))
            if ls: pick = next(b["key"] for b in ls[0]["follow"] if b["enabled"])
            elif "walkBeat" in legal: pick = "walkBeat"
            else: pick = legal[0]
    elif v == "reward":
        cards = [k for k in legal if k.startswith("takeCard:")]
        rel = [k for k in legal if k.startswith(("takeRelic", "relic"))]
        pick = cards[len(cards) // 2] if cards else (rel[0] if rel else legal[0])
    elif v == "fence":
        gold = o["run"]["gold"]
        rel = [b for b in f["buttons"] if (b.get("key") or "").startswith("buyRelic:") and b["enabled"]]
        cards = [b for b in f["buttons"] if (b.get("key") or "").startswith("buyCard:") and b["enabled"]]
        pick = rel[0]["key"] if rel else (cards[0]["key"] if cards and gold >= 120 else "leaveFence")
    elif v == "study":
        ups = [k for k in legal if k.startswith("upgrade:")]
        pick = ups[0] if ups else legal[0]
    else:
        pick = legal[0]
    print(f"CHOOSE {v}: {pick}  (hp {hp}/{mx}, day {o['run']['day']})", flush=True)
    with open(f"{HEREP}/out/{tag}.choices.txt", "a") as fh: fh.write(f"{d['still']}\t{v}\t{pick}\thp {hp}/{mx}\n")
    run("press", tag, f'[data-action-key="{pick}"]')
