import lab,time,random
from lab import C,B
import src.ai.clankers.port as P
S=[]
for sd in range(6):
    for a,b in (('forge','ethos'),('mirth','bulwark'),('ethos','mirth')):
        s=C.new_game(sd,a,b); s.log=None; bots=[B.Bot(x,B.QUICKEST,random.Random(sd),sees=True) for x in C.SEATS]
        while (w:=C.to_move(s)) is not None:
            if w[1]=='main': S.append(C.clone(s))
            C.do(s,bots[w[0]].move(s))
S=S[::3][:300]; w=None; J=B.JUDGE; print(len(S))
def t(name,f,n=5):
    t0=time.perf_counter()
    for _ in range(n):
        for s in S: f(s)
    print(f'{name:12} {1e6*(time.perf_counter()-t0)/n/len(S):8.1f} us')
t('clone',C.clone); t('moves',C.moves); t('worth',lambda s:J.worth(s,0)); t('position',P.position); t('powers',lambda s:(C.powers(s,0),C.powers(s,1)))
def dom(s):
    t=C.clone(s); C.do(t,C.moves(t)[0])
t('clone+m+do',dom); t('attacks',lambda s:B.attacks(s,J,1,.1)); t('sources',lambda s:C.sources(s,0))
bq=B.Bot('p1',B.QUICKEST,random.Random(1),sees=True)
def mv(s):
    bq.seat,bq.me,bq.turn,bq.plan=C.SEATS[s.active],s.active,0,[]; bq.move(s)
t('quickest',mv,1)
bh=B.Bot('p1',B.HARD,random.Random(1),sees=True)
def mh(s):
    bh.seat,bh.me,bh.turn,bh.plan=C.SEATS[s.active],s.active,0,[]; bh.move(s)
t('hard',mh,1)
