import json, os, sys; sys.path.insert(0, os.getcwd()); os.environ["HYPERDRAFT_STRICT"]="1"
from src.table.game import Setup; from src.table.match import Match, Stale
p=[x for x in json.load(open("/tmp/ce_r1.json")) if x["setup"]["game"]=="pokemon" and x["setup"]["seed"]==11][0]
s=Setup(**{**p["setup"],"decks":tuple(p["setup"]["decks"])}); 
m=Match("0"*16,s)
for i,e in enumerate(p["log"][:26]):
    d=m.rules.port.decision(m.game)
    if d.seat in m.bots:
        before=sorted(a.id for a in m._legal()); b=m.board()
        mv=m.bots[d.seat].decide(m.game,d,m.rules.port)
        after=sorted(a.id for a in m._legal())
        if before!=after or b!=m.board(): print("bot's thinking changed the match at",i,"it chose",mv.id,"legal before",before,"after",after,"board same",b==m.board())
        print(i,"log",e,"bot now says",mv.id)
    try: m._again(e)
    except Stale as x: print("STALE",i,x); break
