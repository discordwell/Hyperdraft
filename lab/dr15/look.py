# look.py <match> <from> <to>: the log lines and, at each bot decision asked for, the position in words
import sys, json, os
sys.path.insert(0, os.environ.get('TREE', '~/wt/draft'))
from src.table.store import _setup
from src.table.match import Match
from src.engine import draft_core as D
d = json.load(open(f'~/lab/dr15/kept/{sys.argv[1]}.json')); S = _setup(d); log = d['log']
print(S.decks, len(log), {k: v for k, v in d.items() if k not in ('log',)} if len(sys.argv) > 4 else '')
a, b = int(sys.argv[2]), int(sys.argv[3])
def show(g):
    vw = D.view(g)
    print('  life', g.life, 'turn', g.turn, 'active', g.active, 'step', g.step, 'hands', [[g.obj[i].card.name for i in h] for h in g.hand])
    for s in (0, 1):
        print('   seat', s, 'lands', sum(1 for i in g.bf if g.obj[i].ctl == s and g.obj[i].card.land), 'untapped', sum(1 for i in g.bf if g.obj[i].ctl == s and g.obj[i].card.land and not g.obj[i].tapped))
        for i in g.bf:
            o = g.obj[i]
            if o.ctl == s and not o.card.land:
                v = vw.get(i)
                print('     ', i, o.card.name, (v.p, v.t - o.dmg, sorted(v.kw)) if v and o.card.creature or v else '', 'tapped' if o.tapped else '', o.marks or '', o.plus or '')
m = Match.replay('x', S, log[:a])
show(m.game.g)
for k in range(a, b):
    print(k, json.dumps(log[k])[:220])
