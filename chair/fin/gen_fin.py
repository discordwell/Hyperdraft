"""gen_fin.py out seed0 seconds: self-play with shaken weights; one row a turn: features (mine less theirs) at the start of a turn, for the side to move, and whether it won"""
import contextlib, io, json, random, sys, time
sys.path.insert(0,".")
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.finance import registry as R, search as S
    from src.ai.finance.mind import Mind
    from src.ai.finance.worth import WEIGHTS, text_worth, exposure
    from src.engine import finance_core as C
    from src.cards.finance.floor import deck
from dataclasses import replace, fields
LV=S.Level(width=4,nodes=140,answers=0,answer_nodes=0,worlds=1)
def side(f,seat):
    s=f.seats[seat]; at=hp=debt=text=slips=tram=ins=n=0.0
    for p in s.floor:
        if C.ONE_DAY in p.words: continue
        a=f.attack(p); real=max(a-p.debt,0); at+=real; hp+=max(f.health(p),0); debt+=p.debt; text+=text_worth(p.card); n+=1
        if C.SLIPS in p.words: slips+=real+p.debt
        if C.TRAMPLES in p.words: tram+=real+p.debt
        if C.INSURED in p.words: ins+=1
    fix=sum(text_worth(p.card)+(0.8*p.mark if p.card.use is not None else 0) for p in s.fixtures)
    credit=sum(f.room(p) for p in s.floor)
    c=max(s.capital,0)
    return [at,hp,debt,text,slips,tram,ins,n,fix,len(s.hand),sum(k.cost for _,k in s.hand),len(s.hidden),sum(h.card.cost for h in s.hidden),c,-3.0/(c+1),debt*f.rate(seat,f.bill_day(seat)),max(0,debt-min(5,s.cash if f.active==seat else 5))*f.rate(seat,f.bill_day(seat)),credit,-max(0.0,2*min(1.0,exposure(f,seat))-1)]
def main(out,seed,secs):
    end=time.time()+secs; pairs=R.pairings(); n=0
    with open(out,"w") as o:
        while time.time()<end:
            seed+=1; r=random.Random(seed); a,b=r.choice(pairs)
            f=C.new_floor(seed,(deck(a),deck(b)))
            ws=[replace(WEIGHTS,**{k.name:getattr(WEIGHTS,k.name)*2**r.uniform(-.8,.8) for k in fields(WEIGHTS)}) for _ in (0,1)]
            minds=[Mind(i,LV,random.Random(seed*2+i),ws[i]) for i in (0,1)]
            rows=[]; last=0; k=0
            while f.winner is None and k<2500 and f.turn<80:
                t=C.to_move(f)
                if t is None: break
                if f.phase=="main" and f.turn!=last and f.ask is None:
                    last=f.turn; m=f.active; A,B=side(f,m),side(f,1-m)
                    rows.append((m,[round(x-y,3) for x,y in zip(A,B)]))
                C.apply(f,minds[t].move(f)); k+=1
            if f.winner in (0,1):
                for m,x in rows: o.write(json.dumps([int(m==f.winner),seed,x])+"\n")
                n+=1
    print(out,n,"matches")
main(sys.argv[1],int(sys.argv[2]),float(sys.argv[3]))
