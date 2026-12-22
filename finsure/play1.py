"""play1.py SNAP COUNT MATCHES seed turn LEVEL [t]: one turn played by a bot, told in words"""
import sys, time
from one import at, see, C, X
from again import fz, make, PORT, move_of
from src.ai.finance.port import label, names
f, r, m = at(sys.argv[3], sys.argv[2], int(sys.argv[4]), int(sys.argv[5])); me = r['seat']; turn = f.turn
t = int(sys.argv[7]) if len(sys.argv) > 7 else 0
see.show(f, me); print('sure', r['sure'] and see.said(f, fz(r['sure']), me)[:600]); print('stop', r.get('stop') and see.said(f, fz(r['stop']), me)[:600])
bots = [make(sys.argv[6] if i == me else 'hard:sure=0', i, 99 * t + i + r['seed']) for i in (0, 1)]
bots[me].clock.begin()
while f.winner is None and f.turn == turn:
    i = C.to_move(f)
    if i != me: bots[i].clock.begin()
    u = time.process_time(); mv = move_of(bots[i].decide(f, PORT.decision(f), PORT).id); u = time.process_time() - u
    print('   ', 'THEY' if i != me else '', label(f, i, mv, names(f, i)), f'{u*1000:.0f} ms'); C.apply(f, mv)
see.show(f, me); print('won', f.winner == me, 'dead', (lambda d: d and (see.said(f, d, 1 - me) if d != ['over'] else d))(X.doomed(f, me, 20000)))
