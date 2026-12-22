"""duel: two pilots over deck pairings. usage fin_duel.py games A B [rule=val...]"""
import sys,random,time
sys.path.insert(0,'~/wt/finance')
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import search as S
from collections import Counter,defaultdict
QUICK=S.Level(4,120,0,0,1)
class Pilot:
    def __init__(s,kind,seed): s.kind=kind; s.rng=random.Random(seed)
    def turn(s,f,seat):
        """play the whole turn on f"""
        guard=0
        while C.to_move(f)==seat and f.phase=='main' and guard<40:
            guard+=1
            if f.ask is not None:
                best=max(range(len(f.ask.options)),key=lambda i:f.ask.options[i][1].cost); C.apply(f,('pick',best)); continue
            if s.kind=='rand':
                C.apply(f,s.rng.choice(C.legal(f))[0]); continue
            w=f.copy(); S.redeal(w,seat,s.rng)
            lines=S.plan(w,seat,LEVELS.get(s.kind,QUICK),no_debt=(s.kind=='never'))
            line=lines[0]
            L=LEVELS.get(s.kind)
            if L and L.answers:
                line=max(lines[:L.answers],key=lambda l:S.answered(l.floor,seat,L))
            if not line.moves:
                if s.kind=='max':   # borrows everything it can on every Trader before ending
                    m=[mv for mv,_ in C.legal(f) if mv[0]=='borrow']
                    if m: C.apply(f,max(m,key=lambda x:x[2])); continue
                yield ('end',); C.apply(f,('end',)); return
            stop=False
            for step in line.moves:
                chance=any(C.turns_up(f,m) for m in step[:1])
                for m in step:
                    chance=chance or C.turns_up(f,m)
                    yield m
                    if C.apply(f,m) is not None: stop=True;break
                if f.phase=='block' or f.ask or chance or stop or f.winner is not None or C.to_move(f)!=seat: break
            if f.phase=='block': return
LEVELS={'answer':S.Level(4,150,5,60,1)}
def play(seed,da,db,ka,kb,first=None,stats=None):
    f=C.new_floor(seed,(F.deck(da),F.deck(db)),first)
    pil=[Pilot(ka,seed*2+1),Pilot(kb,seed*2+2)]
    st=stats if stats is not None else defaultdict(float)
    lastturn=None
    while f.winner is None and f.turn<80:
        m=C.to_move(f)
        if f.phase=='block':
            S.answer_block(f); continue
        for mv in pil[m].turn(f,m):
            if mv[0]=='borrow': st['borrowed']+=mv[2]; st['borrows']+=1; st['bt%d'%min(9,(f.turn+1)//2)]+=mv[2]
            if mv[0]=='repay': st['repaid']+=mv[2]
            if mv[0]=='play':
                c=next(c for i,c in f.seats[m].hand if i==mv[1]); st['P:'+c.name]+=1
            if mv[0]=='end':
                st['turns']+=1; d=f.seats[m].debt; st['debt']+=d; st['indebt']+= d>0; st['maxdebt']=max(st['maxdebt'],d)
                st['ratepaid']+=d*f.rate(m)
                if d and d*f.rate(m)>=f.seats[m].capital: st['ruined']+=1
    st['games']+=1; st['len']+=f.turn
    return f.winner if f.winner is not None else None, f
if __name__=='__main__':
    n=int(sys.argv[1]); A,B=sys.argv[2],sys.argv[3]
    for a in sys.argv[4:]:
        k,v=a.split('='); C.RULES[k]=eval(v) if v[0] in 'TF' else v
    t=time.time(); names=list(F.DECKS); st=defaultdict(float); win=0; tot=0; firstw=0; per=defaultdict(lambda:[0,0])
    for g in range(n):
        da,db=names[g%6],names[(g*7//6+g//6)%6]
        for swap in (0,1):
            ka,kb=(A,B) if not swap else (B,A)
            w,f=play(1000+g,da,db,ka,kb,stats=st)
            if w is None: tot+=1; win+=.5; continue
            tot+=1; win+= (w==0)==(not swap); firstw+= w==f.first
            dA=da if w==0 else db; dl=db if w==0 else da
            per[dA][0]+=1; per[dA][1]+=1; per[dl][1]+=1
    print(f"{A} v {B} {sys.argv[4:]}: {A} wins {win/tot:.2f} of {tot}; first seat {firstw/tot:.2f}; len {st['len']/st['games']:.1f}; borrowed/turn {st['borrowed']/st['turns']:.2f} repaid/turn {st['repaid']/st['turns']:.2f}; mean debt {st['debt']/st['turns']:.2f}, in debt {st['indebt']/st['turns']:.2f} of turns, max {st['maxdebt']:.0f}; {time.time()-t:.0f}s")
    print('  decks',{k:f"{a}/{b}" for k,(a,b) in per.items()}, 'borrowed by turn',[round(st['bt%d'%i]/st['games'],1) for i in range(1,10)])
