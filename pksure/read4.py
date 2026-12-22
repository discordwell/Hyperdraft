import json
from collections import Counter,defaultdict
O='/tmp/pksure/out/'
L=lambda f:[json.loads(l) for l in open(O+f)]
W=L('b.win.jsonl');D=L('b.death.jsonl')
print('win turns',len(W),'matches',len({r['i'] for r in W}),Counter((r['sure'],r['won']) for r in W))
print('death',len(D),Counter((r.get('save'),r.get('late')) for r in D))
R=L('replay4.jsonl'); g=defaultdict(list)
for r in R: g[r['spec'],r['kind']].append(r)
for (s,k),G in g.items():
    turns={(r['i'],r['at']) for r in G}; bad=[(r['i'],r['at'],r['n']) for r in G if not r['ok']]
    T=sorted(x for r in G for x in r['ms'])
    print(s,k,sum(r['ok'] for r in G),'of',len(G),'on',len(turns),'turns; first try',sum(r['ok'] for r in G if r['n']==0),'both tries',len(turns-{b[:2] for b in bad}),'p99',T[int(.99*len(T))],'max',T[-1]); 
    if s=='hard': print('  left',bad)
