"""LAB=n7 python again.py MATCHES COUNTED OUT PROCS TRIES [LEVEL]   the turns that began with a sure win, or whose end was dead or threatened: played again by this build's Hard, judged as the counter does"""
import base, sys, json, time, random, multiprocessing as mp
from base import *
from src.ai.clankers import exact as X
LV = sys.argv[6].upper() if len(sys.argv) > 6 else 'HARD'
def one(a):
    u, r, n = a; me = u['seat']; out = []
    for j in range(n):
        s = up(u['start']); pat = Patience(LV.lower()); bots = [B.make(getattr(B, LV if i == me else 'HARD'))(C.SEATS[i], random.Random(9000 * j + u['k'] * 40 + u['turn'] + i)) for i in (0, 1)]
        for b in bots: b.clock = pat
        last, ts, turn, mv = -1, [], s.turn, []
        while (who := C.to_move(s)) is not None and s.turn == turn:
            if who[0] != last: pat.begin(); last = who[0]
            t = time.perf_counter(); m = bots[who[0]].move(s)
            if who[0] == me: ts.append(round(time.perf_counter() - t, 3)); mv.append(' '.join(m))
            C.do(s, m)
        won = s.phase == 'over' and s.winner == me; dead = None
        if not won and r['win'] is None:
            foe = X.Exact(1 - me, 30000); dead = ['at once'] if s.phase == 'over' else foe.solve(X.sight(s, me))
        out.append(dict(won=won, dead=dead, ts=ts, mv=mv))
    return dict(k=u['k'], turn=u['turn'], kind='win' if r['win'] is not None else 'death', deck=r['decks'][me], far=len(r['win'] or ()), out=out)
if __name__ == '__main__':
    R = {(r['k'], r['turn']): r for l in open(sys.argv[2]) for r in [json.loads(l)] if r['win'] is not None or r.get('stop')}
    J = [(u, R[u['k'], u['turn']], int(sys.argv[5])) for l in open(sys.argv[1]) for u in json.loads(l)['turns'] if (u['k'], u['turn']) in R]
    t0 = time.time(); A = []
    with mp.Pool(int(sys.argv[4]), maxtasksperchild=20) as pool, open(sys.argv[3], 'w') as f:
        for r in pool.imap_unordered(one, J): f.write(json.dumps(r) + '\n'); f.flush(); A.append(r)
    for kind in ('win', 'death'):
        Q = [r for r in A if r['kind'] == kind]; T = sorted(t for r in Q for o in r['out'] for t in o['ts']); n = sum(len(r['out']) for r in Q)
        good = lambda o: o['won'] or (kind == 'death' and not o['dead'])
        print(LV, kind, len(Q), 'turns; taken', sum(good(o) for r in Q for o in r['out']), 'of', n, '| missed at least once', sum(not all(map(good, r['out'])) for r in Q), '| move time p50', T[len(T) // 2], 'p99', T[len(T) * 99 // 100], 'max', T[-1], round(time.time() - t0))
        for r in Q:
            bad = [o for o in r['out'] if not good(o)]
            if bad: print('   ', r['k'], r['turn'], r['deck'], r['far'], len(bad), 'of', len(r['out']), bad[0]['mv'], '| by', bad[0]['dead'])
