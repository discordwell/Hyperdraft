"""mull.py lane lanes seconds seed: the first seven kept or sent back, all else equal: the quick player to the end, from the same deal."""
from lab import *
from src.ai.mtg import opening as O
from src.table.ids import Counter, counted
def play(n,a,b,want,me):
    """want: keep or mulligan for seat `me`'s first seven."""
    with counted(Counter()), contextlib.redirect_stdout(io.StringIO()):
        g=R.deal(n,a,b); PORT.start(g); seats=list(g.state.players); deck=dict(zip(seats,(a,b))); first=True; info=None
        P.rush(g,"") if False else None
        for _ in range(40):
            d=PORT.decision(g)
            if d is None or not (d.kind=="mulligan" or O.in_bottom(g,d)): break
            if d.kind=="mulligan":
                x=O.mulligan_action(g,d,PORT,deck[d.seat])
                if d.seat==seats[me] and first:
                    first=False; h=O._hand(g,d.seat); info=(sum(O._is_land(c) for c in h),x.id,[c.name for c in h],d.seat==g.state.active_player or seats.index(d.seat)==0)
                    x=next(q for q in PORT.legal(g,d) if q.id==want)
            else: x=O.bottom_action(g,d,PORT,deck[d.seat])
            PORT.apply(g,x)
        Q.play_out(g,seats[me],n,70)
        w=g.get_winner() if g.is_game_over() else None
    return info, (.5 if w is None else float(w==seats[me]))
