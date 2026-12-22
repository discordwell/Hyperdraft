"""table.py TREE OUT FIRST STEP SECONDS SAVE: a person who tries every kind of move (chance) against Regular at the real table, with two-coloured
decks of all cards. Checks: no fault, no move offered and then refused, what a sure preview shows is what comes. Writes labels seen."""
import json, os, random, sys, time, collections
tree, out, first, step, seconds, save = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6])
sys.path.insert(0, tree); os.chdir(tree)
from pathlib import Path
from src.table import store
from src.table.game import Setup, table_game
from src.table.match import Match
G = table_game("draft")
from src.cards.cube import CUBE, BENCH, BASICS
from src.engine import draft_core as D
POOL = [*CUBE, *BENCH]
def deck(r):
    two = r.sample("WUBRG", 2)
    fit = [n for n in POOL if set(str(D.CARDS[n].cost and "".join(ch for ch in D.CARDS[n].json["colors"]) if hasattr(D.CARDS[n], "json") else D.CARDS[n].colors)) & set("WUBRG") <= set(two)]
    r.shuffle(fit)
    gold = [n for n in fit if len(D.CARDS[n].colors) > 1][:8]
    rest = [n for n in fit if n not in gold]
    return (gold + rest)[:23] + [BASICS[two[k % 2]] for k in range(17)]
def differ(a, b, at=""):
    if a == b: return []
    if isinstance(a, dict) and a.get("unsure"): return []
    if isinstance(a, dict) and isinstance(b, dict):
        return [x for k in sorted(set(a) | set(b)) for x in differ(a.get(k), b.get(k), f"{at}.{k}")]
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        return [x for k, (p, q) in enumerate(zip(a, b)) for x in differ(p, q, f"{at}[{k}]")]
    return [(at, str(a)[:80], str(b)[:80])]
seen = {}; t0 = time.time(); k = first; tally = collections.Counter()
Path(out).mkdir(parents=True, exist_ok=True)
only=[int(x) for x in os.environ.get("ONLY","").split()]
while time.time() - t0 < seconds:
    if os.environ.get("ONLY") is not None:
        if not only: break
        k=only.pop(0)
    r = random.Random(k); lists = [deck(r), deck(r)]
    m = Match(f"{k:016x}", Setup("draft", ("WU", "WU"), 0, "regular", k, {"lists": lists}), G)
    n = 0
    while m.ended is None and n < 900:
        n += 1
        if m.bot_to_move:
            m.foe_step(); continue
        moves = [a for a in m.legal() if not a.disabled_reason]
        if not moves: print(k, "NO MOVES", m.ask()); break
        for a in m.legal():
            key = (a.kind, m.ask(), a.label, a.disabled_reason or "")
            if key not in seen: seen[key] = f"{k}:{n}"
        plays = [a for a in moves if a.label not in ("End turn", "Pass", "Concede") and not a.label.startswith(("End", "Let", "No "))]
        a = r.choice(plays) if plays and r.random() < .75 else r.choice(moves)
        p = m.preview(a.id) if r.random() < .35 else None
        why = m.act(a.id); tally["moves"] += 1
        if why: print(k, n, "REFUSED", a.label, why); tally["refused"] += 1; break
        if p is not None:
            tally["previews"] += 1
            if not p["ok"]: print(k, n, "PREVIEW NOT OK", a.label, p["reason"])
            elif p["sure"] and not m.bot_to_move:
                tally["sure"] += 1
                d = differ(json.loads(json.dumps(p["board"], default=str)), json.loads(json.dumps(m.board(), default=str)))
                if d: print(k, n, "PREVIEW DIFFERS", a.label, d[:4]); tally["differ"] += 1
        if save and n % 25 == 0 and n <= 150:
            f = Path(out)/f"{k}-{n}"; f.mkdir(parents=True, exist_ok=True); store.save(m, f)
    for s in m.steps:
        if s.kind == "fault": print(k, "FAULT", s.label); tally["faults"] += 1
    tally["matches"] += 1; tally["ended"] += m.ended is not None; k += step
print(dict(tally), flush=True)
json.dump([[*a, b] for a, b in seen.items()], open(f"{out}/labels-{first}.json", "w"))
