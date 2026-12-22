"""arena.py A B [games=N] [procs=3] [decks=all|mirror|x,y] [set RULE=val ...]
A pilot: level[:never][:w.attr=val,...]  e.g. quick, hard, quick:never, quick:capital=.4"""
import sys,random,time,os
os.environ.setdefault('PYTHONHASHSEED','0')
sys.path.insert(0,'/tmp/fin/snap/'+os.environ['SNAP'] if os.environ.get('SNAP') else '~/wt/finance')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from src.engine import finance_core as C
    from src.cards.finance import floor as F
    from src.ai.finance import search as S, mind as M, worth as W
from collections import defaultdict
from dataclasses import replace
def pilot(spec,seat,seed):
    parts=spec.split(':'); lev=M.LEVELS[parts[0]]; w=W.WEIGHTS; never=False; mx=False; plain=False
    for p in parts[1:]:
        if p=='never': never=True
        elif p=='max': mx=True
        elif p=='plain': plain=True
        elif p[0]=='@': lev=replace(lev,**{k:int(v) for k,v in (x.split('=') for x in p[1:].split(','))})
        else:
            w=replace(w,**{k:float(v) for k,v in (x.split('=') for x in p.split(','))})
    m=M.Mind(seat,lev,random.Random(seed),w,never); m.max=mx; m.plain=plain; return m
CR={}
def recredit():
    for c,n in CR.items(): object.__setattr__(C.CARDS[c],'credit',n)
def oldtext():
    d={}; w=W.WEIGHTS
    for card in C.CARDS.values():
        g=0.0
        if card.kind=='trader':
            st=any((card.aura,card.turn_start,card.turn_end,card.any_dies,card.rate,card.use,card.borrowed,card.paid,card.ordered,card.dies,card.comes))
            g=(max(.3,card.cost+.6-W.stats(card.attack,card.health)) if st else 0)+.1*card.credit
        elif card.kind=='fixture': g=card.cost+.5
        d[card.name]=g
    return d
NEW=W.TEXT; OLD=[None]
def play(seed,da,db,A,B,first=None,trace=None):
    f=C.new_floor(seed,(F.deck(da),F.deck(db)),first)
    f.log=[]
    minds=[pilot(A,0,seed*2+1),pilot(B,1,seed*2+2)]
    st=defaultdict(float); swing=0; lead=None
    while f.winner is None and f.turn<100:
        m=C.to_move(f)
        if OLD[0] is None: OLD[0]=oldtext()
        W.TEXT=OLD[0] if minds[m].plain else NEW
        mv=minds[m].move(f)
        if mv==('end',) and minds[m].max:
            b=[x for x,_ in C.legal(f) if x[0]=='borrow']
            if b: mv=max(b,key=lambda x:x[2]); minds[m].queue=[]
        k=mv[0]
        s=f.seats[m]
        if k=='borrow': st['borrowed']+=mv[2]; st[f'b{(f.turn+1)//2}']+=mv[2]
        elif k=='repay': st['repaid']+=mv[2]
        elif k=='play': st['P:'+next(c for i,c in s.hand if i==mv[1]).name]+=1
        elif k=='end':
            d=s.debt; st['turns']+=1; st['debtsum']+=d; st['indebt']+=d>0; st['maxdebt']=max(st['maxdebt'],d); st['wasted']+=s.cash; st['handleft']+=len(s.hand)
            st['ruin']+= d>0 and d*f.rate(m)>=s.capital
        if trace: trace(f,m,mv)
        why=C.apply(f,mv); assert why is None,(mv,why)
        for e in f.log:
            if e['what']=='capital' and e['n']<0: st['L:'+e['why']]-=e['n']
            if e['what']=='spring': st['spring']+=1; st['S:'+e['card']]+=1
        now=f.seats[0].capital-f.seats[1].capital
        if lead is None or (now>5 and lead<0) or (now<-5 and lead>0):
            if lead is not None: st['swings']+=1
            lead = now if abs(now)>5 else lead
    st['len']=f.turn; st['C:'+f.cause]=1
    for i in (0,1): st['debtend']+=f.seats[i].debt
    return f.winner,f.first,st,f
def job(a):
    seed,da,db,A,B,swap,rules=a
    if hasattr(C,'RULES'): C.RULES.update(rules)
    else:
        for k,v in rules.items(): assert hasattr(C,k.upper()),k; setattr(C,k.upper(),type(getattr(C,k.upper()))(eval(v) if isinstance(v,str) else v))
    w,first,st,f=play(seed,da,db,*( (A,B) if not swap else (B,A)))
    return da,db,swap,w,first,dict(st)
