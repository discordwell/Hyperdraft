"""learn.py gen OUT --secs 60 --procs 4 [--mind quick|hard:tries=60]   positions at the start of each turn, with who won
   learn.py fit IN... OUT.json   a judge from them (needs numpy: ~/lab/ygo/venv)
Run gen from a compiled copy. A position is the list of the features of the side to move and of the other; the judge gives each a worth in logits."""
import sys, os, json, time, random, math, collections
sys.path.insert(0, os.getcwd())

def side(Y, d, s):
    """what stands for one side, as (feature, amount) pairs; everything is open: the judge is asked about dealt worlds"""
    f = []
    lp = d.lp[s]
    for k in (500, 1000, 2000, 3000, 4500, 6000, 8000, 12000):
        lo = {500: 0, 1000: 500, 2000: 1000, 3000: 2000, 4500: 3000, 6000: 4500, 8000: 6000, 12000: 8000}[k]
        if lp > lo: f.append(('life%d' % k, min(1.0, (lp - lo) / (k - lo))))
    h = len(d.hand[s])
    for k in range(1, 7):
        if h >= k: f.append(('hand%d' % k, 1.0))
    for c in d.hand[s]: f.append(('h:' + d.name[c], 1.0))
    ups, sets, top, tot = 0, 0, 0, 0
    for m in d.field[s]:
        if m is None: continue
        if m.pos == Y.SET: sets += 1; f.append(('s:' + m.card.name, 1.0))
        else:
            ups += 1; a = Y.attack_of(d, m); f.append(('u:' + m.card.name, 1.0))
            if m.pos == Y.ATK: tot += a; top = max(top, a)
            else: f.append(('def', Y.defence_of(d, m) / 1000))
    f.append(('attack', tot / 1000)); f.append(('top', top / 1000))
    for k in range(1, 4):
        if ups + sets >= k: f.append(('mons%d' % k, 1.0))
    downs = 0
    for b in d.back[s]:
        if b is None: continue
        if not b.up: downs += 1; f.append(('b:' + b.card.name, 1.0))
        elif b.card.kind != 'monster':
            f.append(('o:' + b.card.name, 1.0))
            if b.mark: f.append(('n:' + b.card.name, float(b.mark)))
    for k in range(1, 4):
        if downs >= k: f.append(('back%d' % k, 1.0))
    n = len(d.deck[s])
    if n < 10: f.append(('thin', (10 - n) / 10))
    return f

CLASH = ('direct', 'dark', 'wins', 'trade', 'loses', 'bounce')

def traits(Y, S, d, me, move, v):
    """a move as (feature, amount) pairs; src/ai/yugioh/sense.py:lean adds up the same ones"""
    verb, cid, picks = move; kind = d.ask.kind
    if verb == 'pass': return [('pass:' + ('chain' if d.chain else d.moment[0] if d.moment else ''), 1.0)]
    if verb == 'pick': return [('look:pick', max(-2.0, min(2.0, v)))]
    f = [('look:' + verb, max(-2.0, min(2.0, v)))]
    if verb == 'end': return [('end:' + d.phase, 1.0)]
    if verb == 'attack':
        if not picks: how = 'direct'
        else:
            t = d.mon(picks[0])
            if t.pos == Y.SET and t.id not in d.known: how = 'dark'
            else:
                c = Y.clash_of(d, d.mon(cid), t)
                how = 'trade' if c.target_falls and c.attacker_falls else 'wins' if c.target_falls else 'loses' if c.attacker_falls else 'bounce'
        live = sum(1 for b in d.back[1 - me] if b is not None and not b.up and b.born < d.turn)
        return f + [('attack:' + how, 1.0), ('fear:' + how, float(min(live, 4)))]
    f.append((verb + ':' + d.name[cid], 1.0))
    if d.phase == 'battle' and kind == 'main' and Y.ends_battle(d, move): f.append(('closes:' + verb, 1.0))
    return f

