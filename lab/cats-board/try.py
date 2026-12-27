import json,random,sys
from src.table.games.cats import GAME
from src.ai.cat_house.port import PORT, SEATS
from src.table.game import Setup
for seed in range(3):
    d=GAME.deal(Setup("cats",("Couch Empire","Snack Rush"),0,"regular",seed))
    g=d.game; rng=random.Random(seed); n=0; big=0
    while (dec:=PORT.decision(g)):
        moves=PORT.legal(g,dec); before=g.copy(); m=rng.choice(moves); r=PORT.apply(g,m)
        assert r.ok if hasattr(r,'ok') else True
        for seat in SEATS:
            b=GAME.beats(before,g,m,seat); s=json.dumps(b); big=max(big,len(s)); n+=len(s)
            board=GAME.board(g,seat); json.dumps(board); GAME.tell(board)
            # the last beat's houses must be the board's
            if b:
                patched=json.loads(json.dumps(GAME.board(before,seat)))
                for x in b:
                    for k,v in json.loads(json.dumps(x["set"])).items():
                        a,_,c=k.partition('.')
                        if c: patched[a][c]=v
                        else: patched[a]=v
                now=json.loads(json.dumps(board))
                for who in ("you","foe"):
                    diff={k:(patched[who][k],now[who][k]) for k in now[who] if patched[who][k]!=now[who][k]}
                    if diff: print(seed,m.id,seat,who,diff)
    print(seed,n,big,len(json.dumps(board)))
    print([ (x["kind"],list(x["set"])) for x in b])
