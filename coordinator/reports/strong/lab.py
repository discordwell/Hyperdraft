"""A chooser made of parts, against Hard, on PyPy.  lab.py CHOOSER [OTHER] N K [Class,..]
CHOOSER: name:key=value,...   weigh:lines=8,tries=300,ahead=0,scale=8  (ahead 0: to the end; n: n turns of either side, then the judge)
        hard / regular / quick are the bots. Every deal is played from both seats."""
import sys, os, time, random, math, collections
sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.port import redeal
C = sorted(decks.CLASSES)
END = Move('end')

def judge(g, me, scale):
    if g.over: return 0.5 if g.winner is None else float(g.winner == me)
    v = B.value(g, me)
    return 1 / (1 + math.exp(-max(-30, min(30, v / scale))))

class Weigh:
    def __init__(s, seat, seed, lines=8, tries=300, ahead=0, scale=8.0, search=1400, width=14, worlds=3, answer=90, **more):
        s.seat, s.rng = seat, random.Random(seed)
        s.n, s.tries, s.ahead, s.scale = int(lines), int(tries), int(ahead), scale
        s.level = B.Level(int(width), int(search), max(8, int(lines)), int(worlds), int(answer), 99.0)
        s.queue, s.turn, s.changed, s.asked, s.time = [], -1, 0, 0, 0.0
    def tries_out(s, g, line, seed):
        w = g.clone(); redeal(w, s.seat, random.Random(seed))
        for mv in line:
            if w.over or w.seat != s.seat or mv not in w.legal(): break
            w.blind = False; w.do(mv)
        end = B.quick(w, g.turn + s.ahead if s.ahead else 120)
        return judge(end, s.seat, s.scale) if s.ahead else (0.5 if end.winner is None else float(end.winner == s.seat))
    def pick(s, g):
        lines = B.ranked(g, s.seat, s.level, s.rng)[:s.n]
        if len(lines) < 2: return lines[0]
        tot = {i: [0.0, 0] for i in range(len(lines))}; alive = list(tot)
        rounds = max(1, (len(lines) - 1).bit_length()); deal = s.rng.getrandbits(30)
        for r in range(rounds):
            for _ in range(max(1, s.tries // rounds // len(alive))):
                for i in alive:
                    tot[i][0] += s.tries_out(g, lines[i], deal); tot[i][1] += 1
                deal += 1
            alive.sort(key=lambda i: -tot[i][0] / tot[i][1]); 
            if r < rounds - 1: alive = alive[:(len(alive) + 1) // 2]
        s.asked += 1; s.changed += alive[0] != 0
        return lines[alive[0]]
    def move(s, g):
        if g.phase == 'mulligan':
            want = [i for i in B.toss(g, s.seat) if i not in g.tossed]
            return Move('toss', want[0]) if want else Move('done')
        legal = g.legal()
        if len(legal) == 1: return legal[0]
        if s.turn != g.turn: s.queue, s.turn = [], g.turn
        if s.queue:
            m = s.queue.pop(0)
            if m in legal: return m
            s.queue = []
        t = time.process_time(); line = s.pick(g); s.time += time.process_time() - t
        if not line: return END if g.ask is None else legal[0]
        s.queue = list(line[1:])
        if g.ask is None and not s.queue_blind(g, line): s.queue.append(END)
        return line[0] if line[0] in legal else END if g.ask is None else legal[0]
    def queue_blind(s, g, line):
        w = g.clone()
        for mv in line:
            if w.over or w.seat != s.seat: return True
            w.blind = False; w.do(mv)
        return w.blind or w.ask is not None

class Quick:
    def __init__(s, seat): s.seat, s.time = seat, 0.0

from src.ai.hearthstone.master import Master, Effort
from src.ai.hearthstone.judge import Judge
from pathlib import Path
_J = {}
def master(seat, seed, judge='src/ai/hearthstone/judge.json', **kv):
    if judge not in _J: _J[judge] = Judge.load(Path(judge))
    return Master(seat, Effort(**{k: int(v) for k, v in kv.items()}), random.Random(seed), _J[judge])
MAKERS = {'weigh': Weigh, 'master': master}
def make(spec, seat, seed):
    name, _, more = spec.partition(':')
    if name == 'quick': return Quick(seat)
    if name in B.LEVELS: return B.Bot(seat, name, random.Random(seed))
    kv = {}
    for p in more.split(',') if more else []:
        k, v = p.split('=')
        try: kv[k] = float(v)
        except ValueError: kv[k] = v
    return MAKERS[name](seat, seed, **kv)

def match(x):
    a, b, seed, la, lb = x
    g = new_game((decks.deck(a), decks.deck(b)), seed)
    bots = [make(l, i, seed * 7 + i) for i, l in enumerate((la, lb))]
    while not g.over and g.turn < 120:
        i = g.seat
        if isinstance(bots[i], Quick) and g.phase == 'main': g = B.quick(g, g.turn + 1)
        elif isinstance(bots[i], Quick):
            for id in B.toss(g, i): g.do(Move('toss', id))
            g.do(Move('done'))
        else: g.do(bots[i].move(g))
    return x, g.winner, g.turn, [(getattr(p, 'time', 0), getattr(p, 'asked', 0), getattr(p, 'changed', 0)) for p in bots]

def pct(w, n): p = w / max(1, n); return f'{100*p:.0f}% of {n} (+-{100*1.96*math.sqrt(max(.05, p*(1-p))/max(1,n)):.0f})'
if __name__ == '__main__':
    la, lb, n, k = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    only = sys.argv[5].split(',') if len(sys.argv) > 5 else C
    MIRROR = 'mirror' in sys.argv
    if MIRROR: only = C
    rng = random.Random(11); jobs = []
    for s in range(n):
        a = only[s % len(only)]; b = a if MIRROR else rng.choice([c for c in C if c != a]); seed = 7000 + s
        jobs += [(a, b, seed, la, lb), (b, a, seed, lb, la)]
    won, by, t0, tt = [0, 0], collections.defaultdict(lambda: [0, 0]), time.time(), [0, 0, 0]
    with Pool(k) as p:
        for (a, b, s, x, y), w, turn, info in p.imap_unordered(match, jobs):
            me = 0 if x == la else 1
            r = 0.5 if w is None else float(w == me)
            won[0] += r; won[1] += 1; d = (a, b)[me]; by[d][0] += r; by[d][1] += 1
            for j in range(3): tt[j] += info[me][j]
            if won[1] % 60 == 0: print('..', pct(*won), round(time.time() - t0), 's', flush=True)
    print(la, 'v', lb, pct(*won), f'{time.time()-t0:.0f}s; per ask {tt[0]/max(1,tt[1]):.2f}s cpu, changed {100*tt[2]/max(1,tt[1]):.0f}%')
    print('  ' + '; '.join(f'{d} {100*w/n:.0f}/{n}' for d, (w, n) in sorted(by.items())))
