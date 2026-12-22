import sys,json; sys.path.insert(0,'.')
from tests.table.mtg_table import *
from src.ai.mtg.stops import step_name
F=json.load(open('/tmp/m/bl.json'))
class Does(Passer):
    def decide(self, game, d, port):
        if d.kind == 'attack': return max(port.legal(game, d), key=lambda a: len(a.attackers))
        a=super().decide(game, d, port); print('  foe',d.kind,a.label); return a
m=table(F['you'],F['foe'],active='foe',bot=lambda:Does([]))
for i in range(6):
    g=m.game; print(i,step_name(g),g.turn_manager.phase, len(m.steps), g.state.turn_number, 'cursor', P._cursor(g)['seg'], P._cursor(g)['window'])
    a=next(x for x in m.legal() if x.label.startswith(('Go on','No bl'))); print(a.id,a.label, m.act(a.id), m.now.mover)
    while m.foe_step(): pass
