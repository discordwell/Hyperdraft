import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
match = table({"board": ["Mountain"]*4, "hand":["Iroh's Demonstration"]}, {"board": ["Badgermole Cub", "Llanowar Elves", "Formidable Speaker","Island","Island"],"hand":["Negate"]})
for m in match.legal():
    if m.kind=='cast': print(m.label, m.modes, m.targets)
m=[m for m in match.legal() if m.kind=='cast' and m.targets][0]
p=match.preview(m.id); print(p.get('ok'),p.get('sure'), [p['board']['cards'][i]['name'] for i in p['board']['foe']['graveyard']])
match.move(m.id, match.last if hasattr(match,'last') else None) if False else do(match, m.label)
for s in match.steps[-4:]: print(s.kind, s.label, s.targets, [ (i['name'],i['targets'],i['text']) for i in s.board['stack']])
