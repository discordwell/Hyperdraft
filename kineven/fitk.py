"""fit.py GAME.py ROWS.jsonl.. [options]: what every change is worth, from the rows of cloud.py; and the changes that make the pairings even.
Needs numpy (python3 -m venv /tmp/even-venv; /tmp/even-venv/bin/pip install numpy).

The model: the chance that seat 0 wins is a logistic sum of the pairing, who begins, and for each change in force what it is worth
for its deck against everybody and, on top, against this one deck. Both are shrunk towards nothing, by as much as the rows
themselves say (the evidence). Rows of another level than --main have a table of their own beside the main one and share the worths, so a
fast cloud tells what changes do and slower matches of the served lists where the decks stand.

  --main LEVEL     the level whose table counts (default: that of the first row)
  --like LEVEL     rows of a much faster level say beforehand what the changes may be worth: how much of it holds here is fitted too
  --beside LEVEL=0.3   a level at which the bots play another game (Regular): a fit of its own, whose table --pick makes even as well, counting so much
  --hold           hold a fifth of the drawn rows back: does the fit foretell them better than the plain table?
  --worth          what each change is worth, in points of 100 at an even pairing, +- its margin; then against each deck
  --pick OUT.json  search the changes with the worst pairing nearest to even, for several prices of a change; the one of --price is written
  --test ROWS      rows the fit has not seen (the pick played for proof): what was foretold, what was played, and which is nearer
  --price 0.004    what one changed card or number costs, as a share           --most 4  swaps a deck at most
  --near PICK.json what every single change more would do to the table of this pick, the best first: is there anything left to gain?
  --show PICK.json foretell the table of this pick       --from PICK.json  the search starts there      --ban NAME,NAME  never these"""
import argparse, json, math, random, sys
from collections import defaultdict
import os; os.environ.setdefault('OPENBLAS_NUM_THREADS', '2'); sys.path.insert(0, '$LEAD/reports/even')
from cloud import game, reach
import numpy as np
#: how much an opponent counts on a deck's own axis: what a change is worth against one kind of opponent more than against the other
AXIS = {'thieves': dict(tent=.5, storm=.5, dawn=.3, orchard=-.5, fen=-.5), 'tent': dict(thieves=.5, storm=.2, dawn=.2, orchard=-.5, fen=-.4), 'storm': dict(thieves=.5, tent=.2, dawn=.2, orchard=-.5, fen=-.5),
        'orchard': dict(tent=.5, storm=.5, thieves=-.5, dawn=-.3, fen=-.2), 'fen': dict(tent=.5, storm=.5, dawn=0., orchard=-.5, thieves=-.5), 'dawn': dict(thieves=.5, tent=.3, storm=.3, orchard=-.5, fen=-.5)}

q = argparse.ArgumentParser(); q.add_argument('game'); q.add_argument('rows', nargs='+')
for k, v in dict(main='', like='', beside='', pick='', price=.004, most=4, show='', near='', test='', ban='', seed=1).items(): q.add_argument('--' + k, type=type(v), default=v)
q.add_argument('--from', dest='start', default=''); q.add_argument('--hold', action='store_true'); q.add_argument('--worth', action='store_true')


def features(G, a, b, da, db, num, first=None, level=None):
    """(name, value) of all that speaks for deck a (seat 0) against deck b."""
    x = defaultdict(float); order = list(G.DECKS); s = 1 if order.index(a) < order.index(b) else -1; p = (a, b) if s > 0 else (b, a)
    x['pair', *p] = s
    if first is not None: x['first',] = 1 if first == 0 else -1
    if level: x['level', level, *p] = s
    for d, e, delta, s in ((a, b, da, 1), (b, a, db, -1)):
        for c, n in delta.items(): x['all', d, c] += s * n; x['tilt', d, c] += s * n * AXIS[d][e]; x['one', d, c, e] += s * n
        for k, v in num.items():
            card = G.NUMBERS[k][0]; have = G.DECKS[d].get(card, 0); n = have + delta.get(card, 0)
            if n: x['all', d, (k, v)] += s * n / max(1, have); x['tilt', d, (k, v)] += s * n / max(1, have) * AXIS[d][e]; x['one', d, (k, v), e] += s * n / max(1, have)
    return x


