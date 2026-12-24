import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import table, do
m=table({"board":["Island"]*7+["Mountain","Plains"],"hand":["Jeskai Revelation"],"library":["Shock","Negate"]*8},{"board":["Llanowar Elves","Grizzly Bears"]})
print([a.label for a in m.legal() if 'Rev' in a.label][:4])
n=len(m.steps)
do(m,[a.label for a in m.legal() if 'Rev' in a.label][0])
while m.board()['ask']['kind']!='main': 
    l=[a.label for a in m.legal() if not a.disabled_reason]; print(l[:6]); do(m,l[0])
prev=m.steps[n-1].board
for s in m.steps[n:]:
    print(s.by,s.kind,'|',s.label,'|',s.source,s.targets,s.beats,m.rules.changes(prev,s.board),len(s.board['stack']),s.board['you']['graveyard']); prev=s.board
