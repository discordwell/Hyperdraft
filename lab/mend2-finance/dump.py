"""Steps in which a card leaves the board for a place this seat does not see, as the page gets them. dump.py <game> <seconds> <out> [deck regex]"""
from dataclasses import asdict
import json, os, random, re, sys, time
sys.path.insert(0, os.getcwd()); sys.argv, args = sys.argv[:1], sys.argv[1:]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "bounce.py")).read()
from tests.table.test_match import enabled, setup, _Random
from src.table.game import Setup, table_game
from src.table.match import Match
UNSEEN = re.compile(r"(^|\.)(\w*(hand|library|deck)\w*)(\.|$)", re.I)
exec(src[src.index("def zones"):src.index("found, eg")])
game, end, out, want = args[0], time.time() + float(args[1]), args[2], re.compile(args[3] if len(args) > 3 else ".")
rules = table_game(game); decks = [d.id for d in rules.decks()]
picked = [d for d in decks if want.search(d)] or decks
print(decks)
kept, per, n, seed = [], {}, 0, 0
while time.time() < end and len(kept) < 40:
    seed += 1; rng = random.Random(seed)
    a, b = rng.choice(picked), rng.choice(picked)
    try: m = Match("0" * 16, Setup(game, (a, b), seed % 2, "regular", seed))
    except Exception:
        try: m = Match("0" * 16, Setup(game, (b, a), seed % 2, "regular", seed))
        except Exception: m = Match("0" * 16, setup(game, seed))
    m.bots = {p: _Random(seed) for p in m.bots}
    seats = list(m.seats)
    for _ in range(400):
        if m.ended is not None or time.time() > end: break
        at = {s: len(m.seen[s]) for s in m.seen}
        if not m.foe_step():
            if m.act(rng.choice(enabled(m)).id) is not None: continue
        n += 1
        for v in m.seen:
            o = next(x for x in seats if x != v)
            zo = zones(m.board(seat=o))
            for k in range(max(1, at[v]), len(m.seen[v])):
                before, step = m.seen[v][k - 1].board, m.seen[v][k]
                zw, zn = zones(before), zones(step.board)
                for i, z in zw.items():
                    if UNSEEN.search(z) or re.search("grave|discard|banish|exile|stack|chain|moment|looking|question", z): continue
                    to = zn.get(i); true = zo.get(i)
                    if (to is None and not (true and "hand" not in true and "extra" not in true and "library" not in true)) or (to and "hand" in to):
                        name = before["cards"][i].get("name"); key = (name, to is None)
                        if per.get(key, 0) >= 2: continue
                        per[key] = per.get(key, 0) + 1
                        kept.append({"seed": seed, "seat": v, "id": i, "name": name, "from": z, "to": to, "true": true, "before": before, "step": asdict(step)})
                        print(seed, name, z, "->", to, "| truly", true, "|", step.by, step.kind, step.label[:90], [str(b)[:110] for b in step.beats if "bounce" in str(b) or "home" in str(b)], flush=True)
json.dump(kept, open(out, "w"), default=str)
print(n, "moves", seed, "matches")