def across(Y, d, s):
    """how the two sides stand to each other, for one of them"""
    top = tot = wall = n = 0
    for m in d.field[s]:
        if m is not None and m.pos == Y.ATK: a = Y.attack_of(d, m); tot += a; top = max(top, a)
    for m in d.field[1 - s]:
        if m is not None:
            n += 1
            if m.pos != Y.SET: wall = max(wall, Y.attack_of(d, m) if m.pos == Y.ATK else Y.defence_of(d, m))
    f = []; mv = 'mv' if d.active == s else 'of'
    if top and top > wall: f.append((mv + ':over', 1.0))
    if not n and tot: f.append((mv + ':reach', min(1.0, tot / max(1, d.lp[1 - s])))); f.append((mv + ':open', tot / 1000))
    if not n and tot >= d.lp[1 - s]: f.append((mv + ':kills', 1.0))
    return f

def downs(Y, d, me):
    """what the side to move cannot see of theirs, each with what it may be: [kind, seen, turns it has lain, [(name, copies unseen)], which it is]"""
    foe, out = 1 - me, []
    for b in d.back[foe]:
        if b is not None and not b.up and b.id not in d.known and b.born < d.turn:
            names = [n for n in Y.could_hide(d, foe) if Y.may_be(Y.CARDS[n], b)]
            if d.name[b.id] in names: out.append(['back', b.seen, d.turn - b.born, [(n, Y.unseen(d, foe, n)) for n in names], names.index(d.name[b.id])])
    for m in d.field[foe]:
        if m is not None and m.pos == Y.SET and m.id not in d.known and m.owner == foe:
            names = [n for n in dict.fromkeys(d.lists[foe]) if Y.CARDS[n].kind == 'monster' and Y.unseen(d, foe, n) > 0]
            if d.name[m.id] in names: out.append(['mon', (), d.turn - m.born, [(n, Y.unseen(d, foe, n)) for n in names], names.index(d.name[m.id])])
    return out

STAY = ('attack', 'summon', 'end')

def read_traits(Y, kind, seen, name):
    f = [(kind + ':' + name, 1.0)]
    if kind == 'back':
        on = Y.CARDS[name].answers; n = collections.Counter()
        for what, size in seen:
            if what in STAY and what in on: n[what + ('+' if what != 'end' and size >= 1500 else '')] += 1
            elif what == 'chain' and on & {'chain', 'spell', 'trap', 'stays', 'hit'}: n['chain'] += 1
        for k, v in n.items(): f.append(('stay:' + k, min(v, 3))); f.append(('stay:' + name + ':' + k.rstrip('+'), min(v, 3)))
    return f

def gen(argv):
    import argparse
    from multiprocessing import Process
    ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--secs', type=float, default=60); ap.add_argument('--procs', type=int, default=4); ap.add_argument('--mind', default='quick'); ap.add_argument('--seed', type=int, default=0)
    o = ap.parse_args(argv)
    ps = [Process(target=_gen, args=(o, p)) for p in range(o.procs)]; [p.start() for p in ps]; [p.join() for p in ps]
    with open(o.out, 'w') as f:
        for p in range(o.procs):
            f.write(open(f'{o.out}.{p}').read()); os.remove(f'{o.out}.{p}')

