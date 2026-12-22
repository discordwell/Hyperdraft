"""Yu-Gi-Oh! lab. Run from the worktree through far:
  lab.py duel A B [--decks warrior,goat] [--procs 4] [--secs 60] [--mixed]     A against B: same deck on both sides (or mixed), every deal from both seats
  lab.py pairs A [--decks ..] [--only warrior-goat,...] [--cards]               the pairing table, with --cards what each card did
A mind is a name with settings: hard  regular  hard:tries=300,ahead=2  hard:noguess=1  hard:guess=random  hard:nobluff=1  hard:blind=1  quick
"""
import sys, os, json, time, random, itertools, collections, argparse
sys.path.insert(0, os.getcwd())
from multiprocessing import Process, Queue
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S, judge as Q
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from labmind import player
D = list(DECKS)

def game(da, db, seed, a, b):
    ps = [player(a, seed * 2 + 1), player(b, seed * 2 + 2)]
    d = Y.new_duel(((DECKS[da].main, DECKS[da].extra), (DECKS[db].main, DECKS[db].extra)), seed)
    d.silent = frozenset((0, 1))
    c = [collections.Counter(), collections.Counter()]
    had, used, first = [{}, {}], [{}, {}], [{}, {}]
    opening = [[d.name[x] for x in d.hand[z]] for z in (0, 1)]; line = []; at = 0
    slow = [0.0, 0.0]; bluffs = set(); laid = [0, 0]; guesses = []
    while d.over is None and d.turn < 150:
        s = d.ask.seat; k = c[s]
        if d.turn != at: at = d.turn; line.append(round(Q.chance(d, 0), 3))
        for z in (0, 1):
            for x in d.hand[z]: had[z].setdefault(x, d.turn)
        ln = len(Y.moves(d)); t = time.perf_counter(); mv = ps[s](d); t = time.perf_counter() - t
        if ln > 1: k['decisions'] += 1; k['secs'] += t; slow[s] = max(slow[s], t)
        verb, cid = mv[0], mv[1]
        if d.ask.kind == 'respond' and ln > 1: k['asked'] += 1; k['answered'] += verb != 'pass'
        if d.ask.kind == 'main' and not d.flag('guessed', s) and any(x[0] == 'guess' for x in Y.moves(d)): k['could_guess'] += verb == 'end' or verb == 'guess'
        if verb == 'guess':
            right = Y.guessed_right(d.card(cid), mv[2][0]); p = S.odds(d, s, d.spell(cid))[mv[2][0]]
            guesses.append((s, mv[2][0], round(p, 2), bool(right), d.name[cid], cid in bluffs, d.phase, d.turn))
            k['guess'] += 1; k['right'] += right
            if cid in bluffs and right: k['bluff_seen'] += 1
        if verb == 'set' and d.card(cid).kind != 'monster':
            k['laid'] += 1
            if d.card(cid).kind == 'spell' and not d.card(cid).answers: k['bluff'] += 1; bluffs.add(cid)
        if verb == 'attack': k['attack'] += 1
        if verb in ('play', 'summon', 'answer', 'use', 'flip', 'call', 'set') and cid in d.name: used[s].setdefault(cid, (d.turn, verb))
        if verb == 'answer' and d.spell(cid): k['waited'] += d.turn - d.spell(cid).born
        Y.take(d, mv)
        for z in (0, 1):
            for m in d.field[z]:
                if m is not None and m.id in d.name and m.owner == z: used[z].setdefault(m.id, (d.turn, 'came'))
    cards = [{}, {}]
    for z in (0, 1):
        for x, t0 in had[z].items():
            if d.owner[x] != z: continue
            u = used[z].get(x); e = cards[z].setdefault(d.name[x], [0, 0, 0, 0]); e[0] += 1; e[3] += x in d.hand[z]
            if u: e[1] += 1; e[2] += u[0] - t0
    o = d.over[0] if d.over else None
    return dict(decks=(da, db), minds=(a, b), seed=seed, won=o, how=d.over[1] if d.over else 'cap', turns=d.turn, c=[dict(x) for x in c], slow=slow, guesses=guesses, cards=cards, open=opening, line=line, life=list(d.lp))

def work(q, jobs, end):
    try: _work(q, jobs, end)
    except Exception: import traceback; traceback.print_exc()
    q.put(None)

def _work(q, jobs, end):
    longest = 0.0
    for j in jobs:
        t = time.time()
        if t + longest > end: break
        for one in j: q.put(game(*one))
        longest = max(longest, .7 * (time.time() - t))

def run(jobs, procs, secs):
    q = Queue(); end = time.time() + secs
    ps = [Process(target=work, args=(q, jobs(p), end)) for p in range(procs)]
    [p.start() for p in ps]; left, rows = procs, []
    while left:
        r = q.get()
        if r is None: left -= 1
        else: rows.append(r)
    return rows

def share(w):
    n = len(w); m = sum(w) / max(1, n)
    return '%.0f%% of %d (+-%.0f)' % (100 * m, n, 196 * (max(m * (1 - m), .05) / max(n, 1)) ** .5)

