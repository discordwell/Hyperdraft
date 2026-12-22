"""asc2.py lane lanes seconds ID TURN TIER LINES-FILE: two real bots play a kept match on after each line, the hidden cards dealt again, to the end."""
import sys; A=sys.argv[1:]; sys.argv=[sys.argv[0]]
from replay import *
lane,lanes,secs=map(int,A[:3]); ident,turn,tier=A[3],int(A[4]),A[5]; end=time.time()+secs
with contextlib.redirect_stdout(io.StringIO()): m,c=at(ident,turn)
g=m.game; me=m.seats[m.setup.guest]; rules=m.rules; L={}
for name,moves in json.load(open(A[6])).items():
    ids=c.meant(moves); ids=ids[0] if isinstance(ids,tuple) else ids; L[name]=tuple(m.ahead(ids,me)["moves"])
decks=dict(zip(m.seats,m.setup.decks)); k=lane-lanes
while time.time()<end:
    k+=lanes
    for name,line in L.items():
        w=fork_for_seat(g,me,PORT,random.Random(k)); t0=time.time()
        if not rules.play_line(w,me,line): print("ERR",name,file=sys.stderr); continue
        P._cursor(w).update(people={},rush=None)
        bots={p:bot(p,tier,k*2+i,deck=decks[p]) for i,p in enumerate(m.seats)}; n=0
        while (d:=PORT.decision(w)) is not None and n<3000 and w.state.turn_number<70 and time.time()<end+60:
            n+=1
            with uncollected(): x=bots[d.seat].decide(w,d,PORT)
            PORT.apply(w,x)
            if n%12==0: gc.collect()
        if not w.is_game_over(): continue
        print(json.dumps(dict(k=k,line=name,won=.5 if w.get_winner() is None else float(w.get_winner()==me),T=w.state.turn_number,s=round(time.time()-t0,1))),flush=True)
