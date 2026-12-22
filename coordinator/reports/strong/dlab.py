"""The draft: a chooser made of think's parts against Hard, same deck on both sides.  dlab.py SPEC OTHER N K
SPEC: think:turns=4,tilt=.16,tries=300,lines=7,search=1.0,trust=0   or hard / regular / quick
Every deal is played from both chairs."""
import sys, os, time, random, math, collections
sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.draft import quick, registry as R, player as P
from src.ai.draft.value import value
from src.ai.draft.bot import LEVELS
from src.engine import draft_core as D
from src.table.game import table_game
DECKS = [d.id for d in table_game("draft").decks()]

class Think:
    def __init__(s, seat, seed, turns=4, tilt=.16, tries=300, lines=7, search=1.0, trust=0.0, nodes=900, replies=5):
        s.seat, s.dice = seat, random.Random(seed)
        s.turns, s.tilt, s.tries, s.lines, s.search, s.trust = int(turns), tilt, int(tries), int(lines), search, trust
        s.level = LEVELS['hard'] | {'seconds': 60.0, 'nodes': int(nodes), 'replies': int(replies)}
        s.p = P.Player(seat, 'hard', s.dice, time.monotonic); s.p.level = LEVELS['hard'] | {'seconds': 60.0}
        s.queue, s.mark, s.time, s.asked, s.changed = [], None, 0.0, 0, 0
    def carried(s, h):
        last = h.turn + s.turns
        while h.over is None and h.ask is not None and h.turn < last:
            D.apply(h, quick.move(h, s.dice))
        if h.over is None: return 1 / (1 + math.exp(-s.tilt * value(h, s.seat, quick.NOBODY)))
        return 1.0 if h.over == s.seat else 0.0 if h.over == 1 - s.seat else 0.5
    def once(s, g, line, seed):
        h = D.clone(g); h.log = h.witness = None; h.quiet = None
        D.redeal(h, s.seat, random.Random(seed))
        s.p.follow(h, line)
        return s.carried(h)
    def weigh(s, g, lines):
        tot = {i: 0.0 for i in range(len(lines))}; alive = list(tot); n = 0
        rounds = max(1, (len(lines) - 1).bit_length())
        for r in range(rounds):
            for _ in range(max(1, s.tries // rounds // len(alive))):
                seed = s.dice.getrandbits(40); n += 1
                for i in alive: tot[i] += s.once(g, lines[i], seed)
            alive.sort(key=lambda i: -tot[i])
            if r < rounds - 1: alive = alive[:(len(alive) + 1) // 2]
        return alive[0]
    def move(s, g):
        a = g.ask
        if a.kind != 'main' or g.stack or a.seat != g.active: return s.p.move(g)
        mark = (g.turn, g.peeks[s.seat], len(g.hand[1 - s.seat]))
        if s.queue and s.mark == mark and s.queue[0] in D.moves(g): return s.queue.pop(0)
        t = time.process_time()
        old = LEVELS['hard']; LEVELS['hard'] = s.level
        try: lines = P.best_lines(g, s.seat, s.dice, time.monotonic, 60.0, s.lines)
        finally: LEVELS['hard'] = old
        best = s.weigh(g, lines) if len(lines) > 1 and s.tries else 0
        s.asked += 1; s.changed += best != 0; s.time += time.process_time() - t
        line = [m for m in lines[best]] or [D.PASS]
        s.queue, s.mark = line[1:], mark
        return line[0]

class Bot:
    def __init__(s, seat, seed, level):
        s.p, s.time, s.asked, s.changed = P.Player(seat, level, random.Random(seed), time.monotonic), 0.0, 1, 0
        s.p.level = LEVELS[level] | {'seconds': 60.0}
    def move(s, g):
        t = time.process_time(); m = s.p.move(g); s.time += time.process_time() - t; return m
class Quick:
    def __init__(s, seat, seed): s.dice, s.time, s.asked, s.changed = random.Random(seed), 0.0, 1, 0
    def move(s, g): return quick.move(g, s.dice)

HONEST = P.Mind
class Seer(P.Player):
    """Cheats, to find the ceiling: knows both hands and both decks in order, and plays its lines on in the true world."""
    def move(s, g):
        P.Mind = lambda g, seat, level, dice, clock: HONEST(g, seat, level, dice, clock, dealt=True)
        try: return super().move(g)
        finally: P.Mind = HONEST
    def surest(s, g, lines, points):
        if len(lines) < 2 or abs(points[0]) >= 200: return 0
        won = [s.level['trust'] * 0.04 * max(-10.0, p - points[0]) for p in points]
        for _ in range(max(1, s.level['plays'] // len(lines))):
            for i, line in enumerate(lines):
                w = D.clone(g); w.log = None; w.quiet = s.seat
                won[i] += quick.play_out(s.follow(w, line), s.seat, s.dice, s.level['turns'])
        return max(range(len(lines)), key=lambda i: won[i])

def make(spec, seat, seed):
    name, _, more = spec.partition(':')
    if name == 'seer':
        b = make('hard:' + more, seat, seed); level = b.p.level
        b.p = Seer(seat, 'hard', random.Random(seed), time.monotonic); b.p.level = level
        return b
    if name == 'quick': return Quick(seat, seed)
    if name in LEVELS:
        b = Bot(seat, seed, name)
        for p in more.split(',') if more else []:
            k, v = p.split('=')
            if k == 'x': pass
            else: b.p.level[k] = v.replace('+', ' ') if k == 'where' else float(v) if k in ('trust', 'care', 'learned') else int(v)
        b.p.level['surely'] = 60.0
        return b
    return Think(seat, seed, **{k: float(v) for k, v in (p.split('=') for p in more.split(',') if p)})

def match(x):
    deck, seed, la, lb = x
    g = D.new_game((R.deck_list(deck), R.deck_list(deck)), seed)
    bots = [make(l, i, seed * 7 + i) for i, l in enumerate((la, lb))]
    while g.over is None and g.turn < 80:
        D.apply(g, bots[g.ask.seat].move(g))
    return x, g.over, g.turn, [(b.time, b.asked, b.changed) for b in bots]

def pct(w, n): p = w / max(1, n); return f'{100*p:.0f}% of {n} (+-{100*1.96*math.sqrt(max(.05, p*(1-p))/max(1,n)):.0f})'
if __name__ == '__main__':
    la, lb, n, k = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    jobs = [j for s in range(n) for j in ((DECKS[s % len(DECKS)], 7000 + s, la, lb), (DECKS[s % len(DECKS)], 7000 + s, lb, la))]
    won, by, t0, tt, turns = [0, 0], collections.defaultdict(lambda: [0, 0]), time.time(), [0, 0, 0], 0
    with Pool(k) as p:
        for (d, s, x, y), w, turn, info in p.imap_unordered(match, jobs):
            me = 0 if x == la else 1
            r = float(w == me) if w in (0, 1) else 0.5
            won[0] += r; won[1] += 1; by[d][0] += r; by[d][1] += 1; turns += turn
            for j in range(3): tt[j] += info[me][j]
            if won[1] % 50 == 0: print('..', pct(*won), round(time.time() - t0), 's', flush=True)
    print(la, 'v', lb, pct(*won), f'{time.time()-t0:.0f}s, {turns/won[1]:.0f} turns; per ask {tt[0]/max(1,tt[1]):.2f}s cpu, changed {100*tt[2]/max(1,tt[1]):.0f}%')
    print('  ' + '; '.join(f'{d} {100*w/n:.0f}/{n}' for d, (w, n) in sorted(by.items())))
