"""python cpu.py game level seconds seed : the bot of the table with ITS clock reading this thread's CPU time, so a busy machine does not count.
Both seats are played by a bot; the measured one sits across."""
import os, sys, time, random, collections
os.environ["HYPERDRAFT_STRICT"]="0"; sys.path.insert(0, os.getcwd())
import logging; logging.disable(logging.CRITICAL)
from src.table.game import Setup, table_game
from src.table.match import Match
game, level, secs, seed = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
rules=table_game(game); decks=[d.id for d in rules.decks()]; t0=time.time(); mv=[]; tn=[]; over=[]; n=0
def setclock(bot, f, d=0):
    for part in (bot, getattr(bot,"planner",None)):
        if part is not None and hasattr(part,"clock"): part.clock=f
while time.time()-t0<secs:
    rng=random.Random(seed+n); n+=1
    for _ in range(200):
        a,b=rng.choice(decks),rng.choice(decks); sa,sb=rules.seat_for(a),rules.seat_for(b)
        if sa in(None,0) and sb in(None,1): break
    you=rng.randrange(2); m=Match("0"*16,Setup(game,(a,b),you,level,seed+n)); me=rules.bot(m.you,(a,b)[you],"regular",n)
    for bot in (*m.bots.values(),me): setclock(bot, time.thread_time)
    turn=0.0
    while m.ended is None and time.time()-t0<secs*1.3:
        if m.bot_to_move:
            k=m.rules.port.decision(m.game).kind; t=time.thread_time(); m.foe_step(); d=time.thread_time()-t; turn+=d; mv.append(d); over.append((round(d,2),k,seed+n,len(m.moves)))
        else:
            if turn: tn.append(turn); turn=0
            c=me.decide(m.game,m.rules.port.decision(m.game),m.rules.port); L=[x for x in m.legal() if not x.disabled_reason]
            m.act(next((x.id for x in L if x.id==c.id), L[0].id))
def q(v): v=sorted(v); return "n=%d p50=%.2f p95=%.2f max=%.2f"%(len(v),v[len(v)//2],v[int(len(v)*.95)],v[-1]) if v else "-"
print(f"{game:12}{level:8} matches {n}  a move {q(mv)}   a whole turn {q(tn)}   longest {sorted(over,reverse=True)[:3]}",flush=True)
