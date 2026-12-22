import sys, json, collections; tree=sys.argv[1]; sys.path.insert(0,tree)
from src.engine import draft_core as D
import src.cards.cube
from src.ai.draft.port import read
C=collections.Counter(); n=0
for p in sys.argv[2:]:
  for l in open(p):
    r=json.loads(l); g=D.new_game([tuple(x) for x in r['lists']], r['seed']); n+=1
    for m in r['moves']:
        m=read(json.dumps(m)); a=g.ask
        if a.kind in ('attack','block'):
            bad=(D.check_attack if a.kind=='attack' else D.check_blocks)(g,m[1]) if m[0]==a.kind else 'kind'
        else: bad=m not in D.moves(g)
        if bad: C[a.kind,a.prompt,m[0], a.source and g.obj[a.source].card.name]+=1
        D.apply(g,m)
print(n, sum(C.values())); [print(k,v) for k,v in C.most_common()]
