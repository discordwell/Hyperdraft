import sys,random; sys.path.insert(0,sys.argv[1])
from src.ai.scp import bot as B
from src.cards.scp.site import DECKS, FRONT
from src.engine import scp_core as C
n=0; won=[0,0]
for seed in range(3):
    for g in ("corridor","blackfiles","nightshift","secondchance"):
        for t in ("graves","redrite","wreckers","serpent"):
            s=C.deal((DECKS[g].boss,list(DECKS[g].cards)),(DECKS[t].boss,list(DECKS[t].cards)),seed+90,FRONT); bs=[B.Bot(x,"hard",random.Random(seed),tries=60) for x in ("guards","thieves")]
            while s.over is None: s.do(bs[s.to_move()[0]].move(s)); n+=1
            won[s.over[0]]+=1
print("matches",sum(won),"moves",n,"won by guards, thieves",won)
