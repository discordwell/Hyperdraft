"""LAB=old python gen.py FROM TO PROCS OUT   Hard against itself on the served decks with the table's clock: every turn's start, what was done in it and how it ended"""
import base, sys, json, random, time, multiprocessing as mp
from base import C, B, down, Patience
def one(k):
    D = list(C.decks()); a, b = D[k % 4], D[(k // 4) % 4]
    s = C.new_game(700000 + k, a, b); s.log = None
    bots = [B.make(B.HARD)(C.SEATS[i], random.Random(k * 2 + i)) for i in (0, 1)]; pat = Patience('hard')
    for x in bots: x.clock = pat
    turns, cur, last = [], None, -1; times = []
    while (who := C.to_move(s)) is not None:
        i, kind = who
        if kind != 'mulligan' and (cur is None or cur['turn'] != s.turn):
            if cur: cur['end'] = down(s)
            cur = dict(k=k, decks=[a, b], turn=s.turn, seat=s.active, start=down(s), moves=[]); turns.append(cur)
        if i != last: pat.begin(); last = i
        t = time.perf_counter(); m = bots[i].move(s); times.append(round(time.perf_counter() - t, 3))
        if kind != 'mulligan': cur['moves'].append([i, ' '.join(m)])
        C.do(s, m)
    cur['end'] = down(s)
    return dict(k=k, decks=[a, b], winner=s.winner, turns=turns, times=times)
if __name__ == '__main__':
    lo, hi, procs, out = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; t0 = time.time()
    with mp.Pool(procs, maxtasksperchild=20) as pool, open(out, 'a') as f:
        for n, r in enumerate(pool.imap_unordered(one, range(lo, hi))):
            f.write(json.dumps(r) + '\n'); f.flush()
            if n % 10 == 0: print(n, round(time.time() - t0), len(r['turns']), max(r['times']), flush=True)
            if time.time() - t0 > float(sys.argv[5]) if len(sys.argv) > 5 else False: pool.terminate(); break