def _gen(o, p):
    from src.engine import yugioh_core as Y
    from src.cards.yugioh.core_decks import DECKS
    from src.ai.yugioh import sense as S
    D = list(DECKS); end = time.time() + o.secs; r = random.Random(o.seed * 1000 + p)
    if o.mind != 'quick':
        sys.argv = ['x']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import labmind; mk = labmind.player
    with open(f'{o.out}.{p}', 'w') as f:
        while time.time() < end:
            a, b = r.choice(D), r.choice(D); g = r.getrandbits(40)
            d = Y.new_duel(((DECKS[a].main, DECKS[a].extra), (DECKS[b].main, DECKS[b].extra)), g); d.plain = True
            if o.mind != 'quick': ps = [mk(o.mind, g + 1), mk(o.mind, g + 2)]; d.plain = False; d.silent = frozenset((0, 1))
            seen, rows, chosen, read = 0, [], [], []
            while d.over is None and d.turn < 100:
                if d.turn != seen and d.turn > 1:
                    seen = d.turn; me = d.active; rows.append((me, side(Y, d, me) + across(Y, d, me), side(Y, d, 1 - me) + across(Y, d, 1 - me), round(S.worth(d, me), 4)))
                    if o.mind != 'quick': read += downs(Y, d, me)
                if o.mind == 'quick': Y.take(d, S.quick(d, r)); continue
                mv = ps[d.ask.seat](d); listed = [m for m in Y.moves(d) if m[0] != 'guess']
                if len(listed) > 1 and mv in listed:
                    me = d.ask.seat; vs = S.look(d, listed)
                    chosen.append((d.ask.kind, listed.index(mv), [[(k, round(x, 2)) for k, x in traits(Y, S, d, me, m, v)] for m, v in zip(listed, vs)]))
                Y.take(d, mv)
            w = d.over[0] if d.over else None
            pick = rows if o.mind != 'quick' else r.sample(rows, min(4, len(rows)))
            f.write(json.dumps([a, b, w, pick, chosen, read]) + '\n')

def fit(argv):
    import numpy as np
    prior = {}
    if argv[0] == '--prior': prior = json.load(open(argv[1])); argv = argv[2:]
    out = argv[-1]; ridge = 3.0; names = {}; olds = []; ys = []; n = 0
    X_i, X_j, X_v = [], [], []
    for p in argv[:-1]:
        for l in open(p):
            a, b, w, pos = json.loads(l)[:4]
            for me, x, y, old in pos:
                t = collections.Counter()
                for k, v in x: t[k] += v
                for k, v in y: t[k] -= v
                t['turn'] = 1.0; us, them = (a, b) if me == 0 else (b, a); olds.append(old)
                if us != them: s = us < them; t['d:' + '-'.join(sorted((us, them)))] = 1.0 if s else -1.0
                for k, v in t.items():
                    if v: X_i.append(n); X_j.append(names.setdefault(k, len(names))); X_v.append(v)
                ys.append(.5 if w is None else float(w == me)); n += 1
    m = len(names); print(n, 'positions', m, 'features'); y = np.array(ys)
    X = np.zeros((n, m), dtype=np.float32); X[X_i, X_j] = X_v
    test = np.arange(n) % 10 == 0; A, ya, T, yt = X[~test], y[~test], X[test], y[test]
    lam = np.full(m, ridge * 8); 
    for k, j in names.items():
        if k[1:2] != ':': lam[j] = ridge
    w0 = np.zeros(m)
    for k, j in names.items(): w0[j] = prior.get(k, 0.0)
    if prior: lam *= 1
    w = w0.copy()
    for it in range(8):
        z = A @ w; p = 1 / (1 + np.exp(-z)); g = A.T @ (ya - p) - lam * (w - w0); W = (p * (1 - p)).astype(np.float32)
        H = (A * W[:, None]).T @ A + np.diag(lam); step = np.linalg.solve(H, g); w += step
        if abs(step).max() < 1e-3: break
    def loss(X, y, w=None): w = globals_w[0] if w is None else np.atleast_1d(w); p = np.clip(1 / (1 + np.exp(-(X @ w))), 1e-6, 1 - 1e-6); return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean(), ((p > .5) == (y > .5)).mean()
    globals_w = [w]
    print('train', loss(A, ya), 'test', loss(T, yt))
    q = np.clip(np.array(olds)[test], 1e-4, 1 - 1e-4); z = np.log(q / (1 - q)); print('the hand-made value there', loss(z[:, None], yt, 1.0))
    if prior: print('the prior there', loss(T, yt, w0))
    J = {**prior, **{k: round(float(w[j]), 4) for k, j in names.items() if k[:2] != 'd:'}}; print({k: round(float(w[j]), 2) for k, j in names.items() if k[:2] == 'd:'})
    json.dump(J, open(out, 'w'), indent=0, sort_keys=True)
    for pre in ('life', 'hand', 'mons', 'back', 'attack', 'top', 'def', 'thin', 'turn', 'mv:', 'of:'): print({k: round(v, 2) for k, v in sorted(J.items()) if k.startswith(pre)})
    for pre in 'husbon': print(pre, '; '.join('%s %.2f' % (k[2:], v) for k, v in sorted(J.items(), key=lambda e: -e[1]) if k.startswith(pre + ':')))

