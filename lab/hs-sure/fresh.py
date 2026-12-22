"""fresh.py OUT NODES PROCS N FILE   both counts on matches of two levels, by level"""
import base, sys, json, time
from base import *
import multiprocessing as mp
def one(a):
    m, nodes = a; out = []
    for seat, t, start, did, before, end in turns(m):
        lv = m['A'] if seat == 0 else m['B']; won = end.over and end.winner == seat
        eyes = W.Eyes(start); line = eyes.winning(nodes)
        r = dict(seed=m['seed'], A=m['A'], turn=t, lv=lv, sure=line is not None, won=won)
        if line is None and not won:
            idle = eyes.dies(eyes.world, nodes // 4)
            if did[-1] == END: last = W.Eyes(before); left = last.dies(last.world, nodes // 4)
            else: left = True
            way = eyes.ways_out(eyes.world, nodes, 1) if idle or left else []
            r.update(idle=idle, left=left, way=bool(way), lost=left and m['turn'] == t + 1 and m['w'] == 1 - seat)
        out.append(r)
    return out
if __name__ == '__main__':
    out, nodes, procs, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
    R = []
    with mp.Pool(procs) as p, open(out, 'w') as fo:
        for r in p.imap_unordered(one, [(m, nodes) for m in list(matches(sys.argv[5]))[:n]], 2):
            for x in r: R.append(x); fo.write(json.dumps(x) + '\n')
    for lv in sorted({x['lv'] for x in R}):
        r = [x for x in R if x['lv'] == lv]; s = [x for x in r if x['sure']]; d = [x for x in r if x.get('way')]
        print(f"{lv:12} {len(r)} turns; sure wins {sum(x['won'] for x in s)} of {len(s)}; won without {sum(x['won'] and not x['sure'] for x in r)}; deaths stopped {sum(not x['left'] for x in d)} of {len(d)}, lost at once {sum(x['lost'] for x in d)}; no way out {sum(bool(x.get('idle') or x.get('left')) and not x.get('way') for x in r)}")
