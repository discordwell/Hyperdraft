"""At every main decision of a watched Hard v Hard match: is there a line (from a wide search over several weightings) that wins clearly more often than the one Hard takes?
usage: fin_probe.py deckA deckB seed plays"""
import contextlib, io, random, sys, time, math, gc
sys.path.insert(0,".")
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.finance import registry as R, search as S
    from src.ai.finance.mind import Mind, LEVELS
    from src.ai.finance.port import PORT, SEATS, move_id
    from src.ai.finance.worth import Weights, WEIGHTS
    from src.engine import finance_core as C
from dataclasses import replace
gc.disable()
def playout(g,seed):
    minds=[Mind(i,LEVELS["regular"],random.Random(seed*7+i)) for i in (0,1)]
    n=0
    while g.winner is None and n<900:
        d=PORT.decision(g); 
        if d is None: break
        s=SEATS.index(d.seat); C.apply(g,minds[s].move(g)); n+=1
    return g.winner
def words(f,line):
    g=f.copy(); out=[]
    for step in line.moves:
        for m in step:
            a=next((a for a in PORT.legal(g,PORT.decision(g)) if a.id==move_id(m)),None)
            out.append(a.label if a else str(m)); C.apply(g,m)
    return "; ".join(o for o in out if not o.startswith("Line up")) or "nothing"
def run(a,b,seed,plays):
    m=R.build_match(seed,a,b,R.BOTS["hard"](seed,a),R.BOTS["hard"](seed+1,b)); f=m.game; n=0; gaps=[]
    while (d:=PORT.decision(f)) is not None:
        s=SEATS.index(d.seat); bot=m.bots[d.seat]
        if f.phase=="main" and f.ask is None and not bot.mind.queue and f.turn>2:
            rng=random.Random(n); lines=[]
            hard=bot.mind.ranked(f)[0]; lines.append(("hard",hard))
            for name,w in (("cap.5",replace(WEIGHTS,capital=.5)),("cap.8",replace(WEIGHTS,capital=.8)),("due",replace(WEIGHTS,tomorrow=1.0,due=1.0))):
                mm=Mind(s,LEVELS["hard"],random.Random(n),w); lines.append((name,mm.ranked(f)[0]))
            mm=Mind(s,LEVELS["hard"],random.Random(n),no_debt=True); lines.append(("nodebt",mm.ranked(f)[0]))
            uniq={}; 
            for name,l in lines: uniq.setdefault(l.floor.key(),[l,[]])[1].append(name)
            if len(uniq)>1:
                won={k:0 for k in uniq}
                for p in range(plays):
                    deal=rng.getrandbits(32)
                    for k,(l,_) in uniq.items():
                        g=l.floor.copy(); S.redeal(g,s,random.Random(deal))
                        if g.winner is None and g.phase=="main" : C.apply(g,("end",))
                        w=g.winner if g.winner is not None else playout(g,deal)
                        won[k]+= w==s
                h=hard.floor.key(); best=max(won,key=won.get)
                se=math.sqrt(.5/plays)
                for k,(l,names) in uniq.items(): gaps.append((names,(won[k]-won[h])/plays))
                if (won[best]-won[h])/plays>1.6*se:
                    st=f.seats[s]; print(f"\nseed {seed} turn {f.turn} {(a,b)[s]} v {(b,a)[s]} capital {st.capital} v {f.seats[1-s].capital}, cash {st.cash}, debt {sum(p.debt for p in st.floor)}, rates {[f.rate(s,f.day+i) for i in range(4)]}")
                    for k,(l,names) in sorted(uniq.items(),key=lambda x:-won[x[0]]): print(f"   {won[k]}/{plays} {','.join(names)}: {words(f,l)}")
                    sys.stdout.flush()
        PORT.apply(f,bot.decide(f,d,PORT)); n+=1
    return gaps
if __name__=="__main__":
    import collections
    tot=collections.defaultdict(list)
    for arg in sys.argv[2:]:
        a,b,seed=arg.split("/")
        for names,g in run(a,b,int(seed),int(sys.argv[1])):
            for x in names: tot[x].append(g)
    print("\nmean gain over Hard's line where they differ or not:",{k:(round(sum(v)/len(v),3),len(v)) for k,v in tot.items()})
