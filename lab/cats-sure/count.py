"""count.py MATCHES.jsonl OUT.jsonl PART OF FROM_ROUND [ROOM]   every decision of the last rounds where a sure win, or the way out of a sure loss, can be thrown away."""
import sys, json, time
sys.path.insert(0, '~/wt/cats'); sys.path.insert(0, '~/lab/cats-sure')
from src.ai.cats import registry as R
from src.engine import cat_house as E
import exact
src, out, part, of, first = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6])
room = int(sys.argv[6]) if len(sys.argv) > 6 else None
f = open(out, 'w')
seen = full = 0; slow = 0.0
for i, line in enumerate(open(src)):
    if i % of != part: continue
    m = json.loads(line)
    h = R.build_match(m['seed'], m['a'], m['b'], lambda s: None, lambda s: None).game
    for ply, mv in enumerate(m['moves']):
        me = E.to_move(h); legal = E.legal(h)
        if h.round >= first and len(legal) > 1:
            seen += 1
            t = time.time()
            s = exact.Sure(me, room)
            try: sure = s.moves(h)
            except exact.Full: sure, full = None, full + 1
            t1 = time.time()
            alive = exact.alive_moves(h, me) if h.round >= 8 else None
            t2 = time.time()
            slow = max(slow, t2 - t)
            f.write(json.dumps({'match': i, 'ply': ply, 'round': h.round, 'phase': h.phase, 'me': me, 'move': mv, 'legal': legal, 'sure': sure,
                                'alive': alive, 'n': s.n, 't': [round(t1 - t, 3), round(t2 - t1, 3)],
                                'result': (m['score'][me] > m['score'][1 - me]) - (m['score'][me] < m['score'][1 - me])}) + '\n'); f.flush()
        E.play(h, mv)
print(seen, 'decisions', full, 'too large', round(slow, 1), 's the longest')
