import sys, json; sys.path.insert(0,'/tmp/pd/oldtree')
from src.engine import draft_core as D
import src.cards.cube
from src.ai.draft.port import read
n=0
for p in ('1','2','3'):
  for l in open(f'/tmp/pd/old/{p}.jsonl'):
    r=json.loads(l); g=D.new_game([tuple(x) for x in r['lists']], r['seed'])
    for m in r['moves']:
        m=read(json.dumps(m)); a=g.ask
        if a.prompt=='Explore' and not isinstance(m[1],tuple): print(m, a.options, a.source, a.window, a.kind, g.obj[m[1]], g.obj[m[1]].zone)
        elif a.prompt=='Explore' and m[1][0] not in('top','grave'): print(m)
        D.apply(g,m)