class Fit:
    def __init__(self, G, rows, main, both=None, plain=False, like=None):
        self.G, self.main, self.like = G, main, like
        F = [features(G, r['a'], r['b'], r['da'], r['db'], r['num'], r['first'], '' if r['level'] == main else r['level']) for r in rows]
        if plain: F = [{k: v for k, v in x.items() if k[0] not in ('all', 'tilt', 'one')} for x in F]
        self.names = sorted({k for x in F for k in x}, key=str); self.at = {k: i for i, k in enumerate(self.names)}
        self.X = self.matrix(F); self.y = np.array([r['w'] == 0 for r in rows], float); self.kind = np.array([k[0] for k in self.names])
        self.lift = np.eye(len(self.names))                 # from what is fitted to what a change is worth: with ``like``, two more unknowns, how much of its worths count here
        if like: self.lift = np.hstack([self.lift, np.stack([[like.t[like.at[k]] if k[0] == kind and k in like.at else 0. for k in self.names] for kind in ('all', 'tilt', 'one')], 1)]); self.X = self.X @ self.lift; self.kind = np.append(self.kind, ['share', 'share', 'share'])
        G_, H_, O_ = (.05, .07, .1, .14, .2, .28, .4), (.02, .05, .08, .12, .17, .25, .35), (.01, .02, .035, .05, .07, .1, .14); at, seen = (2, 3, 1), {}      # climbs to the best evidence
        while not (both or plain):
            for t in (tuple(x + y for x, y in zip(at, z)) for z in ((0, 0, 0), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))):
                if t not in seen and all(0 <= x < len(y) for x, y in zip(t, (G_, H_, O_))): seen[t] = self.solve(G_[t[0]], H_[t[1]], O_[t[2]])
            top = max(seen, key=seen.get)
            if top == at: both = G_[at[0]], H_[at[1]], O_[at[2]]
            at = top
        self.sd = both; self.best = self.solve(*(both or (1, 1, 1)))
    def matrix(self, F):
        X = np.zeros((len(F), len(self.names)))
        for i, x in enumerate(F):
            for k, v in x.items():
                if k in self.at: X[i, self.at[k]] = v
        return X
    def solve(self, g, h, o):
        sd = np.array([{'share': 1., 'pair': .7, 'first': .3, 'level': .35, 'all': g, 'tilt': h, 'one': o}[k] for k in self.kind]); L = 1 / sd ** 2; t = np.zeros(len(sd)); X, y = self.X, self.y
        for _ in range(12):
            p = 1 / (1 + np.exp(-X @ t)); H = (X * (p * (1 - p))[:, None]).T @ X + np.diag(L); d = np.linalg.solve(H, X.T @ (y - p) - L * t); t = t + d
            if abs(d).max() < 1e-5: break
        z = X @ t; self.raw, self.t, self.H = t, self.lift @ t, H
        return float((y * z - np.logaddexp(0, z)).sum() - .5 * (L * t * t).sum() + .5 * np.log(L).sum() - .5 * np.linalg.slogdet(H)[1])
    def loss(self, rows):
        X = self.matrix([features(self.G, r['a'], r['b'], r['da'], r['db'], r['num'], r['first'], '' if r['level'] == self.main else r['level']) for r in rows])
        z = X @ self.t; return np.logaddexp(0, z) - np.array([r['w'] == 0 for r in rows]) * z
    def draws(self, n, seed=1):
        return (self.raw + np.linalg.solve(np.linalg.cholesky(self.H).T, np.random.default_rng(seed).standard_normal((len(self.raw), n))).T) @ self.lift.T
    def table(self, T, pick):
        """The chance of the first deck of each pairing under each draw in T: (draws, pairings)."""
        D = list(self.G.DECKS); P = [(a, b) for i, a in enumerate(D) for b in D[i + 1:]]; g = pick['decks']
        X = self.matrix([features(self.G, a, b, g.get(a, {}), g.get(b, {}), pick['numbers']) for a, b in P]); return P, 1 / (1 + np.exp(-T @ X.T))


def told(P, p, D):
    m, s = p.mean(0), p.std(0); two = {**{x: (m[i], s[i]) for i, x in enumerate(P)}, **{x[::-1]: (1 - m[i], s[i]) for i, x in enumerate(P)}}
    print(' ' * 16 + ' '.join(f'{b[:10]:>10}' for b in D) + '    all')
    for a in D: print(f'{a:16}' + ' '.join(f'{two[a, b][0] * 100:4.0f} +-{two[a, b][1] * 196:<3.0f}' if a != b else '         -' for b in D) + f'  {100 * np.mean([two[a, b][0] for b in D if b != a]):5.1f}')
    off = abs(p - .5); print(f'worst pairing: {50 + 100 * abs(m - .5).max():.0f} to {50 - 100 * abs(m - .5).max():.0f} if the fit is right; {50 + 100 * off.max(1).mean():.0f} expected; all within 60 to 40: {100 * (off.max(1) < .1).mean():.0f} in 100; pairings beyond it: {(off > .1).sum(1).mean():.1f}')


