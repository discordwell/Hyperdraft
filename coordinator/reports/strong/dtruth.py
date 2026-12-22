"""The draft: where playing out says another line than Hard's, who is right?  dtruth.py N K PLAYS TRUTH TURNS
From a position of Hard v Hard both lines are played on in the TRUE match (libraries shuffled anew) by Regular on both sides,
TRUTH times each. Prints rows to dtruth.jsonl: kind, what the play-outs say (dp), what the search says (ds), what came of it (dt)."""
import sys, os, time, random, math, collections, json; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.draft import quick, registry as R, player as P
from src.ai.draft.bot import LEVELS, Mind, sensible, PASS
from src.engine import draft_core as D
from src.table.game import table_game
DECKS = [d.id for d in table_game("draft").decks()]
N, K, PLAYS, TRUTH, TURNS = (int(x) for x in sys.argv[1:6])
HARD = LEVELS['hard'] | {'seconds': 60.0}; REG = LEVELS['regular'] | {'seconds': 60.0}

class Spy(P.Player):
    """Hard; at the ``stop``th choice it hands over its candidates instead."""
    stop, met, caught = -1, 0, None
    def surest(self, g, lines, points):
        if len(lines) >= 2 and abs(points[0]) < 200:
            self.met += 1
            if self.met == self.stop: self.caught = (D.clone(g), [list(l) for l in lines], list(points))
        return 0

def on(g, line, seat, seed):
    r = random.Random(seed); h = D.clone(g); h.log = h.witness = None
    for s in (0, 1): r.shuffle(h.lib[s])
    ps = [P.Player(i, 'regular', random.Random(seed + i), time.monotonic) for i in (0, 1)]
    for p in ps: p.level = REG
    ps[seat].follow(h, line)
    while h.over is None and h.turn < 80: D.apply(h, ps[h.ask.seat].move(h))
    return float(h.over == seat) if h.over in (0, 1) else .5

def one(seed):
    rng = random.Random(seed); d = rng.choice(DECKS); g = D.new_game((R.deck_list(d), R.deck_list(d)), seed); me = seed % 2
    ps = [Spy(i, 'hard', random.Random(seed * 5 + i), time.monotonic) for i in (0, 1)]
    for p in ps: p.level = dict(HARD, plays=1, lines=6)
    ps[me].stop = rng.randint(1, 45)
    while g.over is None and g.turn < 80 and ps[me].caught is None: D.apply(g, ps[g.ask.seat].move(g))
    if ps[me].caught is None: return None
    g, lines, points = ps[me].caught; won = [0.0] * len(lines); p = P.Player(me, 'hard', random.Random(seed), time.monotonic); kind = g.ask.kind
    for n in range(PLAYS):
        w = D.clone(g); w.log = None; w.quiet = me; D.redeal(w, me, rng)
        for i, l in enumerate(lines): won[i] += quick.play_out(p.follow(D.clone(w), l), me, rng, TURNS)
    best = max(range(len(lines)), key=lambda i: won[i])
    if not best: return {'kind': kind, 'n': len(lines), 'dp': 0}
    t = [sum(on(g, lines[i], me, seed * 100 + k) for k in range(TRUTH)) / TRUTH for i in (0, best)]
    return {'kind': kind, 'turn': g.turn, 'n': len(lines), 'dp': (won[best] - won[0]) / PLAYS, 'ds': points[best] - points[0], 'dt': t[1] - t[0], 'base': t[0], 'lines': [repr(lines[0]), repr(lines[best])]}
if __name__ == '__main__':
    t0 = time.time(); rows = []
    with Pool(K) as pool, open('/tmp/strong/dtruth.jsonl', 'w') as out:
        for r in pool.imap_unordered(one, range(1000, 1000 + N)):
            if r: rows.append(r); out.write(json.dumps(r) + '\n'); out.flush()
    dis = [r for r in rows if r['dp']]
    print(len(rows), 'choices,', len(dis), 'where the play-outs want another', round(time.time() - t0), 's')
    def say(name, rs):
        if len(rs) > 2:
            m = sum(r['dt'] for r in rs) / len(rs); sd = math.sqrt(sum((r['dt'] - m) ** 2 for r in rs) / len(rs) / len(rs)); print(f"  {name:22} {len(rs):4} choices: truly better by {100*m:+.1f} (+-{200*sd:.1f}) of 100, play-outs said {100*sum(r['dp'] for r in rs)/len(rs):+.1f}")
    say('all', dis)
    for k in sorted({r['kind'] for r in dis}): say(k, [r for r in dis if r['kind'] == k])
    for a, b in ((0, .01), (.01, .02), (.02, .04), (.04, .08), (.08, 1)): say(f'said {a}..{b}', [r for r in dis if a < r['dp'] <= b])
