import sys,time,random; sys.path.insert(0,'~/wt/clankers')
from src.table.game import table_game, Setup
from src.table.match import Match
g=table_game('clankers'); m=Match('0'*16,Setup('clankers',('mirth','ethos'),0,'hard',5)); bot=g.bot('p1','mirth','hard',1); T=[]
while m.ended is None:
    t=time.time()
    while m.foe_step(): pass
    T.append(time.time()-t)
    if m.ended is not None: break
    d=g.hand.decision(m.game)
    if m.game.state.turn==7 and d.kind=='main' and not m.game.state.fought:
        t=time.time(); L=g.lines(m.game,'p1','mirth',2,1); print('lines',len(L),round(time.time()-t,2),[[a.label for a in l][:4] for l in L][:3])
        w=[g.play_out(g.port and __import__('src.ai.core.fork',fromlist=['x']).fork_for_seat(m.game,'p1',g.port,random.Random(k)),'p1',k) for k in range(20)]; print('play_out',sum(w)/20); print(g.tell(m.board())[:1500]); print(g.unseen(m.game,'p1','p2')['held'])
    m.act(bot.decide(m.game,d,g.port).id)
print(m.ended,'longest foe wait',round(max(T),2))
