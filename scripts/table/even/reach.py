"""reach.py OUT.jsonl [--swaps 0:1,2:2,4:3,6:2 --flip .33 --hold "The Deep End,.." (many changes at once, as cloud.py draws them)] [--level regular] [--n 3000] [--seed 1] [--centre PICK.json] [--deck "Quick Money"] [--procs 6]
How much a turn could take, whoever sits there: from the start of each of its own first five turns in played matches, a wide search for the most Capital, with the cards
as they really lie. That is more than anybody can know, and near what somebody reaches who draws first and then decides. The other side blocks as the bots do."""
import argparse, json, multiprocessing as mp, os, random, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import finance as G
from src.engine import finance_core as C
from src.ai.finance import search as S
from src.ai.finance.win import look
import cloud

q = argparse.ArgumentParser(); q.add_argument('out')
for k, v in dict(level='regular', n=3000, seed=1, centre='', deck='', procs=6, swaps='', flip=0., hold='', secs=500., width=24, nodes=2500, own=5).items(): q.add_argument('--' + k, type=type(v), default=v)


def promise(f, me, start):
    s, foe = f.seats[me], f.seats[1 - me]; v = 1.0 * (start - foe.capital)
    walls = sum(not p.spent and 'no block' not in p.now_words for p in foe.floor)
    ready = sorted((f.attack(p) for p in s.floor if f.can_attack(p)), reverse=True)
    if not f.fought: v += .8 * sum(ready[walls:]) + .25 * sum(ready[:walls])
    else: v += .25 * sum(ready)
    return v + .45 * s.cash + .8 * len(s.hand) + .3 * sum(f.room(p) for p in s.floor) + .12 * sum(f.attack(p) for p in s.floor)


def best(f, me, width, nodes):
    """(least Capital the other side is left with, orders played, traders lost) over the lines looked at; 0: it is won."""
    f = f.copy(); start = f.seats[1 - me].capital; beam = [(f, 0)]; seen = {look(f, me)}; top = (start, 0)
    while beam and nodes > 0:
        grown = []
        for g, k in beam:
            for step in S.steps(g, me):
                if nodes <= 0: break
                nodes -= 1; h = g.copy()
                if not S.take(h, step): continue
                if h.winner is not None:
                    if h.winner == me: return 0, h.seats[me].orders
                    continue
                if h.active != me: continue
                key = look(h, me)
                if key in seen: continue
                seen.add(key); left = h.seats[1 - me].capital
                if left < top[0]: top = left, h.seats[me].orders
                grown.append((promise(h, me, start), len(grown), h))
        grown.sort(key=lambda x: (-x[0], x[1])); beam = [(h, 0) for _, _, h in grown[:width]]
    return top


def one(j):
    o, r = j
    f = C.new_floor(r['seed'], tuple([C.CARDS[c] for c, n in cloud.listed(G, r[x], r['d' + x]).items() for _ in range(n)] for x in 'ab'), r['first'])
    kinds = o.level.split('/'); ms = [G.mind(kinds[i % len(kinds)], i, r['seed'] * 2 + 1 + i) for i in (0, 1)]; now = 0; got = []; k = 0
    won = None
    for k_, (card, served, *_) in G.NUMBERS.items():
        name, make = G.FIELD.get(k_, (k_.split()[-1].lower(), lambda n: n)); setattr(C.CARDS[card], name, make(r['num'][k_]) if k_ in r['num'] else G.AS_SERVED[k_])
    took = []; at = None
    while f.winner is None and f.turn < 120 and k < 3000:
        i = C.to_move(f); k += 1
        if f.turn != now and at: took.append([*at, max(0, f.seats[1 - at[0]].capital)])
        if f.phase == 'main' and f.turn != now and f.ask is None:
            at = [f.active, (f.turn + 1) // 2, f.seats[1 - f.active].capital]
            now = f.turn
            if now <= 2 * o.own and (not o.deck or o.deck == r['ab'[f.active]]):
                had = f.seats[1 - f.active].capital; left, orders = best(f, f.active, o.width, o.nodes); got.append([f.active, (now + 1) // 2, had, max(0, left), orders])
        C.apply(f, ms[i].move(f)); f.log = None
    took.append([*at, max(0, f.seats[1 - at[0]].capital)])
    return {**r, 'w': f.winner, 'turn': f.turn, 'got': got, 'took': took}


def page(rows):
    from ends import sh
    D = list(G.DECKS); print(len(rows), 'matches'); print(f"{'':14}{'matches':>8}  could win from 24 or more by its own 3rd, 4th, 5th turn  |  could take 20 or more by its 3rd, 4th, 5th | most it could take in turn 2, 3, 4, 5 (mean)")
    for d in D:
        mine = [[(t, had, left, k) for s, t, had, left, k in r['got'] if s == i] for r in rows for i in (0, 1) if r['ab'[i]] == d]; n = len(mine)
        if not any(mine): continue
        win = [sum(any(t <= T and left == 0 and had >= 24 for t, had, left, _ in m) for m in mine) for T in (3, 4, 5)]; big = [sum(any(t <= T and had - left >= 20 for t, had, left, _ in m) for m in mine) for T in (3, 4, 5)]
        mean = [[had - left for m in mine for t, had, left, _ in m if t == T] for T in (2, 3, 4, 5)]
        print(f'{d:14}{n:8}  ' + ' '.join(sh(k, n) for k in win) + '  |  ' + ' '.join(sh(k, n) for k in big) + '  |  ' + ' '.join(f'{sum(x) / max(1, len(x)):5.1f}' for x in mean))


if __name__ == '__main__':
    o = q.parse_args(); centre = json.load(open(o.centre)) if o.centre else dict(decks={}, numbers={}); o.plain, o.swaps = not o.swaps, o.swaps or '0:1'
    P = [(p, n) for p, n in cloud.pairs(G) if not o.deck or o.deck in p]
    jobs = []
    for r in cloud.jobs(G, o, P, centre):
        if len(jobs) >= o.n: break
        jobs.append((o, r))
    until = time.time() + o.secs; rows = []
    with mp.get_context('fork').Pool(o.procs, maxtasksperchild=50) as p, open(o.out, 'w') as fo:
        for r in p.imap_unordered(one, jobs):
            rows.append(r); fo.write(json.dumps(r) + '\n'); fo.flush()
            if time.time() > until: p.terminate(); break
    page(rows)
