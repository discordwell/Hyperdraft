"""deaths.py OUT NODES PROCS file...   for each turn that ended: was a death in sight at its start or left at its end, and was there a way out"""
import base, sys, json, time
from base import *
import multiprocessing as mp
def one(a):
    m, nodes = a; out = []
    for seat, t, start, did, before, end in turns(m):
        c0 = time.process_time()
        if end.over and end.winner == seat: continue
        eyes = W.Eyes(start)
        idle = eyes.dies(eyes.world, nodes)
        if did[-1] == END: last = W.Eyes(before); left = last.dies(last.world, nodes)
        else: left = True  # it lost in its own turn
        way = win = None
        if idle or left:
            win = eyes.winning(nodes)
            if not win:
                w = eyes.ways_out(eyes.world, nodes, 1); way = w[0] if w else None
        out.append(dict(seed=m['seed'], da=m['da'], db=m['db'], turn=t, seat=seat, idle=idle, left=left, win=bool(win), way=[tuple(x) for x in way] if way else None,
                        did=[tuple(x) for x in did], w=m['w'], end=m['turn'], ms=round(1000 * (time.process_time() - c0))))
    return out
if __name__ == '__main__':
    out, nodes, procs, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
    n = can = left = none = lost = 0; ms = []; t0 = time.time()
    with mp.Pool(procs) as p, open(out, 'w') as fo:
        for r in p.imap_unordered(one, ((m, nodes) for m in matches(*files)), 2):
            for x in r:
                n += 1; ms.append(x['ms'])
                if x['idle'] or x['left']:
                    fo.write(json.dumps(x) + '\n'); fo.flush()
                    if x['win']: continue
                    if x['way']: can += 1; left += x['left']; lost += x['left'] and x['end'] == x['turn'] + 1 and x['w'] == 1 - x['seat']
                    else: none += 1
    ms.sort()
    print(f"{n} turns not won; a death in sight that could be stopped in {can}, stopped {can-left}, left standing {left} ({lost} of them lost at once); no way out found {none}; ms median {ms[n//2]} 99th {ms[n*99//100]} most {ms[-1]}; {time.time()-t0:.0f}s")
