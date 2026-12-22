import sys,os; sys.path.insert(0,os.getcwd())
import random,math
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S
D=list(DECKS); ok=n=0
r=random.Random(5)
for i in range(1500):
    a,b=r.choice(D),r.choice(D)
    d=Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),i); d.plain=True; seen=0; v=[]
    while d.over is None and d.turn<100:
        if d.turn!=seen and d.turn>1:
            seen=d.turn; me=d.active; v.append((me,S.worth(d,me),S.tally(d,me),S.tally(d,1-me)))
            if i<2: print(d.turn,me,d.lp,[len(h) for h in d.hand],[[m.card.name for m in d.mons(s)] for s in (0,1)],[[x.card.name for x in d.backs(s)] for s in (0,1)],round(v[-1][1],2),round(v[-1][2],2),round(v[-1][3],2))
        Y.take(d,S.quick(d,r))
    if d.over:
        for me,p,*_ in v: ok+=(p>.5)==(d.over[0]==me); n+=1
    if i<2: print('won',d.over)
print(ok/n,n)
