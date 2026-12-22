import random,sys,time,collections,json
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S
from src.ai.yugioh.bot import think,Mind
from multiprocessing import Pool
ks=list(DECKS)
def player(spec,seed):
    r=random.Random(seed)
    if spec=='quick': return lambda d: S.quick(d,r)
    m=Mind(**spec); return lambda d: think(d,d.ask.seat,r,m)
def game(a):
    da,db,g,pa,pb=a
    ps=[player(pa,g*2+1),player(pb,g*2+2)]
    d=Y.new_duel(((DECKS[da].main,DECKS[da].extra),(DECKS[db].main,DECKS[db].extra)),g); d.plain=True;n=0
    while d.over is None and d.turn<120: Y.take(d,ps[d.ask.seat](d)); n+=1
    return (d.over[0] if d.over else None),d.turn,n
def versus(pool,x,y,pairs,N,s0=0):
    """x in every pairing against y, seats swapped on the same deal"""
    jobs=[];
    for i in range(N):
        a,b=pairs[i%len(pairs)]
        jobs+= [(a,b,s0+i,x,y),(a,b,s0+i,y,x)]
    res=pool.map(game,jobs,chunksize=1); w=0
    for i,(o,t,n) in enumerate(res):
        w+= .5 if o is None else (o==0)==(i%2==0)
    return w/len(res),len(res),sum(r[1] for r in res)/len(res),sum(r[2] for r in res)/len(res)
if __name__=='__main__':
    mir=[(k,k) for k in ks]
    with Pool(4) as p:
        for x,y in json.loads(sys.argv[1]):
            t=time.time(); print(x,y,versus(p,x,y,mir,int(sys.argv[2])),round(time.time()-t),flush=True)
