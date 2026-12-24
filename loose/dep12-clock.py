import sys,time,random; sys.path.insert(0,'.')
from dataclasses import replace
from src.ai.depths.bot import Bot, LEVELS
from src.ai.depths.port import PORT, DepthsGame, move_id
from src.ai.depths.think import *
from src.cards.depths.fleets import FLEETS
from src.engine import depths_core as C
for seed,(a,b) in enumerate([("wolfpack","deep"),("carrier","silent"),("deep","carrier")]):
    s0=C.new_sea((FLEETS[a],FLEETS[b]),seed)
    while s0.winner is None and s0.turn<7: do(s0,quick_move(s0))
    me=s0.active
    for part in (1,4,8,1000):
        bot=Bot(("p1","p2")[me],"hard",random.Random(1)); bot.level=replace(bot.level,seconds=3.0/part); bot.clock=time.monotonic
        s=s0.copy(); t=time.time(); said=[]; longest=0
        while s.winner is None and s.turn==s0.turn:
            t1=time.time(); act=bot.decide(DepthsGame(s),PORT.decision(DepthsGame(s)),PORT); longest=max(longest,time.time()-t1); said.append(act.id)
            do(s,next(m for m in moves(s) if move_id(m)==act.id)); s=answered(s)
        print(a,f"time/{part}",round(time.time()-t,1),"longest",round(longest,2),said,"worth",round(-JUDGE.value(s,1-me) if s.winner is None else 99,2),flush=True)
