"""what would prove the bold change wrong: variants of a mind against the plain one"""
import random,sys,time,json,collections
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S, bot as B
from src.ai.yugioh.bot import Mind
from multiprocessing import Pool
ks=list(DECKS); REAL=Y.redeal
def blind_redeal(w,seat,rng,guess=None):
    REAL(w,seat,rng,guess)
    for b in w.back[1-seat]:
        if b is not None and not b.up: w.name[b.id]='Mountain'; b.card=Y.CARDS['Mountain']
def mk(spec,seed):
    spec=dict(spec); ans=spec.pop('ans','think'); blind=spec.pop('blind',False); noname=spec.pop('noname',False); nobluff=spec.pop('nobluff',False); flag=spec.pop('flag',True)
    r=random.Random(seed); m=Mind(**spec)
    def p(d):
        seat=d.ask.seat
        if d.ask.kind=='respond' and len(d.ask.moves)>1:
            if ans=='first': return d.ask.moves[0]
            if ans=='never': return Y.PASS
            if ans=='quick': return S.quick(d,r)
            if ans=='random': return r.choice(d.ask.moves)
        old=B.worth_trying; S.FLAG=flag
        if noname or nobluff:
            def f(d,seat,l):
                l=old(d,seat,l)
                if noname: l=[x for x in l if x[0]!='guess']
                if nobluff: l=[x for x in l if not(x[0]=='set' and d.card(x[1]).kind=='spell' and not d.card(x[1]).answers)]
                return l
            B.worth_trying=f
        if blind: Y.redeal=blind_redeal
        try: return B.think(d,seat,r,m)
        finally: Y.redeal=REAL; B.worth_trying=old
    return p
def game(a):
    da,db,g,pa,pb,rules=a
    ps=[mk(pa,g*2+1),mk(pb,g*2+2)]
    d=Y.new_duel(((DECKS[da].main,DECKS[da].extra),(DECKS[db].main,DECKS[db].extra)),g); d.silent=frozenset((0,1))
    if hasattr(d,'rules'): d.rules=tuple(r for r in rules if isinstance(r,str))
    Y.GUESS_COST=next((r for r in rules if isinstance(r,int)),Y.GUESS_COST); n=0;c=collections.Counter()
    while d.over is None and d.turn<120:
        m=ps[d.ask.seat](d); k=d.ask.kind; ln=len(Y.moves(d))
        if k=='respond' and ln>1: c['asked']+=1; c['answered']+= m[0]!='pass'
        if m[0]=='guess': c['guess']+=1; c['right']+= Y.guessed_right(d.card(m[1]),m[2][0]); c['g_'+m[2][0]]+=1
        if m[0]=='answer' and d.spell(m[1]): c['ripe']+= d.turn-d.spell(m[1]).born>=3; c['waited']+=d.turn-d.spell(m[1]).born
        if m[0]=='set' and d.card(m[1]).kind=='spell' and not d.card(m[1]).answers: c['bluff']+=1
        if m[0]=='attack': c['attack']+=1
        Y.take(d,m); n+=1
    return (d.over[0] if d.over else None),d.turn,n,c
def versus(pool,x,y,pairs,N,rules=(),s0=0):
    jobs=[]
    for i in range(N):
        a,b=pairs[i%len(pairs)]; jobs+= [(a,b,s0+i,x,y,rules),(a,b,s0+i,y,x,rules)]
    res=pool.map(game,jobs,chunksize=1); w=0; c=collections.Counter()
    for i,(o,t,n,k) in enumerate(res):
        w+= .5 if o is None else (o==0)==(i%2==0); c.update(k)
    L=len(res)
    return round(w/L,3),'+-%.3f'%((.25/L)**.5),L,'turns %.1f moves %.0f'%(sum(r[1] for r in res)/L,sum(r[2] for r in res)/L),{k:round(v/L,2) for k,v in c.items()}
if __name__=='__main__':
    W=int(sys.argv[3]) if len(sys.argv)>3 else 4
    names=sys.argv[4].split(',') if len(sys.argv)>4 else ks
    with Pool(W) as p:
        for row in json.loads(sys.argv[1]):
            x,y=row[:2]; rules=row[2] if len(row)>2 else ()
            t=time.time(); print(x,y,rules,*versus(p,x,y,[(k,k) for k in names],int(sys.argv[2]),rules),round(time.time()-t),'s',flush=True)