def run(A,B,games=60,procs=3,decks='all',rules=None,seed0=1000):
    import multiprocessing as mp
    names=list(F.DECKS) if decks in('all','mirror') else decks.split(',')
    pairs=[(x,x) for x in names] if decks=='mirror' else [(x,y) for x in names for y in names if x!=y]
    if len(names)==1: pairs=[(names[0],names[0])]
    jobs=[(seed0+g,*pairs[g%len(pairs)],A,B,sw,rules or {}) for g in range(games) for sw in ((0,1) if A!=B else (0,))]
    if procs>1:
        with mp.Pool(procs) as p: res=p.map(job,jobs,chunksize=1)
    else: res=list(map(job,jobs))
    return res
def report(res,A,B,cards=False):
    tot=defaultdict(float); win=0; first=0; per=defaultdict(lambda:[0,0]); lens=[]; n=0
    for da,db,sw,w,fi,st in res:
        n+=1; lens.append(st['len'])
        for k,v in st.items():
            if k=='maxdebt': tot[k]=max(tot[k],v)
            else: tot[k]+=v
        if w is None: win+=.5; continue
        win+= (w==0)==(not sw); first+= w==fi
        if da!=db:
            per[(da,db)][w]+=1
    lens.sort(); T=tot['turns']
    print(f"{A} beats {B}: {win/n:.3f} of {n}; first {first/n:.2f}; turns median {lens[n//2]:.0f} p10 {lens[n//10]:.0f} p90 {lens[n*9//10]:.0f}")
    print(f"  a turn: borrowed {tot['borrowed']/T:.2f} repaid {tot['repaid']/T:.2f}, Debt at end {tot['debtsum']/T:.2f}, in debt {tot['indebt']/T:.0%}, most {tot['maxdebt']:.0f}; cash wasted {tot['wasted']/T:.2f}; hand {tot['handleft']/T:.1f}; swings {tot['swings']/n:.2f}; ruined {tot['ruin']/n:.2f}")
    L={k[2:]:v for k,v in tot.items() if k.startswith('L:')}; s=sum(L.values())
    print("  capital lost to:",{k:f"{v/s:.0%}" for k,v in sorted(L.items(),key=lambda x:-x[1])}, 'springs/game',round(tot['spring']/n,2))
    print("  ends:",{k[2:]:f"{v/n:.0%}" for k,v in sorted(tot.items(),key=lambda x:-x[1]) if k.startswith('C:')})
    names=sorted({x for p in per for x in p}); deck=defaultdict(lambda:[0,0])
    for (a,b),(x,y) in per.items(): deck[a][0]+=x; deck[a][1]+=x+y; deck[b][0]+=y; deck[b][1]+=x+y
    print("  decks:",{k:f"{a/b:.2f} ({b})" for k,(a,b) in sorted(deck.items(),key=lambda x:-x[1][0]/x[1][1])} if deck else '')
    if cards=='table':
        both=defaultdict(lambda:[0,0])
        for (a,b),(x,y) in per.items(): both[(a,b)][0]+=x; both[(a,b)][1]+=x+y; both[(b,a)][0]+=y; both[(b,a)][1]+=x+y
        print("  "+" "*13+" ".join(f"{b[:9]:>9}" for b in names))
        for a in names: print(f"  {a:13}"+" ".join(f"{both[(a,b)][0]/both[(a,b)][1]:9.2f}" if both[(a,b)][1] else '        -' for b in names))
    return tot
if __name__=='__main__':
    kw={}; rules={}
    pos=[]
    for a in sys.argv[1:]:
        if '=' in a and (':' not in a or a.startswith(('credit=','set=','deck='))):
            k,v=a.split('=')
            if k.isupper(): rules[k.lower()]= {'True':True,'False':False}.get(v,v)
            elif k in('decks','cards'): kw[k]=v
            elif k=='set':
                for x in v.split(','):
                    c,n=x.split(':'); c,fld=c.split('.'); object.__setattr__(C.CARDS[c.replace('_',' ')],fld,int(n))
            elif k=='deck':
                for x in v.split(';'):
                    d,ch=x.split(':'); L=F.DECKS[d.replace('_',' ')]
                    for y in ch.split(','):
                        sign,c=y[0],y[1:].replace('_',' ')
                        if sign=='-': L[c]-=1
                        else: L[c]=L.get(c,0)+1
                        if L[c]==0: del L[c]
                    assert sum(L.values())==30,(d,sum(L.values()))
            elif k=='credit':
                for x in v.split(','): c,n=x.split(':'); CR[c.replace('_',' ')]=int(n)
            else: kw[k]=int(v)
        else: pos.append(a)
    cards=kw.pop('cards',False); t=time.time()
    recredit(); res=run(*pos,rules=rules,**kw)
    print(rules,kw); tot=report(res,*pos,cards=cards); print(f"  {time.time()-t:.0f}s")
    if cards:
        g=len(res); P={k[2:]:v/g for k,v in tot.items() if k.startswith('P:')}
        for d,l in F.DECKS.items(): print("  ",d,{c:round(P.get(c,0),2) for c in l})
