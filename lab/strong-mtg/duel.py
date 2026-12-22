"""duel.py lane lanes seconds seed time [deck,deck]: the harness's first line (thinking.best, `time` s a decision, sat as a person) against Hard, the same deck on
both sides, every deal from both seats. One json line a match."""
from lab import *
sys.path.insert(0,os.path.join(sys.path[0],"scripts/table"))
import argparse
import think_duel as TD
from collections import defaultdict
lane,lanes,secs,s0=map(int,sys.argv[1:5]); ask=argparse.Namespace(time=float(sys.argv[5]),tries=0,search=2.0); only=sys.argv[6].split(",") if len(sys.argv)>6 else range(8)
only=[int(i) for i in only]; rules=table_game("mtg"); end=time.time()+secs; k=lane-lanes
while time.time()<end:
    k+=lanes; a=IDS[only[k%len(only)]]; seed=1000*s0+k
    for me in (0,1):
        with contextlib.redirect_stdout(io.StringIO()): dealt=rules.deal(Setup("mtg",(a,a),None,"hard",seed,guest=me))
        g=dealt.game; seat,foe=dealt.seats[me],dealt.seats[1-me]; tally=defaultdict(float); mover=TD.player(rules,seat,a,ask,seed,tally); foebot=rules.bot(foe,a,"hard",seed); port=rules.port; t0=time.time(); n=0
        while (d:=port.decision(g)) is not None and port.outcome(g) is None and n<4000 and time.time()<end+120:
            n+=1
            if d.seat==seat: rules.hand.apply(g,mover(g,n))
            else:
                with uncollected(): x=foebot.decide(g,d,port)
                port.apply(g,x)
            if n%12==0: gc.collect()
        o=port.outcome(g)
        if o is None: break
        print(json.dumps(dict(k=k,me=me,deck=SHORT[a],won=.5 if o.winner is None else float(o.winner==seat),T=g.state.turn_number,s=round(time.time()-t0),asked=tally["turns"],lines=round(tally["lines"]/max(1,tally["turns"]),1),looks=round(tally["looks"]/max(1,tally["turns"])),think=round(tally["seconds"]))),flush=True)
        del g,dealt,mover,foebot; gc.collect()