def policy(argv):
    """policy IN... OUT.json   the quick player learns to choose as the teacher did: a softmax over the traits"""
    import numpy as np
    out = argv[-1]; names = {}; I, J, V, G, best = [], [], [], [], []; n = g = 0
    for p in argv[:-1]:
        for l in open(p):
            for kind, i, moves in json.loads(l)[4]:
                best.append(n + i)
                for t in moves:
                    for k, v in t: I.append(n); J.append(names.setdefault(k, len(names))); V.append(v)
                    G.append(g); n += 1
                g += 1
    m = len(names); I, J, V, G, best = np.array(I), np.array(J), np.array(V, dtype=float), np.array(G), np.array(best); print(g, 'decisions', n, 'moves', m, 'features')
    test = np.arange(g) % 10 == 0; w = np.zeros(m); start = np.array([1.0 if k.startswith('look') else 0.0 for k in names])
    w[:] = 3 * start; lam = np.array([1.0 if ':' in k and k.split(':')[0] in ('look', 'pass', 'end', 'attack', 'fear', 'closes') else 4.0 for k in names])
    def run(w, back=True):
        z = np.bincount(I, V * w[J], n); top = np.full(g, -1e9); np.maximum.at(top, G, z); e = np.exp(z - top[G]); s = np.bincount(G, e, g); p = e / s[G]
        lose = -np.log(np.maximum(p[best], 1e-9)); hit = z[best] >= top - 1e-9
        if not back: return lose, hit
        r = -p; r[best] += 1; r[test[G]] = 0
        return lose, hit, np.bincount(J, V * r[I], m)
    l, h = run(w, False); print('look alone (x3): loss %.3f right %.3f' % (l[test].mean(), h[test].mean()))
    mom = np.zeros(m); sq = np.zeros(m)
    for it in range(400):
        l, h, gr = run(w); gr = gr - lam * (w - 3 * start) ; gr /= g; mom = .9 * mom + .1 * gr; sq = .99 * sq + .01 * gr * gr
        w += .05 * (1 - it / 400) * mom / (np.sqrt(sq) + 1e-7) / 1
    l, h = run(w, False); print('learned: train %.3f test loss %.3f right %.3f' % (l[~test].mean(), l[test].mean(), h[test].mean()))
    P = {k: round(float(w[j]), 3) for k, j in names.items()}; json.dump(P, open(out, 'w'), indent=0, sort_keys=True)
    print({k: v for k, v in sorted(P.items()) if k.split(':')[0] in ('look', 'pass', 'end', 'attack', 'fear', 'closes')})

