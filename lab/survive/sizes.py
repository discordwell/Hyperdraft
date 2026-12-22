import sys, time, json, zlib, dataclasses
from src.table.match import Match
from src.table.game import Setup, table_game
for game in sys.argv[2:] or ("cats", "hearthstone", "mtg","yugioh", "draft", "depths", "scp", "clankers", "pokemon", "finance", "minecraft", "kindling"):
    r=table_game(game); a,b=r.first_match()
    if r.seat_for(a)==1: a,b=b,a
    t=time.time(); m=Match('0'*16,Setup(game,(a,b),0,'regular',7,{}))
    # both seats by bots: person's moves chosen by a bot of ours
    bot=r.bot(m.you,a,'regular',5)
    from src.table.ids import Counter, counted
    think=0; worst=0
    while m.ended is None and len(m.log)<int(sys.argv[1]):
        if m.bot_to_move: 
            m.foe_step(); continue
        d=r.port.decision(m.game)
        with counted(Counter(1<<25)): c=bot.decide(m.game,d,r.port).id
        legal=[x for x in m.legal() if not x.disabled_reason]
        mv=next((x for x in legal if x.id==c),None) or legal[-1]
        m.act(mv.id)
    el=time.time()-t
    steps=m.steps; lines=[json.dumps(dataclasses.asdict(s),separators=(',',':')) for s in steps]
    raw=sum(map(len,lines)); z=sum(len(zlib.compress(l.encode(),6)) for l in lines); whole=len(zlib.compress('\n'.join(lines).encode(),6))
    t=time.time(); Match.replay('0'*16,m.setup,m.log); rep=time.time()-t
    print(f"{game:12} log {len(m.log):4} steps {len(steps):4} play {el:5.1f}s over {m.ended is not None} raw {raw/1e6:6.2f}MB max {max(map(len,lines))/1e3:5.1f}K each-z {z/1e3:7.1f}K whole-z {whole/1e3:7.1f}K replay {rep:5.2f}s",flush=True)
