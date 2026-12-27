import sys,json; sys.path.insert(0,'~/wt/mend2-cats')
from src.table.store import _setup
from src.table.match import Match
d=json.load(open('/tmp/hd-table-8977/099360577be5491b.json')); S=_setup(d); log=d['log']
m=Match.replay('x',S,log[:34]); st=m.game.state
print([a for a in dir(st) if not a.startswith('_')])
print(st.names if not callable(st.names) else '')
p=st.seats[0]; print([(c, st.names[c] if hasattr(st.names,'__getitem__') else c) for c in p.hand])
d2=json.load(open('~/wt/mend2-cats/src/table/games/clankers.py')) if False else None
