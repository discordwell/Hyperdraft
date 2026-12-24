import sys,os,random; sys.path.insert(0,sys.argv[1])
from src.ai.scp import bot as B
from src.cards.scp.site import DECKS, FRONT
from src.engine import scp_core as C
import hashlib
h=hashlib.md5()
for seed in range(6):
    for g in ("corridor","blackfiles","nightshift","secondchance"):
        t=("graves","redrite","wreckers","serpent")[(seed+len(g))%4]
        s=C.deal((DECKS[g].boss,list(DECKS[g].cards)),(DECKS[t].boss,list(DECKS[t].cards)),seed,FRONT); bs=[B.Bot(x,"regular",random.Random(seed)) for x in ("guards","thieves")]
        while s.over is None: m=bs[s.to_move()[0]].move(s); s.do(m); h.update(repr(m).encode())
print(h.hexdigest())
