import sys, pickle, json, numpy as np
sys.path.insert(0,'~/lab/nine-even'); sys.argv=sys.argv[:1]
import fit as F
G = F.game('$LEAD/reports/even/hearthstone.py'); D=list(G.DECKS)
load = lambda *ps: [r for p in ps for r in map(json.loads, open(p)) if r.get('w') in (0,1)]
def tab(rows, plain=False):
    f=F.Fit(G, rows, rows[0]['level'], both=(.1,.07), plain=plain); s=np.linalg.inv(f.H).diagonal()**.5; P=[(a,b) for i,a in enumerate(D) for b in D[i+1:]]
    return np.array([f.t[f.at['pair',*p]] for p in P]), np.array([s[f.at['pair',*p]] for p in P])
sets={'hard now':load('out/h0.jsonl'),'old hard':load('out/old.jsonl'),'light':load('out/lc1.jsonl'),'regular':load('out/r0.jsonl'),'duel h/g':load('out/d1.jsonl'),'duel g/h':load('out/d2.jsonl')}
T={k:tab(v,plain=k!='light') for k,v in sets.items()}
K=list(T)
for i,a in enumerate(K):
    for b in K[i+1:]:
        d=T[a][0]-T[b][0]; e=T[a][1]**2+T[b][1]**2; v=np.mean(d**2)-np.mean(e); print(f'{a:9} {b:9} true difference sd {25*np.sign(v)*abs(v)**.5:+.1f} points (seen {25*np.mean(d**2)**.5:.1f}, luck {25*np.mean(e)**.5:.1f}); corr {np.corrcoef(T[a][0],T[b][0])[0,1]:.2f}')
