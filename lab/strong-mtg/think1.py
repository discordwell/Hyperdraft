"""think1.py seed T deckA deckB kinds: what a guest at the table is told by `look` and `think` at the first decisions from turn T on, Hard playing till then."""
from lab import *
from src.table.match import Match
from src.table.guest import Seat, Guest, new_code
from src.table.thinking import think
seed,T,a,b=int(sys.argv[1]),int(sys.argv[2]),IDS[int(sys.argv[3])],IDS[int(sys.argv[4])]; N=int(sys.argv[5]) if len(sys.argv)>5 else 3
rules=table_game("mtg"); m=Match("x",Setup("mtg",(a,b),None,"hard",seed,guest=0),rules); ch=Seat(m,Guest(new_code())); ch.welcome("me")
print("DECKS",SHORT[a],SHORT[b]); secs=float(os.environ.get("SECS","4"))
k=0
while m.ended is None and k<N:
    if not ch.mine: m.foe_step(); continue
    show=m.game.turn_manager.turn_number>=T and ch.worth_thinking()
    if show:
        k+=1; r=ch.report(); print("\n######## T",m.game.turn_manager.turn_number,len(r)); print(r if k==1 else r[-1800:]); t=time.time(); w=think(ch,secs); print("-- think %.1fs, %d chars"%(time.time()-t,len(w))); print(w)
        line=[x.id for x in ch.weighed[1][0].line]
    else:
        with uncollected(): L=rules.lines(m.game,ch.seat,a,.5,k)
        line=[x.id for x in L[0]] if L else [m.legal(ch.seat)[-1].id]
    played,stop=ch.make(line)
    if show or stop: print(">>",m.game.turn_manager.turn_number,played,"STOP" if stop else "",stop, "REST" if ch.rest else "",ch.rest)
    while ch.rest and m.ended is None:
        while not ch.mine and m.ended is None: m.foe_step()
        p,s=ch.answered()
        if show or s: print("  >> goes on",p,s)
    gc.collect()