def words(G, pick):
    out = [f"{d}: " + ', '.join(f'{n:+d} {c}' for c, n in sorted(x.items(), key=lambda y: -y[1])) for d, x in pick['decks'].items() if x]
    return '; '.join(out + [f'{k} {v} (was {G.NUMBERS[k][1]})' for k, v in pick['numbers'].items()]) or 'nothing'


def size(pick): return sum(n for x in pick['decks'].values() for n in x.values() if n > 0) + len(pick['numbers'])


class Side:
    """One table that shall be even: its fit, draws of it, and how much it counts."""
    def __init__(self, fit, T, weight):
        G, D = fit.G, list(fit.G.DECKS); P = [(a, b) for i, a in enumerate(D) for b in D[i + 1:]]; self.G, self.fit, self.T, self.weight = G, fit, T, weight; self.memo = {}; self.nil = np.zeros(len(T))
        self.idx = {d: [(i, 1 if a == d else -1, b if a == d else a) for i, (a, b) in enumerate(P) if d in (a, b)] for d in D}; self.base = np.stack([T[:, fit.at['pair', *p]] for p in P], 1)
    def eff(self, d, c, e):
        k = d, c, e
        if k not in self.memo: self.memo[k] = sum((self.T[:, self.fit.at[x]] for x in (('all', d, c), ('one', d, c, e)) if x in self.fit.at), self.nil) + (self.T[:, self.fit.at['tilt', d, c]] * AXIS[d][e] if ('tilt', d, c) in self.fit.at else 0)
        return self.memo[k]
    def part(self, d, delta, num):
        out = np.zeros_like(self.base)
        for i, s, e in self.idx[d]:
            for c, n in delta.items(): out[:, i] += s * n * self.eff(d, c, e)
            for k, v in num.items():
                have = self.G.DECKS[d].get(self.G.NUMBERS[k][0], 0); n = have + delta.get(self.G.NUMBERS[k][0], 0)
                if n: out[:, i] += s * n / max(1, have) * self.eff(d, (k, v), e)
        return out
    def score(self, parts):
        off = abs(1 / (1 + np.exp(-(self.base + sum(parts.values())))) - .5); return self.weight * (off.max(1).mean() + .3 * off.mean())


def search(sides, price, most, start, ban, seed, steps=15000):
    """Annealing over the changes; the worst pairing is taken in every draw, so what the fit is unsure of counts less."""
    fit = sides[0].fit; G, D = fit.G, list(fit.G.DECKS); rng = random.Random(seed)
    known = {(k[1], k[2]) for k in fit.names if k[0] == 'all'}
    R = {d: {c: r for c, r in reach(G, d).items() if c not in ban and (d, c) in known} for d in D}
    def part(d, delta, num): return [x.part(d, delta, num) for x in sides]
    def score(parts, decks, num): return sum(x.score({d: y[i] for d, y in parts.items()}) for i, x in enumerate(sides)) + price * (sum(n for y in decks.values() for n in y.values() if n > 0) + len(num))
    decks = {d: dict(start['decks'].get(d, {})) for d in D}; num = dict(start['numbers']); parts = {d: part(d, decks[d], num) for d in D}; now = score(parts, decks, num); best = now, decks, num
    nums = [k for k in G.NUMBERS if k not in ban]
    for step in range(steps):
        heat = .012 * (1 - step / steps) ** 2 + 1e-5; d = rng.choice(D); nd, nn = dict(decks[d]), num
        if nums and rng.random() < .2:
            k = rng.choice(nums); v = rng.choice(G.NUMBERS[k][1:]); nn = {x: y for x, y in num.items() if x != k}
            if v != G.NUMBERS[k][1]: nn[k] = v
            new = {x: part(x, decks[x], nn) for x in D if G.DECKS[x].get(G.NUMBERS[k][0], 0) + decks[x].get(G.NUMBERS[k][0], 0)}; nds = decks
        else:
            r = rng.random(); down = [c for c, (lo, hi) in R[d].items() if nd.get(c, 0) > lo]; up = [c for c, (lo, hi) in R[d].items() if nd.get(c, 0) < hi]
            if r < .35: down = [c for c in down if nd.get(c, 0) > 0] or down; up = [c for c in up if nd.get(c, 0) < 0] or up      # a swap taken back
            elif r < .5: up = [c for c in up if nd.get(c, 0) < 0] or up
            elif r < .65: down = [c for c in down if nd.get(c, 0) > 0] or down
            if not up or not down: continue
            a, b = rng.choice(down), rng.choice(up)
            if a == b: continue
            nd[a] = nd.get(a, 0) - 1; nd[b] = nd.get(b, 0) + 1; nd = {c: n for c, n in nd.items() if n}
            if sum(n for n in nd.values() if n > 0) > most: continue
            nds = {**decks, d: nd}; new = {d: part(d, nd, num)}
        np_ = {**parts, **new}; s = score(np_, nds, nn)
        if s < now or rng.random() < math.exp((now - s) / heat): decks, num, parts, now = nds, nn, np_, s
        if now < best[0]: best = now, decks, num
    return best[0], dict(decks={d: x for d, x in best[1].items() if x}, numbers=best[2])


