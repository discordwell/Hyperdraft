"""replay.py ID TURN [n]: a kept match again up to its guest's first decisions in TURN; returns (match, chair)."""
from lab import *
from src.table.match import Match
from src.table.guest import Seat, Guest
def at(ident, turn, kind="main", skip=0):
    r=json.load(open(f"rec/{ident}.json")); setup=Setup(**{**r["setup"],"decks":tuple(r["setup"]["decks"])})
    m=Match("x",setup); me=m.seats[setup.guest]
    for e in r["log"]:
        t=m.game.turn_manager.turn_number
        d=PORT.decision(m.game)
        if t>=turn and m.mover==me and d and d.kind==kind:
            if not skip: break
            skip-=1
        if m.mover==me: m.act(e,me)
        else: m._again(e)
    return m,Seat(m,Guest("BCDF-2345"))
if __name__=="__main__":
    m,c=at(sys.argv[1],int(sys.argv[2])); print(c.report()[-1800:])
