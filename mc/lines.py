import sys,time,random; sys.path.insert(0,'~/wt/minecraft')
from src.table.game import table_game,Setup
g=table_game("minecraft"); d=g.deal(Setup("minecraft",("raider","builder"),0,"hard",3)); p=g.port
bot=g.bot("p1","raider","hard",1)
for _ in range(40):
    dd=p.decision(d.game); b=bot if dd.seat=="p1" else d.bots[dd.seat]; p.apply(d.game,b.decide(d.game,dd,p))
while p.decision(d.game).seat!="p1": dd=p.decision(d.game); p.apply(d.game,d.bots[dd.seat].decide(d.game,dd,p))
t=time.time()
for l in g.lines(d.game,"p1","raider",3,1): print("-","; ".join(a.label for a in l))
print(time.time()-t); t=time.time()
print([g.play_out(d.game.copied(),"p1",i) for i in range(4)], time.time()-t)