def reads(argv):
    """reads IN... OUT.json   what a face-down card is likely to be, by name and by what it let pass"""
    import numpy as np
    from src.engine import yugioh_core as Y
    from src.cards.yugioh import core_cards
    out = argv[-1]; names = {}; I, J, V, G, C, best, kinds, old = [], [], [], [], [], [], [], []; n = g = 0
    from src.ai.yugioh import sense as S
    from src.cards.yugioh.core_decks import DECKS
    some = Y.new_duel(((DECKS['goat'].main, ()), (DECKS['goat'].main, ())), 1)
    for p in argv[:-1]:
        for l in open(p):
            row = json.loads(l)
            for kind, seen, age, listed, i in (row[5] if len(row) > 5 else []):
                if len(listed) < 2: continue
                best.append(n + i); kinds.append(kind == 'back')
                for name, c in listed:
                    for k, v in read_traits(Y, kind, seen, name): I.append(n); J.append(names.setdefault(k, len(names))); V.append(v)
                    thing = Y.Back('x', Y.CARDS[name], 0, False, 0) if kind == 'back' else Y.Mon('x', Y.CARDS[name], 0, 'set', 0)
                    if kind == 'back': thing.seen = tuple((a, b) for a, b in seen)
                    old.append(math.log(max(1e-6, S.guess(some, Y.CARDS[name], thing) * c)))
                    C.append(math.log(c)); G.append(g); n += 1
                g += 1
    m = len(names); I, J, V, G, C, best, kinds, old = map(np.array, (I, J, V, G, C, best, kinds, old)); V = V.astype(float); print(g, 'face-down cards', m, 'features')
    test = np.arange(g) % 10 == 0; lam = np.array([3.0 if k.count(':') < 2 else 12.0 for k in names])
    def run(z):
        top = np.full(g, -1e9); np.maximum.at(top, G, z); e = np.exp(z - top[G]); s = np.bincount(G, e, g); return e / s[G]
    def tell(what, p): print(what, *('%s loss %.3f, the true one gets %.0f%%' % (k, -np.log(p[best][test & (kinds == b)]).mean(), 100 * p[best][test & (kinds == b)].mean()) for k, b in (('spells and traps', True), ('monsters', False))))
    tell('no idea (copies only):', run(C)); tell('as the bot reads now:', run(old))
    w = np.zeros(m); mom = np.zeros(m); sq = np.zeros(m)
    for it in range(600):
        p = run(C + np.bincount(I, V * w[J], n)); r = -p; r[best] += 1; r[test[G]] = 0
        gr = (np.bincount(J, V * r[I], m) - lam * w) / g; mom = .9 * mom + .1 * gr; sq = .99 * sq + .01 * gr * gr; w += .05 * (1 - it / 600) * mom / (np.sqrt(sq) + 1e-7)
    tell('learned:', run(C + np.bincount(I, V * w[J], n)))
    R = {k: round(float(w[j]), 3) for k, j in names.items()}; json.dump(R, open(out, 'w'), indent=0, sort_keys=True)
    print({k: v for k, v in R.items() if k.startswith('stay:') and k.count(':') == 1}); print('back', '; '.join('%s %.1f' % (k[5:], v) for k, v in sorted(R.items(), key=lambda e: -e[1]) if k.startswith('back:'))); print('mon', '; '.join('%s %.1f' % (k[4:], v) for k, v in sorted(R.items(), key=lambda e: -e[1]) if k.startswith('mon:')))

def play(job):
    """some matches of the quick player as it is, choosing by chance; how its habits would have to change to win more"""
    W, n, seed, decks = job
    from src.engine import yugioh_core as Y
    from src.cards.yugioh.core_decks import DECKS
    from src.ai.yugioh import sense as S, judge as Q
    r = random.Random(seed); D = decks or list(DECKS); grad = collections.defaultdict(float); seen = collections.defaultdict(float); turns = 0
    for _ in range(n):
        a = r.choice(D); b = r.choice(D); g = r.getrandbits(40)
        d = Y.new_duel(((DECKS[a].main, DECKS[a].extra), (DECKS[b].main, DECKS[b].extra)), g); d.plain = True
        V, steps, last = [], [], 0  # V[t]: seat 0's chance at the start of a turn
        while d.over is None and d.turn < 80:
            if d.turn != last: last = d.turn; V.append(Q.chance(d, 0))
            me = d.ask.seat; listed = d.ask.moves if d.ask.kind != 'main' else [m for m in Y.moves(d) if m[0] != 'guess']
            if len(listed) == 1: Y.take(d, listed[0]); continue
            f = [traits(Y, S, d, me, m, v) for m, v in zip(listed, S.look(d, listed))]
            z = [sum(W.get(k, 0.0) * x for k, x in t) for t in f]; top = max(z); e = [math.exp(x - top) for x in z]; tot = sum(e)
            x = r.random() * tot; i = 0
            while i < len(e) - 1 and x > e[i]: x -= e[i]; i += 1
            steps.append((len(V) - 1, me, f, [y / tot for y in e], i)); Y.take(d, listed[i])
        turns += d.turn; end = .5 if d.over is None or d.over[0] is None else float(d.over[0] == 0)
        V.append(end); G = [0.0] * len(V); G[-1] = end
        for t in range(len(V) - 2, -1, -1): G[t] = .15 * V[t + 1] + .85 * G[t + 1] if t < len(V) - 2 else end
        for t, me, f, p, i in steps:
            adv = G[t] - V[t]; adv = adv if me == 0 else -adv
            for j, (tr, q) in enumerate(zip(f, p)):
                c = adv * ((j == i) - q)
                if abs(c) > 1e-4:
                    for k, x in tr: grad[k] += c * x
            for k, x in f[i]: seen[k] += 1
    return dict(grad), dict(seen), turns

