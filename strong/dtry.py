import sys,time,random; sys.path.insert(0,'.')
from src.table.game import Setup, table_game
r=table_game('draft'); d=r.deal(Setup('draft',('WU','RG'),None,'regular',3)); g=d.game; bots={s:r.bot(s,k,'regular',1) for s,k in zip(d.seats,('WU','RG'))}
for _ in range(90):
    q=r.port.decision(g)
    if g.g.turn>=9 and q.kind=='main' and g.g.step=='main1': break
    r.port.apply(g,bots[q.seat].decide(g,q,r.port))
q=r.port.decision(g); t=time.time(); L=r.lines(g,q.seat,'WU',1.0,1); t1=time.time(); n=0
while time.time()-t1<2: r.try_line(g,q.seat,L[n%len(L)],n); n+=1
print(g.g.turn, q.kind, len(L),'lines in',round(t1-t,2),'s;',n/2,'tries a second')
