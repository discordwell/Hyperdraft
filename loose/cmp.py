import sys,time,random; sys.path.insert(0,'/tmp/scp19run')
from src.cards.scp.site import DECKS, FRONT
from src.engine import scp_core as C
from src.ai.scp import bot as B
print(B.__file__)
for g,t in (("secondchance","wreckers"),("nightshift","serpent")):
    a,b=DECKS[g],DECKS[t]; s=C.deal((a.boss,list(a.cards)),(b.boss,list(b.cards)),5,FRONT); bots=[B.Bot("guards","hard",random.Random(1)),B.Bot("thieves","hard",random.Random(2))]; n=0; took=[0,0]; last=None; since=time.monotonic()
    for x in bots: x.clock=lambda: 4*(2.718281828**((time.monotonic()-since)/4)-1)
    firsts=[]
    while s.over is None and n<400:
        k=s.to_move()[0]
        if k!=last: since=time.monotonic(); last=k; first=True
        q=time.monotonic(); m=bots[k].move(s); dt=time.monotonic()-q
        if first: firsts.append(dt); first=False
        s.do(m); n+=1
    firsts.sort(); print(g,t,s.over,n,"first: median",round(firsts[len(firsts)//2],2),"max",round(firsts[-1],2))
