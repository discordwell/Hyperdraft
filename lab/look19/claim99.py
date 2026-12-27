import sys,os,copy,random; sys.path.insert(0,os.getcwd())
from src.server.modes import cats as M
from src.engine import cats_core as C
from src.cards.cats.CATS.decks import CATS_DECKS
ds=list(CATS_DECKS.values()); looks=claims=bad=wrong=0
for n in range(150):
    rng=random.Random(n); st=C.new_game((rng.choice(ds),rng.choice(ds)),n)
    while (t:=C.to_move(st)) is not None:
        seat,kind=t; was=copy.deepcopy(st); rs=random.getstate(); ps=[M._claim_preview(st,s) for s in(0,1)]; again=M._claim_preview(st,seat); looks+=1
        bad+= st!=was or repr(st)!=repr(was) or again!=ps[seat] or ps[1-seat] is not None or random.getstate()!=rs
        if kind==C.CLAIM:
            claims+=1; pl=ps[seat]["piles"]; k=rng.choice([q for q,x in pl.items() if x["reason"] is None]); b=C.score(st,seat).total
            nx=C.apply(st,C.Action(C.CLAIM_PILE,seat,pile=k)); wrong+= C.score(nx.state,seat).total-b!=pl[k]["points"]; st=nx.state
        else: st=next(x.state for c in rng.sample(list(st.seats[seat].hand),len(st.seats[seat].hand)) if (x:=C.apply(st,C.Action(C.PLAY,seat,card=c))).ok)
print("states looked at",looks,"claims",claims,"changed by looking / unsteady / told to the other seat",bad,"points other than previewed",wrong)
