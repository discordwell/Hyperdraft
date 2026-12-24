import json,os,sys,time
sys.path.insert(0,'~/wt/scp')
from src.ai.scp.port import move_of, Game
from src.table.games.scp import SCP,GAME
from src.table.game import Setup
sys.path.insert(0,'~/lab/scp-20')
from cuts import load, site
d=load('f8bc5766d04541e7'); s=site(d); print(d['setup'],len(d['log']))
from src.engine import scp_core as C
def at(i,n):
    d=load(i); s=site(d)
    for m in d['log'][:n]: s.do(move_of(m))
    return s
s=at('f8bc5766d04541e7',84)
g=Game(s)
t=time.time()
for _ in range(200): b=SCP.board(GAME,g,'thieves')
print('board ms',(time.time()-t)*5)
t=time.time()
for _ in range(2000): s.clone()
print('clone us',(time.time()-t)*500)
for n in range(80,104):
    s=at('f8bc5766d04541e7',n); print(n,d['log'][n] if n<len(d['log']) else None,s.to_move(),s.money,len(s.hand[1]),[ (x.card>=0 and s.cards[x.card].name,x.heat) for x in s.cells[1:]])
