import lite,random,math
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
D=list(C.decks()); X=[]
for k in range(300):
    s=C.new_game(k,D[k%4],D[(k//4)%4]); s.log=None; bots=[B.Bot(x,B.QUICKEST,random.Random(k)) for x in C.SEATS]; seen={}
    while (w:=C.to_move(s)) is not None:
        if s.turn not in seen and w[1]=='main': seen[s.turn]=B.worth(s,0,B.Weights())
        C.do(s,bots[w[0]].move(s))
    if s.winner is not None: X+= [(t,v,s.winner==0) for t,v in seen.items()]
for lo,hi in ((3,6),(7,10),(11,14),(15,20)):
    Y=[(v,y) for t,v,y in X if lo<=t<=hi]
    best=min((sum(-math.log(max(1e-9,(1/(1+math.exp(-v/e))) if y else 1-1/(1+math.exp(-v/e)))) for v,y in Y)/len(Y),e) for e in (4,6,8,10,13,16,20,26,34,45,60))
    print(lo,hi,len(Y),best, 'acc',round(sum((v>0)==y for v,y in Y)/len(Y),2),'spread',round((sum(v*v for v,_ in Y)/len(Y))**.5,1))
