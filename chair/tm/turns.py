"""How long the person waits at the real table: for each wait (from their move until the next is theirs), seconds and moves. args: game level seconds [old]"""
import sys,os,time,random,contextlib,io; sys.path.insert(0,os.getcwd())
import logging; logging.disable(logging.CRITICAL)
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.game import Setup, table_game
    from src.table.match import Match
game,level,secs=sys.argv[1],sys.argv[2],float(sys.argv[3]); old=len(sys.argv)>4
R=table_game(game); decks=[d.id for d in R.decks()]
t0=time.time(); waits=[]; one=[]; seed=500
while time.time()-t0<secs:
    seed+=1; rng=random.Random(seed); a=rng.choice(decks); s=R.seat_for(a)
    b=rng.choice([d for d in decks if s is None or R.seat_for(d)!=s] or decks)
    you=1 if s==0 else 0 if s==1 else rng.randrange(2)   # a is the bot's
    ds=(b,a) if you==0 else (a,b)
    try: m=Match("0"*16,Setup(game,ds,you,level,seed))
    except Exception as e: continue
    if old:
        for bot in m.bots.values():
            for p in (bot,getattr(bot,"planner",None)):
                if hasattr(p,"clock"): p.clock=time.monotonic
    me=R.bot(m.you,ds[you],"regular",seed)
    me_clockless=[setattr(p,"clock",None) for p in (me,getattr(me,"planner",None)) if hasattr(p,"clock") and game!="draft"]
    w=n=0
    while m.ended is None and time.time()-t0<secs:
        if m.bot_to_move:
            t=time.time(); m.foe_step(); d=time.time()-t; w+=d; n+=1; one.append(d); continue
        if n: waits.append((w,n)); w=n=0
        L=[x for x in m.legal() if not x.disabled_reason]
        try: c=me.decide(m.game,m.rules.port.decision(m.game),m.rules.port).id
        except Exception: c=None
        m.act(next((x.id for x in L if x.id==c),None) or rng.choice([x for x in L if x.kind!="mana"] or L).id)
        me_t=0
waits.sort(); one.sort()
q=lambda v,p: v[min(len(v)-1,int(p*len(v)))] if v else 0
print(f"{game:12}{level:8}{'old' if old else 'new'}  waits {len(waits):4}: half {q([w for w,_ in waits],.5):5.2f}  95% {q([w for w,_ in waits],.95):5.2f}  worst {waits[-1][0] if waits else 0:5.2f} ({waits[-1][1] if waits else 0} moves)   one move: half {q(one,.5):.2f} 95% {q(one,.95):.2f} worst {one[-1] if one else 0:.2f}")
