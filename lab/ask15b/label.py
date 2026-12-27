"""label.py <game>: puts the open questions and my own (mine-<game>.txt) into tests/wiki/asked/<game>.json under what stands on top now.
labels-<game>.txt says otherwise: `12 = The right one ; or this one`, `12 -` leaves it out; `m12` counts in mine-<game>.txt."""
import sys; from lib import *
g=sys.argv[1]; e=wiki('now',g); n={k:v[0].split(' ',1)[1] if ':' in k[:2] else v[0] for k,v in said(e).items()}
Q=[(str(i),x['q']) for i,(_,x) in enumerate(qs(g),1)]
m=L/f'mine-{g}.txt'
if m.exists(): Q+=[(f'm{i}',q) for i,q in enumerate([q for q in m.read_text().splitlines() if q],1)]
over={}
p=L/f'labels-{g}.txt'
for line in (p.read_text().splitlines() if p.exists() else []):
    if not line.strip(): continue
    if line.rstrip().endswith(' -'):
        for i in line.split()[:-1]: over[i]=[]
        continue
    i,_,to=line.partition(' = '); over[i.strip()]=[x.strip() for x in to.split(' ; ')]
f=search([(e,[q for _,q in Q])])[0]
t=W/f'tests/wiki/asked/{g}.json'; out=json.loads(t.read_text()); had={q for v in out.values() for q in v}
for (i,q),y in zip(Q,f):
    if q in had: continue
    for w in over.get(i,[n[y[0]]] if y else []):
        if w not in n.values(): print('no such answer:',i,q,'->',w); continue
        out.setdefault(w,[]).append(q)
line=lambda k,v:f" {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}"
t.write_text('{\n'+',\n'.join(line(k,v) for k,v in sorted(out.items()))+'\n}\n')
print(g,sum(map(len,out.values())),'questions')
