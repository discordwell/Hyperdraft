"""ceil.py lane lanes seconds seed: Hard that sees every hidden card against Hard, the same deck on both sides, every deal from both seats. One json line a match."""
from lab import *
from src.ai.core import fork as F
import copy
lane,lanes,secs,s0=map(int,sys.argv[1:5])
true_fork=BB.fork_for_seat
class Seer(BB.Bot):
    """Its worlds hold the true cards: nothing is dealt again."""
    def _world(self,game):
        world=fork(game); object.__setattr__(world,"_core_world_seat",self.seat); P.rush(world,self.seat); return world
end=time.time()+secs; k=lane-lanes
while time.time()<end:
    k+=lanes; a=IDS[k%8]; seed=1000*s0+k
    for me in (0,1):
        with contextlib.redirect_stdout(io.StringIO()): g=R.deal(seed,a,a)
        PORT.start(g); seats=list(g.state.players); bots={}
        for i,s in enumerate(seats):
            x=(Seer if i==me else BB.Bot)(s,"hard",bot_rng(seed+7*i),deck=a); x.patience=Patience("hard"); x.clock=x.patience; bots[s]=x
        n=0; last=None; t0=time.time()
        while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
            n+=1
            if last!=d.seat: bots[d.seat].patience.begin()
            last=d.seat
            with uncollected(): act=bots[d.seat].decide(g,d,PORT)
            if n%12==0: gc.collect()
            r=PORT.apply(g,act)
            if not r.ok: print("BAD",act.id,r.reason,file=sys.stderr); break
        o=PORT.outcome(g); w=None if o is None or o.winner is None else seats.index(o.winner)
        print(json.dumps(dict(k=k,me=me,deck=SHORT[a],won=.5 if w is None else float(w==me),T=g.state.turn_number,s=round(time.time()-t0,1))),flush=True)
        del g,bots; gc.collect()
