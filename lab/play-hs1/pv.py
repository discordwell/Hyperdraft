import json,random,collections,sys
from pathlib import Path
from src.table.game import Setup
from src.table.match import Match
from src.ai.core.fork import fork_for_seat
r=json.loads(Path('/tmp/hd-table-8401/f50b01fb884d42b5.json').read_text())
s=Setup(**{**r['setup'],'decks':tuple(r['setup']['decks'])})
log=r['log']; print(len(log), log[-6:])
k=next(i for i in range(len(log)-1,0,-1) if 'attack' in str(log[i]) or 'hit' in str(log[i]))
for cut in [len(log)-6]:
    m=Match.replay('abcdefabcdef',s,log[:cut]); print(cut,[a.label for a in m._find.__self__.rules.hand.legal(m.now.game,m.rules.hand.decision(m.now.game))][:8])
    mv=[a for a in m.rules.hand.legal(m.now.game,m.rules.hand.decision(m.now.game)) if 'Burning Mare' in a.label and 'enemy hero' in a.label]
    if mv: break
p=m.preview(mv[0].id); print(p['sure'],{k:p['board'][k] for k in ('you','foe')})
g=m.now.game; me=m.you

def core(x):
    for n in ('core','g','game','state'):
        if hasattr(x,n) and hasattr(getattr(x,n),'sides'): return getattr(x,n)
    raise SystemExit([a for a in dir(x) if not a.startswith('__')])
print('true',[(c.card.key,c.down) for c in core(m.now.game).sides[1].hearth])
c=collections.Counter()
for i in range(500):
    w=core(fork_for_seat(m.now.game,m.you,m.rules.hand,random.Random(i))); c[tuple(x.card.key for x in w.sides[1].hearth if x.down)]+=1
print(c.most_common(12))
o=collections.Counter()
for sd in range(60):
    m.setup=__import__('dataclasses').replace(m.setup,seed=sd); q=m.preview(mv[0].id); b=q['board']; o[(str(b['you']['life']),str(b['foe']['life']),'69' in b['you']['hand'] if isinstance(b['you']['hand'],list) else '?')]+=1
print(o)
