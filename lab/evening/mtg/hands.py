import json,sys
sys.path.insert(0,'~/wt/evening')
from src.table.store import _setup
from src.table.match import Match
from src.ai.mtg.bot import _hand
rec=json.load(open(sys.argv[1])); s=_setup(rec); log=rec['log']; upto=[int(x) for x in sys.argv[2:]]
if not upto: print(list(enumerate(log)))
for n in upto:
    m=Match.replay('x'*16,s,log[:n]); g=m.game; bot=[p for p in g.state.players][1-s.you]
    st=g.state; print(n,log[n] if n<len(log) else '', 'turn',g.turn_manager.turn_number,g.turn_manager.phase,'mover',m.mover,'HAND',[(st.objects[o].name,st.objects[o].characteristics.mana_cost) for o in _hand(g,bot)],'LANDS',[(st.objects[o].name,st.objects[o].state.tapped,sorted(st.objects[o].characteristics.subtypes)) for o in st.zones['battlefield'].objects if st.objects[o].controller==bot])
