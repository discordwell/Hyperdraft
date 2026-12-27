import sys; sys.path.insert(0,'.')
import tests.table.test_mtg_cards as T
from src.ai.mtg.port import PORT
A=PORT.apply
def ap(g,m):
    n=len(g.state.event_log); r=A(g,m); print('  ',m.label,'|',[(e.type.name,str(e.source)[:8]) for e in g.state.event_log[n:]][:12]); return r
class P2:
    apply=staticmethod(ap); legal=staticmethod(PORT.legal); decision=staticmethod(PORT.decision)
T.PORT=P2
name=sys.argv[1]
for n in map(int,sys.argv[2:]):
    print('seed',n); got=T.play(name,n); print(len(got))