if __name__ == '__main__':
    o = q.parse_args(); G = game(o.game); D = list(G.DECKS); rows = [r for p in o.rows for r in map(json.loads, open(p)) if 'err' not in r and r['w'] in (0, 1)]
    main = o.main or rows[0]['level']; every = rows; rows = [r for r in rows if r['level'] not in {x.partition('=')[0] for x in o.beside.split(',,')}]; levels = defaultdict(int)
    for r in rows: levels[r['level']] += 1
    print(len(rows), 'matches;', ', '.join(f"{n} of {l}{' (main)' if l == main else ''}" for l, n in levels.items()))
    like = None
    if o.like: like = Fit(G, [r for r in every if r['level'] == o.like], o.like); rows = [r for r in rows if r['level'] != o.like]
    fit = Fit(G, rows, main, like=like); T = fit.draws(400, o.seed); sd = np.linalg.inv(fit.H).diagonal() ** .5; print(f'a change is worth +-{25 * fit.sd[0]:.1f} points against all, +-{25 * fit.sd[1]:.1f} along the axis of its deck, +-{25 * fit.sd[2]:.1f} more against one deck (what the rows say of changes as a whole)'); like and print(f'of what a change is worth at {o.like}, {fit.raw[-3]:.2f} +-{1.96 * np.linalg.inv(fit.H)[-3, -3] ** .5:.2f} holds here (against all; along the axis {fit.raw[-2]:.2f} +-{1.96 * np.linalg.inv(fit.H)[-2, -2] ** .5:.2f}; against one deck {fit.raw[-1]:.2f} +-{1.96 * np.linalg.inv(fit.H)[-1, -1] ** .5:.2f}); evidence {fit.best:.1f}')
    if o.hold:
        cut = [i for i, r in enumerate(rows) if r['da'] or r['db'] or r['num']]; random.Random(3).shuffle(cut); tot = []
        for fold in range(5):
            out = set(cut[fold::5]); test = [rows[i] for i in sorted(out)]; train = [r for i, r in enumerate(rows) if i not in out]
            f = Fit(G, train, main, fit.sd, like=like); tot.append((Fit(G, train, main, plain=True).loss(test) - f.loss(test)))
        x = np.concatenate(tot); print(f'held back, each fifth in its turn ({len(x)}): the fit foretells better than the plain table by {1000 * x.mean():.1f} +-{1960 * x.std() / len(x) ** .5:.1f} thousandths of a unit a match')
    f = fit.at['first',]; print(f'who begins: {25 * fit.t[f]:+.1f} +-{49 * sd[f]:.1f}')
    if o.worth:
        for d in D:
            print(f'== {d}: worth of one more (points), against all | ' + ' | '.join(e for e in D if e != d)); w = []
            for k, i in fit.at.items():
                if k[:2] == ('all', d):
                    each = {e: T[:, i] + (T[:, fit.at['tilt', d, k[2]]] * AXIS[d][e] if ('tilt', d, k[2]) in fit.at else 0) + (T[:, fit.at['one', d, k[2], e]] if ('one', d, k[2], e) in fit.at else 0) for e in D if e != d}; mean = sum(each.values()) / len(each)
                    used = 25 * T[:, fit.at['tilt', d, k[2]]].mean(); w.append((25 * mean.mean(), f"   {k[2] if isinstance(k[2], str) else k[2][0] + ' ' + str(k[2][1]):26}{25 * mean.mean():+5.1f} +-{49 * mean.std():3.1f} [{used:+4.1f}] | " + ' | '.join(f'{25 * v.mean():+5.1f} +-{49 * v.std():3.1f}' for v in each.values())))
            for _, line in sorted(w, reverse=True): print(line)
    sides = [Side(fit, T, 1)]; besides = []
    for part in filter(None, o.beside.split(',,')):
        level, _, weight = part.partition('='); f2 = Fit(G, [r for r in every if r['level'] == level], level); T2 = f2.draws(200, o.seed); sides.append(Side(f2, T2, float(weight or .3))); besides.append((level, f2, T2))
    def tables(pick):
        told(*fit.table(T, pick), D)
        for level, f2, T2 in besides: print('   and at', level); told(*f2.table(T2, pick), D)
    if o.test:
        rows = [r for r in map(json.loads, open(o.test)) if 'err' not in r and r['w'] in (0, 1)]; plain = Fit(G, [r for r in every if r['level'] == main and not (r['da'] or r['db'] or r['num'])], main, plain=True); x = plain.loss(rows) - fit.loss(rows)
        print(f'\n{o.test}: {len(rows)} matches the fit has not seen; it foretells them better than the table of the served lists by {1000 * x.mean():.1f} +-{1960 * x.std() / len(x) ** .5:.1f} thousandths a match'); cell = {}
        for r in rows:
            a, b, da, db, w = (r['a'], r['b'], r['da'], r['db'], r['w'] == 0) if D.index(r['a']) < D.index(r['b']) else (r['b'], r['a'], r['db'], r['da'], r['w'] == 1); c = cell.setdefault((a, b, json.dumps([da, db, r['num']])), [0, 0]); c[0] += w; c[1] += 1
        for (a, b, k), (w, n) in sorted(cell.items(), key=lambda x: (D.index(x[0][0]), D.index(x[0][1]))):
            da, db, num = json.loads(k); P, p = fit.table(T, dict(decks={a: da, b: db}, numbers=num)); i = P.index((a, b)); s = 1 / (1 + math.exp(-plain.t[plain.at['pair', a, b]]))
            if n >= 10: print(f'  {a:16}{b:16}served {100 * s:3.0f}   foretold {100 * p[:, i].mean():3.0f} +-{196 * p[:, i].std():<3.0f} played {100 * w / n:3.0f} +-{196 * (w / n * (1 - w / n) / n) ** .5:<3.0f}of {n}')
    if o.near:
        start = json.load(open(o.near)); P, p = fit.table(T, start); out = []
        def value(pick): p = fit.table(T, pick)[1]; off = abs(p - .5); return off.max(1).mean() + .3 * off.mean(), p.mean(0)
        for d in D:
            R = reach(G, d); now = start['decks'].get(d, {})
            for x in R:
                for y in R:
                    for n in (1, 2):
                        z = {**now, x: now.get(x, 0) - n}; z[y] = z.get(y, 0) + n
                        if x != y and z[x] >= R[x][0] and z[y] <= R[y][1]: out.append((f'{d}: {n} {y} for {x}', *value(dict(decks={**start['decks'], d: {c: k for c, k in z.items() if k}}, numbers=start['numbers']))))
        for k, (card, *vals) in G.NUMBERS.items(): out += [(f'{k} {v}', *value(dict(decks=start['decks'], numbers={**start['numbers'], k: v}))) for v in vals if v != start['numbers'].get(k, vals[0])]
        now, mean = value(start); print('\nOne change more (the first number: points nearer to even as a whole; then the first deck\'s share in each pairing)'); print(' ' * 58 + ' '.join(''.join(w[0] for w in a.split())[:2] + ''.join(w[0].lower() for w in b.split())[:2] for a, b in P)); print(f"{'the pick':58}" + ' '.join(f'{100 * v:4.0f}' for v in mean))
        for name, v, m in sorted(out, key=lambda x: x[1])[:25]: print(f'{100 * (now - v):+5.2f}  {name:50} ' + ' '.join(f'{100 * v:4.0f}' for v in m))
    if o.show or not (o.pick or o.test or o.near): pick = json.load(open(o.show)) if o.show else dict(decks={}, numbers={}); print('\nThe table with', words(G, pick)); tables(pick)
    if o.pick:
        start = json.load(open(o.start)) if o.start else dict(decks={}, numbers={}); ban = set(filter(None, o.ban.split(',')))
        for price in sorted({.001, .002, .004, .008, .015, o.price}):
            s, pick = min((search(sides, price, o.most, st, ban, o.seed + k) for k, st in enumerate([start] * 3)), key=lambda x: x[0])
            print(f'\n#### price {price}: {size(pick)} changes: {words(G, pick)}'); tables(pick)
            if price == o.price: json.dump(pick, open(o.pick, 'w'), indent=1)
