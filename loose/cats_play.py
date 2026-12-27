import sys,contextlib,io,time
sys.path.insert(0,'~/wt/cats')
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.match import Match
    from src.table.game import Setup, table_game
import json
g=table_game('cats')
m=Match('0'*16,Setup('cats',("Couch Empire","Shadow Cats"),0,'regular',3))
import random
r=random.Random(0)
while m.ended is None:
    while m.foe_step(): print('  foe:',m.steps[-1].label, m.steps[-1].beats[:3])
    if m.ended: break
    a=r.choice(m.legal()); p=m.preview(a.id); print('you:',a.label,a.chance); print(m.act(a.id), 'undo:',m.undo_refusal)
print(m.ended, json.dumps(m.board())[:1500]); print(m.faults)
