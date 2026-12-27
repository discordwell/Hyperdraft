"""why.py <match> <index> <seconds> <seed>: the plans it found, with their worth and how they fared."""
import sys, json, os, time, random
sys.path.insert(0, os.environ.get('TREE', '~/wt/clankers'))
from src.table.store import _setup
from src.table.match import Match
from src.ai.clankers import bot as B
from src.engine import clankers_core as C
d = json.load(open(f'~/lab/clankers15/{sys.argv[1]}.json')); S = _setup(d); log = d['log']; k = int(sys.argv[2]); sec = float(sys.argv[3]); seed = int(sys.argv[4])
m = Match.replay('x', S, log[:k]); s = C.clone(m.game.state); me = C.to_move(s)[0]
b = B.Bot(C.SEATS[me], B.HARD, random.Random(seed * 31 + 3))
if sec:
    t0 = time.process_time(); b.clock = lambda: (time.process_time() - t0) * 2.5 / sec
def words(moves):
    w = C.clone(s); out = []
    for x in moves:
        mv = B.parse(x)
        if w.phase == 'block':
            C.do(w, ('hold',))
        if mv not in C.moves(w): out.append('?' + x); continue
        out.append(C.label(w, mv).replace('Subroutine ', '').replace('Containment ', '').replace(' to attack', '')); C.do(w, mv)
    return ' | '.join(out)
orig, un = b._best, b._unlike
def best(st, found):
    print(len(found), 'plans; time so far', round(b._now(), 2))
    for n, mv in found[:14]: print('  %7.1f' % n, words(mv))
    keep = {}
    def unlike(*a):
        r = un(*a); keep['t'] = list(r); return r
    b._unlike = unlike
    r = orig(st, found)
    print('tried:')
    for x in sorted(keep.get('t', []), key=lambda x: -x.won / x.tries): print('  %5.3f of %4.0f' % (x.won / x.tries, x.tries), words(x.moves))
    print('chosen:', words(r)); return r
b._best = best
b.move(s)
