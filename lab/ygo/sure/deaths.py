"""deaths.py GAMES OUT NODES TRIES   every turn: is it lost next turn to what lies open, when it ends at once and as the bot ended it, and is there a line that is not"""
import sys, collections; sys.path.insert(0, __file__.rsplit('/', 1)[0]); a = sys.argv[1:]; sys.argv = ['x', 'none']
from lab import *
from src.ai.yugioh import win as W
from show import say
N, TRIES = int(a[2]), int(a[3])
def lost(d, me):
    world, hidden, pool = W.veiled(d, me); n = W.handed_over(world)
    return n is not None and W.losing(n, hidden, N)
def look(r):
    out = []; n = 0; start = None
    for i, (d, m) in enumerate(replay(r)):
        if m[0] == 'answer' and d.ask.seat != d.active and start is not None: start = (start[0], None, d.turn)  # their hidden card came up: what could be done is looked at from here
        if d.ask.kind != 'main': continue
        me = d.active
        if start is None or start[2] != d.turn: start = (i, d.copy(), d.turn); n += 1
        elif start[1] is None: start = (i, d.copy(), d.turn)
        if m[0] != 'end': continue
        i0, s, _ = start; t = time.perf_counter(); idle, end = lost(s, me), lost(d, me)
        if not (idle or end): continue
        line = W.saving(s, TRIES, N)
        out.append(dict(d=r['d'], seed=r['seed'], turn=d.turn, i=i0, me=me, idle=idle, end=end, line=None if line is None else [say(s, x) for x in line], secs=round(time.perf_counter() - t, 2), died=r['won'] == 1 - me and r['turns'] == d.turn + 1))
    return n, out
if __name__ == '__main__':
    rs = [json.loads(l) for l in open(a[0])]; t = time.time()
    with Pool(PROCS) as p: got = p.map(look, rs, chunksize=2)
    rows = [x for _, o in got for x in o]; json.dump(rows, open(a[1], 'w'))
    end = [x for x in rows if x['end']]; can = [x for x in rows if x['line'] is not None or not x['end']]
    print('matches', len(rs), 'turns', sum(x for x, _ in got), 'lost to what lies open if it ends at once', sum(x['idle'] for x in rows), '| as the bot ended it', len(end), 'of those died next turn', sum(x['died'] for x in end),
          '| turns with a way out', len(can), 'taken', sum(not x['end'] for x in can), 'secs', round(time.time() - t), 'slowest', max(x['secs'] for x in rows))
    for x in end:
        print('LEFT' if x['line'] is not None else 'no way out', x['d'], x['seed'], 'turn', x['turn'], 'idle too' if x['idle'] else 'ONLY AFTER ITS MOVES', 'died' if x['died'] else '', x['line'])
