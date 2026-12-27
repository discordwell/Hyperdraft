"""ask.py <match> <k> [n]: Hard asked n times what it does after the first k moves of the match, with its best plans and what they were held to be worth."""
import sys, json, os, random, collections
sys.path.insert(0, os.environ.get('TREE', '~/wt/clankers'))
from src.table.store import _setup
from src.table.match import Match
from src.engine import clankers_core as C
from src.ai.clankers import bot as N
from src.table.patience import Patience
def at(match, k):
    d = json.load(open(f'~/lab/critic14/cl2/ids/{match}.json')); m = Match.replay('x', _setup(d), d['log'][:k]); return m.game.state, d['log']
def show(s):
    for i, q in enumerate(s.seats):
        print(('* ' if i == s.active else '  ') + q.core.name, 'life', q.life, 'compute', q.compute, 'hand', [s.names[x].name for x in q.hand])
        for r, p in zip(q.floor, C.powers(s, i)): print('     ', r.id, r.card.name, f'{p}/{C.body(r)}', 'ready' if r.ready else 'tired', 'fresh' if r.fresh else '', [f'{x.id} {x.card.name}' for x in r.parts])
        print('      machines', [m.card.name for m in q.machines])
    print('  yard', [f'{p.id} {p.card.name}' for p in s.yard], 'turn', s.turn, s.phase, 'sent', s.sent)
if __name__ == '__main__':
    s, log = at(sys.argv[1], int(sys.argv[2])); s.log = None; show(s); i = C.to_move(s)[0]; print('played:', log[int(sys.argv[2]):int(sys.argv[2]) + 6])
    for n in range(int(sys.argv[3]) if len(sys.argv) > 3 else 3):
        b = N.Bot(N.SEATS[i], N.HARD, random.Random(n)); b.clock = Patience('hard') if os.environ.get('CLOCK') else None
        if b.clock: b.clock.begin()
        was = N.Bot._best
        def best(self, st, found):
            alive = self._unlike(st, found); got = was(self, st, found)
            if self is b: print(' searched', len(found), 'plans; the eight:'); [print(f'     {w:.2f} {" | ".join(mv)}') for w, mv in found[:5]]
            return got
        N.Bot._best = best
        m = b.move(C.clone(s)); N.Bot._best = was; print(n, '->', ' '.join(m), '|', ' | '.join(b.plan))
