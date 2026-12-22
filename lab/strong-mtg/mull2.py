"""mull2.py lane lanes seconds seed: as mull.py, only first sevens of two to four lands that the rule sends back, with why."""
import mull_play as M
from mull_play import *
lane,lanes,secs,seed=map(int,sys.argv[1:5]); end=time.time()+secs; n=seed*100000+lane
while time.time()<end:
    n+=lanes; rng=random.Random(n); a,b=rng.choice(IDS),rng.choice(IDS); me=rng.randrange(2)
    try:
        with counted(Counter()), contextlib.redirect_stdout(io.StringIO()):
            g=R.deal(n,a,b); PORT.start(g); s=list(g.state.players)[me]; h=O._hand(g,s); d=(a,b)[me]
        L=[c for c in h if O._is_land(c)]
        if not 2<=len(L)<=4 or O.keeps(h,d,0): continue
        made=set().union(*(O.colours_of(c) for c in L)); needs=O.MULLIGAN[d][3]; colours=all(x&made for x in needs)
        names=[c.name for c in h]; costs=[O.mana_value(c.characteristics.mana_cost) for c in h if not O._is_land(c)]
        _,k=play(n,a,b,"keep",me); _,m=play(n,a,b,"mulligan",me)
        print(json.dumps(dict(deck=SHORT[d],foe=SHORT[(a,b)[1-me]],me=me,lands=len(L),why="play" if colours else "colour",cheap=sum(c<=3 for c in costs),k=k,m=m,hand=names)),flush=True)
    except Exception as e: print("ERR",n,repr(e)[:200],file=sys.stderr)
    gc.collect()
