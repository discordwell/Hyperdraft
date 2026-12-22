"""count.py OUT NODES PROCS file...   for each turn: is there a sure win, was it won"""
import base, sys, json, time, random
from base import *
import multiprocessing as mp
def one(a):
    m, nodes = a; out = []
    for seat, t, start, did, before, end in turns(m):
        c0 = time.process_time(); e = W.Eyes(start); far = W.Search(seat, e.traps, 9**9).far(e.world); line = e.winning(nodes); c = time.process_time() - c0
        won = end.over and end.winner == seat
        if line or won: out.append(dict(seed=m['seed'], da=m['da'], db=m['db'], turn=t, seat=seat, won=won, line=[tuple(x) for x in line] if line else None, far=far, looked=e.looked, ms=round(c * 1000), did=[tuple(x) for x in did]))
        else: out.append(dict(far=far, looked=e.looked, ms=round(c * 1000)))
    return out
if __name__ == '__main__':
    out, nodes, procs, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
    n = sure = taken = other = 0; ms = []; F = []
    t0 = time.time()
    with mp.Pool(procs) as p, open(out, 'w') as fo:
        for r in p.imap_unordered(one, ((m, nodes) for m in matches(*files)), 2):
            for x in r:
                n += 1; ms.append(x['ms']); F.append((x['far'], x.get('line') is not None, x['looked']))
                if 'turn' in x:
                    fo.write(json.dumps(x) + '\n')
                    sure += x['line'] is not None; taken += x['line'] is not None and x['won']; other += x['line'] is None
    ms.sort()
    print(f"{n} turns, sure win in {sure}, taken {taken}; won without a sure one {other}; ms median {ms[n//2]} 90th {ms[n*9//10]} 99th {ms[n*99//100]} most {ms[-1]}; {time.time()-t0:.0f}s")
    print('far at the start: turns, wins, positions a turn')
    for lo in range(-20, 41, 4):
        r = [f for f in F if (lo == -20 or f[0] >= lo) and (lo == 40 or f[0] < lo + 4)]
        if r: print(f"  {lo:4}.. {len(r):5} {sum(f[1] for f in r):4} {sum(f[2] for f in r) // len(r):7}")
