import sys,random; sys.path.insert(0,'~/wt/draft')
from src.table.game import Setup
from src.table.match import Match
m=Match("0"*16,Setup("draft",("UB","WR"),0,"hard",int(sys.argv[1])))
n=0; left=[]; bad=0
while m.ended is None and n<int(sys.argv[2]):
    if m.bot_to_move: m.foe_step(); left=[]; continue
    legal={a.id:a for a in m.legal() if not a.disabled_reason}
    if not left or left[0] not in legal:
        if left: print('  STALE',left[0]); bad+=1
        ls=m.rules.lines(m.game,m.you,"UB",1.0,n); left=[a.id for a in ls[0]]
        if left[0] not in legal: print("NOT LEGAL",left[0],list(legal)[:5]); bad+=1; left=[list(legal)[0]]
    a=legal[left.pop(0)]
    r=m.act(a.id); n+=1
    if r: print("REFUSED",a.label,r)
if len(sys.argv)>3:
    for s in m.steps: print(s.n,s.by,s.kind,'|',s.label,'|',s.source,s.targets)
print(m.ended,len(m.steps),n,'bad',bad,m.faults)