def train(argv):
    """train IN.json OUT.json --procs 4 --secs 120 --rate 0.05 --batch 400"""
    import argparse
    from multiprocessing import Pool
    ap = argparse.ArgumentParser(); ap.add_argument('start'); ap.add_argument('out'); ap.add_argument('--secs', type=float, default=120); ap.add_argument('--procs', type=int, default=4); ap.add_argument('--rate', type=float, default=.04); ap.add_argument('--batch', type=int, default=400); ap.add_argument('--decks', default=''); ap.add_argument('--seed', type=int, default=1)
    o = ap.parse_args(argv); W = json.load(open(o.start)); mom = collections.defaultdict(float); sq = collections.defaultdict(float); end = time.time() + o.secs; it = 0; first = dict(W)
    r = random.Random(o.seed); avg = dict(W); left = 1.0
    with Pool(o.procs) as pool:
        while time.time() < end:
            part = max(10, o.batch // o.procs // 4); it += 1
            res = pool.map(play, [(W, part, r.getrandbits(40), o.decks.split(',') if o.decks else None) for _ in range(o.procs * 4)], chunksize=1)
            n = part * o.procs * 4; g = collections.defaultdict(float)
            for x, _, _ in res:
                for k, v in x.items(): g[k] += v / n
            left = max(.1, (end - time.time()) / o.secs)
            for k in set(g) | set(mom):
                mom[k] = .9 * mom[k] + .1 * g[k]; sq[k] = .98 * sq[k] + .02 * g[k] ** 2
                fix = 1 - .9 ** it; fix2 = 1 - .98 ** it
                W[k] = W.get(k, 0.0) + o.rate * left * (mom[k] / fix) / ((sq[k] / fix2) ** .5 + 1e-4)
            for k in W: avg[k] = .95 * avg.get(k, W[k]) + .05 * W[k]
            if it % 20 == 0: print(it, 'turns %.1f' % (sum(x[2] for x in res) / n), 'moved %.2f' % (sum(abs(W[k] - first.get(k, 0)) for k in W) / len(W)), flush=True)
    json.dump({k: round(v, 3) for k, v in avg.items()}, open(o.out, 'w'), indent=0, sort_keys=True)
    print({k: round(v, 2) for k, v in sorted(avg.items()) if k.split(':')[0] in ('look', 'pass', 'end', 'attack', 'fear', 'closes')})
    for verb in ('summon', 'set', 'play', 'answer', 'use', 'flip'): print(verb, '; '.join('%s %.1f' % (k.split(':', 1)[1], v) for k, v in sorted(avg.items(), key=lambda e: -e[1]) if k.startswith(verb + ':')))

if __name__ == '__main__': {'gen': gen, 'fit': fit, 'policy': policy, 'reads': reads, 'train': train}[sys.argv[1]](sys.argv[2:])
