import json, random, sys
from src.table.match import Match
from src.table.game import Setup
r=random.Random(3); m=Match("x", Setup('yugioh', seed=3, decks=('warrior','goat'), level='regular', you=0))
n=0
while not m.ended and len(m.steps)<90:
    if m.bot_to_move: m.foe_step(); continue
    ls=[a for a in m.legal() if not a.disabled_reason]
    att=[a for a in ls if a.kind in('attack','summon','play')]
    m.act((r.choice(att) if att else r.choice(ls)).id)
for s in m.steps[:90]:
    print(s.n,s.by,s.kind,'|',s.label,'|',[ (b['what'],b.get('n') or b.get('card') or '') for b in s.beats], (s.board['moment'] or {}).get('asked'), (s.board['moment'] or {}).get('kind'))
json.dump([s.__dict__ for s in m.steps],open('/tmp/yb/steps.json','w'))
