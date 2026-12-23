import dataclasses, json, random, uuid
from src.table.game import Setup
from src.table.match import Match
from src.cards.cats.house import DECKS
names=[d.name for d in DECKS.values()]; out=[]
for seed in range(12):
    rng=random.Random(seed); decks=tuple(rng.sample(names,2)); m=Match(uuid.uuid4().hex[:16], Setup('cats',decks,None,'regular',seed,{},None))
    while m.ended is None: m.foe_step()
    for seat in (0,1):
        w=Match.replay(uuid.uuid4().hex[:16], dataclasses.replace(m.setup,you=seat), m.log)
        steps=w.seen[w.you]
        out.append({'seed':seed,'seat':seat,'steps':[{'n':s.n,'by':s.by,'kind':s.kind,'source':s.source,'targets':list(s.targets),'placement':s.placement,'undoes':s.undoes,'board':s.board,'beats':s.beats} for s in steps]})
json.dump(out,open('/tmp/cats6_steps.json','w'))
