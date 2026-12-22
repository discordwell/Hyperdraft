"""gen.py SEA PLAYER OUT --seconds N --procs K --seed S --odd .08 : positions of light matches with who won (for learn.py fit)"""
import sys, time, json, random, multiprocessing as mp, importlib
sys.argv, own = [sys.argv[0], sys.argv[1], sys.argv[2]], sys.argv[1:]
import argparse
ap = argparse.ArgumentParser(); ap.add_argument("sea"); ap.add_argument("player"); ap.add_argument("out"); ap.add_argument("--seconds", type=float, default=100); ap.add_argument("--procs", type=int, default=3); ap.add_argument("--seed", type=int, default=1); ap.add_argument("--odd", type=float, default=.05); ap.add_argument("--stir", type=float, default=.3)
ask = ap.parse_args(own)
sys.argv = [sys.argv[0], ask.sea, ask.player]
from duel import C, FLEETS, load
import importlib
features = importlib.import_module(f'src.ai.d_{ask.player.split(":")[0]}.judge').features
def stir(s, rng):
    """Give or take something at random, so that what it is worth shows by itself."""
    i = rng.randrange(2); side = s.sides[i]; what = rng.choice(("t", "t", "s", "draw", "drop", "launch", "launch", "launch", "back", "gone", "hull", "hide", "force", "swap", "depth", "depth", "flag"))
    mine = [b for b in s.of(i) if not b.is_flag]; boats = [h for h in side.hand if h.card.kind in (C.BOAT, C.MINE)]
    if what == "t": side.torpedoes = max(0, min(C.CAP, side.torpedoes + rng.choice((-4, -3, -2, 2, 3, 4, 6))))
    elif what == "s": side.sonar = max(0, min(C.CAP, side.sonar + rng.choice((-3, -2, 2, 3, 5))))
    elif what == "draw": s.draw(i, rng.choice((1, 2, 3)))
    elif what == "drop":
        for _ in range(min(len(side.hand), rng.choice((1, 2, 3)))): side.library.insert(0, side.hand.pop(rng.randrange(len(side.hand))))
    elif what == "launch" and boats:
        for h in rng.sample(boats, min(len(boats), rng.choice((1, 1, 2)))):
            d = rng.randint(h.card.top, h.card.floor)
            if s.has_room(i, d):
                side.hand.remove(h); b = s.put(i, h.card, d, h.id)
                if b is not None: b.fresh = False
    elif what in ("back", "gone") and mine:
        b = rng.choice(mine); s.take_out(b)
        if what == "back" and "token" not in b.card.keys and len(side.hand) < C.HAND_FULL: side.hand.append(C.Held(b.id, b.card))
        elif "token" not in b.card.keys: side.wreck.append(C.Held(b.id, b.card))
    elif what == "hull":
        f = s.flagship(i); f.damage = max(0, min(f.card.hull - 1, f.damage + rng.choice((-8, -5, -3, 3, 5, 8))))
    elif what == "hide":
        for b in s.of(i): b.found = rng.random() < .5; b.known = b.known or b.found
    elif what in ("depth", "flag"):
        for b in ([s.flagship(i)] if what == "flag" else rng.sample(mine, min(len(mine), 2))):
            d = rng.randint(b.card.top, b.card.floor)
            if d != b.depth and s.has_room(i, d): b.depth = d; b.found = rng.random() < .5; b.known = b.known or b.found or s.lit[i][d]
    elif what == "swap":
        n = len(side.hand)
        while side.hand: side.library.insert(0, side.hand.pop())
        s.draw(i, n)
    elif what == "force":
        of = [h for h in side.hand + side.library if h.card.kind == C.STANDING and "play" not in h.card.on]
        if of:
            h = rng.choice(of); (side.hand if h in side.hand else side.library).remove(h); side.standing.append(h)
os.makedirs(os.path.dirname(ask.out), exist_ok=True)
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
                        if rng.random() < ask.stir: stir(s, rng); q = []
                        rows.append((s.active, features(s)))
                    if not q or q[0] not in C.moves(s): q = ts[w].turn(s)
                    m = q.pop(0)
                    if m.kind in ("look", "fire", "play"): q = []
                    if rng.random() < ask.odd:
                        able = M.different(s, [x for x in C.moves(s) if x.kind != "end"])
                        if able:
                            kinds = sorted({x.kind for x in able}); kind = rng.choice(kinds + ["launch", "play"] * 2)
                            of = [x for x in able if x.kind == kind]
                            if of: m = rng.choice(of); q = []
                C.do(s, m)
            if s.winner is None: continue
            n += 1; kept += len(rows)
            for side, row in rows: out.write(json.dumps([int(side == s.winner), {a: round(x, 3) for a, x in row.items() if x}]) + "\n")
    return n, kept
if __name__ == "__main__":
    with mp.get_context("fork").Pool(ask.procs) as pool: got = pool.map(work, range(ask.procs))
    print(ask.out, "matches", sum(a for a, _ in got), "positions", sum(b for _, b in got))