def tell(rows, who):
    """who(row, seat) -> a name; the averages for each a match"""
    by = collections.defaultdict(collections.Counter); n = collections.Counter(); slow = collections.defaultdict(float); g = collections.defaultdict(list)
    for r in rows:
        for s in (0, 1):
            k = who(r, s); by[k].update(r['c'][s]); n[k] += 1; slow[k] = max(slow[k], r['slow'][s])
        for x in r['guesses']: g[who(r, x[0])].append(x)
    for k in by:
        b = by[k]
        print(' ', k, ' '.join('%s %.2f' % (x, b[x] / n[k]) for x in ('laid', 'bluff', 'asked', 'answered', 'could_guess', 'guess', 'right', 'bluff_seen', 'attack', 'decisions')),
              'ms/dec %.0f slowest %.2fs' % (1000 * b['secs'] / max(1, b['decisions']), slow[k]))
        if g[k]:
            z = g[k]; print('     guesses %d right %.0f%% believed %.0f%%' % (len(z), 100 * sum(x[3] for x in z) / len(z), 100 * sum(x[2] for x in z) / len(z)),
                {w: '%d right %.0f%% believed %.0f%%' % (len(v), 100 * sum(x[3] for x in v) / len(v), 100 * sum(x[2] for x in v) / len(v)) for w in Y.GUESSES for v in [[x for x in z if x[1] == w]] if v},
                'in battle %.0f%%' % (100 * sum(x[6] == 'battle' for x in z) / len(z)))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('what'); ap.add_argument('minds', nargs='+'); ap.add_argument('--decks', default=''); ap.add_argument('--only', default='')
    ap.add_argument('--procs', type=int, default=4); ap.add_argument('--secs', type=float, default=60); ap.add_argument('--mixed', action='store_true'); ap.add_argument('--cards', action='store_true')
    ap.add_argument('--seed', type=int, default=0); ap.add_argument('--out', default=''); ap.add_argument('--most', type=int, default=10**9)
    o = ap.parse_args(); ds = o.decks.split(',') if o.decks else D
    if o.what == 'duel':
        A, X = o.minds
        pairs = [(a, b) for a in ds for b in D if a != b] if o.mixed else [(a, a) for a in ds]
        def jobs(p):
            i = p
            while i < o.most:
                a, b = pairs[i % len(pairs)]; s = o.seed + 100000 + i
                yield [(a, b, s, A, X), (a, b, s, X, A)] if not o.mixed else [(a, b, s, A, X), (b, a, s, X, A)]
                i += o.procs
        rows = run(jobs, o.procs, o.secs)
        # the i-th of each deal: which seat A had
        w = collections.defaultdict(list); names = ('A ' + A, 'B ' + X)
        for r in rows:
            a_seat = 0 if r['minds'][0] == A else 1
            w[r['decks'][a_seat]].append(.5 if r['won'] is None else float(r['won'] == a_seat))
        al = [x for v in w.values() for x in v]
        print(A, 'against', X, 'mixed:' if o.mixed else 'mirror:', share(al), '; turns', round(sum(r['turns'] for r in rows) / max(1, len(rows)), 1))
        print('  ' + '; '.join(k + ' ' + share(v) for k, v in w.items()))
        tell(rows, lambda r, s: r['minds'][s])
    else:
        A = o.minds[0]; pairs = list(itertools.combinations(ds, 2)) if not o.only else [tuple(x.split('-')) for x in o.only.split(',')]
        def jobs(p):
            i = p
            while i < o.most:
                a, b = pairs[i % len(pairs)]; s = o.seed + 500000 + i
                yield [(a, b, s, A, A), (b, a, s, A, A)]
                i += o.procs
        rows = run(jobs, o.procs, o.secs)
        W = collections.defaultdict(list)
        for r in rows:
            a, b = r['decks']; x = .5 if r['won'] is None else float(r['won'] == 0); W[a, b].append(x); W[b, a].append(1 - x)
        n = len(rows)
        print(A, n, 'matches; turns %.1f, who begins wins %s, ends %s' % (sum(r['turns'] for r in rows) / n, share([.5 if r['won'] is None else float(r['won'] == 0) for r in rows]), dict(collections.Counter(r['how'] for r in rows))))
        print('%9s' % '', *('%9s' % b for b in D), '     all')
        for a in D:
            if any(W[a, b] for b in D): print('%9s' % a, *('%9s' % ('-' if not W[a, b] else '%.0f (%d)' % (100 * sum(W[a, b]) / len(W[a, b]), len(W[a, b]))) for b in D), '   ', share([x for b in D for x in W[a, b]]))
        tell(rows, lambda r, s: r['decks'][s])
        if o.cards:
            C = collections.defaultdict(lambda: [0, 0, 0, 0.0, 0])
            for r in rows:
                for s in (0, 1):
                    x = .5 if r['won'] is None else float(r['won'] == s)
                    for nme, (h, u, t, k) in r['cards'][s].items():
                        e = C[r['decks'][s], nme]; e[0] += h; e[1] += u; e[2] += t; e[3] += h * x; e[4] += k
            for a in D:
                base = [x for b in D for x in W[a, b]]
                if not base: continue
                print(a, '(card: drawn, used %, turns waited before use, wins when drawn less the deck\'s share)'); m = sum(base) / len(base)
                for (_, nme), e in sorted(((k, v) for k, v in C.items() if k[0] == a), key=lambda e: -e[1][3] / e[1][0]):
                    print('   %-46s %4d %4.0f%% %5.1f %+5.0f  still in hand at the end %3.0f%%' % (nme, e[0], 100 * e[1] / e[0], e[2] / max(1, e[1]), 100 * (e[3] / e[0] - m), 100 * e[4] / e[0]))
    if o.out:
        with open(o.out, 'a') as f:
            for r in rows: f.write(json.dumps(r) + '\n')
main()
