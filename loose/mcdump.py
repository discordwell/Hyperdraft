import sys, json, random, dataclasses
sys.path.insert(0,'.')
from src.table.game import Setup, table_game
from src.table.match import Match
m=Match("0"*16, Setup("minecraft",("raider","miner"),0,"regular",7))
rng=random.Random(3)
seen={}
for _ in range(120):
    while m.foe_step(): pass
    if m.ended: break
    mv=[a for a in m.legal() if not a.disabled_reason]
    mv=[a for a in mv if a.kind!='end_turn'] or mv
    m.act(rng.choice(mv).id)
for s in m.steps:
    for b in s.beats:
        k=b.get('is'); 
        if k not in seen: seen[k]=(s.by,s.kind,s.label,b)
for k,v in seen.items(): print(k,v)
json.dump(dataclasses.asdict(m.steps[min(60,len(m.steps)-1)]),open('/tmp/mcstep.json','w'),default=str)
print(len(m.steps), m.ended)
