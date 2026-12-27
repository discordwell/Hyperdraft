"""say.py <match> <from> <to>: what happened, and the position before <from> in words (the bot's side)."""
import sys, json
sys.path.insert(0, '~/wt/clankers')
from src.table.store import _setup
from src.table.match import Match
d = json.load(open(f'~/lab/clankers15/{sys.argv[1]}.json')); S = _setup(d); log = d['log']
a, b = int(sys.argv[2]), int(sys.argv[3])
print(S)
m = Match.replay('x', S, log[:a]); g = m.game; s = g.state
from src.engine import clankers_core as C
def show(s):
    print('turn', s.turn, 'active', s.active, 'phase', s.phase, 'fought', s.fought, 'sent', s.sent)
    for i in (0, 1):
        x = s.seats[i]
        print(i, x.core.name, 'life', x.life, 'compute', x.compute, 'programs', x.programs, 'hand', [(h, s.names[h].name) for h in x.hand], 'lib', len(x.lib), 'machines', [m.card.name for m in x.machines])
        for r, p in zip(x.floor, C.powers(s, i)):
            print('    ', r.id, C.name_of(s, r), f'{p}/{C.body(r)} dmg {r.dmg}', 'ready' if r.ready else 'exh', 'stuck' if r.stuck else '', 'fresh' if r.fresh else '', [f'{q.id} {q.card.name} {q.card.power+q.plus}/{q.body}' for q in r.parts])
    print('yard', [(p.id, p.card.name) for p in s.yard])
show(s)
for k in range(a, b):
    print(k, log[k])
