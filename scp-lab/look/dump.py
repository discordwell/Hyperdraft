import json,random,sys,os
sys.path.insert(0,os.getcwd())
from src.table.match import Match
from src.table.game import Setup
who=sys.argv[1]; n=int(sys.argv[2]); seed=int(sys.argv[3]) if len(sys.argv)>3 else 5
decks=(sys.argv[4],sys.argv[5]) if len(sys.argv)>5 else ('nightshift','graves')
m=Match('x',Setup('scp',decks,0 if who=='guards' else 1,'regular',seed))
r=random.Random(seed); done=0
from src.ai.scp import quick
from src.ai.scp.port import HAND
while m.mover and done<n:
    if m.bot_to_move: m.foe_step()
    else:
        s=m.game.site; mv=quick.pick(s,r); a=HAND.action(s,mv); why=m.act(a.id)
        if why: print('REFUSED',a.id,why); break
        done+=1
for s in m.steps:
    print(s.n,s.by,s.kind,'|',s.label,'|',s.source,s.targets,s.placement); 
    for b in s.beats: print('      ',json.dumps(b))
if '-b' in sys.argv: print(json.dumps(m.steps[-1].board,indent=1))
print([ (a.id,a.kind,a.label,a.source,a.targets,a.placement,a.disabled_reason) for a in m.legal()])
