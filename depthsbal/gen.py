"""gen.py SEA PLAYER OUT --seconds N --procs K --seed S --odd .08 : positions of light matches with who won (for learn.py fit)"""
import sys, time, json, random, multiprocessing as mp, importlib
sys.argv, own = [sys.argv[0], sys.argv[1], sys.argv[2]], sys.argv[1:]
import argparse
ap = argparse.ArgumentParser(); ap.add_argument("sea"); ap.add_argument("player"); ap.add_argument("out"); ap.add_argument("--seconds", type=float, default=100); ap.add_argument("--procs", type=int, default=3); ap.add_argument("--seed", type=int, default=1); ap.add_argument("--odd", type=float, default=.08)
ask = ap.parse_args(own)
sys.argv = [sys.argv[0], ask.sea, ask.player]
from duel import C, FLEETS, load
import importlib
features = importlib.import_module(f'src.ai.d_{ask.player.split(":")[0]}.judge').features
def work(k):
    rng = random.Random(f"{ask.seed}:{k}"); M, E = load(ask.player); names = list(FLEETS); end = time.time() + ask.seconds; n = kept = 0
    with open(f"{ask.out}.{ask.seed}-{k}", "w") as out:
        while time.time() < end:
            decks = rng.choice(names), rng.choice(names); s = C.new_sea((FLEETS[decks[0]], FLEETS[decks[1]]), rng.getrandbits(40))
            ts = [M.Thinker(i, E, rng) for i in (0, 1)]; q = []; rows = []; day = -1
            while s.winner is None and s.turn < 80:
                w = C.to_move(s)
                if s.shot is not None: m = ts[w].answer(s); q = []
                else:
                    if s.turn != day:
                        day = s.turn
                        if rng.random() < .5: rows.append((s.active, features(s)))
                    if not q or q[0] not in C.moves(s): q = ts[w].turn(s)
                    m = q.pop(0)
                    if m.kind in ("look", "fire", "play"): q = []
                    if rng.random() < ask.odd:
                        able = M.different(s, [x for x in C.moves(s) if x.kind != "end"])
                        if able:
                            kinds = sorted({x.kind for x in able}); kind = rng.choice(kinds + ["launch", "play"] * 2)
                            of = [x for x in able if x.kind == kind]
                            if of: m = rng.choice(of); q = []
                    if m.kind == "end" and rng.random() < .5: rows.append((s.active, features(s)))
                C.do(s, m)
            if s.winner is None: continue
            n += 1; kept += len(rows)
            for side, row in rows: out.write(json.dumps([int(side == s.winner), {a: round(x, 3) for a, x in row.items() if x}]) + "\n")
    return n, kept
if __name__ == "__main__":
    with mp.get_context("fork").Pool(ask.procs) as pool: got = pool.map(work, range(ask.procs))
    print(ask.out, "matches", sum(a for a, _ in got), "positions", sum(b for _, b in got))
