import sys; sys.path[:0]=['~/wt/mend2-draft','~/wt/mend2-draft/scripts/table']
import foretold as F
from src.ai.mtg import port as P
seed=int(sys.argv[1])
real=P.PORT.apply
def told(game,a):
    st=game.state; n=len(st.event_log); r=real(game,a)
    L.append((a.kind,a.id[:90],a.label if hasattr(a,'label') else '',[ (e.type.name,e.payload.get('amount'),getattr(st.objects.get(e.source),'name',None)) for e in st.event_log[n:] if e.type.name in('LIFE_CHANGE','DAMAGE')]))
    del L[:-14]
    return r
L=[]
type(P.PORT).apply=lambda self,g,a: told(g,a)
_=real
for s,came in F.mtg(seed,'regular'):
    w=s.against(*came)
    if w and s.view!='attack that was blocked':
        print(s.view,w,s.fight['result']); print(*L,sep='\n')
