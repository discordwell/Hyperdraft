import sys,json,math,random
sys.path.insert(0,'.'); sys.path.insert(0,'scripts')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon.value import FACTS, first_weights
W={'hand':first_weights()}
for p in sys.argv[2:]: W[p]=json.load(open(p))
V={n:[w.get(k,0.) for k in FACTS.names] for n,w in W.items()}
rows=[]
for l in open(sys.argv[1]):
    m=json.loads(l)
    if m['won'] is None: continue
    for t,row in enumerate(m['turns']): rows.append((m['won']==0,t,row))
for n,w in V.items():
    for scale in (0.5,1,1.5,2,3):
        L=0;R=0;cnt=0;Br=0
        for won,t,row in rows:
            z=max(-20,min(20,scale*sum(w[k]*v for k,v in row))); p=1/(1+math.exp(-z))
            L-=math.log(p if won else 1-p); R+=(z>0)==won; Br+=(p-won)**2
        print(n,scale,f"loss {L/len(rows):.4f} right {R/len(rows):.3f} brier {Br/len(rows):.4f}")
