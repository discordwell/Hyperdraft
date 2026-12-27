import sys, json, random
sys.path.insert(0,'~/wt/clankers')
from src.table.store import _setup
from src.table.match import Match
from src.ai.clankers.bot import *
from src.ai.clankers import bot as B
from src.engine import clankers_core as C
d=json.load(open('~/lab/clankers15/ebe0904b00b4450b.json')); S=_setup(d); log=d['log']
s=C.clone(Match.replay('x',S,log[:72]).game.state)
from collections import Counter
print(log[69:73])
for r,p in zip(s.seats[1-s.active].floor, C.powers(s,1-s.active)): print(C.name_of(s,r),p,C.body(r),C.can_block(s,1-s.active,r,r))
for n,sent,blocks in attacks(s,JUDGE,6,0.0): print(round(n,2),[C.name_of(s,C.find(s,x)[1]) for x in sent],{C.name_of(s,C.find(s,a)[1]):C.name_of(s,C.find(s,b)[1]) for a,b in blocks.items()})
f=next(r for r in s.seats[s.active].floor if r.card.name=='Bulwark Frame')
L=Lanes(s,JUDGE,[f.id]); print({(C.name_of(s,C.find(s,b)[1]) if b else None):(round(v[0],1),v[1],L.brings[f.id,b]) for b,v in L.table[f.id].items()})
