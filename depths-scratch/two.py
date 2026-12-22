import sys, json, hashlib; sys.path.insert(0,'~/wt/depths')
from src.table.match import Match
from src.table.game import Setup
S=Setup("depths",("silent","deep"),0,"regular",11)
if sys.argv[1]=="play":
    m=Match("x",S); b=m.rules.bot(m.you,"silent","regular",1)
    while m.mover and len(m.log)<90:
        if m.bot_to_move: m.foe_step()
        else: m.act(b.decide(m.game,m.rules.port.decision(m.game),m.rules.port).id)
    json.dump(m.log,open("/tmp/depths-scratch/log.json","w")); assert not m.faults, m.faults
else: m=Match.replay("x",S,json.load(open("/tmp/depths-scratch/log.json")))
print(len(m.log), hashlib.sha256(json.dumps([[s.label,s.board,s.beats] for s in m.steps],sort_keys=True).encode()).hexdigest()[:16])
if sys.argv[1]=="play":
    from src.table import thinking
    import random, time
    m2=Match.replay("x",S,m.log[:20])
    while m2.bot_to_move: m2.foe_step()
    t=time.time(); lines=m2.rules.lines(m2.game,m2.you,"silent",1.0,1); w=thinking.weigh(m2.rules,m2.game,m2.you,lines,5,until=time.monotonic()+2)
    for x in w: print(round(x.mean,2), len(x.won), [a.label for a in x.line])
